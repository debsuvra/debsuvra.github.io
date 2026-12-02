# Phase 6 increment log — Visual refresh and motion

2026-12-02 · Ready for owner review on `modernization/visual-refresh`

The owner asked for a more modern look with richer animation. The [increment contract](../contracts/phase-6-visual-refresh.md) was written before implementation. The Two Instruments structure, content, routes, palette, typefaces and both figure models are unchanged.

## Changes

- **Foundation** (`src/styles/global.css`): easing and duration tokens. A shared `rise` entrance (opacity, translate and blur) and a `draw-rule` accent. One reduced-motion rule cancels every decorative animation and transition. The system monospace stack now includes Menlo and Cascadia, so Chromium on macOS no longer falls back to Courier. Selection colour and glow and shadow tokens are defined for both themes.
- **Header** (`src/layouts/SiteLayout.astro`): translucent, blurred and sticky above 500 px; it scrolls with the page on phones. Anchored headings get matching scroll margins. Hover underlines grow from the left. The current-section indicator morphs between pages as a named view transition. The wordmark cells assemble on load and rotate on hover. The theme control is now a pill. Changing the theme reveals the new palette as a circle growing from the control, using the View Transitions API. Without that API, during a route transition, or with reduced motion, the theme changes instantly.
- **Route transitions**: the outgoing page fades and lifts in 140 ms. The incoming page sharpens from a slight blur over 380 ms, keeping the Phase 2 directions (vertical for Science, horizontal for Engineering).
- **Homepage** (`TwoInstruments.astro`, `HomeInstrument.astro`, `homepage.css`):
  - The headline enters line by line. The second line is a teal-to-copper gradient with one sheen; forced-colours mode falls back to solid text.
  - A static ambient glow and a masked dot grid sit behind the masthead.
  - The branch links are now equal-weight pills with a rising fill and an arrow nudge.
  - Figure cards have rounded screens, lift and a branch-coloured glow on hover, and a pointer spotlight that brightens the grid. Each figure gets a one-time scan reveal when it first enters view.
  - Figures now play by default when motion is allowed. The control is a Play/Pause pill with a morphing icon, and a pause is remembered for the browser session (`sessionStorage`).
  - The figure models and offscreen, hidden-tab and route-change suspension are unchanged. The canvas task labels use the same monospace stack.
- **Branch, category, About, Search and 404** (`editorial.css`, `search.astro`): headings rise and the accent rule draws in. Index rows are numbered, stagger in and are clickable across the full row, with a tinted hover and a sliding arrow. The search field and button are rounded, with a focus halo.
- **Entry pages** (`EntryLayout.astro`, `article.css`): a scroll-driven reading-progress bar appears where `animation-timeline` is supported. The outline marks the section currently in view and keeps a clicked link marked until the reader scrolls away. The header elements stagger in.
- **Checks**: `scripts/check-release.mjs` fails if minification folds `animation-timeline` into the `animation` shorthand. Lightning CSS did this during development, and browsers then drop the whole declaration. `tests/e2e/site.spec.ts` replaces the opt-in play test with autoplay, offscreen, pause and session-persistence checks. It adds checks for reduced motion (no running animations, opaque headline, no reveal), the theme reveal (the `<html>` capture is named `root` during the switch, with no page errors), the section indicator, and the sticky header with anchors, outline marking and reading progress (desktop).

## Verification

With Node 24.23.0 and npm 11.21.3, all of the following passed: Astro type checks (0 diagnostics), the 15 unit and numerical tests, the content fixtures, the offline build (13 pages indexed) and the release checks. The new stylesheet guard fails when the shorthand is folded back in. Playwright ran 43 desktop and mobile Chromium tests (passed) plus 1 desktop-only test, which is skipped on mobile by design.

Production smoke checks passed in desktop and mobile Chromium 159 and mobile WebKit 27.2. Local Firefox again failed before navigation because it could not create its profile; CI runs Firefox. The smoke checks use reduced motion, so the full-motion path was also exercised in WebKit on desktop and iPhone 14 (autoplay, theme reveal, three route transitions): no page errors and no horizontal overflow.

Repeated theme changes during route transitions produced no unhandled rejections. Two defects found during development are fixed and covered by tests:

- Astro names the `<html>` capture after its transition scope, so the theme reveal initially had no `root` pseudo-element and ended after about 50 ms.
- A theme transition could skip Astro's route transition and leave its `ready` promise rejected.

## Visual evidence

Before and after, desktop light and dark and Pixel 7, inspected at 1440 × 1000 and on mobile:

- [Homepage, light](../../docs/evidence/phase-6-visual-refresh/home-desktop-light.jpg), [dark](../../docs/evidence/phase-6-visual-refresh/home-desktop-dark.jpg) and [mobile](../../docs/evidence/phase-6-visual-refresh/home-mobile-light.jpg)
- [Figure hover with the pointer spotlight](../../docs/evidence/phase-6-visual-refresh/instrument-hover.jpg)
- [Circular theme reveal mid-transition](../../docs/evidence/phase-6-visual-refresh/theme-reveal.jpg)

Local-only captures of the branch, entry and row-hover states and a 20-second motion recording (`motion-tour.webm`) are in `artifacts/phase-6/`.

## Remaining issues

- Figure autoplay changes the Phase 2 default, which was opt-in play. It meets WCAG 2.2.2 through the adjacent Pause control and is off under reduced motion. The owner should confirm the new default.
- Lighthouse was not re-run for this increment. The change adds CSS and two small scripts, with no new fonts or dependencies. Run the Phase 5 Lighthouse protocol before the next publish.
- The `motion` package is no longer imported because CSS now handles the homepage entrance. Removing it from `package.json` is a separate dependency change.
- Manual screen-reader and 200% zoom checks were not repeated. Accessible names, roles and focus order are unchanged and covered by the existing tests.

## Next approval

Owner review of the pull request and screenshots, then merge. Publishing to GitHub Pages remains a separate manual dispatch that requires owner approval.
