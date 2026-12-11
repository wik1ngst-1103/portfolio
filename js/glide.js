// Animated in-page travel, driven by anime.js.
//
// 1. The hero is one snap page. Inside it, a downward scroll (wheel, trackpad, swipe,
//    ArrowDown / PageDown / Space) glides straight to the first section; at the top of that
//    section (or anywhere in the hero), an upward scroll (ArrowUp / PageUp / Shift+Space)
//    glides back to the top. Leaving, the hero copy lifts away in a stagger; returning, it
//    assembles again as the hero arrives. An orange scanline sweeps the screen in the
//    direction of travel and a mono chip names the destination with a running percentage.
// 2. In-page links (nav, buttons, progress rail) glide the same way.
//
// Performance: the non-passive wheel/touch listeners are attached only while the page is
// in the snap zone (the hero plus a short band into the first section) or a glide runs, so
// normal scrolling elsewhere stays on the compositor. The section offset is cached and
// refreshed when the hero resizes. The glide writes one scroll position per frame.
// Reduced motion, or anime.js failing to load: an instant (or native smooth) jump.

import { reduced, compact, docTop } from "./fx.js";
import { loadAnime } from "./anime.js";
import { playPortal } from "./portal.js";

const TOP = 56;          // sticky top bar
const ARM = 4;           // px from the top that counts as "at the top"
const BAND = 120;        // px into the first section where an upward scroll still glides home
const INERTIA = 450;     // ms to swallow trackpad momentum after landing

