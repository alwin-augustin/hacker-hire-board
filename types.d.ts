declare module '../tailwind.config.js' {
    const config: {
        darkMode: string[];
        content: string[];
        theme: {
            container: {
                center: boolean;
                padding: string;
                screens: {
                    [key: string]: string;
                };
            };
            extend: {
                spacing: {
                    [key: string]: string;
                };
                colors: {
                    [key: string]: any;
                };
                borderRadius: {
                    [key: string]: string;
                };
                keyframes: {
                    [key: string]: {
                        [key: string]: any;
                    };
                };
                animation: {
                    [key: string]: string;
                };
            };
        };
        plugins: any[];
    };

    export default config;
}
