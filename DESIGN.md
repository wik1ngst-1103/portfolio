---
name: Lê Thanh Sơn · Full Stack Developer
description: A wall of photocopied flyers stapled over each other, printed in xerox greys and one fluorescent lime.
colors:
  lime: "#d4ff3a"
  lime-ink: "#1a2200"
  ink: "#111111"
  ink-2: "#3b3a37"
  ink-3: "#5d5b56"
  paper: "#ece8de"
  paper-hi: "#f5f2ea"
  receipt: "#fbfaf6"
  copy-1: "#dcd8ce"
  copy-2: "#cdc9bf"
  copy-3: "#bfbbb1"
  copy-4: "#b1ada3"
  night-panel: "#191917"
  night-rule: "#3a3936"
  night-wire: "#55534f"
  night-muted: "#a9a69e"
  night-text: "#cfccc4"
typography:
  display:
    fontFamily: "Big Shoulders Display, Archivo Narrow, sans-serif"
    fontSize: "clamp(64px, 7.4vw, 96px)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Big Shoulders Display, Archivo Narrow, sans-serif"
    fontSize: "clamp(56px, 7vw, 96px)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Big Shoulders Display, Archivo Narrow, sans-serif"
    fontSize: "clamp(34px, 3.4vw, 48px)"
    fontWeight: 900
    lineHeight: 0.96
  title-sm:
    fontFamily: "Big Shoulders Display, Archivo Narrow, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1
  button:
    fontFamily: "Big Shoulders Display, Archivo Narrow, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.04em"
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
  label:
    fontFamily: "Geist Mono, ui-monospace, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.04em"
    fontFeature: "tnum"
rounded:
  none: "0px"
spacing:
  chip: "6px"
  gutter: "22px"
  block: "28px"
  head: "48px"
  section-x: "56px"
  section-x-narrow: "22px"
  section-y: "96px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 20px 13px"
  button-outline:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "14px 20px 13px"
  tag:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 8px 5px"
  nav-link:
    textColor: "{colors.ink}"
    padding: "9px 12px"
  nav-link-hover:
    backgroundColor: "{colors.copy-1}"
  nav-link-active:
    backgroundColor: "{colors.lime}"
  flyer:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    padding: "40px 44px 46px"
  poster:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "30px 28px 26px"
  poster-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  ink-panel:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "26px 20px 18px"
  call-block:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    padding: "52px 52px 48px"
---

# Design System: Lê Thanh Sơn · Full Stack Developer

## Overview

**Creative North Star: "The Photocopy Wall"**

The page is a street wall of xerox flyers stapled over each other. The newest sheet sits on top and fully legible; older sheets are torn strips underneath, one copy generation greyer each. Paper, toner and staples are the materials. The tech layer is printed into that paper rather than floated over it: halftone dots, registration crosshairs, barcodes, commit counts as stamps, a thermal receipt for the live GitHub log, and a schematic on drafting grid for the architecture.

Density is high but orderly. Huge condensed caps carry identity, mono carries data, and a quiet grotesque carries reading. All colour is greyscale except one fluorescent lime, which is how the wall says "now", "act here" and "you are here". Polish shows up as precision: square paper, exact tears, soft and believable lift, never spectacle.

**Key Characteristics:**
- Warm paper and xerox black, four photocopy greys, one fluorescent lime.
- Torn edges computed per element size in JS; square corners everywhere else.
- Condensed uppercase display, mono labels with tabular figures, Archivo body.
- Print-process ornaments (halftone, registration marks, barcodes, staples, punch holes) used as structure, not decoration.
- Motion is paper behaviour: paste in, rip open, lift on hover. The final state is shown when motion is reduced.

## Colors

A photocopy palette: warm paper, toner black, a stepped grey ramp for older copies, and a single fluorescent.

### Primary
- **Poster Lime** (lime): the only hue. Fills the hero flyer and the contact call block, the active nav item, the "now" badge and tape, the primary open-source card, the first mini-button, the highlighted stamp and award stub, text selection, and the focus halo.
- **Lime Ink** (lime-ink): body copy set directly on lime (lede, call text), a green-black that stays legible without looking like plain ink on lime.

### Neutral
- **Xerox Black** (ink): primary text, rules, borders, the dark stack behind the hero, ink panels, solid buttons, dark posters and the architecture section.
- **Toner Grey** (ink-2) and **Faded Toner** (ink-3): secondary text and metadata on paper; ink-3 is the lowest-contrast text allowed on paper.
- **Worn Paper** (paper): the page ground. **Fresh Sheet** (paper-hi): the topmost, newest sheet (current job strip, reveals, posters, tickets). **Thermal Paper** (receipt): the GitHub receipt only.
- **Copy 1–4** (copy-1 to copy-4): older photocopy generations, used for the stacked career strips in order and for alternate posters and chips.
- **Night greys** (night-panel, night-rule, night-wire, night-muted, night-text): text and line tones on ink surfaces (architecture layers, live panel, open-source section, dark posters). These ship as literals in the CSS, not custom properties.

