// Entry point: renders the content from /data, wires language switching,
// and starts the effects. WebGL parts load lazily and fail soft.

import { LANGS, GH_USER, EMAIL, SOCIALS, FACTS, I18N, OSS, PLAN_ATLAS, BLOG } from "../data/site.js";
import { JOBS, PROJECTS, SPEC, ACH } from "../data/content.js";
import { LAYERS, NODES, REQUESTS } from "../data/system.js";
import { sliceHeading, watchVisible, reduced, esc, docTop } from "./fx.js";
import { createTrace } from "./trace.js";
import { initInspect } from "./inspect.js";
import { initSignal } from "./signal.js";
import { initScroll, countUp } from "./scroll.js";
import { mountPlayer } from "./player.js";
import { createPatch } from "./patch.js";
import { initTheme } from "./theme.js";
import { initGlide } from "./glide.js";
import { loadAnime } from "./anime.js";
import { playChapter } from "./chapter.js";
import { initAboutPages } from "./about.js";
import { initProfile } from "./profile.js";
import { initJobsSlider } from "./jobs-slider.js";
import { initDeal } from "./deal.js";
import { initPresent } from "./present.js";
import { initCursor } from "./cursor.js";
import { atlasStep, factsIn, atlasEnter } from "./atlas-fx.js";
import { mountTty } from "./tty.js";
import { initDuo } from "./duo.js";

document.documentElement.classList.add("js");

// ---------- language ----------
let lang = "vi";
let aboutPages = null, jobPages = null, jobsSlider = null, deal = null, booted = false;   // the two About pages (js/about.js), set up after the first render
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
// the blog lives inside the tools section (beside Wiklabs), so it has no entry of its own
const SECTIONS = ["oss", "about", "exp", "work", "skills", "awards", "contact"];
function renderStatic() {
  document.documentElement.lang = lang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("h2.sl").forEach(sliceHeading);
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  $("#menu-btn").setAttribute("aria-label", t("menu"));
  $("#to-top").setAttribute("aria-label", t("toTop")); $("#to-top").title = t("toTop");
  $("#present-btn").setAttribute("aria-label", t("presentStart")); $("#present-btn").title = `${t("presentStart")} · ${t("presentNote")}`;
  $("#presenter").setAttribute("aria-label", t("presentLabel"));
  [["pz-play", "presentPause"], ["pz-prev", "presentPrev"], ["pz-next", "presentNext"], ["pz-stop", "presentStop"]].forEach(([c, k]) => $(`#presenter .${c}`).setAttribute("aria-label", t(k)));
  $("#nav").innerHTML = SECTIONS.map((id) => `<a href="#${id}">${esc(t("nav")[id])}</a>`).join("");
  $("#hud").innerHTML = ["hero", ...SECTIONS].map((id) => `<a href="#${id}" data-id="${id}"><span>${esc(t("nav")[id])}</span><i></i></a>`).join("") + `<div class="pct" id="pct">0%</div><div class="spd" id="spd" title="${esc(t("speed"))}"><i></i></div>`;
  $("#pf-stats").innerHTML = t("pfStats").map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join("");
  $("#ab-chips").innerHTML = t("readout").map((x) => `<span>${esc(x)}</span>`).join("");
  $("#facts").innerHTML = FACTS.map((f) => `<dt data-in="row">${esc(L(f.k))}</dt><dd data-in="row"${f.next ? ' class="next"' : ""}>${esc(L(f.v))}</dd>`).join("");
  aboutPages?.refresh();
  $("#readout").innerHTML = t("readout").map((x) => `<span>${esc(x)}</span>`).join("");
  $("#mail").textContent = EMAIL; $("#mail").href = "mailto:" + EMAIL;
  $("#socials").innerHTML = SOCIALS.map((s) => `<a class="btn" href="${s.href}" target="_blank" rel="noopener">${icon(s.id)}${esc(s.label)}</a>`).join("");
}

