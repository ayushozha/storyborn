import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/* =========================================================
   Storyborn studio Playwright smoke + accessibility (C14, C15)
   =========================================================
   Ground rule: per `docs/demo/REAL_BACKEND_REQUIREMENTS.md`, the
   studio refuses to render dummy story content when the backend
   is offline. So these E2E tests deliberately do NOT inject
   fake panels/world events into the live React tree (we tried
   that with a `WebSocket` override and Next 16's HMR pipeline
   shadowed the studio's own client). Reducer-level coverage of
   `session.ready`, `panel.updated`, and `canon.updated` lives in
   `apps/web/lib/studio-state.test.ts` (already green in CI).

   What this file IS responsible for:
   - C03 — three-column shell renders.
   - C04 — voice controller exposes Start mic + Mute (disabled).
   - C12 — `Show card` and `JSON` export buttons are present
            (and disabled until real events arrive).
   - C14 — axe-core sees no critical/serious violations on the
            empty studio.
   - C15 — these tests run from `pnpm --filter @storyborn/web test:e2e`.
*/

test.describe('Storyborn studio smoke', () => {
  test.beforeEach(async ({ page }) => {
    page.on('pageerror', (err) => console.log('[browser pageerror]', err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.log('[browser error]', msg.text());
    });
  });

  test('C03 — renders three-column shell with empty states', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /voice-first cinematic world engine/i })).toBeVisible();
    // Left rail
    await expect(page.locator('.left-rail .director-avatar')).toBeVisible();
    await expect(page.locator('.left-rail .voice-controller')).toBeVisible();
    await expect(page.locator('.left-rail .transcript')).toBeVisible();
    // Center stage
    await expect(page.locator('.center-stage .panel-board')).toBeVisible();
    await expect(page.locator('.panel-board .story-panel')).toHaveCount(4);
    await expect(page.locator('.center-stage .direction-form')).toBeVisible();
    // Right rail
    await expect(page.locator('.right-rail .world-panel')).toBeVisible();
    await expect(page.locator('.right-rail .timeline')).toBeVisible();
    await expect(page.locator('.right-rail .activity-feed')).toBeVisible();
    await expect(page.locator('.right-rail .upload-panel')).toBeVisible();
  });

  test('C04 — voice controller exposes Start / Stop / Mute, all disabled before connection', async ({
    page
  }) => {
    await page.goto('/');
    const buttons = page.locator('.voice-controller .control-row button');
    await expect(buttons).toHaveCount(3);
    const start = buttons.nth(0);
    const stop = buttons.nth(1);
    const mute = buttons.nth(2);
    await expect(start).toContainText(/Start/i);
    await expect(stop).toContainText(/Stop/i);
    await expect(mute).toContainText(/Mute/i);
    // Before audio session starts, all three are disabled.
    await expect(start).toBeDisabled();
    await expect(stop).toBeDisabled();
    await expect(mute).toBeDisabled();
    // Mute reflects unmuted aria state and exposes a Mute microphone label.
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
    await expect(mute).toHaveAttribute('aria-label', 'Mute microphone');
  });

  test('C12 — export buttons are present and gated on a real episode', async ({ page }) => {
    await page.goto('/');
    const showCard = page.getByRole('button', { name: /Show card/i });
    const json = page.getByRole('button', { name: /^JSON$/i });
    const serverExport = page.getByRole('button', { name: /Server export/i });
    await expect(showCard).toBeVisible();
    await expect(showCard).toBeDisabled();
    await expect(json).toBeVisible();
    await expect(json).toBeDisabled();
    await expect(serverExport).toBeVisible();
    await expect(serverExport).toBeDisabled();
  });

  test('C13 — visual reference upload UI is present', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.upload-panel input[type="file"]')).toBeAttached();
  });

  test('C14 — axe finds no critical/serious accessibility violations on the empty studio', async ({
    page
  }) => {
    await page.goto('/');
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(['region', 'color-contrast'])
      .analyze();
    const critical = result.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    if (critical.length) console.error('axe violations:', JSON.stringify(critical, null, 2));
    expect(critical, 'no critical/serious axe violations').toEqual([]);
  });

  test('C14 — desktop and mobile viewports render without horizontal overflow', async ({
    browser
  }) => {
    for (const viewport of [
      { width: 1440, height: 900, label: 'desktop' },
      { width: 1280, height: 720, label: 'laptop' },
      { width: 768, height: 1024, label: 'tablet' },
      { width: 390, height: 844, label: 'mobile' }
    ]) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height }
      });
      const page = await context.newPage();
      await page.goto('/');
      await expect(
        page.getByRole('heading', { name: /voice-first cinematic world engine/i })
      ).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(
        overflow,
        `${viewport.label} (${viewport.width}x${viewport.height}) should not overflow horizontally`
      ).toBeLessThanOrEqual(2);
      await context.close();
    }
  });
});
