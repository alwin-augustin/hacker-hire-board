# HN Hiring Board

A modern web application to browse and search Hacker News monthly hiring threads.

## Features

- 🔍 Search job postings by keywords
- 🌍 Filter remote-only jobs
- 🔄 Automatically fetches the latest HN hiring thread
- 🎨 Dark/light mode toggle with system preference detection
- 📱 Fully responsive design
- ♿ Accessibility focused
- ⚡ Built with Next.js and TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Testing

This project includes comprehensive testing:

### Unit and Integration Tests

Run the Jest test suite:

```bash
npm test
```

### End-to-End Tests

Run Playwright tests in headless mode:

```bash
npm run test:e2e
```

Or with UI:

```bash
npm run test:e2e:ui
```

### Accessibility Testing

The project leverages both:
- jest-axe for component-level accessibility tests
- Playwright with axe-core for full page accessibility testing

## Project Structure

```
hn-hiring-board/
├── app/                  # Next.js app directory
│   ├── components/       # React UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions and data fetching
│   ├── layout.tsx        # Root layout component
│   └── page.tsx          # Home page component
├── __tests__/            # Jest tests
├── e2e/                  # Playwright end-to-end tests
├── public/               # Static assets
├── styles/               # Global styles
└── types/                # TypeScript type definitions
```

## Data Flow

1. The app fetches the latest "Who is hiring?" thread from Hacker News
2. Jobs are parsed from comment threads
3. Results are cached for better performance
4. Users can search and filter the job listings in real-time

## License

MIT
