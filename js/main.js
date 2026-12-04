// Entry point: renders the content from /data, wires language switching,
// and starts the effects. WebGL parts load lazily and fail soft.

import { LANGS, GH_USER, EMAIL, SOCIALS, FACTS, I18N, OSS, PLAN_ATLAS, BLOG } from "../data/site.js";
import { JOBS, PROJECTS, SPEC, ACH } from "../data/content.js";
import { LAYERS, NODES, REQUESTS } from "../data/system.js";
import { sliceHeading, watchVisible, reduced, esc } from "./fx.js";
import { createTrace } from "./trace.js";
import { initInspect } from "./inspect.js";
import { initSignal } from "./signal.js";
import { initScroll, countUp } from "./scroll.js";
import { mountPlayer } from "./player.js";
import { createPatch } from "./patch.js";

document.documentElement.classList.add("js");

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
const SECTIONS = ["oss", "blog", "about", "exp", "work", "skills", "awards", "contact"];
function renderStatic() {
  document.documentElement.lang = lang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("h2.sl").forEach(sliceHeading);
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  $("#nav").innerHTML = SECTIONS.map((id) => `<a href="#${id}">${esc(t("nav")[id])}</a>`).join("");
  $("#hud").innerHTML = ["hero", ...SECTIONS].map((id) => `<a href="#${id}" data-id="${id}"><span>${esc(t("nav")[id])}</span><i></i></a>`).join("") + `<div class="pct" id="pct">0%</div><div class="spd" id="spd" title="${esc(t("speed"))}"><i></i></div>`;
  $("#facts").innerHTML = FACTS.map((f) => `<dt>${esc(L(f.k))}</dt><dd${f.next ? ' class="next"' : ""}>${esc(L(f.v))}</dd>`).join("");
  $("#mail").textContent = EMAIL; $("#mail").href = "mailto:" + EMAIL;
  $("#socials").innerHTML = SOCIALS.map((s) => `<a class="btn" href="${s.href}" target="_blank" rel="noopener">${icon(s.id)}${esc(s.label)}</a>`).join("");
}

// ---------- open source: Plan Atlas ----------
let film = PLAN_ATLAS.films[0];
function renderAtlas() {
  const A = PLAN_ATLAS;
  $("#atlas").innerHTML = `
    <div>
      <div class="atlas-top"><span class="pill">${esc(L(A.status))}</span><span class="st">${esc(A.stack)}</span></div>
      <h3 class="big-name">${esc(A.name)}</h3>
      <p class="tagline">${esc(L(A.tagline))}</p>
      <div class="req-chip">FR-002 <i id="ladder-state"></i></div>
      <ol class="ladder" id="ladder">${A.ladder.map((s) => `<li><code>${s.s}</code><span>${esc(L(s.d))}</span></li>`).join("")}</ol>
      <div class="pa-facts">${A.facts.map((f) => `<div><b${/^\d+$/.test(f.n) ? ` class="count" data-to="${f.n}"` : ""}>${esc(f.n)}</b><span>${esc(L(f.l))}</span></div>`).join("")}</div>
    </div>
    <div>
      <div class="player" id="player"></div>
      <div class="films" role="tablist" aria-label="${esc(t("films"))}">${A.films.map((f) => `
        <button type="button" role="tab" data-id="${f.id}" aria-selected="${f === film}"><b>${esc(L(f.title))}</b><span class="len">${f.len}</span><small>${esc(t(f.muted ? "soundOff" : "soundOn"))}</small></button>`).join("")}</div>
      <p class="film-lead" id="film-lead"></p>
      <div class="actions">
        <a class="btn solid" href="${A.site}" target="_blank" rel="noopener"><span>${esc(t("visit"))}</span>${icon("arrow")}</a>
        <a class="btn" href="${A.repo}" target="_blank" rel="noopener">${icon("gh")}<span>${esc(t("source"))}</span></a>
      </div>
    </div>
    <div class="atlas-hint" aria-hidden="true">${esc(t("scrollHint"))}<i></i></div>`;
  $("#principles").innerHTML = A.principles.map((p) => `<div><h4>${esc(L(p.t))}</h4><p>${esc(L(p.d))}</p></div>`).join("");
  document.querySelectorAll(".films button").forEach((b) => b.addEventListener("click", () => {
    film = PLAN_ATLAS.films.find((f) => f.id === b.dataset.id);
    document.querySelectorAll(".films button").forEach((x) => x.setAttribute("aria-selected", x === b));
    mountFilm(true);
  }));
  mountFilm(false);
}

