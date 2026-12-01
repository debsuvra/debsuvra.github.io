import assert from 'node:assert/strict';
import { chromium, devices, firefox, webkit } from '@playwright/test';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4321');
const experiment = '/science/experiments/nematic-defects/';
const project = '/engineering/projects/tensorflow-windows-gpu/';
const profiles = [
  ['chromium desktop', chromium, { viewport: { width: 1440, height: 900 } }],
  ['chromium mobile', chromium, devices['Pixel 7']],
  ['firefox desktop', firefox, { viewport: { width: 1280, height: 800 } }],
  ['webkit mobile', webkit, devices['iPhone 14']],
];

for (const [name, engine, options] of profiles) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ ...options, reducedMotion: 'reduce', colorScheme: 'dark' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    assert.equal((await page.goto(site.href))?.status(), 200);
    await page.getByRole('heading', { name: /How things work/ }).waitFor();
    await page.getByRole('link', { name: 'Explore Science', exact: true }).click();
    await page.waitForURL(new URL('/science/', site).href);
    await page.getByRole('link', { name: 'Nematic Defects and Coarsening', exact: true }).click();
    await page.waitForURL(new URL(experiment, site).href);
    const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
    await lab.scrollIntoViewIfNeeded();
    await lab.getByRole('button', { name: 'Single step' }).click();
    await page.waitForFunction(() => document.querySelector('[data-testid="nematic-time"]')?.textContent === '0.025');
    assert.equal(await lab.getByRole('button', { name: 'Play', exact: true }).count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));

    await page.getByRole('link', { name: 'Search', exact: true }).click();
    await page.getByRole('searchbox').fill('Nematic');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const results = page.getByRole('list', { name: 'Search results' });
    await results.locator(`a[href="${experiment}"]`).first().waitFor();

    assert.equal((await page.goto(new URL(project, site).href))?.status(), 200);
    await page.getByRole('heading', { name: 'TensorFlow Windows GPU', exact: true }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));

    assert.equal((await page.goto(new URL('/2022/12/26/testing-mathjax.html', site).href))?.status(), 404);
    await page.getByRole('heading', { name: 'Page not found', exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(`${name} (${browser.version()}): navigation, worker, reduced motion, search and 404 passed`);
  } finally {
    await browser.close();
  }
}
