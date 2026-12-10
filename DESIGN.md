---
version: alpha
name: PWA fleet design system
description: The shared look of the offline PWAs. A quiet near-monochrome shell (warm off-white page, white surfaces, near-black ink) where one main action per view carries the --primary fill and green (--done) marks progress and the checked state. Geist at modest sizes, 8px button radii, 48px tap targets, light and dark from the phone or the Theme setting. Apps set --primary and --done to their brand; everything else is shared.
colors:
  primary: "#141414" # the light value; the dark one is colors.dark.primary. An app overrides both.
  knob: "#ffffff"
  scrim: "rgb(0 0 0 / 0.45)"
  light:
    background: "#f4f3f1"
    surface: "#ffffff"
    surface-2: "#eeedea"
    text: "#0a0a0a"
    muted: "#5f5f5f"
    line: "#e6e5e2"
    control: "#8a8985"
    primary: "#141414"
    on-primary: "#ffffff"
    done: "#1f7a4d"
    on-done: "#ffffff"
    done-soft: "#e2f2ea"
    ink: "#141414"
    on-ink: "#ffffff"
    secondary: "#e5e3de"
    danger: "#b3261e"
    warning: "#9a5b00"
  dark:
    background: "#0f0f0e"
    surface: "#191918"
    surface-2: "#232321"
    text: "#ffffff"
    muted: "#b4b4b4"
    line: "#232321"
    control: "#6b6b67"
    primary: "#ffffff"
    on-primary: "#0a0a0a"
    done: "#5fc491"
    on-done: "#0c1a12"
    done-soft: "#1d3327"
    ink: "#ffffff"
    on-ink: "#0a0a0a"
    secondary: "#2a2a28"
    danger: "#f08a9b"
    warning: "#f2b65c"
typography:
  headline:
    fontFamily: Geist
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontFamily: Geist
    fontSize: 1.25rem
    fontWeight: 600
  body:
    fontFamily: Geist
    fontSize: 0.9375rem
    fontWeight: 400
  label:
    fontFamily: Geist
    fontSize: 0.875rem
    fontWeight: 600
  body-sm:
    fontFamily: Geist
    fontSize: 0.8125rem
    fontWeight: 400
  caption:
    fontFamily: Geist
    fontSize: 0.75rem
    fontWeight: 400
rounded:
  sm: 4px
  control: 6px
  md: 8px
  xl: 14px
  full: 999px
spacing:
  half: 2px
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  tap: 48px
  tap-l: 56px
  icon: 24px
  icon-sm: 20px
  nav-height: 64px
  rail-width: 80px
  sidebar-width: 232px
  side-sheet: 400px
  pane-list: 360px
  content-max: 640px
  frame-max: 1280px
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
components:
  button-primary:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 48px
  button-tonal:
    backgroundColor: "{colors.light.secondary}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.md}"
    height: 48px
  button-outline:
    textColor: "{colors.light.text}"
    rounded: "{rounded.md}"
    height: 48px
  button-danger:
    textColor: "{colors.light.danger}"
    rounded: "{rounded.md}"
    height: 48px
  button-toggle-pressed:
    backgroundColor: "{colors.light.ink}"
    textColor: "{colors.light.on-ink}"
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.control}"
    height: 48px
  chip:
    rounded: "{rounded.control}"
    typography: "{typography.label}"
    height: 48px
  nav-bar:
    backgroundColor: "{colors.light.surface}"
    height: 64px
  sheet:
    backgroundColor: "{colors.light.surface}"
    rounded: "{rounded.xl}"
    width: 400px
  toast:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.md}"
    height: 48px
  fab:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "{rounded.md}"
    height: 56px
  list-row:
    backgroundColor: "{colors.light.surface}"
    height: 56px
---

# PWA fleet design system

The source of truth for values is `design-system.css` (`@layer tokens`); this file describes
them for people and agents, in the [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)
(alpha). House rules are in `docs/spec/01-design-system.md` (DS-*, TAP-*, FOCUS-*) and the
layout in `docs/spec/02-layout.md`. Universal rules: `~/.claude/custom/reference/ui-rules.md`
(visual system) and `~/.claude/custom/reference/ux-rules.md` (behaviour).

Component colour references point at the `light` group; each one has the same-named `dark`
token, switched by `light-dark()` and `color-scheme`.

## Overview

A calm tool look for small, offline, everyday apps: lists, notes, money, routines. The shell is
near-monochrome so the user's content and the one main action carry the colour. Green
(`done`) means progress or done, red (`danger`) means destructive, amber (`warning`) means
attention. Nothing is decorative: no gradients, no illustrations in the working screens, two
shadows only. Each app gives the system its brand through two tokens, `--primary` and `--done`,
in its own `@layer tokens`.

## Colors

- **background** is the page; **surface** the rows, header and sheets; **surface-2** a field,
  track or row set placed on a surface.
- **text** for all reading text, **muted** for second text and idle icons. **line** is for
  borders and dividers only, never for text (TAP-2). **control** is the border of an input or an
  outline button (3:1 against the surface).
- **primary / on-primary**: the one main action of a view. **done / on-done**: progress and
  the checked state; **done-soft** its soft ground (swipe action, flash).
- **ink / on-ink**: a selected fill (pressed chip or toggle). **secondary**: a tonal fill (the
  current navigation item).
- **danger** and **warning** carry only their meaning. **scrim** is the veil behind a sheet;
  **knob** the switch knob in both themes.
- Dark mode is its own set (not an inversion): raised surfaces step lighter
  (background → surface → surface-2).

## Typography

One family, Geist (variable, shipped in the repo), with the system stack as fallback and a
monospace only for the keys of the walkthrough. Sizes are in rem, so the user's text size
applies. Weights are 400, 600 and 700. Six steps:

