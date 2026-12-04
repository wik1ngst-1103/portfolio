// Entry point: renders the content from /data, wires language switching,
// and starts the effects. WebGL parts load lazily and fail soft.

import { LANGS, GH_USER, EMAIL, SOCIALS, FACTS, I18N, OSS, PLAN_ATLAS } from "../data/site.js";
import { JOBS, PROJECTS, SPEC, ACH } from "../data/content.js";
import { LAYERS, NODES, REQUESTS } from "../data/system.js";
import { reveal, sliceHeading, watchVisible, reduced, esc, clamp } from "./fx.js";
import { createTrace } from "./trace.js";
import { initInspect } from "./inspect.js";
import { initSignal } from "./signal.js";

// ---------- language ----------
let lang = "vi";
try {
  const q = new URLSearchParams(location.search).get("lang"), saved = localStorage.getItem("lang");
  if (LANGS.includes(q)) lang = q; else if (LANGS.includes(saved)) lang = saved;
} catch { /* storage may be blocked */ }
const t = (k) => I18N[lang][k];
const L = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x[lang] : x);
const $ = (s, r = document) => r.querySelector(s);
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const tags = (list) => (list?.length ? `<div class="tags">${list.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>` : "");

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("show"), 2600);
}

// ---------- static copy ----------
const SECTIONS = ["about", "exp", "work", "skills", "oss", "awards", "contact"];
function renderStatic() {
  document.documentElement.lang = lang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("h2.sl").forEach(sliceHeading);
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  $("#portrait-img").alt = t("portraitAlt");
  $("#nav").innerHTML = SECTIONS.map((id) => `<a href="#${id}">${esc(t("nav")[id])}</a>`).join("");
  $("#facts").innerHTML = FACTS.map((f) => `<dt>${esc(L(f.k))}</dt><dd${f.next ? ' class="next"' : ""}>${esc(L(f.v))}</dd>`).join("");
  $("#mail").textContent = EMAIL; $("#mail").href = "mailto:" + EMAIL;
  $("#socials").innerHTML = SOCIALS.map((s) => `<a class="btn" href="${s.href}" target="_blank" rel="noopener">${icon(s.id)}${esc(s.label)}</a>`).join("");
}

// ---------- experience: commit graph ----------
function renderJobs() {
  $("#jobs").innerHTML = JOBS.map((j, i) => `
    <li class="job">
      <button type="button" aria-expanded="false" aria-controls="job-${i}">
        <span class="when">${esc(L(j.when))}</span>
        <span class="co">${esc(j.co)}${j.now ? `<em>${esc(t("now"))}</em>` : ""}</span>
        <span class="rl">${esc(L(j.role))} · ${esc(L(j.project))}</span>
        <span class="pm">${icon("plus")}</span>
      </button>
      <div class="body" id="job-${i}"><div><div class="inner">
        <div><p>${esc(L(j.brief))}</p>${tags(j.skills)}</div>
        <ul class="dots">${L(j.obj).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
      </div></div></div>
    </li>`).join("");
  document.querySelectorAll(".job > button").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open); b.parentElement.classList.toggle("open", open);
  }));
}

