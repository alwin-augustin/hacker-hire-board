/**
 * Raw job post from HN API
 */
export interface RawJobPost {
    id: number;
    author: string;
    time: number; // Unix timestamp
    text: string;
}

/**
 * Regions where a remote job is available
 */
export interface JobRegions {
    usOnly: boolean;      // US only
    euOnly: boolean;      // EU only
    emeaOnly: boolean;    // Europe, Middle East, Africa
    apacOnly: boolean;    // Asia-Pacific
    latamOnly: boolean;   // Latin America
    worldwide: boolean;   // Worldwide/global
}

/**
 * Parsed job post with additional extracted information
 */
export interface JobPost {
    id: string;
    author: string;
    parentId: string;
    timestamp: string;
    description: string;
    position: string;
    location: string;
    company: string;
    email: string;
    url: string;
    technologies: string[];     // Technologies mentioned in the job post
    regions: string[];          // Regions where the remote job is available (e.g., "US Remote", "EU Remote")
    offersVisa: boolean;        // Whether the job offers visa sponsorship
}
