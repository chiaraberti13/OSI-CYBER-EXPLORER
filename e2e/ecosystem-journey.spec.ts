import { test, expect } from '@playwright/test';
import { assertCatalogCards, assertDashboardRhythm, assertStats } from '../scripts/eco-rendered';

for (const width of [355, 356, 390, 768, 1440]) {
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
    await assertDashboardRhythm(page, width);
    // The styles must be present on a direct dashboard visit, before any lazy view is opened.
    await expect(page.locator('.eco-dashboard-card').first()).toHaveCSS('border-radius', '14px');
    await page.locator('.eco-dashboard-card[href="#/practice"]').click();
    await expect(page.locator('.eco-stat-top .eco-stat-icon')).toHaveCount(4);
    await expect(page.locator('.eco-card[href="#/osi"] .eco-tile')).toHaveCSS('width', '46px');
    await assertCatalogCards(page, '.eco-catalog-stack .eco-grid .eco-card', width);
    await assertStats(page, width);
    const search = page.getByRole('searchbox');
    await search.fill('unfindable-text');
    await expect(page.getByText('Nessuna corrispondenza')).toBeVisible();
    await page.getByRole('button', { name: 'Azzera filtri' }).click();
    await page.locator('.eco-card[href="#/osi"]').click();
    await expect(page).toHaveURL(/#\/osi$/);
    await page.goto('/#/manual');
    await expect(page.locator('[data-manual-root]')).toBeVisible();
    await assertCatalogCards(page, '.eco-manual-grid .eco-manual-card', width);
    await assertStats(page, width);
    const chapter = page.locator('a.eco-manual-card[href^="#/manual/"]').first();
    await expect(chapter).toHaveCSS('border-radius', '14px');
    await expect(chapter.locator('.eco-tile')).toHaveCSS('width', '46px');
    await expect(chapter.locator('.eco-actions')).toHaveCSS('justify-content', 'space-between');
    await expect(chapter.locator('.eco-actions')).toHaveCSS('border-top-width', '1px');
    await expect(page.locator('.eco-stat-top .eco-stat-icon')).toHaveCount(4);
    await chapter.click();
    await expect(page).toHaveURL(/#\/manual\/.+$/);
    const panel = page.locator('.eco-manual-panel').first();
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS('border-radius', '14px');
    await expect(panel).toHaveCSS('padding-top', width < 768 ? '17px' : '22px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.goto('/#/glossary');
    await assertStats(page, width);
    await expect(page.locator('.eco-glossary .eco-stat-top .eco-stat-icon')).toHaveCount(4);
    await expect(page.locator('.eco-glossary .eco-card').first()).toHaveCSS('border-radius', '14px');
  });
}
