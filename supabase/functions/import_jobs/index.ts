import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Type definitions for job data structures
interface RawJobPost {
    id: number;
    author: string;
    time: number;
    text?: string;
    kids?: number[];
}

interface JobPost {
    id: string;
    author: string;
    parentId: string;
    timestamp: string;
    description: string;
    position: string;
    companyName: string;
    locationName: string;
    email: string;
    url: string;
    offersVisa: boolean;
}

// Helper function for sanitizing HTML
function sanitizeHTML(input: string): string {
    return input.replace(/<[^>]*>/g, '');
}

// Helper function for normalizing company names
function normalizeCompanyName(name: string): string {
    if (!name) return '';
    return name.toLowerCase()
        .replace(/\b(inc|llc|ltd|gmbh|co|corp|incorporated|limited)\b\.?/gi, '')
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// Helper function to extract email
function extractEmail(text: string): string {
    if (!text) return "";
    const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
    return emailMatch ? emailMatch[0] : "";
}

// Helper function to extract URL
function extractUrl(text: string): string {
    if (!text) return "";
    const urlMatches = text.match(/(https?:\/\/[^\s]+)/g) || [];

    // Filter out common URL patterns that likely aren't company websites
    const filteredUrls = urlMatches.filter(url => {
        return !url.includes('github.com') &&
            !url.includes('linkedin.com') &&
            !url.includes('twitter.com') &&
            !url.includes('facebook.com');
    });

    return filteredUrls.length > 0 ? filteredUrls[0] : "";
}

// Helper function to extract location name
function extractLocationName(text: string): string {
    if (!text) return "Unspecified";
    // Check for Remote keyword
    if (text.match(/\b(Remote|remote|Work From Home|WFH)\b/)) {
        return 'Remote';
    }

    // Common location patterns
    const locationPatterns = [
        /(?:located?|location|office|site|based) (?:in|at) ([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?)/i,
        /([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?) (?:(?:head)?office|location)/i,
    ];

    for (const pattern of locationPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            return match[1].trim();
        }
    }

    // Check for specific cities as standalone words
    const locationKeywords = [
        'San Francisco', 'SF', 'Bay Area', 'NYC', 'New York', 'Boston', 'Seattle',
        'LA', 'Los Angeles', 'Austin', 'Chicago', 'London', 'Berlin', 'Paris'
    ];

    for (const location of locationKeywords) {
        const regex = new RegExp(`\\b${location}\\b`, 'i');
        if (text.match(regex)) {
            return location;
        }
    }

    return "Unspecified";
}

// Helper function to extract position
function extractPosition(text: string): string {
    if (!text) return "Position Available";
    // Common position title patterns
    const positionPatterns = [
        /(?:hiring|looking for|seeking|need).*?\b(\w+\s+\w+(?:\s+\w+)?(?:\s+Engineer|Developer|Manager|Designer|Lead|Architect)?)\b/i,
        /\b(Senior|Lead|Principal|Junior)?\s*(\w+\s+Engineer|Developer|Designer|Manager|Architect)\b/i,
        /\b(Full\s*Stack|Front\s*End|Back\s*End|DevOps|ML|Data)(\s+Engineer|\s+Developer)?\b/i,
    ];

    for (const pattern of positionPatterns) {
        const match = text.match(pattern);
        if (match) {
            // Use the first non-undefined group in the match
            for (let i = 1; i < match.length; i++) {
                if (match[i]) {
                    return match[i].trim();
                }
            }
        }
    }

    return "Position Available";
}

// Helper function to extract company name
function extractCompanyName(text: string, commentAuthor: string): string {
    if (!text) return "Unknown Company";
    const lines = text.split('\n');
    if (lines.length > 0) {
        const firstLine = lines[0].trim();

        // Common formats:
        // 1. Company | Position
        const pipeFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s*\|/);
        if (pipeFormat && pipeFormat[1] && pipeFormat[1].length > 2) {
            return pipeFormat[1].trim();
        }

        // 2. Company is/are hiring
        const isHiringFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s+(?:is|are)\s+(?:hiring|looking|recruiting)/i);
        if (isHiringFormat && isHiringFormat[1] && isHiringFormat[1].length > 2) {
            return isHiringFormat[1].trim();
        }

        // 3. Company (description) | Position
        const parenthesesFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s*\([^)]+\)\s*\|/);
        if (parenthesesFormat && parenthesesFormat[1] && parenthesesFormat[1].length > 2) {
            return parenthesesFormat[1].trim();
        }

        // 4. Company - Position
        const dashFormat = firstLine.match(/^([A-Za-z0-9\s\.\-&]+?)\s*[-–]\s/);
        if (dashFormat && dashFormat[1] && dashFormat[1].length > 2) {
            return dashFormat[1].trim();
        }

        // 5. Position at Company
        const atCompanyFormat = firstLine.match(/(?:position|role|job|opening)\s+at\s+([A-Za-z0-9\s\.\-&]+?)(?:\s|$)/i);
        if (atCompanyFormat && atCompanyFormat[1] && atCompanyFormat[1].length > 2) {
            const company = atCompanyFormat[1].trim();
            if (!company.match(/^(us|team|the|a|an|senior|junior|mid|level|my)$/i)) {
                return company;
            }
        }

        // 6. URL in first line might be company website
        const urlMatch = firstLine.match(/https?:\/\/(?:www\.)?([^\/]+)/i);
        if (urlMatch && urlMatch[1]) {
            // Convert domain to company name (e.g., company.com -> Company)
            const domain = urlMatch[1].split('.')[0];
            if (domain && domain.length > 2 && !domain.match(/^(www|app|web|site|cloud|api|dev|docs|blog)$/i)) {
                return domain.charAt(0).toUpperCase() + domain.slice(1);
            }
        }

        // 7. Look for company name in parentheses
        const parenthesesInLine = firstLine.match(/\(([^)]+?)\)/);
        if (parenthesesInLine && parenthesesInLine[1] && parenthesesInLine[1].length > 2) {
            const company = parenthesesInLine[1].trim();
            if (company.match(/^[A-Z]/)) { // Company names often start with capital letters
                return company;
            }
        }

        // 8. Look for company name in the first paragraph
        const firstParagraph = lines.slice(0, 5).join(' ');
        const companyInText = firstParagraph.match(/(?:at|with|for|join)\s+([A-Za-z0-9\s\.\-&]{2,30}?)(?:\s|$)/i);
        if (companyInText && companyInText[1] && companyInText[1].length > 2) {
            const company = companyInText[1].trim();
            if (!company.match(/^(us|team|the|a|an|senior|junior|mid|level|my|this|that|our|your)$/i)) {
                return company;
            }
        }

        // 9. Look for capitalized words at the start that might be company names
        const capitalizedWords = firstLine.match(/^([A-Z][a-z0-9]+(?:\s+[A-Z][a-z0-9]+)*)/);
        if (capitalizedWords && capitalizedWords[1] && capitalizedWords[1].length > 2) {
            const company = capitalizedWords[1].trim();
            if (!company.match(/^(Senior|Junior|Mid|Level|Full|Part|Time|Remote|Onsite|Hybrid)/i)) {
                return company;
            }
        }
    }

    // If author is not "Anonymous" and looks like a company name, use it
    if (commentAuthor && commentAuthor !== "Anonymous" && !commentAuthor.includes(" ") && commentAuthor.length > 2) {
        return commentAuthor;
    }

    return "Unknown Company";
}

