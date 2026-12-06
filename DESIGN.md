---
name: Lê Thanh Sơn · Full Stack Developer
description: A working engineer's console. Requests travel through layers, tools patch into projects, and the page moves with the reader's scroll.
colors:
  bg: "#121110"
  bg2: "#181715"
  panel: "#1d1c19"
  deep: "#0b0a09"
  deep2: "#151412"
  alt: "#181715"
  ink: "#ece7dc"
  ink2: "#aaa498"
  ink3: "#807a70"
  line: "rgba(236, 231, 220, 0.12)"
  line2: "rgba(236, 231, 220, 0.22)"
  acc: "#ff5b1f"
  acc-ink: "#170700"
  acc-soft: "rgba(255, 91, 31, 0.14)"
  light-bg: "#ebe8e1"
  light-bg2: "#e2ded5"
  light-panel: "#f4f2ed"
  light-ink: "#171614"
  light-ink2: "#4c4943"
  light-ink3: "#6c6860"
  light-acc: "#e04a0b"
typography:
  name:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(28px, 11.2cqi, 104px)"
    fontWeight: 800
    fontStretch: "125%"
    lineHeight: 0.9
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(32px, 4.2vw, 54px)"
    fontWeight: 750
    fontStretch: "112%"
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(22px, 2.2vw, 28px)"
    fontWeight: 700
    fontStretch: "112%"
    lineHeight: 1.12
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  data:
    fontFamily: "Geist Mono, ui-monospace, Menlo, monospace"
    fontSize: "11.5px–13px"
    fontWeight: 400
    fontFeature: "tnum"
  figure:
    fontFamily: "Geist Mono, ui-monospace, Menlo, monospace"
    fontSize: "clamp(40px, 4vw, 56px)"
    fontWeight: 500
    letterSpacing: "-0.03em"
  note:
    fontFamily: "Patrick Hand, Segoe Print, cursive"
    fontSize: "18px–25px"
    fontWeight: 400
    lineHeight: 1.1
rounded:
  all: "2px"
spacing:
  gutter: "max(4vw, 16px)"
  content: "1320px"
  section-y: "clamp(64px, 9vw, 120px)"
  head: "44px"
  topbar: "56px"
motion:
  ease: "cubic-bezier(0.16, 1, 0.3, 1)"
---

# Design System: Lê Thanh Sơn · Full Stack Developer

## Overview

**Creative North Star: "The Tracing Console"**

The page behaves like the tools a full-stack engineer uses every day. The hero is a request trace: a three.js stack of layers with packets moving through it, synced to a span waterfall. The career is a commit graph. The stack is a patch panel wired to the projects that used each tool. Plan Atlas, the open-source project, is told as a scroll story with its own films.

The ground is warm graphite with bone text, and a single signal orange marks whatever is live, active or "you are here". Motion is tied to the reader: effects follow scroll position and scroll speed, run in both directions, and come to rest when the reader stops.

**Key characteristics:**
- Graphite, bone and one signal orange. Each section gets its own ground (deep, base, alt, inverse, orange) so the page never reads as one colour.
- Archivo with wide cuts for names and titles, normal width for reading; Geist Mono only for numbers, timecodes, labels and code.
- 2px corners everywhere; circles only for ports, packets and live dots.
- A three.js point field behind the sections that the reader flies through while scrolling.

## Colors

### Accent
- **Signal orange** (`acc`, `#ff5b1f`; `#e04a0b` in the light theme): live state, the primary action, the selected item, wires, packets, scanlines, the current section in the progress rail, the whale-fluke crown and wish drop of the logo. Never a passive background, except the contact band.
- **Accent ink** (`acc-ink`): text set on orange.

### Neutrals
- **Graphite** (`bg`), **raised** (`bg2`), **panel** (`panel`): page ground, cards, popovers.
- **Deep** (`deep`, `deep2`): the open-source and projects bands.
- **Alt** (`alt`): the experience band.
- **Bone ink** (`ink`), **ink2**, **ink3**: primary, secondary and muted text. `ink3` is the lowest contrast allowed for text.
- **Lines** (`line`, `line2`): rules and borders at 12% and 22% of ink.

