// Portrait reassembled from "packets" of pixels: every 256 points form a packet
// that streams in from the right and lands in place; the counter shows bytes received.
// Hovering pushes points away, like dropped packets.

import * as THREE from "three";
import { cssVar, isLight, onThemeChange, reduced } from "./fx.js";

const GW = 104, GH = 130, PACKET = 256, FLIGHT = 1.1, STAGGER = 0.045;

export async function createPortrait({ fig, canvas, src, bytesEl, button, label }) {
  let received = label();
  const img = new Image(); img.src = src; await img.decode();
  const c = document.createElement("canvas"); c.width = GW; c.height = GH;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, GW, GH);
  const px = ctx.getImageData(0, 0, GW, GH).data;

  const count = GW * GH, W = 8, H = W * GH / GW;
  const target = new Float32Array(count * 3), from = new Float32Array(count * 3), lum = new Float32Array(count), delay = new Float32Array(count), size = new Float32Array(count);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i, o = k * 4;
    const l = (0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2]) / 255;
    lum[k] = l;
    const x = (i / (GW - 1) - 0.5) * W, y = (0.5 - j / (GH - 1)) * H;
    target.set([x, y, (l - 0.5) * 0.5], k * 3);
    const pkt = Math.floor(k / PACKET);
    from.set([x + 7 + Math.random() * 6, y + (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 4], k * 3);
    delay[k] = pkt * STAGGER + Math.random() * 0.25;
  }
  const packets = Math.ceil(count / PACKET), endT = (packets - 1) * STAGGER + 0.25 + FLIGHT;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(target, 3));
  geo.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
  geo.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  const uni = {
    uTime: { value: 0 }, uFlight: { value: FLIGHT }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPR: { value: Math.min(devicePixelRatio, 2) },
    uScale: { value: 1 }, uInk: { value: new THREE.Color() }, uAcc: { value: new THREE.Color() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec3 aFrom; attribute float aDelay; attribute float aSize;
      uniform float uTime, uFlight, uPR, uScale; uniform vec3 uMouse;
      varying float vFly; varying float vSize;
      void main() {
        float p = clamp((uTime - aDelay) / uFlight, 0.0, 1.0);
        float e = 1.0 - pow(1.0 - p, 3.0);
        vec3 pos = mix(aFrom, position, e);
        vec2 d = pos.xy - uMouse.xy; float m = max(0.0, 1.0 - length(d) / 1.3);
        pos.xy += normalize(d + 1e-4) * m * m * 0.9; pos.z += m * 1.2;
        vFly = (p > 0.0 && p < 1.0) ? 1.0 - p * 0.6 : (p >= 1.0 ? m : 0.0);
        vSize = aSize * step(0.0001, p);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = vSize * uScale * uPR;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uInk, uAcc; varying float vFly; varying float vSize;
      void main() {
        if (vSize <= 0.0) discard;
        vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard;
        gl_FragColor = vec4(mix(uInk, uAcc, clamp(vFly, 0.0, 1.0)), 0.95);
      }`,
  });
  const pts = new THREE.Points(geo, mat);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(uni.uPR.value);
  const scene = new THREE.Scene(); scene.add(pts);
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 100);
  const dist = (H / 2) / Math.tan((30 * Math.PI) / 360) * 1.02;
  cam.position.set(0, 0, dist);

  function paint() {
    const light = isLight();
    uni.uInk.value.set(cssVar("--ink")); uni.uAcc.value.set(cssVar("--acc"));
    // positive image on dark ground, negative (dark dots) on light ground
    for (let k = 0; k < count; k++) { const v = light ? 1 - lum[k] : lum[k]; size[k] = v < 0.08 ? 0 : 0.25 + v * 1.15; }
    geo.attributes.aSize.needsUpdate = true;
    kick();
  }
  function resize() {
    const w = fig.clientWidth, h = fig.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    uni.uScale.value = (w / GW) * 0.95;
    kick();
  }

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  let tilt = 0, tiltT = 0;
  fig.addEventListener("pointermove", (e) => {
    const r = fig.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam); ray.ray.intersectPlane(plane, hit); uni.uMouse.value.copy(hit);
    tiltT = ndc.x * 0.18; kick();
  });
  fig.addEventListener("pointerleave", () => { uni.uMouse.value.set(99, 99, 0); tiltT = 0; kick(); });

  let t0 = 0, raf = 0, visible = false, started = false;
  function frame(now) {
    raf = 0;
    const t = reduced.matches ? endT : (now - t0) / 1000;
    uni.uTime.value = t;
    tilt += (tiltT - tilt) * 0.08; pts.rotation.y = tilt;
    renderer.render(scene, cam);
    const got = Math.min(packets, Math.max(0, Math.floor((t - FLIGHT) / STAGGER) + 1));
    bytesEl.textContent = `${fmt(Math.min(count, got * PACKET) * 3)} / ${fmt(count * 3)} ${received}`;
    const moving = t < endT || Math.abs(tiltT - tilt) > 0.0005 || uni.uMouse.value.x < 50;
    if (visible && moving) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible && started) raf = requestAnimationFrame(frame); }
  function play() { t0 = performance.now(); started = true; kick(); }

  button.addEventListener("click", play);
  new ResizeObserver(resize).observe(fig);
  onThemeChange(paint);
  paint(); resize();
  fig.closest("figure").classList.add("gl");

  return { relabel() { received = label(); kick(); }, setVisible(v) { visible = v; if (v && !started) play(); else kick(); } };
}

const fmt = (b) => (b >= 1024 ? (b / 1024).toFixed(1) + " KB" : b + " B");
