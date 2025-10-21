import { NextRequest } from 'next/server';
import { GET } from '../src/app/api/search/route';
import { fetchLatestHiringThread } from '../src/lib/hn';
import { parseJob } from '../src/lib/parseJob';
import { JobPost } from '../src/types/job';

// Mock the dependencies
jest.mock('../src/lib/hn');
jest.mock('../src/lib/parseJob');
jest.mock('next/server', () => {
    return {
        NextRequest: jest.fn().mockImplementation((url) => {
            return {
                nextUrl: {
                    searchParams: new URLSearchParams(url.split('?')[1] || '')
                }
            };
        }),
        NextResponse: jest.requireActual('next/server').NextResponse
    };
});

describe('Search API Route', () => {
    const mockRawPosts = [
        { id: 1, author: 'company1', time: 1620000000, text: 'Python Developer in New York' },
        { id: 2, author: 'company2', time: 1620100000, text: 'Senior JavaScript Developer | REMOTE' },
        { id: 3, author: 'company3', time: 1620050000, text: 'React Engineer | Python knowledge a plus' }
    ];

    const mockParsedPosts: JobPost[] = [
        {
            id: '1',
            author: 'company1',
            timestamp: '1620000000',
            description: 'Python Developer in New York',
            position: 'Python Developer',
            location: 'New York',
            company: 'Company 1',
            email: '',
            url: '',
            technologies: ['Python'],
            regions: [],
            offersVisa: false,
            parentId: 'p1'
        },
        {
            id: '2',
            author: 'company2',
            timestamp: '1620100000',
            description: 'Senior JavaScript Developer | REMOTE',
            position: 'Senior JavaScript Developer',
            location: 'Remote',
            company: 'Company 2',
            email: '',
            url: '',
            technologies: ['JavaScript'],
            regions: ['Remote'],
            offersVisa: false,
            parentId: 'p2'
        },
        {
            id: '3',
            author: 'company3',
            timestamp: '1620050000',
            description: 'React Engineer | Python knowledge a plus',
            position: 'React Engineer',
            location: 'Unspecified',
            company: 'Company 3',
            email: '',
            url: '',
            technologies: ['React', 'Python'],
            regions: [],
            offersVisa: false,
            parentId: 'p3'
        }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        console.error = jest.fn();

        // Setup mocks
        (fetchLatestHiringThread as jest.Mock).mockResolvedValue(mockRawPosts);
        (parseJob as jest.Mock).mockImplementation((post) => {
            return mockParsedPosts.find(p => p.id === post.id.toString()) || null;
        });

        // Reset environment variables
        process.env.AI_SEARCH = undefined;
    });

    test('searches for jobs by query', async () => {
        const request = new NextRequest('http://localhost/api/search?q=python');
        const response = await GET(request) as any;

        // Verify API was called
        expect(fetchLatestHiringThread).toHaveBeenCalledTimes(1);

        // Verify correct filtering and ranking
        expect(response.data.results.length).toBe(2); // Two posts contain "python"

        // Python Developer should be ranked higher than the post with Python in text
        expect(response.data.results[0].id).toBe('1');
        expect(response.data.results[1].id).toBe('3');

        // Verify metadata
        expect(response.data.query).toBe('python');
        expect(response.data.count).toBe(2);
        expect(response.data.ai).toBe(false);
    });

    test('filters by remote status', async () => {
        const request = new NextRequest('http://localhost/api/search?q=developer&remote=1');
        const response = await GET(request) as any;

        // Should only return remote jobs
        expect(response.data.results.length).toBe(1);
        expect(response.data.results[0].regions).toContain('Remote');
        expect(response.data.results[0].id).toBe('2');
        expect(response.data.remote).toBe(true);
    });

    test('handles case-insensitive search', async () => {
        const request = new NextRequest('http://localhost/api/search?q=PYTHON');
        const response = await GET(request) as any;

        // Should find matches regardless of case
        expect(response.data.results.length).toBe(2);
    });

    test('returns AI flag when enabled', async () => {
        // Set environment variable
        process.env.AI_SEARCH = 'true';

        const request = new NextRequest('http://localhost/api/search?q=python&ai');
        const response = await GET(request) as any;

        expect(response.data.ai).toBe(true);
    });

    test('returns 400 for missing query parameter', async () => {
        const request = new NextRequest('http://localhost/api/search');
        const response = await GET(request) as any;

        expect(response.options?.status).toBe(400);
        expect(response.data).toEqual({ error: 'Missing q parameter' });
    });

    test('returns 422 for invalid remote parameter', async () => {
        const request = new NextRequest('http://localhost/api/search?q=python&remote=invalid');
        const response = await GET(request) as any;

        expect(response.options?.status).toBe(422);
        expect(response.data).toEqual({ error: 'Invalid remote parameter, must be 0 or 1' });
    });

    test('returns 422 for unsupported query parameter', async () => {
        const request = new NextRequest('http://localhost/api/search?q=python&unsupported=value');
        const response = await GET(request) as any;

        expect(response.options?.status).toBe(422);
        expect(response.data).toEqual({ error: 'Unsupported parameter: unsupported' });
    });

    test('handles fetch errors gracefully', async () => {
        // Mock an error
        const errorMessage = 'Network error';
        (fetchLatestHiringThread as jest.Mock).mockRejectedValue(new Error(errorMessage));

        const request = new NextRequest('http://localhost/api/search?q=python');
        const response = await GET(request) as any;

        // Verify error logging
        expect(console.error).toHaveBeenCalled();

        // Verify error response
        expect(response.data).toEqual({ error: 'Failed to search job posts' });
        expect(response.options?.status).toBe(500);
    });
});
