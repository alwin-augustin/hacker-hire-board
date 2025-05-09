import { GET } from '../src/app/api/jobs/route';
import { fetchLatestHiringThread } from '../src/lib/hn';
import { parseJob } from '../src/lib/parseJob';

// Mock the dependencies AT THE TOP LEVEL of this file
jest.mock('../src/lib/hn');
jest.mock('../src/lib/parseJob');

// Mock NextResponse separately if needed, but rely on jest.setup.js first

describe('Jobs API Route', () => {
    const mockRawPosts = [
        { id: 1, author: 'user1', time: 1620000000, text: 'Job 1' },
        { id: 2, author: 'user2', time: 1620100000, text: 'Job 2' },
        { id: 3, author: 'user3', time: 1620050000, text: 'Job 3' }
    ];

    // Corrected JobPost structure for mock
    const mockParsedPosts = [
        { id: '1', author: 'user1', timestamp: '1620000000', description: 'Job 1', position: 'Title 1', location: 'loc1', company: 'comp1', email: '', url: '', technologies: [], regions: [], offersVisa: false, parentId: 'p1' },
        { id: '2', author: 'user2', timestamp: '1620100000', description: 'Job 2', position: 'Title 2', location: 'loc2', company: 'comp2', email: '', url: '', technologies: [], regions: [], offersVisa: false, parentId: 'p2' },
        { id: '3', author: 'user3', timestamp: '1620050000', description: 'Job 3', position: 'Title 3', location: 'loc3', company: 'comp3', email: '', url: '', technologies: [], regions: [], offersVisa: false, parentId: 'p3' }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        console.error = jest.fn();
        // Ensure mocks are reset and configured for each test
        (fetchLatestHiringThread as jest.Mock).mockResolvedValue(mockRawPosts);
        (parseJob as jest.Mock).mockImplementation((post) => {
            return mockParsedPosts.find(p => p.id === post.id.toString()) || null;
        });
    });

    test('returns sorted job posts with cache headers', async () => {
        const response = await GET() as any;
        expect(fetchLatestHiringThread).toHaveBeenCalledTimes(1);
        expect(parseJob).toHaveBeenCalledTimes(3);
        // Use the properties from the mock in jest.setup.js
        expect(response.data).toEqual(expect.arrayContaining([
            expect.objectContaining({ id: '2' }),
            expect.objectContaining({ id: '3' }),
            expect.objectContaining({ id: '1' })
        ]));
        expect(response.data[0].id).toBe('2');
        expect(response.options?.headers?.get('Cache-Control')).toContain('s-maxage=3600');
    });

    test('handles fetch errors gracefully', async () => {
        (fetchLatestHiringThread as jest.Mock).mockRejectedValue(new Error('Network error'));
        const response = await GET() as any;
        expect(console.error).toHaveBeenCalled();
        expect(response.data).toEqual({ error: 'Failed to fetch job posts' });
        expect(response.options?.status).toBe(500);
    });
});
