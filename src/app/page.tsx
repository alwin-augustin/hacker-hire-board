import { JobsShell } from '../components/JobsShell';
import { fetchLatestHiringThread } from '../lib/hn'; // Import fetch function
import { parseJob } from '../lib/parseJob'; // Import parse function
import { JobPost } from '../types/job'; // Import JobPost type

// Revalidate page once per day
export const revalidate = 86400;

// Fetch data directly in the Server Component
async function getJobsData(): Promise<JobPost[]> {
    try {
        const rawPosts = await fetchLatestHiringThread();
        const parsedPosts: JobPost[] = rawPosts
            .map(post => parseJob(post))
            .filter((post): post is JobPost => post !== null);

        // Sort posts by timestamp (newest first)
        const sortedPosts = parsedPosts.sort((a, b) => {
            const timeA = a.timestamp ? parseInt(a.timestamp, 10) : 0;
            const timeB = b.timestamp ? parseInt(b.timestamp, 10) : 0;
            return timeB - timeA; // Newest first
        });
        return sortedPosts;
    } catch (error) {
        console.error("Failed to fetch initial jobs:", error);
        return []; // Return empty array on error
    }
}

export default async function Home() {
    // Fetch initial jobs data on the server
    const initialJobs = await getJobsData();

    return (
        <div className="container py-8">
            <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
                    Hacker News Hiring Board
                </h1>
                <p className="text-muted-foreground">
                    Find the latest jobs from the monthly &quot;Who is hiring?&quot; threads on Hacker News
                </p>
            </div>
            {/* Pass initialJobs to the client component */}
            <JobsShell initialJobs={initialJobs} />
        </div>
    );
}
