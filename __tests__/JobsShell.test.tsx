import { fireEvent, render, screen } from '@testing-library/react';
import { JobsShell } from '../src/components/JobsShell';
import { JobPost } from '../src/types/job';

// Mock the components used by JobsShell
jest.mock('../src/components/SearchInput', () => ({
    SearchInput: ({ onQueryChange }: { onQueryChange: (query: string) => void }) => (
        <input
            data-testid="search-input-mock"
            onChange={(e) => onQueryChange(e.target.value)}
        />
    )
}));

jest.mock('../src/components/RemoteToggle', () => ({
    RemoteToggle: ({ onToggle }: { onToggle: (isRemote: boolean) => void }) => (
        <button
            data-testid="remote-toggle-mock"
            onClick={() => onToggle(true)}
        >
            Remote Toggle
        </button>
    )
}));

jest.mock('../src/components/JobGrid', () => ({
    JobGrid: ({ jobs, query }: { jobs: JobPost[], query: string }) => (
        <div data-testid="job-grid-mock">
            <span data-testid="job-count">{jobs.length}</span>
            <span data-testid="query-value">{query}</span>
        </div>
    )
}));

// Mock the useJobs hook
jest.mock('../src/hooks/useJobs', () => ({
    useJobs: jest.fn(() => ({
        jobs: [],
        isLoading: false,
        error: null
    }))
}));

describe('JobsShell', () => {
    const mockJobs: JobPost[] = [
        {
            id: '1',
            author: 'company1',
            timestamp: '1620000000',
            description: 'Job 1',
            position: 'Developer 1',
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
            description: 'Job 2',
            position: 'Developer 2',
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

    beforeEach(() => {
        // Reset mocks before each test
        jest.clearAllMocks();
        // Mock localStorage
        Object.defineProperty(window, 'localStorage', {
            value: {
                getItem: jest.fn(() => null), // Default to no saved jobs
                setItem: jest.fn(),
                removeItem: jest.fn(),
                clear: jest.fn(),
            },
            writable: true,
        });
        // Default useJobs mock (used by most tests)
        jest.requireMock('../src/hooks/useJobs').useJobs.mockReturnValue({
            jobs: [],
            isLoading: false,
            error: null
        });
    });

    test('renders search input, remote toggle, and job grid', () => {
        render(<JobsShell initialJobs={mockJobs} />);

        expect(screen.getByTestId('search-input-mock')).toBeInTheDocument();
        expect(screen.getByTestId('remote-toggle-mock')).toBeInTheDocument();
        expect(screen.getByTestId('job-grid-mock')).toBeInTheDocument();
    });

    test('passes initialJobs to JobGrid when no fetched jobs', () => {
        render(<JobsShell initialJobs={mockJobs} />);

        expect(screen.getByTestId('job-count').textContent).toBe('2');
    });

    test('updates query when search input changes', () => {
        render(<JobsShell initialJobs={mockJobs} />);

        const searchInput = screen.getByTestId('search-input-mock');
        fireEvent.change(searchInput, { target: { value: 'react' } });

        expect(screen.getByTestId('query-value').textContent).toBe('react');
    });

    test('updates filters and filters jobs when toggle is clicked', () => {
        // Do NOT mock useJobs here, pass data directly as initialJobs
        render(<JobsShell initialJobs={mockJobs} />);

        // Initially shows 2 jobs
        expect(screen.getByTestId('job-count').textContent).toBe('2');

        // Click the remote toggle
        fireEvent.click(screen.getByTestId('remote-toggle-mock'));

        // Remote filter should filter down to 1 job
        expect(screen.getByTestId('job-count').textContent).toBe('1');
    });

    test('shows loading state correctly', () => {
        // Mock loading state (and no initial jobs)
        jest.requireMock('../src/hooks/useJobs').useJobs.mockReturnValueOnce({
            jobs: [],
            isLoading: true,
            error: null
        });

        render(<JobsShell initialJobs={[]} />)

        expect(screen.getByRole('status')).toBeInTheDocument();
        expect(screen.getByText('Loading jobs...')).toBeInTheDocument(); // Check for sr-only text
        expect(screen.queryByTestId('job-grid-mock')).not.toBeInTheDocument();
    });

    test('shows error message correctly', () => {
        // Mock error state (and no initial jobs)
        const testError = new Error('Test error');
        jest.requireMock('../src/hooks/useJobs').useJobs.mockReturnValueOnce({
            jobs: [],
            isLoading: false,
            error: testError
        });

        render(<JobsShell initialJobs={[]} />);

        expect(screen.getByRole('alert')).toBeInTheDocument(); // Check for alert role
        expect(screen.getByText('Error loading jobs')).toBeInTheDocument();
        expect(screen.getByText('Test error')).toBeInTheDocument();
        expect(screen.queryByTestId('job-grid-mock')).not.toBeInTheDocument();
    });

    test('uses fetched jobs over initialJobs when available', () => {
        const fetchedJobs: JobPost[] = [
            {
                id: '3',
                author: 'company3',
                timestamp: '1620200000',
                description: 'Fetched Job',
                position: 'Fetched Position',
                location: 'Remote',
                company: 'Company 3',
                email: '',
                url: 'https://example.com/3',
                technologies: [],
                regions: ['Remote'],
                offersVisa: false,
                parentId: 'p3'
            }
        ];
        // Mock useJobs to return fetchedJobs
        jest.requireMock('../src/hooks/useJobs').useJobs.mockReturnValueOnce({
            jobs: fetchedJobs,
            isLoading: false,
            error: null
        });

        render(<JobsShell initialJobs={mockJobs} />); // Pass original mockJobs as initial

        // Job count should reflect fetchedJobs count
        expect(screen.getByTestId('job-count').textContent).toBe(fetchedJobs.length.toString());
    });
});
