---
name: Christmas Factory
description: One family Christmas, many parcels — a shared wrapping ritual with a personal theme per invite.
modes:
  landing: Persuade
  invite: Experience
  organizer: Operate
colors:
  holly-red: "#a3172b"
  holly-red-deep: "#7f1022"
  pine: "#1d4a37"
  pine-deep: "#10291f"
  gold-ribbon: "#d6a73e"
  cream-paper: "#fbf5ea"
  tissue: "#f5ead7"
  ink: "#2b1b15"
  muted: "#5f4a3e"
  rule: "#dfd1bf"
  theme-recipe-twine: "#b31d34"
  theme-recipe-pine: "#1d4a37"
  theme-recipe-card: "#fffdf6"
  theme-recipe-rule: "#d7e3ef"
  theme-recipe-margin: "rgba(163, 23, 43, .35)"
  theme-match-pitch: "#14532f"
  theme-match-pitch-deep: "#0e3d23"
  theme-match-scarf: "#a3172b"
  theme-match-ticket: "#fdf6e7"
  theme-match-cream: "#f6e7c8"
  theme-quest-starlight: "#ffd873"
  theme-quest-night: "#1d2a5e"
  theme-quest-night-deep: "#0e1738"
  theme-quest-border: "#44529e"
  theme-quest-ink: "#e7e4f5"
  theme-quest-heading: "#f6ecd4"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "17px"
    lineHeight: 1.5
  hand:
    fontFamily: "Caveat, 'Segoe Print', cursive"
rounded:
  card: "10px"
  index-card: "6px"
  ticket: "12px"
  quest: "14px"
  pill: "999px"
spacing:
  section: "clamp(32px, 7vw, 62px)"
  card-pad: "clamp(18px, 4vw, 30px)"
  gutter: "clamp(18px, 5vw, 44px)"
components:
  parcel-stage:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.cream-paper}"
    rounded: "{rounded.card}"
  btn-primary:
    backgroundColor: "{colors.holly-red}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  btn-primary-hover:
    backgroundColor: "{colors.holly-red-deep}"
  family-strip:
    backgroundColor: "{colors.holly-red}"
    textColor: "#ffffff"
    rounded: "{rounded.card}"
    padding: "18px"
  recipe-index-card:
    backgroundColor: "{colors.theme-recipe-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.index-card}"
  match-ticket-stub:
    backgroundColor: "{colors.theme-match-ticket}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
  quest-log-entry:
    backgroundColor: "{colors.theme-quest-night}"
    textColor: "{colors.theme-quest-ink}"
    rounded: "{rounded.quest}"
---

# Design System: Christmas Factory

## Overview

**Creative North Star: "One family Christmas, wrapped for each person."**

Every surface is a present. The landing page (Persuade mode) sells the ritual with a wrapped-gift hero. The invite (Experience mode) lets the artifact lead: chrome recedes, the parcel and its contents carry the page. The organizer view (Operate mode) stays precise and familiar.

Each invite picks one personal theme from interests the organizer recorded — recipe book, match-day ticket, holiday quest, or the classic parcel fallback — but every invite shares one family identity: the same parcel ritual, the same fonts, and the same red "who's coming" family strip, so seven invites read as one gathering, not seven letters.

**Key Characteristics:**
- Paper, twine, and ink textures; no glassmorphism, no gradients-for-gradient's-sake outside paper shading.
- Theme is structural (card shapes, dividers, typography), not a color filter over one template.
- Emoji never carry meaning alone; station headings use real icons.

## Colors

Warm holiday paper palette; one red, one pine, one gold, plus one token set per personal theme (`--th-*` in `app/globals.css`, normative in frontmatter above).

### Primary
- **Holly Red** (#a3172b): actions, the family strip, festive card tops.
- **Pine** (#1d4a37): stage backgrounds, success, checked states.
- **Gold Ribbon** (#d6a73e): eyebrows on dark stages, parcel ribbon.

### Neutral
- **Cream Paper** (#fbf5ea) page ground, **Tissue** (#f5ead7) inner panels, **Ink** (#2b1b15) text, **Rule** (#dfd1bf) hairlines.

### Theme sets
- **Recipe** (baking interests): twine red #b31d34, pine #1d4a37, index-card #fffdf6, ruled-line blue #d7e3ef, margin red at 35%.
- **Match day** (football and sport): pitch #14532f, scarf red #a3172b, ticket stock #fdf6e7, cream #f6e7c8 on dark.
- **Quest** (anime and games): starlight #ffd873, night #1d2a5e to #0e1738, border #44529e, ink #e7e4f5.
- **Parcel** (fallback): the shared Primary set only.

**The One Family Rule.** The family strip is holly red on every theme; it is the shared table and never takes on personal colors.

## Typography

**Display / Body / Hand Fonts:** Fraunces (display), Work Sans (body), Caveat (handwritten notes and recipe headings).

### Hierarchy
- **Display** (Fraunces 600, tight tracking): hero and greeting names, italic for names.
- **Headline** (Fraunces 600): section headings; recipe overrides to Caveat, match day overrides to Work Sans 800 uppercase.
- **Body** (Work Sans 400, 17px/1.5): everything else.
- **Label** (Work Sans 700, .78rem, .12em tracking, uppercase): eyebrows and kickers.

## Layout

Content column max 1120px with fluid gutters. The invite composes in two columns at ≥1024px: stations in the main column (lead station first, largest), a sticky 330px aside holding RSVP and the family strip. Below that it is one column, aside after the stations. Sections breathe with `clamp()` spacing, never fixed pixels.

## Elevation & Depth

Paper layering, not elevation systems: one soft structural shadow per card (`0 12px 26px -16px` warm-toned), the parcel uses drop-shadow for lift. Quest entries add a 1px starlight outer ring instead of a shadow.

## Shapes

Cards 10px; index cards 6px with a red margin rule; ticket stubs 12px with punched side notches (mask) and a dashed perforation; quest entries 14px with a 1px border. Buttons are pills except inside themes with squared stationery (recipe, match: 6px).

## Components

- **Parcel stage**: the signature component — themed paper, ribbon, and tag; tears open with staggered section entrances, fully reduced-motion safe (instant open).
- **Buttons**: pill, 48px min-height, hover lifts 1px, active scales .97.
- **Family strip**: holly red panel, names and RSVP only — the shared element on every invite.
- **Station sections**: per-theme card shapes (index card, ticket stub, quest log) with themed kickers, dividers, and price tags.

## Do's and Don'ts

- Do keep the family strip identical across themes.
- Do pick themes only from recorded interests; the parcel fallback is deliberate, not a failure.
- Don't use emoji as icons.
- Don't show who gives to whom outside the giver's own sections.
- Don't animate without a reduced-motion fallback.