| Token | Size | Weight | Use |
|---|---|---|---|
| headline | 24px | 600 | screen title |
| title | 20px | 600 | sheet or empty-state title |
| body | 15px | 400 | rows, paragraphs |
| label | 14px | 600 | group and section heads, chips, segments |
| body-sm | 13px | 400 | second text |
| caption | 12px | 400 | labels, badges, captions |

## Layout

Spacing is a 4px scale with one 2px half step (`half` … `xxl` = 2–32px). The layout is mobile
first, with three min-width breakpoints (DS-8): the navigation rail from 600px, two panes and
side sheets from 840px, a centred frame with a labelled sidebar from 1024px (max 1280px).
Reading content is capped at 640px. The side gutter is 16px, 24px from 840px.

## Elevation & Depth

Depth comes from surface tone first: background, then surface, then surface-2. Two shadows
exist: `--shadow-s` (the segmented-control thumb and the switch knob) and `--shadow-l` (floating
things: the toast, a lifted row while it is dragged, the add button). A sheet has no shadow; it
sits over a 45% black scrim.

## Shapes

Radii: 4px (small marks), 6px (inputs, chips), 8px (buttons, groups, banners, the toast, the
add button), 14px (the top corners of a sheet), full (pills). The same component keeps the
same radius everywhere.

## Motion & Micro-interaction

Every move uses one curve, `cubic-bezier(0.2, 0.8, 0.2, 1)`: 150ms for state changes, 250ms for
a surface coming in, 1.2s only for the flash that marks a changed row. Section
content slides in from the side it came from. `prefers-reduced-motion: reduce` sets every
duration to 0ms in one place.

## Voice & Content Strategy

Plain, short, sentence case. Buttons are verbs ("Save", "Delete note"); a destructive action
names its object. Messages say what happened and what to do next; one message at a time, Undo
when an action can be undone. The same thing has the same name on every screen and in every
language catalog (`src/locales/`).

## Components

All controls are at least 48px tall (`--tap`, TAP-1); rows and the add button are 56px.

- **Buttons**: `primary` (filled, one per view), `tonal` (secondary fill), `outline`
  (control border), `quiet` (text only), `danger` (red text, for destructive actions), `toggle`
  (`aria-pressed`, ink fill when on), `icon` (24px icon, 48px target). Disabled: 40% opacity.
- **Inputs**: `input` and `select` with a 6px radius and a `control` border; `field` with a
  visible label above; `input-help` below for help or the error.
- **Chips, pills, segmented control, switch**: selection is `aria-pressed` / `aria-checked`, shown
  with the ink fill.
- **Navigation**: bottom bar below 600px, rail from 600px, labelled sidebar from 1024px; the
  current item has the tonal `secondary` pill (`aria-current="page"`).
- **Sheets**: bottom sheet with a grab, head (title and Close), body and foot; a side sheet of
  400px from 840px (SHEET-1).
- **Lists**: `item-row` (swipe actions, check, drag to reorder), `list-group` and
  `settings-row`; empty states with a button (STATE-1).
- **Feedback**: `toast` (one at a time, optional Undo), `banner`, `badge`, `progress` and `ring`.
- **FAB and dock**: the add button at the bottom on the hand side; the dock holds add and search
  above the bottom bar below 600px.

The catalogue page (`npm run serve`, `index.html`) shows every component and state.

## Do's and Don'ts

### Do
- Use a token for every colour, spacing, font size, weight, radius, shadow and duration (DS-2).
- Give each view one `primary` button; use `tonal`, `outline` or `quiet` for the rest.
- Put text and icons on a fill in its pair: `on-primary` on `primary`, `on-done` on `done`,
  `on-ink` on `ink`.
- Keep every control at least `--tap` (48px), compact density included.
- Use the one global `:focus-visible` ring (FOCUS-1).
- Set an app's brand through `--primary` and `--done` in the app's own `@layer tokens`.

### Don't
- Don't use `--line` as a text colour (TAP-2) or `danger` / `warning` / `done` for decoration.
- Don't add a typeface, a weight other than 400/600/700, or a size outside the six steps.
- Don't add a radius, shadow or curve outside the tokens.
- Don't use `max-width` media queries or a breakpoint other than 600, 840 and 1024px (DS-8).
- Don't justify text (TXT-1), and don't use all caps for emphasis.
- Don't edit `vendor/design-system/` in an app: change this repo and run `npm run ds` there.

## Responsive Behavior

| Class | Width | Key changes |
|---|---|---|
| Phone | <600px | bottom bar, dock above it, bottom sheets, one column |
| Foldable | 600–839px | rail at the start (hand side), header and content as one centred column |
| Tablet | 840–1023px | list and detail as two panes, sheets with a head become 400px side sheets |
| Desktop | ≥1024px | centred frame up to 1280px with a 232px labelled sidebar |

## Known Gaps

Found against `~/.claude/custom/reference/ui-rules.md` on 2026-12-11:

- **STATE-1, STATE-2: no hover or pressed states.** The CSS has one `:hover` rule and no
  `:active` rule; controls show only focus, selected and disabled.
- **TYPE-6: no body line height.** Body text keeps the browser's `normal`. Body text is also
  15px, under the platform defaults (Apple 17pt; ux-rules VIS-11).
- **SPACE-2: the side gutter stays 16px from 600 to 839px.** Material asks for 24px from 600px.
- **SHAPE-1: `--radius-m` and `--radius-l` are both 8px**: two names for one step.
- **MOTION-1: one cubic curve for every move**, not mapped to Material's spring-based curves.
- **STATE-3: disabled is 40% opacity** (Material: 38%).
