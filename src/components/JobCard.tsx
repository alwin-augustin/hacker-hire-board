"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Calendar, ExternalLink, Globe, Mail, MapPin, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { JobPost } from "../types/job";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

export interface JobCardProps {
    job: JobPost;
    expandedId: string | null;
    onExpand: (id: string | null) => void;
    isSaved?: boolean;
    onSave?: (id: string) => void;
    isModal?: boolean;
    onEmailClick?: () => void;
    onLinkClick?: () => void;
}

export function JobCard({
    job,
    expandedId,
    onExpand,
    isSaved = false,
    onSave,
    isModal = false,
    onEmailClick,
    onLinkClick
}: JobCardProps) {
    const isExpanded = expandedId === job.id || isModal;
    const cardRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    // Improved timestamp handling to fix the January 1, 1970 issue
    // HN API returns time as seconds since epoch
    const timestampAsNumber = job.timestamp ? parseInt(job.timestamp, 10) : 0;

    // HN timestamps are in seconds, JavaScript Date expects milliseconds
    const timestampInMs = timestampAsNumber ? timestampAsNumber * 1000 : 0;

    const displayDate = timestampInMs > 0
        ? new Date(timestampInMs).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
        : 'Unknown date';

    // Format job company name
    const companyName = job.company || 'Unknown Company';

    // Get company website domain for display
    const companyDomain = job.url ?
        (() => {
            try {
                const url = new URL(job.url);
                return url.hostname.replace('www.', '');
            } catch (e) {
                return null;
            }
        })()
        : null;

    // Toggle expanded state
    const expandCard = () => {
        if (isModal) return; // Don't expand if we're already in modal mode
        onExpand(job.id); // Use optional chaining
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (isModal) return;
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onExpand(job.id); // Use optional chaining
        }
    };

    // Scroll expanded card into view if needed
    useEffect(() => {
        if (isExpanded && cardRef.current) {
            const rect = cardRef.current.getBoundingClientRect();
            const isVisible =
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth);

            if (!isVisible) {
                cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }, [isExpanded]);

    // Limit technologies for preview
    const displayTechnologies = job.technologies.slice(0, 5);
    const remainingTechCount = job.technologies.length - 5;

    // Calculate job posting age
    const isRecent = displayDate !== 'Unknown date' && displayDate !== 'Invalid Date';

    // Remote status indicator
    const isRemote = job.regions.some(region => region.toLowerCase().includes('remote'));
    const isOnsite = job.location && job.location.toLowerCase() !== 'remote' && job.location !== 'Unspecified';
    const workType = isRemote ? 'Remote' : isOnsite ? 'On-site' : null;

    // Format job description: try to separate company info and job details
    const formatJobDescription = () => {
        const descriptionHTML = job.description;

        // Naive approach to detect paragraphs
        const paragraphs = descriptionHTML.split('<p>').map(p => p.replace('</p>', '').trim()).filter(Boolean);

        // Consider first paragraph as company info, rest as job details
        let companyInfo = '';
        let jobDetails = '';

        if (paragraphs.length > 0) {
            companyInfo = `<div>${paragraphs[0]}</div>`;
            if (paragraphs.length > 1) {
                jobDetails = `<div>${paragraphs.slice(1).join('<p>')}</div>`;
            }
        } else {
            // Fallback to original description
            jobDetails = descriptionHTML;
        }

        return { companyInfo, jobDetails };
    };

    const { companyInfo, jobDetails } = formatJobDescription();

    // Style for job roles in description
    const formatDescriptionWithBoldRoles = (html: string) => {
        // Add this function to make job roles bold in the description
        // This is a simplified approach - for production, a DOM parser would be more reliable
        const jobRoles = [
            'Software Engineer', 'Data Scientist', 'ML Engineer', 'Product Manager',
            'Developer Relations', 'Designer', 'Frontend Engineer', 'Backend Engineer',
            'Full Stack Developer', 'DevOps Engineer', 'Engineering Manager', 'UX Designer'
        ];

        let formattedHtml = html;
        jobRoles.forEach(role => {
            const regex = new RegExp(`\\b${role}\\b`, 'gi');
            formattedHtml = formattedHtml.replace(regex, `<strong>$&</strong>`);
        });

        return formattedHtml;
    };

    const nonExpandableStyles = isModal ? "" : "h-[220px]";

    return (
        <TooltipProvider>
            <Card
                data-testid="job-card"
                className={cn(
                    "relative overflow-hidden job-card group",
                    nonExpandableStyles,
                    isModal
                        ? "shadow-lg border-primary/20 cursor-default"
                        : "cursor-pointer hover:border-primary/40 hover:shadow-md transition-all duration-200 ease-in-out"
                )}
                data-modal={isModal}
                onClick={!isModal ? expandCard : undefined}
                tabIndex={!isModal ? 0 : -1}
                onKeyDown={!isModal ? handleKeyDown : undefined}
                ref={cardRef}
            >
                {/* New Job Indicator */}
                {isRecent && (
                    <div className="absolute top-0 right-0">
                        <div className="bg-primary text-primary-foreground text-xs font-semibold py-1 px-2 rounded-bl-md rounded-tr-md">
                            New
                        </div>
                    </div>
                )}

                <div className="p-5 h-full flex flex-col">
                    {/* Header section with company as title and position as subtitle */}
                    <div className="flex justify-between items-start mb-3 gap-2">
                        <div className="flex-1">
                            <h3
                                className="text-xl font-bold line-clamp-1 company-name text-foreground group-hover:text-primary transition-colors"
                                id={isModal ? "job-modal-title" : undefined}
                            >
                                {companyName}
                            </h3>
                            <p className="text-sm font-medium line-clamp-1 position-title mt-1 flex items-center">
                                {job.location && job.location !== "Unspecified" ? (
                                    <span className="inline-flex items-center text-primary/90">
                                        <MapPin className="h-3 w-3 mr-0.5" />
                                        {job.location}
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center text-primary/90">
                                        {isRemote ? (
                                            <>
                                                <MapPin className="h-3 w-3 mr-0.5" />
                                                Remote
                                            </>
                                        ) : (
                                            <>
                                                <MapPin className="h-3 w-3 mr-0.5" />
                                                Unspecified Location
                                            </>
                                        )}
                                    </span>
                                )}
                                <span className="mx-1 text-muted-foreground">•</span>
                                <span className="text-muted-foreground line-clamp-1">
                                    {job.position || "Position Not Specified"}
                                </span>
                                {workType && (
                                    <span className="ml-1 inline-flex items-center">
                                        <span className="mx-1 text-muted-foreground">•</span>
                                        <span className={cn(
                                            "text-xs font-medium",
                                            isRemote ? "text-blue-600 dark:text-blue-400" :
                                                "text-purple-600 dark:text-purple-400"
                                        )}>
                                            {isRemote ? "Remote" : "On-site"}
                                        </span>
                                    </span>
                                )}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground job-date whitespace-nowrap flex items-center">
                                <Calendar className="h-3 w-3 mr-1 inline" />
                                {displayDate}
                            </span>
                            {onSave && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onSave(job.id);
                                            }}
                                            className="text-muted-foreground hover:text-primary"
                                            aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
                                        >
                                            <Star
                                                className={cn(
                                                    "h-4 w-4",
                                                    isSaved ? "fill-yellow-400 text-yellow-400" : "fill-none"
                                                )}
                                            />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        {isSaved ? "Remove from saved jobs" : "Save job"}
                                    </TooltipContent>
                                </Tooltip>
                            )}
                        </div>
                    </div>

                    <div className="flex-grow flex flex-col justify-between">
                        <div>
                            {/* Technology tags as pills */}
                            {job.technologies.length > 0 && (
                                <div className="mb-3 flex flex-wrap gap-1.5">
                                    {displayTechnologies.map((tech) => (
                                        <Badge
                                            key={tech}
                                            variant="outline"
                                            className="text-xs font-medium bg-muted/80 text-foreground h-6 px-2.5 flex items-center rounded-full border-primary/20 hover:bg-primary/10 transition-colors"
                                        >
                                            {tech.split(/[-_\s.]+/).map(word =>
                                                word.charAt(0).toUpperCase() + word.slice(1)
                                            ).join(' ')}
                                        </Badge>
                                    ))}
                                    {remainingTechCount > 0 && (
                                        <Badge
                                            variant="outline"
                                            className="text-xs font-normal text-muted-foreground h-6 px-2 flex items-center rounded-full"
                                        >
                                            +{remainingTechCount} more
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Company domain */}
                            {companyDomain && (
                                <div className="text-xs text-muted-foreground mb-2 flex items-center">
                                    <Globe className="h-3 w-3 mr-1 inline" />
                                    {companyDomain}
                                </div>
                            )}
                        </div>

                        {/* Visa badge */}
                        <div className="mt-auto">
                            {job.offersVisa && (
                                <div className="mt-auto">
                                    <Badge
                                        variant="default"
                                        className="text-xs font-normal bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30 text-green-800 dark:text-green-300 border-none h-6 px-2 flex items-center"
                                    >
                                        Visa Sponsorship
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>

                    <AnimatePresence>
                        {(isExpanded && isModal) && (
                            <motion.div
                                ref={contentRef}
                                initial={!isModal ? { height: 0, opacity: 0 } : undefined}
                                animate={!isModal ? { height: 'auto', opacity: 1 } : undefined}
                                exit={!isModal ? { height: 0, opacity: 0 } : undefined}
                                transition={!isModal ? { duration: 0.3, ease: [0.33, 1, 0.68, 1] } : undefined}
                                className="mt-4 overflow-hidden modal-content"
                                role="region"
                                aria-label="Job details"
                            >
                                {/* About the company section */}
                                <div className="mb-4">
                                    <div
                                        className={cn(
                                            "prose prose-sm dark:prose-invert max-w-none",
                                            "prose-headings:font-medium prose-headings:text-foreground",
                                            "prose-p:text-muted-foreground prose-a:text-primary",
                                            "border border-border rounded-lg p-4 bg-card"
                                        )}
                                        dangerouslySetInnerHTML={{ __html: formatDescriptionWithBoldRoles(companyInfo) }}
                                    />
                                </div>

                                {/* Job description section */}
                                <div>
                                    <div
                                        className={cn(
                                            "prose prose-sm dark:prose-invert max-w-none",
                                            "prose-headings:font-medium prose-headings:text-foreground",
                                            "prose-p:text-muted-foreground prose-a:text-primary",
                                            "border border-border rounded-lg p-4 bg-card"
                                        )}
                                        dangerouslySetInnerHTML={{ __html: formatDescriptionWithBoldRoles(jobDetails) }}
                                    />
                                </div>

                                <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-3">
                                    <a
                                        href={`https://news.ycombinator.com/item?id=${job.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 text-sm rounded-md px-2.5 py-1.5 hover:bg-orange-200 dark:hover:bg-orange-900/30 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                        View on Hacker News
                                    </a>

                                    {job.url && job.url.startsWith('http') && (
                                        <a
                                            href={job.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 text-sm rounded-md px-2.5 py-1.5 hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <Globe className="mr-1.5 h-3.5 w-3.5" />
                                            Visit Website
                                        </a>
                                    )}

                                    {job.email && (
                                        <a
                                            href={`mailto:${job.email}`}
                                            className="inline-flex items-center bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 text-sm rounded-md px-2.5 py-1.5 hover:bg-green-200 dark:hover:bg-green-900/30 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <Mail className="mr-1.5 h-3.5 w-3.5" />
                                            Contact via Email
                                        </a>
                                    )}

                                    <a
                                        href="#"
                                        className="inline-flex items-center bg-muted text-muted-foreground text-sm rounded-md px-2.5 py-1.5 hover:bg-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ml-auto"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            // Copy job link to clipboard
                                            navigator.clipboard.writeText(`https://news.ycombinator.com/item?id=${job.id}`);
                                            alert('Link copied to clipboard!');
                                        }}
                                    >
                                        <Briefcase className="mr-1.5 h-3.5 w-3.5" />
                                        Copy Job Link
                                    </a>
                                </div>

                                {/* Links section */}
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {job.email && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                onEmailClick?.();
                                            }}
                                        >
                                            <Mail className="h-3.5 w-3.5" />
                                            Email
                                        </Button>
                                    )}
                                    {job.url && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                onLinkClick?.();
                                            }}
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            Website
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </Card>
        </TooltipProvider>
    );
}