function mountFilm(play) {
  const box = $("#player"), tab = $(`.films button[data-id="${film.id}"]`);
  const v = mountPlayer(box, {
    src: L(film.src), poster: L(film.poster), muted: film.muted, title: L(film.title),
    labels: { ...t("player"), silent: t("soundOff") },
    onProgress: (p) => tab?.style.setProperty("--pp", p.toFixed(3)),
  });
  $("#film-lead").textContent = L(film.lead);
  box.querySelector(".vp-fail")?.remove();
  box.insertAdjacentHTML("beforeend", `<p class="vp-fail">${esc(t("videoErr"))} <a href="${PLAN_ATLAS.site}" target="_blank" rel="noopener">${esc(PLAN_ATLAS.site)}</a></p>`);
  if (play) v.play().catch(() => {});
}

// Newest blog posts come from /api/blog (server-side RSS, cached per language).
// Without the proxy (local static server) the list simply stays hidden.
const postCache = {};
const loadPosts = (lng) => (postCache[lng] ??= location.protocol.startsWith("http")
  ? fetch(`/api/blog?lang=${lng}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => d.posts || []).catch(() => { delete postCache[lng]; return []; })
  : Promise.resolve([]));
function renderPosts() {
  const want = lang;
  loadPosts(want).then((posts) => {
    const box = $("#blog-posts");
    if (!box || want !== lang || !posts.length) return;
    const fmt = new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
    box.innerHTML = `<h4 class="posts-h">${esc(t("latestPosts"))}</h4><ol>${posts.map((p) => `
      <li><a href="${esc(p.link)}" target="_blank" rel="noopener">
        <time datetime="${esc(p.date || "")}">${p.date ? esc(fmt.format(new Date(p.date))) : ""}</time>
        <span class="pt"><b>${esc(p.title)}</b>${p.description ? `<small>${esc(p.description)}</small>` : ""}</span>
        <span class="tags">${p.tags.slice(0, 2).map((g) => `<i>${esc(g)}</i>`).join("")}</span>
        ${icon("arrow")}</a></li>`).join("")}</ol>`;
    box.hidden = false;
  });
}

function renderOss() {
  $("#blog-card").innerHTML = `
    <article class="scan"><div class="oss-row">
      <div><span class="st">${esc(t("blogLabel"))} · ${esc(BLOG.host)}</span><h3>${esc(BLOG.name)}</h3><p>${esc(L(BLOG.desc))}</p>
        <div class="actions"><a class="btn solid" href="${BLOG.site}" target="_blank" rel="noopener">${icon("blog")}<span>${esc(t("readBlog"))}</span>${icon("arrow")}</a></div></div>
      <div class="term" data-lines="${esc(JSON.stringify(BLOG.cmd))}"></div>
    </div><div class="posts" id="blog-posts" hidden></div></article>`;
  renderPosts();
  $("#oss-list").innerHTML = OSS.map((o) => `
    <article class="scan"><div class="oss-row">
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

// ---------- experience ----------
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
  // big rolling year: four digit columns
  $("#year").innerHTML = Array.from({ length: 4 }, () => `<span class="dg"><i>${"0123456789".split("").map((d) => `<b>${d}</b>`).join("")}</i></span>`).join("");
}
const jobYear = (j) => (L(j.when).match(/\d{4}/) || ["2021"])[0];
function setYear(i) {
  const j = JOBS[i]; if (!j) return;
  [...jobYear(j)].forEach((d, k) => $("#year").children[k]?.firstElementChild.style.setProperty("--n", d));
  $("#year-co").innerHTML = `${esc(j.co)}<small>${esc(L(j.role))}</small>`;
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
}

// ---------- projects: panels on a horizontal track ----------
function renderProjects() {
  const num = (p) => parseInt(p.commits.replace(/\D/g, ""), 10);
  const max = Math.max(...PROJECTS.map(num));
  $("#projects").innerHTML = PROJECTS.map((p) => `
    <li class="panel${p.active ? " cur-p" : ""}">
      <div class="ct"><b class="count" data-to="${num(p)}" data-pre="~">${esc(p.commits)}</b><span>${esc(t("commits"))}</span>${p.active ? `<em>${esc(t("now"))}</em>` : ""}</div>
      <div class="meter" style="--v:${(num(p) / max).toFixed(3)}"><i></i></div>
      <h3>${esc(L(p.title))}</h3>
      <p>${esc(L(p.brief))}</p>${tags(p.skills)}
      <ul class="dots">${L(p.obj).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
      <div class="out">${esc(L(p.reward))}</div>
    </li>`).join("");
}

// ---------- stack by layer: a patch panel wired from the jobs and projects that used each tool ----------
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PLACES = [
  ...JOBS.map((j, i) => ({ id: "j" + i, kind: "job", src: j })),
  ...PROJECTS.map((p, i) => ({ id: "p" + i, kind: "proj", src: p })),
];
function usedAt(atom) {
  const exact = new RegExp(`^${reEsc(atom.toLowerCase())}(\\s+[\\d.]+)?$`);
  const inText = new RegExp(`(^|[^\\w])${reEsc(atom)}(?![\\w])`, "i");
  return new Set(PLACES.filter(({ src }) => src.skills.some((x) => exact.test(x.toLowerCase())) || [src.brief.en, ...src.obj.en].some((x) => inText.test(x))).map((p) => p.id));
}
const patch = createPatch({ root: $("#patch"), toolsEl: $("#spec"), placesEl: $("#places"), svg: $("#wires"), statusEl: $("#patch-status") });
function renderStack() {
  const groups = SPEC.map((g) => ({ name: L(g.g), atoms: g.rows.flatMap(([n]) => L(n).split(" · ")) }));
  const links = new Map(groups.flatMap((g) => g.atoms).map((a) => [a, usedAt(a)]));
  const place = (p) => p.kind === "job"
    ? { id: p.id, name: p.src.co, sub: L(p.src.role) }
    : { id: p.id, name: L(p.src.title), sub: `${p.src.commits} ${t("commits")}` };
  const all = PLACES.map(place);
  patch.render({
    t, groups, links, start: "NestJS",
    placeById: Object.fromEntries(all.map((p) => [p.id, p])),
    placeGroups: [
      { name: t("jobTag"), places: all.filter((p) => p.id[0] === "j") },
      { name: t("projTag"), places: all.filter((p) => p.id[0] === "p") },
    ],
  });
  $("#next-box").innerHTML = `<h3>${esc(t("nextTitle"))}</h3><p>${esc(t("nextDesc"))}</p>`;
}

// ---------- achievements ----------
function renderLedger() {
  const years = [];
  ACH.forEach((a) => { let y = years.find((x) => x.y === a.y); if (!y) years.push((y = { y: a.y, items: [] })); y.items.push(a); });
  $("#ledger").innerHTML = years.map((y) => `<div class="yr scan"><b>${esc(y.y)}</b><ul>${y.items.map((a) => `
    <li${a.gold ? ' class="gold"' : ""}><h3>${esc(L(a.title))}</h3><p>${esc(L(a.d))}</p>
    <span class="org">${a.m ? esc(a.m) + "/" + esc(a.y) + " · " : ""}${esc(L(a.org))}${a.link ? ` · <a href="${a.link}" target="_blank" rel="noopener">${esc(t("viewCert"))}</a>` : ""}</span></li>`).join("")}</ul></div>`).join("");
}

// ---------- GitHub live ----------
let gh = { user: null, events: null, done: false };
const minsAgo = (d) => Math.max(1, Math.round((Date.now() - new Date(d)) / 60000));
function renderGitHub() {
  const evs = (gh.events || []).filter((e) => ["PushEvent", "CreateEvent", "WatchEvent", "PullRequestEvent"].includes(e.type)).slice(0, 7);
  const ev = t("ev");
  const line = (e) => {
    const repo = e.repo.name.split("/")[1];
    return e.type === "PushEvent" ? ev.push(e.payload.size, repo) : e.type === "CreateEvent" ? ev.create(e.payload.ref_type, repo) : e.type === "WatchEvent" ? ev.star(repo) : ev.pr(repo);
  };
  if (gh.user) { countUp($("#gh-repos"), gh.user.public_repos); countUp($("#gh-foll"), gh.user.followers); }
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

// ---------- background field: a point terrain you fly through as the page scrolls ----------
if (hasWebGL()) import("./field.js").then(({ createField }) => createField($("#field"), $("#hero"))).catch(() => {});

// ---------- scroll-driven pieces ----------
const scroll = initScroll({ sections: ["hero", ...SECTIONS], ladder: PLAN_ATLAS.ladder, jobs: JOBS, setYear, film: () => film });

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
new ResizeObserver(() => { drawRails(); scroll.refresh(); }).observe($("#jobs"));

// ---------- boot + language switch ----------
function renderAll() {
  renderStatic(); renderAtlas(); renderOss(); renderJobs(); renderProjects(); renderStack(); renderLedger(); renderGitHub();
  drawRails(); scroll.refresh();
}
renderAll();
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  try { localStorage.setItem("lang", lang); } catch { /* ignore */ }
  renderAll(); trace.relabel(); scene?.relabel();
  if (!card.hidden) card.hidden = true;
}));
