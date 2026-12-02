# Phase 7 increment log — Two ways of seeing

2026-12-02 · Ready for owner review on `modernization/two-ways-of-seeing`

The owner ran the frontend-design review without a brief. Claude found that the Phase 6 look matched common generated-design defaults:

- a cream background with a condensed display serif and a copper accent;
- an all-caps monospace eyebrow and a gradient italic line;
- pill buttons with arrows, a glow and a dot grid;
- numbered rows for content that isn't a sequence.

Claude proposed "Two ways of seeing" with a standalone preview. The owner approved it ("Go ahead"). The [increment contract](../contracts/phase-7-two-ways-of-seeing.md) was written before implementation, with numerical references and tolerances. The local preview is kept at `artifacts/phase-7/proposal-preview.html`.

## Changes

- **Tokens and type** (`src/styles/global.css`, `public/fonts/`).
  - The light theme is glass (`#eceeec`) with black text. Science uses sensitive-tint magenta (`#a1306c`) and Engineering uses temper bronze (`#855210`).
  - The dark theme is pure black, which is extinction between crossed polarizers. Science is `#ee8dc0` and Engineering is `#f0a050`.
  - STIX Two Text is used for headings and reading text, and B612 for navigation, controls and labels. Both are self-hosted Google Fonts subsets (STIX Latin, Greek and Latin italic; B612 400 and 700) with their OFL licences.
  - Geist and Instrument Serif and their licences are removed.
  - Shared tokens set the control border and focus colour. The figure backgrounds are tokens, and a unit test keeps them in step with the TypeScript figure palettes.
- **Header and footer** (`SiteLayout.astro`). The wordmark is the name in STIX Two and the symbol is gone. The header is solid and sticky, without blur. The theme control is rectangular. The current-section bar still moves between pages. The social preview alt text now describes the new figures. An inline `js` class lets JavaScript readers see live figures instead of stills, and it is restored after each route swap.
- **Homepage** (`TwoInstruments.astro`, `OpticsFigure.astro`, `TilesFigure.astro`, `homepage.css`).
  - The approved headline is split across the two columns, one line per branch.
  - The **Science** figure is a polarized-light texture of a fixed analytic director field with seven +½ and seven −½ defects (`src/lib/optics.ts`). The light theme shows crossed polarizers with a full-wave plate, labelled "simplified colours". The dark theme shows crossed polarizers on black. Headless director lines and the defect signs are a static SVG layer. A labelled slider (0–179°, with spoken value text) and mouse movement set the polarizer angle. The P and A glyph turns with the angle.
  - The **Engineering** figure is a schematic tiled matrix multiply (`src/lib/tiles.ts`): 108 output tiles in waves of 10, with the active bands of A and B highlighted. The light theme uses steel temper colours and the dark theme uses forge glow.
  - Captions say only what the cited sources support. Featured links come from published content: the experiment, the project guide and both branch indexes.
  - A "Recently published" list shows the three newest entries.
  - The eyebrow, gradient line, glow, dot grid, pills and arrows are removed.
- **Motion** (`src/lib/figure-loop.ts`).
  - On first view, the Science field rises from extinction to full birefringence in 1.4 s while the polarizers turn 30°. The Engineering grid starts empty and runs its first wave.
  - After the entrance, the polarizers turn at 6° s⁻¹ and the waves continue.
  - Pause is remembered for the session. Moving the slider pauses without remembering.
  - Figures stop offscreen, in hidden tabs and on route changes. They repaint on theme changes even while paused, and stay still under reduced motion.
  - Route transitions keep their directions but drop the blur. The theme reveal is unchanged.
  - Removed: the heading rise, rule drawing, staggered rows, sheen, card lift, spotlight, scan and wordmark animation.
