import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Accessibility tests', () => {
    test('homepage should not have any automatically detectable accessibility issues', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for the page to load and job listings to appear
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Run the accessibility scan
        const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

        // Output violations for debugging
        if (accessibilityScanResults.violations.length > 0) {
            console.log('Accessibility violations:', JSON.stringify(accessibilityScanResults.violations, null, 2));
        }

        // Expect no violations
        expect(accessibilityScanResults.violations).toEqual([]);
    });

    test('search functionality should be keyboard accessible', async ({ page }) => {
        // Navigate to the homepage
        await page.goto('/');

        // Wait for the page to load
        await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });

        // Focus on the search input using keyboard navigation (Tab)
        await page.keyboard.press('Tab');

        // Check if the search input is focused
        const focusedElement = await page.evaluate(() => {
            const activeElement = document.activeElement;
            return activeElement ? activeElement.getAttribute('aria-label') : null;
        });

        expect(focusedElement).toBe('Search jobs');

        // Type in search box
        await page.keyboard.type('react');

        // Wait for search results to update
        await page.waitForTimeout(500);

        // Tab to toggle remote filter
        await page.keyboard.press('Tab');

        // Check focus is on remote toggle
        const remoteToggleFocused = await page.evaluate(() => {
            const activeElement = document.activeElement;
            // Either the label text or aria-label might contain "Remote only"
            return activeElement ?
                (activeElement.textContent?.includes('Remote only') ||
                    activeElement.getAttribute('aria-label')?.includes('Remote') ||
                    false) :
                false;
        });

        expect(remoteToggleFocused).toBeTruthy();

        // Activate the remote toggle with keyboard
        await page.keyboard.press('Space');

        // Wait for filter to apply
        await page.waitForTimeout(300);
    });
});
