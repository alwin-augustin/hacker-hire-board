console.log('Edge function file loaded');

export default async function importJobs(req: Request): Promise<Response> {
    console.log('Function started');
    // console.log('SUPABASE_URL:', Deno.env.get('NEXT_PUBLIC_SUPABASE_URL'));
    // console.log('SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
}

// // Import necessary dependencies
// import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// // Type definitions for job data structures
// interface RawJobPost {
//     id: number;
//     author: string;
//     time: number;
//     text: string;
// }

// interface JobPost {
//     id: string;
//     author: string;
//     parentId: string;
//     timestamp: string;
//     description: string;
//     position: string;
//     location: string;
//     company: string;
//     email: string;
//     url: string;
//     technologies: string[];
//     regions: string[];
//     offersVisa: boolean;
// }

// // Initialize DOMPurify with JSDOM
// // const window = new JSDOM('').window;
// // @ts-ignore - DOMPurify expects a window object
// // const purify = DOMPurify(window);

// // Simple HTML sanitizer for Deno (removes all tags)
// function sanitizeHTML(input: string): string {
//     return input.replace(/<[^>]*>/g, "");
// }

// // Utility function for normalizing company names
// function normalizeCompanyName(name: string): string {
//     if (!name) return '';

//     // Remove common suffixes like Inc, LLC, etc.
//     return name.toLowerCase()
//         .replace(/\b(inc|llc|ltd|gmbh|co|corp|incorporated|limited)\b\.?/gi, '')
//         .replace(/[^\w\s]/g, '') // Remove punctuation
//         .replace(/\s+/g, ' ')    // Normalize spaces
//         .trim();
// }

// // Extracts technology keywords from job description text
// function extractTechnologies(text: string): string[] {
//     // Common technology keywords to search for
//     const techKeywords = [
//         'javascript', 'typescript', 'python', 'java', 'c++', 'go', 'golang', 'ruby', 'php',
//         'scala', 'kotlin', 'swift', 'rust', 'react', 'vue', 'angular', 'node', 'express',
//         'django', 'flask', 'spring', 'rails', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
//         'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'graphql', 'rest', 'nextjs', 'android',
//         'ios', 'flutter', 'devops', 'cloud', 'ml', 'ai', 'tensorflow', 'pytorch', 'nlp',
//         'data science', 'machine learning', 'blockchain', 'web3', 'frontend', 'backend', 'fullstack'
//     ];

//     // Store found technologies
//     const foundTech = new Set<string>();

//     // Make text lowercase for case-insensitive matching
//     const lowerText = text.toLowerCase();

//     // Find tech keywords in the text
//     techKeywords.forEach(tech => {
//         if (lowerText.includes(tech)) {
//             foundTech.add(tech);
//         }
//     });

//     // Return array of found technologies
//     return Array.from(foundTech);
// }

// // Extracts email from job description
// function extractEmail(text: string): string {
//     const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
//     return emailMatch ? emailMatch[0] : "";
// }

// // Extracts URL from job description
// function extractUrl(text: string): string {
//     const urlMatches = text.match(/(https?:\/\/[^\s]+)/g) || [];

//     // Filter out common URL patterns that likely aren't company websites
//     const filteredUrls = urlMatches.filter(url => {
//         return !url.includes('github.com') &&
//             !url.includes('linkedin.com') &&
//             !url.includes('twitter.com') &&
//             !url.includes('facebook.com');
//     });

//     return filteredUrls.length > 0 ? filteredUrls[0] : "";
// }

// // Extracts location from job description
// function extractLocation(text: string): string {
//     // Check for Remote keyword
//     if (text.match(/\b(Remote|remote|Work From Home|WFH)\b/)) {
//         return 'Remote';
//     }

//     // Common location patterns
//     const locationPatterns = [
//         /(?:located?|location|office|site|based) (?:in|at) ([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?)/i,
//         /([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?) (?:(?:head)?office|location)/i,
//     ];

//     for (const pattern of locationPatterns) {
//         const match = text.match(pattern);
//         if (match && match[1]) {
//             return match[1].trim();
//         }
//     }

