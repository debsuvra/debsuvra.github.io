# ADR 0001 — Static Astro on GitHub Pages

Status — Accepted for Phase 1, 2026-12-01.

## Context

The current site is a Minima placeholder with one dated post, an Atom feed and a custom 404. At audit it was served from `master` at the root of a user-site domain. GitHub reports branch publishing even though the repository also has a working Actions deployment. The modernization needs to retain useful entry points while introducing two independent content branches and reproducible browser experiments.

## Decision

Use Astro static output, directory-format article routes and the canonical origin `https://debsuvra.github.io` at base `/`. Render navigation, articles, metadata and fallback figures at build time. Use Astro content collections for editorial records and React islands for interactive controls. Keep solvers in browser-independent TypeScript. Build an artifact in normal CI and enable a separate manual production deployment only at the approved cutover. See the [Astro GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/) and [GitHub publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Astro gives this repo file-based entry points, schema validation, MDX and selective hydration without requiring custom infrastructure for those features. Jekyll could preserve URLs with minimal effort but would require assembling a second pipeline for typed content, React islands and interactive tests. A client-rendered SPA would require special handling for direct URLs and missing paths on Pages. An SSR architecture adds a backend the site does not need.

Use the Astro 7 default Markdown processor. Start with an Astro `Math` component that renders inline and display TeX with KaTeX at build time, including MathML and page-scoped local CSS/fonts. This supports equations in ordinary MDX files while keeping KaTeX and its stylesheet on the same patched version. Phase 3 can add delimiter authoring if it can preserve the same patched renderer and pass Markdown/MDX fixtures. The currently published `rehype-katex` dependency line resolves KaTeX below the upstream advisory's fix, so it is excluded from the baseline. [Astro Markdown processing](https://docs.astro.build/en/guides/markdown-content/), [KaTeX options](https://katex.org/docs/options), [KaTeX advisory](https://github.com/KaTeX/KaTeX/security/advisories/GHSA-238p-pmpm-9mq7), [rehype-katex tracking issue](https://github.com/remarkjs/remark-math/issues/121).

## Consequences

- A site edit requires rebuilding static output. Live search uses a generated index and repository status comes from a build-time snapshot.
- Browser enhancements need explicit lifecycle cleanup around navigation, visibility and reduced-motion changes.
- The retired post URL and the 404 need artifact and HTTP checks. GitHub Pages does not provide a configurable application router or arbitrary response headers.
- An approved cutover must reconcile the two existing publishing paths. Phase 5 must retain a known-good Jekyll recovery path and prepare its artifact before replacing the legacy publishing workflow.
- Revisit the architecture when profiling shows an experiment needs isolated compute or when documentation volume justifies a dedicated documentation system.

See the [Phase 0 proposal](../phase-0-proposal.md) for the audit, migration and design review.
