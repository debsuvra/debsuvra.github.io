# Lab & Forge — Phase 0 proposal

2026-12-01 · Phase 1 approved

[Architecture decision record](decisions/0001-astro-github-pages.md) · [Proposed phase contracts](../.agents/contracts/phase-contracts.md) · [Audit log](../.agents/logs/2026-12-01-phase-0.md)

Build an editorial gateway to two equally prominent destinations. Science explains physical and mathematical models through experiments and notebooks. Engineering takes readers from a software project's purpose to installation, architecture and evidence. Use Lab & Forge as a configurable working name.

## Repository and production audit

| Area | Verified state |
| --- | --- |
| Local checkout | Started clean on `upgrade/ruby-jekyll-pages` at `8949f0c`. The local `origin/master` ref was `36e21d6`. GitHub's live `master` is `210fb2706728e1d866fc24f83f74d480e7fe2989`, which merged PR #40 and contains the Ruby/Jekyll upgrade. |
| Legacy stack | `.ruby-version` pins 3.4.13. The Gemfile declares Jekyll ~> 4.4.1, Minima ~> 2.5.2, jekyll-feed ~> 0.18.0 and WEBrick for local preview. `_config.yml` uses UTC, empty base URL and kramdown. |
| Content | One dated “Testing MathJax” post, a default Minima About page, a placeholder home page and a 404. No tracked assets or CNAME. The customized post layout includes remote MathJax and a legacy polyfill.io script. |
| Production settings | Authenticated Pages API returned `build_type=legacy`, source `master:/`, status `built`, HTTPS enforced and no CNAME. The `github-pages` environment returned no protection rules or branch policy. The automatic branch build and committed Actions workflow both ran successfully at the deployed merge SHA. The latest checked deployment status resolves to the automatic branch run. |
| Committed workflow | Builds Jekyll on PRs and pushes to `master` and on manual dispatch. Artifact upload and deployment are conditional on the `master` ref. Merging a replacement workflow or changing publishing source needs its own release gate. |
| Local build | `bundle check` stopped at the Ruby version check. The shell has 3.3.14 and the upgraded branch requires 3.4.13. Live URL checks and successful production jobs provide the baseline for this proposal. |

