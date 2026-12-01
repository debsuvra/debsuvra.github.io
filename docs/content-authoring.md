# Authoring content

Copy a template into the matching directory under `src/content/` and give it a lowercase kebab-case filename. Use `.mdx` for imports and interactive components. Plain Markdown files also work. The filename becomes the public slug unless you set an explicit `slug`. Keep an existing slug stable when renaming a source file.

| Content | Template | Public path |
| --- | --- | --- |
| Experiment | [experiments.mdx](templates/experiments.mdx) | `/science/experiments/<slug>/` |
| Notebook | [notebooks.mdx](templates/notebooks.mdx) | `/science/notebooks/<slug>/` |
| Foundations article | [foundations.mdx](templates/foundations.mdx) | `/science/foundations/<slug>/` |
| Project | [projects.mdx](templates/projects.mdx) | `/engineering/projects/<slug>/` |
| Engineering article | [articles.mdx](templates/articles.mdx) | `/engineering/articles/<slug>/` |
| Benchmark | [benchmarks.mdx](templates/benchmarks.mdx) | `/engineering/benchmarks/<slug>/` |

Every entry needs a title, summary and quoted ISO publication date such as `'2026-12-01'`. Optional common fields include `tags`, `updatedAt`, `references` and `related`. A reference has a `title` and an HTTPS `url`. A related entry has a `collection` and canonical `slug`. Published relations must point to a published entry. The build rejects duplicate public URLs and modification dates before publication.

Entries default to drafts. Set `draft: false` for a local review or a release-ready entry. Leave unfinished material outside this public source tree if it contains material that has not been cleared. The published-entry catalog supplies detail routes, indexes, related links and Atom. Adding an ordinary entry requires no route changes.

## Math, code and figures

Import `Math.astro` from `../../components/content/Math.astro`. Pass trusted authored TeX with `String.raw`. Add the `display` prop for a block equation. KaTeX generates HTML and MathML at build time. Fenced code blocks use Astro's built-in Shiki highlighting. Use a `ScientificFigure` caption and provide an accessible description or data table for meaningful plots. For wide tables, wrap the Markdown table in `TableFrame` and give the region a label. Interactive React components can hydrate independently with Astro's client directives.

## Project evidence and metadata

Keep installation instructions, compatibility, benchmarks and attribution tied to a release, commit or independently reproducible result. For benchmarks, record provenance, methodology, timing units and the hardware and software configuration. Put the project slug in the benchmark’s `project` field.

Project pages use a bounded GitHub REST request during rendering at build time. An ignored disk cache stores selected GitHub fields for six hours and uses conditional requests when GitHub supplies an ETag. Offline or rate-limited builds can use cached data or the reviewed snapshot for the flagship. Other projects can render using their editorial metadata alone. Set `LABFORGE_GITHUB_OFFLINE=1` for a deterministic build without GitHub requests.

```sh
npm run check
LABFORGE_GITHUB_OFFLINE=1 npm run build
npm run test:content
```