// ---------- open source: Plan Atlas ----------
let film = PLAN_ATLAS.films[0];
function renderAtlas() {
  const A = PLAN_ATLAS;
  // top: the pinned story, timeline on the left and the films on the right
  $("#atlas").innerHTML = `
    <div class="atlas-tl">
      <div class="atlas-top"><span class="pill">${esc(L(A.status))}</span><span class="st">${esc(A.stack)}</span></div>
      <h3 class="mid-name">${esc(A.name)}</h3>
      <div class="req-chip">FR-002 <i id="ladder-state"></i><em id="ladder-n" aria-hidden="true"></em></div>
      <ol class="ladder" id="ladder">${A.ladder.map((s) => `<li><code>${s.s}</code><span>${esc(L(s.d))}</span></li>`).join("")}</ol>
      <p class="ladder-note">${esc(L(A.ladderNote))}</p>
    </div>
    <div class="atlas-media">
      <div class="player" id="player"></div>
      <div class="films" role="tablist" aria-label="${esc(t("films"))}">${A.films.map((f) => `
        <button type="button" role="tab" data-id="${f.id}" aria-selected="${f === film}"><b>${esc(L(f.title))}</b><span class="len">${f.len}</span><small>${esc(t(f.muted ? "soundOff" : "soundOn"))}</small></button>`).join("")}</div>
      <p class="film-lead" id="film-lead"></p>
    </div>
    <div class="atlas-about" id="atlas-about"></div>
    <div class="atlas-hint" aria-hidden="true">
      <svg class="mouse" viewBox="0 0 16 24"><rect x="1" y="1" width="14" height="22" rx="7"/><circle class="wheel" cx="8" cy="7" r="1.7"/></svg>
      <span class="lbl">${esc(t("scrollHint"))}</span>
      <span class="seg">${A.ladder.map(() => "<i></i>").join("")}</span>
      <b class="n"></b>
    </div>`;
  // bottom of the same pinned block: about Plan Atlas, across both columns
  $("#atlas-about").innerHTML = `
    <div class="pa-facts">
      <div class="pa-cmd"><span aria-hidden="true">$ plan-atlas --about</span><i aria-hidden="true"></i>
        <span class="pa-links">
          <a class="btn solid" href="${A.site}" target="_blank" rel="noopener"><span>${esc(t("visit"))}</span>${icon("arrow")}</a>
          <a class="btn" href="${A.repo}" target="_blank" rel="noopener">${icon("gh")}<span>${esc(t("source"))}</span></a>
        </span></div>
      <div class="pa-body">
        <div class="pa-left">
          <p class="pa-tag">${esc(L(A.tagline))}</p>
          <div class="pa-rules">${A.principles.map((p, i) => `<div class="pa-rule"><em>rule ${String(i + 1).padStart(2, "0")}</em><div><b>${esc(L(p.t))}</b><span>${esc(L(p.d))}</span></div></div>`).join("")}</div>
        </div>
        <div class="pa-rows">${A.facts.map((f) => `<div class="pa-row"><em>${esc(f.k || "")}</em><b${/^\d+$/.test(f.n) ? ` class="count" data-to="${f.n}"` : ""}>${esc(f.n)}</b><span>${esc(L(f.l))}</span></div>`).join("")}</div>
      </div>
    </div>`;
  factsIn($("#atlas-about .pa-facts"));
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
  // a card: meta line, title, copy, a terminal window, actions; the blog card also lists the newest posts
  const card = (o) => `
    <article class="card ${o.kind || ""}">
      ${o.stamp ? `<span class="card-stamp" aria-hidden="true">${o.stamp}</span>` : ""}
      <span class="st">${esc(o.meta)}</span>
      <h3>${esc(o.name)}${o.status ? ` <span class="pill">${esc(o.status)}</span>` : ""}</h3>
      <p>${esc(o.desc)}</p>
      <div class="tty-slot" data-title="${esc(o.title)}" data-lines="${esc(JSON.stringify(o.cmd))}"></div>
      ${o.links ? `<div class="actions">${o.links}</div>` : ""}
      ${o.extra || ""}
    </article>`;
  $("#oss-list").innerHTML = OSS.map((o, i) => card({
    kind: "card-lab", stamp: `LAB/${String(i + 1).padStart(2, "0")}`,
    meta: `${o.tag ? L(o.tag) : t("alsoTool")} · ${o.stack}`, name: o.name, status: o.status && L(o.status), desc: L(o.desc), cmd: o.cmd,
    title: `~/${o.name.toLowerCase()}`,
    links: [
      o.site && `<a class="btn" href="${o.site}" target="_blank" rel="noopener"><span>${esc(t("visit"))}</span>${icon("arrow")}</a>`,
      o.repo && `<a class="btn" href="${o.repo}" target="_blank" rel="noopener">${icon("gh")}<span>${esc(t("source"))}</span></a>`,
    ].filter(Boolean).join(""),
  })).join("");
  $("#blog").innerHTML = card({
    kind: "card-blog", stamp: "&para; RSS",
    meta: `${t("blogLabel")} · ${BLOG.host}`, name: BLOG.name, desc: L(BLOG.desc), cmd: BLOG.cmd, title: `~/${BLOG.host}`,
    links: `<a class="btn solid" href="${BLOG.site}" target="_blank" rel="noopener">${icon("blog")}<span>${esc(t("readBlog"))}</span>${icon("arrow")}</a>`,
    extra: `<div class="posts" id="blog-posts" hidden></div>`,
  });
  renderPosts();
  document.querySelectorAll(".tty-slot").forEach((el) => mountTty(el, JSON.parse(el.dataset.lines), el.dataset.title));
}

