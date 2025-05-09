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
        // 1. Find the latest "Who is hiring?" post using Algolia API
        const currentMonthYear = getCurrentMonthYear();
        const query = `Ask HN: Who is hiring? (${currentMonthYear})`;

        const algoliaResponse = await fetch(
            `${ALGOLIA_API_URL}?query=${encodeURIComponent(query)}&tags=story&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 45}`
        );

        if (!algoliaResponse.ok) {
            throw new Error(`Algolia API returned ${algoliaResponse.status}`);
        }

        const algoliaData = await algoliaResponse.json();

        // Find the most recent "Who is hiring?" post
        const hiringPosts = algoliaData.hits.filter((hit: any) =>
            hit.title && hit.title.includes('Who is hiring?')
        );

        if (hiringPosts.length === 0) {
            throw new Error('Could not find latest "Who is hiring?" post');
        }

        // Sort by date (most recent first) and get the first one
        const latestPost = hiringPosts.sort((a: any, b: any) =>
            b.created_at_i - a.created_at_i
        )[0];

        // 2. Fetch the post details using Firebase API
        const storyResponse = await fetch(
            `${FIREBASE_API_URL}/item/${latestPost.objectID}.json`
        );

        if (!storyResponse.ok) {
            throw new Error(`Firebase API returned ${storyResponse.status}`);
        }

        const storyData = await storyResponse.json();

        if (!storyData || !storyData.kids || storyData.kids.length === 0) {
            throw new Error('No comments found in the thread');
        }

        // 3. Fetch the top-level comments (job posts)
        const commentPromises = storyData.kids.slice(0, 100).map(async (commentId: number) => {
            const commentResponse = await fetch(
                `${FIREBASE_API_URL}/item/${commentId}.json`
            );

            if (!commentResponse.ok) {
                return null;
            }

            const commentData = await commentResponse.json();

            if (!commentData || !commentData.text || commentData.deleted || commentData.dead) {
                return null;
            }

            return {
                id: commentData.id,
                author: commentData.by,
                time: commentData.time,
                text: commentData.text,
            };
        });

        const comments = await Promise.all(commentPromises);

        // Filter out null values (deleted/dead comments)
        const validComments = comments.filter(Boolean) as RawJobPost[];

        return validComments;
    } catch (error) {
        console.error('Error fetching hiring thread:', error);
        throw error;
    }
}
