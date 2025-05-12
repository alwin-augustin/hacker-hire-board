import { RawJobPost } from '../types/job';

/**
 * Algolia HN Search API endpoint
 */
const ALGOLIA_API_URL = 'https://hn.algolia.com/api/v1/search';

/**
 * Firebase Hacker News API endpoints
 */
const FIREBASE_API_URL = 'https://hacker-news.firebaseio.com/v0';

/**
 * Returns the current month and year in the format "Month YYYY"
 */
export function getCurrentMonthYear(): string {
    const date = new Date();
    return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Fetches latest "Who is hiring?" thread from HN using Algolia API
 * and then fetches the comments using Firebase API
 *
 * @returns Array of job posts
 */
export async function fetchLatestHiringThread(): Promise<RawJobPost[]> {
    try {
        const response = await fetch('/api/get_jobs');
        if (!response.ok) {
            throw new Error(`Supabase API returned ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching jobs from Supabase:', error);
        throw error;
    }
}