// ---------- experience ----------
// Experience as a horizontal slider, oldest job first: a sticky stage with a timeline across the
// top (one node per job, an orange fill for progress) and a track of slides; markers set one screen
// apart down the section are the glide stops (#job-0 … #job-N), js/jobs-slider.js slides the track.
const JOBS_ASC = [...JOBS].reverse();
const jobYear = (j) => (L(j.when).match(/\d{4}/) || ["2021"])[0];
function renderJobs() {
  const n = JOBS_ASC.length, pad = (k) => String(k).padStart(2, "0");
  $("#jobs").style.setProperty("--n", n);
  $("#jobs").innerHTML = `
    ${JOBS_ASC.map((_, i) => `<i class="job-stop" id="job-${i}" style="--i:${i}" aria-hidden="true"></i>`).join("")}
    <div class="jobs-stage">
      <nav class="jp-line" aria-label="${esc(t("careerTitle"))}">
        <i class="jp-line-fill"></i><i class="jp-line-head"></i>
        ${JOBS_ASC.map((j, k) => `<a href="#job-${k}" data-k="${k}"><i></i><span>${esc(jobYear(j))}</span><b>${esc(j.co)}</b></a>`).join("")}
      </nav>
      <div class="jobs-track">${JOBS_ASC.map((j, i) => `
        <article class="job-page" id="job-card-${i}" aria-roledescription="slide" aria-label="${pad(i + 1)} / ${pad(n)}">
          <div class="sec jp">
            <div class="jp-main">
              <span class="jp-year" aria-hidden="true" data-in="rise">${[...jobYear(j)].map((d) => `<span class="dg" style="--t:${20 + +d}"><i>${"0123456789".repeat(3).split("").map((c) => `<b>${c}</b>`).join("")}</i></span>`).join("")}</span>
              <p class="ab-kicker" data-in="rise"><b>${pad(i + 1)} / ${pad(n)}</b><i></i><span>${esc(L(j.when))}</span></p>
              <h3 class="jp-co" data-in="rise">${esc(j.co)}${j.now ? `<em>${esc(t("now"))}</em>` : ""}</h3>
              <p class="jp-role" data-in="rise">${esc(L(j.role))} <span>· ${esc(L(j.project))}</span></p>
              <div class="jp-cols">
                <div data-in="rise"><p class="jp-brief">${esc(L(j.brief))}</p>${tags(j.skills)}</div>
                <ul class="jp-diff">${L(j.obj).map((o) => `<li data-in="row">${esc(o)}</li>`).join("")}</ul>
              </div>
            </div>
          </div>
        </article>`).join("")}
      </div>
    </div>`;
  jobsSlider?.refresh();
  // the slides are new elements after every render (language switch): build their entrances again
  if (booted) jobPages = initAboutPages([...document.querySelectorAll(".job-page")], loadAnime, reduced);
}

