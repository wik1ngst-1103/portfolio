// Scroll-driven effects, all fed by one rAF-throttled scroll handler:
// the progress rail and the Plan Atlas story
// (the experience section is paged by js/glide.js stops and built by js/about.js).
//
// Performance: each frame first READS (only elements near the viewport, tracked
// by an IntersectionObserver; the current section is read from layout offsets), then
// WRITES. Nothing writes to :root per frame: the velocity goes straight onto the
// headings that use it, so a scroll never restyles the whole document.

import { reduced, clamp } from "./fx.js";

const TOP = 56; // sticky offset under the top bar

// Shared scroll state for other effects (the background field reads it every frame).
export const motion = { y: 0, vel: 0 };

export function countUp(el, to, pre = "") {
  if (!el) return;
  if (reduced.matches) { el.textContent = pre + to; return; }
  const t0 = performance.now(), dur = 1100;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 3;
    el.textContent = pre + Math.round(to * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initScroll({ sections, ladder, film, onStep }) {
  const $ = (s) => document.querySelector(s);
  let ladderTimer = 0, atlasSeen = false, lastStep = -1, atlasSticky = false;
  let maxScroll = 1;

  // Elements within half a screen of the viewport; only these are measured per frame.
  const near = new Set();
  const nearIO = new IntersectionObserver((ents) => ents.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))), { rootMargin: "50% 0px" });

  // ---------- Plan Atlas: ladder follows scroll when pinned, a timer otherwise ----------
  function setStep(i, p) {
    const items = document.querySelectorAll("#ladder li");
    // DOM work only when the step changes (or the ladder was re-rendered, e.g. a language switch)
    if (i !== lastStep || !items[i]?.classList.contains("cur")) {
      items.forEach((li, k) => { li.classList.toggle("cur", k === i); li.classList.toggle("past", k < i); });
      const fresh = !items[i]?.dataset.seen; items.forEach((li) => (li.dataset.seen = "1"));
      if (onStep) onStep(i, fresh ? -1 : lastStep);
      else { const st = $("#ladder-state"); if (st) st.textContent = ladder[i].s; }
    }
    const lad = $("#ladder"), hint = $(".atlas-hint");
    const ap = p ?? i / (ladder.length - 1);
    lad?.style.setProperty("--ap", ap.toFixed(3)); hint?.style.setProperty("--ap", ap.toFixed(3));
    lastStep = i;
  }
  function timerLadder(i) {
    clearTimeout(ladderTimer);
    if (reduced.matches) { setStep(ladder.length - 1); return; }
    setStep(i);
    ladderTimer = setTimeout(() => timerLadder(i === ladder.length - 1 ? 0 : i + 1), i === ladder.length - 1 ? 2800 : 1300);
  }
  const scrolly = $("#atlas-scrolly");
  nearIO.observe(scrolly);
  function readAtlas() {
    if (!atlasSticky || !near.has(scrolly)) return null;
    const box = scrolly.getBoundingClientRect(), vh = innerHeight;
    return () => {
      clearTimeout(ladderTimer);
      const p = clamp((TOP - box.top) / Math.max(1, box.height - (vh - TOP)));
      const i = Math.min(ladder.length - 1, Math.floor(p * ladder.length * 0.999));
      setStep(i, p);
    };
  }

  // Start the silent intro film and the counters the first time Plan Atlas shows.
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting || atlasSeen) return;
    atlasSeen = true; io.disconnect();
    document.querySelectorAll("#atlas .count").forEach((c) => countUp(c, +c.dataset.to));
    if (!atlasSticky) timerLadder(0);
    const video = $("#player video"), f = film();
    if (video && f.muted && !reduced.matches && !navigator.connection?.saveData) { video.preload = "auto"; video.play().catch(() => {}); }
  }, { rootMargin: "-25% 0px" }).observe($("#atlas"));


  // ---------- reversible reveals: progress follows position, both directions ----------
  let revealEls = [], bands = [];
  function collect() {
    revealEls.forEach((el) => nearIO.unobserve(el)); bands.forEach((el) => nearIO.unobserve(el));
    revealEls = [...document.querySelectorAll(".scan, h2.sl")];
    bands = [...document.querySelectorAll(".band")];
    bands.forEach((b, i) => b.classList.toggle("flip", i % 2 === 1));
    revealEls.forEach((el) => nearIO.observe(el)); bands.forEach((el) => nearIO.observe(el));
  }
  function readReveal() {
    if (reduced.matches) return null;
    const vh = innerHeight, out = [];
    for (const el of revealEls) {
      if (!near.has(el)) continue;
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.98 - r.top) / (vh * 0.36));   // entering from below
      // leaving through the top (blocks inside a pinned stage stay put, so they never sink)
      const q = el.closest(".hpin, .atlas") ? 1 : clamp((r.bottom - vh * 0.06) / (vh * 0.32));
      out.push([el, "--p", p.toFixed(3)], [el, "--q", q.toFixed(3)]);
    }
    for (const b of bands) {
      if (!near.has(b)) continue;
      const r = b.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) continue;
      out.push([b, "--e", ((1 - clamp((vh - r.top) / (vh * 0.7))) * 110).toFixed(1) + "px"]);
    }
    return () => out.forEach(([el, k, v]) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); });
  }

  // ---------- scroll velocity: drives heading shear, the field and the speed meter ----------
  let lastY = scrollY, lastT = performance.now();
  function updateVelocity(now) {
    const dt = Math.max(8, now - lastT), dy = scrollY - lastY;
    lastY = scrollY; lastT = now;
    motion.vel += ((dy * 16) / dt - motion.vel) * 0.18;
    if (Math.abs(motion.vel) < 0.02) motion.vel = 0;
    motion.y = scrollY;
  }
  function writeVelocity() {
    const v = reduced.matches ? 0 : clamp(motion.vel, -60, 60), key = v.toFixed(1), abs = Math.abs(v).toFixed(1);
    for (const h of revealEls) {
      if (h.tagName !== "H2" || !near.has(h) || h.style.getPropertyValue("--vel") === key) continue;
      h.style.setProperty("--vel", key); h.style.setProperty("--av", abs);
    }
    const spd = $("#spd"); if (spd) spd.style.setProperty("--s", Math.min(1, Math.abs(v) / 40).toFixed(3));
  }

  // ---------- current section: one answer for the side index and the top bar ----------
  // Section tops are read live from the layout (offsetTop through the offset parents), so they stay
  // right when tall blocks set their own height after load (the career slider, the card table) and
  // are not thrown off by transforms (the portal twists <main> while it plays). The current section
  // is the last one whose top has passed 40% of the screen below the top bar; above the first one
  // the hero is current, and the top bar then marks nothing.
  const docTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  function measure() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    atlasSticky = getComputedStyle($("#atlas")).position === "sticky";
  }
  let lastCur = null, lastPct = "";
  function writeHud() {
    const line = scrollY + TOP + (innerHeight - TOP) * 0.4;
    let cur = sections[0];
    for (const id of sections) { const el = document.getElementById(id); if (el && docTop(el) <= line) cur = id; }
    if (cur !== lastCur) {
      lastCur = cur;
      document.querySelectorAll("#hud a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.id === cur)));
      document.querySelectorAll("#nav a").forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + cur)));
    }
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pct = Math.round(clamp(scrollY / maxScroll) * 100) + "%";
    if (pct !== lastPct) { lastPct = pct; const el = $("#pct"); if (el) el.textContent = pct; }
  }

  let raf = 0;
  const frame = (now = performance.now()) => {
    raf = 0;
    updateVelocity(now);
    // read phase
    const writes = [readAtlas(), readReveal()];
    // write phase
    writeVelocity(); writeHud();
    writes.forEach((w) => w?.());
    if (motion.vel !== 0) raf = requestAnimationFrame(frame); // keep easing the velocity back to rest
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { measure(); onScroll(); });

  return {
    refresh() {
      collect(); measure(); lastCur = null;
      // the observer reports asynchronously; seed the near set so the first frame is right
      const vh = innerHeight;
      [...revealEls, ...bands, scrolly].forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom > -vh / 2 && r.top < vh * 1.5) near.add(el); });
      frame();
      if (!atlasSticky) {
        if (atlasSeen || reduced.matches) timerLadder(Math.max(0, lastStep));
        else setStep(0);
      }
    },
  };
}
