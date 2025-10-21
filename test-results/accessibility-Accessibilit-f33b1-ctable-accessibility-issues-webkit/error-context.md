# Test info

- Name: Accessibility tests >> homepage should not have any automatically detectable accessibility issues
- Location: /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/accessibility.spec.ts:5:9

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[data-testid="job-card"]') to be visible
    - waiting for" http://localhost:3002/" navigation to finish...

    at /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/accessibility.spec.ts:10:20
```

# Test source

```ts
   1 | import AxeBuilder from '@axe-core/playwright';
   2 | import { expect, test } from '@playwright/test';
   3 |
   4 | test.describe('Accessibility tests', () => {
   5 |     test('homepage should not have any automatically detectable accessibility issues', async ({ page }) => {
   6 |         // Navigate to the homepage
   7 |         await page.goto('/');
   8 |
   9 |         // Wait for the page to load and job listings to appear
> 10 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
     |                    ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  11 |
  12 |         // Run the accessibility scan
  13 |         const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
  14 |
  15 |         // Output violations for debugging
  16 |         if (accessibilityScanResults.violations.length > 0) {
  17 |             console.log('Accessibility violations:', JSON.stringify(accessibilityScanResults.violations, null, 2));
  18 |         }
  19 |
  20 |         // Expect no violations
  21 |         expect(accessibilityScanResults.violations).toEqual([]);
  22 |     });
  23 |
  24 |     test('search functionality should be keyboard accessible', async ({ page }) => {
  25 |         // Navigate to the homepage
  26 |         await page.goto('/');
  27 |
  28 |         // Wait for the page to load
  29 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  30 |
  31 |         // Focus on the search input using keyboard navigation (Tab)
  32 |         await page.keyboard.press('Tab');
  33 |
  34 |         // Check if the search input is focused
  35 |         const focusedElement = await page.evaluate(() => {
  36 |             const activeElement = document.activeElement;
  37 |             return activeElement ? activeElement.getAttribute('aria-label') : null;
  38 |         });
  39 |
  40 |         expect(focusedElement).toBe('Search jobs');
  41 |
  42 |         // Type in search box
  43 |         await page.keyboard.type('react');
  44 |
  45 |         // Wait for search results to update
  46 |         await page.waitForTimeout(500);
  47 |
  48 |         // Tab to toggle remote filter
  49 |         await page.keyboard.press('Tab');
  50 |
  51 |         // Check focus is on remote toggle
  52 |         const remoteToggleFocused = await page.evaluate(() => {
  53 |             const activeElement = document.activeElement;
  54 |             // Either the label text or aria-label might contain "Remote only"
  55 |             return activeElement ?
  56 |                 (activeElement.textContent?.includes('Remote only') ||
  57 |                     activeElement.getAttribute('aria-label')?.includes('Remote') ||
  58 |                     false) :
  59 |                 false;
  60 |         });
  61 |
  62 |         expect(remoteToggleFocused).toBeTruthy();
  63 |
  64 |         // Activate the remote toggle with keyboard
  65 |         await page.keyboard.press('Space');
  66 |
  67 |         // Wait for filter to apply
  68 |         await page.waitForTimeout(300);
  69 |     });
  70 | });
  71 |
```