### Section grounds
| Section | Ground |
|---|---|
| Hero | `bg`, opaque, with a 44px hairline grid (`--grid`); the stage adds a dot grid and a soft orange light pool (`--glow`) behind the diagram. Follows the theme |
| Open source, Projects | `deep`, 66% so the field glimmers through |
| About, Achievements | `bg`, 76% |
| Experience | `alt`, 80% |
| Stack | inverse band: bone in the dark theme, graphite in the light theme |
| Contact | solid signal orange with dark ink |

### Themes
Dark is the default. When the system or the viewer asks for light, every token flips to the `light-*` values; the inverse band flips the other way. The hero flips with the page; the 3D scene reads its colours from the stage (`cssVar(name, stage)`) and repaints on theme change. Both themes must read well.

### Named Rules
**The One Signal Rule.** Orange is the only hue. It means live, selected, primary or "here". Do not add a second accent.
**The Ground Change Rule.** Neighbouring sections never share the same ground.

## Typography

**Display and body:** Archivo (variable width and weight, Vietnamese coverage).
**Data:** Geist Mono (tabular figures, Vietnamese coverage).
**Note:** Patrick Hand (handwriting, Vietnamese coverage; Caveat was dropped because its Google Fonts build has no Vietnamese subset), only on the About profile card.

- **Name** (800, 125% width, 28–104px sized to the hero copy column with `cqi`, always one line): the hero name only.
- **Headline** (750, 112% width, clamp 32–54px): section titles, set as slice headings (below).
- **Title** (700, 112% width, 22–28px): job companies, project titles, Plan Atlas name (larger, 125%).
- **Body** 16px / 1.55, **lede** 17px, under about 60 characters a line.
- **Data** (Geist Mono 11.5–13px): dates, timecodes, commit counts, request paths, waterfall rows, status lines.
- **Figure** (Geist Mono 500, 40–56px): commit counts and the rolling year.
- **Note** (Patrick Hand 400, 18–25px, `--h`): the handwritten aside on the About profile card ("chào, mình là Sơn!" with a drawn arrow, the tap-to-like hint). A deliberate soft exception to the instrument voice, used nowhere else.

**The Three Voices Rule.** Wide Archivo for names and claims, Geist Mono for anything countable or machine-like, normal Archivo for sentences. No tracked uppercase eyebrows.

## Layout

- A sticky 56px top bar: logo (the WK1 mark under a whale-fluke crown, plus the WiK1ngST wordmark with a lighter K1ng and an orange drop for the dot of the i; mark only on phones), theme switch, section links, Inspect toggle, VI/EN switch.
- Content up to 1320px, gutters `max(4vw, 16px)`, sections pad `clamp(64px, 9vw, 120px)`.
- Section heads are a two-column grid: headline left, a description of at most 52 characters per line right.
- A progress rail on the right edge (desktop only): one tick per section, labels on hover, scroll percentage and a speed meter.

Responsive steps:
- **1100px:** the hero stacks (copy, diagram, trace console); the progress rail hides.
- **960px / height 700px:** Plan Atlas stops pinning and reads top to bottom with a timed ladder.
- **900px / height 700px:** projects switch from the pinned track to a native swipe row; the patch panel drops its wires and shows places as pills with a sticky status line.
- **860px:** heads, about, experience and contact go to one column; the rolling year hides.
- **600px:** section links hide; the logo shows the mark only.

## Components

### Request trace (hero)
Three.js orthographic stack of translucent plates (Client, Edge, Application, Async, Data, Infrastructure) with box nodes and dashed links. A packet with a fading trail follows the selected request's hops; nodes pulse orange on arrival. The blocked request (`POST /auth/login ×20`) shatters at Rate limit and shows 429. HTML labels track the nodes; clicking one opens a card with the tech used and what was built there. Beside it, a request picker and a span waterfall driven by the same clock. Layers, nodes and requests are data in `data/system.js`.