// Trunk through every job node; freelance (2021 → now) forks off and runs alongside to the top.
function drawRails() {
  const svg = $("#rails"), graph = $("#graph");
  const narrow = graph.clientWidth < 560;
  const xT = narrow ? 12 : 20, xB = narrow ? 30 : 44;
  const ys = [...document.querySelectorAll(".job > button")].map((b) => b.offsetTop + 34);
  if (!ys.length) return;
  const iF = JOBS.findIndex((j) => j.co === "Freelance");
  const y0 = ys[0], yN = ys.at(-1);
  let html = `<path d="M${xT} ${y0} V${yN}"/><path class="draw" pathLength="1" d="M${xT} ${y0} V${yN}"/>`;
  if (iF >= 0) {
    const yF = ys[iF], d = `M${xT} ${yF} C${xT} ${yF - 28} ${xB} ${yF - 28} ${xB} ${yF - 56} V${y0}`;
    html += `<path d="${d}"/><path class="draw br" pathLength="1" d="${d}"/><circle class="now" cx="${xB}" cy="${y0}" r="5"/>`;
  }
  html += ys.map((y, i) => `<circle${JOBS[i].now ? ' class="now"' : ""} cx="${xT}" cy="${y}" r="6"/>`).join("");
  svg.innerHTML = html;
  scrollRails();
}
function scrollRails() {
  const g = $("#graph").getBoundingClientRect();
  const p = reduced.matches ? 1 : clamp((innerHeight * 0.75 - g.top) / g.height);
  document.querySelectorAll("#rails .draw").forEach((path) => { path.style.strokeDasharray = "1"; path.style.strokeDashoffset = String(1 - p); });
}

// ---------- projects ----------
function renderProjects() {
  const max = Math.max(...PROJECTS.map((p) => parseInt(p.commits.replace(/\D/g, ""), 10)));
  $("#projects").innerHTML = PROJECTS.map((p, i) => {
    const n = parseInt(p.commits.replace(/\D/g, ""), 10);
    return `<li class="proj">
      <div class="ct"><b>${esc(p.commits)}</b><span>${esc(t("commits"))}</span><div class="meter" style="--v:${(n / max).toFixed(3)}"><i></i></div></div>
      <div>
        <h3>${esc(L(p.title))}${p.active ? `<em>${esc(t("now"))}</em>` : ""}</h3>
        <p>${esc(L(p.brief))}</p>${tags(p.skills)}
        <button class="mini more" type="button" aria-expanded="false" aria-controls="pj-${i}">${icon("plus")}<span>${esc(t("more"))}</span></button>
        <div class="body" id="pj-${i}"><div><ul class="dots">${L(p.obj).map((o) => `<li>${esc(o)}</li>`).join("")}</ul><div class="out">${esc(L(p.reward))}</div></div></div>
      </div></li>`;
  }).join("");
  document.querySelectorAll(".proj .more").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open); b.closest(".proj").classList.toggle("open", open);
    b.querySelector("span").textContent = t(open ? "less" : "more");
  }));
}

// ---------- skills ----------
function renderSpec() {
  $("#spec").innerHTML = SPEC.map((c) => {
    const avg = Math.round(c.rows.reduce((s, r) => s + r[1], 0) / c.rows.length);
    return `<div class="col"><h3>${esc(L(c.g))}<span>${t("avg")} ${avg}</span></h3>${c.rows.map(([n, v], r) => {
      const on = Math.round(v / 10);
      return `<div class="srow"><span>${esc(L(n))}</span><span class="bar" role="img" aria-label="${esc(L(n))}: ${v}/100">${Array.from({ length: 10 }, (_, k) => `<i${k < on ? ' class="on"' : ""} style="--k:${r * 10 + k}"></i>`).join("")}</span><span class="n">${v}</span></div>`;
    }).join("")}</div>`;
  }).join("") + `<div class="next-box"><h3>${esc(t("nextTitle"))}</h3><p>${esc(t("nextDesc"))}</p></div>`;
}

