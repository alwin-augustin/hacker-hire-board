import { JobPost } from "@/types/job";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from 'next/server';

// Mark this route as dynamic to avoid static generation errors
export const dynamic = 'force-dynamic';

// Cache configuration
const CACHE_TTL = Number(process.env.API_CACHE_TTL) || 3600; // seconds
const searchCache = new Map<
    string,
    { data: JobPost[]; timestamp: number }
>();

// Create a Supabase client
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

// Generate a cache key based on the search parameters
function generateCacheKey(query: string, remote: boolean): string {
    return `${query}:${remote}`;
}

// Score jobs based on the search query
function scoreJobs(jobs: JobPost[], query: string): [JobPost, number][] {
    const queryTerms = query
        .toLowerCase()
        .split(" ")
        .filter((term) => term.length > 0);

    return jobs.map((job) => {
        let score = 0;

        // Check various fields for matches
        for (const term of queryTerms) {
            // Company name match (highest weight)
            if (job.company.toLowerCase().includes(term)) {
                score += 10;
            }

            // Position match
            if (job.position.toLowerCase().includes(term)) {
                score += 8;
            }

            // Technology match
            if (
                job.technologies.some((tech) => tech.toLowerCase().includes(term))
            ) {
                score += 6;
            }

            // Location match
            if (job.location.toLowerCase().includes(term)) {
                score += 4;
            }

            // Description match (lowest weight)
            if (job.description.toLowerCase().includes(term)) {
                score += 2;
            }
        }

        return [job, score];
    });
}

/**
 * GET /api/search
 * Searches job posts based on query parameters
 * - q: search query (required)
 * - remote: filter by remote status (1 = remote only, 0 = non-remote only)
 */
export async function GET(req: Request) {
    try {
        // Get search query from URL parameters
        const url = new URL(req.url);
        const query = url.searchParams.get("q");
        const remoteParam = url.searchParams.get("remote");
        const remote = remoteParam === "true";

        // Validate the query parameter
        if (!query || query.trim().length === 0) {
            return NextResponse.json(
                { error: "Missing search query" },
                { status: 400 }
            );
        }

        // Generate a cache key based on the search parameters
        const cacheKey = generateCacheKey(query, remote);
        const now = Date.now();

        // Check if we have cached data and it's still fresh
        const cachedData = searchCache.get(cacheKey);

        if (cachedData && now - cachedData.timestamp < CACHE_TTL * 1000) {
            console.log(`Cache hit for search: ${query}, remote: ${remote}`);
            return NextResponse.json(cachedData.data, {
                headers: {
                    "Cache-Control": `public, max-age=${CACHE_TTL}`,
                },
            });
        }

        console.log(`Cache miss for search: ${query}, remote: ${remote}`);

        // Get jobs matching the search query
        const { data: jobResults, error: jobError } = await supabase
            .rpc('search_jobs', {
                search_query: query,
                remote_only: remote
            })
            .select(`
                *,
                company:companies(name)
            `);

        if (jobError) {
            console.error("Error searching jobs:", jobError);
            return NextResponse.json(
                { error: "Failed to search jobs" },
                { status: 500 }
            );
        }

        // If no results, return empty array
        if (!jobResults || jobResults.length === 0) {
            return NextResponse.json([]);
        }

        // Get technologies for these jobs
        const jobIds = jobResults.map((job: any) => job.id);

        const { data: technologies, error: techError } = await supabase
            .from("job_technologies")
            .select("job_id, technology")
            .in("job_id", jobIds);

        if (techError) {
            console.error("Error fetching technologies:", techError);
            return NextResponse.json(
                { error: "Failed to fetch technologies" },
                { status: 500 }
            );
        }

        // Get regions for these jobs
        const { data: regions, error: regionsError } = await supabase
            .from("job_regions")
            .select("job_id, region")
            .in("job_id", jobIds);

        if (regionsError) {
            console.error("Error fetching regions:", regionsError);
            return NextResponse.json(
                { error: "Failed to fetch regions" },
                { status: 500 }
            );
        }

        // Map the jobs data to the expected format
        const mappedJobs = jobResults.map((job: any) => {
            // Find technologies for this job
            const jobTechnologies = technologies
                ? technologies
                    .filter((tech: any) => tech.job_id === job.id)
                    .map((tech: any) => tech.technology)
                : [];

            // Find regions for this job
            const jobRegions = regions
                ? regions
                    .filter((region: any) => region.job_id === job.id)
                    .map((region: any) => region.region)
                : [];

            // Convert from snake_case to camelCase
            return {
                id: job.id,
                author: job.author,
                parentId: job.parent_id,
                timestamp: job.timestamp,
                description: job.description,
                position: job.position || "",
                location: job.location || "",
                company: job.company?.name || "Unknown Company",
                email: job.email || "",
                url: job.url || "",
                technologies: jobTechnologies,
                regions: jobRegions,
                offersVisa: job.offers_visa || false,
            } as JobPost;
        });

        // Score and sort the results
        const scoredJobs = scoreJobs(mappedJobs, query);

        // Filter out jobs with zero score and sort by score (descending)
        const filteredAndSortedJobs = scoredJobs
            .filter(([_, score]) => score > 0)
            .sort(([_, scoreA], [__, scoreB]) => scoreB - scoreA)
            .map(([job, _]) => job);

        // Update the cache
        searchCache.set(cacheKey, {
            data: filteredAndSortedJobs,
            timestamp: now,
        });

        // Return the results
        return NextResponse.json(filteredAndSortedJobs, {
            headers: {
                "Cache-Control": `public, max-age=${CACHE_TTL}`,
            },
        });
    } catch (error) {
        console.error("Error in search API:", error);
        return NextResponse.json(
            { error: "Failed to search jobs" },
            { status: 500 }
        );
    }
}
