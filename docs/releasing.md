# Publishing Lab & Forge

GitHub Pages publishes the static contents of `dist/` at `https://debsuvra.github.io/`. The publishing source is GitHub Actions. The `github-pages` deployment environment allows `main`. The **Publish Lab & Forge** workflow is manually dispatched on that branch after review. Its build job has read access and the deployment job receives Pages and OIDC permissions.

## Verify a release

Use the Node and npm versions in `.nvmrc` and `package.json`.

```sh
npm ci
npm run check
npm test
npm run test:content
LABFORGE_GITHUB_OFFLINE=1 npm run build
npm run test:release
npx playwright install chromium firefox webkit
npm run test:e2e
npm run preview
```

In a second terminal, use `npm run test:smoke` against the preview. It checks navigation, Pagefind, the nematic worker, reduced motion, the no-JavaScript nematic fallback, and the custom 404 across Chromium, Firefox and WebKit. Pass a serving URL to `npm run test:smoke -- URL` to repeat the checks against a deployment. The static index is produced by the build. In development, Search can still link to all published entries.

The build retains `/feed.xml` for Atom and exposes RSS at `/rss.xml`. The robots file links to `/sitemap-index.xml`. Check that all new JS and font paths resolve and the retired post still returns an actual 404 after publishing.

## Recover a release

For a previous Astro version, identify the successful deployment and its source SHA. Redeploy a verified artifact from that run when available. If a rebuild is required, recreate it from that SHA with the pinned toolchain and validated snapshot data.

The final legacy revision is `06c4774abb904cf313487065da3f182a2b4a77ec` in Git history. The last verified branch publisher artifact is from [run 46594604355](https://github.com/debsuvra/debsuvra.github.io/actions/runs/46594604355). A checksum-verified local copy was kept outside the public output during cutover. Its seven files provide a recovery option if required. A temporary deployment of that artifact can use the existing Actions Pages source without rewriting Git history or changing DNS.
