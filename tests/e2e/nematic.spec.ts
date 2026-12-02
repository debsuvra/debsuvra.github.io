import { expect, test } from '@playwright/test';

const route = '/science/experiments/nematic-defects/';

test('worker controls reproduce a seed and restore settings on return', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  await lab.scrollIntoViewIfNeeded();
  const steps = lab.getByTestId('nematic-steps');
  const time = lab.getByTestId('nematic-time');
  const step = lab.getByRole('button', { name: 'Single step' });
  await expect(steps).toHaveText('0');
  await step.focus();
  await step.press('Enter');
  await expect(time).toHaveText('0.025');

  await lab.getByLabel('Initial condition').selectOption('disorder');
  const seed = lab.getByLabel('Seed', { exact: true });
  const reset = lab.getByRole('button', { name: 'Reset with settings' });
  await seed.fill('0');
  await reset.click();
  await expect(lab.getByRole('alert')).toContainText('whole-number seed');
  await expect(steps).toHaveText('1');
  await seed.fill('123');
  await reset.click();
  await expect(steps).toHaveText('0');
  const canvas = lab.locator('.nematic__stage canvas');
  const bitmap = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await expect(canvas).toBeVisible();
  const initial = await bitmap();
  await step.click();
  await expect(steps).toHaveText('1');
  await expect.poll(bitmap).not.toBe(initial);
  await reset.click();
  await expect(steps).toHaveText('0');
  await expect.poll(bitmap).toBe(initial);

  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Science' }).click();
  await expect(page).toHaveURL('/science/');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await lab.scrollIntoViewIfNeeded();
  await expect(steps).toHaveText('0');
  await expect(seed).toHaveValue('123');
  expect(errors).toEqual([]);
});

test('play suspends when the lab leaves the viewport and resumes on return', async ({ page }) => {
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  const play = lab.getByRole('button', { name: 'Play', exact: true });
  await lab.scrollIntoViewIfNeeded();
  await play.click();
  const steps = lab.getByTestId('nematic-steps');
  await expect.poll(async () => Number(await steps.textContent())).toBeGreaterThan(0);
  await page.getByRole('heading', { name: 'Verification and limitations' }).scrollIntoViewIfNeeded();
  await expect(lab).not.toBeInViewport();
  // Allow the single in-flight batch to settle.
  await page.waitForTimeout(180);
  const settled = await steps.textContent();
  await page.waitForTimeout(220);
  await expect(steps).toHaveText(settled!);
  await lab.getByRole('button', { name: 'Pause', exact: true }).scrollIntoViewIfNeeded();
  await expect.poll(async () => Number(await steps.textContent())).toBeGreaterThan(Number(settled));
  await lab.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(play).toBeVisible();
});

test('reduced motion keeps single-step and labels available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  await lab.scrollIntoViewIfNeeded();
  await expect(lab.getByRole('button', { name: 'Play', exact: true })).toHaveCount(0);
  await lab.getByRole('button', { name: 'Single step' }).click();
  await expect(lab.getByTestId('nematic-time')).toHaveText('0.025');
  await lab.getByLabel('Plot').selectOption('defects');
  await expect(lab.getByText('Positive (solid)')).toBeVisible();
});

test('single step after pause waits for the active batch', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      private heldBatch = false;

      override postMessage(message: { type: string; count?: number }) {
        if (message.type === 'advance' && !this.heldBatch) {
          this.heldBatch = true;
          window.addEventListener('release-nematic-batch', () => super.postMessage(message), { once: true });
          document.documentElement.dataset.heldNematicSteps = String(message.count);
          return;
        }
        super.postMessage(message);
      }
    };
  });
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  const steps = lab.getByTestId('nematic-steps');
  await lab.scrollIntoViewIfNeeded();
  await lab.getByRole('button', { name: 'Play', exact: true }).click();
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-held-nematic-steps', /^[1-9]\d*$/);
  const heldSteps = Number(await root.getAttribute('data-held-nematic-steps'));
  await lab.getByRole('button', { name: 'Pause', exact: true }).click();
  await lab.getByRole('button', { name: 'Single step' }).click();
  await expect(steps).toHaveText('0');
  await page.evaluate(() => window.dispatchEvent(new Event('release-nematic-batch')));
  await expect(steps).toHaveText(String(heldSteps + 1));
});

test('a rejected worker advance shows the static fallback', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      override postMessage(message: { type: string }) {
        super.postMessage(message.type === 'advance' ? { ...message, count: 0 } : message);
      }
    };
  });
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  await lab.scrollIntoViewIfNeeded();
  await lab.getByRole('button', { name: 'Single step' }).click();
  await expect(lab.getByText(/simulation worker is unavailable/)).toBeVisible();
  await expect(lab.getByRole('img', { name: /initial neutral pair/ })).toBeVisible();
});

test('missing Worker support keeps the static explanation', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'Worker', { value: undefined }); });
  await page.goto(route);
  const lab = page.getByRole('region', { name: 'Interactive nematic experiment' });
  await lab.scrollIntoViewIfNeeded();
  await expect(lab.getByText(/simulation worker is unavailable/)).toBeVisible();
  await expect(lab.getByRole('img', { name: /initial neutral pair/ })).toBeVisible();
});

test.describe('static fallback', () => {
  test.use({ javaScriptEnabled: false });
  test('renders the initial pair and governing equations', async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('img', { name: /initial neutral pair/ })).toBeVisible();
    await expect(page.locator('math').first()).toBeAttached();
  });
});