//     // Check for specific cities as standalone words
//     const locationKeywords = [
//         'San Francisco', 'SF', 'Bay Area', 'NYC', 'New York', 'Boston', 'Seattle',
//         'LA', 'Los Angeles', 'Austin', 'Chicago', 'London', 'Berlin', 'Paris'
//     ];

//     for (const location of locationKeywords) {
//         const regex = new RegExp(`\\b${location}\\b`, 'i');
//         if (text.match(regex)) {
//             return location;
//         }
//     }

//     return "Unspecified";
// }

// // Extracts position from job description
// function extractPosition(text: string): string {
//     // Common position title patterns
//     const positionPatterns = [
//         /(?:hiring|looking for|seeking|need).*?\b(\w+\s+\w+(?:\s+\w+)?(?:\s+Engineer|Developer|Manager|Designer|Lead|Architect)?)\b/i,
//         /\b(Senior|Lead|Principal|Junior)?\s*(\w+\s+Engineer|Developer|Designer|Manager|Architect)\b/i,
//         /\b(Full\s*Stack|Front\s*End|Back\s*End|DevOps|ML|Data)(\s+Engineer|\s+Developer)?\b/i,
//     ];

//     for (const pattern of positionPatterns) {
//         const match = text.match(pattern);
//         if (match) {
//             // Use the first non-undefined group in the match
//             for (let i = 1; i < match.length; i++) {
//                 if (match[i]) {
//                     return match[i].trim();
//                 }
//             }
//         }
//     }

//     return "Position Available";
// }

// // Extract company name from job description
// function extractCompanyName(text: string, commentAuthor?: string): string {
//     // Try to find company in the first line (often format is "CompanyName is hiring...")
//     const lines = text.split('\n');
//     if (lines.length > 0) {
//         const firstLine = lines[0].trim();

//         // Check for "CompanyName | Position | Location" format
//         const pipeFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s*\|/);
//         if (pipeFormat && pipeFormat[1]) {
//             return pipeFormat[1].trim();
//         }

//         // Check for "CompanyName is hiring" format
//         const isHiringFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s+(?:is|are)\s+(?:hiring|looking|recruiting)/i);
//         if (isHiringFormat && isHiringFormat[1]) {
//             return isHiringFormat[1].trim();
//         }
//     }

//     // Fallback to using the comment author if available
//     return commentAuthor || "Unknown Company";
// }

// // Identify remote regions in job description
// function extractRemoteRegions(text: string): string[] {
//     const regions: string[] = [];
//     const lowerText = text.toLowerCase();

//     if (lowerText.includes("remote")) {
//         // Add general remote tag
//         regions.push("Remote");

//         // Check for region-specific remote
//         if (lowerText.match(/\b(us|usa|america|united states)\b.*remote|remote.*\b(us|usa|america|united states)\b/i)) {
//             regions.push("US Remote");
//         }

//         if (lowerText.match(/\b(eu|europe|european union)\b.*remote|remote.*\b(eu|europe|european union)\b/i)) {
//             regions.push("EU Remote");
//         }

//         if (lowerText.match(/\b(uk|united kingdom|britain)\b.*remote|remote.*\b(uk|united kingdom|britain)\b/i)) {
//             regions.push("UK Remote");
//         }

//         if (lowerText.match(/\b(worldwide|global|anywhere)\b.*remote|remote.*\b(worldwide|global|anywhere)\b/i)) {
//             regions.push("Worldwide Remote");
//         }
//     }

//     return regions;
// }

// // Check for visa sponsorship mentions
// function detectVisaSponsorship(text: string): boolean {
//     const lowerText = text.toLowerCase();
//     return lowerText.includes("visa sponsor") ||
//         lowerText.includes("visa sponsorship") ||
//         lowerText.includes("sponsor visa") ||
//         lowerText.includes("work visa") ||
//         lowerText.includes("h1b") ||
//         lowerText.includes("h-1b") ||
//         lowerText.includes("relocation");
// }

// // Parse job post data from HN comment
// function parseJob(comment: RawJobPost): JobPost | null {
//     if (!comment || !comment.text) {
//         return null;
//     }

