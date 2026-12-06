// Plan Atlas step changes, choreographed with anime.js so a reader who is scrolling through the
// pinned story sees that something moves: the requirement state scrambles into the new one,
// the current row slides in from the direction of travel, its node sends out a ping and the
// matching segment of the scroll meter fills. Without anime.js (not loaded yet, or failed)
// the state text is simply set.

import { loadAnime } from "./anime.js";
import { reduced } from "./fx.js";
import { countUp } from "./scroll.js";

let A = null;
loadAnime().then((m) => { A = m; });

const GLYPHS = "▮▯/\\<>_=+*#01";
const pad2 = (n) => String(n).padStart(2, "0");

function scramble(el, to) {
  const from = el.textContent || "";
  const len = Math.max(from.length, to.length);
  const st = { p: 0 };
  A.animate(st, {
    p: 1, duration: 420, ease: "outQuad",
    onUpdate: () => {
      const done = Math.floor(st.p * len);
      let s = "";
      for (let k = 0; k < len; k++) s += k < done ? (to[k] || "") : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = s.trimEnd();
    },
    onComplete: () => { el.textContent = to; },
  });
}

// i: new step, prev: previous step (-1 on first paint), ladder: the steps data
export function atlasStep(i, prev, ladder) {
  const state = document.getElementById("ladder-state"), count = document.getElementById("ladder-n");
  const hint = document.querySelector(".atlas-hint");
  const total = ladder.length, name = ladder[i].s;
  if (count) count.textContent = `${pad2(i + 1)}/${pad2(total)}`;
  hint?.querySelector(".n")?.replaceChildren(`${pad2(i + 1)}/${pad2(total)}`);
  hint?.classList.toggle("done", i === total - 1);
  const segs = hint ? [...hint.querySelectorAll(".seg i")] : [];
  segs.forEach((s, k) => s.classList.toggle("on", k <= i));

  if (!A || reduced.matches || prev < 0 || prev === i) { if (state) state.textContent = name; return; }
  const { animate, stagger } = A;
  if (state) scramble(state, name);

  const li = document.querySelectorAll("#ladder li")[i];
  if (li) {
    const dir = i > prev ? 1 : -1;
    const parts = [...li.querySelectorAll("code, span")];
    // hand the row back to the stylesheet afterwards: an inline opacity would keep it lit after the step moves on
    animate(parts, { x: [-12 * dir, 0], opacity: [0.25, 1], duration: 460, delay: stagger(70), ease: "outExpo",
      onComplete: () => parts.forEach((p) => { p.style.opacity = ""; p.style.transform = ""; }) });
    const sweep = document.createElement("i");          // a light pass across the lit band, clipped to it
    sweep.className = "row-sweep"; sweep.innerHTML = "<i></i>"; li.append(sweep);
    animate(sweep.firstChild, { x: ["-100%", "240%"], duration: 700, ease: "inOutQuad", onComplete: () => sweep.remove() });
    const ping = document.createElement("i");
    ping.className = "node-ping"; li.append(ping);
    animate(ping, { scale: [1, 3.2], opacity: [0.7, 0], duration: 650, ease: "outExpo", onComplete: () => ping.remove() });
  }
  const seg = segs[i];
  if (seg && i > prev) animate(seg, { scaleX: [0, 1], duration: 360, ease: "outExpo" });
  if (count) animate(count, { y: [6 * Math.sign(i - prev), 0], opacity: [0, 1], duration: 360, ease: "outExpo",
    onComplete: () => { count.style.opacity = ""; count.style.transform = ""; } });
}

// The facts readout prints like a terminal the first time it comes into view:
// the command line first, then each row slides in from the left, one after another.
// While the chapter card holds it (box.dataset.hold), the card's entrance prints it instead.
const factRows = (box) => [...box.querySelectorAll(".pa-cmd, .pa-tag, .pa-rule, .pa-row")];
function printFacts(box, M) {
  const rows = factRows(box);
  box.dataset.printed = "1";
  box.querySelectorAll(".count").forEach((c) => countUp(c, +c.dataset.to));
  if (!M) { rows.forEach((r) => { r.style.opacity = ""; r.style.transform = ""; }); return; }
  M.animate(rows, { opacity: [0, 1], x: [-14, 0], duration: 420, delay: M.stagger(90), ease: "outExpo",
    onComplete: () => rows.forEach((r) => { r.style.opacity = ""; r.style.transform = ""; }) });
}
export function factsIn(box) {
  if (!box) return;
  if (reduced.matches) return;
  factRows(box).forEach((r) => (r.style.opacity = "0"));
  const io = new IntersectionObserver(async ([e]) => {
    if (box.dataset.printed) { io.disconnect(); return; }
    if (!e.isIntersecting || box.dataset.hold) return;
    io.disconnect();
    printFacts(box, A || (await loadAnime()));
  }, { rootMargin: "-10% 0px" });
  io.observe(box);
}

// Entering Plan Atlas from the chapter card: hide() while the card covers the page, then play()
// as the card rolls up: the timeline column rises row by row, the film opens from the top,
// the film tabs follow, and the facts panel unrolls left to right. Inline styles are handed
// back to the stylesheet afterwards (the scroll story styles these elements by class).
// stop a running anime.js tween on an element so a new one can take over cleanly
const M_stop = (el) => { try { (A?.utils?.remove || A?.remove)?.(el); } catch { /* nothing running */ } };

export function atlasEnter() {
  const root = document.getElementById("atlas");
  if (!root || reduced.matches) return { hide() {}, play() {} };
  const q = (s) => [...root.querySelectorAll(s)];
  let rise = [], player = null, facts = null, hint = null;
  const all = () => [...rise, player, facts, hint].filter(Boolean);
  return {
    hide() {
      rise = q(".atlas-top, .mid-name, .req-chip, #ladder li, .ladder-note, .films button, .film-lead");
      player = root.querySelector(".player"); facts = root.querySelector("#atlas-about .pa-facts"); hint = root.querySelector(".atlas-hint");
      all().forEach((e) => (e.style.opacity = "0"));
      if (facts) {   // its rows print again once the panel has opened
        facts.dataset.hold = "1";
        factRows(facts).forEach((r) => { M_stop(r); r.style.opacity = "0"; });
      }
    },
    play(M) {
      if (!M) { all().forEach((e) => (e.style.opacity = "")); if (facts) { delete facts.dataset.hold; printFacts(facts, null); } return; }
      const { createTimeline, stagger } = M;
      const clean = () => all().forEach((e) => { e.style.opacity = ""; e.style.transform = ""; e.style.clipPath = ""; });
      const tl = createTimeline({ defaults: { ease: "outExpo" }, onComplete: clean });
      tl.add(rise, { opacity: [0, 1], y: [34, 0], duration: 820, delay: stagger(55) }, 120);
      if (player) tl.add(player, { opacity: [0, 1], clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"], scale: [1.03, 1], duration: 1000, ease: "inOutQuart" }, 200);
      if (facts) tl.add(facts, { opacity: [0, 1], clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"], duration: 900, ease: "inOutQuart" }, 520)
        .call(() => { delete facts.dataset.hold; printFacts(facts, M); }, 1320);
      if (hint) tl.add(hint, { opacity: [0, 1], duration: 500, ease: "outQuad" }, 1000);
    },
  };
}
