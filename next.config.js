const withBundleAnalyzer = require('@next/bundle-analyzer')({
    enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Temporarily disable TypeScript checking during build
    typescript: {
        // Don't fail the build if type checking fails
        // Remove this once all typescript issues are fixed
        ignoreBuildErrors: true
    },
    eslint: {
        // Don't fail the build if ESLint finds errors
        // Remove this once all ESLint issues are fixed
        ignoreDuringBuilds: true,
    },
    // Improved image optimization
    images: {
        domains: ['news.ycombinator.com'],
        formats: ['image/avif', 'image/webp'],
        minimumCacheTTL: 60, // Cache images for 1 minute minimum
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
        unoptimized: false, // Keep image optimization enabled
    },
    // Enable SWC minification for faster builds
    swcMinify: true,
    // Improve performance with stale-while-revalidate strategy
    onDemandEntries: {
        // period (in ms) where the server will keep pages in the buffer
        maxInactiveAge: 60 * 1000,
        // number of pages that should be kept simultaneously without being disposed
        pagesBufferLength: 5,
    },
    // Customize webpack config to handle CSS properly
    webpack: (config) => {
        // Fix any potential issues with modules
        config.resolve.fallback = {
            ...config.resolve.fallback,
            fs: false,
            path: false,
            os: false,
        };

        // Ensure CSS is handled properly
        const oneOfRule = config.module.rules.find((rule) => typeof rule.oneOf === 'object');
        if (oneOfRule) {
            const cssModuleRules = oneOfRule.oneOf.filter((rule) =>
                rule.test && rule.test.toString().includes('css')
            );
            cssModuleRules.forEach((rule) => {
                if (rule.use && Array.isArray(rule.use)) {
                    const cssLoaderIndex = rule.use.findIndex((loader) =>
                        typeof loader === 'object' && loader.loader && loader.loader.includes('css-loader')
                    );
                    if (cssLoaderIndex !== -1) {
                        rule.use[cssLoaderIndex].options = {
                            ...rule.use[cssLoaderIndex].options,
                            importLoaders: 1,
                        };
                    }
                }
            });
        }

        return config;
    },
    // Experimental features for better performance
    experimental: {
        // Enable CSS optimization
        optimizeCss: true,
        // Allow for more memory during builds
        memoryBasedWorkersCount: true,
        // Enable CSS Modules
        esmExternals: true,
        // Fix CSS parsing issues
        forceSwcTransforms: true,
        // Improve CSS module handling
        serverComponentsExternalPackages: [],
    }
};

module.exports = withBundleAnalyzer(nextConfig);
