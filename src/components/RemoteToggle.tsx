"use client";

import React from "react";
import { useEffect, useState } from "react";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";

interface RemoteToggleProps {
    onToggle: (isRemoteOnly: boolean) => void;
    initialValue?: boolean;
}

export function RemoteToggle({ onToggle, initialValue = false }: RemoteToggleProps) {
    const [isChecked, setIsChecked] = useState(initialValue);

    const handleToggle = (checked: boolean) => {
        setIsChecked(checked);
    };

    // Call onToggle when isChecked changes
    useEffect(() => {
        onToggle(isChecked);
    }, [isChecked, onToggle]);

    return (
        <div className="flex items-center space-x-2">
            <Switch
                id="remote-toggle"
                checked={isChecked}
                onCheckedChange={handleToggle}
                aria-labelledby="remote-toggle-label"
            />
            <Label
                htmlFor="remote-toggle"
                id="remote-toggle-label"
                className="text-sm font-medium cursor-pointer"
            >
                Remote only
            </Label>
        </div>
    );
}
