---
name: "Zenith"
description: "Daylight clinical chart reconciliation and medication safety workstation"
colors:
  canvas: "#FAF7F2"
  surface: "#FFFFFF"
  surface-subtle: "#F2EFE9"
  surface-hover: "#EAE5DC"
  ink: "#102A3F"
  ink-secondary: "#3E5569"
  ink-muted: "#556B7D"
  teal: "#0F766E"
  teal-hover: "#115E59"
  teal-active: "#134E4A"
  teal-tint: "#E6F4F2"
  teal-ink: "#0B4F4A"
  coral: "#C2410C"
  coral-tint: "#FFF3EB"
  coral-border: "#FDBA8C"
  danger: "#B91C1C"
  danger-tint: "#FEF2F2"
  danger-border: "#FECACA"
  border: "#E4DFD5"
  border-strong: "#C9C1B4"
typography:
  headline:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.5625rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.018em"
  body:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: '"tnum"'
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.75rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  2xl: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.teal-hover}"
  button-primary-active:
    backgroundColor: "{colors.teal-active}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-subtle}"
  button-logout-hover:
    backgroundColor: "{colors.danger-tint}"
    textColor: "{colors.danger}"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  nav-item:
    textColor: "{colors.ink-secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  nav-item-active:
    backgroundColor: "{colors.teal-tint}"
    textColor: "{colors.teal-ink}"
  chip-verified:
    backgroundColor: "{colors.teal-tint}"
    textColor: "{colors.teal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  chip-allergy-hold:
    backgroundColor: "{colors.coral-tint}"
    textColor: "{colors.coral}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  card-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Zenith

## Overview

**Creative North Star: "The Daylight Morning Formulary"**

Zenith is a calm, high-legibility clinical pharmacy formulary and chart-rounding desk for bright hospital exam rooms and nursing stations. Crisp white clinical sheets rest on a warm alabaster ground, divided by 1px stone hairlines and recessed sandstone bands so allergy holds and verification states stand out immediately.

Information density serves active shifts: fixed workstation type steps, aligned tabular numerals, and clean horizontal headers let clinicians scan MRNs, dosages, and page citations in seconds. Motion uses crisp 160ms color transitions that collapse to 0.01ms under `prefers-reduced-motion: reduce`. The system rejects boxed logo tiles, split-screen marketing hero cards, uppercase eyebrow kickers, dark-mode neon dashboards, and engineering or AI acronym soup.

**Key Characteristics:**
- Warm alabaster ground paired with crisp white sheets and 1px stone hairlines to prevent bright-room glare.
- Strict semantic split between Lagoon Teal clinical actions/verifications and Sunset Coral allergy holds and beta markers.
- Self-hosted Public Sans on a fixed workstation scale with tabular numerals across tables, MRNs, dates, and citations.
- Naked Zenith medical cross and negative-space mountain mark rendered directly on headers without tiles or borders.
- Quiet separation of primary clinical workflows from recessed sandstone sandbox bars and isolated sign-out controls.

## Colors

Defined in `frontend/src/index.css` (`@theme`), the palette pairs warm low-glare paper neutrals and deep clinical navy ink with Lagoon Teal actions and reserved Coral and Crimson safety signals.

### Primary
- **Lagoon Teal** (`teal`): Primary buttons (`Sign in`, `Import patient record`, `Open medication review`), inline links, carets, and the 2px `:focus-visible` ring.
- **Deep Lagoon Teal** (`teal-hover`) & **Pressed Lagoon Teal** (`teal-active`): Hover and press states on primary actions.
- **Pale Lagoon Wash** (`teal-tint`) & **Dark Lagoon Ink** (`teal-ink`): Fill and ink for `Verified` / `Recorded` badges, active nav pills, physician tags, beta hovers, and selected rows (55% alpha).

### Secondary
- **Formulary Sunset Coral** (`coral`): High-contrast warning ink and icon fill for `Allergy hold` / `Safety hold` badges, patient allergy alerts, compliance locks, nurse chips, and `Beta` markers (darkened from raw orange for AA contrast on warm washes).
- **Warm Apricot Wash** (`coral-tint`) & **Soft Coral Hairline** (`coral-border`): Fill and 1px border framing coral safety holds and allergy callouts.

### Tertiary
- **Clinical Crimson** (`danger`), **Pale Crimson Wash** (`danger-tint`), & **Soft Crimson Hairline** (`danger-border`): Reserved for authentication/service failure alerts and the destructive hover state on the header `Logout` button.

### Neutral
- **Warm Alabaster** (`canvas`): Viewport ground, `/login` header, unselected row hover, and footnote strips.
- **Crisp Chart Sheet** (`surface`): Sign-in sheet, ruled tables, summary cards, inputs, secondary buttons, and sticky `AppShell` header.
- **Sandstone Recessed Panel** (`surface-subtle`) & **Pressed Sandstone** (`surface-hover`): Table headers, chart strips, beta footer bar, filter tracks, neutral badges, disabled inputs, skeletons, and active presses.
- **Deep Clinical Navy** (`ink`), **Slate Chart Ink** (`ink-secondary`), & **Muted Formulary Slate** (`ink-muted`): Primary headings/data, secondary prose/directions, and muted column headers/citations/placeholders.
- **Warm Stone Hairline** (`border`) & **Aged Stone Border** (`border-strong`): 1px sheet/row dividers versus 1px control strokes and scrollbar thumbs.

