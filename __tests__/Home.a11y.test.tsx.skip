import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import Home from '../src/app/page';

// Mock components and data
jest.mock('../src/components/JobsShell', () => ({
    JobsShell: ({ initialJobs }: { initialJobs: any[] }) => (
        <div data-testid="jobs-shell">
            {initialJobs.length} jobs available
        </div>
    )
}));

jest.mock('../src/lib/hn', () => ({
    fetchLatestHiringThread: jest.fn().mockResolvedValue([
        { id: 1, author: 'user1', time: 1620000000, text: 'Job 1' },
        { id: 2, author: 'user2', time: 1620100000, text: 'Job 2' }
    ])
}));

jest.mock('../src/lib/parseJob', () => ({
    parseJob: jest.fn((job) => ({
        ...job,
        isRemote: true,
        title: `Job Title ${job.id}`,
        url: `https://example.com/${job.id}`
    }))
}));

// Add custom matchers
expect.extend(toHaveNoViolations);

describe('Home page accessibility', () => {
    it('should have no accessibility violations', async () => {
        const { container } = render(await Home());

        const results = await axe(container);
        expect(results).toHaveNoViolations();
    });
});
