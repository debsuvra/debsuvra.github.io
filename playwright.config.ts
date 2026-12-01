import { defineConfig, devices } from '@playwright/test';

const url = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 2,
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4321',
    url,
    env: { ASTRO_DEV_BACKGROUND: '0', LABFORGE_GITHUB_OFFLINE: '1' },
    reuseExistingServer: !process.env.CI,
  },
});
