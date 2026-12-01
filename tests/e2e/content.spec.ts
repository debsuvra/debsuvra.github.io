import { expect, test } from '@playwright/test';

test('flagship project and measured benchmark are navigable', async ({ page }) => {
  const project = '/engineering/projects/tensorflow-windows-gpu/';
  const benchmark = '/engineering/benchmarks/tensorflow-windows-gpu-matmul/';
  await page.goto('/engineering/projects/');
  await page.getByRole('link', { name: 'TensorFlow Windows GPU', exact: true }).click();
  await expect(page).toHaveURL(project);
  await expect(page.getByRole('heading', { name: 'TensorFlow Windows GPU', exact: true })).toBeVisible();
  await expect(page.getByText('Unofficial community fork')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Issue tracker' })).toHaveAttribute(
    'href', 'https://github.com/debsuvra/tensorflow-windows-gpu/issues',
  );
  await expect(page.getByRole('region', { name: 'Portable wheel requirements' }).getByRole('table')).toBeVisible();
  await expect(page.locator('pre.astro-code').first()).toContainText('tensorflow[and-cuda]');
  await page.getByRole('link', { name: 'benchmark page' }).click();
  await expect(page).toHaveURL(benchmark);
  const table = page.getByRole('region', { name: 'Measured MatMul latency and throughput' }).getByRole('table');
  await expect(table.getByText('229.5 TFLOPS', { exact: true })).toBeVisible();
  await expect(table.getByText('233.4 TFLOPS', { exact: true })).toBeVisible();
  await expect.poll(() => table.evaluate((element) => element.scrollWidth))
    .toBeLessThanOrEqual(await table.evaluate((element) => element.parentElement!.clientWidth));
  await expect(page.locator('math').first()).toBeAttached();
  await expect(page.getByRole('link', { name: 'TensorFlow Windows GPU', exact: true })).toHaveAttribute('href', project);
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});
