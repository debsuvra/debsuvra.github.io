# Lab & Forge

An open science and open-source engineering site built with Astro and published through GitHub Pages.

## Local development

Use Node.js 24.23.0 (see `.nvmrc`) and its bundled npm 11.21.3.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Astro to see the selected Two Instruments homepage and browse both branches. For design reference, the local concept routes still include [Two Instruments](http://localhost:4321/concepts/two-instruments/), [Field Notes](http://localhost:4321/concepts/field-notes/) and [Shared Workbench](http://localhost:4321/concepts/shared-workbench/). The concept routes are development-only. The static build includes the selected homepage, both branch landing pages and their section indexes, About, the flagship project and benchmark, the nematic experiment, the Atom endpoint and the custom 404.

## Checks

```sh
npm run check
npm test
npm run test:content
npm run build
npm run test:release
npx playwright install chromium firefox webkit
npm run test:e2e
```

Playwright runs desktop and mobile Chromium. The Astro workflow tests and uploads a build artifact without deploying it. When dependencies change, commit the matching `package-lock.json`. The self-hosted fonts and their licenses are in `public/fonts/`.

See the [architecture proposal](docs/phase-0-proposal.md) and [phase contracts](.agents/contracts/phase-contracts.md).

See the [content authoring guide](docs/content-authoring.md) for the six templates, MDX components and offline builds.

The [nematic experiment](http://localhost:4321/science/experiments/nematic-defects/) runs its solver in a browser worker. Run `npm test` for the browser-independent numerical checks.

See the [release runbook](docs/releasing.md) for the publishing workflow and recovery notes.
