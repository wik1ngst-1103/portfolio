// Scroll-driven effects, all fed by one rAF-throttled scroll handler:
// the progress rail, the Plan Atlas story, the horizontal project track,
// the commit-graph drawing and the rolling year beside the jobs.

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

export function initScroll({ sections, ladder, jobs, setYear, film }) {
  const $ = (s) => document.querySelector(s);
  const pinnedMQ = matchMedia("(min-width: 901px) and (min-height: 701px)");
  let hDist = 0, pinned = false, ladderTimer = 0, atlasSeen = false, lastStep = -1, lastJob = -1;

  // ---------- Plan Atlas: ladder follows scroll when pinned, a timer otherwise ----------
  function setStep(i, p) {
    const items = document.querySelectorAll("#ladder li");
    items.forEach((li, k) => { li.classList.toggle("cur", k === i); li.classList.toggle("past", k < i); });
    const st = $("#ladder-state"); if (st) st.textContent = ladder[i].s;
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
  const atlasPinned = () => getComputedStyle($("#atlas")).position === "sticky";

  function updateAtlas() {
    if (!atlasPinned()) return;
    clearTimeout(ladderTimer);
    const box = $("#atlas-scrolly").getBoundingClientRect();
    const p = clamp((TOP - box.top) / Math.max(1, box.height - (innerHeight - TOP)));
    const i = Math.min(ladder.length - 1, Math.floor(p * ladder.length * 0.999));
    setStep(i, p);
  }

  // Start the silent intro film and the counters the first time Plan Atlas shows.
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting || atlasSeen) return;
    atlasSeen = true; io.disconnect();
    document.querySelectorAll("#atlas .count").forEach((c) => countUp(c, +c.dataset.to));
    if (!atlasPinned()) timerLadder(0);
    const video = $("#player video"), f = film();
    if (video && f.muted && !reduced.matches && !navigator.connection?.saveData) { video.preload = "auto"; video.play().catch(() => {}); }
  }, { rootMargin: "-25% 0px" }).observe($("#atlas"));

  // ---------- projects: vertical scroll drives the horizontal track ----------
  const hs = $("#hscroll"), wrap = $("#track-wrap"), track = $("#projects");
  function layoutTrack() {
    pinned = pinnedMQ.matches && !reduced.matches;
    hs.classList.toggle("native", !pinned);
    if (pinned) {
      hDist = Math.max(0, track.scrollWidth - wrap.clientWidth);
      hs.style.height = $(".hpin").offsetHeight + hDist + "px";
    } else {
      hs.style.height = ""; track.style.transform = "";
    }
  }
  function updateTrack() {
    const n = track.children.length;
    let p;
    if (pinned) {
      const r = hs.getBoundingClientRect();
      p = hDist ? clamp((TOP - r.top) / hDist) : 0;
      track.style.transform = `translate3d(${(-p * hDist).toFixed(1)}px,0,0)`;
    } else {
      const max = wrap.scrollWidth - wrap.clientWidth;
      p = max > 0 ? wrap.scrollLeft / max : 0;
    }
    $("#hbar").style.setProperty("--hp", p.toFixed(3));
    $("#hcount").textContent = `${Math.round(p * (n - 1)) + 1} / ${n}`;
  }
  const panelStep = () => (track.children[0]?.offsetWidth || 400) + 18;
  const go = (dir) => {
    if (pinned) scrollBy({ top: dir * panelStep(), behavior: reduced.matches ? "auto" : "smooth" });
    else wrap.scrollBy({ left: dir * panelStep(), behavior: reduced.matches ? "auto" : "smooth" });
  };
  $("#hprev").addEventListener("click", () => go(-1));
  $("#hnext").addEventListener("click", () => go(1));
  wrap.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
  wrap.tabIndex = 0;
  wrap.addEventListener("scroll", () => !pinned && updateTrack(), { passive: true });
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    track.querySelectorAll(".count").forEach((c) => countUp(c, +c.dataset.to, c.dataset.pre || ""));
  }, { rootMargin: "-30% 0px" }).observe(hs);

  // ---------- experience: graph drawing + rolling year ----------
  function updateExp() {
    const g = $("#graph").getBoundingClientRect();
    const p = reduced.matches ? 1 : clamp((innerHeight * 0.75 - g.top) / g.height);
    document.querySelectorAll("#rails .draw").forEach((path) => { path.style.strokeDasharray = "1"; path.style.strokeDashoffset = String(1 - p); });
    const rows = [...document.querySelectorAll(".job")];
    const inView = g.top < innerHeight * 0.6 && g.bottom > innerHeight * 0.3;
    $("#jobs").classList.toggle("focus", inView);
    let idx = 0;
    rows.forEach((r, i) => { if (r.getBoundingClientRect().top < innerHeight * 0.5) idx = i; });
    rows.forEach((r, i) => r.classList.toggle("act", i === idx));
    if (idx !== lastJob) { lastJob = idx; setYear(idx); }
  }

  // ---------- reversible reveals: progress follows position, both directions ----------
  let revealEls = [], bands = [];
  const root = document.documentElement.style;
  function collect() {
    revealEls = [...document.querySelectorAll(".scan, h2.sl")];
    bands = [...document.querySelectorAll(".band")];
    bands.forEach((b, i) => b.classList.toggle("flip", i % 2 === 1));
  }
  function updateReveal() {
    const vh = innerHeight;
    if (reduced.matches) return;
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.4) return;
      const p = clamp((vh * 0.98 - r.top) / (vh * 0.36));   // entering from below
      // leaving through the top (blocks inside a pinned stage stay put, so they never sink)
      const q = el.closest(".hpin, .atlas") ? 1 : clamp((r.bottom - vh * 0.06) / (vh * 0.32));
      el.style.setProperty("--p", p.toFixed(3));
      el.style.setProperty("--q", q.toFixed(3));
    });
    bands.forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      b.style.setProperty("--e", ((1 - clamp((vh - r.top) / (vh * 0.7))) * 110).toFixed(1) + "px");
    });
  }

  // ---------- scroll velocity: drives heading shear, the field and the speed meter ----------
  let lastY = scrollY, lastT = performance.now();
  function updateVelocity(now) {
    const dt = Math.max(8, now - lastT), dy = scrollY - lastY;
    lastY = scrollY; lastT = now;
    motion.vel += ((dy * 16) / dt - motion.vel) * 0.18;
    if (Math.abs(motion.vel) < 0.02) motion.vel = 0;
    motion.y = scrollY;
    const v = reduced.matches ? 0 : clamp(motion.vel, -60, 60);
    root.setProperty("--vel", v.toFixed(2));
    root.setProperty("--av", Math.abs(v).toFixed(2));
    const spd = $("#spd"); if (spd) spd.style.setProperty("--s", Math.min(1, Math.abs(v) / 40).toFixed(3));
  }

  // ---------- progress rail ----------
  function updateHud() {
    let cur = sections[0];
    sections.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = id; });
    document.querySelectorAll("#hud a").forEach((a) => a.setAttribute("aria-current", a.dataset.id === cur));
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = $("#pct"); if (pct) pct.textContent = Math.round(clamp(scrollY / Math.max(1, max)) * 100) + "%";
  }

  let raf = 0;
  const frame = (now = performance.now()) => {
    raf = 0;
    updateVelocity(now); updateHud(); updateAtlas(); updateTrack(); updateExp(); updateReveal();
    if (motion.vel !== 0) raf = requestAnimationFrame(frame); // keep easing the velocity back to rest
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { layoutTrack(); onScroll(); });
  pinnedMQ.addEventListener("change", () => { layoutTrack(); onScroll(); });

  return {
    refresh() {
      lastJob = -1; collect(); layoutTrack(); frame();
      if (!atlasPinned()) {
        if (atlasSeen || reduced.matches) timerLadder(Math.max(0, lastStep));
        else setStep(0);
      }
    },
  };
}
