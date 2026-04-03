import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 120000,
  fullyParallel: true,
  reporter: [['html', { open: 'never' }]],
  use: {
    // Tests target the frontend
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  // Natively spin up the E2E Environment in the background
  webServer: [
    {
      command: 'cd ../orchestrator && npm run dev',
      url: 'http://localhost:8080/api/health',
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    },
    {
      command: 'cd ../builder-ui && npm run dev',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      timeout: 120 * 1000,
    }
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
