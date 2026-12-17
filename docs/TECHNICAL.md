# CrystalReview: Technical Note

## What it does
- **Manager:** keeps short notes through the month, scores each employee 1-5 on Output Quality,
  Attendance and Teamwork, writes a comment and sets a goal for next month.
- **Employee:** sees a timeline of scores, changes, feedback, goals and goal outcomes.

## Architecture
```
React (Vite, Tailwind) -> /api functions on Vercel -> Supabase (Postgres)
                                                   -> Gemini API
```
The browser never talks to Supabase or Gemini. Keys stay on the server.

## Data
| Table | One row per |
|---|---|
| `employees` | person |
| `reviews` | employee per month (unique), with scores, comment, timestamps |
| `notes` | observation by the manager |
| `goals` | employee per month: goal, outcome, evidence |

Row Level Security is on with no public policies.

## Access
Hardcoded demo accounts, as the brief allows. Login returns a signed token valid for 8 hours.
Each route checks it: employees read only their own reviews and goals, never notes.
Because the demo password is shown on the login screen, this is **not** real security.

## AI
Three calls, all started by the manager and all editable before saving:

| Call | Input | Safeguard |
|---|---|---|
| Draft from notes | the month's notes | each sentence must cite a note, or it is discarded |
| Suggest goal | the comment | one goal, under 20 words requested |
| Check progress | last goal, notes, comment | can answer "not enough evidence" |

The employee's name is replaced with a placeholder before sending. Other names typed into a note are
not removed. If the AI fails or hits a limit, reviews can still be written and saved by hand.
The model is set by `AI_MODEL` (default `gemini-3.8-flash`).

## Testing
API tests cover login and token checks, role separation, one review per month, input validation,
name hiding, dropping uncited sentences and AI failure.

## Limits
No real authentication, one manager, no audit history of edits, no rate limit on the AI route.
