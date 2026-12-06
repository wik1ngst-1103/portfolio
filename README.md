# Portfolio · Lê Thanh Sơn (WiK1ngST)

Static, no build step, deployed on Vercel. Open `index.html` through any static server (the `/api/github` proxy is used when deployed on Vercel, the public GitHub API otherwise).

The Blog band lists the 3 newest posts from the tech blog through `/api/blog?lang=vi|en`, which reads `https://tech-blog.io/{vi,en}/rss.xml` server-side (no CORS) and caches for 10 minutes. On a plain static server there is no proxy, so the list stays hidden and only the blog card shows.

## Layout

| Path | What it holds |
|---|---|
| `data/site.js` | All UI copy (VI/EN), facts, socials, other OSS tools, the Plan Atlas block (videos are loaded from the project's GitHub Pages site) |
| `data/content.js` | Jobs, projects, skills, achievements (carried over unchanged from the current site) |
| `data/system.js` | Layers, nodes and requests of the hero system diagram |
| `api/github.js`, `api/blog.js` | Vercel functions: cached GitHub profile/events, newest blog posts from RSS |
| `js/main.js` | Rendering, language switch, wiring |
| `js/trace.js` | Request playback clock, picker and span waterfall (works without WebGL) |
| `js/trace-scene.js` | three.js view of the stack that follows the trace player |
| `js/scroll.js` | Scroll-driven pieces: progress rail, Plan Atlas story, horizontal projects, rolling year |
| `js/player.js` | Video player with custom controls (play, timecode, scrub, mute, fullscreen) |
| `js/field.js` | Background point field: scroll flies through it, speed raises waves and accent |
| `js/patch.js` | Stack patch panel: wires between tools and the jobs/projects that used them |
| `js/inspect.js` | DevTools-style Inspect mode |
| `js/signal.js` | Signal lines behind the contact block |
| `js/theme.js` | Light/dark switch: saved choice, clockwise sweep transition (WAAPI mask + anime.js overlay) |
| `js/glide.js` | Animated in-page travel: from the top the first scroll glides to Open source; in-page links glide too (anime.js) |
| `js/atlas-fx.js` | Plan Atlas step changes: state scramble, row slide, node ping, scroll meter (anime.js) |
| `js/duo.js` | The diagonal Wiklabs + blog pair after Plan Atlas: layout, signal wire, entrance (anime.js) |
| `js/tty.js` | Terminal windows on the cards: prompt, syntax colour, typed command and printed output (anime.js) |
| `js/cursor.js` | Instrument cursor: dot, trailing reticle that locks onto links and buttons, coordinate readout (anime.js, fine pointers only) |
| `js/anime.js` | Lazy loader for anime.js, shared by the glide and the theme switch |
| `js/fx.js` | Shared helpers: reveal on scroll, slice headings, theme, visibility |
| `styles.css` | All styles; dark graphite by default, light when the system asks for it |

## Extending the hero diagram

Add a layer to `LAYERS`, its nodes to `NODES` (x in [-14, 14], z in [-8, 8]) and a request to `REQUESTS` whose `hops` pass through them. The diagram, labels, node cards and waterfall pick them up automatically. An example for low-voltage and security nodes is in the comment at the top of `data/system.js`.

## Notes

- three.js 0.170.0 and anime.js 5.0.0 load from jsdelivr via the import map in `index.html`; anime.js is imported lazily when the page is idle (theme switch and glide choreography).
- Every animation stops under `prefers-reduced-motion`, and the 3D parts are skipped when WebGL is unavailable.
