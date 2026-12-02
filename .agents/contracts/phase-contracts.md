# Lab & Forge — Proposed phase contracts

2026-12-01 · Phases 1–4 approved

Every phase starts from the agreed acceptance criteria. Record scope changes before implementation. At handoff, report changes, files, tests and outcomes, remaining issues, visual evidence where relevant, and the next approval. Use a development branch. A passing build is one check among the checks below.

| Phase | In scope | Acceptance and evidence | Approval gate |
| --- | --- | --- | --- |
| **0 · Audit and proposal** | Inspect Git and Jekyll sources, public production and Pages settings, package requirements, and the flagship repository. Write the ADR, migration plan, schema proposal, design directions, contracts and log. | Identify the deployed commit, confirmed legacy URLs, migration and recovery path, build constraints, and owner decisions. Supply three distinct schematic concepts for review. Record the local Ruby limitation. | Owner reviews the proposal before Phase 1 starts. |
| **1 · Foundation and prototypes** | Branch from refreshed production baseline. Introduce the toolchain, build and check commands, shared layouts and tokens, two themes and three local homepage prototype routes. Keep the Jekyll deployment available. | Fresh pinned install and lockfile, `astro check`, production Astro build, unit and browser smoke tests. Desktop and mobile preview of three distinct concepts with keyboard/reduced-motion coverage. Verify build-only CI and absence of prototype URLs in release output. | Owner chooses one homepage concept before Phase 2. |
| **2 · Core navigation and visual identity** | Build selected homepage, Science and Engineering landing pages, working branch indexes, mission-focused About, legacy route treatment and transition/animation lifecycle. | Visible equal branch entry points and clear mobile navigation. Test direct links, keyboard, history, no JS, both themes, short viewports and reduced motion. Verify the two procedural figures against their model/schedule and confirm they stop offscreen. Attach representative screenshots and preliminary performance traces. | Owner reviews design; changes to the selected concept or scope go back for review. |
| **3 · Content and flagship** | Add six typed collections, author templates, shared article layouts, KaTeX and code highlighting, cached GitHub metadata and the TensorFlow project and benchmark entries. | A sample for each schema builds from content alone. CI verifies draft filtering and broken relations. Example equations render with MathML and code with highlighted static HTML. Offline build succeeds using reviewed fallback. Every compatibility statement, release asset and benchmark row traces to evidence. Review wheel availability, precision modes, limitations, unofficial status and attribution. | Confirm any attribution or evidence the owner provides before publication. |
| **4 · First experiment** | Implement the approved experiment with equations, interactive controls, live observables, accessible plots and fallback, reproducibility settings, source and limitations. | Independent numerical tests with tolerances specified before coding. Browser tests for play/pause/reset/single-step, invalid input, seed/preset reproducibility when applicable, state across route changes, reduced motion and fallback. Include numerical evidence, screenshots and current limitations. | Owner explicitly approves the experiment candidate before implementation. |
| **5 · Production readiness** | Validate final output, complete search, Atom, RSS, sitemap and social metadata, and prepare gated deploy and rollback. | Test Chromium, Firefox and WebKit plus representative mobile, themes, keyboard and reduced motion. Check links, production paths, retirement of the legacy post, new feed IDs, draft exclusion, search and actual 404 behavior. Record Lighthouse conditions and results against 90/95 targets. Produce the exact release artifact and a known-good recovery artifact. Review GitHub source switching and protections. | Separate express authorization for public deploy, Pages source changes and workflow promotion to `main`. |
| **6 · Expansion** | Select additional experiments, tools or documentation in discrete increments after initial release. | Define acceptance for the selected increment. Profile before adopting more complex compute, rendering or documentation systems. | Separate scope for each increment. |

## Phase 4 candidate and numerical contract

The approved first experiment is [Nematic defects and coarsening](phase-4-nematic.md). The owner requested a nematic simulation in place of the oscillator candidate. The owner approved the new model and acceptance criteria before implementation.

## Phase 6 increments

- [Visual refresh and motion](phase-6-visual-refresh.md): requested by the owner on 2026-12-02. It refines the selected Two Instruments design without changing its structure.

## Phase 7 increments

- [Two ways of seeing](phase-7-two-ways-of-seeing.md): approved by the owner on 2026-12-02. It replaces the palette, typefaces, homepage figures and motion of the Two Instruments design and keeps its structure and routes.