// Helper function to detect visa sponsorship
function detectVisaSponsorship(text: string): boolean {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    return lowerText.includes("visa sponsor") ||
        lowerText.includes("visa sponsorship") ||
        lowerText.includes("sponsor visa") ||
        lowerText.includes("work visa") ||
        lowerText.includes("h1b") ||
        lowerText.includes("h-1b") ||
        lowerText.includes("relocation");
}

// Helper function to extract technologies (Improved)
function extractTechnologies(text: string): string[] {
    if (!text) return [];

    const techKeywords = [
        'javascript', 'typescript', 'python', 'java', 'c++', 'go', 'golang', 'ruby', 'php',
        'scala', 'kotlin', 'swift', 'rust', 'react', 'vue', 'angular', 'node', 'express',
        'django', 'flask', 'spring', 'rails', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
        'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'graphql', 'rest', 'nextjs', 'android',
        'ios', 'flutter', 'devops', 'cloud', 'ml', 'ai', 'tensorflow', 'pytorch', 'nlp',
        'data science', 'machine learning', 'blockchain', 'web3', 'frontend', 'backend', 'fullstack',
        'c#', '.net', 'elixir', 'objective-c', 'perl', 'r', 'sass', 'less', 'cobol', 'fortran',
        'haskell', 'lua', 'matlab', 'powershell', 'shell', 'bash', 'assembly', 'arduino', 'verilog',
        'vhdl', 'xamarin', 'unity', 'unreal engine', 'spark', 'hadoop', 'kafka', 'cassandra',
        'elasticsearch', 'kibana', 'splunk', 'prometheus', 'grafana', 'ansible', 'chef', 'puppet',
        'jenkins', 'git', 'svn', 'mercurial', 'babel', 'webpack', 'gulp', 'grunt', 'yarn', 'npm',
        'jest', 'mocha', 'selenium', 'cypress', 'restassured', 'grpc', 'thrift', 'protobuf',
        'websockets', 'oauth', 'jwt', 'saml', 'ldap', 'active directory', 'sentry', 'datadog',
        'new relic', 'appdynamics', 'dynatrace', 'pagerduty', 'splunk', 'sumologic', 'fluentd',
        'logstash', 'kibana'
    ];

    const foundTech = new Set<string>();
    const lowerText = text.toLowerCase();

    techKeywords.forEach(tech => {
        // Escape special regex characters in tech names
        const escapedTech = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedTech}\\b`, 'i');
        if (lowerText.match(regex)) {
            foundTech.add(tech);
        }
    });
    return Array.from(foundTech);
}

// Helper function to extract remote regions
function extractRemoteRegions(text: string): string[] {
    const regions: string[] = [];
    if (!text) return regions;
    const lowerText = text.toLowerCase();

    if (lowerText.includes("remote")) {
        regions.push("Remote");
        if (lowerText.match(/\b(us|usa|america|united states)\b.*remote|remote.*\b(us|usa|america|united states)\b/i)) {
            regions.push("US Remote");
        }
        if (lowerText.match(/\b(eu|europe|european union)\b.*remote|remote.*\b(eu|europe|european union)\b/i)) {
            regions.push("EU Remote");
        }
        if (lowerText.match(/\b(uk|united kingdom|britain)\b.*remote|remote.*\b(uk|united kingdom|britain)\b/i)) {
            regions.push("UK Remote");
        }
        if (lowerText.match(/\b(worldwide|global|anywhere)\b.*remote|remote.*\b(worldwide|global|anywhere)\b/i)) {
            regions.push("Worldwide Remote");
        }
    }
    return regions;
}

// Function to parse job post data from HN comment
function parseJob(comment: RawJobPost): JobPost | null {
    if (!comment || !comment.text?.trim()) {
        return null;
    }

    const sanitizedDescription = sanitizeHTML(comment.text);

    const companyName = extractCompanyName(sanitizedDescription, comment.author);
    const locationName = extractLocationName(sanitizedDescription);
    const position = extractPosition(sanitizedDescription);
    const email = extractEmail(sanitizedDescription);
    const url = extractUrl(sanitizedDescription);
    const offersVisa = detectVisaSponsorship(sanitizedDescription);


    return {
        id: comment.id.toString(),
        author: comment.author || "Anonymous",
        parentId: comment.parent?.toString() || "0",
        timestamp: comment.time.toString(),
        description: sanitizedDescription,
        position: position,
        companyName: companyName,
        locationName: locationName,
        email: email,
        url: url,
        offersVisa: offersVisa,
    };
}

// Returns the current month and year string for searching HN threads
function getCurrentMonthYear(): string {
    const date = new Date();
    return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

// Fetches the latest "Who is hiring?" thread and its comments
async function fetchLatestHiringThread(): Promise<RawJobPost[]> {
    try {
        console.log('Starting fetchLatestHiringThread...');
        const currentMonthYear = getCurrentMonthYear();
        const query = `Ask HN: Who is hiring? (${currentMonthYear})`;
        const algoliaUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&numericFilters=created_at_i>${Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 45}`;

        const algoliaResponse = await fetch(algoliaUrl);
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

        const latestPost = hiringPosts.sort((a: any, b: any) =>
            b.created_at_i - a.created_at_i
        )[0];

        // Fetch the post details from Firebase to get comment IDs (kids)
        const storyResponse = await fetch(
            `https://hacker-news.firebaseio.com/v0/item/${latestPost.objectID}.json`
        );
        if (!storyResponse.ok) {
            throw new Error(`Firebase API returned ${storyResponse.status}`);
        }
        const storyData = await storyResponse.json();

        if (!storyData || !storyData.kids || storyData.kids.length === 0) {
            console.warn('No comments found in the thread.');
            return [];
        }

        // Fetch all top-level comments (kids) from Firebase
        const commentPromises = storyData.kids.map((commentId: number) =>
            fetch(`https://hacker-news.firebaseio.com/v0/item/${commentId}.json`).then(res => {
                if (!res.ok) {
                    console.error(`Failed to fetch comment ${commentId}: ${res.status}`);
                    return null;
                }
                return res.json();
            }).catch(error => {
                console.error(`Error fetching comment ${commentId}:`, error);
                return null;
            })
        );

        const comments = await Promise.all(commentPromises);
        const validComments = comments.filter((comment): comment is RawJobPost =>
            comment !== null &&
            comment.type === 'comment' &&
            !comment.deleted &&
            !comment.dead
        );

        console.log(`Found ${validComments.length} valid comments.`);
        return validComments;

    } catch (error) {
        console.error('Error in fetchLatestHiringThread:', error);
        throw error;
    }
}

