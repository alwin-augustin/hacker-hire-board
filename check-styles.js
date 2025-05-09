// Node.js script to check if styles are loading correctly
const http = require('http');

const options = {
    hostname: 'localhost',
    port: 3002,
    path: '/',
    method: 'GET'
};

console.log('Checking if the app is running with styles...');

const req = http.request(options, res => {
    console.log(`Status Code: ${res.statusCode}`);

    let data = '';

    res.on('data', chunk => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('\nChecking for Tailwind classes:');
        const tailwindClasses = ['text-foreground', 'bg-background', 'border-border', 'text-muted-foreground'];
        const foundTailwindClasses = tailwindClasses.filter(cls => data.includes(cls));

        if (foundTailwindClasses.length > 0) {
            console.log(`✅ Tailwind CSS classes are present: ${foundTailwindClasses.join(', ')}`);
        } else {
            console.log('❌ No Tailwind CSS classes found');
        }

        console.log('\nChecking for stylesheets:');
        if (data.includes('/_next/static/css/')) {
            console.log('✅ Next.js compiled CSS is being loaded');
        } else if (data.includes('globals.css') || data.includes('<style')) {
            console.log('✅ CSS stylesheets or inline styles are present');
        } else {
            console.log('❌ No CSS references found in the HTML');
        }

        console.log('\nChecking component styling:');
        if (data.includes('hover:bg-accent') || data.includes('focus:ring-2')) {
            console.log('✅ Component styling is present');
        } else {
            console.log('❌ Component styling may be missing');
        }

        if (res.statusCode === 200) {
            console.log('\n✅ App is running successfully');
        } else {
            console.log('\n❌ App returned non-200 status code');
        }
    });
});

req.on('error', error => {
    console.error(`❌ Error connecting to the app: ${error.message}`);
    console.log('Make sure the app is running with: npm run dev');
});

req.end();
