import { renderHook, waitFor } from '@testing-library/react';
import { useJobs } from '../src/hooks/useJobs';
import { JobPost } from '../src/types/job';

// Mock SWR behavior
const mockJobsData: JobPost[] = [
    {
        id: '1',
        author: 'company1',
        timestamp: '1620000000',
        description: 'Test job 1',
        position: 'Senior Developer',
        location: 'SF',
        company: 'Company 1',
        email: '',
        url: 'https://example.com/1',
        technologies: [],
        regions: ['Remote'],
        offersVisa: false,
        parentId: 'p1'
    },
    {
        id: '2',
        author: 'company2',
        timestamp: '1620100000',
        description: 'Test job 2',
        position: 'Junior Developer',
        location: 'NYC',
        company: 'Company 2',
        email: '',
        url: 'https://example.com/2',
        technologies: [],
        regions: [],
        offersVisa: true,
        parentId: 'p2'
    }
];

// Mock the SWR hook
jest.mock('swr', () => ({
    __esModule: true,
    default: jest.fn((_key: string, _fetcher: any, _options: any) => {
        return {
            data: mockJobsData,
            error: null,
            isLoading: false
        };
    })
}));

describe('useJobs hook', () => {
    test('returns jobs data when fetch is successful', async () => {
        const { result } = renderHook(() => useJobs());

        await waitFor(() => {
            expect(result.current.jobs).toEqual(mockJobsData);
            expect(result.current.isLoading).toBe(false);
            expect(result.current.error).toBeNull();
        });
    });

    test('returns empty array when data is undefined', async () => {
        // Mock SWR to return undefined data temporarily
        jest.requireMock('swr').default.mockImplementationOnce(() => ({
            data: undefined,
            error: null,
            isLoading: false
        }));

        const { result } = renderHook(() => useJobs());

        await waitFor(() => {
            expect(result.current.jobs).toEqual([]);
            expect(result.current.isLoading).toBe(false);
            expect(result.current.error).toBeNull();
        });
    });

    test('returns error when fetch fails', async () => {
        const testError = new Error('Failed to fetch');

        // Mock SWR to return an error temporarily
        jest.requireMock('swr').default.mockImplementationOnce(() => ({
            data: undefined,
            error: testError,
            isLoading: false
        }));

        const { result } = renderHook(() => useJobs());

        await waitFor(() => {
            expect(result.current.jobs).toEqual([]);
            expect(result.current.error).toEqual(testError);
        });
    });

    test('indicates loading state', async () => {
        // Mock SWR to return loading state
        jest.requireMock('swr').default.mockImplementationOnce(() => ({
            data: undefined,
            error: null,
            isLoading: true
        }));

        const { result } = renderHook(() => useJobs());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(true);
        });
    });
});
