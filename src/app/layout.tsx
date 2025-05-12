/// <reference types="react" />

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Github } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { QueryClient, QueryClientProvider } from 'react-query';

// Import styles
import "@/styles/globals.css";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 3600000, // 1 hour
            cacheTime: 3600000, // 1 hour
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            refetchOnReconnect: false,
        },
    },
});

export const metadata: Metadata = {
    title: "Hacker News Hiring Board",
    description: "Find the latest jobs from the monthly \"Who is hiring?\" threads on Hacker News",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body>
                <QueryClientProvider client={queryClient}>
                    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                        <div className="flex min-h-screen flex-col">
                            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                                <div className="container flex h-14 max-w-screen-2xl items-center">
                                    <div className="mr-4 flex">
                                        <Link href="/" className="flex items-center">
                                            <Image src="/logo.svg" alt="HackerHireboard logo" width={32} height={32} priority />
                                            <span className="ml-2 text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                                Hacker<span className="font-normal">Hireboard</span>
                                            </span>
                                        </Link>
                                    </div>

                                    <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                                        <div className="w-full flex-1 md:w-auto md:flex-none">
                                            {/* Search or other elements can go here */}
                                        </div>
                                        <ThemeToggle />
                                    </div>
                                </div>
                            </header>
                            <main className="flex-1">
                                {children}
                            </main>
                            <footer className="border-t py-6 md:py-0">
                                <div className="container flex flex-col items-center justify-between gap-4 md:h-14 md:flex-row">
                                    <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                                        Built with Next.js and Tailwind CSS.
                                    </p>
                                    <div className="flex items-center gap-1">
                                        <a
                                            href="https://github.com/alwinaugustin/hn-hiring-board"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-1 text-sm font-medium"
                                        >
                                            <Github className="h-4 w-4" />
                                            <span>GitHub</span>
                                        </a>
                                    </div>
                                </div>
                            </footer>
                        </div>
                    </ThemeProvider>
                </QueryClientProvider>
            </body>
        </html>
    );
}
