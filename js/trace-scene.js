// 3D view of the system stack. Plates are layers, boxes are nodes, the orange
// packet follows the hops of whichever request the trace player is running.

import * as THREE from "three";
import { cssVar, onThemeChange, reduced, esc, compact } from "./fx.js";

const PLATE_W = 34, PLATE_D = 20, GAP = 10.5, NODE = { w: 6, h: 1.6, d: 3.6 };

export function createTraceScene({ canvas, stage, labelsEl, layers, nodes, requests, trace, L, onNode }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact.matches ? 1.5 : 2));
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  const rig = new THREE.Group(); scene.add(rig);

  const col = {};
  const mats = [];
  const mat = (kind, extra = {}) => {
    const m = kind === "line" ? new THREE.LineBasicMaterial({ transparent: true, ...extra })
      : kind === "dash" ? new THREE.LineDashedMaterial({ transparent: true, dashSize: 0.7, gapSize: 0.6, ...extra })
      : new THREE.MeshBasicMaterial({ transparent: true, ...extra });
    mats.push(m); return m;
  };
  function readColors() {
    col.ink = new THREE.Color(cssVar("--ink", stage)); col.ink2 = new THREE.Color(cssVar("--ink2", stage)); col.ink3 = new THREE.Color(cssVar("--ink3", stage));
    col.acc = new THREE.Color(cssVar("--acc", stage)); col.panel = new THREE.Color(cssVar("--panel", stage)); col.bg = new THREE.Color(cssVar("--bg", stage)); col.bg2 = new THREE.Color(cssVar("--bg2", stage));
  }
  readColors();

  // ---------- layers ----------
  const layerY = Object.fromEntries(layers.map((l, i) => [l.id, (layers.length - 1) * GAP / 2 - i * GAP]));
  const plateFill = mat("mesh", { opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const plateEdge = mat("line", { opacity: 0.5 });
  const gridMat = mat("line", { opacity: 0.12 });
  const plateGeo = new THREE.BoxGeometry(PLATE_W, 0.3, PLATE_D);
  const gridGeo = (() => {
    const p = [];
    for (let x = -PLATE_W / 2 + 2; x < PLATE_W / 2; x += 2) p.push(x, 0.16, -PLATE_D / 2, x, 0.16, PLATE_D / 2);
    for (let z = -PLATE_D / 2 + 2; z < PLATE_D / 2; z += 2) p.push(-PLATE_W / 2, 0.16, z, PLATE_W / 2, 0.16, z);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  })();
  layers.forEach((l) => {
    const g = new THREE.Group(); g.position.y = layerY[l.id];
    const m = new THREE.Mesh(plateGeo, plateFill); m.renderOrder = 0; g.add(m);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(plateGeo), plateEdge));
    g.add(new THREE.LineSegments(gridGeo, gridMat));
    rig.add(g);
  });

  // ---------- nodes ----------
  const boxGeo = new THREE.BoxGeometry(NODE.w, NODE.h, NODE.d);
  const boxEdges = new THREE.EdgesGeometry(boxGeo);
  const nodeFill = mat("mesh", { opacity: 1 });
  const N = {};
  nodes.forEach((n) => {
    const g = new THREE.Group();
    g.position.set(n.x, layerY[n.layer] + 0.15 + NODE.h / 2, n.z);
    g.add(new THREE.Mesh(boxGeo, nodeFill));
    const edgeMat = mat("line", { opacity: 0.9 });
    g.add(new THREE.LineSegments(boxEdges, edgeMat));
    rig.add(g);
    N[n.id] = { n, g, edgeMat, heat: 0, top: new THREE.Vector3(n.x, layerY[n.layer] + 0.15 + NODE.h, n.z) };
  });

  // ---------- links: one curve per distinct hop pair ----------
  const curveFor = (a, b) => {
    const A = N[a].top, B = N[b].top;
    const mid = A.clone().lerp(B, 0.5);
    mid.y += A.y === B.y ? 3.2 : 1.2;
    return new THREE.QuadraticBezierCurve3(A.clone(), mid, B.clone());
  };
  const curves = new Map();
  const linkMat = mat("dash", { opacity: 0.55 });
  requests.forEach((r) => r.hops.slice(1).forEach((h, i) => {
    const a = r.hops[i].n, b = h.n, key = [a, b].sort().join("|");
    if (curves.has(key)) return;
    const c = curveFor(a, b); curves.set(key, { c, a });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(32)), linkMat);
    line.computeLineDistances(); rig.add(line);
  }));
  const pointOn = (a, b, f) => {
    const { c, a: first } = curves.get([a, b].sort().join("|"));
    return c.getPoint(a === first ? f : 1 - f);
  };

  // ---------- packets, trails, rings, shards ----------
  const pkMat = mat("mesh", { opacity: 1 });
  const pkGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
  const TRAIL = 22;
  const packets = [];
  function packet(i) {
    if (packets[i]) return packets[i];
    const m = new THREE.Mesh(pkGeo, pkMat); m.renderOrder = 5;
    const tg = new THREE.BufferGeometry();
    tg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(TRAIL * 3), 3));
    tg.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(TRAIL * 3), 3));
    const tr = new THREE.Line(tg, mat("line", { vertexColors: true, opacity: 1 }));
    rig.add(m, tr);
    return (packets[i] = { m, tr, hist: [] });
  }
  const ringGeo = new THREE.RingGeometry(0.9, 1.15, 40); ringGeo.rotateX(-Math.PI / 2);
  const rings = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(ringGeo, mat("mesh", { opacity: 0, depthWrite: false })); m.visible = false; rig.add(m); return { m, t: 1 };
  });
  const shardGeo = new THREE.BufferGeometry();
  const SH = 36, shardPos = new Float32Array(SH * 3), shardVel = [];
  shardGeo.setAttribute("position", new THREE.Float32BufferAttribute(shardPos, 3));
  const shardMat = new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0 }); mats.push(shardMat);
  const shards = new THREE.Points(shardGeo, shardMat); rig.add(shards);
  let shardT = 1;

  function pulse(id) {
    const r = rings.find((x) => x.t >= 1) || rings[0];
    r.t = 0; r.m.visible = true; r.m.position.copy(N[id].top); r.m.position.y += 0.05;
    N[id].heat = 1;
    labelEl[id]?.classList.add("hit");
    setTimeout(() => labelEl[id]?.classList.remove("hit"), 520);
  }
  function shatter(id) {
    const p = N[id].top;
    for (let i = 0; i < SH; i++) {
      shardPos.set([p.x, p.y + 0.6, p.z], i * 3);
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 8;
      shardVel[i] = [Math.cos(a) * s, 3 + Math.random() * 7, Math.sin(a) * s];
    }
    shardGeo.attributes.position.needsUpdate = true; shardT = 0;
    const tag = document.createElement("span"); tag.className = "blk"; tag.textContent = "429";
    const v = project(p); tag.style.left = v.x + "px"; tag.style.top = v.y + "px";
    labelsEl.append(tag); setTimeout(() => tag.remove(), 1500);
  }

  // ---------- HTML labels ----------
  const labelEl = {}, plateEl = {};
  function buildLabels() {
    labelsEl.querySelectorAll("button, .plate").forEach((e) => e.remove());
    layers.forEach((l) => { const s = document.createElement("span"); s.className = "plate"; s.textContent = L(l.name); labelsEl.append(s); plateEl[l.id] = s; });
    nodes.forEach((n) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = n.label;
      b.addEventListener("click", (e) => { e.stopPropagation(); onNode(n); });
      labelsEl.append(b); labelEl[n.id] = b;
    });
  }
  buildLabels();
  const v3 = new THREE.Vector3();
  function project(p) {
    v3.copy(p).applyMatrix4(rig.matrixWorld).project(cam);
    return { x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * H };
  }
  function placeLabels() {
    nodes.forEach((n) => { const p = project(N[n.id].top); const e = labelEl[n.id]; e.style.left = p.x + "px"; e.style.top = p.y + "px"; });
    layers.forEach((l) => { const p = project(new THREE.Vector3(-PLATE_W / 2, layerY[l.id], PLATE_D / 2)); plateEl[l.id].style.left = p.x + "px"; plateEl[l.id].style.top = p.y + "px"; });
  }

  // ---------- camera + interaction ----------
  let W = 1, H = 1, az = 0.78, azT = 0.78, el = 0.4, drag = null, hoverX = 0;
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    // fit the whole stack: project its bounding corners into camera space and size the frustum to them
    const aspect = W / H, top = layerY[layers[0].id] + 4, bot = layerY[layers.at(-1).id] - 0.5;
    placeCam(); cam.updateMatrixWorld();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [-PLATE_W / 2, PLATE_W / 2]) for (const z of [-PLATE_D / 2, PLATE_D / 2]) for (const y of [top, bot]) {
      const v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    // the layer names hang off the plates' left edge: a narrow stage keeps a fixed strip of px for them
    // on the left and fits the stack in the rest, instead of padding both sides in world units
    const narrow = W < 640, m = narrow ? 1.5 : 9, strip = narrow ? Math.min(96, W * 0.26) : 0;
    const spanX = (x1 - x0 + 2 * m) / (1 - strip / W);
    const half = Math.max((y1 - y0) / 2 * 1.08, spanX / 2 / aspect);
    const cy = (y0 + y1) / 2, right = narrow ? x1 + m : half * aspect;
    cam.left = right - 2 * half * aspect; cam.right = right; cam.top = half + cy; cam.bottom = -half + cy;
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();
  function placeCam() {
    const r = 120;
    cam.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
    cam.lookAt(0, 0, 0);
  }
  stage.addEventListener("pointerdown", (e) => { if (e.target.closest("button, .node-card")) return; drag = { x: e.clientX, az: azT }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect(); hoverX = (e.clientX - r.left) / r.width - 0.5;
    if (drag) azT = Math.max(0.15, Math.min(1.45, drag.az - (e.clientX - drag.x) * 0.006));
  });
  const endDrag = () => (drag = null);
  stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerleave", () => (hoverX = 0));

  // ---------- frames from the trace player ----------
  let frame = null, lastSeg = [], firedBlock = false;
  trace.on((ev) => {
    if (ev.type === "select") { lastSeg = []; firedBlock = false; packets.forEach((p) => (p.hist = [])); }
    if (ev.type === "frame") frame = ev;
    kick();
  });

  function applyFrame() {
    if (!frame) return;
    const { req, plan, packets: ps } = frame;
    const used = ps.length;
    ps.forEach((st, i) => {
      const pk = packet(i);
      const visible = !st.pending && !(st.done && req.blocked);
      pk.m.visible = visible;
      const s = plan.segs[st.k];
      const pos = pointOn(s.from.n, s.to.n, st.f);
      pk.m.position.copy(pos); pk.m.rotation.y += 0.05;
      if (visible) { pk.hist.unshift(pos.clone()); if (pk.hist.length > TRAIL) pk.hist.pop(); } else if (pk.hist.length) pk.hist.pop();
      const arr = pk.tr.geometry.attributes.position.array, ca = pk.tr.geometry.attributes.color.array;
      for (let j = 0; j < TRAIL; j++) {
        const p = pk.hist[Math.min(j, pk.hist.length - 1)] || pos;
        arr.set([p.x, p.y, p.z], j * 3);
        const c = col.acc.clone().lerp(col.bg, Math.min(1, j / (pk.hist.length || 1)));
        ca.set([c.r, c.g, c.b], j * 3);
      }
      pk.tr.geometry.attributes.position.needsUpdate = true; pk.tr.geometry.attributes.color.needsUpdate = true;
      pk.tr.visible = pk.hist.length > 1;
      // a hop is reached when the segment index advances or the packet finishes
      const reached = st.done ? st.k + 1 : st.k;
      if (!st.pending && lastSeg[i] !== reached) {
        if (lastSeg[i] !== undefined || reached === 0) pulse(st.done ? s.to.n : s.from.n);
        lastSeg[i] = reached;
        if (st.done && req.blocked && i === used - 1 && !firedBlock) { firedBlock = true; shatter(req.blocked); }
      }
    });
    for (let i = used; i < packets.length; i++) { packets[i].m.visible = false; packets[i].tr.visible = false; }
    nodes.forEach((n) => labelEl[n.id].classList.toggle("dim", !req.hops.some((h) => h.n === n.id)));
  }

  // ---------- render loop ----------
  let raf = 0, visible = true, last = performance.now();
  function render(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag && !reduced.matches) azT += (0.78 + hoverX * 0.35 - azT) * 0.02;
    az += (azT - az) * 0.12;
    placeCam();
    applyFrame();
    Object.values(N).forEach((o) => {
      o.heat = Math.max(0, o.heat - dt * 1.6);
      o.edgeMat.color.copy(col.ink2).lerp(col.acc, o.heat);
      o.g.position.y = layerY[o.n.layer] + 0.15 + NODE.h / 2 + o.heat * 0.5;
    });
    rings.forEach((r) => {
      if (r.t >= 1) { r.m.visible = false; return; }
      r.t = Math.min(1, r.t + dt * 1.4);
      const s = 1 + r.t * 5; r.m.scale.set(s, 1, s); r.m.material.opacity = (1 - r.t) * 0.9; r.m.material.color.copy(col.acc);
    });
    if (shardT < 1) {
      shardT = Math.min(1, shardT + dt * 1.2);
      for (let i = 0; i < SH; i++) { const v = shardVel[i]; shardPos[i * 3] += v[0] * dt; shardPos[i * 3 + 1] += v[1] * dt; shardPos[i * 3 + 2] += v[2] * dt; v[1] -= 18 * dt; }
      shardGeo.attributes.position.needsUpdate = true; shardMat.opacity = 1 - shardT;
    }
    rig.updateMatrixWorld();
    renderer.render(scene, cam);
    placeLabels();
    const busy = drag || Math.abs(azT - az) > 0.001 || rings.some((r) => r.t < 1) || shardT < 1 || Object.values(N).some((o) => o.heat > 0);
    if (visible && (busy || !reduced.matches)) raf = requestAnimationFrame(render);
  }
  function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(render); } }

  function paintColors() {
    readColors();
    plateFill.color.copy(col.panel); plateEdge.color.copy(col.ink3); gridMat.color.copy(col.ink3);
    nodeFill.color.copy(col.bg2); linkMat.color.copy(col.ink3); pkMat.color.copy(col.acc); shardMat.color.copy(col.acc);
    kick();
  }
  paintColors();
  onThemeChange(paintColors);
  stage.addEventListener("pointermove", kick);

  return {
    setVisible(v) { visible = v; if (v) kick(); },
    relabel() { buildLabels(); kick(); },
  };
}

export const nodeCardHTML = (n, layerName, t, L) => `
  <button class="mini x" type="button" aria-label="${esc(t("close"))}">✕</button>
  <h3>${esc(n.label)}</h3><div class="lay">${esc(layerName)}</div>
  <p><strong>${esc(t("nodeDid"))}:</strong> ${esc(L(n.did))}</p>
  <div class="tags">${n.tech.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>`;
