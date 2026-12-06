// Experience slider: the section is N screens tall and holds a sticky stage. The vertical scroll
// through it becomes the horizontal position of the track: p = (scrollY - top) / screen, from 0 to N-1,
// so the glide between the markers (one screen apart) slides one job across, and a free trackpad
// scroll slides continuously. The timeline fill follows p; the nearest job's node is current.
// Display effects, driven from here as well:
// - each slide gets --d (its offset from the centre, signed) and --a (|d| up to 1): the copy fades
//   and shrinks as it leaves, the big year behind it moves at its own pace (parallax)
// - the slide that becomes current rolls its year like an odometer from 0000 up to the milestone,
//   decodes the company name, and its timeline node sends out a ping; a dot rides the head of the fill
// Narrow screens get the same behaviour; reduced motion keeps the slide, without the effects.

import { reduced, docTop } from "./fx.js";

const GLYPHS = "!<>-_/[]{}=+*^?#01";
function decode(h) {
  const node = h?.firstChild;
  if (!node || node.nodeType !== 3 || reduced.matches) return;
  const text = (h.dataset.txt ??= node.nodeValue);
  cancelAnimationFrame(h._raf);
  let f = 0;
  const step = () => {
    f++;
    const done = Math.floor(f / 2);
    node.nodeValue = [...text].map((c, i) => (i < done || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (done < text.length) h._raf = requestAnimationFrame(step); else node.nodeValue = text;
  };
  step();
}

const TOP = 56;   // sticky top bar

export function initJobsSlider(root) {
  if (!root) return { refresh() {}, replay() {} };
  let track = null, fill = null, line = null, nodes = [], slides = [], n = 1, top = 0, screen = 1, cur = -1, raf = 0;

  function refresh() {
    track = root.querySelector(".jobs-track");
    fill = root.querySelector(".jp-line-fill");
    nodes = [...root.querySelectorAll(".jp-line a")];
    slides = [...root.querySelectorAll(".job-page")];
    line = root.querySelector(".jp-line");
    n = Math.max(1, nodes.length);
    screen = innerHeight - TOP;
    // the section's height and the markers are set here in px, from the same screen as p,
    // so a glide onto marker i always lands on slide i
    root.style.height = `${n * screen}px`;
    root.querySelectorAll(".job-stop").forEach((m, i) => (m.style.top = `${i * screen}px`));
    top = docTop(root) - TOP;
    cur = -1;
    frame();
  }
  function frame() {
    raf = 0;
    if (!track) return;
    // layout offsets (not the on-screen rect, which the portal distorts); content above may change height
    const t0 = docTop(root) - scrollY;
    top = t0 + scrollY - TOP;
    const inView = t0 < innerHeight * 0.5 && t0 + root.offsetHeight > innerHeight * 0.5;
    const p = Math.min(n - 1, Math.max(0, (scrollY - top) / screen));
    track.style.transform = `translate3d(${(-p * 100) / n}%, 0, 0)`;
    const q = n > 1 ? p / (n - 1) : 1;
    if (fill) fill.style.transform = `scaleX(${q})`;
    line?.style.setProperty("--p", q.toFixed(4));
    slides.forEach((s, i) => {
      const d = i - p;
      s.style.setProperty("--d", d.toFixed(3));
      s.style.setProperty("--a", Math.min(1, Math.abs(d)).toFixed(3));
      // a slide that has left resets its year to 0000, ready to roll again
      if (Math.abs(d) >= 0.98) s.querySelector(".jp-year")?.classList.remove("roll");
    });
    const k = inView ? Math.round(p) : -1;   // effects play only on screen
    if (k !== cur) {
      cur = k;
      if (k < 0) { slides.forEach((s) => s.querySelector(".jp-year")?.classList.remove("roll")); return; }
      const s = slides[k];
      if (s && !reduced.matches) {
        const y = s.querySelector(".jp-year");   // back to 0000 without a transition, then roll
        if (y) { y.classList.remove("roll"); void y.offsetWidth; y.classList.add("roll"); }
        decode(s.querySelector(".jp-co"));
        const a = nodes[k];
        a?.classList.remove("ping"); void a?.offsetWidth; a?.classList.add("ping");
      } else s?.querySelector(".jp-year")?.classList.add("roll");
      nodes.forEach((a, i) => {
        a.classList.toggle("cur", i === k);
        a.classList.toggle("done", i < k);
        if (i === k) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
      });
    }
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", refresh);
  refresh();
  // play the current slide's effects again (after the chapter card has lifted)
  function replay() { slides.forEach((s) => s.querySelector(".jp-year")?.classList.remove("roll")); cur = -2; frame(); }
  return { refresh, replay };
}
