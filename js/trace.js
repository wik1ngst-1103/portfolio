// Request trace: the playback clock, the request picker and the span waterfall.
// It runs without WebGL; the 3D scene (trace-scene.js) only listens to it.

import { reduced, clamp, easeInOut, esc } from "./fx.js";

const SEG_BASE = 380;      // real ms per hop
const SEG_PER_MS = 30;     // extra real ms per simulated ms
const SEG_MAX = 2200;
const HOLD = 1800;         // pause after a request finishes before autoplay moves on
const BURST_GAP = 150;

export function createTrace({ requests, nodes, els, t, L }) {
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const listeners = new Set();
  let req = requests[0], start = performance.now(), auto = true, running = false, visible = true, raf = 0;

  // Real-time schedule of one request: when each hop segment starts and ends.
  const plan = (r) => {
    const segs = [];
    let at = 0;
    for (let k = 0; k < r.hops.length - 1; k++) {
      const dt = r.hops[k + 1].t - r.hops[k].t;
      const dur = Math.min(SEG_MAX, SEG_BASE + dt * SEG_PER_MS);
      segs.push({ from: r.hops[k], to: r.hops[k + 1], at, dur });
      at += dur;
    }
    const packets = r.burst || 1;
    return { segs, length: at + (packets - 1) * BURST_GAP, total: Math.max(...r.spans.map((s) => s.e), r.hops.at(-1).t) };
  };
  let P = plan(req);

  // Where packet i is at real time `ms` since start.
  function packetAt(ms, i = 0) {
    const local = ms - i * BURST_GAP;
    if (local < 0) return { k: 0, f: 0, pending: true };
    for (let k = 0; k < P.segs.length; k++) {
      const s = P.segs[k];
      if (local < s.at + s.dur) return { k, f: easeInOut((local - s.at) / s.dur) };
    }
    return { k: P.segs.length - 1, f: 1, done: true };
  }

  // Simulated ms (the waterfall clock) for packet 0.
  function simMs(ms) {
    const p = packetAt(ms, 0);
    const s = P.segs[p.k];
    return s.from.t + (s.to.t - s.from.t) * p.f;
  }

  // ---------- DOM: picker + waterfall ----------
  function renderPicker() {
    els.reqs.innerHTML = requests.map((r) => `<button type="button" role="tab" data-id="${r.id}" aria-selected="${r === req}"><b>${r.method}</b>${esc(r.path)}</button>`).join("");
    els.reqs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { auto = false; select(requests.find((r) => r.id === b.dataset.id)); }));
  }
  function renderWaterfall() {
    const tot = P.total;
    els.wf.innerHTML = req.spans.map((s, i) => `
      <div class="row" data-i="${i}">
        <span class="node">${esc(nodeById[s.n]?.label || s.n)}</span>
        <div><div class="lbl">${esc(s.name)}${s.tag ? ` <small>${esc(s.tag)}</small>` : ""}</div>
          <div class="track"><span class="span" style="left:${(s.s / tot) * 100}%;width:${Math.max(1.2, ((s.e - s.s) / tot) * 100)}%"><i></i></span></div></div>
        <span class="ms">${s.e - s.s} ms</span>
      </div>`).join("") + `<div class="sum"><span>${t("total")} <b id="wf-t">0</b> ms</span><span class="st" id="wf-st"></span></div>`;
    els.note.textContent = L(req.note);
  }
  function paint(ms) {
    const done = ms >= P.length;
    const now = done ? P.total : simMs(ms);
    els.wf.querySelectorAll(".row").forEach((row) => {
      const s = req.spans[+row.dataset.i];
      const p = clamp((now - s.s) / Math.max(0.001, s.e - s.s));
      row.querySelector("i").style.setProperty("--p", p.toFixed(3));
      row.classList.toggle("live", now >= s.s && now < s.e && !done);
      row.classList.toggle("bad", done && req.blocked && s.n === req.blocked);
    });
    const tEl = els.wf.querySelector("#wf-t"), st = els.wf.querySelector("#wf-st");
    if (tEl) tEl.textContent = Math.round(now);
    if (st) st.textContent = done ? `${req.status}${req.blocked ? " · " + t("blocked") : ""}` : "";
  }

  function select(r) {
    req = r; P = plan(r); start = performance.now();
    renderPicker(); renderWaterfall();
    listeners.forEach((f) => f({ type: "select", req, plan: P }));
    if (reduced.matches) { paint(P.length); emitFrame(P.length); } else loop();
  }

  function emitFrame(ms) {
    const n = req.burst || 1;
    const packets = Array.from({ length: n }, (_, i) => packetAt(ms, i));
    listeners.forEach((f) => f({ type: "frame", req, plan: P, ms, packets }));
  }

  function tick(now) {
    raf = 0;
    if (!visible) { running = false; return; }
    const ms = now - start;
    paint(ms); emitFrame(ms);
    if (ms > P.length + HOLD) {
      if (auto) { select(requests[(requests.indexOf(req) + 1) % requests.length]); return; }
      running = false; return;
    }
    raf = requestAnimationFrame(tick);
  }
  function loop() { if (!raf && visible) { running = true; raf = requestAnimationFrame(tick); } }

  els.replay.addEventListener("click", () => { auto = false; select(req); });

  return {
    start() { select(req); },
    on(f) { listeners.add(f); return () => listeners.delete(f); },
    setVisible(v) {
      visible = v;
      if (v && !running && !reduced.matches) { start = performance.now() - Math.min(performance.now() - start, P.length); loop(); }
    },
    relabel() { renderPicker(); renderWaterfall(); paint(reduced.matches ? P.length : performance.now() - start); },
    get current() { return req; },
  };
}
