import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`dashboard, practice catalogue and manual reader at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem('osi-onboarded', '1');
      localStorage.setItem(
        'osi-lab-preferences',
        JSON.stringify({
          state: { language: 'it', hasSeenGuide: true, hasDismissedManualHelp: true },
          version: 4
        })
      );
    });
    await page.goto('/#/curriculum');
    await expect(page.locator('.eco-dashboard-card')).toHaveCount(4);
    // The styles must be present on a direct dashboard visit, before any lazy view is opened.
    await expect(page.locator('.eco-dashboard-card').first()).toHaveCSS('border-radius', '14px');
    await page.locator('.eco-dashboard-card[href="#/practice"]').click();
    const search = page.getByRole('searchbox');
    await search.fill('unfindable-text');
    await expect(page.getByText('Nessuna corrispondenza')).toBeVisible();
    await page.getByRole('button', { name: 'Azzera filtri' }).click();
    await page.locator('.eco-card[href="#/osi"]').click();
    await expect(page).toHaveURL(/#\/osi$/);
    await page.goto('/#/manual');
    await expect(page.locator('[data-manual-root]')).toBeVisible();
    await page.locator('a[href^="#/manual/"]').first().click();
    await expect(page).toHaveURL(/#\/manual\/.+$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