// ---------- open source: Plan Atlas + others ----------
let film = PLAN_ATLAS.films[0], ladderTimer = 0, atlasSeen = false;
function renderAtlas() {
  const A = PLAN_ATLAS;
  $("#atlas").innerHTML = `
    <div class="atlas-top"><span class="pill">${esc(L(A.status))}</span><span class="st">${esc(A.stack)}</span><h3 class="big-name">${esc(A.name)}</h3></div>
    <p class="tagline">${esc(L(A.tagline))}</p>
    <div class="atlas-grid">
      <div>
        <div class="player" id="player"></div>
        <div class="films" role="tablist" aria-label="${esc(t("films"))}">${A.films.map((f) => `
          <button type="button" role="tab" data-id="${f.id}" aria-selected="${f === film}"><b>${esc(L(f.title))}</b><span class="len">${f.len}</span><small>${esc(t(f.muted ? "soundOff" : "soundOn"))}</small></button>`).join("")}</div>
        <p class="film-lead" id="film-lead"></p>
      </div>
      <div>
        <div class="req-chip">FR-002 <i id="ladder-state"></i></div>
        <ol class="ladder" id="ladder">${A.ladder.map((s) => `<li><code>${s.s}</code><span>${esc(L(s.d))}</span></li>`).join("")}</ol>
        <p class="ladder-note">${esc(L(A.ladderNote))}</p>
        <div class="pa-facts">${A.facts.map((f) => `<div><b>${esc(f.n)}</b><span>${esc(L(f.l))}</span></div>`).join("")}</div>
      </div>
    </div>
    <div class="principles">${A.principles.map((p) => `<div><h4>${esc(L(p.t))}</h4><p>${esc(L(p.d))}</p></div>`).join("")}</div>
    <div class="actions">
      <a class="btn solid" href="${A.site}" target="_blank" rel="noopener"><span>${esc(t("visit"))}</span>${icon("arrow")}</a>
      <a class="btn" href="${A.repo}" target="_blank" rel="noopener">${icon("gh")}<span>${esc(t("source"))}</span></a>
    </div>`;
  document.querySelectorAll(".films button").forEach((b) => b.addEventListener("click", () => {
    film = PLAN_ATLAS.films.find((f) => f.id === b.dataset.id);
    document.querySelectorAll(".films button").forEach((x) => x.setAttribute("aria-selected", x === b));
    mountFilm(true);
  }));
  mountFilm(false);
  stepLadder(reduced.matches ? PLAN_ATLAS.ladder.length - 1 : 0);
}

function mountFilm(play) {
  const box = $("#player");
  box.innerHTML = `<video controls playsinline preload="none" width="1920" height="1080" poster="${L(film.poster)}"${film.muted ? " muted" : ""} aria-label="${esc(L(film.title))}"><source src="${L(film.src)}" type="video/mp4"></video>`;
  $("#film-lead").textContent = L(film.lead);
  const v = box.querySelector("video"), tab = $(`.films button[data-id="${film.id}"]`);
  v.addEventListener("timeupdate", () => v.duration && tab.style.setProperty("--pp", (v.currentTime / v.duration).toFixed(3)));
  v.querySelector("source").addEventListener("error", () => {
    box.insertAdjacentHTML("beforeend", `<p class="err">${esc(t("videoErr"))} <a href="${PLAN_ATLAS.site}" target="_blank" rel="noopener">${esc(PLAN_ATLAS.site)}</a></p>`);
  });
  if (play) v.play().catch(() => {});
}

// The FR-002 chip walks the coverage states, then holds on verified and starts over.
function stepLadder(i) {
  clearTimeout(ladderTimer);
  const items = document.querySelectorAll("#ladder li"), last = items.length - 1;
  items.forEach((li, k) => { li.classList.toggle("cur", k === i); li.classList.toggle("past", k < i); });
  const st = $("#ladder-state"); if (st) st.textContent = PLAN_ATLAS.ladder[i].s;
  if (reduced.matches || !atlasSeen) return;
  ladderTimer = setTimeout(() => stepLadder(i === last ? 0 : i + 1), i === last ? 2800 : 1300);
}

