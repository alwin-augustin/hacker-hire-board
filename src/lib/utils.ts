import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines class names and handles Tailwind class conflicts
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Common programming languages, technologies, frameworks, and tools
 * Used for tech tag extraction from job descriptions
 */
export const TECH_KEYWORDS = [
  // Programming Languages
  'javascript',
  'typescript',
  'python',
  'java',
  'cpp',
  'cplus',
  'c plus plus',
  'c#',
  'go',
  'golang',
  'ruby',
  'php',
  'scala',
  'kotlin',
  'swift',
  'rust',
  'perl',
  'haskell',
  'clojure',
  'elixir',
  'erlang',
  'bash',
  'shell',
  'sql',
  'r',
  'dart',
  'groovy',
  'lua',
  'julia',
  'crystal',
  'nim',

  // Web Frontend
  'react',
  'vue',
  'angular',
  'svelte',
  'jquery',
  'redux',
  'html',
  'css',
  'sass',
  'scss',
  'tailwind',
  'bootstrap',
  'next.js',
  'nextjs',
  'gatsby',
  'ember',
  'webpack',
  'vite',
  'nuxt',
  'emotion',
  'styled-components',
  'material-ui',
  'chakra',
  'webgl',
  'three.js',
  'pwa',
  'electron',
  'storybook',
  'figma',
  'sketch',
  'zeplin',

  // Web Backend
  'node',
  'node.js',
  'express',
  'nestjs',
  'django',
  'flask',
  'fastapi',
  'spring',
  'laravel',
  'rails',
  'phoenix',
  'asp.net',
  'graphql',
  'rest',
  'grpc',
  'apollo',
  'nextjs',

  // Mobile
  'android',
  'ios',
  'flutter',
  'react native',
  'react-native',
  'xamarin',
  'cordova',
  'ionic',
  'kotlin',
  'swift',
  'objective-c',
  'swiftui',
  'jetpack compose',

  // DevOps & Cloud
  'aws',
  'azure',
  'gcp',
  'docker',
  'kubernetes',
  'k8s',
  'terraform',
  'ansible',
  'jenkins',
  'gitlab',
  'github actions',
  'circleci',
  'travis',
  'prometheus',
  'grafana',
  'nginx',
  'linux',
  'serverless',
  'lambda',
  'ecs',
  'eks',
  'ec2',
  's3',
  'dynamodb',
  'rds',
  'cloudfront',
  'netlify',
  'vercel',
  'heroku',
  'digitalocean',
  'linode',

  // Data
  'sql',
  'postgresql',
  'mysql',
  'mongodb',
  'cassandra',
  'redis',
  'elasticsearch',
  'nosql',
  'mariadb',
  'sqlite',
  'neo4j',
  'couchdb',
  'dynamodb',
  'firestore',
  'supabase',
  'oracle',
  'firebase',
  'fauna',
  'airflow',
  'kafka',
  'rabbitmq',
  'sqs',
  'pubsub',
  'hadoop',
  'spark',

  // AI/ML
  'machine learning',
  'deep learning',
  'ml',
  'ai',
  'tensorflow',
  'pytorch',
  'keras',
  'scikit-learn',
  'scikit',
  'nlp',
  'computer vision',
  'cv',
  'huggingface',
  'transformers',
  'llm',
  'gpt',
  'bert',
  'reinforcement learning',
  'rl',
  'openai',
  'langchain',

  // Testing
  'jest',
  'cypress',
  'playwright',
  'selenium',
  'puppeteer',
  'mocha',
  'chai',
  'jasmine',
  'testing library',
  'rtl',
  'junit',
  'pytest',
  'testcafe',
  'storybook',
  'postman',
  'swagger',

  // Other
  'blockchain',
  'crypto',
  'web3',
  'solidity',
  'ethereum',
  'rust',
  'ipfs',
  'iot',
  'embedded',
  'unity',
  'unreal',
  'game development',
  'webassembly',
  'wasm',
  'microservices',
  'monorepo',
  'fintech',
  'saas',
  'agile',
  'scrum',
  'kanban',
  'ci/cd',
  'ar',
  'vr',
];

