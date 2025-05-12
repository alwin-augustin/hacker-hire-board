-- Create the companies table
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    normalized_name TEXT UNIQUE NOT NULL -- Added for consistency and efficient searching
);

-- Create the locations table
CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    city TEXT NOT NULL,
    state TEXT,
    country TEXT NOT NULL
);

-- Create the jobs table
CREATE TABLE jobs (
    id BIGINT PRIMARY KEY,
    author TEXT NOT NULL,
    parent_id BIGINT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    description TEXT NOT NULL,
    position TEXT NOT NULL,
    company_id INTEGER REFERENCES companies(id),
    location_id INTEGER REFERENCES locations(id),
    email TEXT,
    url TEXT,
    offers_visa BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Create the regions table
CREATE TABLE regions (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- Create the technologies table
CREATE TABLE technologies (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- Create the job_regions table
CREATE TABLE job_regions (
    job_id BIGINT REFERENCES jobs(id) ON DELETE CASCADE,
    region_id INTEGER REFERENCES regions(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, region_id)
);

-- Create the job_technologies table
CREATE TABLE job_technologies (
    job_id BIGINT REFERENCES jobs(id) ON DELETE CASCADE,
    technology_id INTEGER REFERENCES technologies(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, technology_id)
);

--  Add indexes for better performance
CREATE INDEX idx_jobs_company_id ON jobs(company_id);
CREATE INDEX idx_jobs_location_id ON jobs(location_id);
CREATE INDEX idx_jobs_created_at ON jobs(created_at);
CREATE INDEX idx_companies_normalized_name ON companies(normalized_name);
CREATE INDEX idx_locations_city ON locations(city);
CREATE INDEX idx_locations_state ON locations(state);
CREATE INDEX idx_locations_country ON locations(country);

-- Create a function to search jobs
CREATE OR REPLACE FUNCTION search_jobs(search_query TEXT, remote_only BOOLEAN DEFAULT NULL)
RETURNS SETOF jobs AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT j.*
    FROM jobs j
    LEFT JOIN job_technologies jt ON j.id = jt.job_id
    LEFT JOIN job_regions jr ON j.id = jr.job_id
    WHERE (
        position ILIKE '%' || search_query || '%' OR
        j.company_id IN (SELECT id FROM companies WHERE name ILIKE '%' || search_query || '%') OR
        description ILIKE '%' || search_query || '%' OR
        jt.technology_id IN (SELECT id FROM technologies WHERE name ILIKE '%' || search_query || '%')
    )
    AND (
        remote_only IS NULL OR
        (remote_only = TRUE AND EXISTS (SELECT 1 FROM job_regions WHERE job_id = j.id AND region_id IN (SELECT id FROM regions WHERE name ILIKE '%Remote%'))) OR
        (remote_only = FALSE AND NOT EXISTS (SELECT 1 FROM job_regions WHERE job_id = j.id AND region_id IN (SELECT id FROM regions WHERE name ILIKE '%Remote%'))))
    )
    ORDER BY j.timestamp::bigint DESC;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_regions ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access" ON jobs FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON job_technologies FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON job_regions FOR SELECT USING (true);

-- Create policies for service role write access
CREATE POLICY "Allow service role to insert/update" ON jobs FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Allow service role to insert/update" ON job_technologies FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Allow service role to insert/update" ON job_regions FOR INSERT WITH CHECK (auth.role() = 'service_role');