### Named Rules
**The One Fluorescent Rule.** Lime is the only colour on the page. It marks the current item, the primary action, the active state, or one hero surface per band. Never introduce a second hue, and never use lime as a passive background tint.

**The Copy Generation Rule.** Age is expressed as greyness. The newest layer is paper-hi; each older layer steps down one copy grey (copy-1 → copy-4) and one z-index.

## Typography

**Display Font:** Big Shoulders Display (with Archivo Narrow, sans-serif)
**Body Font:** Archivo (with system-ui)
**Label/Mono Font:** Geist Mono (with ui-monospace, Menlo)

**Character:** Poster-condensed caps shout the headline the way a fly-posted bill does; Geist Mono reads like a printed spec or receipt; Archivo stays neutral so long Vietnamese and English paragraphs read cleanly. All three are loaded with Vietnamese coverage; Geist Mono was kept over alternatives for its Vietnamese subset.

### Hierarchy
- **Display** (900, clamp 64–96px, 0.86): the hero flyer headline only, uppercase, balanced wrap. The second line may be set as an outline (2px ink text-stroke, transparent fill).
- **Headline** (900, clamp 56–96px, 0.92): section heads and the call block title, uppercase.
- **Title** (900, clamp 34–54px, ~0.9–0.96): poster titles, company names on career strips, open-source names; big numbers (commit counts, stats) use the same face at 40–54px with tabular figures.
- **Title Small** (800, 20–30px, 1): side headings, card and ticket titles, nav links (700, 21px), rail logo (900, 46px).
- **Body** (400, 16px, 1.55): reading text, capped at 44–68ch depending on container. Lede on flyers and the call block is 17px.
- **Label** (500, 10–12px, 0.04–0.06em, uppercase, tabular): dates, roles, tags, stamps, captions, stats legends, receipt lines, build line.

### Named Rules
**The Three Voices Rule.** Display caps for names and claims, mono for anything countable or machine-like, Archivo for sentences. Never set paragraphs in display or mono, and never set numbers in Archivo where they sit in a stat.

## Layout

A fixed left rail (248px) beside a fluid main column. The first viewport is a two-column wall: an ink "stack" holding the lime flyer with the career strips overlapped beneath it (each strip pulled up 10px so sheets visibly overlap), and a 340px paper side column for open-source drops and the live GitHub panel. A slow full-width ticker separates the wall from the sections.

Sections pad 96px top / 56px sides / 104px bottom. Section heads are a two-column grid (headline, then a ≤420px description) aligned to the baseline end, 48px above content. The projects board is a 12-column grid with posters spanning 7/5 then 4/4/4, each slightly rotated (−0.6° to +0.8°). Common gaps: 6px between chips, 18–26px between cards, 22px in spec columns.

Responsive steps:
- **1240px:** the side column drops under the stack as a two-column band; tickets go to two columns.
- **1100px:** architecture layers collapse to a single column.
- **980px:** the rail becomes a sticky top bar (logo and language only); flyer, strips, reveals, board, open-source cards, spec sheet and end block all stack to one column; sections pad 72px / 22px / 80px.
- **560px:** tickets go single column; the ink stack tightens to 14px / 12px padding.

## Elevation & Depth

Depth is physical paper: sheets overlap by z-index and negative margin, sit at slight rotations, and cast soft ambient shadows that deepen when lifted. A multiply-blended fractal noise grain (35% opacity) sits over the whole page as photocopy texture.

### Shadow Vocabulary
- **Lift** (`0 1px 1px rgba(17,17,17,0.12), 0 6px 14px -6px rgba(17,17,17,0.28)`): resting posters, tickets, receipt.
- **Lift High** (`0 2px 2px rgba(17,17,17,0.12), 0 14px 28px -10px rgba(17,17,17,0.35)`): hover state for posters, tickets and buttons.
- **Strip Hover** (`drop-shadow(0 10px 10px rgba(0,0,0,0.35))`): career strips, as a filter so the torn edge casts the shadow.
- **Staple / Tape** (`0 1px 1.5px rgba(0,0,0,0.45)`, `0 1px 2px rgba(0,0,0,0.2)`): tiny contact shadows on hardware.

### Named Rules
**The Soft Lift Rule.** Shadows are ambient and blurred, never hard offset blocks. A sheet earns a deeper shadow only by being hovered.

## Shapes

Paper is square (0px radius) everywhere: buttons, tags, cards, panels, inputs. Circles appear only for physical objects: staple ends, punch holes, the round sticker, the live pulse dot, registration rings. Edges that matter are torn, not rounded: elements marked as torn get a jagged clip-path polygon (amplitude 7px, 5–14px steps, 14px on a left tear) generated from a seeded random per element and recomputed on resize, font load, language switch and open/close. Tears can sit on the top, bottom, both, or left edge. Borders are 1–2px solid ink for frames, 1px dashed for structural seams (rail edge, side column, spec columns, poster footers, receipt rules), and a 2px dashed paper perforation on ticket stubs.

**The Live Tear Rule.** Torn edges are always computed for the element's current size. Never ship a static torn image or fixed SVG mask.

## Components

