# WealthPulse AI

WealthPulse AI is a personal finance dashboard for tracking cash flow, investments, liabilities, and AI-assisted financial insights in one place.

## What it does

- Tracks income, expenses, assets, and liabilities
- Imports demo and user financial data
- Shows portfolio, debt, and cash flow views
- Uses Supabase for auth, data storage, and edge functions
- Includes AI-powered financial insights and helper workflows

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Supabase

## Local development

Requirements:

- Node.js 18+
- npm

Start the app locally:

```sh
npm install
npm run dev
```

Build for production:

```sh
npm run build
```

Run tests:

```sh
npm test
```

## Environment variables

Copy `.env.example` to `.env` and fill in the two values from your Supabase project:

- `VITE_SUPABASE_URL`: the project's address
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the project's publishable key

Both are meant for the browser and are safe to ship. The Groq key for the AI summary is not: it belongs in Supabase under Edge Functions > Secrets, as `GROQ_API_KEY`.

Do not commit real secrets or local Supabase metadata to the repository.

## Project structure

- `src/` app UI, hooks, pages, and utilities
- `supabase/functions/` edge functions
- `supabase/migrations/` database migrations
- `demo-data/` sample import files
- `scripts/` local utility scripts

## Deployment

The site is a static build hosted on Vercel. `vercel.json` sends every address to `index.html`, so links to inner pages work.

Set the two `VITE_` variables above in the Vercel project before a production build.
