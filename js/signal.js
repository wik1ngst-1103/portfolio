// Signal lines behind the contact block: a stack of traces that carry a pulse
// wherever the pointer is, like probing a line on an oscilloscope.

import { reduced, watchVisible } from "./fx.js";

export function initSignal(svg) {
  const LINES = 26, STEP = 14;
  let W = 0, H = 0, mx = 0.72, my = 0.4, tmx = mx, tmy = my, raf = 0, visible = false, t = 0;

  function draw() {
    const rows = [];
    for (let i = 0; i < LINES; i++) {
      const base = ((i + 0.5) / LINES) * H;
      const near = Math.exp(-(((base / H) - my) ** 2) / 0.02);
      let d = "";
      for (let x = 0; x <= W; x += STEP) {
        const u = x / W;
        const bump = Math.exp(-((u - mx) ** 2) / 0.006) * near;
        const wob = Math.sin(u * 22 + t * 2 + i * 0.7) * 0.5 + Math.sin(u * 51 - t * 3 + i) * 0.35;
        const y = base - bump * (26 + wob * 10) - wob * 1.4;
        d += (x ? "L" : "M") + x.toFixed(0) + " " + y.toFixed(1);
      }
      rows.push(`<path d="${d}"${near > 0.55 ? ' class="hi"' : ""}/>`);
    }
    svg.innerHTML = rows.join("");
  }
  function frame() {
    raf = 0;
    mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08; t += 1 / 60;
    draw();
    if (visible && !reduced.matches) raf = requestAnimationFrame(frame);
  }
  function resize() { W = svg.clientWidth; H = svg.clientHeight; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); draw(); }
  const host = svg.parentElement;
  host.addEventListener("pointermove", (e) => { const r = host.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = (e.clientY - r.top) / r.height; });
  new ResizeObserver(resize).observe(svg);
  watchVisible(host, (v) => { visible = v; if (v && !raf && !reduced.matches) raf = requestAnimationFrame(frame); }, "0px");
}
