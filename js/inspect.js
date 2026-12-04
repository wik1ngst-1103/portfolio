// Inspect mode: a DevTools-style box model overlay for whatever is under the pointer.

export function initInspect({ button, layer, toast, message }) {
  const [mBox, pBox, cBox] = layer.querySelectorAll(".box");
  const tip = layer.querySelector(".tip");
  let on = false, lastEl = null;

  const px = (v) => parseFloat(v) || 0;
  const place = (el, x, y, w, h) => Object.assign(el.style, { left: x + "px", top: y + "px", width: Math.max(0, w) + "px", height: Math.max(0, h) + "px" });

  function describe(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const cls = [...el.classList].slice(0, 2);
    if (cls.length) s += "." + cls.join(".");
    return s;
  }

  function show(el) {
    if (!el || el === document.documentElement || el === document.body || layer.contains(el)) return;
    lastEl = el;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const m = [px(cs.marginTop), px(cs.marginRight), px(cs.marginBottom), px(cs.marginLeft)];
    const p = [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)];
    const b = [px(cs.borderTopWidth), px(cs.borderRightWidth), px(cs.borderBottomWidth), px(cs.borderLeftWidth)];
    place(mBox, r.left - m[3], r.top - m[0], r.width + m[1] + m[3], r.height + m[0] + m[2]);
    place(pBox, r.left + b[3], r.top + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2]);
    place(cBox, r.left + b[3] + p[3], r.top + b[0] + p[0], r.width - b[1] - b[3] - p[1] - p[3], r.height - b[0] - b[2] - p[0] - p[2]);
    const font = `${Math.round(px(cs.fontSize))}px ${cs.fontFamily.split(",")[0].replace(/"/g, "")}`;
    const pad = p.some(Boolean) ? ` · padding ${p.map(Math.round).join(" ")}` : "";
    tip.innerHTML = "";
    const b1 = document.createElement("b"); b1.textContent = describe(el);
    tip.append(b1, ` ${Math.round(r.width)} × ${Math.round(r.height)} · ${font}${pad}`);
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let tx = Math.min(innerWidth - tw - 8, Math.max(8, r.left)), ty = r.top - th - 8;
    if (ty < 64) ty = Math.min(innerHeight - th - 8, r.bottom + 8);
    tip.style.left = tx + "px"; tip.style.top = ty + "px";
  }

  const move = (e) => show(document.elementFromPoint(e.clientX, e.clientY));
  const refresh = () => lastEl && show(lastEl);
  function set(v) {
    on = v;
    button.setAttribute("aria-pressed", v);
    document.body.classList.toggle("inspecting", v);
    layer.hidden = !v;
    if (v) {
      addEventListener("pointermove", move); addEventListener("scroll", refresh, { passive: true });
      toast(message());
    } else {
      removeEventListener("pointermove", move); removeEventListener("scroll", refresh); lastEl = null;
    }
  }
  button.addEventListener("click", () => set(!on));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && on) set(false); });
}
