import { parseJob } from '../src/lib/parseJob';
import { RawJobPost } from '../src/types/job';

describe('Job Parsing Utilities', () => {
    describe('parseJob', () => {
        test('parses job details correctly', () => {
            const rawPost: RawJobPost = {
                id: 12345,
                author: 'acme',
                time: 1620000000,
                text: 'Acme Inc. | Senior Software Engineer | San Francisco or REMOTE | Full-time<p>We are looking for experienced engineers to join our team. Great benefits and competitive salary.</p>'
            };

            const parsedJob = parseJob(rawPost);
            expect(parsedJob).not.toBeNull();
            if (!parsedJob) return;

            expect(parsedJob.id).toBe('12345');
            expect(parsedJob.author).toBe('acme');
            expect(parsedJob.timestamp).toBe('1620000000');
            expect(parsedJob.regions).toContain('Remote');
            expect(['San Francisco', 'Remote']).toContain(parsedJob.location);
            expect(parsedJob.position).toMatch(/Engineer/i);
            expect(parsedJob.company).toBe('Acme Inc.');
        });

        test('handles posts with no delimiters', () => {
            const noDelimiterPost: RawJobPost = {
                id: 67890,
                author: 'startup',
                time: 1620000000,
                text: 'We are a startup looking for a full stack developer to join our team. Remote work is possible. Located in Berlin.'
            };

            const parsedJob = parseJob(noDelimiterPost);
            expect(parsedJob).not.toBeNull();
            if (!parsedJob) return;

            expect(parsedJob.regions).toContain('Remote');
            expect(parsedJob.location).toBe('Berlin');
            expect(parsedJob.position).toMatch(/developer/i);
        });

        test('handles REMOTE-friendly edge case', () => {
            const remotePost: RawJobPost = {
                id: 11111,
                author: 'techco',
                time: 1620000000,
                text: 'TechCo | Backend Engineer | Boston | REMOTE-friendly<p>Join our engineering team!</p>'
            };

            const parsedJob = parseJob(remotePost);
            expect(parsedJob).not.toBeNull();
            if (!parsedJob) return;

            expect(parsedJob.regions).toContain('Remote');
            expect(['Boston', 'Remote']).toContain(parsedJob.location);
            expect(parsedJob.position).toMatch(/Backend Engineer/i);
            expect(parsedJob.company).toBe('TechCo');
        });

        test('handles remote (Europe) edge case', () => {
            const europeRemotePost: RawJobPost = {
                id: 22222,
                author: 'eurostartup',
                time: 1620000000,
                text: 'EuroStartup | DevOps Engineer | remote (Europe only)<p>Looking for DevOps wizards across Europe.</p>'
            };

            const parsedJob = parseJob(europeRemotePost);
            expect(parsedJob).not.toBeNull();
            if (!parsedJob) return;

            expect(parsedJob.regions).toContain('Remote');
            expect(parsedJob.regions).toContain('EU Remote');
            expect(parsedJob.position).toMatch(/DevOps/i);
            expect(parsedJob.company).toBe('EuroStartup');
        });
    });
});
