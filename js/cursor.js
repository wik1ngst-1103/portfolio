// Instrument cursor: a precise orange dot, a four-corner reticle that trails it (anime.js
// animatable, so it eases instead of snapping), and a mono readout of the coordinates.
// Over a link, button, tab, tool chip or patch place the reticle locks on: it wraps the
// element's box, turns orange and the readout names what it is. Over the 3D stage it turns
// 45 degrees and reads DRAG. A click sends out a ping.
//
// Only for a fine pointer that can hover, and never under reduced motion. The native cursor is
// hidden only once anime.js has loaded and the overlay exists, so there is never a moment
// without a pointer. Per frame: one transform for the dot, animatable targets for the reticle,
// the readout text at most every 50 ms; elements are measured only on lock or while scrolling.

import { reduced } from "./fx.js";
import { loadAnime } from "./anime.js";

const TARGETS = 'a[href], button, [role="tab"], summary, label[for], .chip, .place';
const FREE = 26;          // reticle size when free, px
const PAD = 6;            // reticle padding around a locked element, px
const pad4 = (n) => String(Math.max(0, Math.round(n))).padStart(4, "0");

function kindOf(el) {
  if (el.matches(".chip")) return "tool";
  if (el.matches(".place")) return "node";
  if (el.matches('[role="tab"]')) return "tab";
  if (el.matches("a[href]")) return el.target === "_blank" ? "ext link" : "link";
  return "btn";
}

export async function initCursor() {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  if (!fine.matches || reduced.matches) return;
  const A = await loadAnime();
  if (!A) return;
  const { createAnimatable, animate } = A;

  const root = document.createElement("div");
  root.className = "ptr"; root.setAttribute("aria-hidden", "true");
  root.innerHTML = `<div class="ptr-ret"><b class="tl"></b><b class="tr"></b><b class="bl"></b><b class="br"></b></div><i class="ptr-dot"></i><span class="ptr-tag"></span>`;
  document.body.append(root);
  const ret = root.querySelector(".ptr-ret"), dot = root.querySelector(".ptr-dot"), tag = root.querySelector(".ptr-tag");

  const R = createAnimatable(ret, {
    x: 420, y: 420, width: { unit: "px", duration: 360 }, height: { unit: "px", duration: 360 }, rotate: { unit: "deg", duration: 500 },
    ease: "out(4)",
  });
  const T = createAnimatable(tag, { x: 520, y: 520, ease: "out(4)" });

  let px = innerWidth / 2, py = innerHeight / 2, raf = 0, trail = 0, lock = null, mode = "", lastText = 0, visible = false;

  function place() {
    raf = 0;
    dot.style.translate = `${px}px ${py}px`;
    let x, y, w, h;
    if (lock) {
      const r = lock.getBoundingClientRect();
      x = r.left - PAD; y = r.top - PAD; w = r.width + PAD * 2; h = r.height + PAD * 2;
    } else {
      w = h = FREE; x = px - FREE / 2; y = py - FREE / 2;
    }
    R.x(x); R.y(y); R.width(w); R.height(h); R.rotate(mode === "drag" ? 45 : 0);
    T.x(x + w + 8); T.y(y + h + 2);
    const now = performance.now();
    if (!lock && mode !== "drag") {
      if (now - lastText > 50) { lastText = now; tag.textContent = `x ${pad4(px)} · y ${pad4(py)}`; }
      else if (!trail) trail = setTimeout(() => { trail = 0; lastText = 0; kick(); }, 60);   // settle on the final position
    }
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(place); };

  function retarget(el) {
    const t = el?.closest?.(TARGETS) || null;
    const stage = !t && el?.closest?.(".stage");
    // very large hit areas (full-width rows) get the colour but not the wrap
    const big = t && (() => { const r = t.getBoundingClientRect(); return r.width > 520 || r.height > 180; })();
    const nextLock = t && !big ? t : null;
    const nextMode = t ? "lock" : stage ? "drag" : "";
    if (nextLock === lock && nextMode === mode) return;
    lock = nextLock; mode = nextMode;
    root.classList.toggle("lock", !!t);
    root.classList.toggle("drag", !!stage);
    if (t) tag.textContent = kindOf(t);
    else if (stage) tag.textContent = "drag";
    kick();
  }

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") { if (visible) { visible = false; root.classList.remove("on"); } return; }
    px = e.clientX; py = e.clientY;
    if (!visible) { visible = true; root.classList.add("on"); }
    kick();
  }, { passive: true });
  document.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") retarget(e.target); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { visible = false; root.classList.remove("on"); });
  // after a scroll the element under the pointer changes without a pointerover; one hit test per frame
  let sraf = 0;
  addEventListener("scroll", () => {
    if (!visible || sraf) return;
    sraf = requestAnimationFrame(() => { sraf = 0; retarget(document.elementFromPoint(px, py)); kick(); });
  }, { passive: true });

  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    const ping = document.createElement("i");
    ping.className = "ptr-ping"; ping.style.translate = `${e.clientX}px ${e.clientY}px`;
    root.append(ping);
    animate(ping, { scale: [0.3, 2.6], opacity: [0.7, 0], duration: 520, ease: "outExpo", onComplete: () => ping.remove() });
    animate(dot, { scale: [0.4, 1], duration: 380, ease: "outBack(3)" });
  }, { passive: true });

  document.documentElement.classList.add("has-cursor");
  // stop cleanly if the viewer turns on reduced motion or the pointer stops being fine
  const off = () => { if (reduced.matches || !fine.matches) { document.documentElement.classList.remove("has-cursor"); root.remove(); } };
  reduced.addEventListener("change", off); fine.addEventListener("change", off);
}
