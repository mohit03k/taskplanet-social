---
name: TaskPlanet Social
description: A friendly community feed with warm surfaces and coral actions.
colors:
  accent: "#e51d4e"
  accent-hover: "#c91443"
  accent-soft: "#fff0f3"
  coral: "#ff385c"
  text: "#222222"
  muted: "#6a6a6a"
  line: "#ebe8e5"
  surface: "#ffffff"
  surface-soft: "#f7f6f4"
  canvas: "#faf9f7"
  error: "#a12622"
typography:
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
  headline:
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.3
  post:
    fontSize: "15px"
    lineHeight: 1.8
  title:
    fontSize: "18px"
    fontWeight: 550
  author:
    fontSize: "14px"
    fontWeight: 600
  label:
    fontSize: "13px"
    fontWeight: 600
rounded:
  card: "16px"
  inset: "12px"
  button: "24px"
  search: "30px"
  utility: "8px"
  avatar: "50%"
spacing:
  compact: "8px"
  control: "12px"
  inset: "16px"
  mobile-card: "20px"
  card: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "12px 22px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-primary-disabled:
    backgroundColor: "#ebe7e3"
    textColor: "#77706a"
  filter:
    textColor: "#5c5650"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  filter-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.surface}"
  post-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "24px 24px 0"
  composer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "22px 24px 16px"
  search:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.search}"
    height: "48px"
    padding: "5px 6px 5px 21px"
---

# Design System: TaskPlanet Social

## Overview

**Creative North Star: "The Welcoming Community"**

TaskPlanet uses a warm light canvas, charcoal text, coral actions, generous spacing, and rounded controls around a centered social feed.

The task-oriented interface uses the platform system sans stack for reading, writing, and responding. Horizontal desktop navigation and compact mobile navigation keep community, saved posts, and profiles reachable. Sample content and local React state demonstrate the interactions; changes reset on refresh.

**Key Characteristics:**
- Warm white surfaces with coral actions and charcoal reading text.
- One centered reading column with rounded cards and pill controls.
- Immediate local feedback for publishing, likes, saves, and comments.

This document records source styles in `frontend/src/index.css`, `frontend/src/App.css`, and the React components. Browser verification was blocked by the environment; these are source-derived observations, not verified rendered measurements. The North Star name is documentation shorthand for the approved direction.

## Colors

A restrained warm-neutral palette leaves the coral action color easy to recognize.

### Primary

- **Action Coral** (`accent`): primary publish controls, navigation selection, likes, saved states, carets, and focus outlines.
- **Deep Coral** (`accent-hover`): enabled primary-button hover.
- **Coral Tint** (`accent-soft`): notices, liked controls, and small heart backgrounds.
- **Reference Coral** (`coral`): declared in the source palette but currently unused by component styles; it does not replace the action color.

### Neutral

- **Charcoal** (`text`): primary text and selected filter backgrounds.
- **Quiet Gray** (`muted`): metadata and supporting labels.
- **Warm Divider** (`line`): card borders and structural separators.
- **White** (`surface`): cards and header; **Warm Inset** (`surface-soft`): composer input and comment bubbles; **Warm Canvas** (`canvas`): page background.
- **Error Red** (`error`): composer validation messages. Selection uses #ffdce4 with charcoal text. Avatar fills use sand (#eee8e2), sage (#e5ebe2), peach (#f7e8d9), and rose (#f6e4e9); the legacy `avatar-blue` class now renders sand.

## Typography

**Body Font:** the system sans stack in frontmatter, inherited by buttons and fields. The app uses system fonts without external font downloads. There is no fixed modular type scale and no display or monospace role.

### Hierarchy

- **Headline:** page heading uses the headline token; mobile reduces size to 27px.
- **Title:** feed and comment section headings use the title token. Profile names use 24px/600; empty-state headings use 22px/550.
- **Body:** post text uses the post token and #3f3f3f; mobile uses 14px with the same line-height. Supporting prose commonly uses 14px/1.6–1.7. Composer text uses 16px/1.6.
- **Label:** primary buttons use the label token. Author names use the author token. Metadata is 12px/1.5, becoming 11px on mobile; small auxiliary labels range from 10px to 12px.
- Post times, engagement counts, and profile statistics use tabular numerals. Headings balance wrapping; prose uses pretty wrapping. Long post and comment text preserves line breaks and wraps anywhere.

## Layout

