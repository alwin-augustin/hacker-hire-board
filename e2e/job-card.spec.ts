import { expect, test } from '@playwright/test';

test.describe('Job Card Interactions', () => {
    test('user can expand and collapse job cards', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for job cards to load
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Count the number of job cards
        const jobCardCount = await page.locator('[data-testid="job-card"]').count();

        // Skip test if no job cards are present
        test.skip(jobCardCount === 0, 'No job cards found to test');

        if (jobCardCount > 0) {
            // Get the first job card
            const firstJobCard = page.locator('[data-testid="job-card"]').first();

            // Check initial state - job details should not be visible
            const initialDetailsVisible = await page.locator('a:has-text("View on Hacker News")').isVisible();
            expect(initialDetailsVisible).toBeFalsy();

            // Click to expand the job card
            await firstJobCard.click();

            // Wait for animation
            await page.waitForTimeout(200);

            // Check expanded state - job details should be visible
            await expect(page.locator('a:has-text("View on Hacker News")')).toBeVisible();

            // Click to collapse the job card
            await firstJobCard.click();

            // Wait for animation
            await page.waitForTimeout(200);

            // Check collapsed state - job details should be hidden again
            const finalDetailsVisible = await page.locator('a:has-text("View on Hacker News")').isVisible();
            expect(finalDetailsVisible).toBeFalsy();
        }
    });

    test('job cards display correct information', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for job cards to load
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Count the number of job cards
        const jobCardCount = await page.locator('[data-testid="job-card"]').count();

        // Skip test if no job cards are present
        test.skip(jobCardCount === 0, 'No job cards found to test');

        if (jobCardCount > 0) {
            // Get the first job card
            const firstJobCard = page.locator('[data-testid="job-card"]').first();

            // Check that job card contains essential elements
            await expect(firstJobCard.locator('.job-title')).toBeVisible();
            await expect(firstJobCard.locator('.job-location')).toBeVisible();
            await expect(firstJobCard.locator('.job-date')).toBeVisible();

            // Expand job card to see details
            await firstJobCard.click();

            // Wait for animation
            await page.waitForTimeout(200);

            // Check for Hacker News link
            const hnLink = page.locator('a:has-text("View on Hacker News")');
            await expect(hnLink).toBeVisible();

            // Check that the HN link has an href attribute
            const href = await hnLink.getAttribute('href');
            expect(href).toBeTruthy();
            expect(href).toContain('news.ycombinator.com');
        }
    });
});
