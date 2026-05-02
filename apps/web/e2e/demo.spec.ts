import { expect, test } from '@playwright/test';

test.describe('Storyborn stage demo', () => {
  test('renders exact stage flow and advances through the major beats', async ({ page }) => {
    await page.goto('/demo');

    await expect(page.getByRole('heading', { name: /speak a world into existence/i })).toBeVisible();
    await expect(page.getByText(/SpatialReal Avatar Live/i)).toBeVisible();
    await expect(page.getByLabel('Demo script').getByText(/Today, stories do not come from a prompt box/i)).toBeVisible();
    await expect(page.getByText(/The screen starts empty except the AI Director avatar/i)).toBeVisible();
    const saveToCanon = page.getByRole('button', { name: 'Save to Canon', exact: true });
    await expect(saveToCanon).toBeVisible();

    const next = page.getByRole('button', { name: /Next beat/i });
    await expect(next).toBeEnabled();
    await page.waitForTimeout(1000);
    await next.click();
    await expect(page.getByLabel('Demo script').getByText(/Create a dark manhwa about a failed prince/i)).toBeVisible();
    await expect(page.locator('.demo-avatar-card blockquote')).toContainText(/Beautiful\. I hear cyberpunk tragedy/i);

    await next.click();
    await expect(page.getByText(/Director Agent/i)).toBeVisible();
    await expect(page.getByLabel('BodhiAgent activity feed').getByText(/building Neo Seoul monastery district/i)).toBeVisible();

    await next.click();
    await expect(page.getByText(/EXT\. SEOUL ROOFTOP/i)).toBeVisible();
    await expect(page.locator('.demo-manhwa-panel')).toHaveCount(4);
    await expect(page.locator('.demo-voice-cast').getByText('Narrator', { exact: true })).toBeVisible();

    await next.click();
    await expect(page.getByLabel('Demo script').getByText(/No, make the rival secretly his sister/i)).toBeVisible();
    await expect(page.locator('.demo-canon-card')).toContainText(/family betrayal/i);

    await next.click();
    await expect(page.getByText(/silver hair - cold expression/i)).toBeVisible();

    await next.click();
    await saveToCanon.click();
    await expect(page.getByRole('button', { name: /Canon saved/i })).toBeVisible();

    await next.click();
    await expect(page.locator('.demo-avatar-card blockquote')).toContainText(/Episode Zero is complete/i);
    await expect(page.getByLabel('Demo script').getByText(/STORYBORN is not a comic generator/i)).toBeVisible();
  });

  test('demo route has no horizontal overflow on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/demo');
    await page.getByRole('button', { name: /Next beat/i }).click();
    await page.getByRole('button', { name: /Next beat/i }).click();
    await page.getByRole('button', { name: /Next beat/i }).click();
    await expect(page.locator('.demo-stage')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