The desktop header has a maximum width of 1180px, padding of 24px 40px 18px, and three grid columns (`1fr minmax(250px, 420px) 1fr`) with a 32px gap. Navigation sits beneath it. The main column uses `width: min(100% - 40px, 720px)`, centered with 36px top padding. Post gaps are 24px; composer and post interiors follow the component tokens. Spacing is contextual rather than a strict mathematical scale.

At a maximum width of 900px, header side padding becomes 24px and the grid uses `1fr minmax(220px, 360px) auto`, with 20px gaps; account text disappears. At 640px, search occupies a second header row, desktop navigation disappears, and a fixed four-column bottom navigation appears. Main width becomes `calc(100% - 32px)` with 27px top padding and `calc(78px + env(safe-area-inset-bottom))` bottom padding. The bottom navigation also includes the safe-area inset. The community strip stacks and its buttons wrap.

Mobile composer padding is 18px 16px 13px; post padding is 20px 16px 0; post gaps are 20px. Search and comment input text becomes 16px. Public badges, feed sort text, and redundant post-public text disappear. At 380px, auxiliary composer tools and profile membership text disappear and header side padding becomes 16px. Body minimum width is 320px.

## Elevation & Depth

Cards are flat white surfaces separated from the warm canvas by 1px borders. Shadows are limited to search and temporary overlays.

**Shadow Vocabulary:**

- `0 2px 5px #22222206`: search field.
- `0 2px 8px #2222`: selected-image removal control.
- `0 8px 25px #2222`: expanded liker list.

No CSS transitions or animations are defined. View changes and feedback update immediately; scrolling uses the browser's default behavior.

## Shapes

Cards use the card radius; input wells, comment bubbles, and images use the inset radius. Primary buttons and filters use the button radius. Search uses its own larger radius. Avatars are circular, with 30px, 44px, and 88px variants; large profile avatars have a 5px white border. Account and community controls use 28px and 25px radii respectively. Borders are generally 1px. Profile cards clip their cover; post imagery uses a 25:13 aspect ratio and `object-fit: contain`.

## Components

**Buttons — rounded and direct.** Primary controls use the primary token, a minimum height of 44px, and the documented hover and disabled colors. Icon buttons are circular with a 36px minimum; disabled icon controls use .4 opacity. Photo controls receive a coral tint on enabled hover. No separate pressed-animation style exists.

**Inputs — quiet inset surfaces.** Search is a bordered pill with a coral circular search symbol. Composer textarea sits in a warm inset and supports vertical resizing from a 66px minimum to a 350px maximum (64px minimum on mobile). Comment input is a bordered warm pill. All fields have explicit labels, including visually hidden labels where appropriate. Search and composer containers use a 2px coral outline with 2px offset on focus within; other interactive elements use a 2px outline with 4px offset on keyboard focus. Composer errors are inline red alerts; there is no generic invalid-field border state.

**Navigation — horizontal and recognizable.** Desktop buttons use muted labels, a 55px minimum height, and a coral 2px lower border when current. Hover makes text charcoal. Mobile uses four icon-and-label buttons with a 47px minimum height; current items are coral. Active destinations expose `aria-current`.

**Chips — compact selection.** Filters have 42px minimum height, a warm border, and charcoal fill with white text when selected. Unselected hover uses #f0ede9. Profile shortcuts pair a small avatar and name in a white bordered pill. Filters expose `aria-pressed`.

**Cards — readable social units.** Post cards place author identity above text and optional contained imagery, then engagement counts and bordered pill actions. Likes and saved states use coral and accessible pressed states. A native details control reveals the liker list. Comment cards use warm inset bubbles. Profile cards use a 132px peach cover and an overlapping large avatar.

**Composer — the signature interaction.** Author context leads into the warm text well, optional image preview, and divided footer with photo tools and the publish control at the lower right. Publishing requires text or an image and is disabled while the image is being read. Accepted files are JPG, PNG, WebP, and GIF up to 5 MB. Selected images can be removed; submission inserts a local post and emits a demo notice. Feedback is exposed through status or alert semantics.

## Do's and Don'ts

### Do:

- **Do** use #e51d4e for primary actions and #c91443 for their hover state.
- **Do** keep the feed within 720px and use the existing 640px mobile breakpoint.
- **Do** preserve visible 2px coral keyboard focus outlines and native semantic controls.
- **Do** retain the visible demo-state notice and system sans typography.

### Don't:

- **Don't** introduce a dark navigation rail or colored hero banner.
- **Don't** introduce third-party branding or proprietary assets without permission.
- **Don't** describe local sample interactions as persistent or authenticated production behavior.
- **Don't** add decorative motion where the source has no transitions or animations.
