import { defineConfig, devices } from '@playwright/test'
process.env.ENIGMA_TEST_PROJECT ??= `karamel-enigma-test-${process.pid}`
export default defineConfig({
  testDir: './e2e',
  testMatch: [
    'enigma.spec.ts',
    'pati-picasso.spec.ts',
    'pati-studio-upgrades.spec.ts',
    'pati-bucket.spec.ts',
    'pati-mobile-layout.spec.ts',
    'pati-letter-help.spec.ts',
    'hangman-online.spec.ts',
  ],
  fullyParallel: false,
  globalTeardown: './e2e/enigma-server-teardown.ts',
  use: {
    baseURL: 'http://127.0.0.1:4181',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node scripts/start-enigma-test-server.mjs',
    url: 'http://127.0.0.1:4181/healthz',
    reuseExistingServer: false,
    timeout: 240000,
  },
})
