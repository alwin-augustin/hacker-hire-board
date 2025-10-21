# HN Hiring Board

A modern web application to browse and search Hacker News monthly hiring threads.

## Features

- 🔍 **Advanced Search** - Full-text search with intelligent scoring algorithm
- 🌍 **Remote Filtering** - Filter by remote-only jobs and specific regions (US, EU, UK, EMEA, APAC, Worldwide)
- 🏷️ **Technology Filters** - Multi-select filtering by programming languages and frameworks
- 💼 **Visa Sponsorship** - Filter jobs that offer visa sponsorship
- 🔄 **Real-time Updates** - Automatically fetches the latest HN hiring thread
- 🎨 **Theme Support** - Dark/light mode toggle with system preference detection
- 📱 **Fully Responsive** - Mobile-first design that works on all devices
- ♿ **Accessibility First** - WCAG compliant with keyboard navigation support
- ⚡ **Performance Optimized** - Built with Next.js 15 and React 19
- 🔒 **Security Hardened** - Rate limiting, input validation, and security headers
- 📊 **Structured Logging** - Comprehensive logging with Pino for debugging and monitoring
- 🎯 **Type-Safe** - Full TypeScript strict mode with runtime validation
- 💾 **Smart Caching** - Multi-level caching for optimal performance
- 🎭 **Toast Notifications** - User-friendly feedback for actions
- 🧪 **Well Tested** - Comprehensive unit, integration, and E2E tests
- 🚀 **CI/CD Ready** - Automated quality checks and deployments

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

4. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

5. Open [http://localhost:3002](http://localhost:3002) in your browser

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