// Main handler for Supabase Edge Function
serve(async (req) => {
    console.log('importJobs function triggered');
    if (req.method !== 'POST') {
        console.error('Method not allowed:', req.method);
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            { status: 405, headers: { 'Content-Type': 'application/json' } }
        );
    }

    try {
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') || '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
            { auth: { persistSession: false } }
        );

        const rawPosts = await fetchLatestHiringThread();
        console.log(`Fetched ${rawPosts.length} raw job posts from HN.`);

        const parsedJobs: JobPost[] = [];
        let successCount = 0;
        let errorCount = 0;

        for (const post of rawPosts) {
            try {
                const parsedJob = parseJob(post);
                if (parsedJob) {
                    parsedJobs.push(parsedJob);
                    successCount++;
                } else {
                    errorCount++;
                    console.warn(`Failed to parse job post with ID: ${post.id}`);
                }
            } catch (error) {
                console.error(`Error parsing job ${post.id}:`, error);
                errorCount++;
            }
        }

        console.log(`Successfully parsed ${parsedJobs.length} job posts.`);

        // Insert jobs into Supabase, now with company and location handling
        for (const job of parsedJobs) {
            try {
                // 1.  Get or create Company
                const { data: companyData, error: companyError } = await supabaseAdmin
                    .from('companies')
                    .select('id')
                    .eq('normalized_name', normalizeCompanyName(job.companyName))
                    .maybeSingle(); // Use maybeSingle()

                let companyId;

                if (companyError) {
                    throw companyError;
                }

                if (!companyData) { // Handle the case where no company was found
                    // Company doesn't exist, so insert it
                    const { data: newCompanyData, error: newCompanyError } = await supabaseAdmin
                        .from('companies')
                        .insert({ name: job.companyName, normalized_name: normalizeCompanyName(job.companyName) })
                        .select('id')
                        .single();

                    if (newCompanyError) throw newCompanyError;
                    companyId = newCompanyData.id;
                } else {
                    companyId = companyData.id;
                }

                // 2. Get or Create Location
                const { data: locationData, error: locationError } = await supabaseAdmin
                    .from('locations')
                    .select('id')
                    .eq('city', job.locationName)
                    .maybeSingle(); // Use maybeSingle()

                let locationId;

                if (locationError) {
                    throw locationError;
                }

                if (!locationData) { // Handle the case where no location was found
                    let country = 'Unknown';
                    if (job.locationName === 'Remote') {
                        country = 'Remote';
                    }
                    else if (job.locationName === 'Unspecified') {
                        country = 'Unspecified'
                    }
                    const { data: newLocationData, error: newLocationError } = await supabaseAdmin
                        .from('locations')
                        .insert({ city: job.locationName, state: null, country: country }) // FIX:  Set country
                        .select('id')
                        .single();
                    if (newLocationError) throw newLocationError;
                    locationId = newLocationData.id;
                } else {
                    locationId = locationData.id;
                }



                // 3. Insert main job record
                const timestampNum = parseInt(job.timestamp, 10);
                const { error: jobError } = await supabaseAdmin
                    .from('jobs')
                    .upsert({
                        id: job.id,
                        author: job.author,
                        parent_id: job.parentId,
                        timestamp: new Date(timestampNum * 1000).toISOString(), // Convert to Date
                        description: job.description,
                        position: job.position,
                        company_id: companyId, // Use the ID
                        location_id: locationId, // Use the ID
                        email: job.email,
                        url: job.url,
                        offers_visa: job.offersVisa,
                        created_at: new Date().toISOString()
                    }, { onConflict: 'id' });

                if (jobError) throw jobError;

                // 4. Handle technologies and regions (Extracted and linked)
                const technologies = extractTechnologies(job.description);
                const regions = extractRemoteRegions(job.description);

                // Delete old associations
                await supabaseAdmin.from('job_technologies').delete().eq('job_id', job.id);
                await supabaseAdmin.from('job_regions').delete().eq('job_id', job.id);

                // Insert new associations
                for (const tech of technologies) {
                    //Get tech ID
                    const { data: techData, error: techError } = await supabaseAdmin.from('technologies').select('id').eq('name', tech).maybeSingle();
                    let techId;
                    if (techError) {
                        throw techError;
                    }
                    if (!techData) {
                        const { data: newTechData, error: newTechInsertError } = await supabaseAdmin
                            .from('technologies')
                            .insert({ name: tech })
                            .select('id')
                            .single();
                        if (newTechInsertError) throw newTechInsertError;
                        techId = newTechData.id;
                    } else {
                        techId = techData.id;
                    }

                    const { error: insertTechError } = await supabaseAdmin
                        .from('job_technologies')
                        .insert({ job_id: job.id, technology_id: techId });
                    if (insertTechError) throw insertTechError;
                }

                for (const region of regions) {
                    const { data: regionData, error: regionError } = await supabaseAdmin.from('regions').select('id').eq('name', region).maybeSingle();
                    let regionId;
                    if (regionError) {
                        throw regionError;
                    }
                    if (!regionData) {
                        const { data: newRegionData, error: newRegionInsertError } = await supabaseAdmin
                            .from('regions')
                            .insert({ name: region })
                            .select('id')
                            .single();
                        if (newRegionInsertError) throw newRegionInsertError;
                        regionId = newRegionData.id;
                    } else {
                        regionId = regionData.id;
                    }
                    const { error: insertRegionError } = await supabaseAdmin
                        .from('job_regions')
                        .insert({ job_id: job.id, region_id: regionId });
                    if (insertRegionError) throw insertRegionError;
                }
            } catch (error) {
                console.error(`Error inserting job ${job.id}:`, error);
                errorCount++;
            }
        }

        console.log(`Import complete. Success: ${successCount}, Errors: ${errorCount}`);
        return new Response(
            JSON.stringify({
                success: true,
                message: `Processed ${parsedJobs.length} job posts, successfully imported ${successCount}, errors: ${errorCount}`
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
    } catch (error) {
        console.error('Error in import_jobs function:', error);
        return new Response(
            JSON.stringify({ error: String(error) }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
});
