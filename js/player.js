// A video player with controls drawn in the page's own style:
// a square play button, mono timecode, an orange scrub track, mute and fullscreen.

import { esc } from "./fx.js";

const fmt = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
const ico = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

export function mountPlayer(box, { src, poster, muted, title, labels, onProgress }) {
  box.innerHTML = `
    <video playsinline preload="none" poster="${esc(poster)}"${muted ? " muted" : ""} aria-label="${esc(title)}"><source src="${esc(src)}" type="video/mp4"></video>
    <button class="vp-big" type="button" aria-label="${esc(labels.play)}">${ico("play")}</button>
    <div class="vp-bar">
      <button class="vp-btn vp-play" type="button" aria-label="${esc(labels.play)}">${ico("play")}</button>
      <span class="vp-time mono"><b>0:00</b> / <span>0:00</span></span>
      <div class="vp-track" role="slider" tabindex="0" aria-label="${esc(labels.seek)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <i class="vp-buf"></i><i class="vp-fill"></i><i class="vp-head"></i><span class="vp-tip mono"></span>
      </div>
      ${muted ? `<span class="vp-silent mono">${esc(labels.silent)}</span>` : `<button class="vp-btn vp-mute" type="button" aria-label="${esc(labels.mute)}">${ico("vol")}</button>`}
      <button class="vp-btn vp-full" type="button" aria-label="${esc(labels.full)}">${ico("full")}</button>
    </div>`;
  const v = box.querySelector("video"), big = box.querySelector(".vp-big"), play = box.querySelector(".vp-play");
  const track = box.querySelector(".vp-track"), fill = box.querySelector(".vp-fill"), head = box.querySelector(".vp-head"), buf = box.querySelector(".vp-buf"), tip = box.querySelector(".vp-tip");
  const cur = box.querySelector(".vp-time b"), dur = box.querySelector(".vp-time span"), mute = box.querySelector(".vp-mute");
  box.classList.add("vp", "paused");

  const toggle = () => (v.paused || v.ended ? v.play().catch(() => box.classList.add("failed")) : v.pause());
  const sync = () => {
    const p = v.duration ? v.currentTime / v.duration : 0;
    fill.style.transform = `scaleX(${p})`; head.style.left = p * 100 + "%";
    cur.textContent = fmt(v.currentTime); dur.textContent = fmt(v.duration);
    track.setAttribute("aria-valuenow", Math.round(p * 100));
    if (v.buffered.length) buf.style.transform = `scaleX(${v.duration ? v.buffered.end(v.buffered.length - 1) / v.duration : 0})`;
    onProgress?.(p);
  };
  const state = () => {
    const paused = v.paused || v.ended;
    box.classList.toggle("paused", paused);
    play.innerHTML = ico(paused ? "play" : "pause");
    play.setAttribute("aria-label", paused ? labels.play : labels.pause);
  };
  ["timeupdate", "progress", "loadedmetadata", "seeked"].forEach((e) => v.addEventListener(e, sync));
  ["play", "pause", "ended"].forEach((e) => v.addEventListener(e, state));
  v.addEventListener("waiting", () => box.classList.add("loading"));
  v.addEventListener("playing", () => box.classList.remove("loading"));
  [big, play].forEach((b) => b.addEventListener("click", toggle));
  v.addEventListener("click", toggle);

  // scrubbing: pointer drag or arrow keys
  const seekAt = (x) => {
    const r = track.getBoundingClientRect(), p = Math.min(1, Math.max(0, (x - r.left) / r.width));
    if (v.duration) v.currentTime = p * v.duration;
    return p;
  };
  let drag = false;
  track.addEventListener("pointerdown", (e) => { drag = true; track.setPointerCapture(e.pointerId); box.classList.add("scrub"); if (v.preload === "none") v.preload = "metadata"; seekAt(e.clientX); });
  track.addEventListener("pointermove", (e) => {
    const r = track.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    tip.textContent = fmt(p * (v.duration || 0)); tip.style.left = p * 100 + "%";
    if (drag) seekAt(e.clientX);
  });
  const stop = () => { drag = false; box.classList.remove("scrub"); };
  track.addEventListener("pointerup", stop); track.addEventListener("pointercancel", stop);
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); e.preventDefault(); }
    if (e.key === "ArrowLeft") { v.currentTime = Math.max(0, v.currentTime - 5); e.preventDefault(); }
  });
  box.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "k") && e.target === box) { e.preventDefault(); toggle(); } });
  box.tabIndex = 0;

  mute?.addEventListener("click", () => {
    v.muted = !v.muted;
    mute.innerHTML = ico(v.muted ? "mute" : "vol");
    mute.setAttribute("aria-label", v.muted ? labels.unmute : labels.mute);
  });
  box.querySelector(".vp-full").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else (box.requestFullscreen?.() || v.webkitEnterFullscreen?.())?.catch?.(() => {});
  });
  v.querySelector("source").addEventListener("error", () => box.classList.add("failed"));

  // show the bar while the pointer moves, hide it after a pause during playback
  let idle = 0;
  box.addEventListener("pointermove", () => { box.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => !v.paused && box.classList.add("idle"), 2200); });

  return v;
}