The hero reads as an instrument: a status line across the top of the stage (pulsing live dot, Hanoi local time ticking in Geist Mono while the hero is on screen, coordinates; coordinates hide under 560px), four hairline crop marks at the stage corners that turn orange on hover, an orange block caret blinking after the name (static under reduced motion, kept on the last word with `.nw`), and a mono readout under the lede built from `I18N.readout` (facts already on the page: since 2021, ~2.4K commits, 90 NestJS modules). The readout uses square markers, not slashes, so a wrapped line never starts with a separator.

### Plan Atlas story
A 240vh scroll container with a pinned stage: name, tagline, the FR-002 coverage ladder (uncovered → planned → claimed → implemented → verified) that advances with scroll, four facts, and the film player with two tabs. The intro film plays muted when the story first appears.

Layout (December 2026): two columns on top, one below. The pinned stage holds the timeline column (status pill and stack, a mid-size Plan Atlas title, the FR-002 chip, the five-step ladder and its note) and the media column (player, the two films, the film lead), top-aligned and centred as a group. The two columns stretch to the same height: the ladder takes the free height of the timeline column and spreads its steps (state 14px mono, meaning 16px). Under them, inside the same pinned block (one screen: timeline | media, then about, then the scroll meter), comes the about, one terminal block across both columns: the `$ plan-atlas --about` line with Website / Source buttons at its right end, the tagline as a `# ` comment, (its counters run when it prints). The about body has two columns: the tagline and the two Plan Atlas principles (each with an orange `RULE` key) on the left, the four facts on the right. On screens under 880px tall the film lead is hidden, and under 800px the two story columns go 1:1 (a shorter video), so the block fits. The scroll container is 240vh, so the story ends and the next part arrives without a long tail; the two principles follow.


Because the panel is pinned while the page scrolls, the story has to show that it is moving. A scroll meter sits at the bottom of the pinned panel: a mouse icon with a running wheel, "Scroll to continue", one segment per step (filled in orange up to the current one) and a `03/05` count; it takes an orange border on the last step. The requirement chip repeats the count. On every step change anime.js (`js/atlas-fx.js`) scrambles the state name into the new one, slides the current row in from the direction of travel, sends a ping from its node and fills the new segment; inline styles are cleared afterwards so the stylesheet keeps dimming rows. The current step is a lit band (soft orange ground, a hairline orange frame, full-strength text) and a light pass sweeps across it on every change, clipped to the band. The four facts are a terminal readout, not tiles: a `$ plan-atlas --about` command line with a blinking orange caret, then one row per fact, coloured like syntax highlighting: the key from `PLAN_ATLAS.facts[].k` as a small uppercase orange label, the value in strong ink Geist Mono in a 106px column so `127.0.0.1` stays on one line, the meaning as a `//` comment in ink2 (the slashes in ink3); no rules between rows, and the meaning wraps inside its column, never cut with an ellipsis, framed by orange corner ticks like the hero stage. The rows print in a stagger the first time the block comes into view; a hovered row lights up. Below 1240px the key column goes. Ladder rows are baseline-aligned (mono state and Archivo meaning on one 22px line). Ladder nodes sit on the rail with a solid fill and a 3px ring of ground, so the rail stops at each node; rows are dimmed through their text, never with opacity on the row (that made the node fill see-through and let the rail cross it).
### Video player
Custom controls on a blurred graphite bar: square play button, mono timecode, orange scrub track with buffered range, hover time tip and drag, mute (narrated film only; the silent film says so), fullscreen. A large orange play button sits in the middle while paused. Arrow keys seek 5s, Space toggles. The bar hides after 2.2s of stillness during playback.

### Commit graph (experience)
Job rows on a trunk line; the freelance branch forks off and runs to the top. The lines draw with scroll. A sticky column shows the current job's year in rolling Geist Mono digits (last digit orange) with the company and role. Rows open to show the brief, tags and achievements.

