import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { JobPost } from "../types/job";
import { extractTechnologies } from "./utils";

// Initialize DOMPurify with a window from JSDOM
const window = new JSDOM('').window;
const purify = DOMPurify(window);

/**
 * Parses job post data from a Hacker News comment
 */
export function parseJob(comment: any): JobPost | null {
    if (!comment || !comment.text) {
        return null;
    }

    // Skip deleted or empty comments
    if (comment.dead || comment.deleted || !comment.text.trim()) {
        return null;
    }

    const sanitizedDescription = purify.sanitize(comment.text);
    const descriptionText = sanitizedDescription.replace(/<[^>]*>?/gm, ' ');

    // Extract technologies from the description
    const technologies = extractTechnologies(descriptionText);

    // Check for remote regions
    const regions: string[] = [];
    const descLower = descriptionText.toLowerCase();

    if (descLower.includes("remote")) {
        // Add general remote tag
        regions.push("Remote");

        // Check for region-specific remote
        if (descLower.match(/\b(us|usa|america|united states)\b.*remote|remote.*\b(us|usa|america|united states)\b/i)) {
            regions.push("US Remote");
        }

        if (descLower.match(/\b(eu|europe|european union)\b.*remote|remote.*\b(eu|europe|european union)\b/i)) {
            regions.push("EU Remote");
        }

        if (descLower.match(/\b(uk|united kingdom|britain)\b.*remote|remote.*\b(uk|united kingdom|britain)\b/i)) {
            regions.push("UK Remote");
        }

        if (descLower.match(/\b(emea|europe middle east africa)\b.*remote|remote.*\b(emea|europe middle east africa)\b/i)) {
            regions.push("EMEA Remote");
        }

        if (descLower.match(/\b(apac|asia pacific)\b.*remote|remote.*\b(apac|asia pacific)\b/i)) {
            regions.push("APAC Remote");
        }

        if (descLower.match(/\b(worldwide|global|anywhere)\b.*remote|remote.*\b(worldwide|global|anywhere)\b/i) ||
            descLower.includes("fully remote")) {
            regions.push("Worldwide Remote");
        }
    }

    // Check for visa sponsorship
    const offersVisa = descLower.includes("visa sponsor") ||
        descLower.includes("visa sponsorship") ||
        descLower.includes("sponsor visa") ||
        descLower.includes("work visa") ||
        descLower.includes("h1b") ||
        descLower.includes("h-1b") ||
        descLower.includes("relocation");

    // Simple position detection
    const position = extractPosition(descriptionText);

    // Simple location detection
    const location = extractLocation(descriptionText);

    // Basic company name detection
    const companyName = extractCompanyName(descriptionText, comment.author);

    // Extract email if present
    const email = extractEmail(descriptionText);

    // Extract URL if present
    const url = extractUrl(descriptionText);

    return {
        id: comment.id ? comment.id.toString() : "unknown",
        author: comment.author || "Anonymous",
        parentId: comment.parent ? comment.parent.toString() : "unknown",
        timestamp: comment.time ? comment.time.toString() : "",
        description: sanitizedDescription,
        position,
        location,
        company: companyName,
        email,
        url,
        technologies,
        regions,
        offersVisa
    };
}

/**
 * Extracts position title from job description
 */