### Named Rules
**The Safety-Signal Reservation Rule.** Formulary Sunset Coral (`coral` on `coral-tint` with `coral-border`) and Clinical Crimson (`danger` on `danger-tint`) are reserved strictly for drug–allergy holds, access restrictions, sandbox beta markers, and service errors—never decorative accents.

**The Warm Daylight Paper Rule.** Crisp Chart Sheet (`surface`) never fills the viewport background; work sheets and ruled tables always sit against Warm Alabaster (`canvas`) with Sandstone (`surface-subtle`) recessed bands.

## Typography

**Display Font:** Public Sans (`-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallbacks)
**Body Font:** Public Sans (`-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallbacks)
**Label/Mono Font:** Public Sans with OpenType tabular numerals (`font-variant-numeric: tabular-nums`); system monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) reserved for raw technical identifiers

**Character:** Self-hosted variable Public Sans (`400–700` WOFF2 in `/fonts/public-sans-latin.woff2` and `/fonts/public-sans-latin-ext.woff2`) delivers calm institutional clarity for medication names, dosages, and MRNs.

### Hierarchy
- **Headline** (600, `1.5625rem`, 1.25 line-height, `-0.018em` tracking): Page titles and sign-in heading (`h1`), `text-wrap: balance`.
- **Title** (600, `1.125rem`, 1.4 line-height, `-0.018em` tracking): Patient chart headings (`h2`), paired with `1rem` (600) sub-sheet headers.
- **Body** (400, `1rem`, 1.5 line-height) & **Compact Body** (`body-sm`, 400–600, `0.875rem`, 1.5 line-height): Base copy and dense table, input, button, and clinical note text.
- **Label** (500–600, `0.75rem`, 1.4 line-height, sentence case, `tabular-nums`): Column headers, badges, MRN/DOB metadata, timestamps, citations, and filter tabs.

### Named Rules
**The Fixed Operate Scale Rule.** Screens use fixed rem steps (`0.75rem` to `1.5625rem`) without fluid `clamp()` sizing or oversized marketing display type.

**The Tabular Chart Numeral Rule.** Every `<table>` and `.tabular-nums` element enforces `font-variant-numeric: tabular-nums` so MRNs, dates, timestamps, counts, and page citations align vertically.

**The Calm Sentence-Case Rule.** Headings, table headers, navigation links, and badges use plain sentence case without uppercase tracked-out eyebrow kickers or protocol acronyms.

## Layout

All views center inside a `72rem` (`1152px`) container with `1rem` mobile, `1.5rem` `640px+`, and `2rem` `1024px+` gutters on a 4px/8px grid (`xs`–`2xl`).

- **Sign-In (`/login`):** `4rem` (64px) alabaster header over a 12-column grid (`1024px+`, `3rem` gap): 5 columns hold a `27.5rem` (`440px`) credential sheet; 7 columns hold a ruled discharge medication preview sheet. Below `1024px`, both stack at `27.5rem` max width.
- **Workspace (`AppShell`, `/patients`, `/console`):** Sticky `3.5rem` (56px) white header (`top-0 z-30`, `1px` bottom border) over a `1.5rem` vertical stack: bordered title + action bar, segmented filter track + `18rem` (`288px`) search input, `overflow-x-auto` ruled table, and 2-column (`640px+`) patient summary sheet. Secondary columns (`Directions` at `640px`, `Latest document` at `768px`) collapse on narrow screens.

## Elevation & Depth

Hierarchy comes from **tonal paper layering and 1px Warm Stone hairlines** (`border`), keeping clinical rosters flat. Shadows are tinted with Deep Clinical Navy (`rgb(16, 42, 63)`) and appear only on the sign-in sheet and interactive controls.

### Shadow Vocabulary
- **Focal Sheet Shadow** (`box-shadow: 0 12px 32px -12px rgba(16, 42, 63, 0.08), 0 2px 6px -2px rgba(16, 42, 63, 0.04)`): Lifts the primary clinician sign-in sheet (`#clinician-signin-sheet`) on `/login`.
- **Control Keycap Shadow** (`box-shadow: 0 1px 2px 0 rgba(16, 42, 63, 0.05)`): Distinguishes text inputs, primary/secondary buttons, and active segmented filter tabs from flat badges.

### Named Rules
**The Flat Ruled Roster Rule.** Data tables, reconciliation preview sheets, patient summary cards, and the sticky workspace header sit completely flat (`box-shadow: none`), structured by `surface`, `surface-subtle`, and `1px` `border` seams.

## Shapes

