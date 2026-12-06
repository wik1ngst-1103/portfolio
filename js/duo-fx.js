// Backdrop for the Wiklabs / blog pair: a three.js grid of points spanning the whole block.
// - the cursor is a gravity well: nearby points are pushed out, grow and turn orange
// - a few rows are "data buses": a bright packet runs along them
// - pulse(x, y) sends a ring out from a point (a card fires one on hover)
// Renders only while on screen; with reduced motion it draws one still frame.

import * as THREE from "three";
import { cssVar, onThemeChange, reduced, watchVisible } from "./fx.js";

const GAP = 26;

export function createDuoField(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "duo-gl";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  const pr = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(pr);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);

  const uni = {
    uTime: { value: 0 }, uPR: { value: pr }, uSize: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(-9999, -9999) }, uMouseOn: { value: 0 },
    uPulseO: { value: new THREE.Vector2() }, uPulseT: { value: 99 },
    uInk: { value: new THREE.Color() }, uAcc: { value: new THREE.Color() }, uAlpha: { value: 0.3 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec2 aSeed;
      uniform float uTime, uPR, uMouseOn, uPulseT;
      uniform vec2 uSize, uMouse, uPulseO;
      varying float vHot; varying float vEdge;
      void main() {
        vec2 p = position.xy;
        vec2 d = p - uMouse; float dist = length(d);
        float well = exp(-dist * dist / (2.0 * 150.0 * 150.0)) * uMouseOn;
        p += (d / max(dist, 1.0)) * well * 16.0;
        float r = uPulseT * 820.0;
        float ring = exp(-pow((length(position.xy - uPulseO) - r) / 34.0, 2.0)) * exp(-uPulseT * 1.3);
        float lane = 0.0;
        if (aSeed.y > 0.0) lane = pow(smoothstep(0.86, 1.0, fract(position.x / uSize.x - uTime * aSeed.y + aSeed.x)), 2.0);
        float idle = 0.5 + 0.5 * sin(uTime * 0.8 + position.x * 0.012 + position.y * 0.017 + aSeed.x * 6.28);
        vHot = clamp(well * 1.25 + ring + lane * 0.85, 0.0, 1.0);
        vec2 n = (position.xy / uSize - 0.5) * vec2(1.25, 1.5);
        vEdge = (1.0 - smoothstep(0.32, 0.72, length(n))) * (0.55 + 0.45 * idle);
        gl_PointSize = (1.7 + vHot * 2.8) * uPR;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uInk, uAcc; uniform float uAlpha;
      varying float vHot; varying float vEdge;
      void main() {
        float c = length(gl_PointCoord - 0.5);
        if (c > 0.5) discard;
        float a = smoothstep(0.5, 0.2, c) * max(vEdge * uAlpha, vHot * 0.95);
        gl_FragColor = vec4(mix(uInk, uAcc, vHot), a);
      }`,
  });
  let pts = null;

  function build(w, h) {
    const cols = Math.ceil(w / GAP) + 1, rows = Math.ceil(h / GAP) + 1;
    const pos = new Float32Array(cols * rows * 3), seed = new Float32Array(cols * rows * 2);
    const ox = (w - (cols - 1) * GAP) / 2, oy = (h - (rows - 1) * GAP) / 2;
    for (let j = 0, k = 0; j < rows; j++) {
      const bus = Math.random() < 0.16 ? 0.05 + Math.random() * 0.09 : 0, off = Math.random();
      for (let i = 0; i < cols; i++, k++) {
        pos.set([ox + i * GAP, oy + j * GAP, 0], k * 3);
        seed.set([bus ? off : Math.random(), bus], k * 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 2));
    if (pts) { pts.geometry.dispose(); scene.remove(pts); }
    pts = new THREE.Points(geo, mat);
    scene.add(pts);
  }

  let W = 0, H = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
    Object.assign(cam, { left: 0, right: W, top: H, bottom: 0 });
    cam.updateProjectionMatrix();
    uni.uSize.value.set(W, H);
    build(W, H);
    if (!running) renderer.render(scene, cam);
  }
  function colors() {
    uni.uInk.value.set(cssVar("--ink", host) || "#888");
    uni.uAcc.value.set(cssVar("--acc", host) || "#ff5b1f");
    if (!running) renderer.render(scene, cam);
  }

  // canvas-local coordinates, y up
  const local = (cx, cy) => { const r = canvas.getBoundingClientRect(); return [cx - r.left, r.bottom - cy]; };
  let mouseOn = 0, mouseWant = 0;
  host.addEventListener("pointermove", (e) => { uni.uMouse.value.set(...local(e.clientX, e.clientY)); mouseWant = 1; });
  host.addEventListener("pointerleave", () => (mouseWant = 0));

  let running = false, raf = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    uni.uTime.value += dt;
    uni.uPulseT.value += dt;
    mouseOn += (mouseWant - mouseOn) * Math.min(1, dt * 6);
    uni.uMouseOn.value = mouseOn;
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  function setRun(on) {
    on = on && !reduced.matches;
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
  }

  new ResizeObserver(resize).observe(host);
  onThemeChange(() => requestAnimationFrame(colors));
  colors(); resize();
  watchVisible(host, setRun, "0px");
  host.classList.add("gl");

  return {
    pulse(cx, cy) {
      if (reduced.matches) return;
      uni.uPulseO.value.set(...local(cx, cy));
      uni.uPulseT.value = 0;
    },
  };
}
