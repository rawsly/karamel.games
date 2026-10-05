import { defineConfig, devices } from '@playwright/test'

process.env.RADIO_TEST_CONTAINER_NAME ??= `karamel-games-radio-test-${process.pid}`

export default defineConfig({
  testDir: './e2e',
  testMatch: ['world-radio-production.spec.ts', 'world-radio-globe.spec.ts'],
  fullyParallel: false,
  globalTeardown: './e2e/radio-server-teardown.ts',
  use: {
    baseURL: 'http://localhost:4180',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node scripts/start-radio-test-server.mjs',
    url: 'http://localhost:4180/healthz',
    reuseExistingServer: false,
  },
})
