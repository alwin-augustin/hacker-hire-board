-- Create jobs table with all necessary fields
CREATE TABLE public.jobs (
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
    offers_visa BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create technologies junction table
CREATE TABLE public.job_technologies (
    job_id TEXT REFERENCES public.jobs(id) ON DELETE CASCADE,
    technology TEXT,
    PRIMARY KEY (job_id, technology)
);

-- Create regions junction table
CREATE TABLE public.job_regions (
    job_id TEXT REFERENCES public.jobs(id) ON DELETE CASCADE,
    region TEXT,
    PRIMARY KEY (job_id, region)
);

-- Create indices for better performance
CREATE INDEX idx_jobs_company ON public.jobs(normalized_company);
CREATE INDEX idx_jobs_position ON public.jobs(position);
CREATE INDEX idx_jobs_location ON public.jobs(location);
CREATE INDEX idx_job_technologies_tech ON public.job_technologies(technology);
CREATE INDEX idx_job_regions_region ON public.job_regions(region);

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
        company ILIKE '%' || search_query || '%' OR
        description ILIKE '%' || search_query || '%' OR
        jt.technology ILIKE '%' || search_query || '%'
    )
    AND (
        remote_only IS NULL OR
        (remote_only = TRUE AND EXISTS (SELECT 1 FROM job_regions WHERE job_id = j.id AND region ILIKE '%Remote%')) OR
        (remote_only = FALSE AND NOT EXISTS (SELECT 1 FROM job_regions WHERE job_id = j.id AND region ILIKE '%Remote%'))
    )
    ORDER BY timestamp::bigint DESC;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_regions ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access" ON public.jobs FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.job_technologies FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.job_regions FOR SELECT USING (true);

-- Create policies for service role write access
CREATE POLICY "Allow service role to insert/update" ON public.jobs FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Allow service role to insert/update" ON public.job_technologies FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Allow service role to insert/update" ON public.job_regions FOR INSERT WITH CHECK (auth.role() = 'service_role');