### Buttons
- **Shape:** square, 2px ink border (0px radius), display caps 19px.
- **Primary:** ink fill, paper text, lime arrow icon. **Outline:** transparent fill, ink text and border.
- **Hover / Focus:** lift 2px with Lift High, trailing arrow slides 4px. Focus everywhere is a 2px ink outline offset 3px plus a 5px lime halo.
- **Mini buttons:** mono 11px, 1.5px ink border; the first in a pair is lime, hover inverts to ink.

### Tags and Chips
- **Tag:** mono 11px uppercase, 1px ink border, no fill. On dark posters the border turns night-grey and text paper.
- **Stamp:** 1.5px ink border, rotated about ±1°, a display-caps number followed by a mono legend; one may be lime.
- **Schematic chip:** mono 12px on ink, night borders; key technologies get a paper border that turns lime when the layer is hovered.

### Navigation
- **Left rail:** stacked display-caps links (21px) with 18px line icons. Hover tints copy-1 and nudges 2px right; the section in view is marked lime via an IntersectionObserver. Below: a bordered VI/EN segmented toggle (pressed = ink fill) and an ink contact tag with lime heading, the mail address and square social buttons that go lime on hover. Below 980px only the logo and language remain in a sticky top bar.

### Hero Flyer
Lime sheet torn along its bottom, stapled twice, with the name as a byline ruled off by a short ink line, the display headline, lede and two buttons. The halftone portrait is torn into its right side with a registration mark and an ink caption. Portrait provenance: `assets/portrait-xerox.jpg` (600×679) was derived with ffmpeg (crop, grayscale, contrast) from the owner's photo `assets/whale.png`; CSS adds grayscale, 1.25 contrast and multiply over lime, plus the halftone dot layer.

### Experience Strips
Full-width button rows torn top and bottom, one per job, stepped through the copy greys and overlapped. Columns: mono dates, company in title caps (lime "now" badge on the current one), mono role, a plus icon that rotates 45° when open. Alternate strips carry a staple. Opening tears the reveal sheet underneath into view (clip-path from inset bottom 100% to 0 over 0.6s) and the state persists until closed.

### Posters Board
Fresh-sheet, copy-grey or ink posters on the 12-column board, slightly rotated, torn top or bottom, with a punch hole, a large commit count, a title, body, tags, an expanding detail list (same rip reveal) and a dashed-rule outcome footer. The active project carries lime tape. Hover straightens and lifts 4px.

### Architecture Schematic
Ink section on a 32px drafting grid (paper lines at 4.5%). A mono metrics bar sits above stacked layer panels (night-panel fill, 1px border) joined by a dashed vertical trace and dashed wire labels. Each layer has a connector tick and square node at left. Hovering or focusing a layer dims the others to 45%, gives it a lime border, shifts it 4px right and turns its node lime. A lime square packet travels down the trace on a 7s loop.

### Spec Sheet
Three columns under a 2px ink rule, separated by dashed seams. Each skill row is name, a barcode-pattern meter (2px bars clipped to the value) and a mono number. Scores are self-assessed and the sheet says so.

### Ticket Stubs
Paper-hi tickets with an ink date stub (lime for highlighted awards) separated by a dashed perforation; linked tickets open the certificate.

### Thermal Receipt
Thermal-paper slip rotated −0.6°, torn top and bottom, mono 12.5px, dashed rules, event rows with right-aligned times, skeleton rows while loading, explicit empty and error lines, and a barcode at the foot.

### Call Block
Lime sheet torn on top with two staples: headline, lime-ink paragraph, a bordered mail row (display-caps address plus a mono copy button that confirms "copied" or reports failure), then primary and outline buttons for mail and socials.

### Motion
One easing for everything (`cubic-bezier(0.16, 1, 0.3, 1)`). Paste-in on load: flyer, strips and side drops drop 14px from a slight rotation with a 70ms stagger. Rip-in: section heads clip open from the top once when scrolled into view (1.1s). Hover lift: 2–4px. Trace packet: 7s loop. Ticker: 60s linear, pauses on hover. Under `prefers-reduced-motion: reduce` all animation and transition is removed and the final state shows.

## Do's and Don'ts

### Do:
- **Do** keep lime to current, primary or active meaning, plus at most one lime hero surface per band.
- **Do** step older or secondary sheets down the copy-1 → copy-4 ramp instead of inventing new greys.
- **Do** regenerate torn clip-paths whenever an element's size or content changes.
- **Do** set every count, date and stat in Geist Mono or display caps with tabular figures.
- **Do** use print-process marks (halftone, registration crosshair, barcode, staple, punch hole, stamp) where they carry structure or data.
- **Do** give every motion a reduced-motion final state.

### Don't:
- **Don't** add a second accent hue or tint lime into pastel washes.
- **Don't** round paper corners; circles are for hardware only.
- **Don't** use hard offset block shadows; lift is soft and ambient.
- **Don't** ship static torn-edge images or masks.
- **Don't** set paragraphs in Big Shoulders or Geist Mono.
- **Don't** swap in a font without Vietnamese coverage.
