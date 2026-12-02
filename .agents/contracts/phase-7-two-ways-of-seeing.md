# Phase 7 increment — Two ways of seeing

2026-12-02 · The owner approved the proposal ("Go ahead") after reviewing a standalone preview.

This increment replaces the visual identity of the selected Two Instruments concept. Earlier increments froze the palette, the typefaces, both homepage figure models and the homepage copy around the figures. This increment changes all of them. The information architecture, routes, content collections and entries, the nematic solver and the experiment's behaviour stay the same.

Each branch figure shows its subject the way a practitioner would see it:

- **Science** shows a nematic director field under a polarizing microscope. The dark theme uses crossed polarizers. The light theme adds a full-wave plate.
- **Engineering** shows a tiled matrix multiply, the operation the flagship benchmark times. The light theme uses steel temper colours. The dark theme uses forge glow.

## In scope

- **Tokens.** A light "glass" palette and a dark "extinction" palette, with a pure-black background. Science uses sensitive-tint magenta and Engineering uses temper bronze. The figure palettes are tokens, so both themes and forced colours stay in one place.
- **Type.**
  - STIX Two Text for headings and reading text. It is a scientific-publishing face and sits well alongside KaTeX.
  - B612, an instrument-display face, for navigation, controls, labels and figure annotations.
  - Both are self-hosted as WOFF2 subsets with their OFL licences.
  - Geist and Instrument Serif are removed.
  - The system monospace stack is kept for code only.
- **Homepage.**
  - The headline splits across the two columns, one line per branch.
  - The Science figure renders the crossed-polarizer or full-wave-plate texture of a fixed analytic director field made from superposed ±½ defects. Headless director lines and the defect signs are drawn over it. A labelled slider sets the polarizer angle, and mouse movement over the field sets it too.
  - The Engineering figure is a schematic tiled matrix multiply that computes output tiles in waves.
  - Captions carry only claims backed by the sources listed below.
  - Featured links and a "Recently published" list come from published content.
  - Equal-weight pill buttons, the eyebrow, the gradient line, the glow and the dot grid are removed.
- **Static frames.**
  - The build renders the Science texture to PNG for both themes and the director lines to inline SVG.
  - The tile schedule is rendered as an inline SVG still.
  - Without JavaScript, the figures, captions and links are complete.
- **Motion.**
  - On first view, each figure has one entrance. The Science field rises from extinction while the polarizers turn, and the first wave of tiles runs.
  - After that, both figures run continuously. Pause is remembered for the browser session. The figures stop offscreen, in hidden tabs and after a route change, and stay still under reduced motion.
  - Route transitions and the theme reveal are kept. Both respond to the reader's actions.
  - These decorative effects are removed: the heading rise, rule drawing, staggered rows, sheen, glow, dot grid, card lift, pointer spotlight, scan reveal and the wordmark animation.
- **Other pages.**
  - Branch, category, About, Search, 404 and entry pages use the new type and tokens.
  - Index rows lose the 01/02/03 numbers and hover arrows. They are not sequences.
  - Labels use sentence case. Controls use a small, consistent radius.
- **Nematic experiment.** Colour alignment only: the panel, director glyphs and defect markers. No solver, control, layout or behaviour changes.
- **Metadata.** The social preview image and its alt text show the new figures.
- **Favicon.** Added on 2026-12-02 at the owner's request after the first review. It is the "&" of Lab & Forge, set in STIX Two in white on a sensitive-tint magenta tile and kept as the existing 64 × 64 PNG.

## Out of scope

- New npm dependencies.
- Content changes to entries.
- Changes to the nematic solver or experiment behaviour.
- Pages settings, deployment, DNS and the personal sites.

## Numerical reference and tolerances (defined before implementation)

The Science figure model is pure TypeScript, tested in Node without a browser. The director angle θ(x, y) is a smooth background twist plus Σ kᵢ·atan2(y − yᵢ, x − xᵢ), using the one-constant approximation. The local order S goes to zero at each core. α is the polarizer angle, and the analyzer is crossed at α + 90°.

