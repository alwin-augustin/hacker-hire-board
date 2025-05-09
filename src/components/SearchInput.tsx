"use client";

import React from "react";
import { Search } from "lucide-react";
import { ChangeEvent, useEffect, useState } from "react";
import { Input } from "./ui/input";

interface SearchInputProps {
    onQueryChange: (query: string) => void;
    placeholder?: string;
    initialValue?: string;
    debounceMs?: number;
}

/**
 * Custom hook for debouncing values
 */
function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
}

export function SearchInput({
    onQueryChange,
    placeholder = 'Search jobs...',
    initialValue = '',
    debounceMs = 200
}: SearchInputProps) {
    const [inputValue, setInputValue] = useState(initialValue);
    const debouncedValue = useDebounce<string>(inputValue, debounceMs);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
    };

    // Call onQueryChange whenever debounced value changes
    useEffect(() => {
        onQueryChange(debouncedValue);
    }, [debouncedValue, onQueryChange]);

    return (
        <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <Input
                type="search"
                placeholder={placeholder}
                value={inputValue}
                onChange={handleInputChange}
                className="pl-10 w-full"
                aria-label="Search jobs"
            />
        </div>
    );
}
