const React = require('react');
global.React = React;

// Import jest-dom matchers
require('@testing-library/jest-dom');

// Polyfill TextEncoder/TextDecoder for JSDOM
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock Request and Headers for Node.js environment
global.Request = class Request {
    constructor(url, init = {}) {
        this.url = url;
        this.method = init.method || 'GET';
        this.headers = new Map(Object.entries(init.headers || {}));
    }
};

global.Headers = class Headers extends Map {
    constructor(init) {
        super(init ? Object.entries(init) : []);
    }
    get(name) {
        return super.get(name.toLowerCase());
    }
    set(name, value) {
        return super.set(name.toLowerCase(), value);
    }
};

global.Response = class Response {
    constructor(body, init = {}) {
        this.body = body;
        this.status = init.status || 200;
        this.headers = new Map(Object.entries(init.headers || {}));
        this.ok = this.status >= 200 && this.status < 300;
    }
    async json() {
        return typeof this.body === 'string' ? JSON.parse(this.body) : this.body;
    }
};

// Mock next/navigation (used by client components)
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(() => ({
        push: jest.fn(),
        replace: jest.fn(),
        prefetch: jest.fn(),
    })),
    useSearchParams: jest.fn(() => ({
        get: jest.fn(),
        set: jest.fn()
    })),
    usePathname: jest.fn()
}));

// Mock NextResponse
jest.mock('next/server', () => ({
    NextResponse: {
        json: jest.fn((data, options) => ({
            // Directly assign data and options as expected by tests
            data: data,
            options: options,
            // Provide dummy methods/properties if needed elsewhere
            json: async () => data,
            headers: new Map(options?.headers),
            status: options?.status || 200,
        }))
    }
}));

// Mock SWR
jest.mock('swr', () => ({
    __esModule: true,
    default: jest.fn(() => ({
        data: [],
        error: null,
        isLoading: false,
    })),
}));

// Mock logger module
jest.mock('@/lib/logger', () => ({
    logger: {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
    },
    logApiRequest: jest.fn(),
    logApiResponse: jest.fn(),
    logApiError: jest.fn(),
    logDbOperation: jest.fn(),
    logCacheOperation: jest.fn(),
}));

// Mock rate-limit module
jest.mock('@/lib/rate-limit', () => ({
    getRateLimiter: jest.fn(() => null),
    checkRateLimit: jest.fn(() => Promise.resolve({
        success: true,
        limit: 0,
        remaining: 0,
        reset: 0,
    })),
    getClientIdentifier: jest.fn(() => 'test-client'),
}));

// Mock supabase module
jest.mock('@/lib/supabase', () => ({
    getSupabaseClient: jest.fn(() => ({
        from: jest.fn(() => ({
            select: jest.fn(() => ({
                order: jest.fn(() => Promise.resolve({ data: [], error: null })),
                in: jest.fn(() => Promise.resolve({ data: [], error: null })),
            })),
        })),
        rpc: jest.fn(() => ({
            select: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
    })),
    getSupabaseAdminClient: jest.fn(),
    checkSupabaseHealth: jest.fn(() => Promise.resolve(true)),
}));