//     // Skip deleted or empty comments
//     if (!comment.text.trim()) {
//         return null;
//     }

//     // Sanitize HTML in description
//     const sanitizedDescription = sanitizeHTML(comment.text);
//     // Extract plain text for pattern matching
//     const descriptionText = sanitizedDescription.replace(/<[^>]*>?/gm, ' ');

//     // Extract data from job description
//     const technologies = extractTechnologies(descriptionText);
//     const regions = extractRemoteRegions(descriptionText);
//     const offersVisa = detectVisaSponsorship(descriptionText);
//     const position = extractPosition(descriptionText);
//     const location = extractLocation(descriptionText);
//     const companyName = extractCompanyName(descriptionText, comment.author);
//     const email = extractEmail(descriptionText);
//     const url = extractUrl(descriptionText);

//     return {
//         id: comment.id.toString(),
//         author: comment.author || "Anonymous",
//         parentId: "0", // Default parent ID since we don't have this info
//         timestamp: comment.time.toString(),
//         description: sanitizedDescription,
//         position,
//         location,
//         company: companyName,
//         email,
//         url,
//         technologies,
//         regions,
//         offersVisa
//     };
// }

// // Returns the current month and year string for searching HN threads
// function getCurrentMonthYear(): string {
//     const date = new Date();
//     return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
// }

// // Fetches the latest "Who is hiring?" thread
// async function fetchLatestHiringThread(): Promise<RawJobPost[]> {
//     try {
//         console.log('Starting fetchLatestHiringThread...');
//         // 1. Find the latest "Who is hiring?" post using Algolia API
//         const currentMonthYear = getCurrentMonthYear();
//         const query = `Ask HN: Who is hiring? (${currentMonthYear})`;
//         const algoliaUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 45}`;

//         const algoliaResponse = await fetch(algoliaUrl);
//         if (!algoliaResponse.ok) {
//             throw new Error(`Algolia API returned ${algoliaResponse.status}`);
//         }

//         const algoliaData = await algoliaResponse.json();

//         // Find the most recent "Who is hiring?" post
//         const hiringPosts = algoliaData.hits.filter((hit: any) =>
//             hit.title && hit.title.includes('Who is hiring?')
//         );

//         if (hiringPosts.length === 0) {
//             throw new Error('Could not find latest "Who is hiring?" post');
//         }

//         // Sort by date (most recent first) and get the first one
//         const latestPost = hiringPosts.sort((a: any, b: any) =>
//             b.created_at_i - a.created_at_i
//         )[0];

//         // 2. Fetch the post details using Firebase API
//         const storyResponse = await fetch(
//             `https://hacker-news.firebaseio.com/v0/item/${latestPost.objectID}.json`
//         );

//         if (!storyResponse.ok) {
//             throw new Error(`Firebase API returned ${storyResponse.status}`);
//         }

//         const storyData = await storyResponse.json();

//         if (!storyData || !storyData.kids || storyData.kids.length === 0) {
//             throw new Error('No comments found in the thread');
//         }

//         // 3. Fetch the top-level comments (job posts)
//         // Limit to 5 for quicker processing during local testing
//         const commentPromises = storyData.kids.slice(0, 5).map(async (commentId: number) => {
//             const commentResponse = await fetch(
//                 `https://hacker-news.firebaseio.com/v0/item/${commentId}.json`
//             );

//             if (!commentResponse.ok) {
//                 return null;
//             }

//             const commentData = await commentResponse.json();

//             if (!commentData || !commentData.text || commentData.deleted || commentData.dead) {
//                 return null;
//             }

//             return {
//                 id: commentData.id,
//                 author: commentData.by,
//                 time: commentData.time,
//                 text: commentData.text,
//             };
//         });

//         const comments = await Promise.all(commentPromises);

//         // Filter out null values (deleted/dead comments)
//         const validComments = comments.filter(Boolean) as RawJobPost[];

//         console.log(`Found ${validComments.length} valid comments.`);
//         return validComments;
//     } catch (error) {
//         console.error('Error in fetchLatestHiringThread:', error);
//         throw error;
//     }
// }