- **Static frames** (`src/lib/png.ts`, `src/pages/figures/[still].png.ts`). At build time the Science texture is rendered from the same model to 160 × 120 PNGs: `optics-plate.png` at 18 KB and `optics-crossed.png` at 22 KB. The tile schedule is drawn as an inline SVG with both theme colours on each shape. Without JavaScript, every figure, caption and link is present.
- **Other pages** (`editorial.css`, `article.css`, `search.astro`, `404.astro`).
  - Headings use STIX Two and close with a rule in the branch colour.
  - Index rows have no numbers or arrows, and the whole row is clickable.
  - Running text is limited to a 38rem measure, while experiments and tables keep the full column.
  - Labels are sentence case in B612. Search controls use a 4px radius.
  - The 404 branch links use their branch colours.
- **Nematic experiment.** Colours only:
  - the panel is black;
  - director lines and traces are `#efe9da`;
  - +½ markers are `#edbb45` and −½ markers are `#8fb0ff`;
  - controls use B612.
  No solver, behaviour or layout changes.
- **Concept routes** (development only). The Phase 1 Two Instruments prototype moved to `ConceptTwoInstruments.astro` with its stylesheet copied to `concept-two-instruments.css`. Its figure model moved to `src/lib/concept-figures.ts`. The prototypes now render in the new tokens.
- **Favicon** (`public/favicon.png`). After the first review, the owner asked for a new favicon and the contract was amended. It is the "&" of Lab & Forge, in STIX Two Text 600, white on a `#a1306c` tile with a 12px radius, at 64 × 64. Candidates on magenta, black and glass tiles were compared at 16, 32 and 64 px on light and dark browser tab bars. Only the magenta tile stayed distinct on both.
- **Social preview.** `public/social/lab-and-forge.png` was regenerated from the homepage at 1200 × 630, using the light theme with reduced motion and with the navigation and controls hidden.
- **Checks.**
  - `scripts/check-release.mjs` now requires the figure stills and the font licences. It also checks that every `url()` in the built CSS resolves; a removed font file was confirmed to fail this check.
  - `scripts/smoke-release.mjs` follows the new branch link.
  - New tests: `tests/numerical/optics.test.ts` and `tests/unit/tiles.test.ts`.
  - `tests/e2e/site.spec.ts` was updated only where behaviour changed: branch-link names, figure button names, the offscreen scroll direction, the reduced-motion and no-JavaScript figure checks, and a new test for the slider, pause and theme repaint.

## Numerical verification

The tolerances were fixed in the contract before implementation.

