---
name: Fitness City
description: Licensed fitness and medical center in Pyatigorsk; a calm clinical route from the first look to the first visit.
colors:
  ink: "#0E1A2E"
  ink-2: "#3B4862"
  ground: "#F4F6FA"
  paper: "#FFFFFF"
  line: "#DCE2EC"
  blue: "#24489E"
  blue-soft: "#E8EEF9"
  red: "#C42A30"
  red-hover: "#A62026"
  overlay-navy: "#0A1222"
  field-start: "#1C3D8F"
  field-mid: "#46408A"
  field-end: "#A42A3E"
typography:
  display:
    fontFamily: "Geologica, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 10vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  display-sub:
    fontFamily: "Geologica, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3.4vw, 2.375rem)"
    fontWeight: 300
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Geologica, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Geologica, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 2.2vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title-sm:
    fontFamily: "Geologica, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "Onest, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Onest, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
rounded:
  sm: "12px"
  md: "18px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 4vw, 40px)"
  section: "clamp(72px, 10vw, 136px)"
  wrap: "1200px"
  stack: "18px"
  grid-gap: "16px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.red-hover}"
  button-primary-on-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.red}"
    rounded: "{rounded.pill}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "52px"
  button-ghost-on-dark:
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "52px"
  header-plate:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "10px 12px 10px 22px"
  nav-link-hover:
    backgroundColor: "{colors.blue-soft}"
    textColor: "{colors.blue}"
    rounded: "{rounded.pill}"
    padding: "10px 14px"
  chip-tag:
    backgroundColor: "{colors.blue-soft}"
    textColor: "{colors.blue}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  card-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "clamp(28px, 4vw, 44px)"
  input-on-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 18px"
    height: "56px"
  action-bar-main:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    height: "50px"
---

# Design System: Fitness City

## Overview

**Creative North Star: "The Examination Room"**

Fitness that starts with an examination. The system reads as a calm, licensed center rather than a gym: a cool clinical white ground, ink-navy text, hairline rules between facts, and generous air between sections. Information and structure speak in brand blue; only actions speak in brand red. The brand's blue-to-red diagonal gradient survives from the existing identity, but as a whole-section field that the visitor passes through, never as decoration on type or small parts.

The page opens on a real hall photograph under a deep ink-navy overlay, with the real running-figure logo on a white floating plate. Everything below is quiet: soft rounded containers (18px), pill-shaped controls, two self-hosted Cyrillic faces, and motion limited to hover easing plus one authored moment, the diagnostics route drawing itself once.

The system rejects the gym template (muscle imagery, membership-card grids, hype colour) and the generic clinic template (stock doctors, icon tiles).

