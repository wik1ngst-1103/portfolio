# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences read the same page:

- **Recruiters / HR** skimming in under a minute: who is this, what level, what stack, how to reach him.
- **Engineers / tech leads** evaluating depth: systems shipped, how a request moves through them, open-source work, GitHub activity.

The first viewport answers the first group (name, role, one-paragraph pitch, contact). Everything below lets the second group dig in without leaving the page.

## Product Purpose

Personal portfolio of Lê Thanh Sơn (handle WiK1ngST, GitHub `thanhson0514`), a full-stack developer in Hanoi. It exists to get him hired or contacted and to promote his open-source work, by showing concrete, verifiable work rather than claims.

## Positioning

- **Full-stack developer first** (confirmed by the owner): React on the front, NestJS behind it, MongoDB and Redis underneath, shipped with Docker and Kubernetes.
- **Expanding into low-voltage (ELV) systems and information security** (stated by the owner, December 2026). The page says "expanding into" and shows no scores or projects for these areas until real ones exist.
- The 3D/BIM viewer, GIS map, file pipelines and LangGraph + MCP assistant are features he shipped inside that full-stack role on a construction CDE platform at Baezeni. They are proof of range, never the headline identity.
- **Plan Atlas** is the open-source project in active development and is promoted near the top of the page. It is not sold: copy describes what it does and never uses sales language ("try now", "free", "get started").

## Operating Context

- Static site, no build step: `index.html`, `styles.css`, ES modules in `js/`, content in `data/`. Deployed on Vercel with one serverless function, `api/github.js`.
- three.js 0.170.0 from jsdelivr (import map). The WebGL parts load lazily and the page works without them.
- Bilingual VI/EN switch (`?lang=` and localStorage), Vietnamese default. All copy lives in `data/site.js` and `data/content.js`.
- Live GitHub data (repo count, followers, last push, recent events) through `/api/github`, falling back to the public API; needs loading and error states.
- Plan Atlas videos are served from the project's GitHub Pages site so this repo stays small.

## Page Structure

1. Hero: name, role, pitch, and the request trace (3D system diagram + span waterfall).
2. Open source: Plan Atlas as one pinned block (timeline, films, about), its two principles inside the about, then one screen with the Wiklabs and tech-blog cards on a diagonal (the blog no longer has its own band).
3. About: statement, key facts (including the "expanding into" line), GitHub numbers.
4. Experience: commit graph of jobs with a rolling year.
5. Projects at Baezeni: horizontal track of eight workstreams with commit counts.
6. Stack by layer: patch panel wiring each tool to the jobs and projects that used it.
7. Achievements: ledger by year.
8. Contact: signal-orange band with email, socials and the GitHub activity log.

## Capabilities and Constraints

- Keep: VI/EN switch, GitHub live data, every fact in `data/content.js`.
- No self-assessed skill scores anywhere (decided December 2026). The stack shows where each tool was used, counted from the jobs and projects data.
- Request timings in the hero waterfall are illustrative and labelled so.
- Every animation has a reduced-motion state; the 3D parts are skipped when WebGL is unavailable.
- Removed: the Valorant block and `/api/valorant`, the game metaphor, the photocopy-wall design.
- The portrait photo is back, as a compact profile card under the About text (`assets/portrait.webp`, 600×600 WebP). The card is the one deliberate exception to the 2px-corner rule: softer 20px/14px radii, at the owner's request.

## Brand Commitments

- Name: Lê Thanh Sơn; handle WiK1ngST; GitHub thanhson0514.
- Logo (9 December 2026, replaces the orange crown-and-fluke mark): the owner's **violet WiK1ngST mark**, a black/bone W stroke crossed by two violet bars, a pink slash and a gold crown on the stroke's end. Inline SVG symbol `#logo-mark` in `index.html` (viewBox `150 85 520 540`); colours come from `--logo-v`, `--logo-p`, `--logo-c` (lighter on dark, deeper on light) and the W follows `--logo-ink`. Source files in `assets/logo/`: `mark.svg` (light grounds), `mark-on-dark.svg`, `favicon.svg` / `favicon-dark.svg`, PNG icons and `apple-touch-icon.png`; `site.webmanifest` lists the PNGs. Wordmark: WiK1ngST with Wi and ST heavy, K1ng lighter; hidden on phones. First visit of a tab session (not a reload, not under reduced motion) opens on a ~4s splash: the mark draws itself, the name and "Full Stack Developer" hop in, then the hero enters.

## Evidence on Hand

All factual content lives in `data/` and must be preserved, not invented:

- `JOBS`: Baezeni (05/2023 → now, BIM-hub · CDE/ADSCivil; ~2.4K commits, top contributor, 90 NestJS modules), VSEC, IKAME, Appota, freelance since 2021.
- `PROJECTS`: eight CDE workstreams with commit counts (keyword estimates that overlap; the page says so).
- Open source: Plan Atlas (Rust · Svelte · SQLite · MCP, MIT, in development; copy follows its README) and Wiklabs, the hub site that gathers the tools (Plan Atlas, ccmon, a third in progress; static HTML/CSS/JS with three.js and anime.js). Its repo is private and the site is not deployed yet, so the card has no links until they are public; cc-monitor (ccmon) no longer has its own card and is mentioned inside the Wiklabs copy.
- `ACH`: awards, certificates (HackerRank links), research and activities.
- `SPEC`: the tools used daily, grouped by layer (scores in the data are no longer displayed).

No testimonials, client logos or metrics beyond these exist; do not fabricate.

## Product Principles

1. Proof over adjectives: every claim sits next to the system, commit count, wire or link that backs it.
2. Recruiter answer first, engineer depth below.
3. The page behaves like the work: requests travel through layers, tools patch into projects, the career is a commit graph.
4. Motion follows the reader: effects are tied to scroll position and speed, run both ways, and stop when the reader stops.
5. Both languages are first-class; layouts must survive Vietnamese diacritics and longer strings.
