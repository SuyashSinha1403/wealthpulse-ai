# WealthPulse

A personal finance dashboard: net worth, spending, investments, bank accounts and loans in one place, in rupees or dollars.

**Live site:** https://wealthpulse-inky.vercel.app

![Dashboard in light mode, with made-up example data](docs/dashboard-light.png)

![Dashboard in dark mode, with made-up example data](docs/dashboard-dark.png)

The figures in the pictures are made up. They don't belong to a real person.

## What it does

- **Net worth:** what you own and owe today, with your holdings stacked like a tiffin carrier
- **Cash flow:** income, spending and savings rate by month, with statement import
- **Investments:** shares, funds, crypto, gold, deposits, EPF and PPF, with live prices for shares and funds, yearly return (XIRR), sectors and risk
- **Bank accounts:** balances that follow the expenses paid from them
- **Loans and cards:** repayment schedule, payoff planner and debt health
- **Goal planner:** how much to put aside each month, and what happens if income falls or costs rise
- **AI summary:** a short reading of your totals, only when you ask for it

It works on phone and computer, in light and dark mode.

## Built with

- React, TypeScript, Vite, Tailwind CSS and shadcn/ui
- Supabase for sign-in, the database and server functions
- Vercel for hosting
- Prices from Yahoo Finance and mfapi.in, and the AI summary from Groq

## How your data is protected

- Row-level security: a signed-in person can reach only their own entries
- Signed-out visitors have no rights on any table or function
- Prices, exchange rates and the AI summary answer signed-in people only

## Run it yourself

You need Node.js 20 or newer and npm.

```sh
npm install
cp .env.example .env   # then fill in the two values
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | starts the site on your computer |
| `npm test` | runs the tests |
| `npm run build` | builds the site for production |

### Settings

Both values are on your Supabase project's API page and are meant for the browser:

- `VITE_SUPABASE_URL`: the project's address
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the publishable key

The Groq key is secret. It goes in Supabase under Edge Functions > Secrets as `GROQ_API_KEY`, never in this repository.

## Where things are

- `src/`: pages, components and calculations. The yearly return is in `src/lib/portfolioReturn.ts`, monthly income in `src/lib/income.ts`.
- `supabase/migrations/`: database changes, in order
- `supabase/functions/`: server functions. The site calls `stock-price`, `exchange-rate` and `financial-insights`.
- `demo-data/`: made-up files to try the imports with

## Hosting

The site is a static build on Vercel. `vercel.json` passes fund prices through the site's own address and sends every other address to `index.html`.
