// Background field: a terrain of points behind the sections. Scrolling down flies
// forward, scrolling up flies back; speed raises the waves, banks the camera and
// lights up points in the accent colour. Hidden while the hero covers the screen.

import * as THREE from "three";
import { motion } from "./scroll.js";
import { cssVar, isLight, onThemeChange, reduced, clamp, compact } from "./fx.js";

const COLS = 120, ROWS = 160, STEP = 1.5, DEPTH = ROWS * STEP;

export function createField(canvas, hero) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  const pr = Math.min(devicePixelRatio, compact.matches ? 1 : 1.5);   // a full-screen backdrop: phones draw it at 1x
  renderer.setPixelRatio(pr);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 400);
  cam.position.set(0, 6.5, 2);
  cam.lookAt(0, 2.2, -60);
  const baseRot = cam.rotation.clone();

  const pos = new Float32Array(COLS * ROWS * 3), rnd = new Float32Array(COLS * ROWS);
  for (let j = 0, k = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++, k++) {
    pos.set([(i - COLS / 2) * STEP, 0, -j * STEP], k * 3);
    rnd[k] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
  const uni = {
    uTravel: { value: 0 }, uTime: { value: 0 }, uAv: { value: 0 }, uPR: { value: pr }, uFade: { value: 0 }, uAlpha: { value: 0.5 },
    uInk: { value: new THREE.Color() }, uAcc: { value: new THREE.Color() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: `
      attribute float aRnd;
      uniform float uTravel, uTime, uAv, uPR;
      varying float vFog; varying float vHot;
      void main() {
        float z = mod(position.z + uTravel, ${DEPTH.toFixed(1)}) - ${DEPTH.toFixed(1)};
        vec3 p = vec3(position.x, 0.0, z);
        float side = pow(abs(p.x) / 34.0, 2.0) * 7.0;                       // a valley: sides rise
        float wave = sin(p.x * 0.09 + uTime * 0.5 + z * 0.05) * 0.8 + sin(z * 0.12 - uTime * 0.7) * 0.5;
        p.y = side + wave * (0.5 + uAv * 0.06) + sin(aRnd * 6.283 + uTime * 3.0) * uAv * 0.025;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float d = -z;
        vFog = smoothstep(${DEPTH.toFixed(1)}, 50.0, d) * smoothstep(0.0, 10.0, d);
        vHot = clamp(uAv / 30.0, 0.0, 1.0) * step(0.9, aRnd) + step(0.992, aRnd) * 0.8;
        gl_PointSize = uPR * (1.2 + aRnd * 1.3) * (34.0 / -mv.z) * (1.0 + vHot * 0.8);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uInk, uAcc; uniform float uFade, uAlpha;
      varying float vFog; varying float vHot;
      void main() {
        vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard;
        gl_FragColor = vec4(mix(uInk, uAcc, clamp(vHot, 0.0, 1.0)), vFog * uFade * (uAlpha + vHot * 0.45));
      }`,
  });
  scene.add(new THREE.Points(geo, mat));

  function paint() {
    uni.uInk.value.set(cssVar("--ink")); uni.uAcc.value.set(cssVar("--acc"));
    uni.uAlpha.value = isLight() ? 0.5 : 0.62;
    kick();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); kick();
  }

  let raf = 0, t0 = performance.now(), bank = 0, idleSince = performance.now();
  // The canvas stays hidden until it has drawn a frame: some GPUs (Edge on Windows) briefly show
  // an uninitialised, black back buffer, which the slanted band edges would otherwise reveal.
  let shown = false;
  const show = (v) => { if (v !== shown) { shown = v; canvas.style.opacity = v ? "1" : "0"; } };
  // hero height is cached: reading offsetHeight inside the frame would force a layout after the scroll writes
  let heroH = hero.offsetHeight;
  new ResizeObserver(() => { heroH = hero.offsetHeight; }).observe(hero);
  function frame(now) {
    raf = 0;
    const h = heroH;
    uni.uFade.value = clamp((scrollY - h * 0.55) / (h * 0.45));
    if (uni.uFade.value <= 0) { renderer.clear(); show(false); return; }
    show(true);
    uni.uTravel.value = scrollY * 0.05;
    uni.uTime.value = reduced.matches ? 0 : (now - t0) / 1000;
    uni.uAv.value = reduced.matches ? 0 : Math.min(60, Math.abs(motion.vel));
    bank += ((reduced.matches ? 0 : clamp(motion.vel, -40, 40) * 0.0016) - bank) * 0.1;
    cam.rotation.set(baseRot.x - bank * 0.6, baseRot.y, baseRot.z + bank);
    renderer.render(scene, cam);
    if (motion.vel !== 0) idleSince = now;
    // keep drifting gently; stop the loop after a while of no scrolling to save battery
    if (!reduced.matches && !document.hidden && now - idleSince < 6000) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  addEventListener("scroll", () => { idleSince = performance.now(); kick(); }, { passive: true });
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", kick);
  onThemeChange(paint);
  resize(); paint();
}
