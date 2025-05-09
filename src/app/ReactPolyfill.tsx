'use client';

import * as React from 'react';
import { useEffect } from 'react';

// Make React globally available in client-side
export default function ReactPolyfill() {
    useEffect(() => {
        if (typeof window !== 'undefined' && !window.React) {
            (window as any).React = React;
        }
    }, []);

    return null;
}