function extractPosition(text: string): string {
    // Common position title patterns
    const positionPatterns = [
        /(?:hiring|looking for|seeking|need).*?\b(\w+\s+\w+(?:\s+\w+)?(?:\s+Engineer|Developer|Manager|Designer|Lead|Architect)?)\b/i,
        /\b(Senior|Lead|Principal|Junior)?\s*(\w+\s+Engineer|Developer|Designer|Manager|Architect)\b/i,
        /\b(Full\s*Stack|Front\s*End|Back\s*End|DevOps|ML|Data)(\s+Engineer|\s+Developer)?\b/i,
        /\b(CTO|CEO|CIO|VP of [A-Za-z]+|Head of [A-Za-z]+|Director of [A-Za-z]+)\b/i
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

    // Fallback - check for positions at the beginning of lines
    const lines = text.split('\n');
    for (const line of lines) {
        const cleanLine = line.trim();
        if (cleanLine.match(/^(Senior|Lead|Principal|Junior|Software|Full\s*Stack|Front\s*End|Back\s*End|DevOps)/i)) {
            // Only use if it seems like a position (not too long)
            const words = cleanLine.split(' ');
            if (words.length <= 5) {
                return cleanLine;
            }
        }
    }

    return "Position Available";
}

/**
 * Extracts location from job description
 */
function extractLocation(text: string): string {
    // Common location patterns
    const locationPatterns = [
        /(?:located?|location|office|site|based) (?:in|at) ([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?)/i,
        /([A-Za-z\s]+(?:,\s*[A-Za-z\s]+)?) (?:(?:head)?office|location)/i,
        /\b(remote|work from home|wfh)\b/i,
        /\b(on[\-\s]?site|in[\-\s]?office)\b/i,
        /\b(SF|NYC|LA|San Francisco|New York|London|Berlin|Tokyo|Paris|Seattle|Boston|Austin)\b/i
    ];

    for (const pattern of locationPatterns) {
        const match = text.match(pattern);
        if (match) {
            // Use the first non-undefined group in the match
            for (let i = 1; i < match.length; i++) {
                if (match[i]) {
                    if (match[i].toLowerCase() === 'remote' ||
                        match[i].toLowerCase() === 'work from home' ||
                        match[i].toLowerCase() === 'wfh') {
                        return 'Remote';
                    }
                    if (match[i].toLowerCase() === 'on-site' ||
                        match[i].toLowerCase() === 'onsite' ||
                        match[i].toLowerCase() === 'in-office' ||
                        match[i].toLowerCase() === 'inoffice') {
                        return 'On-site';
                    }
                    return match[i].trim();
                }
            }
        }
    }

    // Check for Remote keyword
    if (text.match(/\b(Remote|Work From Home|WFH)\b/i)) {
        return 'Remote';
    }

    // Check for specific cities/countries as standalone words
    const locationKeywords = [
        'San Francisco', 'SF', 'Bay Area', 'NYC', 'New York', 'Boston', 'Seattle',
        'LA', 'Los Angeles', 'Austin', 'Chicago', 'London', 'Berlin', 'Paris', 'Tokyo',
        'Toronto', 'Vancouver', 'Sydney', 'Melbourne', 'Singapore', 'Hong Kong',
        'USA', 'UK', 'US', 'Canada', 'Germany', 'France', 'Australia', 'India'
    ];

    for (const location of locationKeywords) {
        const regex = new RegExp(`\\b${location}\\b`, 'i');
        if (text.match(regex)) {
            return location;
        }
    }

    return "Unspecified";
}

/**
 * Extracts company name from job description with improved accuracy
 * @param text The job description text
 * @param commentAuthor Optional author from the original comment
 */
function extractCompanyName(text: string, commentAuthor?: string): string {
    // First parse common job post formats that start with company
    // Format: "CompanyName | Position | Location"
    const pipeFormatMatch = text.match(/^([A-Z][A-Za-z0-9\s\.\-]+?)(?:\s*[\|\-]\s)/);
    if (pipeFormatMatch && pipeFormatMatch[1]) {
        const company = pipeFormatMatch[1].trim();
        // Validate it's not just a position title (which sometimes comes first)
        if (!company.match(/\b(senior|junior|principal|lead|staff|mid-level|entry-level)\b/i) &&
            !company.match(/\b(engineer|developer|designer|manager|architect|director)\b/i)) {
            return company;
        }
    }

    // Parse a common format where company is at beginning of paragraph
    const paragraphs = text.split('\n\n');
    for (const paragraph of paragraphs.slice(0, 3)) { // Check first 3 paragraphs
        // Look for company name followed by "is hiring", "is looking", etc.
        const hiringMatch = paragraph.match(/([A-Z][A-Za-z0-9\s\.\-&]+?)\s+(?:is|are|we're|we are)\s+(?:hiring|looking|recruiting|seeking)/i);
        if (hiringMatch && hiringMatch[1]) {
            return hiringMatch[1].trim();
        }
    }

    // Common company name patterns
    const companyPatterns = [
        // At/with/for/join CompanyName
        /(?:at|with|for|join)\s+([A-Z][A-Za-z0-9\s\.\-&]+?(?:Inc\.?|LLC|Ltd\.?|GmbH|Co\.?|Corp\.?)?)\b/,

        // CompanyName is/are hiring/looking/recruiting
        /([A-Z][A-Za-z0-9\s\.\-&]+?(?:Inc\.?|LLC|Ltd\.?|GmbH|Co\.?|Corp\.?)?)\s+(?:is|are)\s+(?:hiring|looking|recruiting)/,

        // CompanyName team/company/group/startup
        /([A-Z][A-Za-z0-9\s\.\-&]+?(?:Inc\.?|LLC|Ltd\.?|GmbH|Co\.?|Corp\.?)?)\s+(?:team|company|group|startup)/,

        // Additional formats based on common job post templates
        /(?:about|about us|company)(?:\:|\s+\-\s+|\s+)([A-Z][A-Za-z0-9\s\.\-&]+)/i,

        // Look for "Company:" pattern
        /Company(?:\:|\s+\-\s+|\s+)([A-Z][A-Za-z0-9\s\.\-&]+)/i
    ];

    for (const pattern of companyPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            // Don't include common words that are unlikely to be company names
            const commonWords = ['we', 'I', 'you', 'they', 'them', 'my', 'our', 'your', 'their',
                'this', 'that', 'these', 'those', 'position', 'role', 'job'];
            const company = match[1].trim();

            // Additional validation - company names are usually 1-5 words
            const wordCount = company.split(/\s+/).length;

            if (!commonWords.includes(company.toLowerCase()) &&
                company.length > 1 &&
                wordCount <= 5) {
                return company;
            }
        }
    }

    // Try to find company in the first two lines (often format is "CompanyName is hiring...")
    const lines = text.split('\n');
    for (let i = 0; i < Math.min(3, lines.length); i++) {
        const line = lines[i].trim();

        // Skip empty lines
        if (!line) continue;

        // Look for companies at the start of lines with specific suffixes
        const companyMatch = line.match(/^([A-Z][A-Za-z0-9\s\.\-&]+)\s+(Inc\.?|LLC|Ltd\.?|GmbH|Co\.?|Corp\.?)/);
        if (companyMatch && companyMatch[1]) {
            return `${companyMatch[1]} ${companyMatch[2]}`;
        }

        // Try to find anything that looks like a capitalized company name at the start of a line
        // followed by a separator or end of line
        const potentialCompany = line.match(/^([A-Z][A-Za-z0-9\s\.\-&]{2,}?)(?:[^\w\s\.\-&]|$)/);
        if (potentialCompany && potentialCompany[1]) {
            const company = potentialCompany[1].trim();
            // Validate it's not just a greeting like "Hi" or position like "Senior Engineer"
            if (company.length > 2 &&
                company.match(/[A-Za-z]{3,}/) &&
                !company.match(/^(hi|hello|hey|dear|to whom)/i) &&
                !company.match(/\b(engineer|developer|designer|manager|architect|director)\b/i)) {
                return company;
            }
        }
    }

    // Try to extract from URL if available
    const urlMatch = text.match(/https?:\/\/(?:www\.)?([a-zA-Z0-9][-a-zA-Z0-9]*(?:\.[a-zA-Z0-9][-a-zA-Z0-9]*)+)/);
    if (urlMatch && urlMatch[1]) {
        // Convert domain to potential company name
        const domain = urlMatch[1];
        // Ignore common domains
        if (!domain.match(/(?:github|linkedin|twitter|facebook|instagram|google|docs\.google|drive\.google|forms\.gle)\.com/i)) {
            // Extract the main domain part (before the TLD)
            const domainParts = domain.split('.');
            if (domainParts.length >= 2) {
                const mainDomain = domainParts[domainParts.length - 2];
                // Capitalize the first letter of each part separated by dash or dot
                return mainDomain
                    .split(/[-\.]/)
                    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
                    .join(' ');
            }
        }
    }

    // Check for author as potential company name (HN username is sometimes the company)
    // But only if it looks like a proper name, not a personal username
    if (commentAuthor &&
        /^[A-Z]/.test(commentAuthor) &&
        !commentAuthor.match(/^\d/) &&
        commentAuthor.length > 1) {
        return commentAuthor;
    }

    return "Unspecified";
}

/**
 * Extracts email address from job description
 */
function extractEmail(text: string): string {
    const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
    return emailMatch ? emailMatch[0] : "";
}

/**
 * Extracts URL from job description
 */
function extractUrl(text: string): string {
    const urlMatches = text.match(/(https?:\/\/[^\s]+)/g) || [];

    // Filter out common URL patterns that likely aren't company websites
    const filteredUrls = urlMatches.filter(url => {
        return !url.includes('github.com') &&
            !url.includes('linkedin.com') &&
            !url.includes('twitter.com') &&
            !url.includes('facebook.com') &&
            !url.includes('instagram.com') &&
            !url.includes('docs.google.com') &&
            !url.includes('drive.google.com') &&
            !url.includes('forms.gle');
    });

    return filteredUrls.length > 0 ? filteredUrls[0] : "";
}
