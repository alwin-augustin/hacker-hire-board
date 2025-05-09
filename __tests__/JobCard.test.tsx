import { fireEvent, render, screen } from '@testing-library/react';
import { JobCard } from '../src/components/JobCard';
import { JobPost } from '../src/types/job';

// Mock the formatRelative function to return consistent values
// No longer needed as we use toLocaleDateString
// jest.mock('../src/lib/time', () => ({
//     formatRelative: jest.fn().mockReturnValue('2 days ago')
// }));

// Mock the DOMPurify.sanitize function
jest.mock('dompurify', () => ({
    sanitize: jest.fn((html) => html)
}));

// Mock the framer-motion
jest.mock('framer-motion', () => {
    const actual = jest.requireActual('framer-motion');
    return {
        ...actual,
        motion: {
            div: (props: any) => { // Add type for props
                const { children, ...rest } = props; // Separate children from rest
                return <div {...rest}>{children}</div>;
            },
        },
        AnimatePresence: (props: any) => { // Add type for props
            const { children } = props;
            return <>{children}</>;
        },
    };
});

describe('JobCard', () => {
    const mockJob: JobPost = {
        id: '123', // ID must be a string
        author: 'testcompany',
        timestamp: '1620000000', // Timestamp as string (seconds)
        description: '<p>This is a test job description</p><p>Apply at test@example.com</p>',
        position: 'Senior Developer',
        location: 'San Francisco',
        company: 'Test Company',
        email: 'test@example.com',
        url: 'https://test.com', // Use a simple URL
        technologies: ['React', 'Node'],
        regions: ['Remote', 'US Remote'],
        offersVisa: true,
        parentId: 'parent1'
    };

    // Mock props required by JobCard
    const mockOnExpand = jest.fn();
    const defaultProps = {
        job: mockJob,
        expandedId: null,
        onExpand: mockOnExpand,
    };

    test('renders job company, position, and date', () => {
        render(<JobCard {...defaultProps} />);
        expect(screen.getByText('Test Company')).toBeInTheDocument();
        expect(screen.getByText(/Senior Developer/)).toBeInTheDocument();
        expect(screen.getByText(/San Francisco/)).toBeInTheDocument();
        expect(screen.getByText(/May 3, 2021/)).toBeInTheDocument();
    });

    test('calls onExpand when clicked', () => {
        render(<JobCard {...defaultProps} />);
        const jobCard = screen.getByTestId('job-card');

        fireEvent.click(jobCard);
        expect(mockOnExpand).toHaveBeenCalledWith(mockJob.id);
    });

    test('handles keyboard interaction', () => {
        render(<JobCard {...defaultProps} />);
        const jobCard = screen.getByTestId('job-card');

        fireEvent.keyDown(jobCard, { key: 'Enter' });
        expect(mockOnExpand).toHaveBeenCalledWith(mockJob.id);

        mockOnExpand.mockClear();

        fireEvent.keyDown(jobCard, { key: ' ' });
        expect(mockOnExpand).toHaveBeenCalledWith(mockJob.id);
    });

    test('falls back to "Unknown Company" when no company is provided', () => {
        const jobWithoutCompany = {
            ...mockJob,
            company: ''
        };
        render(<JobCard {...defaultProps} job={jobWithoutCompany} />);
        expect(screen.getByText('Unknown Company')).toBeInTheDocument();
    });
});
