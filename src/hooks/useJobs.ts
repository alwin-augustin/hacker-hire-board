"use client";

import { useQuery } from 'react-query';
import { JobPost } from '../types/job';

type UseJobsReturn = {
    jobs: JobPost[];
    isLoading: boolean;
    error: Error | null;
}

const fetchJobs = async (): Promise<JobPost[]> => {
    const res = await fetch('/api/jobs');
    if (!res.ok) {
        throw new Error('Failed to fetch jobs');
    }
    return res.json();
};

/**
 * Hook to fetch and cache job posts from the Supabase API
 */
export function useJobs(): UseJobsReturn {
    const { data, error, isLoading } = useQuery<JobPost[], Error>(
        'jobs',
        fetchJobs,
        {
            staleTime: 3600000, // 1 hour
            cacheTime: 3600000, // 1 hour
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            refetchOnReconnect: false,
        }
    );

    return {
        jobs: data || [],
        isLoading,
        error: error || null,
    };
}
