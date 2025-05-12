"use client";

import { Check, ChevronsUpDown, X } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "./ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./ui/popover";

interface JobFiltersProps {
    technologies: string[];
    regions: string[];
    selectedTechnologies: string[];
    selectedRegions: string[];
    onTechnologyChange: (technologies: string[]) => void;
    onRegionChange: (regions: string[]) => void;
}

export function JobFilters({
    technologies,
    regions,
    selectedTechnologies,
    selectedRegions,
    onTechnologyChange,
    onRegionChange,
}: JobFiltersProps) {
    const [techOpen, setTechOpen] = React.useState(false);
    const [regionOpen, setRegionOpen] = React.useState(false);

    return (
        <div className="flex flex-wrap gap-2 mb-4">
            {/* Technologies Filter */}
            <Popover open={techOpen} onOpenChange={setTechOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={techOpen}
                        className="justify-between min-w-[200px]"
                    >
                        {selectedTechnologies.length === 0
                            ? "Select technologies"
                            : `${selectedTechnologies.length} selected`}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                    <Command>
                        <CommandInput placeholder="Search technologies..." />
                        <CommandEmpty>No technology found.</CommandEmpty>
                        <CommandGroup className="max-h-[300px] overflow-auto">
                            {technologies.map((tech) => (
                                <CommandItem
                                    key={tech}
                                    value={tech}
                                    onSelect={() => {
                                        const newSelection = selectedTechnologies.includes(tech)
                                            ? selectedTechnologies.filter((t) => t !== tech)
                                            : [...selectedTechnologies, tech];
                                        onTechnologyChange(newSelection);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedTechnologies.includes(tech)
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    {tech}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </Command>
                </PopoverContent>
            </Popover>

            {/* Regions Filter */}
            <Popover open={regionOpen} onOpenChange={setRegionOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={regionOpen}
                        className="justify-between min-w-[200px]"
                    >
                        {selectedRegions.length === 0
                            ? "Select regions"
                            : `${selectedRegions.length} selected`}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                    <Command>
                        <CommandInput placeholder="Search regions..." />
                        <CommandEmpty>No region found.</CommandEmpty>
                        <CommandGroup className="max-h-[300px] overflow-auto">
                            {regions.map((region) => (
                                <CommandItem
                                    key={region}
                                    value={region}
                                    onSelect={() => {
                                        const newSelection = selectedRegions.includes(region)
                                            ? selectedRegions.filter((r) => r !== region)
                                            : [...selectedRegions, region];
                                        onRegionChange(newSelection);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedRegions.includes(region)
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    {region}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </Command>
                </PopoverContent>
            </Popover>

            {/* Selected Filters */}
            <div className="flex flex-wrap gap-2 mt-2">
                {selectedTechnologies.map((tech) => (
                    <Badge
                        key={tech}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => {
                            onTechnologyChange(
                                selectedTechnologies.filter((t) => t !== tech)
                            );
                        }}
                    >
                        {tech}
                        <X className="ml-1 h-3 w-3" />
                    </Badge>
                ))}
                {selectedRegions.map((region) => (
                    <Badge
                        key={region}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => {
                            onRegionChange(
                                selectedRegions.filter((r) => r !== region)
                            );
                        }}
                    >
                        {region}
                        <X className="ml-1 h-3 w-3" />
                    </Badge>
                ))}
            </div>
        </div>
    );
}
