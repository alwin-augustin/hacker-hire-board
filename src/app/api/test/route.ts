import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Create a Supabase client
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export const dynamic = 'force-dynamic'; // Disable static optimization
export const runtime = 'edge'; // Use edge runtime

export async function GET() {
    try {
        // Get all jobs with company data
        const { data: jobs, error } = await supabase
            .from("jobs")
            .select(`
                *,
                company:companies(name)
            `)
            .limit(5)  // Just get 5 records for testing
            .order("timestamp", { ascending: false });

        if (error) {
            console.error("Error fetching jobs from Supabase:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ jobs }, {
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-store'
            }
        });
    } catch (error: any) {  // Type the error as any since it could be various types
        console.error("Error in test endpoint:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
