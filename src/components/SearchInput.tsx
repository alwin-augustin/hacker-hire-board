"use client";

import { Search } from "lucide-react";
import { ChangeEvent, useEffect, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import { Input } from "./ui/input";

interface SearchInputProps {
    onQueryChange: (query: string) => void;
    placeholder?: string;
    initialValue?: string;
    debounceMs?: number;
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
