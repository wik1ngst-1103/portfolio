// Portal transition for the navigation (top bar, side index, back-to-top), played by js/glide.js.
// A portal opens in the middle of the screen and the things on screen are drawn into it one by one:
// text, headings, cards, buttons, images, the terminal windows, each spiralling into the centre,
// the nearest first. The backgrounds stay where they are (section grounds, grids, the canvases).
// While nothing is left the page jumps to the destination (onSwap); then what is on screen there
// spirals back out of the portal to its place, and the portal closes.
// With a chapter (a chapter card, as js/chapter.js plays it), the card takes over after the way in.
//
// The motion uses the individual `translate`, `rotate` and `scale` properties and a `filter` opacity,
// so it composes with whatever transform or opacity an element already has (the dealt cards, the
// slider, the page entrances) and nothing has to be restored but those four properties.

import { cssVar } from "./fx.js";

// the pieces that fly: top-most matches only, so a card goes as one piece and loose text goes line by line
const PIECES = [
  "h1", "h2", "h3", "h4", "p", "li", "dt", "dd", "img", "video", "figure", "pre", "blockquote",
  "button", ".btn", ".tag", ".pill", ".chip", ".pcard", ".tty", ".player", ".card", ".pf", ".jp-year",
  ".pa-row", ".ch-chips span", ".mid-name", ".req-chip", ".films button", ".deal-idx", ".panel", "svg.mouse",
].join(",");
const MAX = 140;

function collect(root) {
  const vw = innerWidth, vh = innerHeight, picked = [];
  for (const el of root.querySelectorAll(PIECES)) {
    if (picked.length >= MAX) break;
    if (el.closest(".chapter, .portal, .vh, [hidden]")) continue;
    if (picked.some((p) => p.contains(el))) continue;            // inside a piece already taken
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
    picked.push(el);
  }
  const cx = vw / 2, cy = vh / 2;
  return picked.map((el) => {
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    return { el, x, y, dx: x - cx, dy: y - cy, d: Math.hypot(x - cx, y - cy), spin: Math.random() < 0.5 ? -1 : 1, keep: el.style.filter };
  });
}

const easeIn = (t) => t * t * t;
const easeOut = (t) => 1 - (1 - t) ** 3;

// place one piece at progress e (0: home, 1: in the portal) along a spiral
function place(p, e, turn) {
  const a = e * turn * p.spin, k = 1 - e, c = Math.cos(a), s = Math.sin(a);
  const tx = (p.dx * c - p.dy * s) * k - p.dx, ty = (p.dx * s + p.dy * c) * k - p.dy;
  const st = p.el.style;
  st.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
  st.rotate = `${(e * 220 * p.spin).toFixed(1)}deg`;
  st.scale = (1 - e * 0.96).toFixed(3);
  st.filter = `${p.keep ? p.keep + " " : ""}opacity(${(1 - Math.max(0, e - 0.7) / 0.3).toFixed(3)})`;
}
function release(pieces) {
  for (const p of pieces) { const st = p.el.style; st.translate = st.rotate = st.scale = ""; st.filter = p.keep; }
}

