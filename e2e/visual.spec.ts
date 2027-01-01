import { expect, test } from '@playwright/test';

/**
 * Visual regression baseline: Light/Dark × IT/EN on the main views, desktop and mobile.
 * Opt-in and Chromium-only, because pixel output depends on the browser build and the OS:
 *   npm run test:visual          compare with the committed baseline
 *   npm run test:visual:update   regenerate it after an intentional visual change
 * A diff is a prompt to look at the change, never to silence it.
 */
test.skip(
  ({ browserName }) => browserName !== 'chromium' || !process.env.VISUAL,
  'visual baseline runs only with VISUAL=1 on Chromium'
);

const DESKTOP = ['curriculum', 'manual', 'osi', 'ports', 'glossary'];
const MOBILE = ['curriculum', 'manual', 'glossary'];

for (const theme of ['dark', 'light'] as const) {
  for (const language of ['it', 'en'] as const) {
    test.describe(`${theme} ${language}`, () => {
      test.use({ colorScheme: theme });
      test.beforeEach(async ({ page }) => {
        await page.addInitScript(
          ([t, l]) => {
            localStorage.setItem('ds-theme', t);
            // Skip the first-visit welcome tour: the baseline is the page, not the dialog.
            localStorage.setItem('osi-onboarded', '1');
            localStorage.setItem(
              'osi-lab-preferences',
              JSON.stringify({ state: { language: l, hasSeenGuide: true }, version: 4 })
            );
          },
          [theme, language] as const
        );
      });
      for (const [size, views] of [
        [{ width: 1280, height: 800 }, DESKTOP],
        [{ width: 390, height: 844 }, MOBILE]
      ] as const) {
        for (const view of views) {
          test(`${view} @${size.width}`, async ({ page }) => {
            await page.setViewportSize(size);
            await page.goto(`/#/${view}`);
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
            await expect(page.locator('html')).toHaveAttribute('lang', language);
            await page.evaluate(() => document.fonts.ready);
            await page.waitForFunction(() =>
              document.getAnimations().every((animation) => animation.playState !== 'running')
            );
            await expect(page).toHaveScreenshot(`${theme}-${language}-${size.width}-${view}.png`, {
              fullPage: true,
              // The glossary page is tens of thousands of pixels tall; Chromium then
              // sometimes returns only the viewport, so two captures never match.
              // Compare its first 8000 px (header, filters and the first terms).
              ...(view === 'glossary' ? { clip: { x: 0, y: 0, width: size.width, height: 8000 } } : {}),
              maxDiffPixelRatio: 0.002,
              animations: 'disabled'
            });
          });
        }
      }
    });
  }
}