Evidence from [merged upgrade PR](https://github.com/debsuvra/debsuvra.github.io/pull/40), [branch publishing run](https://github.com/debsuvra/debsuvra.github.io/actions/runs/46572529041), [committed workflow run](https://github.com/debsuvra/debsuvra.github.io/actions/runs/46572530430), [live homepage](https://debsuvra.github.io/).

## Migration and recovery

| URL | Observed | Proposed treatment |
| --- | --- | --- |
| `/` | 200 | Replace placeholder with the Science and Engineering gateway. |
| `/about/` | 200 | Keep the path and replace theme boilerplate with the platform's mission. Put GitHub and the two personal sites in the footer. |
| `/2022/12/26/testing-mathjax.html` | 200, linked from home and feed | Retire the post at cutover. The URL will show the site's 404 page. Keep the source in Git history and the Jekyll recovery artifact. |
| `/2022/12/27/testing-mathjax.html` | 404 | Use December 26 from the live site and UTC config as the migration source. |
| `/feed.xml` | 200 Atom | Keep the Atom feed address and populate it with new Lab & Forge entries. Remove the retired post from the feed. Use absolute links and stable entry IDs. |
| `/404.html` and a nonexistent path | 200 and 404, respectively | Produce `dist/404.html` and test a missing URL for an actual 404 with branch links. |
| `/assets/main.css` | 200 | Legacy theme asset. Inventory it with the Jekyll build and retire it when all preserved pages use the new stylesheet. |

Evidence from [legacy post](https://debsuvra.github.io/2022/12/26/testing-mathjax.html), [feed](https://debsuvra.github.io/feed.xml), [About](https://debsuvra.github.io/about/), [404 document](https://debsuvra.github.io/404.html).

1. After proposal approval, refresh Git refs and branch from the live default branch (`main`) for modernization. Keep tracked Jekyll sources available during development. Put Astro output in `dist/`, outside the Jekyll build destination. Run the new build in a PR/dev workflow with read-only permissions and ordinary Actions artifacts.
2. Before replacing Jekyll at cutover, reproduce the legacy build from the verified production baseline using its pinned runtime, inventory generated routes and feed IDs, and retain a known-good artifact and immutable commit reference. Reconcile any drift in the repository or live site.
3. At release approval, switch Pages from branch publishing to GitHub Actions, replace the legacy publisher with a manually dispatched, protected production job, and promote the tested artifact built from the approved revision. Use Pages/OIDC write permissions only in the deployment job. Verify direct refreshes, HTML paths, base paths, assets, feed, search and missing-page status on the production host.
4. For rollback, republish the saved Jekyll artifact through the Actions workflow when possible. Alternatively restore legacy sources and workflow from the release baseline and switch Pages back to the root of the default branch with owner coordination. Recheck the URL table after recovery. Cutover and rollback need repository settings access.

## Default branch rename

A repository administrator can rename `master` to `main` with GitHub's branch rename action. The repository name and the public site URL stay the same. The owner authorized the rename before Phase 1. GitHub renamed the default branch without changing its commit and Pages automatically followed to `main:/`. The Astro cutover stays separate. Update hard-coded PR and push filters and the `refs/heads/master` conditions in the current workflow if it is still in use. Check branch and environment rules, open PR bases and local tracking refs. If the rename happens while Jekyll is live, verify that Pages points to `main:/`, correct it if needed and verify the live site after the next successful deployment. [GitHub branch rename](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/renaming-a-branch), [GitHub Pages source settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Proposed versions

Stable registry tags and package requirements checked on 2026-12-01. Exact version resolution, Linux native bindings, type check and clean build are Phase 1 acceptance checks.

| Phase | Pins | Compatibility and rationale |
| --- | --- | --- |
| 1 | Node.js **24.23.0 LTS**, npm **11.21.3**, Linux runner `ubuntu-24.04` | The npm version is bundled with this Node release. Pin locally and in CI. Node satisfies Astro, Vite, Vitest and Playwright requirements. |
| 1 | Astro **7.4.13**, Vite **8.4.0** through the lockfile, TypeScript **6.0.3**, `@astrojs/check` **0.9.12**, `@types/node` **24.19.4** | Astro requires Node ≥22.23.4 and Vite ^8.3.8. TypeScript 6 is the newest compatible major in the Astro check peer range. |
| 1 | Tailwind CSS and `@tailwindcss/vite` **4.3.5** | Use the first-party Vite plugin, whose peer range includes Vite 8. |
| 1 | React and React DOM **19.3.1**, `@astrojs/react` **7.1.9**, `@types/react` **19.3.3**, `@types/react-dom` **19.3.0**, `oxc-transform-react` **0.156.0** | React integration accepts 19.x. OXC is an integration peer and 0.156.0 satisfies its range below 0.157.0. |
| 1 | Vitest **5.1.2**, `@playwright/test` **1.65.1** | Vitest peers include Vite 8. Playwright pins the browser builds in CI. Astro Views use the built-in `ClientRouter`. |
| 2 | Motion **14.14.0** | React 19 is in its peer range. Use on the selected interactive elements, with CSS for ordinary focus, hover and layout changes. |
| 3 | `@astrojs/mdx` **8.1.6**, KaTeX **0.19.1** | MDX peers include Astro ^7.2.10 and the official processors. Check peer resolution and verify static math output with representative fixtures. |
| 5 | `@astrojs/sitemap` **3.7.6**, `@astrojs/rss` **4.0.19**, Pagefind **1.6.0** | Sitemap integration, a new RSS feed and an offline post-build index. Keep the existing Atom URL with a small static endpoint that lists new content. |

Verify official requirements against [Astro 7.4.13](https://github.com/withastro/astro/releases/tag/astro@7.4.13), [Astro installation](https://docs.astro.build/en/install-and-setup/), [Node 24.23.0](https://nodejs.org/en/blog/release/v24.23.0), [Astro React](https://docs.astro.build/en/guides/integrations-guide/react/), [Astro MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/), [Astro Tailwind guidance](https://docs.astro.build/en/guides/styling/#tailwind), [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro), [Motion](https://motion.dev/docs/react-installation), [Astro RSS](https://docs.astro.build/en/recipes/rss/), and [Pagefind](https://pagefind.app/docs/).

Commit `package-lock.json` during Phase 1 and use `npm ci`. Pin workflow actions by reviewed full commit SHA with version comments and automated update PRs. Defer GSAP, Three.js, WebGPU, WASM, Workers, Pyodide, chart libraries, Starlight and shadcn/ui until a specific use warrants them. The first experiment and homepage visuals fit a small 2D renderer. Pagefind's packaged index reader is limited to search.

## Design direction

Shared elements include a persistent Science and Engineering navigation, About, Search, and a light/dark/system switch. Use an editorial serif for major Science headings, a precise sans for Engineering, the shared sans for body copy and a restrained monospace for figures and code. Prototype Instrument Serif and Geist, with system monospace. Keep font licenses with locally hosted files. Use warm-white and graphite theme surfaces, teal for Science and copper for Engineering. Confirm text, state, axes and focus contrast in both themes before locking tokens. Keep layout, spacing, line lengths, controls and framing consistent across branches.

Prefer wide figure areas with captions and narrow reading columns. Science article navigation follows the explanation and observables. Engineering project navigation gives direct access to installation, compatibility, benchmarks and source. These choices draw on [Ciechanowski's interactive exposition](https://ciechanow.ski/), [Distill's explorable articles](https://distill.pub/), [Linear's typography and motion](https://linear.app/), [Bruno Simon's interaction model](https://bruno-simon.com/), and [Stripe's documentation structure](https://docs.stripe.com/).

### Three directions to prototype in Phase 1

| Concept | Desktop structure | Interaction and mobile adaptation |
| --- | --- | --- |
| **Two instruments — recommended** | A concise masthead above two equally wide figure-and-caption panels. Science opens on a superposition of standing waves. Engineering opens on tasks progressing through a dependency graph. One row below gives each branch a featured entry when content exists. | Pointer or keyboard focus reveals one explanatory detail per figure. On narrow screens, both branch links remain above the stacked figures. Wavelength and dependency geometry inform the respective entry transitions. |
| **Field notes** | A publication-style spread with a large typographic lead and a side-by-side Science and Engineering contents list. An illustration appears next to each feature lower on the page. | Scroll through matched editorial sections. Text and figures progressively enter when motion is allowed. Mobile puts the paired chapter links first and preserves the same reading sequence. |
| **Shared workbench** | One wide interactive figure above two permanent navigation entries. An accessible selector switches between a physical field and a scheduled computation in the same instrument frame. | Selecting a mode updates its caption, legend and visible controls. Both branch links stay visible on touch and keyboard. The default view and unified frame make label clarity and equal prominence especially important to test. |

Text wireframes for Phase 0 review

```text
Two instruments              Field notes                  Shared workbench
Wordmark · primary nav       Wordmark · primary nav        Wordmark · primary nav
Short site introduction      Publication masthead          Short site introduction
Science     Engineering      Science | Engineering         Science | Engineering
Wave field  Task graph       Two contents columns          [Field] [Scheduler]
Caption     Caption          Feature figure + story        One figure and legend
```

Use a fixed superposition of analytic wave modes for the homepage Science figure, with phase evolving in time. Engineering animation follows a deterministic dependency graph and a fixed worker limit. The pointer highlights a wave section or dependency path and does not change the underlying model. Always offer the static frame and caption. Stop loops when offscreen or hidden, and provide a pause control for persistent animation. Use the Astro router to coordinate branch-specific transitions, allow plain link navigation and test route announcements, skip links, back/forward and island teardown. [Astro View Transitions](https://docs.astro.build/en/guides/view-transitions/).

## Content and application structure

Use `src/content.config.ts`, Astro build-time glob loaders and six collections. Common fields are `title`, `summary`, `tags`, `publishedAt`, optional `updatedAt`, `references`, typed `related` links and `draft` defaulting to true. Validate ISO calendar dates and ordering, unique canonical slugs per collection and resolvable published relations. Validate source URLs and keep citations with their claims. Use stable file-derived entry IDs and allow a validated explicit slug when a filename changes. [Astro content collections](https://docs.astro.build/en/guides/content-collections/).

| Collection | Additional metadata and evidence |
| --- | --- |
| Experiments | Demo key, source ref, model/solver revision, units, preset IDs and seed policy when stochastic. |
| Notebooks | Reproducibility notes, source/data links, optional environment and revision. |
| Foundations | Prerequisite relations and optional topic. |
| Projects | Repository slug, license and attribution, issue/release links, optional maintained project status. Use MDX for install, compatibility, architecture, demos, limitations and changelog links. |
| Engineering articles | Optional project relation, source/example links and explicitly tested versions when applicable. |
| Benchmarks | Project relation, measurement date or provenance status, setup, metric definitions, tagged source and reproducibility artifact links. Keep precision mode, measured values and specifications explicit. |

Place category indexes and six generic detail patterns under the specified branch routes. Use a shared published-entry selector for routes, lists, feeds, related links and sitemap, and index only rendered public content in Pagefind. Render accessible category indexes for empty collections and keep unpublished previews on local/dev-only routes. Include authoring templates outside the collection globs for all six types. Keep ordinary entries independent of route or layout edits. The demo registry is for new interactive programs. Reuse MDX components for equations, figures, callouts, code and benchmark tables.

Keep brand text, URLs and navigation in `src/config/site.ts`, style tokens in `src/styles/`, and editorial layouts in `src/layouts/`. Add implementation folders as their contents arrive. Pure models and observables live in `src/lib/physics/`, stepping methods in `src/lib/numerics/`, experiment state in its island module and visualization components under `src/components/scientific/`. Test pure math from Node. Rendering reads immutable snapshots and receives completed ticks independently of display refresh. Optional worker and shader directories can wait until a measured workload requires them.

Build-time GitHub metadata uses an allowlisted repo slug and selected fields such as license, release tag, release link and timestamps. Validate metadata, use bounded timeouts and conditional requests when an ETag is available. Keep a compact reviewed public snapshot or editorial fallback so a cold or offline build works. Render the snapshot date if displayed data can be stale. Keep any token in build environment variables and out of browser assets. Verify release assets and evidence against pinned sources separately from cached metadata.

## Flagship project evidence for Phase 3

The public fork's default branch is `r2.22-win-cuda`. The README and build guide at `a4b76117e50f45945267a6bc1335f1e1a3588a24` describe an unofficial TensorFlow 2.22.0 release candidate for native Windows x64 CUDA. GitHub Releases contains three `win_amd64` wheels for CPython 3.11, 3.12 and 3.13 and a checksum file. Present the actual wheel targets, GPU architectures and CPU/driver requirements separately from the source-build options. The portable release was built against CUDA 13.0.0 and cuDNN 9.12.0. The documentation reports a wider tested runtime range and single-GPU XLA JIT, Keras 3 and CUPTI capabilities. The build guide identifies Keras 3.16 and no NCCL/NVSHMEM collectives. Carry the upstream credits, Apache 2.0 and unofficial fork status. Confirm any AI-assistance credit with the owner if the pinned project sources do not supply it. [Pinned README](https://github.com/debsuvra/tensorflow-windows-gpu/blob/a4b76117e50f45945267a6bc1335f1e1a3588a24/README.md), [build guide](https://github.com/debsuvra/tensorflow-windows-gpu/blob/a4b76117e50f45945267a6bc1335f1e1a3588a24/WINDOWS_CUDA_BUILD.md), [release assets](https://github.com/debsuvra/tensorflow-windows-gpu/releases/tag/v2.22.0-rc1-win-cuda13), [upstream TensorFlow installation guidance](https://www.tensorflow.org/install/pip).

The source reports paired 8192 × 8192 GPU MatMul results for a portable wheel and an optimized workstation build on RTX 5090, Windows 11, Python 3.13, CUDA 13.5 and cuDNN 9.28.1. The published example allocates inputs before timing, runs five warmups, synchronizes by reading a result, times 20 calls and synchronizes again. It divides the conventional count `2N³` by elapsed time per call to obtain throughput. The README labels the float32 input row TF32 alongside float16 and bfloat16. Phase 3 should verify whether the exact script/configuration generated each reported row, use the documented driver and execution context where attributable, and preserve any provenance gaps. Treat these as source-reported measurements of one workload, with spec-sheet peaks excluded from the results table. Phase 0 did not run a Windows build or benchmark. [Pinned benchmark description](https://github.com/debsuvra/tensorflow-windows-gpu/blob/a4b76117e50f45945267a6bc1335f1e1a3588a24/README.md#verified-native-windows-gpu-execution), [pinned benchmark code](https://github.com/debsuvra/tensorflow-windows-gpu/blob/a4b76117e50f45945267a6bc1335f1e1a3588a24/WINDOWS_CUDA_BUILD.md).

## Performance, accessibility and security

- Ship HTML and captions first. Use near-viewport hydration for local controls and bounded Canvas 2D drawing for moving figures with a device pixel ratio cap. Stop work on hidden tabs, offscreen elements and route changes. Prefer fixed-step or analytic evaluation with capped work per animation frame. Move computation into a Worker if profiling shows sustained contention.
- Test keyboard order, focus visibility and non-obscuration, accessible names and state, target size, colour contrast, 200% zoom, narrow reflow and reduced motion in both themes. Pair plot colour with labelled traces or line styles and provide readable scalar values and descriptions. Avoid announcing simulation ticks in live regions. Label units and put user-initiated events such as reset or pause in appropriate status feedback. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Measure the production build in pinned Chromium and Lighthouse under a recorded mobile preset and a cold cache, with three runs per route and median scores. Cover home, both branch pages, the flagship project, the experiment and search. Target performance ≥90 and accessibility, SEO and best practices ≥95. Add manual keyboard and screen-reader checks and inspect desktop/mobile screenshots in both themes.
- Treat MDX as executable source, reviewed like code. Keep unpublished research out of this public repository unless the owner explicitly clears it. Render TeX with trust disabled and bounded macro expansion. Keep scripts and fonts local. Retiring the legacy post also removes its polyfill and MathJax requests from the release. Use static or vetted repository data and serve browser assets without credentials. Avoid privileged PR workflows and separate build, metadata refresh and deploy permissions. The GitHub Pages baseline requires neither custom COOP/COEP headers nor SharedArrayBuffer.
- Production checks cover all internal links with exact paths, external links with separate reporting for blocked/rate-limited hosts, and exclusion of drafts from generated HTML, feeds, sitemap and search. Use visual inspection and no-JavaScript coverage alongside build checks.

## Decisions for owner review

1. **Phase 1 authorization.** The owner approved the architecture and Phase 1 contract. Carry three concepts into prototyping. Select the homepage after seeing the Phase 1 previews.
2. **Legacy treatment.** The owner has authorized a clean content start. Retire the MathJax post at cutover, keep its source in Git history and preserve the existing Atom URL for new content. Flag any additional legacy URLs with preservation needs.
3. **Phase 3 attribution.** Supply any AI-assistance credit or benchmark provenance outside the public repository that is approved for publication.
4. **Phase 4 experiment.** Approve or replace the coupled harmonic oscillator candidate before implementation. Confirm which released material may be referenced if any internal work is relevant.
5. **Production cutover.** Decide who can change Pages source and protect the environment. Approve the tested artifact and deployment explicitly after Phase 5. The final name can follow later because it is centrally configured.
