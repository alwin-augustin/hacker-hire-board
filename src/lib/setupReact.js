// Ensure React is available globally for JSX transformations
import * as React from 'react';

if (typeof window !== 'undefined') {
    window.React = React;
}

// Add support for server-side context
if (typeof global !== 'undefined' && !global.React) {
    global.React = React;
}

export default React;
