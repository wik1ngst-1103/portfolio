// Light/dark switch. The new theme sweeps in clockwise around the centre of the
// screen like the hand of a clock: a 12-hour turn from dusk to dawn (to light,
// with a sun) or from dawn to dusk (to dark, with a moon).
//
// Performance: the page mask is a polygon clip-path on ::view-transition-new(root),
// animated natively with the Web Animations API (no per-frame style writes on :root).
// anime.js (loaded lazily, off the critical path) choreographs the overlay: the hand and
// radar wedge turn as one transformed layer on the same easing curve as the mask, the
// dial ticks stagger in clockwise, the clock runs, the toggle icon spins.
// Without View Transitions, without anime.js, or under reduced motion the theme just switches.

import { isLight, reduced } from "./fx.js";
import { loadAnime } from "./anime.js";

const SWEEP = 1000, LEAD = 140;                 // ms: sweep length, overlay lead-in before it
const CURVE = [0.76, 0, 0.24, 1];               // shared by the mask (WAAPI) and the hand (anime.js)
const root = document.documentElement;
const pad = (n) => String(n).padStart(2, "0");


const ticks = Array.from({ length: 60 }, (_, i) =>
  `<line x1="0" y1="${i % 5 ? -92 : -86}" x2="0" y2="-97" transform="rotate(${i * 6})"/>`).join("");

function overlay(to, label) {
  const el = document.createElement("div");
  el.className = `tfx ${to === "light" ? "sun" : "moon"}`;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `
    <div class="tfx-rot"><div class="tfx-wedge"></div><div class="tfx-hand"></div></div>
    <svg class="tfx-dial" viewBox="-100 -100 200 200">${ticks}<circle r="80"/></svg>
    <div class="tfx-core">
      <svg class="tfx-icon"><use href="#i-${to === "light" ? "sun" : "moon"}"/></svg>
      <b class="tfx-time">${to === "light" ? "18:00" : "06:00"}</b>
      <small>${label}</small>
    </div>`;
  return el;
}

// Pie-slice polygons from 0 to 360deg, clockwise from 12 o'clock, all with the same
// point count so the browser can interpolate between neighbouring keyframes.
function sweepKeyframes(w, h, steps = 40, arc = 48) {
  const cx = w / 2, cy = h / 2, r = Math.hypot(w, h) / 2 + 24;
  const frames = [];
  for (let j = 0; j < steps; j++) {
    const th = (j / (steps - 1)) * Math.PI * 2, pts = [`${cx}px ${cy}px`];
    for (let i = 0; i <= arc; i++) {
      const a = (th * i) / arc;
      pts.push(`${(cx + r * Math.sin(a)).toFixed(1)}px ${(cy - r * Math.cos(a)).toFixed(1)}px`);
    }
    frames.push({ clipPath: `polygon(${pts.join(",")})` });
  }
  return frames;
}

export function initTheme({ button, labels }) {
  const meta = document.querySelector('meta[name="theme-color"]');
  let busy = false;

  function sync() {
    const light = isLight(), next = light ? "dark" : "light";
    button.querySelector("use").setAttribute("href", light ? "#i-moon" : "#i-sun");
    const l = labels();
    button.setAttribute("aria-label", l.to[next]); button.title = l.to[next];
    meta?.setAttribute("content", light ? "#ebe8e1" : "#121110");
  }
  function apply(mode) {
    root.dataset.theme = mode;
    try { localStorage.setItem("theme", mode); } catch { /* storage may be blocked */ }
    sync();
  }

  async function run(to) {
    const A = await loadAnime();
    if (!A || !document.startViewTransition) { apply(to); return; }
    const { animate, createTimeline, stagger, cubicBezier } = A;
    const ease = cubicBezier(...CURVE);
    const fx = overlay(to, labels().name[to]);
    const time = fx.querySelector(".tfx-time"), rot = fx.querySelector(".tfx-rot");
    const start = to === "light" ? 18 : 6;

    const vt = document.startViewTransition(() => { document.body.append(fx); apply(to); });
    await vt.ready.catch(() => {});

    // page mask: native, so the main thread only steps the overlay
    root.animate(sweepKeyframes(innerWidth, innerHeight), {
      duration: SWEEP, delay: LEAD, fill: "both", easing: `cubic-bezier(${CURVE.join(",")})`,
      pseudoElement: "::view-transition-new(root)",
    });

    const hand = { deg: 0 };
    createTimeline({ defaults: { ease: "outExpo" } })
      .add(fx.querySelector(".tfx-core"), { scale: [0.6, 1], opacity: [0, 1], duration: 520 }, 0)
      .add(fx.querySelectorAll(".tfx-dial line"), { opacity: [0, 1], duration: 260, delay: stagger(4) }, 0)
      .add(fx.querySelector(".tfx-dial circle"), { opacity: [0, 1], duration: 400 }, 60)
      .add(hand, {
        deg: 360, duration: SWEEP, ease,
        onUpdate: () => {
          rot.style.transform = `translate(-50%, -50%) rotate(${hand.deg.toFixed(2)}deg)`;
          const mins = Math.round((hand.deg / 360) * 720) + start * 60;
          time.textContent = `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;
        },
      }, LEAD)
      .add(fx.querySelector(".tfx-icon"), to === "light"
        ? { rotate: [0, 180], duration: SWEEP, ease }                       // the sun turns with the hand
        : { rotate: [-28, 0], duration: SWEEP, ease: "outElastic(1, .6)" }, LEAD) // the moon settles upright
      .add(fx.querySelectorAll(".tfx-dial line"), { opacity: 0, duration: 200, delay: stagger(3), ease: "inQuad" }, LEAD + SWEEP - 380)
      .add(fx.querySelector(".tfx-core"), { scale: 0.85, opacity: 0, duration: 260, ease: "inQuad" }, LEAD + SWEEP - 220)
      .add(fx.querySelector(".tfx-dial circle"), { opacity: 0, duration: 240, ease: "inQuad" }, LEAD + SWEEP - 240)
      .add(rot, { opacity: 0, duration: 200, ease: "inQuad" }, LEAD + SWEEP - 160);
    animate(button.querySelector("svg"), { rotate: [0, 360], scale: [1, 0.7, 1], duration: LEAD + SWEEP, ease: "inOutQuart" });

    await vt.finished.catch(() => {});
    fx.remove();
  }

  button.addEventListener("click", async () => {
    if (busy) return;
    const to = isLight() ? "dark" : "light";
    if (reduced.matches || !document.startViewTransition) { apply(to); return; }
    busy = true;
    try { await run(to); } finally { busy = false; }
  });

  // Follow the system setting until the viewer picks a theme; warm anime.js when the page is idle.
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", sync);
  if (!reduced.matches) (window.requestIdleCallback || setTimeout)(() => loadAnime(), { timeout: 3000 });
  sync();
  return { sync };
}