function renderOss() {
  $("#oss-list").innerHTML = OSS.map((o) => `
    <article class="oss-row-wrap"><div class="oss-row">
      <div><span class="st">${esc(t("alsoTool"))} · ${esc(o.stack)}</span><h3>${esc(o.name)}</h3><p>${esc(L(o.desc))}</p>
        <div class="actions"><a class="btn" href="${o.site}" target="_blank" rel="noopener"><span>${esc(t("visit"))}</span>${icon("arrow")}</a><a class="btn" href="${o.repo}" target="_blank" rel="noopener">${icon("gh")}<span>${esc(t("source"))}</span></a></div></div>
      <div class="term" data-lines="${esc(JSON.stringify(o.cmd))}"></div>
    </div></article>`).join("");
  document.querySelectorAll(".term").forEach((el) => {
    const lines = JSON.parse(el.dataset.lines);
    if (reduced.matches) { el.textContent = lines.join("\n"); return; }
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); typeLines(el, lines); });
    io.observe(el);
  });
}
function typeLines(el, lines) {
  const full = lines.join("\n"); let i = 0;
  const step = () => {
    el.innerHTML = esc(full.slice(0, i)) + '<span class="cur"></span>';
    if (i++ < full.length) setTimeout(step, full[i - 1] === "\n" ? 260 : 26);
  };
  step();
}

// ---------- achievements ----------
function renderLedger() {
  const years = [];
  ACH.forEach((a) => { let y = years.find((x) => x.y === a.y); if (!y) years.push((y = { y: a.y, items: [] })); y.items.push(a); });
  $("#ledger").innerHTML = years.map((y) => `<div class="yr rv"><b>${esc(y.y)}</b><ul>${y.items.map((a) => `
    <li${a.gold ? ' class="gold"' : ""}><h3>${esc(L(a.title))}</h3><p>${esc(L(a.d))}</p>
    <span class="org">${a.m ? esc(a.m) + "/" + esc(a.y) + " · " : ""}${esc(L(a.org))}${a.link ? ` · <a href="${a.link}" target="_blank" rel="noopener">${esc(t("viewCert"))}</a>` : ""}</span></li>`).join("")}</ul></div>`).join("");
}

// ---------- GitHub live ----------
let gh = { user: null, events: null, err: false, done: false };
const minsAgo = (d) => Math.max(1, Math.round((Date.now() - new Date(d)) / 60000));
function renderGitHub() {
  const evs = (gh.events || []).filter((e) => ["PushEvent", "CreateEvent", "WatchEvent", "PullRequestEvent"].includes(e.type)).slice(0, 7);
  const ev = t("ev");
  const line = (e) => {
    const repo = e.repo.name.split("/")[1];
    return e.type === "PushEvent" ? ev.push(e.payload.size, repo) : e.type === "CreateEvent" ? ev.create(e.payload.ref_type, repo) : e.type === "WatchEvent" ? ev.star(repo) : ev.pr(repo);
  };
  if (gh.user) { $("#gh-repos").textContent = gh.user.public_repos; $("#gh-foll").textContent = gh.user.followers; }
  const last = $("#gh-last"), list = $("#events");
  if (!gh.done) { last.textContent = t("ghLoading"); return; }
  if (gh.events) {
    const push = gh.events.find((e) => e.type === "PushEvent");
    last.textContent = push ? `${push.repo.name.split("/")[1]} · ${t("ago")(minsAgo(push.created_at))}` : t("logEmpty");
    list.innerHTML = evs.length ? evs.map((e) => `<li><span>${esc(line(e))}</span><span>${esc(t("ago")(minsAgo(e.created_at)))}</span></li>`).join("") : `<li><span>${esc(t("logEmpty"))}</span></li>`;
  } else {
    last.textContent = t("ghErr");
    list.innerHTML = `<li><span>${esc(t("ghErr"))}</span></li>`;
  }
}
// Prefer the cached serverless proxy (/api/github); fall back to the public API.
const getJSON = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
(location.protocol.startsWith("http") ? getJSON("/api/github") : Promise.reject())
  .catch(() => Promise.all([
    getJSON(`https://api.github.com/users/${GH_USER}`).catch(() => null),
    getJSON(`https://api.github.com/users/${GH_USER}/events/public?per_page=30`).catch(() => null),
  ]).then(([user, events]) => ({ user, events })))
  .catch(() => ({ user: null, events: null }))
  .then(({ user, events }) => { gh = { user, events, done: true }; })
  .finally(renderGitHub);

