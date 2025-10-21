# Test info

- Name: Accessibility tests >> search functionality should be keyboard accessible
- Location: /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/accessibility.spec.ts:24:9

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[data-testid="job-card"]') to be visible

    at /Users/alwin.augustin/Desktop/Projects/HN/hn-hiring-board/e2e/accessibility.spec.ts:29:20
```

# Page snapshot

```yaml
- 'heading "Application error: a client-side exception has occurred while loading localhost (see the browser console for more information)." [level=2]'
- button "Open Next.js Dev Tools":
    - img
- button "Open issues overlay": 1 Issue
- button "Collapse issues badge":
    - img
- navigation:
    - button "previous" [disabled]:
        - img "previous"
    - text: 1/1
    - button "next" [disabled]:
        - img "next"
- img
- img
- text: Next.js 15.3.1 Webpack
- img
- dialog "Runtime Error":
    - text: Runtime Error
    - button "Copy Stack Trace":
        - img
    - button "No related documentation found" [disabled]:
        - img
    - link "Learn more about enabling Node.js inspector for server code with Chrome DevTools":
        - /url: https://nextjs.org/docs/app/building-your-application/configuring/debugging#server-side-code
        - img
    - paragraph: 'Error: React is not defined'
    - paragraph:
        - img
        - text: src/components/JobsShell.tsx (36:5) @ JobsShell
        - button "Open in editor":
            - img
    - text: '34 | }; 35 | > 36 | return ( | ^ 37 | <div className="space-y-6"> 38 | <div className="flex flex-col sm:flex-row gap-4"> 39 | <div className="flex-1">'
    - paragraph: Call Stack 7
    - text: JobsShell
    - button:
        - img
    - text: src/components/JobsShell.tsx (36:5) _callee$
    - button:
        - img
    - text: src/app/page.tsx (25:13) tryCatch
    - button:
        - img
    - text: src/app/page.tsx (2:1) Generator.eval
    - button:
        - img
    - text: src/app/page.tsx (2:1) Generator.eval [as next]
    - button:
        - img
    - text: src/app/page.tsx (2:1) asyncGeneratorStep
    - button:
        - img
    - text: src/app/page.tsx (2:1) _next
    - button:
        - img
    - text: src/app/page.tsx (2:1)
- contentinfo:
    - region "Error feedback":
        - paragraph:
            - link "Was this helpful?":
                - /url: https://nextjs.org/telemetry#error-feedback
        - button "Mark as helpful"
        - button "Mark as not helpful"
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
  10 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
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
> 29 |         await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
     |                    ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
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
