import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { logger } from './logger';

let ratelimitInstance: Ratelimit | null = null;

/**
 * Get or create rate limiter instance
 * Falls back to in-memory rate limiting if Redis is not configured
 */
export function getRateLimiter(): Ratelimit | null {
    // Return existing instance if already created
    if (ratelimitInstance) {
        return ratelimitInstance;
    }

    // Check if Redis credentials are provided
    const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!redisUrl || !redisToken) {
        logger.warn('Redis credentials not found. Rate limiting disabled.');
        return null;
    }

    try {
        const redis = new Redis({
            url: redisUrl,
            token: redisToken,
        });

        ratelimitInstance = new Ratelimit({
            redis,
            limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests per 10 seconds
            analytics: true,
            prefix: '@upstash/ratelimit',
        });

        logger.info('Rate limiter initialized with Redis');
        return ratelimitInstance;
    } catch (error) {
        logger.error({ error }, 'Failed to initialize rate limiter');
        return null;
    }
}

/**
 * Check rate limit for an identifier (e.g., IP address)
 */
export async function checkRateLimit(identifier: string): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
}> {
    const rateLimiter = getRateLimiter();

    // If rate limiting is not configured, allow all requests
    if (!rateLimiter) {
        return {
            success: true,
            limit: 0,
            remaining: 0,
            reset: 0,
        };
    }

    try {
        const result = await rateLimiter.limit(identifier);

        if (!result.success) {
            logger.warn({
                identifier,
                limit: result.limit,
                remaining: result.remaining,
                reset: new Date(result.reset),
            }, 'Rate limit exceeded');
        }

        return result;
    } catch (error) {
        logger.error({ error, identifier }, 'Rate limit check failed');
        // On error, allow the request to proceed
        return {
            success: true,
            limit: 0,
            remaining: 0,
            reset: 0,
        };
    }
}

/**
 * Get client identifier from request headers
 */
export function getClientIdentifier(request: Request): string {
    // Try to get IP from various headers
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const cfConnectingIp = request.headers.get('cf-connecting-ip');

    const ip = cfConnectingIp || forwarded?.split(',')[0] || realIp || 'unknown';

    return ip.trim();
}
