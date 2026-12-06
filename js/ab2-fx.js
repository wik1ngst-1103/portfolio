// Backdrop of About page 2: a circuit board drawn on a 2D canvas.
// - nodes sit on a grid; a few data packets run along the grid lines (orthogonal traces)
// - near the pointer, nodes light up and wire themselves to it and to each other (a plexus)
// - pulse(x, y) sends a scan ring out; nodes flash as it passes (fired by a like)
// Runs only while the page is on screen; reduced motion draws the still grid once.

import { cssVar, onThemeChange, reduced, watchVisible } from "./fx.js";

const GAP = 56, NEAR = 190, LINK = 92;

export function initCircuit(page) {
  const host = page.querySelector(".ab2-fx");
  if (!host) return { pulse() {} };
  const cv = document.createElement("canvas");
  cv.className = "ab2-cv";
  host.prepend(cv);
  page.classList.add("cv");   // the canvas draws its own grid; the CSS fallback grid steps aside
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, nodes = [], packets = [], rings = [];
  let ink = "#888", acc = "#ff5b1f";
  const mouse = { x: -1e4, y: -1e4, on: 0, want: 0 };

  function colors() { ink = cssVar("--ink", page) || ink; acc = cssVar("--acc", page) || acc; }
  function build() {
    const r = page.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = [];
    const ox = (W % GAP) / 2, oy = (H % GAP) / 2;
    for (let y = oy; y <= H; y += GAP) for (let x = ox; x <= W; x += GAP)
      if (Math.random() < 0.72) nodes.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, hot: 0, gx: x, gy: y });
    packets = Array.from({ length: Math.round((W * H) / 90000) }, newPacket);
    draw(0);
  }
  // a packet runs along one grid row or column, then a new one starts elsewhere
  function newPacket() {
    const horiz = Math.random() < 0.6, ox = (W % GAP) / 2, oy = (H % GAP) / 2;
    const lane = horiz ? oy + GAP * Math.floor(Math.random() * (H / GAP)) : ox + GAP * Math.floor(Math.random() * (W / GAP));
    const dir = Math.random() < 0.5 ? 1 : -1, len = horiz ? W : H;
    return { horiz, lane, dir, t: dir > 0 ? -60 : len + 60, len, v: 60 + Math.random() * 90, tail: 40 + Math.random() * 50 };
  }

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    mouse.on += (mouse.want - mouse.on) * Math.min(1, dt * 6);
    // static traces: faint grid
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.05; ctx.lineWidth = 1;
    ctx.beginPath();
    const ox = (W % GAP) / 2, oy = (H % GAP) / 2;
    for (let x = ox; x <= W; x += GAP) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = oy; y <= H; y += GAP) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    // packets
    for (const p of packets) {
      p.t += p.dir * p.v * dt;
      const a = p.t, b = p.t - p.dir * p.tail;
      const g = p.horiz ? ctx.createLinearGradient(b, 0, a, 0) : ctx.createLinearGradient(0, b, 0, a);
      g.addColorStop(0, "transparent"); g.addColorStop(1, acc);
      ctx.globalAlpha = 0.55; ctx.strokeStyle = g; ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (p.horiz) { ctx.moveTo(b, p.lane + 0.5); ctx.lineTo(a, p.lane + 0.5); } else { ctx.moveTo(p.lane + 0.5, b); ctx.lineTo(p.lane + 0.5, a); }
      ctx.stroke();
      if ((p.dir > 0 && p.t > p.len + 80) || (p.dir < 0 && p.t < -80)) Object.assign(p, newPacket());
    }
    // scan rings
    rings = rings.filter((r) => (r.r += 620 * dt) < Math.hypot(W, H));
    for (const r of rings) {
      ctx.globalAlpha = Math.max(0, 0.5 * (1 - r.r / Math.hypot(W, H)));
      ctx.strokeStyle = acc; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    // nodes, plexus near the pointer
    const near = [];
    for (const n of nodes) {
      const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      let k = d < NEAR ? (1 - d / NEAR) * mouse.on : 0;
      for (const r of rings) if (Math.abs(Math.hypot(n.x - r.x, n.y - r.y) - r.r) < 22) n.hot = 1;
      n.hot = Math.max(0, n.hot - dt * 1.6);
      k = Math.max(k, n.hot);
      if (k > 0.02) near.push([n, k]);
      ctx.globalAlpha = 0.16 + k * 0.84;
      ctx.fillStyle = k > 0.05 ? acc : ink;
      const s = 2 + k * 2.5;
      ctx.fillRect(n.x - s / 2, n.y - s / 2, s, s);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < near.length; i++) {
      const [a, ka] = near[i];
      if (mouse.on > 0.02 && Math.hypot(a.x - mouse.x, a.y - mouse.y) < NEAR) {
        ctx.globalAlpha = ka * 0.6; ctx.strokeStyle = acc;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      for (let j = i + 1; j < near.length; j++) {
        const [b, kb] = near[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        ctx.globalAlpha = Math.min(ka, kb) * 0.45; ctx.strokeStyle = ink;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // the pointer itself: a small reticle
    if (mouse.on > 0.05) {
      ctx.globalAlpha = mouse.on * 0.9; ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
      ctx.strokeRect(mouse.x - 6, mouse.y - 6, 12, 12);
    }
    ctx.globalAlpha = 1;
  }

  let running = false, raf = 0, last = 0;
  const loop = (now) => { draw(Math.min(0.05, (now - last) / 1000)); last = now; raf = requestAnimationFrame(loop); };
  function setRun(on) {
    on = on && !reduced.matches;
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf);
  }

  page.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = page.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.want = 1;
  });
  page.addEventListener("pointerleave", () => (mouse.want = 0));
  new ResizeObserver(build).observe(page);
  onThemeChange(() => requestAnimationFrame(() => { colors(); if (!running) draw(0); }));
  colors(); build();
  watchVisible(page, setRun, "0px");

  return {
    pulse(cx, cy) {
      if (reduced.matches) return;
      const r = page.getBoundingClientRect();
      rings.push({ x: cx - r.left, y: cy - r.top, r: 0 });
    },
  };
}
