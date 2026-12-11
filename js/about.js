// The two one-screen pages of the About section. Each builds itself when it comes into view
// (marked parts rise in a stagger, the portrait opens, the fact rows print) and resets once it
// has left, so it builds again on the next visit. hold(page) keeps a page hidden while the
// chapter card covers it; release(page) lets it build as the card lifts.

export function initAboutPages(pages, loadAnime, reduced) {
  const state = new Map();
  if (reduced.matches) return { hold() {}, release() {} };

  const parts = (p) => [...p.querySelectorAll("[data-in]")];
  const hide = (p) => parts(p).forEach((e) => { e.style.opacity = "0"; e.style.transform = ""; e.style.clipPath = ""; });
  async function build(p) {
    const st = state.get(p);
    if (!st.visible || st.hold || st.built) return;
    st.built = true;
    const A = await loadAnime();
    const items = parts(p);
    const clean = () => items.forEach((e) => { e.style.opacity = ""; e.style.transform = ""; e.style.clipPath = ""; });
    if (!A) { clean(); return; }
    const { createTimeline, stagger } = A;
    const rise = items.filter((e) => e.dataset.in === "rise");
    const open = items.filter((e) => e.dataset.in === "open");
    const rows = items.filter((e) => e.dataset.in === "row");
    const pop = items.filter((e) => e.dataset.in === "pop");
    const tl = createTimeline({ defaults: { ease: "outExpo" }, onComplete: clean });   // hand the parts back to the stylesheet
    if (rise.length) tl.add(rise, { opacity: [0, 1], y: [36, 0], duration: 900, delay: stagger(90) }, 0);
    if (open.length) tl.add(open, { opacity: [0, 1], clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"], scale: [1.04, 1], duration: 1000, ease: "inOutQuart" }, 120);
    if (pop.length) tl.add(pop, { opacity: [0, 1], scale: [0.4, 1], rotate: [-18, 0], duration: 760, delay: stagger(110), ease: "outBack(1.8)" }, 620);
    if (rows.length) tl.add(rows, { opacity: [0, 1], x: [-16, 0], duration: 480, delay: stagger(80) }, 380);
    st.tl = tl;
  }
  const reset = (p) => { const st = state.get(p); st.tl?.pause(); st.built = false; hide(p); };

  pages.forEach((p) => {
    if (!p) return;
    state.set(p, { visible: false, hold: false, built: false, tl: null });
    hide(p);
    new IntersectionObserver(([e]) => {
      const st = state.get(p);
      // a page taller than the screen (stacked on a phone) can never be 45% visible:
      // there it counts once it fills 40% of the screen
      st.visible = e.isIntersecting && (e.intersectionRatio >= 0.45 || e.intersectionRect.height >= innerHeight * 0.4);
      if (st.visible) build(p);
      else if (!e.isIntersecting) reset(p);
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.45] }).observe(p);
  });

  return {
    hold(p) { const st = state.get(p); if (!st) return; st.hold = true; reset(p); },
    release(p) { const st = state.get(p); if (!st || !st.hold) return; st.hold = false; build(p); },
    // after a language switch the marked parts are new elements
    refresh() { pages.forEach((p) => p && (state.get(p).built ? parts(p).forEach((e) => (e.style.opacity = "")) : hide(p))); },
  };
}
