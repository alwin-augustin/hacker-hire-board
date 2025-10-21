import pino from 'pino';

/**
 * Centralized logging utility using Pino
 * Provides structured logging with different log levels
 */
export const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    ...(process.env.NODE_ENV === 'development' && {
        transport: {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
            },
        },
    }),
    formatters: {
        level: (label) => {
            return { level: label };
        },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
});

/**
 * Create a child logger with additional context
 */
export const createLogger = (context: Record<string, unknown>) => {
    return logger.child(context);
};

/**
 * Log API request
 */
export const logApiRequest = (method: string, path: string, metadata?: Record<string, unknown>) => {
    logger.info({
        type: 'api_request',
        method,
        path,
        ...metadata,
    }, 'API Request');
};

/**
 * Log API response
 */
export const logApiResponse = (method: string, path: string, status: number, duration: number) => {
    logger.info({
        type: 'api_response',
        method,
        path,
        status,
        duration_ms: duration,
    }, 'API Response');
};

/**
 * Log API error
 */
export const logApiError = (method: string, path: string, error: Error | unknown, metadata?: Record<string, unknown>) => {
    logger.error({
        type: 'api_error',
        method,
        path,
        error: error instanceof Error ? {
            message: error.message,
            stack: error.stack,
            name: error.name,
        } : error,
        ...metadata,
    }, 'API Error');
};

/**
 * Log database operation
 */
export const logDbOperation = (operation: string, table: string, metadata?: Record<string, unknown>) => {
    logger.debug({
        type: 'db_operation',
        operation,
        table,
        ...metadata,
    }, 'Database Operation');
};

/**
 * Log cache operation
 */
export const logCacheOperation = (operation: 'hit' | 'miss' | 'set' | 'clear', key: string, metadata?: Record<string, unknown>) => {
    logger.debug({
        type: 'cache_operation',
        operation,
        key,
        ...metadata,
    }, 'Cache Operation');
};
