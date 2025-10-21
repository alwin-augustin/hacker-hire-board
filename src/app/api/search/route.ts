import { JobPost } from "@/types/job";
import { getSupabaseClient } from '@/lib/supabase';
import { logger, logApiRequest, logApiResponse, logApiError, logCacheOperation } from '@/lib/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { NextResponse } from 'next/server';
import { z } from 'zod';

// Mark this route as dynamic to avoid static generation errors
export const dynamic = 'force-dynamic';

// Cache configuration
const CACHE_TTL = Number(process.env.API_CACHE_TTL) || 3600; // seconds
const searchCache = new Map<
    string,
    { data: JobPost[]; timestamp: number }
>();

// Validation schema for search parameters
const searchParamsSchema = z.object({
    q: z.string().min(1).max(200).trim(),
    remote: z.enum(['true', 'false']).optional().default('false'),
});

// Generate a cache key based on the search parameters
function generateCacheKey(query: string, remote: boolean): string {
    return `search:${query}:${remote}`;
}

// Score jobs based on the search query
function scoreJobs(jobs: JobPost[], query: string): Array<[JobPost, number]> {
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

            // Regions match
            if (job.regions.some((region) => region.toLowerCase().includes(term))) {
                score += 3;
            }
        }

        return [job, score];
    });
}

/**
 * GET /api/search
 * Searches job posts based on query parameters
 * - q: search query (required, max 200 chars)
 * - remote: filter by remote status (true/false)
 */
export async function GET(req: Request) {
    const startTime = Date.now();
    const identifier = getClientIdentifier(req);

    try {
        // Parse URL parameters
        const url = new URL(req.url);
        const rawQuery = url.searchParams.get("q");
        const rawRemote = url.searchParams.get("remote");

        logApiRequest('GET', '/api/search', {
            identifier,
            query: rawQuery,
            remote: rawRemote
        });

        // Validate input parameters
        const validationResult = searchParamsSchema.safeParse({
            q: rawQuery,
            remote: rawRemote || 'false',
        });

        if (!validationResult.success) {
            const errorMessage = validationResult.error.errors[0].message;
            logger.warn({
                identifier,
                errors: validationResult.error.errors
            }, 'Invalid search parameters');

            return NextResponse.json(
                {
                    error: "Invalid search parameters",
                    details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
                },
                { status: 400 }
            );
        }

        const { q: query, remote: remoteParam } = validationResult.data;
        const remote = remoteParam === 'true';

        // Check rate limit
        const rateLimit = await checkRateLimit(identifier);
        if (!rateLimit.success) {
            logApiError('GET', '/api/search', new Error('Rate limit exceeded'), { identifier });
            return NextResponse.json(
                { error: "Too many requests. Please try again later." },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': rateLimit.limit.toString(),
                        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
                        'X-RateLimit-Reset': new Date(rateLimit.reset).toISOString(),
                    }
                }
            );
        }

        // Generate a cache key based on the search parameters
        const cacheKey = generateCacheKey(query, remote);
        const now = Date.now();

        // Check if we have cached data and it's still fresh
        const cachedData = searchCache.get(cacheKey);

        if (cachedData && now - cachedData.timestamp < CACHE_TTL * 1000) {
            logCacheOperation('hit', cacheKey, { age: now - cachedData.timestamp });
            logApiResponse('GET', '/api/search', 200, Date.now() - startTime);
            return NextResponse.json(cachedData.data, {
                headers: {
                    "Cache-Control": `public, max-age=${CACHE_TTL}`,
                    "X-Cache": "HIT",
                },
            });
        }

        logCacheOperation('miss', cacheKey);

        const supabase = getSupabaseClient();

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
            logger.error({ error: jobError, query, remote }, 'Error searching jobs');
            return NextResponse.json(
                {
                    error: "Failed to search jobs",
                    details: process.env.NODE_ENV === 'development' ? jobError.message : undefined
                },
                { status: 500 }
            );
        }

        // If no results, return empty array
        if (!jobResults || jobResults.length === 0) {
            logger.info({ query, remote, resultCount: 0 }, 'No search results found');
            logApiResponse('GET', '/api/search', 200, Date.now() - startTime);
            return NextResponse.json([]);
        }

        // Get technologies for these jobs
        const jobIds = jobResults.map((job: any) => job.id);

        const { data: technologies, error: techError } = await supabase
            .from("job_technologies")
            .select("job_id, technology")
            .in("job_id", jobIds);

        if (techError) {
            logger.error({ error: techError }, 'Error fetching technologies');
            return NextResponse.json(
                {
                    error: "Failed to fetch technologies",
                    details: process.env.NODE_ENV === 'development' ? techError.message : undefined
                },
                { status: 500 }
            );
        }

        // Get regions for these jobs
        const { data: regions, error: regionsError } = await supabase
            .from("job_regions")
            .select("job_id, region")
            .in("job_id", jobIds);

        if (regionsError) {
            logger.error({ error: regionsError }, 'Error fetching regions');
            return NextResponse.json(
                {
                    error: "Failed to fetch regions",
                    details: process.env.NODE_ENV === 'development' ? regionsError.message : undefined
                },
                { status: 500 }
            );
        }

        // Map the jobs data to the expected format
        const mappedJobs: JobPost[] = jobResults.map((job: any) => {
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

        logger.info({
            query,
            remote,
            totalResults: jobResults.length,
            scoredResults: filteredAndSortedJobs.length,
            duration: Date.now() - startTime
        }, 'Search completed successfully');

        // Update the cache
        searchCache.set(cacheKey, {
            data: filteredAndSortedJobs,
            timestamp: now,
        });
        logCacheOperation('set', cacheKey, { resultCount: filteredAndSortedJobs.length });

        logApiResponse('GET', '/api/search', 200, Date.now() - startTime);

        // Return the results
        return NextResponse.json(filteredAndSortedJobs, {
            headers: {
                "Cache-Control": `public, max-age=${CACHE_TTL}`,
                "X-Cache": "MISS",
            },
        });
    } catch (error) {
        logApiError('GET', '/api/search', error, {
            identifier,
            duration: Date.now() - startTime
        });

        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

        return NextResponse.json(
            {
                error: "Failed to search jobs",
                details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
            },
            { status: 500 }
        );
    }
}
