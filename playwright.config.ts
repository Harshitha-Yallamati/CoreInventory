import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests', // Update this if your tests are in a different directory
  timeout: 30 * 1000,
  expect: {
    timeout: 5000
  },
  fullyParallel: true,
  retries: 0,
  workers: undefined,
  reporter: 'html',
  use: {
    actionTimeout: 0,
    trace: 'on-first-retry',
  },
});