/**
 * Extracts technology keywords from job description text
 * @param text Job description text
 * @returns Array of identified technologies
 */
export function extractTechnologies(text: string): string[] {
  // Clean the text - remove HTML and lowercase
  const cleanText = text.toLowerCase().replace(/<[^>]*>?/gm, ' ');

  // Store found technologies with their counts
  const techCounts: Record<string, number> = {};

  // Match each keyword
  TECH_KEYWORDS.forEach((tech) => {
    // Special handling for multi-word technologies
    if (tech.includes(' ')) {
      if (cleanText.includes(tech)) {
        techCounts[tech] = (techCounts[tech] || 0) + 1;
      }
      return;
    }

    // For single-word technologies, use word boundary regex
    // to avoid matching substrings (e.g., 'go' in 'golang')
    const regex = new RegExp(`\\b${tech}\\b`, 'gi');
    const matches = cleanText.match(regex);

    if (matches) {
      techCounts[tech] = matches.length;
    }
  });

  // Special case for C++
  const cppMatches = cleanText.match(/\bc\+\+\b/gi) || [];
  if (cppMatches.length > 0) {
    techCounts['cpp'] = (techCounts['cpp'] || 0) + cppMatches.length;
  }

  // Special case handling for technologies with variations
  // Merge counts for equivalent technologies (e.g., 'node.js' and 'node')
  const equivalents: Record<string, string[]> = {
    javascript: ['js'],
    'node.js': ['node', 'nodejs'],
    react: ['reactjs'],
    vue: ['vuejs'],
    go: ['golang'],
    cpp: ['cplus', 'c plus plus'],
    aws: ['amazon web services'],
    postgresql: ['postgres'],
    kubernetes: ['k8s'],
    'next.js': ['nextjs'],
  };

  Object.entries(equivalents).forEach(([primary, alternatives]) => {
    let totalCount = techCounts[primary] || 0;

    alternatives.forEach((alt) => {
      if (techCounts[alt]) {
        totalCount += techCounts[alt];
        delete techCounts[alt];
      }
    });

    if (totalCount > 0) {
      techCounts[primary] = totalCount;
    }
  });

  // Sort by count (descending) and take top 10
  return Object.entries(techCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tech]) => tech);
}

/**
 * Formats a company name with proper title case
 * Handles common exceptions like LLC, Inc, etc.
 */
export function formatCompanyName(name: string): string {
  if (!name) return '';

  // Special case for single word all-caps company names (likely acronyms)
  if (name.length <= 4 && name === name.toUpperCase()) {
    return name;
  }

  // List of lowercase exceptions
  const lowercase = [
    'a',
    'an',
    'the',
    'and',
    'but',
    'or',
    'for',
    'nor',
    'as',
    'at',
    'by',
    'for',
    'from',
    'in',
    'into',
    'near',
    'of',
    'on',
    'onto',
    'to',
    'with',
  ];

  // List of uppercase exceptions (abbreviations, etc.)
  const uppercase = [
    'ai',
    'api',
    'aws',
    'b2b',
    'b2c',
    'ceo',
    'cfo',
    'cto',
    'hr',
    'id',
    'io',
    'ip',
    'it',
    'ml',
    'nft',
    'ngo',
    'roi',
    'saas',
    'seo',
    'sme',
    'ui',
    'ux',
    'vp',
    'vr',
  ];

  // List of special case company suffixes
  const specialCases: Record<string, string> = {
    llc: 'LLC',
    inc: 'Inc.',
    ltd: 'Ltd.',
    gmbh: 'GmbH',
    co: 'Co.',
    corp: 'Corp.',
    plc: 'PLC',
    lp: 'LP',
    llp: 'LLP',
  };

  return name
    .toLowerCase()
    .split(/[\s-]+/)
    .map((word, index) => {
      // Check for special company suffixes
      if (Object.prototype.hasOwnProperty.call(specialCases, word)) {
        return specialCases[word];
      }

      // Keep uppercase for acronyms
      if (uppercase.includes(word)) {
        return word.toUpperCase();
      }

      // Keep lowercase for articles, prepositions, etc. unless it's the first word
      if (lowercase.includes(word) && index !== 0) {
        return word;
      }

      // Capitalize first letter
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}
