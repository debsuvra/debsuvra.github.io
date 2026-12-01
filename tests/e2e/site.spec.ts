import { expect, test } from '@playwright/test';
import { sections, type Branch } from '../../src/config/site';

test('both branches and their indexes work through links and browser history', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /How things work/ })).toBeVisible();

  for (const branch of Object.keys(sections) as Branch[]) {
    const name = branch === 'science' ? 'Science' : 'Engineering';
    await page.getByRole('link', { name: `Explore ${name}`, exact: true }).click();
    await expect(page).toHaveURL(`/${branch}/`);
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.locator('main')).toBeFocused();
    await expect(page.getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name })).toHaveAttribute('aria-current', 'page');

    for (const category of sections[branch]) {
      await page.getByRole('link', { name: category.title, exact: true }).click();
      await expect(page).toHaveURL(`/${branch}/${category.slug}/`);
      await expect(page.getByRole('heading', { name: category.title })).toBeVisible();
      if (category.slug === 'projects' || category.slug === 'benchmarks') {
        await expect(page.getByRole('link', { name: /TensorFlow Windows GPU/ })).toBeVisible();
      } else if (category.slug === 'experiments') {
        await expect(page.getByRole('link', { name: 'Nematic Defects and Coarsening' })).toBeVisible();
      } else {
        await expect(page.getByText('No entries published yet.')).toBeVisible();
      }
      await page.goBack();
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    await page.goBack();
    await expect(page.getByRole('heading', { name: /How things work/ })).toBeVisible();
  }

  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'About Lab & Forge' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the primary navigation fits a short viewport and the theme survives transitions', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 380 });
  await page.goto('/');
  const links = page.getByRole('navigation', { name: 'Primary' }).getByRole('link');
  for (const link of await links.all()) await expect(link).toBeInViewport();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  const theme = page.getByRole('combobox', { name: 'Theme' });
  await theme.selectOption('dark');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Engineering' }).click();
  await expect(theme).toHaveValue('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('motion stops when the visualization leaves the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 400 });
  await page.goto('/');
  for (const [id, label] of [['science', 'standing waves'], ['engineering', 'task schedule']]) {
    const plot = page.locator(`#${id} canvas`);
    const snapshot = () => plot.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    await plot.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: `Play motion for ${label}` }).click();
    await plot.scrollIntoViewIfNeeded();
    const first = await snapshot();
    await expect.poll(snapshot).not.toBe(first);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(plot).not.toBeInViewport();
    // Check a full batch of animation frames after the intersection update.
    const frames = await plot.evaluate(async (canvas: HTMLCanvasElement) => {
      const waitFrame = () => new Promise(requestAnimationFrame);
      for (let index = 0; index < 3; index++) await waitFrame();
      const before = canvas.toDataURL();
      for (let index = 0; index < 12; index++) await waitFrame();
      return [before, canvas.toDataURL()];
    });
    expect(frames[1]).toBe(frames[0]);
  }
});

test('reduced motion retains both figures and ordinary navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const instrument of ['science', 'engineering']) {
    await page.locator(`#${instrument} canvas`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${instrument} .instrument__still`)).toBeHidden();
    await expect(page.locator(`#${instrument} canvas`)).toBeVisible();
  }
  await expect(page.getByRole('button', { name: /Play motion/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore Engineering' }).click();
  await expect(page.getByRole('heading', { name: 'Engineering', exact: true })).toBeVisible();
});

test('retired post and unknown paths use the 404, and the Atom URL works', async ({ page, request }) => {
  for (const url of ['/2022/12/26/testing-mathjax.html', '/nothing-at-this-address/']) {
    expect((await page.goto(url))?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }
  const feed = await request.get('/feed.xml');
  expect(feed.ok()).toBe(true);
  expect(await feed.text()).toContain('http://www.w3.org/2005/Atom');
  const atom = await feed.text();
  expect(atom).toContain('tensorflow-windows-gpu');
  expect(atom).not.toContain('testing-mathjax');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('both illustrations and branch links are available', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#science .instrument__wave')).toBeVisible();
    await expect(page.locator('#engineering .instrument__task')).toHaveCount(5);
    await page.getByRole('link', { name: 'Explore Science' }).click();
    await expect(page.getByRole('heading', { name: 'Science', exact: true })).toBeVisible();
  });
});
