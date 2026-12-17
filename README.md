# CrystalReview

My submission for the Crystal Group developer assignment: a small tool for monthly performance
check-ins, built for one manager and a team of 20.

The manager scores each person from 1 to 5 on output quality, attendance and teamwork, and writes a
comment. Each employee can sign in and see their scores and feedback over time.

## The problem I wanted AI to solve

If you review 20 people at the end of the month, you mostly remember the last few days. Comments turn
into "good work, keep it up", and whatever you asked someone to improve last month is forgotten.

I didn't think a button that only polishes wording would fix that, so I built two things:

**Notes first, draft later.** The manager writes a one-line note when something happens. At review
time the AI drafts the comment from those notes, and each sentence shows which note it came from.
A sentence that cites no note is thrown away before the manager sees it.

**Goals that get followed up.** Each review can set one goal for next month (the AI can suggest it).
At the next review the AI reads the new notes and says whether the goal looks met, partly met, not
met, or that there isn't enough to tell.

The AI never picks a score and never saves anything on its own. The manager reads, edits and decides.

## Trying it out

On the sign-in page, choose **Manager** or **Employee**, then **Show test accounts** and click one.
All the people and data are made up.

A quick route through the app:

1. Sign in as the manager and open someone who has notes.
2. Click **Draft from notes**, then edit the result if you like.
3. Check last month's goal, set the scores and a new goal, and submit.
4. Sign out, sign in as that employee and look at the timeline.

The sample notes are dated to the month the database was seeded. If the current month has none,
switch to that month, or add a note or two first.

## How it's built

- React and Vite, styled with Tailwind
- Serverless functions in `api/` (made for Vercel)
- Supabase (Postgres) for data
- Google Gemini's free tier for the AI

The browser only talks to my own API. The Supabase and Gemini keys stay on the server, and each
request is checked, so an employee can only read their own reviews and never the manager's notes.

```
api/         one file per endpoint
server-lib/  database, sessions, validation and the AI prompts
src/         the React app
supabase/    table definitions and sample data
tests/       API tests
```

## Running it locally

To look around without creating any accounts:

```powershell
npm install
```

```powershell
npm run dev:demo
```

Open http://localhost:5190. The password is `crystal-demo`. Data lives in memory and resets when you
stop the server, and the AI replies are placeholders marked `[mock]`.

To use a real database and real AI:

1. Create a Supabase project and run `supabase/schema.sql`, then `supabase/seed.sql`, in its SQL editor.
2. Get a Gemini API key from Google AI Studio.
3. Copy `.env.example` to `.env.local` and fill it in.
4. Run `npm run dev`.

To deploy, import the repository into Vercel and add the same environment variables there.

Tests and lint:

```powershell
npm test
```

```powershell
npm run lint
```

## What it doesn't do (yet)

I kept this to a prototype, and these are the gaps I know about:

- The login is hardcoded, as the brief allowed. The demo password is shown on screen, so this is not
  real security.
- There is only one manager.
- The AI is only as good as the notes. If a manager never writes any, there is nothing to draft from.
- The employee's name is removed before text is sent to Gemini, but other names typed into a note
  are not.
- Google may use free-tier data to improve its products, so real reviews would need a paid plan.
- The AI endpoint has no rate limit, and the free tier is sometimes busy. You can always write the
  review by hand.

With more time I'd add proper sign-in, let employees rate themselves before the review so the two
views can be compared, and send the manager a weekly nudge about people with no notes.
