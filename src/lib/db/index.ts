import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { JobPost } from '../../types/job';

// Ensure db directory exists
const DB_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'jobs.db');
let db: Database.Database;

// Initialize database lazily
function getDb(): Database.Database {
    if (!db) {
        db = new Database(DB_PATH);
        initializeDb(db);
    }
    return db;
}

// Set up the database schema
function initializeDb(db: Database.Database) {
    // Create jobs table with all necessary fields
    db.exec(`
        CREATE TABLE IF NOT EXISTS jobs (
            id TEXT PRIMARY KEY,
            author TEXT,
            parent_id TEXT,
            timestamp TEXT,
            description TEXT,
            position TEXT,
            location TEXT,
            company TEXT,
            normalized_company TEXT,
            email TEXT,
            url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS technologies (
            job_id TEXT,
            technology TEXT,
            PRIMARY KEY (job_id, technology),
            FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS regions (
            job_id TEXT,
            region TEXT,
            PRIMARY KEY (job_id, region),
            FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS job_metadata (
            job_id TEXT PRIMARY KEY,
            offers_visa BOOLEAN,
            FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
        );
    `);

    // Create indices for better performance
    db.exec(`
        CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(normalized_company);
        CREATE INDEX IF NOT EXISTS idx_jobs_position ON jobs(position);
        CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);
        CREATE INDEX IF NOT EXISTS idx_technologies_tech ON technologies(technology);
        CREATE INDEX IF NOT EXISTS idx_regions_region ON regions(region);
    `);
}