// // Main handler for Supabase Edge Function
// export default async function importJobs(req: Request): Promise<Response> {
//     console.log('importJobs function triggered');
//     // Only allow POST requests to trigger jobs import
//     if (req.method !== 'POST') {
//         console.error('Method not allowed:', req.method);
//         return new Response(
//             JSON.stringify({ error: 'Method not allowed' }),
//             { status: 405, headers: { 'Content-Type': 'application/json' } }
//         );
//     }

//     try {
//         // Create Supabase client using service role (needed for insert operations)
//         const supabaseAdmin = createClient(
//             Deno.env.get('NEXT_PUBLIC_SUPABASE_URL') || '',
//             Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
//             { auth: { persistSession: false } }
//         );

//         // Fetch latest HN job posts
//         const rawPosts = await fetchLatestHiringThread();
//         console.log(`Fetched ${rawPosts.length} job posts from HN.`);

//         // Parse job posts
//         const parsedJobs: JobPost[] = [];
//         let successCount = 0;
//         let errorCount = 0;

//         for (const post of rawPosts) {
//             try {
//                 const parsedJob = parseJob(post);
//                 if (parsedJob) {
//                     parsedJobs.push(parsedJob);
//                 }
//             } catch (error) {
//                 console.error(`Error parsing job ${post.id}:`, error);
//                 errorCount++;
//             }
//         }

//         console.log(`Successfully parsed ${parsedJobs.length} job posts.`);

//         // Insert jobs into Supabase
//         for (const job of parsedJobs) {
//             try {
//                 // 1. Insert main job record
//                 const { error: jobError } = await supabaseAdmin
//                     .from('jobs')
//                     .upsert({
//                         id: job.id,
//                         author: job.author,
//                         parent_id: job.parentId,
//                         timestamp: job.timestamp,
//                         description: job.description,
//                         position: job.position,
//                         location: job.location,
//                         company: job.company,
//                         normalized_company: normalizeCompanyName(job.company),
//                         email: job.email,
//                         url: job.url,
//                         offers_visa: job.offersVisa
//                     }, { onConflict: 'id' });

//                 if (jobError) throw jobError;

//                 // 2. Handle technologies (delete old ones first)
//                 const { error: techDeleteError } = await supabaseAdmin
//                     .from('job_technologies')
//                     .delete()
//                     .eq('job_id', job.id);

//                 if (techDeleteError) throw techDeleteError;

//                 if (job.technologies.length > 0) {
//                     const techRows = job.technologies.map(tech => ({
//                         job_id: job.id,
//                         technology: tech
//                     }));

//                     const { error: techInsertError } = await supabaseAdmin
//                         .from('job_technologies')
//                         .upsert(techRows);

//                     if (techInsertError) throw techInsertError;
//                 }

//                 // 3. Handle regions (delete old ones first)
//                 const { error: regionDeleteError } = await supabaseAdmin
//                     .from('job_regions')
//                     .delete()
//                     .eq('job_id', job.id);

//                 if (regionDeleteError) throw regionDeleteError;

//                 if (job.regions.length > 0) {
//                     const regionRows = job.regions.map(region => ({
//                         job_id: job.id,
//                         region: region
//                     }));

//                     const { error: regionInsertError } = await supabaseAdmin
//                         .from('job_regions')
//                         .upsert(regionRows);

//                     if (regionInsertError) throw regionInsertError;
//                 }

//                 successCount++;
//             } catch (error) {
//                 console.error(`Error inserting job ${job.id}:`, error);
//                 errorCount++;
//             }
//         }

//         console.log(`Import complete. Success: ${successCount}, Errors: ${errorCount}`);
//         return new Response(
//             JSON.stringify({
//                 success: true,
//                 message: `Processed ${parsedJobs.length} job posts, successfully imported ${successCount}, errors: ${errorCount}`
//             }),
//             { status: 200, headers: { 'Content-Type': 'application/json' } }
//         );
//     } catch (error) {
//         console.error('Error in import_jobs function:', error);
//         return new Response(
//             JSON.stringify({ error: String(error) }),
//             { status: 500, headers: { 'Content-Type': 'application/json' } }
//         );
//     }
// }
