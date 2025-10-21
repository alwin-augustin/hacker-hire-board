import { JobPost } from '@/types/job';
import { getSupabaseClient } from '@/lib/supabase';
import { logger, logApiRequest, logApiResponse, logApiError, logCacheOperation } from '@/lib/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { NextResponse } from 'next/server';

// Cache jobs data (TTL: 1 hour)
const CACHE_TTL = Number(process.env.API_CACHE_TTL) || 3600; // seconds
const jobsCache = new Map<string, { data: JobPost[]; timestamp: number }>();

/**
 * Fetch jobs from Supabase with proper error handling
 */
async function fetchJobsFromSupabase(): Promise<JobPost[]> {
    const startTime = Date.now();

    try {
        const supabase = getSupabaseClient();

        // Get all jobs with company data
        const { data: jobs, error } = await supabase
            .from("jobs")
            .select(`
                *,
                company:companies(name)
            `)
            .order("timestamp", { ascending: false });

        if (error) {
            logger.error({ error, duration: Date.now() - startTime }, 'Error fetching jobs from Supabase');
            throw new Error(`Database error: ${error.message}`);
        }

        if (!jobs || jobs.length === 0) {
            logger.info({ duration: Date.now() - startTime }, 'No jobs found in database');
            return [];
        }

        // Get technologies for all jobs
        const { data: technologies, error: techError } = await supabase
            .from("job_technologies")
            .select("job_id, technology");

        if (techError) {
            logger.error({ error: techError }, 'Error fetching technologies');
            throw new Error(`Database error: ${techError.message}`);
        }

        // Get regions for all jobs
        const { data: regions, error: regionsError } = await supabase
            .from("job_regions")
            .select("job_id, region");

        if (regionsError) {
            logger.error({ error: regionsError }, 'Error fetching regions');
            throw new Error(`Database error: ${regionsError.message}`);
        }

        // Map technologies and regions to each job
        const jobsWithRelations: JobPost[] = jobs.map((job) => {
            // Find technologies for this job
            const jobTechnologies = technologies
                ? technologies
                    .filter((tech) => tech.job_id === job.id)
                    .map((tech) => tech.technology)
                : [];

            // Find regions for this job
            const jobRegions = regions
                ? regions
                    .filter((region) => region.job_id === job.id)
                    .map((region) => region.region)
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
                company: job.company?.name || "Unknown company",
                email: job.email || "",
                url: job.url || "",
                technologies: jobTechnologies,
                regions: jobRegions,
                offersVisa: job.offers_visa || false,
            } as JobPost;
        });

        logger.info({
            jobCount: jobsWithRelations.length,
            duration: Date.now() - startTime
        }, 'Successfully fetched jobs from Supabase');

        return jobsWithRelations;
    } catch (error) {
        logger.error({
            error: error instanceof Error ? error.message : String(error),
            duration: Date.now() - startTime
        }, 'Failed to fetch jobs');
        throw error;
    }
}

/**
 * GET handler for jobs API endpoint
 */
export async function GET(request: Request) {
    const startTime = Date.now();
    const identifier = getClientIdentifier(request);

    logApiRequest('GET', '/api/jobs', { identifier });

    try {
        // Check rate limit
        const rateLimit = await checkRateLimit(identifier);
        if (!rateLimit.success) {
            logApiError('GET', '/api/jobs', new Error('Rate limit exceeded'), { identifier });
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

        // Check if we have cached data and it's still fresh
        const cacheKey = "jobs";
        const cachedData = jobsCache.get(cacheKey);
        const now = Date.now();

        if (cachedData && now - cachedData.timestamp < CACHE_TTL * 1000) {
            logCacheOperation('hit', cacheKey, { age: now - cachedData.timestamp });
            logApiResponse('GET', '/api/jobs', 200, Date.now() - startTime);

            return NextResponse.json(cachedData.data, {
                headers: {
                    "Cache-Control": `public, max-age=${CACHE_TTL}`,
                    "X-Cache": "HIT",
                },
            });
        }

        logCacheOperation('miss', cacheKey);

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
        logCacheOperation('set', cacheKey, { jobCount: sortedJobs.length });

        logApiResponse('GET', '/api/jobs', 200, Date.now() - startTime);

        // Return data with cache headers
        return NextResponse.json(sortedJobs, {
            headers: {
                "Cache-Control": `public, max-age=${CACHE_TTL}`,
                "X-Cache": "MISS",
            },
        });
    } catch (error) {
        logApiError('GET', '/api/jobs', error, {
            identifier,
            duration: Date.now() - startTime
        });

        // Determine error type and status code
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        const isNetworkError = errorMessage.includes('network') || errorMessage.includes('connection');
        const isDatabaseError = errorMessage.includes('Database error');

        if (isNetworkError || isDatabaseError) {
            return NextResponse.json(
                {
                    error: "Service temporarily unavailable. Please try again later.",
                    details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            {
                error: "Failed to fetch jobs",
                details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
            },
            { status: 500 }
        );
    }
}

// Enable cache revalidation
export const revalidate = 3600; // Cache for 1 hour
