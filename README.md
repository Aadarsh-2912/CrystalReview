# CrystalReview

Monthly performance check-ins for a manager and 20 employees. React, Supabase and the Gemini API.

## Try it with no accounts

```powershell
npm install
```

```powershell
npm run dev:demo
```

Open http://localhost:5190. Password for every account: `crystal-demo`.
Data is in memory (lost on restart) and AI replies are stand-ins marked `[mock]`.

## Run with Supabase and Gemini

1. Create a Supabase project. In its SQL editor run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Get a Gemini API key from Google AI Studio.
3. Copy `.env.example` to `.env.local` and fill in the values. Use a long random `SESSION_SECRET`.
4. Start it:

```powershell
npm run dev
```

The demo data is dated relative to the day it was generated. Run `npm run seed:sql` before seeding
to refresh it.

## Deploy to Vercel

Push to GitHub, import the repository in Vercel (framework preset: Vite) and add the same variables
as `.env.local`, without `DEMO_MEMORY_DB` or `AI_MOCK`.

## Checks

```powershell
npm test
```

```powershell
npm run lint
```
