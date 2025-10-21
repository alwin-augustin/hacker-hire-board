"use client";

import { Check, Filter, Loader2, MapPin, Tag } from "lucide-react";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useJobs } from "../hooks/useJobs";
import { cn } from "../lib/utils";
import { JobPost } from "../types/job";
import { JobGrid } from "./JobGrid";
import { RemoteToggle } from "./RemoteToggle";
import { SearchInput } from "./SearchInput";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Separator } from "./ui/separator";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

// Filter types
type RegionFilter = 'all' | 'worldwide' | 'us' | 'eu' | 'uk' | 'emea' | 'apac';
type ViewMode = 'all' | 'saved';

interface JobsShellProps {
    initialJobs?: JobPost[];
}

export default function JobsShell({ initialJobs = [] }: JobsShellProps) {
    // State for search and filter
    const [query, setQuery] = useState('');
    const [remoteOnly, setRemoteOnly] = useState(false);
    const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
    const [visaSponsorship, setVisaSponsorship] = useState(false);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [techFiltersOpen, setTechFiltersOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('all');
    const [savedJobs, setSavedJobs] = useState<string[]>([]);
    const [selectedTech, setSelectedTech] = useState<string[]>([]);

    // Reintroduce useJobs hook for client-side fetching/updates
    const { jobs: fetchedJobs, isLoading: hookIsLoading, error: hookError } = useJobs();

    // Prioritize fetched jobs if available, otherwise use initial jobs
    const jobs = fetchedJobs.length > 0 ? fetchedJobs : initialJobs;
    // Determine loading state: true if hook is loading AND we don't have initial jobs yet
    const isLoading = hookIsLoading && jobs.length === 0;
    // Use error from hook
    const error = hookError;

    // Load saved jobs from local storage on component mount
    useEffect(() => {
        const saved = localStorage.getItem('savedJobs');
        if (saved) {
            try {
                setSavedJobs(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse saved jobs:', e);
                localStorage.removeItem('savedJobs');
            }
        }
    }, []);

    // Extract all unique technologies from the initial jobs (optimized with useMemo)
    const allTechnologies = useMemo(() => {
        const techSet = new Set<string>();
        jobs.forEach(job => {
            job.technologies.forEach(tech => techSet.add(tech));
        });
        return Array.from(techSet).sort();
    }, [jobs]);

    // Handle search input changes
    const handleQueryChange = (newQuery: string) => {
        setQuery(newQuery);
    };

    // Handle remote toggle changes
    const handleRemoteToggle = (isRemote: boolean) => {
        setRemoteOnly(isRemote);
        // If remote is turned off, reset region filter
        if (!isRemote) {
            setRegionFilter('all');
        }
    };

    // Handle region filter changes
    const handleRegionChange = (region: RegionFilter) => {
        setRegionFilter(region);
        // Enable remote filter if a region is selected
        if (region !== 'all') {
            setRemoteOnly(true);
        }
        setFiltersOpen(false); // Close filters after selection
    };

    // Handle visa sponsorship filter
    const handleVisaSponsorshipChange = (checked: boolean) => {
        setVisaSponsorship(checked);
    };

    // Toggle a technology filter
    const handleTechToggle = (tech: string) => {
        setSelectedTech(prev => {
            if (prev.includes(tech)) {
                return prev.filter(t => t !== tech);
            } else {
                return [...prev, tech];
            }
        });
    };

    // Clear all technology filters
    const clearTechFilters = () => {
        setSelectedTech([]);
        setTechFiltersOpen(false);
    };

    // Handle saving/unsaving a job
    const handleSaveJob = (jobId: string) => {
        setSavedJobs(prev => {
            let newSaved;
            if (prev.includes(jobId)) {
                newSaved = prev.filter(id => id !== jobId);
            } else {
                newSaved = [...prev, jobId];
            }
            // Save to localStorage
            localStorage.setItem('savedJobs', JSON.stringify(newSaved));
            return newSaved;
        });
    };

    // Check if a job matches all applied filters
    const filterJob = useCallback((job: JobPost) => {
        // Remote filter
        if (remoteOnly && !job.regions.some(region => region.toLowerCase().includes('remote'))) {
            return false;
        }

        // Region filter
        if (regionFilter !== 'all') {
            switch (regionFilter) {
                case 'worldwide':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('worldwide') ||
                        region.toLowerCase().includes('global')))
                        return false;
                    break;
                case 'us':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('us remote') ||
                        region.toLowerCase().includes('usa remote') ||
                        region.toLowerCase().includes('united states')))
                        return false;
                    break;
                case 'eu':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('eu remote') ||
                        region.toLowerCase().includes('europe')))
                        return false;
                    break;
                case 'uk':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('uk remote') ||
                        region.toLowerCase().includes('united kingdom')))
                        return false;
                    break;
                case 'emea':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('emea')))
                        return false;
                    break;
                case 'apac':
                    if (!job.regions.some(region =>
                        region.toLowerCase().includes('apac') ||
                        region.toLowerCase().includes('asia')))
                        return false;
                    break;
            }
        }

        // Visa sponsorship filter
        if (visaSponsorship && !job.offersVisa) {
            return false;
        }

        // Technology filter
        if (selectedTech.length > 0 && !selectedTech.some(tech => job.technologies.includes(tech))) {
            return false;
        }

        return true;
    }, [remoteOnly, regionFilter, visaSponsorship, selectedTech]);

    // Filter jobs based on all criteria
    const filteredJobs = jobs.filter(filterJob);

    // Filter by saved status if in saved view mode
    const displayedJobs = viewMode === 'saved'
        ? filteredJobs.filter(job => savedJobs.includes(job.id))
        : filteredJobs;

    // Display name for region filter
    const getRegionDisplayName = () => {
        switch (regionFilter) {
            case 'all': return 'All Regions';
            case 'worldwide': return 'Worldwide';
            case 'us': return 'US Only';
            case 'eu': return 'EU Only';
            case 'uk': return 'UK Only';
            case 'emea': return 'EMEA';
            case 'apac': return 'APAC';
        }
    };

    // Count active filters
    const activeFiltersCount = [
        remoteOnly,
        regionFilter !== 'all',
        visaSponsorship,
        ...selectedTech
    ].filter(Boolean).length;

    // Handle initial loading state
    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12" role="status">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">Loading jobs...</span>
            </div>
        );
    }

    // Handle fetch errors
    if (error) {
        return (
            <div className="flex justify-center items-center py-12" role="alert">
                <div className="text-center">
                    <p className="text-destructive font-medium">Error loading jobs</p>
                    <p className="text-muted-foreground mt-1">
                        {error instanceof Error ? error.message : String(error)}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Tabs
                defaultValue="all"
                value={viewMode}
                onValueChange={(value: string) => setViewMode(value as ViewMode)}
                className="w-full"
            >
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <TabsList className="bg-muted">
                        <TabsTrigger value="all" className="data-[state=active]:bg-background">All Jobs</TabsTrigger>
                        <TabsTrigger value="saved" className="data-[state=active]:bg-background">
                            Saved Jobs
                            {savedJobs.length > 0 && (
                                <Badge variant="secondary" className="ml-2">
                                    {savedJobs.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex-1 w-full">
                        <SearchInput
                            onQueryChange={handleQueryChange}
                            placeholder="Search jobs (e.g. React, Python, Remote)..."
                        />
                    </div>
                    <div className="flex justify-end items-center gap-2">
                        <RemoteToggle onToggle={handleRemoteToggle} />

                        <Popover open={techFiltersOpen} onOpenChange={setTechFiltersOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="relative flex items-center gap-1"
                                >
                                    <Tag className="h-4 w-4" />
                                    <span className="hidden sm:inline">Technologies</span>
                                    {selectedTech.length > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                                            {selectedTech.length}
                                        </span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-4 max-h-[400px] overflow-y-auto" align="end">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-medium">Technologies</h3>
                                        {selectedTech.length > 0 && (
                                            <Button variant="ghost" size="sm" onClick={clearTechFilters}>
                                                Clear all
                                            </Button>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {allTechnologies.map((tech) => (
                                            <div key={tech} className="flex items-center">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className={cn(
                                                        "w-full justify-start",
                                                        selectedTech.includes(tech) && "bg-accent text-accent-foreground"
                                                    )}
                                                    onClick={() => handleTechToggle(tech)}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            selectedTech.includes(tech) ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    {tech}
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>

                        <Popover open={filtersOpen} onOpenChange={setFiltersOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="relative flex items-center gap-1"
                                >
                                    <Filter className="h-4 w-4" />
                                    <span className="hidden sm:inline">Filters</span>
                                    {activeFiltersCount > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                                            {activeFiltersCount}
                                        </span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-4" align="end">
                                <div className="space-y-4">
                                    <h3 className="font-medium">Region</h3>
                                    <div className="space-y-2">
                                        {[
                                            { id: 'all', label: 'All Regions' },
                                            { id: 'worldwide', label: 'Worldwide' },
                                            { id: 'us', label: 'US Only' },
                                            { id: 'eu', label: 'EU Only' },
                                            { id: 'uk', label: 'UK Only' },
                                            { id: 'emea', label: 'EMEA' },
                                            { id: 'apac', label: 'APAC' },
                                        ].map((region) => (
                                            <Button
                                                key={region.id}
                                                variant="ghost"
                                                size="sm"
                                                className={cn(
                                                    "w-full justify-start",
                                                    regionFilter === region.id && "bg-accent text-accent-foreground"
                                                )}
                                                onClick={() => handleRegionChange(region.id as RegionFilter)}
                                                disabled={!remoteOnly && region.id !== 'all'}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        regionFilter === region.id ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                {region.label}
                                            </Button>
                                        ))}
                                    </div>

                                    <Separator />

                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="visa-sponsorship"
                                            checked={visaSponsorship}
                                            onCheckedChange={handleVisaSponsorshipChange}
                                        />
                                        <Label htmlFor="visa-sponsorship">Visa Sponsorship</Label>
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>

                {/* Active filters display */}
                {activeFiltersCount > 0 && (
                    <div className="flex flex-wrap gap-2 text-sm mt-4">
                        <span className="text-muted-foreground">Filters:</span>
                        {remoteOnly && (
                            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                Remote
                            </span>
                        )}
                        {regionFilter !== 'all' && (
                            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {getRegionDisplayName()}
                            </span>
                        )}
                        {visaSponsorship && (
                            <span className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full">
                                Visa Sponsorship
                            </span>
                        )}
                        {selectedTech.map(tech => (
                            <span
                                key={tech}
                                className="bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full flex items-center cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors"
                                onClick={() => handleTechToggle(tech)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleTechToggle(tech);
                                    }
                                }}
                                role="button"
                                tabIndex={0}
                                aria-label={`Remove ${tech} filter`}
                            >
                                <Tag className="h-3 w-3 mr-1" />
                                {tech}
                            </span>
                        ))}
                    </div>
                )}

                <TabsContent value="all" className="mt-6">
                    <JobGrid
                        jobs={filteredJobs}
                        query={query}
                        savedJobs={savedJobs}
                        onSaveJob={handleSaveJob}
                    />
                </TabsContent>

                <TabsContent value="saved" className="mt-6">
                    {displayedJobs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-center">
                            <div className="bg-muted/40 rounded-full p-3 mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium">No saved jobs</h3>
                            <p className="text-muted-foreground mt-2">
                                Save jobs by clicking the star icon on job cards.
                            </p>
                        </div>
                    ) : (
                        <JobGrid
                            jobs={displayedJobs}
                            query={query}
                            savedJobs={savedJobs}
                            onSaveJob={handleSaveJob}
                        />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
