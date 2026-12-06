// Terminal windows for the open-source and blog cards. A title bar, a prompt, and syntax
// colour: the program in strong ink, paths and URLs in orange, flags and separators dimmed,
// directories (ending in /) in orange, parentheticals dimmed. When a window first comes into
// view anime.js types the command a character at a time, then prints the output line by line.
// Reduced motion or no anime.js: the final text, coloured, at once.

import { loadAnime } from "./anime.js";
import { reduced, esc } from "./fx.js";

const PROMPT = `<span class="t-user">wik1ngst</span><span class="t-dim">@</span><span class="t-host">hn</span> <span class="t-path">~</span> <span class="t-dim">$</span> `;

function colorCmd(cmd) {
  return cmd.split(/(\s+)/).map((w, i) => {
    if (!w.trim()) return w;
    if (i === 0) return `<span class="t-prog">${esc(w)}</span>`;
    if (/^--?\w/.test(w)) return `<span class="t-dim">${esc(w)}</span>`;
    if (/^(https?:\/\/|~|\.?\/)/.test(w)) return `<span class="t-arg">${esc(w)}</span>`;
    return esc(w);
  }).join("");
}
function colorOut(line) {
  return line.split(/(\s+|·|\([^)]*\))/).map((w) => {
    if (!w) return "";
    if (!w.trim()) return w;
    if (w === "·" || /^\(.*\)$/.test(w)) return `<span class="t-dim">${esc(w)}</span>`;
    if (/\/$/.test(w)) return `<span class="t-dir">${esc(w)}</span>`;
    return `<span class="t-out">${esc(w)}</span>`;
  }).join("");
}

// lines: ["$ command", "output", ...]; title: shown in the bar
export function mountTty(el, lines, title) {
  const cmd = (lines[0] || "").replace(/^\$\s*/, ""), out = lines.slice(1);
  el.classList.add("tty");
  el.innerHTML = `
    <div class="tty-bar"><span class="tty-title">${esc(title)}</span><span class="tty-meta">zsh · utf-8</span></div>
    <div class="tty-body"><div class="tty-line">${PROMPT}<span class="tty-cmd"></span><i class="tty-cur"></i></div>${out.map(() => `<div class="tty-line tty-out"></div>`).join("")}</div>`;
  const cmdEl = el.querySelector(".tty-cmd"), cur = el.querySelector(".tty-cur"), outEls = [...el.querySelectorAll(".tty-out")];
  const finish = () => {
    cmdEl.innerHTML = colorCmd(cmd);
    outEls.forEach((o, k) => { o.innerHTML = colorOut(out[k]); o.style.opacity = ""; o.style.transform = ""; });
    outEls.at(-1)?.append(cur);              // the cursor waits on the last line, like a finished command
  };
  if (reduced.matches) { finish(); return; }

  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const A = await loadAnime();
    if (!A) { finish(); return; }
    const st = { n: 0 };
    const tl = A.createTimeline({ onComplete: finish });
    tl.add(st, { n: cmd.length, duration: Math.min(1400, 40 + cmd.length * 42), ease: "linear",
        onUpdate: () => { cmdEl.innerHTML = colorCmd(cmd.slice(0, Math.round(st.n))); } }, 260);
    outEls.forEach((o, k) => {
      tl.add(o, { opacity: [0, 1], x: [-6, 0], duration: 260, ease: "outQuad",
        onBegin: () => { o.innerHTML = colorOut(out[k]); } }, `+=${k ? 90 : 240}`);
    });
  }, { rootMargin: "-10% 0px" });
  io.observe(el);
}
