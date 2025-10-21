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

/**
 * API Response wrapper types
 */
export type ApiResponse<T> =
    | { success: true; data: T }
    | { success: false; error: string; details?: unknown };

export type ApiError = {
    error: string;
    details?: unknown;
    statusCode: number;
};

/**
 * Type guard to check if a value is a valid JobPost
 */
export function isJobPost(obj: unknown): obj is JobPost {
    if (typeof obj !== 'object' || obj === null) {
        return false;
    }

    const job = obj as JobPost;

    return (
        typeof job.id === 'string' &&
        typeof job.author === 'string' &&
        typeof job.parentId === 'string' &&
        typeof job.timestamp === 'string' &&
        typeof job.description === 'string' &&
        typeof job.position === 'string' &&
        typeof job.location === 'string' &&
        typeof job.company === 'string' &&
        typeof job.email === 'string' &&
        typeof job.url === 'string' &&
        Array.isArray(job.technologies) &&
        job.technologies.every((tech) => typeof tech === 'string') &&
        Array.isArray(job.regions) &&
        job.regions.every((region) => typeof region === 'string') &&
        typeof job.offersVisa === 'boolean'
    );
}

/**
 * Type guard to check if a value is a valid RawJobPost
 */
export function isRawJobPost(obj: unknown): obj is RawJobPost {
    if (typeof obj !== 'object' || obj === null) {
        return false;
    }

    const job = obj as RawJobPost;

    return (
        typeof job.id === 'number' &&
        typeof job.author === 'string' &&
        typeof job.time === 'number' &&
        typeof job.text === 'string'
    );
}

/**
 * Type guard for array of JobPost
 */
export function isJobPostArray(arr: unknown): arr is JobPost[] {
    return Array.isArray(arr) && arr.every(isJobPost);
}

/**
 * Validate JobPost and throw if invalid
 */
export function validateJobPost(obj: unknown): asserts obj is JobPost {
    if (!isJobPost(obj)) {
        throw new Error('Invalid JobPost object');
    }
}

/**
 * Create a safe JobPost with defaults
 */
export function createJobPost(data: Partial<JobPost>): JobPost {
    return {
        id: data.id ?? '',
        author: data.author ?? 'Anonymous',
        parentId: data.parentId ?? '',
        timestamp: data.timestamp ?? '',
        description: data.description ?? '',
        position: data.position ?? '',
        location: data.location ?? '',
        company: data.company ?? 'Unknown',
        email: data.email ?? '',
        url: data.url ?? '',
        technologies: data.technologies ?? [],
        regions: data.regions ?? [],
        offersVisa: data.offersVisa ?? false,
    };
}
