# Test info

- Name: Job Search Functionality >> user can search for jobs and filter by remote
- Location: /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/search.spec.ts:4:9

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[data-testid="job-card"]') to be visible
    - waiting for" http://localhost:3002/" navigation to finish...

    at /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/search.spec.ts:9:20
```

# Test source

```ts
   1 | import { expect, test } from '@playwright/test';
   2 |
   3 | test.describe('Job Search Functionality', () => {
   4 |     test('user can search for jobs and filter by remote', async ({ page }) => {
   5 |         // Navigate to the homepage
   6 |         await page.goto('/');
   7 |
   8 |         // Wait for the page to load and job listings to appear
>  9 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
     |                    ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  10 |
  11 |         // Count initial job posts
  12 |         const initialJobCount = await page.locator('[data-testid="job-card"]').count();
  13 |         console.log(`Initial job count: ${initialJobCount}`);
  14 |
  15 |         // Search for "react"
  16 |         await page.fill('[aria-label="Search jobs"]', 'react');
  17 |
  18 |         // Wait for search results to update
  19 |         await page.waitForTimeout(500); // Wait for debounce
  20 |
  21 |         // Get new job count after search
  22 |         const afterSearchCount = await page.locator('[data-testid="job-card"]').count();
  23 |         console.log(`After search count: ${afterSearchCount}`);
  24 |
  25 |         // Check if search filtered the jobs
  26 |         if (initialJobCount > 0) {
  27 |             // At least one job should still be visible after the search,
  28 |             // but the exact count depends on the actual data
  29 |             await expect(page.locator('[data-testid="job-card"]')).toBeVisible();
  30 |         }
  31 |
  32 |         // Now toggle remote filter
  33 |         await page.click('text=Remote only');
  34 |
  35 |         // Wait for the filter to apply
  36 |         await page.waitForTimeout(300);
  37 |
  38 |         // Get count after remote filter
  39 |         const afterRemoteCount = await page.locator('[data-testid="job-card"]').count();
  40 |         console.log(`After remote filter count: ${afterRemoteCount}`);
  41 |
  42 |         // Check that at least one job card is visible
  43 |         // or "No jobs found" message if no results match
  44 |         await expect(
  45 |             page.locator('[data-testid="job-card"], text=No jobs found')
  46 |         ).toBeVisible();
  47 |
  48 |         // Open a job card to verify expansion
  49 |         if (afterRemoteCount > 0) {
  50 |             await page.click('[data-testid="job-card"]');
  51 |
  52 |             // Check that the job details expanded and are visible
  53 |             await expect(page.locator('a:has-text("View on Hacker News")')).toBeVisible();
  54 |         }
  55 |     });
  56 |
  57 |     test('empty search shows appropriate message', async ({ page }) => {
  58 |         // Navigate to the homepage
  59 |         await page.goto('/');
  60 |
  61 |         // Wait for initial load
  62 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  63 |
  64 |         // Search for something unlikely to match
  65 |         await page.fill('[aria-label="Search jobs"]', 'xyzxyzxyzxyznonexistent');
  66 |
  67 |         // Wait for search results to update
  68 |         await page.waitForTimeout(500);
  69 |
  70 |         // Check for "No jobs found" message
  71 |         await expect(page.locator('text=No jobs found')).toBeVisible();
  72 |         await expect(page.locator('text=Try a different search term')).toBeVisible();
  73 |     });
  74 | });
  75 |
```
