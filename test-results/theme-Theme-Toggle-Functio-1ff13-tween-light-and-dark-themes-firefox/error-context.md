# Test info

- Name: Theme Toggle Functionality >> user can toggle between light and dark themes
- Location: /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/theme.spec.ts:4:9

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[data-testid="job-card"]') to be visible
    - waiting for" http://localhost:3002/" navigation to finish...
    - navigated to "http://localhost:3002/"

    at /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/theme.spec.ts:9:20
```

# Test source

```ts
   1 | import { expect, test } from '@playwright/test';
   2 |
   3 | test.describe('Theme Toggle Functionality', () => {
   4 |     test('user can toggle between light and dark themes', async ({ page }) => {
   5 |         // Navigate to the homepage
   6 |         await page.goto('/');
   7 |
   8 |         // Wait for the page to load
>  9 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
     |                    ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  10 |
  11 |         // Check the current theme by inspecting the html element
  12 |         const isInitiallyDark = await page.evaluate(() => {
  13 |             return document.documentElement.classList.contains('dark');
  14 |         });
  15 |
  16 |         console.log(`Initial theme is dark: ${isInitiallyDark}`);
  17 |
  18 |         // Find the theme toggle button
  19 |         const themeToggle = page.locator('button[aria-label="Toggle theme"]');
  20 |         await expect(themeToggle).toBeVisible();
  21 |
  22 |         // Click the theme toggle
  23 |         await themeToggle.click();
  24 |
  25 |         // Wait for theme change to apply
  26 |         await page.waitForTimeout(200);
  27 |
  28 |         // Check if the theme changed
  29 |         const isDarkAfterToggle = await page.evaluate(() => {
  30 |             return document.documentElement.classList.contains('dark');
  31 |         });
  32 |
  33 |         console.log(`Theme is dark after first toggle: ${isDarkAfterToggle}`);
  34 |         expect(isDarkAfterToggle).not.toEqual(isInitiallyDark);
  35 |
  36 |         // Toggle again to return to initial state
  37 |         await themeToggle.click();
  38 |
  39 |         // Wait for theme change to apply
  40 |         await page.waitForTimeout(200);
  41 |
  42 |         // Verify it returned to the initial state
  43 |         const isDarkAfterSecondToggle = await page.evaluate(() => {
  44 |             return document.documentElement.classList.contains('dark');
  45 |         });
  46 |
  47 |         console.log(`Theme is dark after second toggle: ${isDarkAfterSecondToggle}`);
  48 |         expect(isDarkAfterSecondToggle).toEqual(isInitiallyDark);
  49 |
  50 |         // Verify theme persistence by reloading the page
  51 |         await page.reload();
  52 |
  53 |         // Wait for the page to load again
  54 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  55 |
  56 |         // Check that the theme persisted after reload
  57 |         const isDarkAfterReload = await page.evaluate(() => {
  58 |             return document.documentElement.classList.contains('dark');
  59 |         });
  60 |
  61 |         console.log(`Theme is dark after reload: ${isDarkAfterReload}`);
  62 |         expect(isDarkAfterReload).toEqual(isInitiallyDark);
  63 |     });
  64 | });
  65 |
```
