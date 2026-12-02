# Phase 6 increment — Visual refresh and motion

2026-12-02 · Requested by the owner: "ensure that it looks modern enough with swanky animations"

This increment refines the approved Two Instruments design. It keeps the page structure, branch colours, typefaces, content, routes and both procedural figure models. Any change to the selected concept or information architecture needs a separate review.

## In scope

- Motion tokens (easing and durations) and one reduced-motion rule that covers every decorative animation.
- A translucent sticky header on wider screens, animated link underlines, an active-section indicator that moves between pages, a wordmark micro-interaction, a pill-style theme control and a circular theme reveal where the View Transitions API is available.
- Homepage: staggered headline reveal, a teal-to-copper gradient on the second line, a static ambient glow, equal pill-style branch links, and instrument cards with hover lift, a pointer spotlight and a one-time scan reveal. The figures start playing when motion is allowed, and the visible Pause control is remembered for the session.
- Branch, category, About, Search and 404 pages: heading reveal, an animated accent rule and staggered index rows that are fully clickable, with numbered labels and hover arrows.
- Entry pages: reading-progress bar driven by the scroll position (progressive enhancement) and an outline that highlights the current section.
- Smoother branch-specific page transitions and a system monospace stack that avoids the Courier fallback.

## Out of scope

New content, new dependencies or fonts, changes to the nematic solver or experiment UI, Pages settings, deployment, DNS and the personal sites.

## Acceptance

1. `astro check`, unit and numerical tests, content fixtures, build, release checks and all desktop and mobile Playwright tests pass, with tests updated only where the requested behaviour changes (figure autoplay).
2. With `prefers-reduced-motion: reduce`, content is fully visible at first paint, no decorative animation runs, figures stay static and the play control stays hidden.
3. Without JavaScript, every heading, figure fallback and link is visible and usable. No content depends on script to become visible.
4. Figures still stop offscreen, in hidden tabs and after a route change, and Pause stops them immediately. Animated properties are limited to transform, opacity, filter, clip-path and colours.
5. No horizontal overflow at 360 px. The short-viewport navigation test still passes. Anchored headings are not hidden under the sticky header.
6. Text and focus contrast in both themes is no lower than the release palette. Gradient text falls back to solid colour in forced-colours mode.
7. Visual inspection of desktop light and dark and mobile screenshots before and after the change, with the evidence recorded in the increment log.

## Approval gate

The owner reviews the pull request and screenshots before merge. Merging to `main` doesn't publish. Publishing still requires a separate manual dispatch approved by the owner.