| Check | Reference | Result |
| --- | --- | --- |
| Winding of 2θ around each of the 14 defects (radius 0.01) | 2π·2k | Within 1e-6 for all |
| Net winding around all defects | 0 | Within 1e-6 |
| Crossed polarizers: extinction, range and maximum | Extinction where the director is parallel to the polarizer or analyzer ([DoITPoMS](https://doitpoms.ac.uk/tlplib/liquid_crystals/observing_defects.php)) | Pass |
| Full-wave plate sign | Addition when parallel to the slow axis, subtraction when perpendicular ([Evident Scientific](https://evidentscientific.com/en/microscope-resource/knowledge-hub/techniques/polarized/firstorderplate)) | Pass |
| Brush rotation for a 10° polarizer turn | δ/k, so +20° for +½ and −20° for −½ ([Lydon, Gleeson and Jull 2017](https://doi.org/10.1080/02678292.2017.1336580), §4, Fig. 18) | Largest deviation 0.22° at radius 0.001, within the 0.5° tolerance |
| Tile schedule: each tile computed once, at most 10 running, ⌈108/10⌉ = 11 waves, periodic | [NVIDIA matrix multiplication background](https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html), wave quantization | Pass |

**Amendment.** At the contract's original radius of 0.005, the brush-rotation deviation reached 1.06°. The deviation scaled with the radius: 0.44° at 0.002 and 0.22° at 0.001. That matches the O(r·|∇θ|) contribution of neighbouring defects. The measurement radius became 0.001 and the tolerance was not changed. The contract records the amendment.

Lydon, Gleeson and Jull (accepted manuscript, [White Rose eprint 117213](https://eprints.whiterose.ac.uk/117213/), p. 11) state that for s = +½ "the rate of rotation of the brush pattern is twice that of the rate of rotation of the polars – and both rotate in the same sense", and that the rate is ±1/s in general. The homepage caption makes the same claim.

## Verification

All of the following passed with Node 24.23.0 and npm 11.21.3:

- `astro check`: 0 errors, 0 warnings and 0 hints in 55 files;
- 57 unit and numerical tests in 4 files;
- the content fixtures;
- the offline build, with 13 pages indexed;
- the release checks.

Playwright passed 45 desktop and mobile Chromium tests and skipped 1, the desktop-only header test, on mobile by design.

The production smoke checks were run against the preview build. They passed in Chromium 159 on desktop and mobile and in mobile WebKit 27.2. Local Firefox again failed to create its profile before navigation; CI runs Firefox.

The smoke checks use reduced motion, so the full-motion path was also exercised in WebKit on desktop and on an iPhone 14 profile. Both figures played, the theme changed and two route transitions plus back navigation completed. There were no page errors and no horizontal overflow.

A Chromium probe recorded the entrance. In the dark theme, the mean pixel brightness of the Science field was 0, 30, 86, 208, 300 and 312 at 0, 150, 300, 600, 1000 and 1600 ms, while the polarizer angle turned from 50° to 21°. The pointer set 90° at the centre of the field and 45° at a quarter of its width.

**Lighthouse.** Lighthouse 13.6.0 used the Phase 5 settings: the mobile form factor, simulated throttling, three runs per route and the median. It ran against the production preview build in Chrome for Testing 159.

The first pass scored 100 everywhere except three routes. The project scored 99, the experiment 98 and Search 98. Each lost points to a layout shift when the web fonts finished loading: CLS was 0.065, 0.091 and 0.085.

The layout now preloads the two main faces, `stix-two-text.woff2` and `b612.woff2`. The re-run results:

| Route | Performance | Accessibility | Best practices | SEO | FCP and LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 |
| Engineering | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 |
| TensorFlow project | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 |
| Science | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 |
| Nematic experiment | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 |
| Search | 99 | 100 | 100 | 100 | 0.75 s | 0 ms | 0.076 |

The Search shift remained in two of three runs with no font attributed. It most likely comes from the search form, which stays hidden until JavaScript loads. Phase 5 recorded the same 99 with a CLS of 0.083. The search button now uses the preloaded regular weight, which made no measurable difference. The reports are in `artifacts/phase-7/lighthouse/`, `lighthouse-preload/` and `lighthouse-search/`, with medians in `artifacts/phase-7/*summary.tsv`.

Contrast, WCAG ratio against the page background:

| Token | Light | Dark |
| --- | --- | --- |
| Text | 18.01 | 17.97 |
| Muted text | 6.71 | 8.94 |
| Science | 5.71 | 9.21 |
| Engineering | 5.61 | 9.85 |
| Control borders | 3.27 | 4.73 |
| Focus outline | 5.85 | 10.71 |

White figure labels on their 62% black backing measure at least 7.0 over every texture colour. Forced-colours mode was inspected: text, links, controls and the figure frames use system colours.

## Visual evidence

All captures were inspected at 1440 × 1000 and on a Pixel 7. The Phase 6 homepage evidence is the "before" state for the homepage.

- Homepage while playing: [light](../../docs/evidence/phase-7-two-ways-of-seeing/home-desktop-light.jpg), [dark](../../docs/evidence/phase-7-two-ways-of-seeing/home-desktop-dark.jpg) and [mobile](../../docs/evidence/phase-7-two-ways-of-seeing/home-mobile-light.jpg).
- [Entrance at 330 ms, dark](../../docs/evidence/phase-7-two-ways-of-seeing/entrance-dark.jpg), [no JavaScript, dark](../../docs/evidence/phase-7-two-ways-of-seeing/home-no-javascript-dark.jpg) and [forced colours](../../docs/evidence/phase-7-two-ways-of-seeing/home-forced-colours.jpg).
- Science branch: [before](../../docs/evidence/phase-7-two-ways-of-seeing/before-science-desktop-light.jpg) and [after](../../docs/evidence/phase-7-two-ways-of-seeing/science-desktop-light.jpg).
- Project entry: [before, light](../../docs/evidence/phase-7-two-ways-of-seeing/before-project-desktop-light.jpg) and [after, dark](../../docs/evidence/phase-7-two-ways-of-seeing/project-desktop-dark.jpg).
- [Nematic experiment, dark](../../docs/evidence/phase-7-two-ways-of-seeing/experiment-dark.jpg).

Local-only before and after captures of every page in desktop light, desktop dark and mobile are in `artifacts/phase-7/`.

## Owner decisions after the first review

- 2026-12-02: the owner confirmed that figures play by default when motion is allowed. This resolves the open question from the Phase 6 log.
- 2026-12-02: the owner asked for a new favicon (see Changes).

## Remaining issues

- **Search layout shift.** Search keeps a small layout shift (CLS 0.076). It comes from revealing the form after JavaScript loads and is unchanged since Phase 5. Reserving space for the form would remove it.
- **Build notice.** Vite prints a note that `/figures/*.png` in CSS resolve at runtime. This is expected for public files, and the release check now confirms that they exist.
- **Simplified colours.** The full-wave-plate colours are a stylized three-colour approximation, and the figure label says so.
- **Static figure.** The Science figure shows a fixed field. It does not evolve. The nematic experiment is where the solver runs.
- **Manual accessibility checks.** Screen-reader and 200% zoom checks were not repeated manually. Roles, names and focus order are covered by the tests. The new slider has a programmatic label and spoken value text.
- **Unused dependency.** The `motion` package is still unused. Removing it is a separate dependency change.

## Next approval

The owner reviews the pull request and screenshots, then merges. Publishing to GitHub Pages remains a separate manual dispatch that requires owner approval. The Lighthouse protocol has been run on this revision.

## Follow-up after merge

On 2026-12-02 the owner asked about CodeQL alert #1, "Bad HTML filtering regexp" (`js/bad-tag-filter`, high). The alert dates from the Phase 5 release commit `c06027f`.

The release check empties inline scripts before it scans for links. Its pattern accepted only the end tag `</script>`. Browsers also accept forms like `</script >`, so the check could strip real links between two scripts and miss broken ones. The input is the site's own build output, so the pattern couldn't be exploited. It was a correctness bug.

The fix moves the pattern into `scripts/strip-script-bodies.mjs` and accepts end tags with whitespace or attributes. `tests/unit/release-check.test.ts` covers three variants of the end tag, and the old pattern fails all three. CodeQL runs the default security query suite. The broader security-and-quality suite is not enabled; enabling it would be a repository setting change.

## Release

On 2026-12-02 the owner published the site, running the manual "Publish Lab & Forge" workflow on `main` at `10aab8e`. The [run](https://github.com/debsuvra/debsuvra.github.io/actions/runs/46831037642) started at 07:14:29 UTC and succeeded at 07:15:24 UTC. Pages builds from GitHub Actions and reported `built`.

The release contains this increment (PR #45) and three follow-ups: the release-check fix for CodeQL alert #1 (PR #46), the security policy and security-and-quality CodeQL workflow (PR #47), and the stricter GitHub metadata validation (PR #48). The follow-ups don't change the rendered pages; PR #48 only rejects malformed metadata. The Lighthouse results above were measured on the Phase 7 pages before the follow-ups.

Production checks against https://debsuvra.github.io after the release:

- **Smoke test.** `scripts/smoke-release.mjs` passed in Chromium 159 on desktop and mobile and in mobile WebKit 27.2. It covers navigation, the nematic worker, reduced motion, search, the 404 page and the no-JavaScript fallback. Local Firefox again could not create its profile.
- **Full motion.** In WebKit on desktop and on an iPhone 14 profile, both figures animated, a theme change and two route transitions with back navigation worked, and there were no page errors or horizontal overflow.
- **Direct requests.** These returned 200 with the expected content types:
  - the home, Science, Engineering, experiment, project and Search pages;
  - both feeds;
  - both figure stills and both preloaded fonts;
  - the favicon and the social preview.

  A missing path returned the custom 404.
