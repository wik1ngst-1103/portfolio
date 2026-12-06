// Presentation mode: the whole page as a narrated slideshow.
// A list of segments, each one narration clip (Vietnamese, HeyGen voice "Quang", made with the
// HyperFrames media tools into assets/voice/present/) and a span of the page. When a segment starts,
// the page eases to its first position; while the clip plays the page moves on through the span,
// holding on each step (the Plan Atlas steps, the two About pages) and gliding between them. The jobs
// and the project cards each have their own clip, so a card arrives as the voice starts on it.
// A bar at the bottom shows the caption (the sentence being spoken, words lighting up as they are
// said, from the TTS word timings), the segment title, a progress strip and the controls.
// A segment that opens a chapter (Tools, About, Career) plays that chapter's card first, exactly as
// scrolling into it would: the card covers the screen, the page moves under it, the card lifts,
// and only then does the voice start.
// Keys: Space pause/resume, ← / → previous / next, Esc stop. A wheel, a swipe or a navigation
// click hands control back: the presentation pauses (or stops, for a navigation click).

import { reduced } from "./fx.js";
import { loadAnime } from "./anime.js";

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const MOVE = 1100;   // ms to ease to a segment's start

// hold on each of n steps and glide to the next over the last quarter of its share
function stepped(p, n) {
  if (!n || n < 2) return p;
  const q = Math.min(n - 1e-6, p * n), k = Math.floor(q), f = q - k;
  const t = k < n - 1 && f > 0.75 ? ease((f - 0.75) / 0.25) : 0;
  return Math.min(1, (k + t) / (n - 1));
}

