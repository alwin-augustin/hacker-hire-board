"use client";

import { motion } from "framer-motion";
import { Inbox, X } from "lucide-react";
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { JobPost } from "../types/job";
import { ErrorBoundary } from "./ErrorBoundary";
import { JobCard } from "./JobCard";
import { JobCardSkeleton } from "./JobCardSkeleton";
import { JobFilters } from "./JobFilters";
import { Button } from "./ui/button";

// Lazy load the expanded job card component to reduce initial bundle size
// Using type import to ensure proper typing
import type { JobCardProps } from './JobCard';
const ExpandedJobCard = lazy(() =>
    import('./JobCard').then(() => ({
        // The component wrapper will automatically add isModal=true to props
        default: (props: Omit<JobCardProps, 'isModal'>) => <JobCard {...props} isModal={true} />
    }))
);

interface JobGridProps {
    jobs: JobPost[];
    query?: string;
    savedJobs?: string[];
    onSaveJob?: (id: string) => void;
    isLoading?: boolean;
}

// Cache for processed job data
const jobCache = new Map<string, JobPost>();

export function JobGrid({ jobs, query = '', savedJobs = [], onSaveJob, isLoading = false }: JobGridProps) {
    // State to track which job card is expanded
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>([]);
    const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

    // Get unique technologies and regions from all jobs
    const allTechnologies = useMemo(() => {
        const techSet = new Set<string>();
        jobs.forEach(job => job.technologies.forEach(tech => techSet.add(tech)));
        return Array.from(techSet).sort();
    }, [jobs]);

    const allRegions = useMemo(() => {
        const regionSet = new Set<string>();
        jobs.forEach(job => job.regions.forEach(region => regionSet.add(region)));
        return Array.from(regionSet).sort();
    }, [jobs]);

    // Get the expanded job data if any
    const expandedJob = useMemo(() => {
        if (!expandedId) return null;
        return jobCache.get(expandedId) || jobs.find(job => job.id === expandedId) || null;
    }, [expandedId, jobs]);

    // Update cache with fresh job data
    useEffect(() => {
        jobs.forEach(job => {
            jobCache.set(job.id, job);
        });
    }, [jobs]);

    // Get cached or fresh jobs
    const cachedJobs = useMemo(() => {
        return jobs.map(job => jobCache.get(job.id) || job);
    }, [jobs]);

    // Handle expanding/collapsing job cards
    const handleExpand = useCallback((id: string | null) => {
        setExpandedId(id);

        // When opening a modal, prevent body scroll
        if (id !== null) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }, []);

    // Apply text search filter and technology/region filters
    const filteredJobs = useMemo(() => {
        let filtered = cachedJobs;

        // Apply text search
        if (query.trim() !== '') {
            const normalizedQuery = query.toLowerCase().trim();
            filtered = filtered.filter(job =>
                job.position.toLowerCase().includes(normalizedQuery) ||
                job.company.toLowerCase().includes(normalizedQuery) ||
                job.location.toLowerCase().includes(normalizedQuery) ||
                (job.technologies?.some(tech => tech.toLowerCase().includes(normalizedQuery)) ?? false) ||
                job.description.toLowerCase().includes(normalizedQuery) ||
                (job.regions?.some(region => region.toLowerCase().includes(normalizedQuery)) ?? false)
            );
        }

        // Apply technology filter
        if (selectedTechnologies.length > 0) {
            filtered = filtered.filter(job =>
                selectedTechnologies.every(tech => job.technologies.includes(tech))
            );
        }

        // Apply region filter
        if (selectedRegions.length > 0) {
            filtered = filtered.filter(job =>
                selectedRegions.some(region => job.regions.includes(region))
            );
        }

        return filtered;
    }, [cachedJobs, query, selectedTechnologies, selectedRegions]);

    // Close expanded card when filter changes
    useEffect(() => {
        setExpandedId(null);
        document.body.style.overflow = '';
    }, [query, selectedTechnologies, selectedRegions]);

    // Add keyboard handler for ESC key to close modal
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && expandedId !== null) {
                handleExpand(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [expandedId, handleExpand]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    if (isLoading) {
        return (
            <div>
                <JobFilters
                    technologies={[]}
                    regions={[]}
                    selectedTechnologies={[]}
                    selectedRegions={[]}
                    onTechnologyChange={() => { }}
                    onRegionChange={() => { }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <JobCardSkeleton key={index} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <div>
                <JobFilters
                    technologies={allTechnologies}
                    regions={allRegions}
                    selectedTechnologies={selectedTechnologies}
                    selectedRegions={selectedRegions}
                    onTechnologyChange={setSelectedTechnologies}
                    onRegionChange={setSelectedRegions}
                />

                {filteredJobs.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col items-center justify-center p-8 text-center"
                    >
                        <Inbox className="w-12 h-12 text-muted-foreground mb-4" aria-hidden="true" />
                        <h3 className="text-lg font-medium">No jobs found</h3>
                        <p className="text-muted-foreground mt-2">
                            {query || selectedTechnologies.length > 0 || selectedRegions.length > 0
                                ? "Try adjusting your filters."
                                : "No jobs available."}
                        </p>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Job Cards */}
                        {filteredJobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                expandedId={expandedId}
                                onExpand={handleExpand}
                                isSaved={savedJobs.includes(job.id)}
                                onSave={onSaveJob}
                            />
                        ))}
                    </div>
                )}

                {/* Job modal overlay */}
                {expandedJob && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm"
                            onClick={() => handleExpand(null)}
                            aria-hidden="true"
                        />

                        {/* 🆕  FLEX WRAPPER that centres first child */}
                        <motion.div
                            // wrapper never receives translate-y animation, so centring is stable
                            className="fixed inset-0 z-[9999] flex items-center justify-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            {/* Modal panel */}
                            <motion.div
                                initial={{ scale: 0.9 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0.9 }}
                                transition={{
                                    duration: 0.3,
                                    type: 'spring',
                                    damping: 25,
                                    stiffness: 300,
                                }}
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="job-modal-title"
                                className="w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                            >
                                <div className="relative bg-card rounded-lg shadow-2xl border border-border w-full overflow-hidden">
                                    <div className="flex justify-end items-center p-2">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="z-10 hover:bg-muted/80 focus:ring-2 focus:ring-primary"
                                            onClick={() => handleExpand(null)}
                                            aria-label="Close modal"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <Suspense
                                        fallback={
                                            <div className="h-96 flex items-center justify-center">
                                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                                            </div>
                                        }
                                    >
                                        <ExpandedJobCard
                                            job={expandedJob}
                                            expandedId={expandedId}
                                            onExpand={handleExpand}
                                            isSaved={savedJobs.includes(expandedJob.id)}
                                            onSave={onSaveJob}
                                            onEmailClick={() => expandedJob.email && window.open(`mailto:${expandedJob.email}`, '_blank')}
                                            onLinkClick={() => expandedJob.url && window.open(expandedJob.url, '_blank', 'noopener,noreferrer')}
                                        />
                                    </Suspense>
                                </div>
                            </motion.div>
                        </motion.div>
                    </>
                )}
            </div>
        </ErrorBoundary>
    );
}