// ---------- projects: dealt like cards, one per wheel step (js/deal.js) ----------
// Every card carries the whole project: index, commits and meter, title, brief, the work as a
// diff, every tag and the outcome. The back is the logo on a hairline weave.
function renderProjects() {
  const num = (p) => parseInt(p.commits.replace(/\D/g, ""), 10);
  const max = Math.max(...PROJECTS.map(num)), n = PROJECTS.length, pad = (k) => String(k).padStart(2, "0");
  $("#deal").querySelectorAll(".deal-stop").forEach((m) => m.remove());
  $("#deal").insertAdjacentHTML("afterbegin", PROJECTS.map((_, i) => `<i class="deal-stop" id="card-${i}" aria-hidden="true"></i>`).join(""));
  $("#deal-ticks").innerHTML = PROJECTS.map((p, i) => `<a href="#card-${i}" aria-label="${esc(L(p.title))}"><i></i></a>`).join("");
  $("#projects").innerHTML = PROJECTS.map((p, i) => `
    <li class="pcard${p.active ? " live" : ""}" aria-roledescription="card">
      <div class="pc-face pc-back" aria-hidden="true"><svg><use href="#logo-mark"/></svg><i>${pad(i + 1)} / ${pad(n)}</i></div>
      <article class="pc-face pc-front">
        <p class="pc-top"><span class="pc-no">${pad(i + 1)} / ${pad(n)}</span>${p.active ? `<em>${esc(t("now"))}</em>` : ""}<span class="pc-ct"><b>${esc(p.commits)}</b> ${esc(t("commits"))}</span></p>
        <span class="pc-meter" style="--v:${(num(p) / max).toFixed(3)}"><i></i></span>
        <h3 class="pc-title">${esc(L(p.title))}</h3>
        <p class="pc-brief">${esc(L(p.brief))}</p>
        <ul class="jp-diff pc-diff">${L(p.obj).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
        ${tags(p.skills)}
        <p class="pc-out"><span>${esc(t("dealOutcome"))}</span>${esc(L(p.reward))}</p>
      </article>
    </li>`).join("");
  deal?.refresh();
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
  const list = $("#events");
  if (!list || !gh.done) return;
  if (gh.events) {
    list.innerHTML = evs.length ? evs.map((e) => `<li><span>${esc(line(e))}</span><span>${esc(t("ago")(minsAgo(e.created_at)))}</span></li>`).join("") : `<li><span>${esc(t("logEmpty"))}</span></li>`;
  } else {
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
// the hero's render loops run while the hero is on screen, and not under the splash once they have warmed up
const splashUp = !!document.querySelector(".splash-screen");
let heroOn = false, heroHold = false;
const heroVis = () => { const v = heroOn && !heroHold; trace.setVisible(v); scene?.setVisible(v); };
const sceneReady = startScene().catch(() => { $("#trace-fallback").hidden = false; }).finally(() => {
  trace.start();
  watchVisible($("#hero"), (v) => { heroOn = v; heroVis(); }, "0px");
});

// ---------- hero clock: local time in Hanoi, ticking while the hero is on screen ----------
let clockOn = true;
function tick() {
  if (!clockOn || document.hidden) return;
  $("#clock").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(new Date());
}
tick(); setInterval(tick, 1000);
watchVisible($("#hero"), (v) => { clockOn = v; tick(); }, "0px");

// ---------- background field: a point terrain you fly through as the page scrolls ----------
const fieldReady = hasWebGL() ? import("./field.js").then(({ createField }) => createField($("#field"), $("#hero"))).catch(() => {}) : null;
// the splash (index.html) lifts once these are up, so their shader compiles and first frames happen behind it;
// two animation frames more so the first renders have been drawn
window.__heroReady = Promise.all([sceneReady, fieldReady]).then(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))).then(() => {
  // warmed up (shaders compiled, first frames drawn): hold still while the splash intro plays, resume once it is gone
  if (!splashUp || window.__splashGone) return;
  heroHold = true; heroVis();
  document.addEventListener("splash:gone", () => { heroHold = false; heroVis(); }, { once: true });
});

