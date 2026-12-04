// Stack patch panel: tools on the left, jobs and projects on the right.
// Hovering (or tapping) either side patches orange wires between a tool and every
// place it was used, with packets running along them. Nothing changes height,
// so the page never jumps while you explore.

import { esc, reduced } from "./fx.js";

export function createPatch({ root, toolsEl, placesEl, svg, statusEl }) {
  let data = null, pinned = null, preview = null;

  function render(d) {
    data = d;
    const count = (a) => d.links.get(a)?.size || 0;
    toolsEl.innerHTML = d.groups.map((g) => `
      <div class="pgroup">
        <h3><span>${esc(g.name)}</span><small>${esc(d.t("toolsCount")(g.atoms.length))}</small></h3>
        <div class="chips">${g.atoms.map((a) => `
          <button class="chip" type="button" data-a="${esc(a)}"><span>${esc(a)}</span>${count(a) ? `<small>${count(a)}</small>` : ""}</button>`).join("")}</div>
      </div>`).join("");
    placesEl.innerHTML = d.placeGroups.map((g) => `
      <div class="pg"><h4>${esc(g.name)}</h4>${g.places.map((p) => `
        <button class="place" type="button" data-p="${p.id}"><i class="port"></i><span>${esc(p.name)}</span><small>${esc(p.sub)}</small></button>`).join("")}</div>`).join("");

    const bind = (el, sel) => {
      el.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches) { preview = sel; apply(); } });
      el.addEventListener("focus", () => { preview = sel; apply(); });
      el.addEventListener("click", () => { pinned = sel; preview = null; apply(); });
    };
    toolsEl.querySelectorAll(".chip").forEach((c) => bind(c, { type: "tool", id: c.dataset.a }));
    placesEl.querySelectorAll(".place").forEach((c) => bind(c, { type: "place", id: c.dataset.p }));
    if (!pinned || (pinned.type === "tool" && !d.links.has(pinned.id))) pinned = { type: "tool", id: d.start };
    apply();
  }

  root.addEventListener("mouseleave", () => { preview = null; apply(); });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { preview = null; apply(); } });

  // Which tools and places are connected for the current selection.
  function connections(sel) {
    const pairs = [];
    if (sel.type === "tool") (data.links.get(sel.id) || new Set()).forEach((p) => pairs.push([sel.id, p]));
    else data.links.forEach((ps, a) => ps.has(sel.id) && pairs.push([a, sel.id]));
    return pairs;
  }

  let lastKey = "";
  function apply() {
    if (!data) return;
    const sel = preview || pinned, pairs = connections(sel);
    const tools = new Set(pairs.map((x) => x[0])), places = new Set(pairs.map((x) => x[1]));
    if (sel.type === "tool") tools.add(sel.id); else places.add(sel.id);
    toolsEl.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("on", sel.type === "tool" && c.dataset.a === sel.id);
      c.classList.toggle("lit", tools.has(c.dataset.a));
      c.setAttribute("aria-pressed", pinned.type === "tool" && pinned.id === c.dataset.a);
    });
    placesEl.querySelectorAll(".place").forEach((c) => {
      c.classList.toggle("on", sel.type === "place" && c.dataset.p === sel.id);
      c.classList.toggle("lit", places.has(c.dataset.p));
      c.setAttribute("aria-pressed", pinned.type === "place" && pinned.id === c.dataset.p);
    });
    const name = sel.type === "tool" ? sel.id : data.placeById[sel.id].name;
    const names = sel.type === "tool" ? pairs.map((x) => data.placeById[x[1]].name) : pairs.map((x) => x[0]);
    statusEl.textContent = !pairs.length && sel.type === "tool"
      ? `${name} · ${data.t("usedNone")}`
      : `${sel.type === "tool" ? data.t("patchTool")(name, pairs.length) : data.t("patchPlace")(name, pairs.length)}: ${names.join(", ")}`;
    const key = sel.type + sel.id;
    drawWires(pairs, key !== lastKey);
    lastKey = key;
  }

  // Cubic curves from the right edge of each tool chip to the port of each place.
  function drawWires(pairs, fresh) {
    if (getComputedStyle(svg).display === "none") { svg.innerHTML = ""; return; }
    const box = root.getBoundingClientRect(), edge = toolsEl.getBoundingClientRect().right - box.left + 10;
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const paths = pairs.map(([a, p], i) => {
      const c = toolsEl.querySelector(`.chip[data-a="${CSS.escape(a)}"]`), pl = placesEl.querySelector(`.place[data-p="${p}"] .port`);
      if (!c || !pl) return "";
      const r1 = c.getBoundingClientRect(), r2 = pl.getBoundingClientRect();
      const x1 = r1.right - box.left - 4, y1 = r1.top + r1.height / 2 - box.top;
      const x2 = r2.left + r2.width / 2 - box.left, y2 = r2.top + r2.height / 2 - box.top;
      // run along the row behind the chips to the panel edge, then curve across to the place
      const dx = Math.max(30, (x2 - edge) * 0.5);
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} H${edge.toFixed(1)} C${(edge + dx).toFixed(1)} ${y1.toFixed(1)} ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const motion = reduced.matches ? "" : `<circle r="2.6" class="pk"><animateMotion dur="${(1.4 + (i % 3) * 0.25).toFixed(2)}s" begin="${(i * 0.18).toFixed(2)}s" repeatCount="indefinite"><mpath href="#wire${i}"/></animateMotion></circle>`;
      return `<path id="wire${i}" class="w${fresh ? " draw" : ""}" pathLength="1" style="--i:${i}" d="${d}"/>${motion}`;
    });
    svg.innerHTML = paths.join("");
  }

  const ro = new ResizeObserver(() => apply());
  ro.observe(root);
  document.fonts?.ready.then(() => apply());

  return { render };
}
