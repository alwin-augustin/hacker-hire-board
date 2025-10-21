import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from './logger';

let supabaseInstance: SupabaseClient | null = null;

/**
 * Get or create a singleton Supabase client
 * Ensures we only create one instance for connection pooling
 */
export function getSupabaseClient(): SupabaseClient {
    if (supabaseInstance) {
        return supabaseInstance;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        const error = 'Missing Supabase environment variables';
        logger.error({ type: 'config_error' }, error);
        throw new Error(error);
    }

    try {
        supabaseInstance = createClient(supabaseUrl, supabaseKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
            db: {
                schema: 'public',
            },
            global: {
                headers: {
                    'x-application-name': 'hn-hiring-board',
                },
            },
        });

        logger.info('Supabase client initialized');
        return supabaseInstance;
    } catch (error) {
        logger.error({ error }, 'Failed to initialize Supabase client');
        throw error;
    }
}

/**
 * Get Supabase client with service role key (for admin operations)
 */
export function getSupabaseAdminClient(): SupabaseClient {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
        const error = 'Missing Supabase admin environment variables';
        logger.error({ type: 'config_error' }, error);
        throw new Error(error);
    }

    return createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
    });
}

/**
 * Health check for Supabase connection
 */
export async function checkSupabaseHealth(): Promise<boolean> {
    try {
        const client = getSupabaseClient();
        const { error } = await client.from('jobs').select('count').limit(1);

        if (error) {
            logger.error({ error }, 'Supabase health check failed');
            return false;
        }

        return true;
    } catch (error) {
        logger.error({ error }, 'Supabase health check error');
        return false;
    }
}