// ---------- scroll-driven pieces ----------
const scroll = initScroll({ sections: ["hero", ...SECTIONS], ladder: PLAN_ATLAS.ladder, film: () => film,
  onStep: (i, prev) => atlasStep(i, prev, PLAN_ATLAS.ladder) });

// ---------- nav, copy, inspect, signal ----------
// the top bar and the side index mark the current section together (js/scroll.js writeHud)

$("#copy").addEventListener("click", async () => {
  const lbl = $("#copy span");
  try { await navigator.clipboard.writeText(EMAIL); lbl.textContent = t("copied"); } catch { lbl.textContent = t("copyFail"); }
  setTimeout(() => (lbl.textContent = t("copy")), 1800);
});

// from the top, the first scroll glides straight to the first section; in-page links glide too
// The three chapter cards, shared by the glide (wheel, links, the portal) and the presentation.
// Each takes the loaded anime.js and onCover (move the page under the card once it covers the screen).
const CHAPTERS = {
  tools: (A, onCover) => {
    const enter = atlasEnter();
    let shown = false;
    const show = (M) => { if (!shown) { shown = true; enter.play(M); } };
    return playChapter(A, { no: t("chapterNo"), tag: t("chapterTag"), title: t("ossTitle"), body: t("ossDesc"), cmd: "$ cd ~/tools" }, {
      onCover: () => { enter.hide(); onCover(); },
      onReveal: () => show(A),
    }).finally(() => show(null));   // never leave the section hidden if the card is cut short
  },
  about: (A, onCover) => {
    const p1 = $("#about-p1");
    aboutPages?.hold(p1);
    return playChapter(A, { no: t("chapter2No"), tag: t("chapter2Tag"), title: t("aboutTitle"),
      body: [t("role"), ...t("readout")].join(" · "), cmd: "$ cat ~/about.md" }, {
      onCover, onReveal: () => aboutPages?.release(p1),
    }).finally(() => aboutPages?.release(p1));
  },
  career: (A, onCover) => {
    const p0 = $("#job-card-0");
    jobPages?.hold(p0);
    return playChapter(A, { no: t("chapter3No"), tag: t("chapter3Tag"), title: t("careerTitle"),
      body: t("careerDesc"), cmd: "$ git log --career" }, { onCover, onReveal: () => { jobPages?.release(p0); jobsSlider?.replay(); } })
      .finally(() => jobPages?.release(p0));
  },
};
initGlide({ hero: $("#hero"), first: document.getElementById(SECTIONS[0]), story: $("#atlas-scrolly"), names: { story: PLAN_ATLAS.name },
  chapter: CHAPTERS.tools,
  // About: chapter card 02, then its two one-screen pages, one wheel step each
  stops: () => [
    { el: $("#about"), back: () => t("glideMore"), chapter: CHAPTERS.about },
    { el: $("#about-p2") },
    // Experience: chapter card 03 on the way down from the About profile, then one page per job
    { el: $("#exp"), chapter: CHAPTERS.career },
    ...[...document.querySelectorAll(".job-stop")].slice(1).map((el) => ({ el })),
    // what shipped at Baezeni: one wheel step after the last career slide, then one card per step,
    // and one more step past the last card goes straight to the next section
    ...[...document.querySelectorAll(".deal-stop")].map((el) => ({ el })),
    { el: $("#skills") },
  ],
  label: (id) => t("nav")[id === "top" ? "hero" : id] || (id === "oss-more" ? t("glideMore") : id === "about-p2" ? t("aboutP2") : /^job-\d+$/.test(id) ? JOBS_ASC[+id.slice(4)]?.co : /^card-\d+$/.test(id) ? L(PROJECTS[+id.slice(5)]?.title || "") : id) });