// ---------- hero: request trace ----------
const trace = createTrace({
  requests: REQUESTS, nodes: NODES, t, L,
  els: { reqs: $("#reqs"), wf: $("#wf"), note: $("#req-note"), replay: $("#replay") },
});
let scene = null;
const card = $("#node-card");
function openNode(n) {
  import("./trace-scene.js").then(({ nodeCardHTML }) => {
    const layer = LAYERS.find((l) => l.id === n.layer);
    card.innerHTML = nodeCardHTML(n, L(layer.name), t, L);
    card.hidden = false;
    card.querySelector(".x").addEventListener("click", () => (card.hidden = true));
  });
}
function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
async function startScene() {
  if (!hasWebGL()) throw new Error("no webgl");
  const { createTraceScene } = await import("./trace-scene.js");
  scene = createTraceScene({ canvas: $("#trace-canvas"), stage: $("#stage"), labelsEl: $("#trace-labels"), layers: LAYERS, nodes: NODES, requests: REQUESTS, trace, L, onNode: openNode });
}
startScene().catch(() => { $("#trace-fallback").hidden = false; }).finally(() => {
  trace.start();
  watchVisible($("#hero"), (v) => { trace.setVisible(v); scene?.setVisible(v); }, "0px");
});

// ---------- about: portrait ----------
let portrait = null;
watchVisible($("#portrait"), async (v) => {
  if (v && !portrait && hasWebGL()) {
    portrait = import("./portrait.js").then(({ createPortrait }) => createPortrait({
      fig: $("#portrait-frame"), canvas: $("#portrait-canvas"), src: "portrait.jpg", bytesEl: $("#bytes"), button: $("#reassemble"), label: () => t("received"),
    })).catch(() => null);
  }
  (await portrait)?.setVisible(v);
}, "0px");

// ---------- Plan Atlas: start the ladder and the silent intro film when it comes into view ----------
watchVisible($("#atlas"), (v) => {
  if (!v || atlasSeen) return;
  atlasSeen = true; stepLadder(0);
  const video = $("#player video"), saveData = navigator.connection?.saveData;
  if (video && film.muted && !reduced.matches && !saveData) { video.preload = "auto"; video.play().catch(() => {}); }
}, "-20% 0px");

// ---------- nav, copy, inspect, signal ----------
const secIO = new IntersectionObserver((ents) => ents.forEach((en) => {
  if (!en.isIntersecting) return;
  document.querySelectorAll("#nav a").forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + en.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
SECTIONS.forEach((id) => secIO.observe(document.getElementById(id)));

$("#copy").addEventListener("click", async () => {
  const lbl = $("#copy span");
  try { await navigator.clipboard.writeText(EMAIL); lbl.textContent = t("copied"); } catch { lbl.textContent = t("copyFail"); }
  setTimeout(() => (lbl.textContent = t("copy")), 1800);
});

initInspect({ button: $("#inspect-btn"), layer: $("#inspect-layer"), toast, message: () => t("inspectOn") });
initSignal($("#signal"));
addEventListener("scroll", scrollRails, { passive: true });
new ResizeObserver(drawRails).observe($("#jobs"));

// ---------- boot + language switch ----------
function renderAll() {
  renderStatic(); renderJobs(); renderProjects(); renderSpec(); renderAtlas(); renderOss(); renderLedger(); renderGitHub();
  drawRails(); reveal();
  document.querySelectorAll("h2.sl").forEach((h) => h.getBoundingClientRect().top < innerHeight && h.classList.add("in"));
}
renderAll();
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  try { localStorage.setItem("lang", lang); } catch { /* ignore */ }
  renderAll(); trace.relabel(); scene?.relabel(); portrait?.then((p) => p?.relabel());
  if (!card.hidden) card.hidden = true;
}));