// Save job to database
export function saveJob(job: JobPost): void {
    const db = getDb();

    // Begin transaction
    const transaction = db.transaction(() => {
        // Insert main job data
        const insertJob = db.prepare(`
            INSERT OR REPLACE INTO jobs
            (id, author, parent_id, timestamp, description, position, location, company, normalized_company, email, url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const normalizedCompany = normalizeCompanyName(job.company);

        insertJob.run(
            job.id,
            job.author,
            job.parentId,
            job.timestamp,
            job.description,
            job.position,
            job.location,
            job.company,
            normalizedCompany,
            job.email,
            job.url
        );

        // Clear existing technologies for this job
        const clearTechnologies = db.prepare('DELETE FROM technologies WHERE job_id = ?');
        clearTechnologies.run(job.id);

        // Insert technologies
        const insertTechnology = db.prepare('INSERT INTO technologies (job_id, technology) VALUES (?, ?)');
        for (const tech of job.technologies) {
            insertTechnology.run(job.id, tech);
        }

        // Clear existing regions for this job
        const clearRegions = db.prepare('DELETE FROM regions WHERE job_id = ?');
        clearRegions.run(job.id);

        // Insert regions
        const insertRegion = db.prepare('INSERT INTO regions (job_id, region) VALUES (?, ?)');
        for (const region of job.regions) {
            insertRegion.run(job.id, region);
        }

        // Insert metadata
        const insertMetadata = db.prepare(`
            INSERT OR REPLACE INTO job_metadata (job_id, offers_visa)
            VALUES (?, ?)
        `);
        insertMetadata.run(job.id, job.offersVisa ? 1 : 0);
    });

    // Execute transaction
    transaction();
}

// Get job by ID with all related data
export function getJobById(id: string): JobPost | null {
    const db = getDb();

    // Get job main data
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as any;

    if (!job) return null;

    // Get technologies
    const technologies = db.prepare('SELECT technology FROM technologies WHERE job_id = ?')
        .all(id)
        .map(row => (row as any).technology);

    // Get regions
    const regions = db.prepare('SELECT region FROM regions WHERE job_id = ?')
        .all(id)
        .map(row => (row as any).region);

    // Get metadata
    const metadata = db.prepare('SELECT offers_visa FROM job_metadata WHERE job_id = ?').get(id);

    // Combine all data into JobPost format
    return {
        id: job.id,
        author: job.author,
        parentId: job.parent_id,
        timestamp: job.timestamp,
        description: job.description,
        position: job.position,
        location: job.location,
        company: job.company,
        email: job.email,
        url: job.url,
        technologies,
        regions,
        offersVisa: metadata ? Boolean((metadata as any).offers_visa) : false
    };
}

// Get all jobs with filtering options
export function getJobs(options: {
    limit?: number;
    offset?: number;
    company?: string;
    technology?: string;
    region?: string;
    remoteOnly?: boolean;
    offersVisa?: boolean;
} = {}): JobPost[] {
    const db = getDb();

    let query = `
        SELECT DISTINCT j.*
        FROM jobs j
    `;

    const whereClauses = [];
    const params: any[] = [];

    if (options.technology) {
        query += 'JOIN technologies t ON j.id = t.job_id ';
        whereClauses.push('t.technology = ?');
        params.push(options.technology);
    }

    if (options.region) {
        query += 'JOIN regions r ON j.id = r.job_id ';
        whereClauses.push('r.region = ?');
        params.push(options.region);
    }

    if (options.remoteOnly) {
        query += 'JOIN regions rr ON j.id = rr.job_id ';
        whereClauses.push('rr.region LIKE "%Remote%"');
    }

    if (options.offersVisa) {
        query += 'JOIN job_metadata m ON j.id = m.job_id ';
        whereClauses.push('m.offers_visa = 1');
    }

    if (options.company) {
        whereClauses.push('j.normalized_company LIKE ?');
        params.push(`%${normalizeCompanyName(options.company)}%`);
    }

    if (whereClauses.length > 0) {
        query += 'WHERE ' + whereClauses.join(' AND ');
    }

    query += ' ORDER BY j.timestamp DESC ';

    if (options.limit) {
        query += 'LIMIT ?';
        params.push(options.limit);

        if (options.offset) {
            query += ' OFFSET ?';
            params.push(options.offset);
        }
    }

    const rows = db.prepare(query).all(...params) as any[];

    // Fetch related data for each job
    return rows.map(row => {
        const technologies = db.prepare('SELECT technology FROM technologies WHERE job_id = ?')
            .all(row.id)
            .map(techRow => (techRow as any).technology);

        const regions = db.prepare('SELECT region FROM regions WHERE job_id = ?')
            .all(row.id)
            .map(regionRow => (regionRow as any).region);

        const metadata = db.prepare('SELECT offers_visa FROM job_metadata WHERE job_id = ?').get(row.id);

        return {
            id: row.id,
            author: row.author,
            parentId: row.parent_id,
            timestamp: row.timestamp,
            description: row.description,
            position: row.position,
            location: row.location,
            company: row.company,
            email: row.email,
            url: row.url,
            technologies,
            regions,
            offersVisa: metadata ? Boolean((metadata as any).offers_visa) : false
        };
    });
}

// Helper function to normalize company name for better matching
function normalizeCompanyName(name: string): string {
    if (!name) return '';

    // Remove common suffixes like Inc, LLC, etc.
    return name.toLowerCase()
        .replace(/\b(inc|llc|ltd|gmbh|co|corp|incorporated|limited)\b\.?/gi, '')
        .replace(/[^\w\s]/g, '') // Remove punctuation
        .replace(/\s+/g, ' ')    // Normalize spaces
        .trim();
}

// Get unique companies from database
export function getUniqueCompanies(): string[] {
    const db = getDb();
    const rows = db.prepare('SELECT DISTINCT company FROM jobs ORDER BY company').all() as any[];
    return rows.map(row => row.company).filter(Boolean);
}

// Get unique technologies from database
export function getUniqueTechnologies(): string[] {
    const db = getDb();
    const rows = db.prepare('SELECT DISTINCT technology FROM technologies ORDER BY technology').all() as any[];
    return rows.map(row => (row as any).technology);
}

// Get unique regions from database
export function getUniqueRegions(): string[] {
    const db = getDb();
    const rows = db.prepare('SELECT DISTINCT region FROM regions ORDER BY region').all() as any[];
    return rows.map(row => (row as any).region);
}

// Get counts for dashboard
export function getStats() {
    const db = getDb();

    const totalJobs = db.prepare('SELECT COUNT(*) as count FROM jobs').get() as any;
    const remoteJobs = db.prepare(`
        SELECT COUNT(DISTINCT job_id) as count
        FROM regions
        WHERE region LIKE '%Remote%'
    `).get() as any;

    const visaJobs = db.prepare(`
        SELECT COUNT(*) as count
        FROM job_metadata
        WHERE offers_visa = 1
    `).get() as any;

    const topTechnologies = db.prepare(`
        SELECT technology, COUNT(*) as count
        FROM technologies
        GROUP BY technology
        ORDER BY count DESC
        LIMIT 10
    `).all() as any[];

    const topLocations = db.prepare(`
        SELECT location, COUNT(*) as count
        FROM jobs
        WHERE location != 'Unspecified'
        GROUP BY location
        ORDER BY count DESC
        LIMIT 10
    `).all() as any[];

    return {
        totalJobs: totalJobs.count,
        remoteJobs: remoteJobs.count,
        visaJobs: visaJobs.count,
        topTechnologies,
        topLocations
    };
}
