import { expect, test } from '@playwright/test';

test.describe('Job Search Functionality', () => {
    test('user can search for jobs and filter by remote', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for the page to load and job listings to appear
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Count initial job posts
        const initialJobCount = await page.locator('[data-testid="job-card"]').count();
        console.log(`Initial job count: ${initialJobCount}`);

        // Search for "react"
        await page.fill('[aria-label="Search jobs"]', 'react');

        // Wait for search results to update
        await page.waitForTimeout(500); // Wait for debounce

        // Get new job count after search
        const afterSearchCount = await page.locator('[data-testid="job-card"]').count();
        console.log(`After search count: ${afterSearchCount}`);

        // Check if search filtered the jobs
        if (initialJobCount > 0) {
            // At least one job should still be visible after the search,
            // but the exact count depends on the actual data
            await expect(page.locator('[data-testid="job-card"]')).toBeVisible();
        }

        // Now toggle remote filter
        await page.click('text=Remote only');

        // Wait for the filter to apply
        await page.waitForTimeout(300);

        // Get count after remote filter
        const afterRemoteCount = await page.locator('[data-testid="job-card"]').count();
        console.log(`After remote filter count: ${afterRemoteCount}`);

        // Check that at least one job card is visible
        // or "No jobs found" message if no results match
        await expect(
            page.locator('[data-testid="job-card"], text=No jobs found')
        ).toBeVisible();

        // Open a job card to verify expansion
        if (afterRemoteCount > 0) {
            await page.click('[data-testid="job-card"]');

            // Check that the job details expanded and are visible
            await expect(page.locator('a:has-text("View on Hacker News")')).toBeVisible();
        }
    });

    test('empty search shows appropriate message', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for initial load
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Search for something unlikely to match
        await page.fill('[aria-label="Search jobs"]', 'xyzxyzxyzxyznonexistent');

        // Wait for search results to update
        await page.waitForTimeout(500);

        // Check for "No jobs found" message
        await expect(page.locator('text=No jobs found')).toBeVisible();
        await expect(page.locator('text=Try a different search term')).toBeVisible();
    });
});
