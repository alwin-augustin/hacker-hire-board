import { fetchLatestHiringThread, getCurrentMonthYear } from '../src/lib/hn';

// Mock fetch globally
global.fetch = jest.fn();

describe('Hacker News API Utilities', () => {
    const originalConsoleError = console.error;

    beforeEach(() => {
        jest.clearAllMocks();
        console.error = jest.fn();
    });

    afterEach(() => {
        console.error = originalConsoleError;
    });

    test('getCurrentMonthYear returns the current month and year', () => {
        const mockDate = new Date(2023, 3, 15); // April 15, 2023
        const originalDate = global.Date;

        // Mock Date constructor to always return the same date
        global.Date = jest.fn(() => mockDate) as any;
        global.Date.now = originalDate.now;

        expect(getCurrentMonthYear()).toBe('April 2023');

        // Restore original Date
        global.Date = originalDate;
    });

    test('fetchLatestHiringThread fetches and returns job posts', async () => {
        // Mock date for consistent testing
        const mockDate = new Date(2023, 3, 15); // April 15, 2023
        const originalDate = global.Date;
        global.Date = jest.fn(() => mockDate) as any;
        global.Date.now = jest.fn(() => mockDate.getTime());

        // Mock Algolia API response
        const mockAlgoliaResponse = {
            hits: [
                {
                    objectID: '12345',
                    title: 'Ask HN: Who is hiring? (April 2023)',
                    created_at_i: 1680307200 // April 1, 2023
                }
            ]
        };

        // Mock Firebase API responses
        const mockStoryResponse = {
            id: 12345,
            by: 'whoishiring',
            time: 1680307200,
            title: 'Ask HN: Who is hiring? (April 2023)',
            kids: [67890, 11111, 22222] // Comment IDs
        };

        const mockComments = [
            {
                id: 67890,
                by: 'company1',
                time: 1680310800,
                text: 'Company1 | Software Engineer | San Francisco | REMOTE',
            },
            {
                id: 11111,
                by: 'company2',
                time: 1680314400,
                text: 'Company2 | Data Scientist | New York | ONSITE',
            },
            {
                id: 22222,
                by: 'company3',
                time: 1680318000,
                text: 'Company3 | Product Manager | London | HYBRID',
            }
        ];

        // Setup fetch mocks
        (fetch as jest.Mock)
            // First call - Algolia API
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockAlgoliaResponse
            })
            // Second call - Firebase API for story
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockStoryResponse
            })
            // Subsequent calls - Firebase API for comments
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockComments[0]
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockComments[1]
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => mockComments[2]
            });

        // Execute function
        const result = await fetchLatestHiringThread();

        // Verify results
        expect(result).toHaveLength(3);

        // Check that each item has expected structure
        result.forEach((post, index) => {
            expect(post).toEqual({
                id: mockComments[index].id,
                author: mockComments[index].by,
                time: mockComments[index].time,
                text: mockComments[index].text
            });
        });

        // Verify API calls
        expect(fetch).toHaveBeenCalledTimes(5);
        expect((fetch as jest.Mock).mock.calls[0][0]).toContain('https://hn.algolia.com/api/v1/search');
        expect((fetch as jest.Mock).mock.calls[1][0]).toBe('https://hacker-news.firebaseio.com/v0/item/12345.json');

        // Restore original Date
        global.Date = originalDate;
    });

    test('fetchLatestHiringThread handles API errors', async () => {
        // Mock Algolia API error
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            status: 500
        });

        // Execute and expect error
        await expect(fetchLatestHiringThread()).rejects.toThrow('Algolia API returned 500');
        expect(console.error).toHaveBeenCalled();
    });
});