// stops: [{ el, chapter?, back? }] or a function returning them (back(): chip text for the screen above the first stop)
// one-screen pages further down (the About chapter and its two parts):
// a downward scroll in the screen above a stop glides onto it, an upward scroll at a stop glides
// back one screen. A stop with a chapter plays its card when entered going down.
export function initGlide({ hero, first, label, story, names = {}, chapter = null, stops: stopsIn = [] }) {   // names.story: chip text for the way back into the story; chapter(A, onCover): card played on the way out of the hero
  let busy = false, lockUntil = 0, armed = false, touchY = null;

  // a target is an element, or { y, name } for a scroll position (the end of the pinned story)
  // layout offsets, not the on-screen rect: a target is measured mid-portal, while <main> is transformed
  const yOf = (t) => (typeof t.y === "number" ? t.y : Math.max(0, Math.round(docTop(t) - TOP)));
  let firstY = yOf(first);

  // Second gate: the pinned Plan Atlas story. On its last step a downward scroll glides to the
  // part after it; from the top of that part an upward scroll glides back to the story's end.
  // Off when the story is not pinned (narrow or short screens).
  let gate = null;
  function measure() {
    firstY = yOf(first);
    gate = null;
    const pin = story?.querySelector(".atlas");
    if (!story || !pin || getComputedStyle(pin).position !== "sticky" || !story.nextElementSibling) return;
    const top = yOf(story), span = Math.max(1, story.offsetHeight - (innerHeight - TOP));
    const next = story.nextElementSibling;
    gate = { last: top + span * 0.8, end: top + span, next, nextY: yOf(next) };
  }
  measure();
  new ResizeObserver(() => { measure(); sync(); }).observe(hero);
  addEventListener("resize", measure);
  // main.js may be imported after the load event (js boot is deferred on a splash visit): run now if it has passed
  if (document.readyState === "complete") measure(); else addEventListener("load", measure);

  // stops are read and measured live: they may be rendered after this runs (or again on a language
  // switch), and content above them changes height as it renders. stopsIn: an array or a function.
  const screen = () => innerHeight - TOP;
  const allStops = () => (typeof stopsIn === "function" ? stopsIn() : stopsIn).filter((s) => s.el?.isConnected);
  let stops = [];
  const stopYs = () => (stops = allStops()).map((s) => yOf(s.el));

  // where a downward / upward scroll should glide from here, or null for a normal scroll
  function downTarget() {
    if (scrollY < firstY - 8) return first;
    if (gate && scrollY >= gate.last && scrollY < gate.nextY - 8) return gate.next;
    const ys = stopYs();
    for (let i = 0; i < ys.length; i++) if (scrollY >= ys[i] - screen() - 8 && scrollY < ys[i] - 8) return stops[i].el;
    return null;
  }
  function upTarget() {
    if (scrollY > ARM && scrollY <= firstY + BAND) return hero;
    if (gate && scrollY > gate.end + 8 && scrollY <= gate.nextY + BAND) return { y: Math.round(gate.end), name: names.story || "" };
    const ys = stopYs();
    for (let i = ys.length - 1; i >= 0; i--) {
      if (scrollY < ys[i] - 4 || scrollY > ys[i] + BAND) continue;
      const prev = i > 0 && ys[i - 1] >= ys[i] - screen() - 8 ? stops[i - 1].el : null;
      return prev || { y: Math.max(0, ys[i] - screen()), name: stops[i].back?.() || "" };
    }
    return null;
  }
  const inStops = () => { const ys = stopYs(); return ys.length > 0 && scrollY >= ys[0] - screen() - 16 && scrollY <= ys[ys.length - 1] + BAND; };
  // on compact screens nothing snaps: swipes scroll the page natively (links still glide)
  const inZone = () => !compact.matches && (scrollY <= firstY + BAND || (gate && scrollY >= gate.last - 4 && scrollY <= gate.nextY + BAND) || inStops());
  const canGoDown = () => !!downTarget();
  const canGoUp = () => !!upTarget();
  const isHome = (el) => el === hero || el.id === "top";
  const typing = () => { const a = document.activeElement; return a && a !== document.body && a !== document.documentElement && a.matches("input, textarea, select, button, [contenteditable], a"); };
  const heroParts = () => [...hero.querySelectorAll(".hero-copy > *, .stage-hud, .crop")];

  function overlay(name, dir) {
    const el = document.createElement("div");
    el.className = `glide ${dir}`; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<i class="glide-line"></i><span class="glide-chip"><svg><use href="#i-arrow"/></svg><b></b><span class="glide-pct">000%</span></span>`;
    el.querySelector("b").textContent = name;
    return el;
  }

  async function glideTo(el, { focus = false, hash = false, intro = false } = {}) {
    if (busy || !el) return;
    const y = yOf(el);
    if (reduced.matches) { scrollTo(0, y); land(el, focus, hash); return; }
    busy = true; arm();
    const A = await loadAnime();
    if (!A) { scrollTo({ top: y, behavior: "smooth" }); busy = false; land(el, focus, hash); return; }
    const { createTimeline, stagger } = A;

    const from = scrollY, dist = Math.abs(y - from), up = y < from;
    if (dist < 2) { busy = false; land(el, focus, hash); return; }
    const dur = Math.round(Math.min(1250, 560 + dist * 0.22));
    const copyGone = hero.querySelector(".hero-copy").getBoundingClientRect().bottom < TOP;
    const leaving = !up && from < firstY - 8;                  // the hero copy is on screen and goes away
    const arriving = up && isHome(el) && copyGone;             // the hero comes back from below
    // out of the hero into the first section: a film-style chapter card covers the move.
    // Only on a deliberate move down from the hero itself (wheel / key / swipe / link while the
    // hero fills most of the screen); never when settling a half-way scroll, which is what happens
    // after scrolling up out of Plan Atlas overshoots into the hero.
    if (intro && leaving && el === first && chapter && from < firstY * 0.5) {
      try { await chapter(A, () => scrollTo(0, yOf(el))); } catch { scrollTo(0, yOf(el)); }
      busy = false; lockUntil = performance.now() + INERTIA;
      land(el, focus, hash); sync();
      return;
    }
    // onto a stop with its own chapter (the About section), going down
    const stopCh = allStops().find((s) => s.el === el)?.chapter;
    if (intro && !up && stopCh && from < y - 8) {
      try { await stopCh(A, () => scrollTo(0, yOf(el))); } catch { scrollTo(0, yOf(el)); }
      busy = false; lockUntil = performance.now() + INERTIA;
      land(el, focus, hash); sync();
      return;
    }
    const lead = leaving ? 140 : 0;
    const fx = overlay(el.name ?? label(el.id), up ? "up" : "down"); document.body.append(fx);
    const line = fx.querySelector(".glide-line"), chip = fx.querySelector(".glide-chip"), pct = fx.querySelector(".glide-pct");
    const parts = leaving || arriving ? heroParts() : [];
    // the hero's height changes as the trace cycles requests, so the target is re-read every frame
    const pos = { p: 0 };

    const tl = createTimeline({
      onComplete: () => {
        fx.remove();
        parts.forEach((p) => { p.style.opacity = ""; p.style.transform = ""; });
        busy = false; lockUntil = performance.now() + INERTIA;
        land(el, focus, hash); sync();
      },
    });
    if (leaving) tl.add(parts, { opacity: [1, 0], y: [0, -32], duration: 380, delay: stagger(40), ease: "inQuad" }, 0);
    if (arriving) {
      tl.add(parts, { opacity: 0, y: 32, duration: 1 }, 0)       // hidden while still off screen
        .add(parts, { opacity: [0, 1], y: [32, 0], duration: 520, delay: stagger(45), ease: "outExpo" }, Math.round(dur * 0.55));
    }
    const H = innerHeight;
    tl.add(chip, { opacity: [0, 1], y: [10, 0], duration: 320, ease: "outExpo" }, 0)
      .add(pos, {
        p: 1, duration: dur, ease: "inOutQuart",
        onUpdate: () => {
          scrollTo(0, from + (yOf(el) - from) * pos.p);
          pct.textContent = String(Math.round(pos.p * 100)).padStart(3, "0") + "%";
        },
      }, lead)
      .add(line, { y: up ? [H, 0] : [0, H], opacity: [{ to: 1, duration: 120 }, { to: 1, duration: dur - 320 }, { to: 0, duration: 200 }], duration: dur, ease: "inOutQuart" }, lead)
      .add(chip, { opacity: 0, y: -6, duration: 240, ease: "inQuad" }, lead + dur - 120);
  }

  function land(el, focus, hash) {
    if (!(el instanceof Element)) return;
    if (hash && el.id) history.replaceState(null, "", "#" + el.id);
    if (focus) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  }

  // ---------- snap-zone triggers ----------
  const goDown = (focus) => { const t = downTarget(); if (t) glideTo(t, { focus, intro: true }); };
  const goUp = (focus) => { const t = upTarget(); if (t) glideTo(t, { focus }); };

  // the presentation (js/present.js) drives the scroll itself: no snapping, no settling meanwhile
  const presenting = () => document.documentElement.classList.contains("presenting");
  function onWheel(e) {
    if (presenting()) return;
    if (busy || performance.now() < lockUntil) { e.preventDefault(); return; }
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !inZone()) return;
    if (e.deltaY > 0 && canGoDown()) { e.preventDefault(); goDown(); }
    else if (e.deltaY < 0 && canGoUp()) { e.preventDefault(); goUp(); }
  }
  function onTouchStart(e) { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }
  function onTouchMove(e) {
    if (presenting()) return;
    if (busy) { e.preventDefault(); return; }
    if (touchY === null || !inZone()) return;
    const dy = touchY - e.touches[0].clientY;              // > 0: finger moves up, page scrolls down
    if (dy > 14 && canGoDown()) { e.preventDefault(); touchY = null; goDown(); }
    else if (dy < -14 && canGoUp()) { e.preventDefault(); touchY = null; goUp(); }
  }
  function arm() {
    if (armed) return; armed = true;
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: false });
  }
  function disarm() {
    if (!armed) return; armed = false;
    removeEventListener("wheel", onWheel); removeEventListener("touchstart", onTouchStart); removeEventListener("touchmove", onTouchMove);
  }
  function sync() { (inZone() || busy || performance.now() < lockUntil) ? arm() : disarm(); }

  // The hero is a snap page, so the page never rests half-way inside it (a restored scroll
  // position, a dragged scrollbar): once scrolling stops there, glide to the nearer end.
  // Keyboard focus inside the hero wins, so the trace console stays reachable with Tab.
  let settleT = 0;
  function settle() {
    if (presenting() || busy || performance.now() < lockUntil || reduced.matches || compact.matches) return;
    if (scrollY <= ARM || scrollY >= firstY - 8) return;
    const a = document.activeElement;
    if (a && a !== document.body && hero.contains(a)) return;
    const t = scrollY > firstY / 2 ? downTarget() : upTarget();
    if (t) glideTo(t);   // a settle is never a chapter change
  }
  addEventListener("scroll", () => { sync(); clearTimeout(settleT); settleT = setTimeout(settle, 160); }, { passive: true });
  if (document.readyState === "complete") setTimeout(settle, 250); else addEventListener("load", () => setTimeout(settle, 250));   // after the browser restores the scroll position
  sync();
  compact.addEventListener("change", () => { measure(); sync(); });

  addEventListener("keydown", (e) => {
    if (presenting()) return;   // Space and the arrows belong to the presentation then
    if (busy && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) { e.preventDefault(); return; }
    if (!inZone() || typing() || e.altKey || e.ctrlKey || e.metaKey) return;
    const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
    const upKey = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
    if (down && canGoDown()) { e.preventDefault(); goDown(true); }
    else if (upKey && canGoUp()) { e.preventDefault(); goUp(true); }
  });

  // ---------- in-page links ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.getAttribute("href").slice(1), el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    // the navigation (top bar, side index, back to top) goes through the portal
    if (a.closest("#nav, #hud, .to-top")) { navigate(el, { focus: e.detail === 0 }); return; }
    glideTo(el, { focus: e.detail === 0, hash: true, intro: true });   // keyboard activation moves focus
  });

  // ---------- navigation through the portal ----------
  // The sections the navigation points at, in page order; the current one is the last whose top
  // the page has reached. Home (#top / the hero) counts as the section before the first.
  const isHomeEl = (el) => el === hero || el.id === "top";
  function navTargets() {
    const ids = new Set([...document.querySelectorAll("#nav a, #hud a")].map((x) => x.getAttribute("href").slice(1)));
    return [...ids].map((id) => document.getElementById(id)).filter((x) => x && !isHomeEl(x));
  }
  function currentSection() {
    let cur = hero;
    for (const el of navTargets()) if (yOf(el) <= scrollY + 8) cur = el;
    return cur;
  }
  const chapterOf = (el) => (el === first ? chapter : allStops().find((x) => x.el === el)?.chapter) || null;
  async function navigate(el, { focus = false } = {}) {
    if (busy) return;
    const home = isHomeEl(el), target = home ? hero : el, y = home ? 0 : yOf(el);
    const here = currentSection();
    if (here === target) {
      if (Math.abs(scrollY - y) <= 8) return;                 // already at the top of it: nothing to do
      // further down the same chapter: back to its top, with its intro when it has one
      const ch = home ? null : chapterOf(el);
      if (!ch || reduced.matches) { glideTo(home ? hero : el, { focus, hash: true }); return; }
      busy = true; arm();
      const A = await loadAnime();
      try { if (A) await ch(A, () => scrollTo(0, y)); else scrollTo(0, y); } catch { scrollTo(0, y); }
      busy = false; lockUntil = performance.now() + INERTIA; land(el, focus, true); sync();
      return;
    }
    // another chapter: the old page is drawn into the portal and the new one comes out of it
    if (reduced.matches) { scrollTo(0, y); land(el, focus, true); return; }
    busy = true; arm();
    const A = await loadAnime();
    if (!A) { scrollTo(0, y); busy = false; land(el, focus, true); sync(); return; }
    // a chapter with an intro: into the portal, then its card carries the page to it
    const ch = home ? null : chapterOf(el);
    try { await playPortal(A, { label: label(home ? "top" : el.id), onSwap: () => scrollTo(0, home ? 0 : yOf(el)), chapter: ch }); }
    catch { scrollTo(0, y); }
    busy = false; lockUntil = performance.now() + INERTIA;
    land(el, focus, true); sync();
  }

  return { glideTo };
}
