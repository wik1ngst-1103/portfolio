// Small shared helpers for motion and visibility.

export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Phones and narrow tablets: the page scrolls naturally there. No glide snapping, no pinned
// one-screen sliders (experience, projects); those sections stack vertically instead.
export const compact = matchMedia("(max-width: 960px)");

// Calls cb(true/false) as the element enters or leaves the viewport.
export function watchVisible(el, cb, rootMargin = "100px") {
  const io = new IntersectionObserver((ents) => ents.forEach((e) => cb(e.isIntersecting)), { rootMargin });
  io.observe(el);
  return io;
}

// Adds .in once to every matching element when it scrolls into view.
const revealIO = new IntersectionObserver((ents) => ents.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  revealIO.unobserve(e.target);
}), { rootMargin: "0px 0px -10% 0px" });
export function reveal(root = document) {
  root.querySelectorAll(".scan:not(.in), h2.sl:not(.in)").forEach((e) => revealIO.observe(e));
}

// Splits a heading into three stacked copies, each clipped to one horizontal band.
// The first copy stays readable to assistive tech; the other two are decorative.
export function sliceHeading(h) {
  const text = h.textContent;
  h.setAttribute("aria-label", text);
  h.innerHTML = `<span aria-hidden="true">${esc(text)}</span><span aria-hidden="true">${esc(text)}</span><span aria-hidden="true">${esc(text)}</span>`;
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Reads a CSS custom property from :root, or from el when a section overrides the theme tokens.
export const cssVar = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim();

// Fires cb when the colour scheme changes (system setting or the viewer's data-theme).
export function onThemeChange(cb) {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", cb);
  new MutationObserver(cb).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}

export const isLight = () => {
  const t = document.documentElement.dataset.theme;
  if (t) return t === "light";
  return matchMedia("(prefers-color-scheme: light)").matches;
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// An element's top in the document from layout offsets. Unlike getBoundingClientRect it ignores
// transforms, so it stays right while the portal twists <main> (js/portal.js).
export const docTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
