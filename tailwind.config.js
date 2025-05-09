/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx}',
        './src/components/**/*.{js,ts,jsx,tsx}',
        './src/app/**/*.{js,ts,jsx,tsx}',
    ],
    // Safelist ensures these classes are always included in the CSS output
    safelist: [
        'bg-background',
        'text-foreground',
        'border-border',
        'bg-background/95',
        'bg-background/60',
        'border-border/40',
        'text-muted-foreground',
    ],
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            spacing: {
                '2': '0.5rem',
                '4': '1rem',
                '8': '2rem',
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: 0 },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: 0 },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
            typography: {
                DEFAULT: {
                    css: {
                        maxWidth: '100%',
                        color: 'var(--tw-prose-body)',
                        a: {
                            color: 'hsl(var(--primary))',
                            '&:hover': {
                                color: 'hsl(var(--primary))',
                            },
                        },
                    },
                },
            },
        },
    },
    plugins: [
        require("tailwindcss-animate"),
        require('@tailwindcss/typography'),
        // Custom plugin to add global CSS variables for base styles
        function ({ addBase }) {
            addBase({
                ':root': {
                    '--background': '0 0% 100%',
                    '--foreground': '222.2 84% 4.9%',
                    '--card': '0 0% 100%',
                    '--card-foreground': '222.2 84% 4.9%',
                    '--popover': '0 0% 100%',
                    '--popover-foreground': '222.2 84% 4.9%',
                    '--primary': '346.8 77.2% 49.8%',
                    '--primary-foreground': '355.7 100% 97.3%',
                    '--secondary': '210 40% 96.1%',
                    '--secondary-foreground': '222.2 47.4% 11.2%',
                    '--muted': '210 40% 96.1%',
                    '--muted-foreground': '215.4 16.3% 46.9%',
                    '--accent': '210 40% 96.1%',
                    '--accent-foreground': '222.2 47.4% 11.2%',
                    '--destructive': '0 84.2% 60.2%',
                    '--destructive-foreground': '210 40% 98%',
                    '--border': '214.3 31.8% 91.4%',
                    '--input': '214.3 31.8% 91.4%',
                    '--ring': '346.8 77.2% 49.8%',
                    '--radius': '0.5rem',
                },
                '.dark': {
                    '--background': '222.2 84% 4.9%',
                    '--foreground': '210 40% 98%',
                    '--card': '222.2 84% 4.9%',
                    '--card-foreground': '210 40% 98%',
                    '--popover': '222.2 84% 4.9%',
                    '--popover-foreground': '210 40% 98%',
                    '--primary': '346.8 77.2% 49.8%',
                    '--primary-foreground': '355.7 100% 97.3%',
                    '--secondary': '217.2 32.6% 17.5%',
                    '--secondary-foreground': '210 40% 98%',
                    '--muted': '217.2 32.6% 17.5%',
                    '--muted-foreground': '215 20.2% 65.1%',
                    '--accent': '217.2 32.6% 17.5%',
                    '--accent-foreground': '210 40% 98%',
                    '--destructive': '0 62.8% 30.6%',
                    '--destructive-foreground': '210 40% 98%',
                    '--border': '217.2 32.6% 17.5%',
                    '--input': '217.2 32.6% 17.5%',
                    '--ring': '212.7 26.8% 83.9%',
                }
            });
        }
    ],
}
