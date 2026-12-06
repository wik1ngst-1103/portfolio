// The diagonal pair after the pinned story: the other open-source work top left, the blog bottom
// right, patched together by an orange signal wire that leaves the first card's right edge,
// turns down and lands on the second card's top edge, with a packet running along it.
// On first view anime.js slides the cards in along the diagonal and draws the wire.
// Layout is measured with a ResizeObserver (card height sets how far the second card sits down);
// below 961px the cards stack and the wire is hidden.

import { loadAnime } from "./anime.js";
import { reduced } from "./fx.js";

export function initDuo(root) {
  if (!root) return;
  initHover(root);
  const a = root.querySelector(".duo-a"), b = root.querySelector(".duo-b"), svg = root.querySelector(".duo-wire");
  const wide = matchMedia("(min-width: 961px)");
  let drawn = false;

  function layout() {
    if (!wide.matches) { root.style.removeProperty("--lift"); svg.innerHTML = ""; return; }
    const ah = a.offsetHeight;
    root.style.setProperty("--lift", `${Math.round(ah * 0.42)}px`);   // the second card starts below the first one's middle
    const R = root.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const x1 = ra.right - R.left, y1 = ra.top - R.top + Math.min(ah * 0.3, 90);
    const x2 = rb.left - R.left + Math.min(rb.width * 0.32, 180), y2 = rb.top - R.top;
    if (y2 <= y1 + 24 || x2 <= x1 + 24) { svg.innerHTML = ""; return; }
    const r = 14, d = `M${x1} ${y1} H${x2 - r} Q${x2} ${y1} ${x2} ${y1 + r} V${y2}`;
    svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
    svg.innerHTML = `<path class="w-base" d="${d}"/><path class="w-live" pathLength="1" d="${d}" style="stroke-dashoffset:${drawn ? 0 : 1}"/>
      <circle class="w-end" cx="${x1}" cy="${y1}" r="3.5"/><circle class="w-end" cx="${x2}" cy="${y2}" r="3.5"/>
      ${reduced.matches ? "" : `<circle class="w-pk" r="3"><animateMotion dur="2.6s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/></circle>`}`;
  }
  new ResizeObserver(layout).observe(root);
  new ResizeObserver(layout).observe(a);
  wide.addEventListener("change", layout);

  if (reduced.matches) { drawn = true; return; }
  [a, b].forEach((el) => (el.style.opacity = "0"));
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const A = await loadAnime();
    const done = () => { [a, b].forEach((el) => { el.style.opacity = ""; el.style.transform = ""; }); drawn = true; layout(); };
    if (!A) { done(); return; }
    A.createTimeline({ defaults: { ease: "outExpo" }, onComplete: done })
      .add(a, { opacity: [0, 1], x: [-28, 0], y: [-14, 0], duration: 700 }, 0)
      .add(b, { opacity: [0, 1], x: [28, 0], y: [14, 0], duration: 700 }, 160)
      .add(svg.querySelector(".w-live") || {}, { strokeDashoffset: [1, 0], duration: 900, ease: "inOutQuart" }, 420);
  }, { rootMargin: "-15% 0px" });
  io.observe(root);
}

// ---------- hover: the cards answer the cursor ----------
// tilt + spotlight follow the pointer (CSS vars), the frame is traced by anime.js,
// the title decodes, the wire lights up and the three.js backdrop sends a ring out of the card.
const GLYPHS = "!<>-_/\[]{}=+*^?#01";
function initHover(root) {
  const host = root.closest(".oss-more") || root;
  let field = null;
  if (!reduced.matches) {
    try {
      const c = document.createElement("canvas");
      if (c.getContext("webgl2") || c.getContext("webgl"))
        import("./duo-fx.js").then(({ createDuoField }) => (field = createDuoField(host))).catch(() => {});
    } catch { /* no WebGL: the CSS dot grid stays */ }
  }
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let A = null;
  loadAnime().then((m) => (A = m));

  root.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if (!card || !fine.matches) return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    if (!reduced.matches) {
      card.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
    }
  });
  root.addEventListener("pointerover", (e) => {
    const card = e.target.closest(".card");
    if (!card || card.contains(e.relatedTarget) || !fine.matches) return;
    card.classList.add("hot");
    root.classList.add(card.closest(".duo-a") ? "hot-a" : "hot-b");
    trace(card, true);
    decode(card.querySelector("h3"));
    const r = card.getBoundingClientRect();
    field?.pulse(r.left + r.width / 2, r.top + r.height / 2);
  });
  root.addEventListener("pointerout", (e) => {
    const card = e.target.closest(".card");
    if (!card || card.contains(e.relatedTarget)) return;
    card.classList.remove("hot");
    root.classList.remove("hot-a", "hot-b");
    ["--rx", "--ry"].forEach((v) => card.style.removeProperty(v));
    trace(card, false);
  });

  // an orange line runs round the frame on enter and winds back on leave
  function trace(card, on) {
    let svg = card.querySelector(".card-trace");
    if (!svg) {
      card.insertAdjacentHTML("afterbegin", `<svg class="card-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" pathLength="1"/></svg>`);
      svg = card.querySelector(".card-trace");
    }
    const rect = svg.firstElementChild;
    if (reduced.matches || !A) { rect.style.strokeDashoffset = on ? 0 : 1; return; }
    A.animate(rect, { strokeDashoffset: on ? [1, 0] : 1, duration: on ? 900 : 420, ease: on ? "outExpo" : "inQuad" });
  }

  // the title flickers through glyphs and resolves left to right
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
}
