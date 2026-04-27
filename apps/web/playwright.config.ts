import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PLAYWRIGHT_WEB_PORT ?? 3002);

/**
 * Playwright config for the Storyborn studio.
 *
 * The tests in `e2e/` exercise real Codex C04 / C08 / C12 / C14 / C15
 * acceptance paths. They drive a local Next.js dev server, and each test
 * fakes the browser-side WebSocket so we can deterministically inject
 * the same ServerEvent shapes the real Claude voice server emits — no
 * dummy story content is invented anywhere in the app code itself.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ],
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_PUBLIC_VOICE_WS_URL: `ws://127.0.0.1:${PORT + 100}` // unreachable by design
    }
  }
});
