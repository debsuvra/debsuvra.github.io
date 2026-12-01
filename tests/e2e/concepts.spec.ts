import { expect, test } from '@playwright/test';
import { concepts } from '../../src/config/site';

test('opens each distinct prototype, with navigation and no horizontal overflow', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/concepts/two-instruments/');

  for (const concept of concepts) {
    const address = `/concepts/${concept.id}/`;
    if (!page.url().endsWith(address)) {
      await page.getByRole('navigation', { name: 'Homepage concepts' })
        .getByRole('link', { name: concept.name, exact: true }).click();
    }
    await expect(page).toHaveURL(address);
    await expect(page).toHaveTitle(new RegExp(concept.name));
    await expect(page.getByRole('navigation', { name: 'Homepage concepts' })
      .getByRole('link', { name: concept.name })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link')).toHaveCount(4);
    await expect(page.getByRole('button', { name: /Play motion/ }).first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => document.documentElement.clientWidth),
    );
    for (const plot of await page.locator('canvas').all()) {
      await plot.scrollIntoViewIfNeeded();
      await expect.poll(() => plot.evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach(concept.id, { body: screenshot, contentType: 'image/png' });
  }

  expect(errors).toEqual([]);
});

test('theme works with keyboard and persists across concepts', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/concepts/two-instruments/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  const theme = page.getByRole('combobox', { name: 'Theme' });
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('link', { name: 'Field Notes', exact: true }).click();
  await expect(theme).toHaveValue('dark');
  await theme.selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await theme.selectOption('system');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
});

test('workbench switches mode and runs only after play', async ({ page }) => {
  await page.goto('/concepts/shared-workbench/');
  const schedule = page.getByRole('button', { name: 'Task schedule', exact: true });
  await expect(schedule).toBeVisible();
  await schedule.focus();
  await schedule.press('Enter');
  await expect(schedule).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Five tasks across two workers.', { exact: false })).toBeVisible();

  const plot = page.locator('canvas');
  const readPlot = () => plot.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const frame = await readPlot();
  await page.getByRole('button', { name: /Play motion/ }).click();
  await expect.poll(readPlot).not.toBe(frame);
  await page.getByRole('button', { name: /Pause motion/ }).click();
  const paused = await readPlot();
  await expect.poll(readPlot).toBe(paused);
});

test('reduced motion keeps the graphic and its mode selector available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/concepts/shared-workbench/');
  await expect(page.getByRole('button', { name: 'Task schedule', exact: true })).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: /Play motion/ })).toBeHidden();
  await page.getByRole('button', { name: 'Task schedule', exact: true }).click();
  await expect(page.getByText('Five tasks across two workers.', { exact: false })).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('primary links and figure explanations work', async ({ page }) => {
    await page.goto('/concepts/two-instruments/');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Engineering' }).click();
    await expect(page).toHaveURL(/#engineering$/);
    await expect(page.getByRole('heading', { name: 'Engineering' })).toBeVisible();
    await expect(page.locator('figcaption').filter({ hasText: 'Five tasks across two workers.' })).toBeVisible();
  });
});