initDuo($("#duo"));
initCursor();   // instrument cursor on fine pointers; waits for anime.js, native cursor until then
const theme = initTheme({ button: $("#theme-btn"), labels: () => t("theme") });
initInspect({ button: $("#inspect-btn"), layer: $("#inspect-layer"), toast, message: () => t("inspectOn") });
initSignal($("#signal"));
new ResizeObserver(() => scroll.refresh()).observe($("#jobs"));

// ---------- boot + language switch ----------
function renderAll() {
  renderStatic(); theme?.sync(); renderAtlas(); renderOss(); renderJobs(); renderProjects(); renderStack(); renderLedger(); renderGitHub();
  scroll.refresh();
}
renderAll();
aboutPages = initAboutPages([$("#about-p1"), $("#about-p2")], loadAnime, reduced);
jobPages = initAboutPages([...document.querySelectorAll(".job-page")], loadAnime, reduced);
jobsSlider = initJobsSlider($("#jobs"));
deal = initDeal($("#deal"));
booted = true;

// ---------- presentation mode: the page narrated top to bottom (js/present.js) ----------
// Each segment: a narration clip (assets/voice/present/<id>.mp3) and the span of the page it covers,
// [first y, last y]; `steps` holds on each step of a span (the Plan Atlas steps, the About pages);
// `chapter` plays that chapter's card first, as scrolling into it would.
{
  const BAR = 56, screen = () => innerHeight - BAR, yAt = (sel) => { const el = $(sel); return el ? Math.max(0, docTop(el) - BAR) : 0; };
  const one = (sel) => () => { const y = yAt(sel); return [y, y]; };
  const SEGS = [
    { id: "hero", name: () => t("nav").hero, at: () => [0, 0] },
    { id: "tools", name: () => PLAN_ATLAS.name, steps: PLAN_ATLAS.ladder.length, chapter: CHAPTERS.tools,
      at: () => { const s = $("#atlas-scrolly"), y = yAt("#oss"); return [y, Math.max(y, yAt("#atlas-scrolly") + s.offsetHeight - screen())]; } },
    { id: "more", name: () => t("glideMore"), at: one("#oss-more") },
    { id: "about", name: () => t("nav").about, steps: 2, chapter: CHAPTERS.about, at: () => [yAt("#about"), yAt("#about-p2")] },
    { id: "career", name: () => t("careerTitle"), chapter: CHAPTERS.career, at: one("#job-0") },
    ...JOBS_ASC.map((j, k) => ({ id: `job${k}`, name: () => `${j.co} · ${jobYear(j)}`, at: one(`#job-${k}`) })),
    { id: "work", name: () => t("nav").work, at: one("#card-0") },
    ...PROJECTS.map((p, k) => ({ id: `card${k}`, name: () => L(p.title), at: one(`#card-${k}`) })),
    { id: "skills", name: () => t("nav").skills, at: one("#skills") },
    { id: "awards", name: () => t("nav").awards, at: one("#awards") },
    { id: "contact", name: () => t("nav").contact, at: one("#contact") },
  ];
  initPresent({ button: $("#present-btn"), ui: $("#presenter"), segments: () => SEGS, manifestUrl: "assets/voice/present/manifest.json", label: (s) => s.name(), t });
}

// back to top: visible once the hero is behind, its foot bar shows how far down the page is
{
  const btn = $("#to-top");
  let raf = 0;
  const upd = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    btn.classList.toggle("show", scrollY > innerHeight * 0.8);
    btn.style.setProperty("--sp", max > 0 ? (scrollY / max).toFixed(3) : "0");
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
}
initProfile($("#pf"));

// compact screens: the section links live in a sheet under the top bar, opened by the menu button
{
  const btn = $("#menu-btn"), bar = $(".topbar");
  const set = (open) => { bar.classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  $("#nav").addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("menu-open")) { set(false); btn.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (bar.classList.contains("menu-open") && !bar.contains(e.target)) set(false); });
  addEventListener("scroll", () => { if (bar.classList.contains("menu-open") && !bar.matches(":focus-within")) set(false); }, { passive: true });
}
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  try { localStorage.setItem("lang", lang); } catch { /* ignore */ }
  renderAll(); trace.relabel(); scene?.relabel();
  if (!card.hidden) card.hidden = true;
}));
