# Supabase Integration for HN Hiring Board

This directory contains the Supabase configuration for the HN Hiring Board application. The application uses Supabase to store and search job postings from Hacker News "Who is hiring?" threads.

## Setup Instructions

### Prerequisites

1. [Create a Supabase account](https://app.supabase.io/) if you don't have one
2. Create a new Supabase project
3. Install the [Supabase CLI](https://supabase.com/docs/guides/cli)

### Configuration

1. Copy `.env.example` to `.env` in the project root and update with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

2. Link your local project to your Supabase project:

```bash
supabase link --project-ref your-project-ref
```

### Database Setup

The migration files in the `migrations` directory will create all necessary tables when applied:

```bash
supabase db push
```

This will create the following tables:

- `jobs` - Main table for job listings
- `job_technologies` - Junction table for job technologies
- `job_regions` - Junction table for job regions

### Edge Functions

The Supabase Edge Function in this project enables automatic fetching and importing of job postings from Hacker News:

- `import_jobs` - Fetches the latest "Who is hiring?" thread from HN, parses job posts, and imports them into the database

To deploy the edge function:

```bash
supabase functions deploy import_jobs
```

### Testing the Import Function

To test the import function and populate your database with jobs:

```bash
curl -X POST https://your-project-ref.supabase.co/functions/v1/import_jobs
```

## Database Schema

### jobs

- `id` - Unique identifier (from HN)
- `author` - Post author
- `parent_id` - Parent thread ID
- `timestamp` - Post timestamp (Unix time)
- `description` - Full job description
- `position` - Job position
- `location` - Job location
- `company` - Company name
- `normalized_company` - Normalized company name for searching
- `email` - Contact email
- `url` - Company website or application URL
- `offers_visa` - Whether visa sponsorship is offered

### job_technologies

- `job_id` - Reference to jobs table
- `technology` - Technology name

### job_regions

- `job_id` - Reference to jobs table
- `region` - Region name

## Search Function

The database includes a `search_jobs` function that performs full-text search across job listings. It allows filtering by search terms and remote status.

## Scheduling Job Imports

To automatically import new job posts, you can set up a scheduled function using the Supabase Dashboard or external services like GitHub Actions or Pipedream.

Recommended schedule: Once per week or after each monthly "Who is hiring?" thread is posted.
