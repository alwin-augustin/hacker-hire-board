"use client";

import useSWR from 'swr';
import { JobPost } from '../types/job';

type UseJobsReturn = {
    jobs: JobPost[];
    isLoading: boolean;
    error: Error | null;
}

const fetcher = async (url: string): Promise<JobPost[]> => {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error('Failed to fetch jobs');
    }
    return res.json();
};

/**
 * Hook to fetch and cache job posts from the API using SWR
 */
export function useJobs(): UseJobsReturn {
    const { data, error, isLoading } = useSWR<JobPost[], Error>(
        '/api/jobs',
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            dedupingInterval: 3600000, // 1 hour
        }
    );

    return {
        jobs: data || [],
        isLoading,
        error: error || null,
    };
}