**Key Characteristics:**
- Cool clinical ground (#F4F6FA) with ink-navy text (#0E1A2E), never pure black on white.
- Blue for information and structure, red only for actions.
- Gradient only as a full-bleed section field.
- Pill controls, 18px containers, 12px inputs.
- Hairline-ruled lists instead of boxed cards for facts, FAQ, hours.
- Soft navy-tinted ambient shadows, negative spread; no hard shadows.
- One authored motion; every other movement is a 0.3-0.6s hover ease.

## Colors

A restrained two-brand-colour clinical palette on cool neutrals, with the brand gradient held back for whole sections.

### Primary
- **Licence Blue** (#24489E): links, focus rings, route line and step circles, FAQ hover, the current-day row in opening hours, contact icons, tag text, the diagnostics tile. Carries information and structure.
- **Clinic Blue Wash** (#E8EEF9): tag and nav-hover backgrounds, trainer portrait placeholders. Always paired with Licence Blue text.

### Secondary
- **Action Red** (#C42A30): primary buttons, header phone pill, the mobile action bar's main button, the final route step (the visit itself), consent checkbox accent. Hover deepens to **Pressed Red** (#A62026).

### Tertiary
- **Brand Field** (linear-gradient 118deg, #1C3D8F 0%, #46408A 48%, #A42A3E 100%): the full background of the approach band and the closing booking band. White text on it.

### Neutral
- **Ink Navy** (#0E1A2E): body text, headings, footer background, focus border on field inputs.
- **Slate Ink** (#3B4862): secondary text, measures, descriptions, metadata.
- **Clinical Ground** (#F4F6FA): page background.
- **Paper** (#FFFFFF): header plate, panels, reviews band, inputs, outline buttons, logo plates.
- **Hairline** (#DCE2EC): 1px rules between list items, outline button borders, route track.
- **Overlay Navy** (#0A1222): hero base and the rgba overlay stack over the hall photo and photo tiles.

### Named Rules
**The Red Means Act Rule.** Red appears only on something the visitor can press to book, call or write (and on the final route step, which is the visit). Never on headings, icons, borders or information.

**The Field Rule.** The blue-to-red gradient fills an entire section edge to edge. Never on text, buttons, cards, borders or small parts. On a field, the primary button inverts to white with red text so the action stays legible against the red end.

## Typography

**Display Font:** Geologica (with Segoe UI, system-ui), self-hosted variable 300-700, Cyrillic and Latin subsets.
**Body Font:** Onest (with Segoe UI, system-ui), self-hosted variable 400-700, Cyrillic and Latin subsets.

**Character:** Geologica gives headings a firm, slightly technical geometry with tight negative tracking; Onest keeps running Russian text open and calm at 1.6 line height.

### Hierarchy
- **Display** (600, clamp 3.25-6rem, 0.98, -0.04em): the hero brand line only.
- **Display Sub** (300, clamp 1.5-2.375rem, -0.02em): the light line under the hero brand line.
- **Headline** (600, clamp 2-3.25rem, 1.08, -0.03em): section h2, balanced wrap.
- **Title** (600, clamp 1.375-1.75rem, 1.2, -0.02em): fact terms, tile titles, state panel headings.
- **Title Small** (500-600, 1.125rem): FAQ questions, trainer names, route numbers.
- **Body** (400, 1.0625rem desktop / 1rem under 760px, 1.6): running text; measures capped at 62ch in Slate Ink.
- **Label** (600, 0.9375rem): buttons (1rem), nav, form labels, link rows. Sentence case.

### Named Rules
**The Sentence Case Rule.** No uppercase labels, no kickers or eyebrows above headings. The only uppercase text is the legally required medical warning in the footer.

## Layout

Centred container of 1200px with a fluid gutter (clamp 16-40px). Sections breathe with clamp(72px, 10vw, 136px) vertical padding. Most sections are asymmetric two-column grids (roughly 1.05fr / 1fr up to 0.8fr / 1.2fr) with a large fluid gap (clamp 32-104px), collapsing to one column at 1080px. Section heads stack heading and measure with an 18px gap, and sit clamp(36-56px) above content.

The directions grid is a six-column template with two large photo tiles over three smaller ones, collapsing to a single column at 760px. The trainer strip is a horizontal scroll-snap row aligned to the container edge. Under 760px a fixed bottom action bar (call, WhatsApp, booking) appears, respecting the safe-area inset, and the footer pads to clear it. Breakpoints: 1080px (nav into menu, grids to one column) and 760px (mobile).

## Elevation & Depth

Mostly flat tonal layering: paper on ground, ruled lists, and white panels on the gradient field. Shadows are soft, navy-tinted, with large negative spread, so they read as ambient lift rather than outline.

### Shadow Vocabulary
- **Plate lift** (`0 10px 30px -14px rgba(10,18,34,0.45)`): the floating header plate; on scroll it gains a 1px Hairline ring.
- **Button lift** (`0 10px 22px -12px rgba(6,12,30,0.55)`): primary red buttons.
- **Panel on field** (`0 30px 60px -30px rgba(6,12,30,0.6)`): white panels sitting on a gradient field (state panel, contact card).
- **Hover lift** (`0 18px 40px -18px rgba(14,26,46,0.28)`): direction tiles on hover, with a 4px rise.

### Named Rules
**The Ambient Only Rule.** Every shadow is blurred, navy-tinted and negatively spread. No hard offset shadows, no black shadows.

## Shapes

Three radii: pills (999px) for every control, nav link, tag and the header plate; soft containers (18px) for panels, tiles, media and cards; tighter fields (12px) for inputs and the footer logo plate. Circles (50%) for round controls and route step numbers. Borders are 1px Hairline rules for lists and 1.5px for outline controls.

## Components

### Buttons
- **Shape:** full pill (999px), 52px minimum height, 24px side padding, 10px icon gap.
- **Primary:** Action Red with white label and button lift; hover to Pressed Red; active presses down 1px.
- **On a field:** primary inverts to white with red label; hover to Ink Navy with white label.
- **Ghost (on photo):** white label, 55% white border, translucent navy fill; hover fills white with ink label.
- **Outline (on light):** paper fill, Hairline border, ink label; hover turns border and label Licence Blue.
- **Round:** 48px circle, paper fill, Hairline border; same blue hover.
- **Transitions:** 0.35s on `cubic-bezier(0.16, 1, 0.3, 1)`.

### Chips
- **Tags:** Blue Wash fill, Licence Blue text, pill, 0.8125rem. On the hero photo, tags are outlined in 22% white.
- **State selector:** pill toggles on the field, translucent white with 35% white border; selected state is solid white with ink text. This is the signature interaction.

### Cards / Containers
- **Corner Style:** 18px.
- **Background:** Paper on ground or on field.
- **Shadow Strategy:** panel-on-field shadow only when on a gradient field; on ground, a Hairline border instead.
- **Internal Padding:** clamp(24-44px).

### Inputs / Fields
- **Style:** white fill, 2px transparent border, 12px radius, 56px height, 18px padding; sit on the booking field.
- **Focus:** border turns Ink Navy with a 4px 40% white halo.
- **Error:** border #FFB3B5 with soft pink halo; message in #FFE1E2, readable on the field.

### Navigation
- **Header plate:** white (96%) floating pill fixed 14px from the top, holding logo, links and the red phone pill. Links are pill-shaped; hover fills Blue Wash with blue text. Under 1080px links move into a dropdown white panel (24px radius); under 760px the phone collapses to a 46px round icon.
- **Mobile action bar:** fixed bottom strip, white 97%, three 50px buttons on 14px radius; call and WhatsApp on Ground, booking on Action Red.

### Ruled Lists
Facts, FAQ, opening hours and document rows are separated by 1px Hairline rules top and bottom, no boxes. FAQ uses a drawn chevron that rotates on open; the current day in hours turns Licence Blue, bold.

### Diagnostics Route
Four steps on a 2px Hairline track. On first scroll into view, a Licence Blue line draws across (1.8s, scaleX; vertical scaleY on mobile), and step circles fill blue in 0.35s staggers; the fourth fills Action Red. With reduced motion, or without IntersectionObserver, the route renders already drawn. This is the system's one authored motion.

## Do's and Don'ts

### Do:
- **Do** keep red for actions only: book, call, write.
- **Do** use the gradient as an entire section field, with white text and white panels on it.
- **Do** separate lists of facts with 1px Hairline rules rather than boxing each item.
- **Do** use pills for controls and 18px corners for containers.
- **Do** keep motion to hover easing on `cubic-bezier(0.16, 1, 0.3, 1)` plus the route draw, and honour `prefers-reduced-motion` by collapsing durations.
- **Do** place the real logo on a white plate, both in the header and the footer.

### Don't:
- **Don't** put the gradient on text, buttons, cards or borders.
- **Don't** use red for headings, icons or informational emphasis.
- **Don't** add kickers or eyebrows above headings, or uppercase labels (the footer medical warning is the sole legal exception).
- **Don't** use hard offset or black shadows.
- **Don't** ship the yellow dashed prototype markers; they are build-time placeholders, not part of the system, and must be removed before launch.
