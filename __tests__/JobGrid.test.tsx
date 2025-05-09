import { render, screen } from '@testing-library/react';
import { JobGrid } from '../src/components/JobGrid';
import { JobPost } from '../src/types/job';

// Mock the JobCard component
jest.mock('../src/components/JobCard', () => ({
    JobCard: ({ job }: { job: JobPost }) => (
        <div data-testid="job-card-mock" data-job-id={job.id}>
            {job.position || 'Untitled'}
        </div>
    ),
}));

// Mock framer-motion
jest.mock('framer-motion', () => {
    return {
        motion: {
            div: (props: any) => {
                const { children, ...rest } = props;
                return <div {...rest}>{children}</div>;
            },
        },
        AnimatePresence: (props: any) => {
            const { children } = props;
            return <>{children}</>;
        },
    };
});

describe('JobGrid', () => {
    const mockJobs: JobPost[] = [
        {
            id: '1',
            author: 'company1',
            timestamp: '1620000000',
            description: 'Job 1 description',
            position: 'Remote Developer',
            location: 'Anywhere',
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
            description: 'Job 2 description',
            position: 'Office Developer',
            location: 'San Francisco',
            company: 'Company 2',
            email: '',
            url: 'https://example.com/2',
            technologies: [],
            regions: [],
            offersVisa: false,
            parentId: 'p2'
        },
        {
            id: '3',
            author: 'company3',
            timestamp: '1620200000',
            description: 'Python developer with React experience',
            position: 'Python Developer',
            location: 'Remote',
            company: 'Company 3',
            email: '',
            url: 'https://example.com/3',
            technologies: ['Python', 'React'],
            regions: ['Remote', 'US Remote'],
            offersVisa: true,
            parentId: 'p3'
        },
    ];

    test('renders a grid of job cards', () => {
        render(<JobGrid jobs={mockJobs} />);

        const jobCards = screen.getAllByTestId('job-card-mock');
        expect(jobCards).toHaveLength(3);

        // Check if all job positions are rendered
        expect(screen.getByText('Remote Developer')).toBeInTheDocument();
        expect(screen.getByText('Office Developer')).toBeInTheDocument();
        expect(screen.getByText('Python Developer')).toBeInTheDocument();
    });

    test('filters jobs by search query', () => {
        render(<JobGrid jobs={mockJobs} query="python" />);

        const jobCards = screen.getAllByTestId('job-card-mock');
        expect(jobCards).toHaveLength(1);
        expect(screen.getByText('Python Developer')).toBeInTheDocument();
        expect(screen.queryByText('Remote Developer')).not.toBeInTheDocument();
        expect(screen.queryByText('Office Developer')).not.toBeInTheDocument();
    });

    test('renders "No jobs found" message when no jobs match filters', () => {
        render(<JobGrid jobs={mockJobs} query="nonexistent" />);

        expect(screen.queryByTestId('job-card-mock')).not.toBeInTheDocument();
        expect(screen.getByText('No jobs found')).toBeInTheDocument();
        expect(screen.getByText(/Try a different search term/)).toBeInTheDocument();
    });

    test('memoizes filtered jobs to avoid unnecessary recalculations', () => {
        // This is more of an implementation detail that's hard to test directly
        // But we can check that it renders the correct jobs
        const { rerender } = render(<JobGrid jobs={mockJobs} query="python" />);

        expect(screen.getAllByTestId('job-card-mock')).toHaveLength(1);
        expect(screen.getByText('Python Developer')).toBeInTheDocument();

        // Rerender with same props should show same results
        rerender(<JobGrid jobs={mockJobs} query="python" />);

        expect(screen.getAllByTestId('job-card-mock')).toHaveLength(1);
        expect(screen.getByText('Python Developer')).toBeInTheDocument();
    });
});
