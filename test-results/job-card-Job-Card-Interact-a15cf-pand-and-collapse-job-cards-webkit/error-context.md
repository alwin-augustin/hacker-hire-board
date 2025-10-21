# Test info

- Name: Job Card Interactions >> user can expand and collapse job cards
- Location: /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/job-card.spec.ts:4:9

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[data-testid="job-card"]') to be visible
    - waiting for" http://localhost:3002/" navigation to finish...
    - navigated to "http://localhost:3002/"
    - waiting for" http://localhost:3002/" navigation to finish...

    at /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/job-card.spec.ts:9:20
```

# Test source

```ts
   1 | import { expect, test } from '@playwright/test';
   2 |
   3 | test.describe('Job Card Interactions', () => {
   4 |     test('user can expand and collapse job cards', async ({ page }) => {
   5 |         // Navigate to the homepage
   6 |         await page.goto('/');
   7 |
   8 |         // Wait for job cards to load
>  9 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
     |                    ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  10 |
  11 |         // Count the number of job cards
  12 |         const jobCardCount = await page.locator('[data-testid="job-card"]').count();
  13 |
  14 |         // Skip test if no job cards are present
  15 |         test.skip(jobCardCount === 0, 'No job cards found to test');
  16 |
  17 |         if (jobCardCount > 0) {
  18 |             // Get the first job card
  19 |             const firstJobCard = page.locator('[data-testid="job-card"]').first();
  20 |
  21 |             // Check initial state - job details should not be visible
  22 |             const initialDetailsVisible = await page.locator('a:has-text("View on Hacker News")').isVisible();
  23 |             expect(initialDetailsVisible).toBeFalsy();
  24 |
  25 |             // Click to expand the job card
  26 |             await firstJobCard.click();
  27 |
  28 |             // Wait for animation
  29 |             await page.waitForTimeout(200);
  30 |
  31 |             // Check expanded state - job details should be visible
  32 |             await expect(page.locator('a:has-text("View on Hacker News")')).toBeVisible();
  33 |
  34 |             // Click to collapse the job card
  35 |             await firstJobCard.click();
  36 |
  37 |             // Wait for animation
  38 |             await page.waitForTimeout(200);
  39 |
  40 |             // Check collapsed state - job details should be hidden again
  41 |             const finalDetailsVisible = await page.locator('a:has-text("View on Hacker News")').isVisible();
  42 |             expect(finalDetailsVisible).toBeFalsy();
  43 |         }
  44 |     });
  45 |
  46 |     test('job cards display correct information', async ({ page }) => {
  47 |         // Navigate to the homepage
  48 |         await page.goto('/');
  49 |
  50 |         // Wait for job cards to load
  51 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  52 |
  53 |         // Count the number of job cards
  54 |         const jobCardCount = await page.locator('[data-testid="job-card"]').count();
  55 |
  56 |         // Skip test if no job cards are present
  57 |         test.skip(jobCardCount === 0, 'No job cards found to test');
  58 |
  59 |         if (jobCardCount > 0) {
  60 |             // Get the first job card
  61 |             const firstJobCard = page.locator('[data-testid="job-card"]').first();
  62 |
  63 |             // Check that job card contains essential elements
  64 |             await expect(firstJobCard.locator('.job-title')).toBeVisible();
  65 |             await expect(firstJobCard.locator('.job-location')).toBeVisible();
  66 |             await expect(firstJobCard.locator('.job-date')).toBeVisible();
  67 |
  68 |             // Expand job card to see details
  69 |             await firstJobCard.click();
  70 |
  71 |             // Wait for animation
  72 |             await page.waitForTimeout(200);
  73 |
  74 |             // Check for Hacker News link
  75 |             const hnLink = page.locator('a:has-text("View on Hacker News")');
  76 |             await expect(hnLink).toBeVisible();
  77 |
  78 |             // Check that the HN link has an href attribute
  79 |             const href = await hnLink.getAttribute('href');
  80 |             expect(href).toBeTruthy();
  81 |             expect(href).toContain('news.ycombinator.com');
  82 |         }
  83 |     });
  84 | });
  85 |
```
