# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences read the same page (confirmed 2026-12-02):

- **Recruiters / HR** skimming in under a minute: who is this, what level, what stack, how to reach him.
- **Engineers / tech leads** evaluating depth: real systems shipped, architecture decisions, open-source work, GitHub activity.

The page must give the first group the answer in the first viewport and let the second group dig down without leaving.

## Product Purpose

Personal portfolio of Lê Thanh Sơn (handle WiK1ngST, GitHub `thanhson0514`), a Full Stack software engineer in Vietnam. It exists to get him hired or contacted, by showing concrete, verifiable work rather than claims.

## Positioning

A **full-stack developer** first (confirmed by the owner 2026-12-02: "tôi là fullstack developer", not a 3D specialist). Builds web apps end to end: React on the front, NestJS behind it, MongoDB and Redis underneath, shipped with Docker and Kubernetes. The 3D/BIM viewer, GIS map, file pipelines and LangGraph + MCP assistant are projects he shipped inside that full-stack role on a construction CDE platform, shown as proof of range, never as the headline identity. Also ships open-source Claude Code tooling (cc-monitor, plan-atlas).

## Operating Context

- Single static `index.html` (vanilla HTML/CSS/JS, no build), deployed on Vercel with one serverless function in `api/`.
- Bilingual VI/EN switch (`?lang=` and localStorage), Vietnamese default.
- Live data pulled client-side from the GitHub API (profile stats, repo spotlight, recent activity log), subject to GitHub rate limits; needs loading and error states.

## Capabilities and Constraints

- Keep: VI/EN switch, GitHub live data (stats, spotlight repos, activity log).
- Remove (decided 2026-12-02): the Valorant hobby block and the `/api/valorant` dependency from the page.
- Remove (decided 2026-12-02): the game metaphor (Hunter License, E→EX ranks, quests, skill tree as RPG, arsenal rarity, oracle quotes). Content is reframed in plain professional language: About, Experience, Projects, Skills/Stack, Open source, Achievements, Activity.
- Skill scores are self-assessed; any numeric display must say so.

## Brand Commitments

- Name: Lê Thanh Sơn; handle WiK1ngST; GitHub thanhson0514.
- Existing assets: avatar images `assets/whale.png`, `assets/whale1.png`; `assets/vietnam-flag.png`.

## Evidence on Hand

All factual content currently lives in `index.html` data arrays and must be preserved, not invented:

- `JOBS`: Baezeni (05/2023–now, BIM-hub · CDE/ADSCivil). CDE repo git log (read 2026-12-02): 2,416 commits by the owner from 2024-02-26 to 2026-12-01, the most of ~20 committers; BE has 90 NestJS modules, VSEC, IKAME, Appota, freelance since 2021.
- `QUESTS`: six CDE workstreams (3D BIM viewer, 3D GIS map, CDE AI assistant, LFS storage, 3D conversion pipeline, project workflows) with commit counts.
- Open source: cc-monitor (Rust · Tauri, MIT), plan-atlas (Rust · Svelte, MIT), each with its own site.
- `ACH`: awards, certificates (HackerRank links), research and activities.
- `TREE`, `ITEMS`, `SKILLS`: stack inventory and self-assessed scores.
- CV PDF in `assets/` (untracked; do not publish without the owner's say).

No testimonials, client logos, or metrics beyond these exist; do not fabricate.

## Product Principles

1. Proof over adjectives: every claim sits next to the system, commit count, or link that backs it.
2. Recruiter answer first, engineer depth below.
3. Restraint signals seniority: polish and precision, not spectacle.
4. Both languages are first-class; layouts must survive Vietnamese diacritics and longer strings.