1. **Winding.** Around each defect, on a circle of radius 0.01, the accumulated change in 2θ is 2π·2kᵢ to within 1e-6. Around a loop that encloses every defect, the net winding is 0 to within 1e-6. The defect set has zero total charge.
2. **Crossed polarizers.** The transmitted intensity is I = S²·sin²(2(θ − α)), so 0 ≤ I ≤ 1. I < 1e-12 where the director is parallel to the polarizer or the analyzer, and I = S² at 45°. Reference: [DoITPoMS, observing defects](https://doitpoms.ac.uk/tlplib/liquid_crystals/observing_defects.php). Extinction brushes are where the director is parallel to the polarizer or the analyzer.
3. **Full-wave plate.** The plate's slow axis is at α + 45°. The signed weight is w = S·sin(2(θ − α)). w > 0 (addition, higher-order colour) where the director is parallel to the plate's slow axis. w < 0 (subtraction, lower-order colour) where it is perpendicular. w = 0 (the magenta background) at extinction. Reference: [Evident Scientific, first-order retardation plate](https://evidentscientific.com/en/microscope-resource/knowledge-hub/techniques/polarized/firstorderplate). The colours are a stylized three-colour approximation of the interference colours, and the figure says so.
4. **Brush rotation.** Take an isolated-core measurement at radius 0.005 around each defect of strength k. Rotating both polarizers by δ = 10° moves the extinction-brush azimuth by δ/k to within 0.5°: the same sense and twice the angle for +½, the opposite sense and twice the angle for −½. Reference: Lydon, Gleeson and Jull (2017), *The identification of the sign and strength of disclinations in the schlieren texture of the nematic phase, by optical microscopy*, Liquid Crystals 44, 1775–1786, [doi:10.1080/02678292.2017.1336580](https://doi.org/10.1080/02678292.2017.1336580), §4 and Fig. 18 ("the rate of rotation of the brush pattern is twice that of the rate of rotation of the polars – and both rotate in the same sense" for s = +½; in general ±1/s). Open accepted manuscript: [White Rose eprint 117213](https://eprints.whiterose.ac.uk/117213/).
   *Amendment during implementation (2026-12-02):* at radius 0.005 the largest deviation was 1.06°, which exceeds the tolerance. The deviation scales with the radius: 0.44° at 0.002 and 0.22° at 0.001. That matches the O(r·|∇θ|) contribution of neighbouring defects, and the published rule describes the limit near the core. The measurement radius is therefore 0.001. The 0.5° tolerance is unchanged.
5. **Tile schedule.**
   - Every output tile is computed exactly once.
   - The number of waves is ⌈tiles / concurrency⌉.
   - At most `concurrency` tiles are active at any time.
   - Tile i runs in wave ⌊i / concurrency⌋.
   - The timeline repeats after all waves plus a hold.
   - Reference: [NVIDIA, Matrix Multiplication Background](https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html), which says GPUs partition the output into tiles assigned to thread blocks and describes wave quantization.
   - The figure is labelled as a schematic. Tile counts and concurrency are illustrative, not RTX 5090 values.

## Acceptance

1. The following all pass: `astro check`, the unit and numerical tests (including the references above), the content fixtures, the offline build, the release checks, and all desktop and mobile Playwright tests. Tests change only where behaviour changes: the branch-link names, the figure labels, the no-JavaScript figure checks and the reduced-motion checks.
2. With `prefers-reduced-motion: reduce`, content is visible at first paint and `document.getAnimations()` is empty. The figures show a still frame, and the Pause control is hidden. The polarizer slider still works, because it is user-initiated.
3. Without JavaScript, every heading, figure still (texture image, director lines and tile still) and link is visible and usable.
4. Figures stop offscreen, in hidden tabs and after route changes. Pause stops them immediately and is remembered for the session. A theme change repaints a paused figure. Animated CSS properties are limited to transform, opacity, clip-path and colours.
5. There is no horizontal overflow at 360 px, and the short-viewport navigation test passes. Anchored headings are not hidden under the sticky header.
6. In both themes, body and muted text contrast is at least 4.5:1. Large text, control borders and the focus indicator are at least 3:1. The measured ratios are recorded. In forced-colours mode, figure labels and controls stay legible and there is no gradient text.
7. Every physics and engineering statement on the homepage traces to a reference listed here.
8. Visual inspection covers desktop light and dark, mobile, a branch page, an entry page, Search and the 404, before and after, with the evidence recorded in the increment log.

## Approval gate

The owner reviews the pull request and screenshots before merge. Merging to `main` doesn't publish. Publishing still requires a separate manual dispatch approved by the owner, preceded by the Phase 5 Lighthouse protocol, which now has to account for the new fonts. That protocol was run during this increment; see the log.
