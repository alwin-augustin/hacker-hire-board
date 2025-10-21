/** @type {import('jest').Config} */
const config = {
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', {
            tsconfig: {
                jsx: 'react',
            },
        }],
    },
    transformIgnorePatterns: [
        'node_modules/(?!(pino|pino-pretty|zod|@upstash)/)',
    ],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
    },
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    collectCoverage: true,
    coverageReporters: ['text', 'lcov'],
    collectCoverageFrom: [
        'src/lib/**/*.ts',
        'src/app/api/**/*.ts',
        'src/components/**/*.tsx',
        'src/hooks/**/*.ts',
        '!**/node_modules/**',
        '!**/vendor/**'
    ],
    testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
    testMatch: ['**/__tests__/**/*.test.(ts|tsx)'],
};

module.exports = config;
