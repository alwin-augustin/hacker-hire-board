import { expect, test } from '@playwright/test';

test.describe('Theme Toggle Functionality', () => {
    test('user can toggle between light and dark themes', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for the page to load
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Check the current theme by inspecting the html element
        const isInitiallyDark = await page.evaluate(() => {
            return document.documentElement.classList.contains('dark');
        });

        console.log(`Initial theme is dark: ${isInitiallyDark}`);

        // Find the theme toggle button
        const themeToggle = page.locator('button[aria-label="Toggle theme"]');
        await expect(themeToggle).toBeVisible();

        // Click the theme toggle
        await themeToggle.click();

        // Wait for theme change to apply
        await page.waitForTimeout(200);

        // Check if the theme changed
        const isDarkAfterToggle = await page.evaluate(() => {
            return document.documentElement.classList.contains('dark');
        });

        console.log(`Theme is dark after first toggle: ${isDarkAfterToggle}`);
        expect(isDarkAfterToggle).not.toEqual(isInitiallyDark);

        // Toggle again to return to initial state
        await themeToggle.click();

        // Wait for theme change to apply
        await page.waitForTimeout(200);

        // Verify it returned to the initial state
        const isDarkAfterSecondToggle = await page.evaluate(() => {
            return document.documentElement.classList.contains('dark');
        });

        console.log(`Theme is dark after second toggle: ${isDarkAfterSecondToggle}`);
        expect(isDarkAfterSecondToggle).toEqual(isInitiallyDark);

        // Verify theme persistence by reloading the page
        await page.reload();

        // Wait for the page to load again
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Check that the theme persisted after reload
        const isDarkAfterReload = await page.evaluate(() => {
            return document.documentElement.classList.contains('dark');
        });

        console.log(`Theme is dark after reload: ${isDarkAfterReload}`);
        expect(isDarkAfterReload).toEqual(isInitiallyDark);
    });
});
