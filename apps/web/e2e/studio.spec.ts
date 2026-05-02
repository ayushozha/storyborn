import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Storyborn cinematic landing', () => {
  test.beforeEach(async ({ page }) => {
    page.on('pageerror', (err) => console.log('[browser pageerror]', err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.log('[browser error]', msg.text());
    });
  });

  test('renders the cinematic landing hero with working primary routes', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('navigation', { name: /Storyborn navigation/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Speak a world into/i })).toBeVisible();
    await expect(page.getByText(/LIVE DIRECTOR SYSTEM/i)).toBeVisible();
    await expect(page.getByLabel(/Live AI Director console/i)).toBeVisible();
    await expect(page.getByLabel(/Live production pipeline/i)).toContainText(/Director/);

    await expect(page.getByRole('link', { name: /Open Studio/i }).first()).toHaveAttribute(
      'href',
      '/dashboard'
    );
    await expect(page.getByRole('link', { name: /^Demo$/i }).first()).toHaveAttribute(
      'href',
      '/demo'
    );
  });

  test('uses real Storyborn visual assets for the format and canon sections', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Formats/i }).click();
    await expect(
      page.getByRole('heading', { name: /same story can become a panel/i })
    ).toBeVisible();
    await expect(page.locator('.sb-format-card')).toHaveCount(4);

    const formatImagesLoaded = await page.locator('.sb-format-card img').evaluateAll((imgs) =>
      imgs.every((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)
    );
    expect(formatImagesLoaded).toBe(true);

    await page.getByRole('link', { name: /Canon/i }).click();
    await expect(
      page.getByRole('heading', { name: /world rewrites itself live/i })
    ).toBeVisible();
    await expect(page.getByText(/Rival is secretly his sister/i)).toBeVisible();

    const retconLoaded = await page.locator('.sb-retcon-image img').evaluate((img) => {
      return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
    });
    expect(retconLoaded).toBe(true);
  });

  test('keeps the cinematic animation hooks active', async ({ page }) => {
    await page.goto('/');

    const animations = await page.evaluate(() => {
      const animationName = (selector: string) => {
        const element = document.querySelector(selector);
        return element ? getComputedStyle(element).animationName : '';
      };
      return {
        title: animationName('.sb-title span'),
        avatar: animationName('.sb-avatar-head'),
        ribbon: animationName('.sb-agent-track'),
        waveform: animationName('.sb-wave i')
      };
    });

    expect(animations.title).toContain('sb-text-light');
    expect(animations.avatar).toContain('sb-avatar-breathe');
    expect(animations.ribbon).toContain('sb-marquee');
    expect(animations.waveform).toContain('sb-wave');
  });

  test('has no critical or serious accessibility violations', async ({ page }) => {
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

  test('renders without horizontal overflow across desktop and mobile sizes', async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 960, label: 'desktop' },
      { width: 1280, height: 720, label: 'laptop' },
      { width: 768, height: 1024, label: 'tablet' },
      { width: 390, height: 844, label: 'mobile' }
    ]) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height }
      });
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.getByRole('heading', { name: /Speak a world into/i })).toBeVisible();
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
