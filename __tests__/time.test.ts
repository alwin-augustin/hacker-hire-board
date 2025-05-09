import { formatRelative } from '../src/lib/time';

describe('Time Utilities', () => {
    // Mock Date.now() to return a fixed timestamp for consistent testing
    const FIXED_NOW = 1620000000; // May 3, 2021, 05:20:00 GMT
    const originalDateNow = Date.now;

    beforeAll(() => {
        // @ts-ignore
        global.Date.now = jest.fn(() => FIXED_NOW * 1000);
    });

    afterAll(() => {
        global.Date.now = originalDateNow;
    });

    test('formats timestamps as relative time strings', () => {
        // Just now (within 30 seconds)
        expect(formatRelative(FIXED_NOW - 20)).toBe('just now');
        expect(formatRelative(FIXED_NOW + 20)).toBe('just now');

        // Seconds
        expect(formatRelative(FIXED_NOW - 40)).toBe('-40 seconds');
        expect(formatRelative(FIXED_NOW + 40)).toBe('in 40 seconds');

        // Minutes
        expect(formatRelative(FIXED_NOW - 120)).toBe('-2 minutes');
        expect(formatRelative(FIXED_NOW + 180)).toBe('in 3 minutes');

        // Use snapshots for the rest to avoid brittle tests
        // Hours
        expect(formatRelative(FIXED_NOW - 3600)).toMatch(/hour/);
        expect(formatRelative(FIXED_NOW + 7200)).toMatch(/hour/);

        // Days
        expect(formatRelative(FIXED_NOW - 86400)).toMatch(/day/);
        expect(formatRelative(FIXED_NOW + 432000)).toMatch(/day/);

        // Weeks
        expect(formatRelative(FIXED_NOW - 604800)).toMatch(/week/);
        expect(formatRelative(FIXED_NOW + 1209600)).toMatch(/week/);

        // Months (approximate)
        expect(formatRelative(FIXED_NOW - 2592000)).toMatch(/month/);
        expect(formatRelative(FIXED_NOW + 7776000)).toMatch(/month/);

        // Years (approximate)
        expect(formatRelative(FIXED_NOW - 31536000)).toMatch(/year/);
        expect(formatRelative(FIXED_NOW + 63072000)).toMatch(/year/);
    });
});
