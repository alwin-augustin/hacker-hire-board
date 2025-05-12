import { JobPost } from '@/types/job';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Cache jobs data (TTL: 1 hour)
const CACHE_TTL = Number(process.env.API_CACHE_TTL) || 3600; // seconds
const jobsCache = new Map<string, { data: JobPost[]; timestamp: number }>();

// Create a Supabase client
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

// Function to fetch jobs from Supabase
async function fetchJobsFromSupabase(): Promise<JobPost[]> {
    try {
        // Get all jobs with company data
        const { data: jobs, error } = await supabase
            .from("jobs")
            .select(`
                *,
                company:companies(name),
                technologies:job_technologies(technology_id, technologies(name)),
                regions:job_regions(region_id, regions(name))
            `)
            .order("timestamp", { ascending: false });

        if (error) {
            console.error("Error fetching jobs from Supabase:", error);
            throw error;
        }

        if (!jobs || jobs.length === 0) {
            return [];
        }

        // Map technologies and regions to each job
        const jobsWithRelations = jobs.map((job) => {
            // Extract technologies from the nested structure
            const jobTechnologies = job.technologies
                ? job.technologies
                    .map((tech: any) => tech.technologies?.name)
                    .filter(Boolean)
                : [];

            // Extract regions from the nested structure
            const jobRegions = job.regions
                ? job.regions
                    .map((region: any) => region.regions?.name)
                    .filter(Boolean)
                : [];

            // Convert from snake_case to camelCase and handle company name
            return {
                id: job.id,
                author: job.author,
                parentId: job.parent_id,
                timestamp: job.timestamp,
                description: job.description,
                position: job.position || "",
                location: job.location || "",
                company: job.company?.name || "Unknown company", // Handle nested company object
                email: job.email || "",
                url: job.url || "",
                technologies: jobTechnologies,
                regions: jobRegions,
                offersVisa: job.offers_visa || false,
            } as JobPost;
        });

        return jobsWithRelations;
    } catch (error) {
        console.error("Error fetching jobs:", error);
        throw error;
    }
}

// GET handler for jobs API endpoint
export async function GET() {
    try {
        // Check if we have cached data and it's still fresh
        const cacheKey = "jobs";
        const cachedData = jobsCache.get(cacheKey);
        const now = Date.now();

        if (cachedData && now - cachedData.timestamp < CACHE_TTL * 1000) {
            console.log("Cache hit: returning cached jobs");

            // Return cached data with cache headers
            return NextResponse.json(cachedData.data, {
                headers: {
                    "Cache-Control": `public, max-age=${CACHE_TTL}`,
                },
            });
        }

        console.log("Cache miss: fetching fresh jobs data");

        // Fetch fresh data
        const jobs = await fetchJobsFromSupabase();

        // Sort by timestamp (descending)
        const sortedJobs = jobs.sort((a, b) => {
            const timestampA = a.timestamp ? parseInt(a.timestamp) : 0;
            const timestampB = b.timestamp ? parseInt(b.timestamp) : 0;
            return timestampB - timestampA;
        });

        // Update cache
        jobsCache.set(cacheKey, { data: sortedJobs, timestamp: now });

        // Return data with cache headers
        return NextResponse.json(sortedJobs, {
            headers: {
                "Cache-Control": `public, max-age=${CACHE_TTL}`,
            },
        });
    } catch (error) {
        console.error("Error in /api/jobs:", error);
        return NextResponse.json(
            { error: "Failed to fetch jobs" },
            { status: 500 }
        );
    }
}

// Enable cache revalidation
export const revalidate = 3600; // Cache for 1 hour
