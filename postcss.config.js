// PostCSS configuration for Next.js and TailwindCSS
module.exports = {
    plugins: {
        'postcss-import': {},
        'tailwindcss/nesting': {},
        'tailwindcss': {},
        'autoprefixer': {},
        'postcss-preset-env': {
            features: {
                'nesting-rules': false
            }
        }
    },
}
