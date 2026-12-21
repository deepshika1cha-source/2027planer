# AURA — Your Life OS

A responsive React/Vite life dashboard with an Express API for AI coaching and syllabus extraction. Built around the dark plum, neon pink, and violet visual direction.

## Run locally

1. Install Node.js LTS.
2. Unzip the project and open `aura-life-os` in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env`. Add an OpenAI API key for AI coach + syllabus extraction.
5. Run `npm run dev` (starts Vite and the Express API).
6. Open `http://localhost:5173`.

## What's added

- **AI coach:** sends your recent AURA dashboard context and conversation to a server-side OpenAI API route. API keys stay on the server.
- **Syllabus reader:** extracts text from PDF files in the browser, asks the AI to return structured course, grading, assignment, and due-date data, and lets you review before importing. Verify all extracted values against the original syllabus.
- **Calendar rescheduling:** drag an event from the selected-day list and drop it on another date in the mini calendar.
- **Horoscope / reflection:** editable Big Three and reflective prompts. This is not an ephemeris or transit calculator.
- **Integrations hub:** Google OAuth consent and Plaid Link scaffolding, plus a Supabase row-level-security schema.
- Existing tasks, notes, classes, grade tracking, applications, fitness, mood, spirituality, and manual budget tracking remain in the local browser app.

## What still needs credentials or production work

These integrations are **not live merely because the buttons exist**:

- **AI:** requires `OPENAI_API_KEY` in `.env`.
- **Google Calendar:** add OAuth credentials and the exact redirect URI in Google Cloud Console. The included flow obtains consent but does not yet persist tokens or sync calendar events. Add encrypted per-user token storage and authentication before using it beyond local testing.
- **Plaid:** add Plaid sandbox credentials. Link authorization is scaffolded; the exchange endpoint deliberately does not persist the access token or import transactions. Implement an encrypted token vault and authenticated transaction-sync job before connecting a real bank. Start in Plaid Sandbox.
- **Supabase:** `supabase/schema.sql` creates a per-user JSON data table with row-level security. The current app still saves to browser localStorage; authentication and automatic cloud sync have not been wired yet.
- **Deployment:** the Express API needs a Node-capable host. Vercel static hosting alone will not run `server.js`; deploy the API separately (e.g. Render/Railway) and set the frontend API proxy/base URL accordingly.

## Security checklist before real personal data

- Add authentication and per-user authorization to every API route.
- Store OAuth and bank tokens encrypted at rest; never return them to the browser or log them.
- Enable Supabase RLS and verify policies with separate test users.
- Use HTTPS, rotate secrets, and keep `.env` out of Git.
- Do not store bank passwords or highly sensitive journal/health details in localStorage.
- Add export/delete controls and backups.

## Build

`npm run build` creates the static frontend in `dist`. `npm run dev` runs the frontend and API together.
