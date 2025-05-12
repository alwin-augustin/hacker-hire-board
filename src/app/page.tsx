import JobsShell from '@/components/JobsShell';

// Revalidate page once per hour
export const revalidate = 3600;

export default function Home() {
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
            <JobsShell />
        </div>
    );
}