- **Compact (`sm`, 6px):** Status/allergy chips, role badges, `32px` nav links, `28px` filter tabs, and compact utility/beta buttons.
- **Control (`md`, 8px):** `36px–40px` primary/secondary buttons, text/search inputs, alert banners, and segmented filter tracks.
- **Sheet (`lg`, 12px):** Sign-in sheet, ruled table containers, and summary panels (`overflow: hidden` clips internal header/footer bands cleanly to the `1px` perimeter).
- **Unboxed Brand Mark:** `ZenithLogo` (`frontend/src/components/brand/ZenithLogo.tsx`) renders a rounded cross (`rx="14"` on `560×560` viewBox) with a negative-space mountain ridge directly on header surfaces—never enclosed in a tile, circle, or border.

## Components

Interactive controls use crisp `1px` borders, compact heights (`28px–40px`), `160ms` transitions, and a `2px solid` `teal` (`2px` offset) `:focus-visible` outline.

### Buttons
- **Shape:** `md` (8px) radius at `36px` (workspace) or `40px` (sign-in submit); `sm` (6px) radius at `32px` for compact utility, logout, and beta preset buttons.
- **Primary:** `teal` fill, `surface` text (`0.875rem`, 600 weight), Control Keycap Shadow; shifts to `teal-hover` on hover and `teal-active` on press.
- **Secondary & Session Logout:** `surface` fill, `1px` `border-strong` stroke, `ink` text (`500` weight), shifting to `ink-secondary` border and `surface-subtle` fill on hover. The isolated header `Logout` button shifts on hover to `danger-tint` fill and `danger` border/ink.

### Chips
- **Style:** `sm` (6px) radius, `2px 8px`–`2px 10px` padding, `0.75rem` text with `13px–14px` filled semantic icons.
- **State:** `Verified` / `Recorded` uses borderless `teal-tint` + `teal-ink` (`500` weight); `Allergy hold` / `Safety hold` / `Beta` uses `coral-tint` + `1px` `coral-border` + `coral` (`600` weight); `Needs review` and neutral metadata use `surface-subtle` + `1px` `border-strong`.

### Cards / Containers
- **Corner & Border:** `lg` (12px) radius, `1px` `border` perimeter and `divide-y` row seams, `overflow: hidden`.
- **Background & Padding:** `surface` body with `surface-subtle` bands; `20px` padding on summary sheets and table gutters, `24px–32px` on the sign-in sheet. Flat across workspaces; Focal Sheet Shadow on `/login` sign-in card only.

### Inputs / Fields
- **Style:** `40px` auth and `36px` search inputs, `md` (8px) radius, `surface` fill, `1px` `border-strong` stroke, `ink` text, `ink-muted` placeholder, `teal` caret, Control Keycap Shadow.
- **Focus & States:** Border shifts to `ink-secondary` on hover and `teal` on focus; disabled uses `surface-subtle` at `70%` opacity; errors show in a `danger-tint` / `danger-border` `role="alert"` banner.

### Navigation
- **Workspace Bar & Filter Track:** Sticky `56px` `surface` header with naked `24px` `ZenithLogo` + wordmark, `1px × 20px` divider, `32px` pill links (`ink-secondary` inactive, `teal-tint` + `teal-ink` active), practitioner identity + role badge, and left-bordered `Logout`. Segmented filters sit in a `4px`-padded `surface-subtle` track (`md` radius) with `28px` tabs lifting onto `surface` when active.

### Recessed Sandbox Preset Bar
- **Signature Pattern:** On `/login`, sandbox role presets (`Demo Physician`, `Demo Nurse`, `Demo Admin`) sit in a `surface-subtle` footer band beneath a `1px` `border` seam with a `14px` `coral` `Flask` icon, `Beta` chip, and `32px` bordered `surface` buttons (`teal-tint` / `teal-ink` on hover).

## Do's and Don'ts

### Do:
- **Do** render `ZenithLogo` naked directly on `canvas` or `surface` headers without any enclosing tile, circle, or border.
- **Do** pair `surface` work sheets with `canvas` page grounds, `surface-subtle` recessed bands, and `1px` `border` hairlines.
- **Do** reserve `coral` on `coral-tint` exclusively for allergy holds, safety warnings, compliance locks, and sandbox `Beta` markers.
- **Do** apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to every table, MRN, date of birth, timestamp, count, and page citation.
- **Do** write calm, plain clinical English (`Patients`, `Audit Log`, `Allergy hold`, `Import patient record`) and label synthetic sample data transparently (`synthetic`).

### Don't:
- **Don't** enclose the Zenith cross mark inside a rounded square app-icon box, pill container, or drop-shadowed badge.
- **Don't** elevate sandbox or demo-role shortcuts to primary `teal` buttons or place them above clinician credential fields.
- **Don't** add uppercase tracked-out eyebrow kickers, split-screen marketing hero copy, or engineering/AI buzzwords (`FHIR R4`, `RAG`, `JWT`, `SMART`, `LLM`) to clinician-facing labels.
- **Don't** apply floating drop shadows to data tables, patient summary panels, or workspace headers—keep clinical rosters flat and hairline-ruled.
- **Don't** fabricate hospital customer logos, clinical trial statistics, or compliance certification badges (`HIPAA Certified`, `SOC 2`).
