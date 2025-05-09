const React = require('react');
global.React = React;

// Import jest-dom matchers
require('@testing-library/jest-dom');

// Polyfill TextEncoder/TextDecoder for JSDOM
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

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
