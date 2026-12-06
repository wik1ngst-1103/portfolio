// Chapter card: a few seconds of film-style title between the hero and the first section.
// A hairline frame with orange corner ticks draws in, a timecode runs, "Chapter 01 —— Tools" slides in on a drawn rule,
// the title rises letter by letter out of its line while a scanline sweeps down, the copy follows word by word; then the
// card wipes up and reveals Plan Atlas. The page scrolls to the section behind the card
// (onCover), so nothing jumps when it lifts.
// Any wheel / key / click / swipe after the first moment skips to the exit.
// Played by js/glide.js with the loaded anime.js module.

const norm = (s) => String(s).normalize("NFC");
const chars = (text) => norm(text).split(" ").map((w) =>
  `<span class="ch-w">${[...w].map((c) => `<span class="ch-c">${c.replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[m])}</span>`).join("")}</span>`).join(" ");
const words = (text) => norm(text).split(" ").map((w) => `<span class="ch-word">${w.replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[m])}</span>`).join(" ");

const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
const plays = new Map();   // per chapter: a repeat view runs faster

// the card's inside, shared by the overlay and the in-page chapter
export function chapterHTML({ no, tag, title, body, cmd = "", chips = [], foot = "" }) {
  const n = no.replace(/\D+/g, "");
  return `
    <i class="ch-bar ch-top"></i><i class="ch-bar ch-bot"></i><i class="ch-scan"></i>
    <div class="ch-meta ch-m1"><span class="ch-rec">${esc(cmd)}</span><span class="ch-tc">00:00:00:00</span></div>
    <div class="ch-meta ch-m2"><span>${n ? "CH." + n : ""}${foot ? ` · ${esc(foot)}` : ""}</span><span>wik1ngst / portfolio</span></div>
    <div class="ch-in">
      <p class="ch-no"><span class="ch-n">${esc(no)}</span><i class="ch-rule"></i><span class="ch-tag">${esc(tag)}</span></p>
      <h2 class="ch-title">${chars(title)}</h2>
      <p class="ch-body">${words(body)}</p>
      ${chips.length ? `<p class="ch-chips">${chips.map((c) => `<span>${esc(c)}</span>`).join("")}</p>` : ""}
    </div>`;
}

// the entrance, shared too: frame, scanline, meta, "Chapter NN —— tag", title, copy, chips
function enter(tl, el, A, at = 0) {
  const { stagger } = A, $ = (s) => el.querySelector(s), $$ = (s) => el.querySelectorAll(s);
  tl.add($$(".ch-bar"), { scaleX: [0, 1], duration: 760, ease: "inOutQuart" }, at)
    .add($(".ch-scan"), { y: [0, el.offsetHeight], opacity: [{ to: 1, duration: 80 }, { to: 1, duration: 900 }, { to: 0, duration: 220 }], duration: 1200, ease: "inOutQuart" }, at + 420)
    .add($$(".ch-meta"), { opacity: [0, 1], duration: 400, delay: stagger(120) }, at + 300)
    .add($(".ch-n"), { opacity: [0, 1], x: [-24, 0], duration: 600, ease: "outExpo" }, at + 380)
    .add($(".ch-rule"), { scaleX: [0, 1], duration: 760, ease: "inOutQuart" }, at + 440)
    .add($(".ch-tag"), { opacity: [0, 1], x: [24, 0], duration: 600, ease: "outExpo" }, at + 820)
    .add($$(".ch-c"), { opacity: [0, 1], y: ["105%", "0%"], duration: 820, delay: stagger(22), ease: "outExpo" }, at + 560)
    .add($$(".ch-word"), { opacity: [0, 1], y: [10, 0], duration: 560, delay: stagger(24), ease: "outQuart" }, at + 1150);
  const chips = $$(".ch-chips span");
  if (chips.length) tl.add(chips, { opacity: [0, 1], y: [12, 0], duration: 520, delay: stagger(90), ease: "outExpo" }, at + 1500);
  return tl;
}

// a running timecode while fn() says the card is live
function timecode(el, live) {
  const tc = el.querySelector(".ch-tc"), t0 = performance.now();
  const tick = (now) => {
    if (!live() || !tc.isConnected) return;
    const s = (now - t0) / 1000, f = Math.floor((s % 1) * 24);
    tc.textContent = `00:00:${String(Math.floor(s)).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function playChapter(A, { no, tag, title, body, cmd }, { onCover, onReveal } = {}) {
  const { createTimeline, stagger } = A;
  const el = document.createElement("div");
  el.className = "chapter";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = chapterHTML({ no, tag, title, body, cmd });
  document.body.append(el);

  const $ = (s) => el.querySelector(s), $$ = (s) => el.querySelectorAll(s);
  const t0 = performance.now();
  let live = true;
  timecode(el, () => live);

  const EXIT = 2700;
  return new Promise((resolve) => {
    const tl = createTimeline({
      onComplete: () => { live = false; off(); el.remove(); resolve(); },
    });
    tl.add(el, { opacity: [0, 1], duration: 260, ease: "outQuad" }, 0)
      .call(() => onCover?.(), 280);
    enter(tl, el, A, 0);
    tl
      // exit: the type lifts out, the frame folds in, then the card rolls up from the bottom with the
      // orange scanline riding its edge while the section behind starts to build (onReveal)
      .add($$(".ch-c"), { opacity: 0, y: "-105%", duration: 460, delay: stagger(8), ease: "inQuart" }, EXIT)
      .add([$(".ch-no"), $(".ch-body"), ...$$(".ch-meta")], { opacity: 0, y: -14, duration: 360, delay: stagger(40), ease: "inQuad" }, EXIT + 40)
      .add($$(".ch-bar"), { scaleX: 0, duration: 480, ease: "inOutQuart" }, EXIT + 260)
      .call(() => onReveal?.(), EXIT + 420)
      .add(el, { clipPath: ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"], duration: 900, ease: "inOutQuart" }, EXIT + 440)
      .add($(".ch-scan"), { y: [innerHeight - 1, 0], opacity: [{ to: 1, duration: 60 }, { to: 1, duration: 700 }, { to: 0, duration: 140 }], duration: 900, ease: "inOutQuart" }, EXIT + 440);
    const seen = plays.get(no) || 0;
    plays.set(no, seen + 1);
    if (seen > 0) tl.speed = 1.35;   // shorter the second time round

    // skipping: jump to the exit once the card has covered the page
    const skip = () => { if (performance.now() - t0 > 650 && tl.currentTime < EXIT) tl.seek(EXIT); };
    const opts = { passive: true };
    addEventListener("wheel", skip, opts); addEventListener("keydown", skip); addEventListener("pointerdown", skip); addEventListener("touchmove", skip, opts);
    function off() { removeEventListener("wheel", skip, opts); removeEventListener("keydown", skip); removeEventListener("pointerdown", skip); removeEventListener("touchmove", skip, opts); }
  });
}