### Projects track
Panels on a horizontal track that the vertical scroll drives while the section is pinned. Each panel: commit count (counts up), a usage meter, title, brief, tags, three achievements, an outcome line. Progress bar, "n / 8" counter and ← → buttons.

### Patch panel (stack)
Tools grouped by layer on a dotted backplane; each chip has a port on its right edge and a small count of places it was used. Jobs and Baezeni projects are listed on the right with round ports. Hovering, focusing or tapping a tool (or a place) draws orange wires from the chip, along its row, across to every connected place, with packets running on them; unconnected items dim. Nothing changes height. Counts are derived from `data/content.js`.

### Contact band
Solid orange band with dark ink, oversized headline, email with Copy, social buttons, the GitHub activity log, and signal lines that bulge where the pointer is.

### Theme switch
A square icon button in the top bar (moon in light, sun in dark; the label names the action). The choice is saved in localStorage and applied by an inline script in `<head>` before first paint; until the viewer picks, the system setting rules. Switching runs a View Transition: the new theme sweeps in **clockwise** around the centre of the screen like a clock hand. The page mask is a polygon `clip-path` on `::view-transition-new(root)` animated natively with the Web Animations API; anime.js choreographs the overlay on the same easing curve: the orange hand and a short radar wedge turn as one transformed layer, 60 dial ticks stagger in clockwise and out again, and a dark core shows a sun (turning with the hand) or a moon (settling upright with a slight elastic) over a Geist Mono clock that runs 12 hours, 18:00 → 06:00 to light and 06:00 → 18:00 to dark. The toggle icon spins with it. Without View Transitions, without anime.js, or under reduced motion the theme switches instantly.

### Glide (in-page travel)
The hero is one snap page. Inside it, a downward scroll (wheel, trackpad, swipe, ArrowDown, PageDown, Space) glides straight to the first section (Open source); from the hero or the first 120 px of that section, an upward scroll (ArrowUp, PageUp, Shift+Space) glides back to the top. Leaving, the hero copy, stage status line and crop marks lift away in a 40 ms stagger; returning, they assemble again in a 45 ms stagger as the hero arrives. An orange scanline with a short soft trail sweeps the screen in the direction of travel, and a mono chip at the bottom names the destination (arrow pointing the way) with a running percentage. Trade-off: the lower part of the hero (the trace waterfall) is no longer reached by scrolling on screens where the hero is taller than the viewport; it stays reachable by keyboard focus. In-page links (nav, hero buttons, progress rail, skip link) glide the same way and update the hash; keyboard activation moves focus to the section. anime.js drives the timeline and the scroll position, re-reading the target every frame because the hero's height changes as the trace cycles requests. Momentum is swallowed for 450 ms after landing. The page never rests half-way inside the hero: when scrolling stops there (a restored scroll position, a dragged scrollbar) it glides to the nearer end, unless keyboard focus is inside the hero. The band right after the hero has no slanted entry edge, and the background field canvas stays at opacity 0 until it has drawn a frame (some GPUs show an uninitialised black buffer). The non-passive wheel/touch listeners exist only inside the snap zone or while a glide runs. Reduced motion: an instant jump to the same place.

### Instrument cursor
On a fine pointer that can hover (never under reduced motion, never on touch), the cursor is an instrument: a 6px orange dot that sits exactly on the pointer, a 26px four-corner reticle that trails it (anime.js `createAnimatable`, `out(4)`), and a Geist Mono readout `x 0320 · y 0720` beside it. Over a link, button, tab, tool chip or patch place the reticle locks on: it wraps the element's box with 6px of air, turns orange and the readout names the target (`link`, `ext link`, `btn`, `tab`, `tool`, `node`); full-width rows only take the colour. Over the 3D stage it turns 45 degrees into a four-way handle and reads `drag`. A click sends out a ping ring and the dot springs. The free reticle uses difference blending so it reads on every band. The native cursor is hidden only after anime.js loads and the overlay exists. Per frame: one transform for the dot and animatable targets for the reticle; the readout text at most every 50 ms; elements are measured only on lock or while scrolling. Classes are prefixed `ptr-` (`.cur` is taken by the Plan Atlas ladder).

