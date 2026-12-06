// The profile card on About page 2, in a social-app mood:
// - the photo tilts toward the pointer and a circle of glyph matrix follows it; the stickers drift by depth
// - a click on the photo: it is scanned into matrix and back, waves, glyphs and hearts fly out of it
// - the like button bursts a few warm dots when it turns on
// - the page backdrop is a circuit board: packets run its traces, nodes near the pointer wire up
// - a like: the button pops, a ripple and dots burst, "+1" and hearts float up, the photo is scanned
//   into a glyph matrix and back,
//   a scan ring runs out across the circuit and hearts drift up through it
// Fine pointers only for the tilt and the backdrop; reduced motion keeps the like, without the motion.

import { loadAnime } from "./anime.js";
import { reduced } from "./fx.js";
import { initCircuit } from "./ab2-fx.js";

const BURST = ["#ff4d6d", "#ff7a9a", "#ffb347", "#ff5b1f"];

export function initProfile(card) {
  if (!card) return;
  const photo = card.querySelector(".pf-photo"), pop = card.querySelector(".pf-pop"), like = card.querySelector(".pf-like");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const page = card.closest(".about-page"), fx = page?.querySelector(".ab2-fx");

  // backdrop: a circuit board that wires itself to the pointer (js/ab2-fx.js)
  const circuit = page ? initCircuit(page) : { pulse() {} };
  let A = null;
  loadAnime().then((m) => (A = m));

  card.addEventListener("pointermove", (e) => {
    if (!fine.matches || reduced.matches) return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.classList.add("hot");
    card.style.setProperty("--px", x.toFixed(3));
    card.style.setProperty("--py", y.toFixed(3));
    photo.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    photo.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.classList.remove("hot");
    ["--px", "--py"].forEach((v) => card.style.removeProperty(v));
    ["--rx", "--ry"].forEach((v) => photo.style.removeProperty(v));
  });

  const heartSvg = `<svg viewBox="0 0 24 24"><use href="#i-heart"/></svg>`;
  function spawn(parent, cls, html = heartSvg) {
    const n = document.createElement("i");
    n.className = cls; n.innerHTML = html; parent.append(n);
    return n;
  }

  // ---------- the glyph matrix ----------
  // The photo is sampled into a grid of glyphs (brighter pixel, brighter glyph) painted on a canvas
  // over it, re-rolled a dozen times a second while shown. Hover: a circle of matrix follows the
  // pointer. Click: a scanline turns the whole photo into matrix (pass 1), then back (pass 2).
  const mx = card.querySelector(".pf-matrix"), scan = card.querySelector(".pf-scan"), img = photo.querySelector("img");
  const GLYPHS = "01<>/{}=;:+*#$アイウエカキクコサシスセ";
  const LENS = 78;
  let lum = null, cols = 0, rows = 0, scanning = false, hovering = false, looping = false, lens = { x: 0, y: 0 };
  function sample() {
    cols = 46; rows = 46;
    const c = document.createElement("canvas"); c.width = cols; c.height = rows;
    const g = c.getContext("2d");
    try {
      g.drawImage(img, 0, 0, cols, rows);
      const d = g.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let i = 0; i < lum.length; i++) lum[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    } catch {   // a tainted canvas (file://): an even field instead
      lum = Float32Array.from({ length: cols * rows }, () => 0.35 + Math.random() * 0.4);
    }
  }
  function paint() {
    const r = photo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    if (mx.width !== Math.round(r.width * dpr)) { mx.width = Math.round(r.width * dpr); mx.height = Math.round(r.height * dpr); }
    const g = mx.getContext("2d"), cw = mx.width / cols, ch = mx.height / rows;
    g.fillStyle = "#0b0a09"; g.fillRect(0, 0, mx.width, mx.height);
    g.font = `500 ${Math.round(ch * 0.95)}px "Geist Mono", ui-monospace, monospace`;
    g.textAlign = "center"; g.textBaseline = "middle";
    const acc = getComputedStyle(card).getPropertyValue("--acc").trim() || "#ff5b1f";
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const l = lum[y * cols + x];
      g.globalAlpha = 0.12 + l * 0.88;
      g.fillStyle = l > 0.72 ? "#fff3ea" : acc;
      g.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], (x + 0.5) * cw, (y + 0.5) * ch);
    }
    g.globalAlpha = 1;
  }
  // one flicker loop, alive while the lens or a scan shows the matrix
  function loop() {
    if (looping || !mx || !img.complete) return;
    if (!lum) sample();
    looping = true;
    const tick = () => {
      if (!hovering && !scanning) { looping = false; return; }
      paint();
      setTimeout(() => requestAnimationFrame(tick), 75);
    };
    tick();
  }
  const lensClip = (r) => `circle(${r}px at ${lens.x.toFixed(0)}px ${lens.y.toFixed(0)}px)`;
  photo.addEventListener("pointermove", (e) => {
    if (!fine.matches || reduced.matches || !mx) return;
    const r = photo.getBoundingClientRect();
    lens.x = e.clientX - r.left; lens.y = e.clientY - r.top;
    if (!hovering) { hovering = true; mx.classList.add("lens"); loop(); }
    if (!scanning) mx.style.clipPath = lensClip(LENS);
  });
  photo.addEventListener("pointerleave", () => {
    hovering = false;
    if (!scanning && mx) mx.style.clipPath = lensClip(0);
  });

  function scanPhoto() {
    if (scanning || reduced.matches || !A || !mx || !img.complete) return;
    scanning = true;
    mx.classList.remove("lens");
    loop();
    const st = { p: 0 }, PASS = 720, HOLD = 420;
    const set = (top, bottom) => (mx.style.clipPath = `inset(${top}% 0 ${bottom}% 0)`);
    set(0, 100);
    A.createTimeline({
      onComplete: () => {
        scanning = false; scan.style.opacity = "0";
        if (hovering) { mx.style.clipPath = lensClip(LENS); mx.classList.add("lens"); } else set(0, 100);
      },
    })
      .add(scan, { opacity: [0, 1], duration: 80 }, 0)
      .add(st, { p: [0, 1], duration: PASS, ease: "inOutQuad", onUpdate: () => { set(0, 100 - st.p * 100); scan.style.transform = `translateY(${st.p * photo.clientHeight}px)`; } }, 0)
      .add(scan, { opacity: 0, duration: 120 }, PASS)
      .add(scan, { opacity: [0, 1], duration: 80 }, PASS + HOLD)
      .add(st, { p: [0, 1], duration: PASS, ease: "inOutQuad", onUpdate: () => { set(st.p * 100, 0); scan.style.transform = `translateY(${st.p * photo.clientHeight}px)`; } }, PASS + HOLD)
      .add(scan, { opacity: 0, duration: 160 }, PASS * 2 + HOLD);
  }

  // ---------- like effects ----------
  // around the page: a scan ring across the circuit from (x, y), hearts drifting up the backdrop
  function ambient(x, y) {
    circuit.pulse(x, y);
    if (!page || !fx) return;
    for (let i = 0; i < 12; i++) {
      const h = spawn(fx, "ab2-heart");
      h.style.left = `${5 + Math.random() * 90}%`;
      const sz = 14 + Math.random() * 22;
      h.style.width = h.style.height = `${sz}px`;
      A.animate(h, {
        y: [0, -(page.offsetHeight * (0.5 + Math.random() * 0.5))], x: [0, (Math.random() - 0.5) * 120], rotate: [0, (Math.random() - 0.5) * 60],
        opacity: [{ to: 0.55, duration: 300 }, { to: 0, duration: 900, delay: 900 }],
        duration: 2600 + Math.random() * 1400, delay: i * 70, ease: "outSine", onComplete: () => h.remove(),
      });
    }
  }
  // from the button: pop, ripple, dots, "+1", a few hearts
  function buttonBurst() {
    const { animate } = A;
    animate(like, { scale: [1, 0.8, 1.3, 1], duration: 620, ease: "outBack(2)", onComplete: () => (like.style.transform = "") });
    const ring = spawn(like, "pf-ripple", "");
    animate(ring, { scale: [1, 2.4], opacity: [0.9, 0], duration: 700, ease: "outExpo", onComplete: () => ring.remove() });
    for (let i = 0; i < 10; i++) {
      const dot = spawn(like, "pf-burst", "");
      dot.style.background = BURST[i % BURST.length];
      const a = (i / 10) * Math.PI * 2, d = 28 + Math.random() * 14;
      animate(dot, { x: [0, Math.cos(a) * d], y: [0, Math.sin(a) * d], scale: [1.2, 0], opacity: [1, 0], duration: 700, ease: "outExpo", onComplete: () => dot.remove() });
    }
    const plus = spawn(like, "pf-plus", "+1");
    animate(plus, { y: [0, -30], opacity: [{ to: 1, duration: 120 }, { to: 1, duration: 500 }, { to: 0, duration: 300 }], duration: 920, ease: "outQuad", onComplete: () => plus.remove() });
    for (let i = 0; i < 5; i++) {
      const h = spawn(like, "pf-float-heart");
      animate(h, {
        y: [0, -(90 + Math.random() * 70)], x: [0, (Math.random() - 0.5) * 70], rotate: [0, (Math.random() - 0.5) * 50],
        scale: [0.4, 0.8 + Math.random() * 0.5], opacity: [{ to: 1, duration: 150 }, { to: 0, duration: 700, delay: 300 }],
        duration: 1150 + Math.random() * 400, delay: i * 90, ease: "outQuad", onComplete: () => h.remove(),
      });
    }
  }
  // from the photo: two outline waves leave its frame, glyph squares and hearts fly out all round
  const stage = card.querySelector(".pf-stage");
  function photoBurst() {
    const { animate, stagger } = A;
    const sr = stage.getBoundingClientRect(), pr = photo.getBoundingClientRect();
    const cx = pr.left + pr.width / 2 - sr.left, cy = pr.top + pr.height / 2 - sr.top;
    const waves = [0, 1].map(() => {
      const w = spawn(stage, "pf-wave", "");
      Object.assign(w.style, { left: `${pr.left - sr.left}px`, top: `${pr.top - sr.top}px`, width: `${pr.width}px`, height: `${pr.height}px` });
      return w;
    });
    animate(waves, { scale: [1, 1.32], opacity: [0.9, 0], duration: 900, delay: stagger(180), ease: "outExpo", onComplete: () => waves.forEach((w) => w.remove()) });
    const N = 22, R = pr.width * 0.5;
    for (let i = 0; i < N; i++) {
      const isHeart = i % 3 === 0;
      const n = spawn(stage, isHeart ? "pf-spark-heart" : "pf-bit", isHeart ? heartSvg : GLYPHS[(Math.random() * GLYPHS.length) | 0]);
      n.style.left = `${cx}px`; n.style.top = `${cy}px`;
      if (!isHeart) n.style.color = BURST[i % BURST.length];
      const a = (i / N) * Math.PI * 2 + Math.random() * 0.3, d0 = R * 0.9, d = R + 50 + Math.random() * 90;
      animate(n, {
        x: [Math.cos(a) * d0, Math.cos(a) * d], y: [Math.sin(a) * d0, Math.sin(a) * d], rotate: [0, (Math.random() - 0.5) * 120],
        scale: [0.6, isHeart ? 1.1 : 1], opacity: [{ to: 1, duration: 120 }, { to: 0, duration: 500, delay: 380 }],
        duration: 1000 + Math.random() * 300, ease: "outExpo", onComplete: () => n.remove(),
      });
    }
    // the big heart on the photo
    animate(pop, {
      opacity: [{ to: 1, duration: 120 }, { to: 1, duration: 420 }, { to: 0, duration: 260 }],
      scale: [{ from: 0, to: 1.25, duration: 320, ease: "outBack(2.4)" }, { to: 1, duration: 160 }, { to: 1.4, duration: 300, ease: "inQuad" }],
      rotate: [-14, 0], duration: 800,
    });
    ambient(pr.left + pr.width / 2, pr.top + pr.height / 2);
  }

  // the button toggles; the photo always likes (and always plays)
  function setLiked(on, from) {
    like.setAttribute("aria-pressed", String(on));
    if (!on || reduced.matches || !A) return;
    scanPhoto();
    if (from === "photo") {
      A.animate(like, { scale: [1, 1.25, 1], duration: 480, ease: "outBack(2)", onComplete: () => (like.style.transform = "") });
      photoBurst();
    } else {
      buttonBurst();
      const lr = like.getBoundingClientRect();
      ambient(lr.left + lr.width / 2, lr.top + lr.height / 2);
    }
  }
  like.addEventListener("click", () => setLiked(like.getAttribute("aria-pressed") !== "true", "button"));
  photo.addEventListener("click", () => setLiked(true, "photo"));
}
