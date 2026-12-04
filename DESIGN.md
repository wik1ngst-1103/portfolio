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
    fontSize: "clamp(44px, 6.4vw, 104px)"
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
- **Signal orange** (`acc`, `#ff5b1f`; `#e04a0b` in the light theme): live state, the primary action, the selected item, wires, packets, scanlines, the current section in the progress rail, the crown of the logo. Never a passive background, except the contact band.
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
| Hero | `bg`, opaque (the field stays hidden behind it) |
| Open source, Projects | `deep`, 66% so the field glimmers through |
| About, Achievements | `bg`, 76% |
| Experience | `alt`, 80% |
| Stack | inverse band: bone in the dark theme, graphite in the light theme |
| Contact | solid signal orange with dark ink |

### Themes
Dark is the default. When the system or the viewer asks for light, every token flips to the `light-*` values; the inverse band flips the other way. Both themes must read well.

### Named Rules
**The One Signal Rule.** Orange is the only hue. It means live, selected, primary or "here". Do not add a second accent.
**The Ground Change Rule.** Neighbouring sections never share the same ground.

## Typography

**Display and body:** Archivo (variable width and weight, Vietnamese coverage).
**Data:** Geist Mono (tabular figures, Vietnamese coverage).

- **Name** (800, 125% width, clamp 44–104px): the hero name only.
- **Headline** (750, 112% width, clamp 32–54px): section titles, set as slice headings (below).
- **Title** (700, 112% width, 22–28px): job companies, project titles, Plan Atlas name (larger, 125%).
- **Body** 16px / 1.55, **lede** 17px, under about 60 characters a line.
- **Data** (Geist Mono 11.5–13px): dates, timecodes, commit counts, request paths, waterfall rows, status lines.
- **Figure** (Geist Mono 500, 40–56px): commit counts and the rolling year.

**The Three Voices Rule.** Wide Archivo for names and claims, Geist Mono for anything countable or machine-like, normal Archivo for sentences. No tracked uppercase eyebrows.

## Layout

- A sticky 56px top bar: logo (mark plus wordmark; mark only on phones), section links, Inspect toggle, VI/EN switch.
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

### Plan Atlas story
A 280vh scroll container with a pinned stage: name, tagline, the FR-002 coverage ladder (uncovered → planned → claimed → implemented → verified) that advances with scroll, four facts, and the film player with two tabs. The intro film plays muted when the story first appears.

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

### Don't
- Don't add a second accent hue, gradients, glassmorphism cards or rounded-2xl tiles.
- Don't show self-assessed skill scores.
- Don't use sales language for Plan Atlas.
- Don't let interactive detail change layout height (no panels that push content while hovering).
- Don't run animations that only fire once and then go dead.
- Don't swap in a font without Vietnamese coverage.