// run the pieces from e0 to e1 over `dur`, each starting after a delay set by its distance
function fly(pieces, { dir, dur, spread, turn }) {
  const maxD = Math.max(1, ...pieces.map((p) => p.d));
  return new Promise((resolve) => {
    const t0 = performance.now(), total = dur + spread;
    const tick = (now) => {
      const t = now - t0;
      for (const p of pieces) {
        // in: the nearest go first; out: the nearest come out first too, the far ones last
        const start = (p.d / maxD) * spread, u = Math.min(1, Math.max(0, (t - start) / dur));
        place(p, dir > 0 ? easeIn(u) : 1 - easeOut(u), turn);
      }
      if (t < total) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export function playPortal(A, { label = "", onSwap, chapter = null }) {
  const main = document.querySelector("main") || document.body;
  const el = document.createElement("div");
  el.className = "portal";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<canvas class="portal-cv"></canvas>
    <div class="portal-core"><i class="pr r1"></i><i class="pr r2"></i><i class="pr r3"></i><i class="pr-hole"></i></div>
    <span class="portal-chip"><svg><use href="#i-arrow"/></svg><b></b><span class="portal-pct">000%</span></span>`;
  el.querySelector("b").textContent = label;
  document.body.append(el);
  const core = el.querySelector(".portal-core"), chip = el.querySelector(".portal-chip"), pct = el.querySelector(".portal-pct");

  // a light stream of specks into (and out of) the centre, under the pieces
  const cv = el.querySelector(".portal-cv"), ctx = cv.getContext("2d"), dpr = Math.min(devicePixelRatio, 2);
  const W = innerWidth, H = innerHeight, R = Math.hypot(W, H) / 2;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const acc = cssVar("--acc") || "#ff5b1f", ink = cssVar("--ink") || "#888";
  const specks = Array.from({ length: 90 }, () => ({ a: Math.random() * Math.PI * 2, r: R * (0.3 + Math.random() * 0.8), s: 1.5 + Math.random() * 2, hot: Math.random() < 0.4, k: 0.6 + Math.random() * 0.8 }));
  const sp = { u: 0, dir: 1, on: 1 };
  let live = true;
  (function draw() {
    if (!live) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of specks) {
      const u = Math.min(1, Math.max(0, sp.u * p.k)), r = p.r * (1 - u), a = p.a + u * 3 * sp.dir;
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, sp.u * 1.1)) * 0.7 * sp.on;
      ctx.fillStyle = p.hot ? acc : ink;
      ctx.fillRect(W / 2 + Math.cos(a) * r - p.s / 2, H / 2 + Math.sin(a) * r - p.s / 2, p.s, p.s);
    }
    requestAnimationFrame(draw);
  })();
  const close = () => { live = false; el.remove(); };
  const prog = { p: 0 };
  A.animate(prog, { p: 1, duration: chapter ? 1000 : 2400, ease: "inOutQuad", onUpdate: () => (pct.textContent = String(Math.round(prog.p * 100)).padStart(3, "0") + "%") });

  const IN = { dir: 1, dur: 620, spread: 260, turn: 2.6 }, OUT = { dir: -1, dur: 1100, spread: 420, turn: 2.6 };   // the way out runs slower, so the new page settles in
  return (async () => {
    const old = collect(main);
    // open the portal, draw the old page in
    A.animate(core, { scale: [0, 1], rotate: [-90, 0], duration: 460, ease: "outBack(1.4)" });
    A.animate(chip, { opacity: [0, 1], y: [10, 0], duration: 320, delay: 80, ease: "outExpo" });
    A.animate(sp, { u: [0, 1], duration: 820, ease: "inQuad" });
    await fly(old, IN);

    if (chapter) {
      // the chapter card covers the screen; the page jumps under it and the old pieces go home unseen
      A.animate(chip, { opacity: 0, duration: 160 });
      A.animate(core, { scale: [1, 1.6], opacity: [1, 0], duration: 260, ease: "inQuad" });
      try {
        await chapter(A, () => { onSwap?.(); release(old); close(); });
      } finally { release(old); close(); }
      return;
    }

    // jump while nothing is left on screen, then pull the new page's pieces in to the centre first
    // all in one go, before the browser paints: jump, measure the new screen (a forced layout),
    // and put its pieces in the portal, so it never shows in place first
    onSwap?.();
    release(old);
    const fresh = collect(main);
    fresh.forEach((p) => place(p, 1, IN.turn));
    sp.dir = -1;
    A.animate(sp, { u: [1, 0], duration: 1300, ease: "outQuad" });
    await fly(fresh, OUT);
    release(fresh);
    A.animate(chip, { opacity: 0, y: -8, duration: 240, ease: "inQuad" });
    await new Promise((r) => A.animate(core, { scale: 0, rotate: 90, duration: 380, ease: "inBack(1.4)", onComplete: r }));
    close();
  })();
}
