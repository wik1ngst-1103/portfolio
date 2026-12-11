// "What I shipped": the projects dealt like cards, one card per wheel step.
// The section is N screens tall and holds a sticky table. The deck (face down) sits on the right,
// the card being read sits in the middle, the dealt pile (face up) on the left. The scroll through
// the section is a continuous position p from 0 to N-1: as p grows, the middle card slides onto the
// pile and the next card comes off the deck, flipping face up on its way to the middle; scrolling
// back runs it in reverse. Markers one screen apart (#card-0 … #card-N) are the glide stops, so one
// wheel step deals exactly one card. The index in the header (03 / 08) and the ticks follow p.
// Reduced motion keeps the same positions, without the flip in between (the card just swaps).
// Compact screens (phones): no table. The cards stack face up in a plain list that scrolls
// natively; each marker sits on its card so the #card-i links still land on it.

import { reduced, compact, docTop } from "./fx.js";

const TOP = 56;   // sticky top bar
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export function initDeal(root) {
  if (!root) return { refresh() {} };
  let lastW = 0, lastH = 0, cards = [], ticks = [], n = 1, screen = 1, raf = 0, cur = -1, num = null, cnt = null, deckN = null, pileN = null, table = null;

  function refresh() {
    cards = [...root.querySelectorAll(".pcard")];
    ticks = [...root.querySelectorAll(".deal-ticks a")];
    num = root.querySelector(".deal-num");
    const total = root.querySelector(".deal-idx small"); cnt = root.querySelector("#deal-count");
    deckN = root.querySelector(".deck-n"); pileN = root.querySelector(".pile-n");
    table = root.querySelector(".table");
    n = Math.max(1, cards.length);
    if (total) total.textContent = `/ ${String(n).padStart(2, "0")}`;
    if (compact.matches) { flat(); return; }
    lastW = innerWidth; lastH = innerHeight;
    screen = innerHeight - TOP;
    root.style.height = `${n * screen}px`;
    root.querySelectorAll(".deal-stop").forEach((m, i) => (m.style.top = `${i * screen}px`));
    cur = -1;
    frame();
  }

  function flat() {
    root.style.height = "";
    cards.forEach((c) => { c.style.transform = ""; c.style.zIndex = ""; c.classList.remove("flip", "down", "is-cur"); c.removeAttribute("aria-hidden"); });
    root.querySelectorAll(".deal-stop").forEach((m, i) => { const c = cards[i]; m.style.top = c ? `${docTop(c) - docTop(root)}px` : "0px"; });
    if (cnt) cnt.textContent = `${String(n).padStart(2, "0")}`;
    cur = -1;
  }
  function frame() {
    raf = 0;
    if (!table || !cards.length || compact.matches) return;
    // layout offsets, not the on-screen rect (which the portal distorts)
    const p = Math.min(n - 1, Math.max(0, (scrollY + TOP - docTop(root)) / screen));
    const W = table.clientWidth, narrow = W < 900;
    // the deck and the pile sit clear of the middle card: half the card, half a scaled side card and
    // a gap; on a table too narrow for that they keep to the edges and tuck under the middle card
    // the side cards shrink (down to 0.32) when the room beside the middle card is short
    const cw = cards[0].offsetWidth || 600, GAP = 56;
    const side = narrow ? 0.42 : Math.max(0.32, Math.min(0.5, (W / 2 - cw / 2 - GAP - 12) / cw));
    const off = Math.min(cw / 2 + (cw * side) / 2 + GAP, W / 2 - (cw * side) / 2 - 12);
    cards.forEach((c, i) => {
      const d = i - p, tilt = ((i * 37) % 9) - 4;               // a fixed small angle per card on the pile
      let x, y, r, ry, s, z;
      if (d >= 1) {                     // in the deck, face down
        const k = Math.min(d - 1, 5);
        x = off + k * 3; y = -k * 3; r = 3; ry = 180; s = side; z = 100 - i;
      } else if (d > 0) {               // coming off the deck, flipping on the way
        const t = ease(1 - d);
        x = lerp(off, 0, t); y = -Math.sin(Math.PI * t) * 46; r = lerp(3, 0, t); ry = reduced.matches ? (t < 0.5 ? 180 : 0) : lerp(180, 0, t); s = lerp(side, 1, t); z = 300;
      } else if (d > -1) {              // leaving the middle for the pile
        const t = ease(-d);
        x = lerp(0, -off, t); y = -Math.sin(Math.PI * t) * 34; r = lerp(0, tilt, t); ry = 0; s = lerp(1, side, t); z = 250;
      } else {                          // on the pile, face up, newer cards on top
        const k = Math.min(-d - 1, 5);
        x = -off - k * 2; y = k * 2; r = tilt; ry = 0; s = side; z = 100 + i;
      }
      // 3D only while the card turns over: a resting card (face up, or face down in the deck) gets a
      // plain 2D transform, which the browser antialiases cleanly at a tilt (3D layers came out jagged)
      const flipping = ry > 0.5 && ry < 179.5;
      c.classList.toggle("flip", flipping);
      c.classList.toggle("down", ry >= 179.5);
      c.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)${flipping ? ` rotateY(${ry.toFixed(1)}deg)` : ""} scale(${s.toFixed(3)})`;
      c.style.zIndex = z;
      c.classList.toggle("is-cur", Math.abs(d) < 0.5);
    });
    const k = Math.round(p);
    if (k !== cur) {
      cur = k;
      const pad = (v) => String(v).padStart(2, "0");
      if (num) { num.textContent = pad(k + 1); num.classList.remove("bump"); void num.offsetWidth; num.classList.add("bump"); }
      if (cnt) cnt.textContent = `${pad(k + 1)} / ${pad(n)}`;
      if (deckN) deckN.textContent = String(n - k - 1);
      if (pileN) pileN.textContent = String(k);
      ticks.forEach((a, i) => { a.classList.toggle("cur", i === k); a.classList.toggle("done", i < k); });
      cards.forEach((c, i) => c.setAttribute("aria-hidden", String(i !== k)));
    }
  }

  // a click on the deck deals the next card, on the pile takes the last one back (through the tick links,
  // so the glide carries it)
  root.addEventListener("click", (e) => {
    const c = e.target.closest(".pcard");
    if (!c || compact.matches || c.classList.contains("is-cur")) return;
    const i = cards.indexOf(c), to = i > cur ? cur + 1 : cur - 1;
    ticks[to]?.click();
  });

  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  // only a real resize re-measures (a phone's toolbar changes innerHeight while scrolling)
  addEventListener("resize", () => {
    if (compact.matches) { flat(); return; }
    if (innerWidth !== lastW || Math.abs(innerHeight - lastH) > 140) refresh();
  });
  compact.addEventListener("change", refresh);
  new ResizeObserver(() => { if (compact.matches) flat(); }).observe(root);
  refresh();
  return { refresh };
}