A second gate sits at the end of the pinned Plan Atlas story: on its last step (the final fifth of the scroll) a downward scroll glides straight to the block after it, and from the top of that block an upward scroll glides back to the story's end (normal scrolling resumes from there, so the steps rewind). That block (`#oss-more`) is one screen tall: the other open-source card (Wiklabs, top left) and the blog card (`#blog`, bottom right) on a diagonal, the second starting below the first one's middle (`--lift`, measured by `js/duo.js`), patched together by an orange signal wire (dashed base, solid live line, a packet running along it) that leaves the first card's right edge and lands on the second card's top. On first view the cards slide in along the diagonal and the wire draws itself. Cards are hairline frames on `bg2`; on hover four orange corner ticks snap in. The blog no longer has its own band; the nav's Blog link glides to its card. Below 961px the cards stack and the wire hides.

### Terminal windows
The command boxes on the cards are terminal windows (`js/tty.js`), dark in both themes: a title bar (`~/wiklabs`, `zsh · utf-8`), a `wik1ngst@hn ~ $` prompt and syntax colour from the one palette (program in strong ink, paths, URLs and directories in orange, flags, separators and parentheticals dimmed). On first view anime.js types the command and prints the output line by line; the cursor rests on the last line. The gate is off when the story is not pinned.

### Inspect mode
A top-bar toggle that overlays a DevTools-style box model (margin, padding, content) and a tip with selector, size, font and padding on whatever is under the pointer. Esc exits.

## Motion

One easing for everything: `cubic-bezier(0.16, 1, 0.3, 1)`. Effects are tied to scroll and run in both directions:

- **Scanline reveal:** blocks uncover top to bottom behind an orange line as they enter (`--p`), and sink, shrink and fade as they leave through the top (`--q`). Scrolling back reverses both.
- **Slice headings:** every section title is three stacked copies clipped to horizontal bands. They assemble as the title enters, and shear apart in the direction of travel with scroll speed (`--vel`); the middle band turns orange at speed.
- **Slanted section edges:** each band enters with its top edge cut on a slant (alternating sides), straightening by mid-screen and revealing the field behind the cut.
- **Background field:** a three.js point terrain behind the bands. Scrolling down flies forward and scrolling up flies back; speed raises the waves, banks the camera and lights points orange. It rests after 6s without scrolling.
- **Pinned stories:** Plan Atlas and the projects track pin while their content advances with scroll.
- **Counters:** commit counts and GitHub numbers count up the first time they appear.

Under `prefers-reduced-motion: reduce`, all of the above show their final state: no shear, no field motion, no drawing, the ladder rests on verified.

## Do's and Don'ts

### Do
- Keep orange for live, selected, primary or "here".
- Give neighbouring sections different grounds.
- Tie new effects to scroll position or speed so they reverse when the reader scrolls back.
- Put numbers, times and code in Geist Mono with tabular figures.
- Add new system layers, nodes and requests in `data/system.js` rather than in code.
- Give every effect a reduced-motion final state and a no-WebGL fallback.
- Keep scroll frames cheap: read first, then write; measure only elements near the viewport (one IntersectionObserver); cache section offsets and page height; never write a custom property to `:root` per frame (it restyles the whole document). Put per-frame values on the elements that use them.
- Use anime.js (5.0.0, from the import map, loaded lazily when the page is idle) for choreographed, multi-part motion; keep simple state transitions in CSS.

### Don't
- Don't add a second accent hue, gradients, glassmorphism cards or rounded-2xl tiles.
- Don't show self-assessed skill scores.
- Don't use sales language for Plan Atlas.
- Don't let interactive detail change layout height (no panels that push content while hovering).
- Don't run animations that only fire once and then go dead.
- Don't swap in a font without Vietnamese coverage.