export function initPresent({ button, ui, segments, manifestUrl, label, t }) {
  if (!button || !ui) return;
  let manifest = null, i = -1, audio = null, playing = false, active = false, raf = 0;
  let segStart = 0, startY = 0, words = [], sentences = [], lastSentence = -1, carding = false, token = 0;
  const $ = (s) => ui.querySelector(s);
  const cap = $(".pz-cap"), title = $(".pz-title"), strip = $(".pz-strip"), time = $(".pz-time");
  const btnPlay = $(".pz-play"), btnPrev = $(".pz-prev"), btnNext = $(".pz-next"), btnStop = $(".pz-stop");

  async function load() {
    if (manifest) return manifest;
    try { manifest = await (await fetch(manifestUrl)).json(); } catch { manifest = {}; }
    return manifest;
  }
  const segs = () => segments();

  // ---------- captions: the sentence being spoken, its words lighting up ----------
  function buildCaption(id) {
    words = manifest[id]?.words ?? [];
    sentences = [];
    let cur = [];
    words.forEach((w, k) => { cur.push(k); if (/[.!?:]$/.test(w.text) || k === words.length - 1) { sentences.push(cur); cur = []; } });
    lastSentence = -1;
    if (!words.length) cap.textContent = manifest[id]?.text ?? "";
  }
  function paintCaption(sec) {
    if (!words.length) return;
    let s = sentences.findIndex((ks) => sec < words[ks.at(-1)].end + 0.15);
    if (s < 0) s = sentences.length - 1;
    if (s !== lastSentence) {
      lastSentence = s;
      cap.innerHTML = sentences[s].map((k) => `<span data-k="${k}">${words[k].text.replace(/[&<>]/g, "")}</span>`).join(" ");
    }
    cap.querySelectorAll("span").forEach((sp) => sp.classList.toggle("on", words[+sp.dataset.k].start <= sec));
  }

  // ---------- the strip and the title ----------
  function paintStrip() {
    strip.innerHTML = segs().map((_, k) => `<i class="${k < i ? "done" : k === i ? "cur" : ""}"><b></b></i>`).join("");
    const s = segs()[i];
    title.textContent = `${String(i + 1).padStart(2, "0")} / ${String(segs().length).padStart(2, "0")} · ${s ? label(s) : ""}`;
  }
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // ---------- the loop: scroll follows the clip ----------
  function frame(now) {
    raf = 0;
    if (!active || carding) return;
    const s = segs()[i];
    if (s && audio) {
      const dur = audio.duration || manifest[s.id]?.dur || 1, sec = audio.currentTime || 0;
      const p = Math.min(1, sec / dur);
      const [a, b] = s.at();
      const target = a + (b - a) * stepped(p, s.steps);
      const e = Math.min(1, (now - segStart) / MOVE);
      const y = e < 1 ? startY + (target - startY) * ease(e) : target;
      if (Math.abs(scrollY - y) > 0.5) scrollTo(0, y);
      paintCaption(sec);
      strip.querySelector("i.cur b")?.style.setProperty("--p", p.toFixed(3));
      time.textContent = `${fmt(sec)} / ${fmt(dur)}`;
    }
    if (playing) raf = requestAnimationFrame(frame);
  }

  // ---------- segments ----------
  function go(k) {
    const list = segs();
    if (k < 0) k = 0;
    if (k >= list.length) { stop(); return; }
    audio?.pause();
    i = k;
    const s = list[i];
    audio = new Audio(`assets/voice/present/${s.id}.mp3`);
    audio.preload = "auto";
    audio.addEventListener("ended", () => { if (active && playing) go(i + 1); });
    audio.addEventListener("error", () => setTimeout(() => active && playing && go(i + 1), 2500));
    if (list[i + 1]) { const pre = new Audio(`assets/voice/present/${list[i + 1].id}.mp3`); pre.preload = "auto"; }
    buildCaption(s.id);
    paintStrip();
    const my = ++token;
    if (playing && s.chapter && !reduced.matches) { chapterThen(s, my); return; }
    startY = scrollY; segStart = performance.now();
    if (playing) { audio.play().catch(() => pause()); if (!raf) raf = requestAnimationFrame(frame); }
    else { scrollTo(0, s.at()[0]); }
  }
  // the chapter card first: the page moves under it, then the voice starts on the revealed chapter
  async function chapterThen(s, my) {
    carding = true;
    cancelAnimationFrame(raf); raf = 0;
    ui.classList.add("carding");
    cap.textContent = "";
    try {
      const A = await loadAnime();
      if (A) await s.chapter(A, () => scrollTo(0, s.at()[0])); else scrollTo(0, s.at()[0]);
    } catch { scrollTo(0, s.at()[0]); }
    carding = false;
    ui.classList.remove("carding");
    if (!active) return;                        // stopped meanwhile
    if (my !== token) {                         // moved to another segment meanwhile: let it run now
      startY = scrollY; segStart = performance.now();
      if (playing && !raf) raf = requestAnimationFrame(frame);
      return;
    }
    buildCaption(s.id);
    startY = scrollY; segStart = performance.now();
    if (playing) { audio?.play().catch(() => pause()); if (!raf) raf = requestAnimationFrame(frame); }
  }
  function play() {
    if (carding) return;
    playing = true; ui.classList.remove("paused"); btnPlay.setAttribute("aria-label", t("presentPause"));
    startY = scrollY; segStart = performance.now();
    audio?.play().catch(() => {});
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function pause() {
    playing = false; ui.classList.add("paused"); btnPlay.setAttribute("aria-label", t("presentPlay"));
    audio?.pause();
  }
  async function start() {
    await load();
    active = true; playing = true;
    document.documentElement.classList.add("presenting");
    ui.hidden = false; button.setAttribute("aria-pressed", "true");
    requestAnimationFrame(() => ui.classList.add("in"));
    ui.classList.remove("paused");
    // start from the segment the reader is at
    const list = segs();
    let k = 0;
    list.forEach((s, n) => { if (s.at()[0] <= scrollY + 4) k = n; });
    go(k);
  }
  function stop() {
    active = false; playing = false; token++;
    audio?.pause(); audio = null;
    cancelAnimationFrame(raf); raf = 0;
    document.documentElement.classList.remove("presenting");
    button.setAttribute("aria-pressed", "false");
    ui.classList.remove("in");
    setTimeout(() => { if (!active) ui.hidden = true; }, reduced.matches ? 0 : 400);
  }

  button.addEventListener("click", () => (active ? stop() : start()));
  btnPlay.addEventListener("click", () => (playing ? pause() : play()));
  btnPrev.addEventListener("click", () => go(i - 1));
  btnNext.addEventListener("click", () => go(i + 1));
  btnStop.addEventListener("click", stop);
  strip.addEventListener("click", (e) => {
    const k = [...strip.children].indexOf(e.target.closest("i"));
    if (k >= 0) go(k);
  });
  addEventListener("keydown", (e) => {
    if (!active || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { e.preventDefault(); stop(); }
    else if (e.key === " ") { e.preventDefault(); if (!carding) playing ? pause() : play(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
  });
  // the reader takes over: a wheel or a swipe pauses, a navigation click stops
  addEventListener("wheel", () => active && playing && !carding && pause(), { passive: true });
  addEventListener("touchstart", (e) => { if (active && playing && !carding && !ui.contains(e.target)) pause(); }, { passive: true });
  document.addEventListener("click", (e) => { if (active && e.target.closest("#nav a, #hud a, .to-top")) stop(); }, true);
}
