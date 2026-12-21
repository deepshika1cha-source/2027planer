# AURA — Google AI Studio Build Mode migration prompt

Use this prompt after importing this repository into Google AI Studio Build mode, or paste it into a new Build-mode project and attach the existing AURA source files as context.

---

You are working inside **Google AI Studio Build mode**. Turn this existing AURA Life OS project into a working, secure, full-stack web app that runs in the AI Studio preview and can later be deployed from AI Studio to Cloud Run.

## First: inspect and preserve

1. Inspect every existing source file before changing anything. Preserve the current AURA product concept, dark plum / neon pink / violet visual identity, responsive layout, navigation, and all existing useful screens and interactions.
2. Keep the app as a React web app in the AI Studio-supported project structure. Use the Node.js server runtime provided by AI Studio for server-side work. Do not assume a separately launched Express process, a local `.env` file, or a Vite proxy will exist in the AI Studio runtime.
3. Make changes incrementally and verify the app compiles and the live preview runs after each major change. Fix all TypeScript/JavaScript errors, missing imports, broken routes, and console errors before finishing.
4. Do not replace working functionality with static mockups. Every visible control must do something useful. Where an external connection is not configured, show a clear setup state and keep manual entry fully usable.

## Google AI Studio and Gemini requirements

- Replace OpenAI SDK calls and `OPENAI_API_KEY` configuration with the official `@google/genai` SDK and Gemini.
- All Gemini calls must run on the server using the server-side `GEMINI_API_KEY` secret automatically configured by AI Studio. Never put API keys in browser code, localStorage, source files, or client-visible environment variables.
- Create server-side functions/API routes for the AURA coach and syllabus analysis. Validate request bodies, limit payload sizes, handle errors safely, and return typed/structured JSON where appropriate.
- Use a current generally available Gemini model suitable for fast text and document reasoning; keep the model name in one server-side configuration constant so it can be changed easily.
- Do not ask the user to paste secrets into chat. Explain how to add or review secrets using AI Studio's Settings / Secrets panel only when needed.
- Do not retain sensitive prompt content in server logs.

## Data, accounts, and persistence

- Use the built-in Firebase integration available in AI Studio to set up Firebase Authentication and Cloud Firestore. Ask the AI Studio agent to provision/configure them through its supported integration rather than inventing credentials or hardcoding project IDs.
- Add Google sign-in, a clear signed-in/signed-out state, and per-user Firestore data isolation. Every database read/write must be scoped to the authenticated user's UID.
- Generate Firestore security rules that deny access by default and allow each signed-in user to read/write only their own AURA records. Never rely on client-side filtering as the security boundary.
- Migrate existing localStorage data into the signed-in user's cloud profile with an explicit import/confirmation step. Keep a local/demo mode if Firebase is not configured yet. Do not silently overwrite cloud data.
- Provide export and delete-my-data controls. Explain what is stored before connecting services.

## AURA product requirements

### 1. Home dashboard and calendar
- Create a polished daily dashboard with today's agenda, movable/reschedulable events, quick-add, task completion, upcoming deadlines, and progress rings/cards.
- Support day/week/month calendar views. Allow create, edit, delete, drag/drop reschedule, recurring events, reminders, and time-zone-safe date handling.
- Include an inbox/capture action so the user can quickly add an idea, task, event, or note without choosing a section first.
- Show daily/weekly completion statistics and a thoughtful end-of-day review.

### 2. Tasks, habits, notes, and goals
- Tasks need title, description, area, priority, due date, duration estimate, status, subtasks, recurrence, and links to a class/project/goal.
- Support filters, search, sorting, bulk completion, and drag/drop ordering.
- Habits need schedules, streaks, and completion history without shaming language.
- Notes need tags, search, pinning, and links to tasks/classes/projects.
- Goals and the 2027 vision board need milestones, target dates, progress, and an achievement gallery. When a milestone is completed, offer to add it to the gallery; do not invent achievements.

### 3. Academics
- Allow multiple classes with syllabus upload, instructor, term, credit hours, grade scale, grading categories, and assignment records.
- Parse uploaded PDF syllabi server-side or with a suitable browser PDF text extraction library, then use Gemini to extract course name/code, assignment names, due dates, exam dates, category weights, grading cutoffs, policies, and uncertainty notes.
- Return structured JSON. Never invent missing dates, weights, or grading cutoffs. Distinguish category weight from individual assignment weight. Flag ambiguous dates and ask the user to verify before importing.
- Show a review/edit screen before adding extracted items to the calendar and class gradebook.
- Calculate current grades accurately from entered scores and the syllabus grading scheme. Distinguish graded-work average from projected course grade and show what-if scenarios. Handle dropped/extra-credit assignments only when configured. Do not count ungraded work as zero unless the user explicitly chooses that setting.
- Show class completion, assignments completed/remaining, upcoming due dates, grade trends, and final-grade target calculator.

### 4. Work and career
- The user's current direction is **Management Information Systems (MIS) and Product Management**, not Investment Banking. Make Product Management the default career focus while allowing the user to add any companies, industries, job families, locations, salary targets, and career paths.
- Track internships/jobs, company, role, industry, location, compensation range, application link, deadline, contact/referral, stage, next action, interview dates, notes, and follow-up reminders.
- Include networking/coffee chats, resume versions, interview preparation, skills/projects, and application pipeline analytics.
- Add a side-project workspace with ideas, tasks, milestones, links, collaborators, and progress.

### 5. Fitness and wellbeing
- Fitness tracking: workouts, exercise sets/reps/weight, cardio, steps, mobility, dance practice, recovery, and personal goals. Make units configurable and avoid prescribing unsafe targets.
- Mental wellbeing: private mood/energy/stress journaling, reflections, gratitude, and optional check-ins. Keep entries private to the user; do not diagnose or present the AI as a therapist. Include crisis-support guidance if a user indicates immediate danger or self-harm.
- Sleep tracking should be manual unless the user explicitly connects a supported source. Do not fabricate wearable data.

### 6. Money
- Provide manual income/expense entry, categories, recurring transactions, monthly budget, savings goals, upcoming bills, and clear cash-flow summaries.
- Let the user allocate a monthly budget into needs, savings, and wants, with a user-editable wants allowance and a remaining safe-to-spend estimate based on entered data.
- Clearly label estimates and explain assumptions. Never claim bank data is synced unless a real authorized connection is active.
- If the user later chooses Plaid, implement it only as an optional sandbox-first integration with server-side token exchange, encrypted token storage, authenticated ownership checks, and a transaction sync flow. Do not store bank passwords or expose access tokens to the browser. Keep manual finance tracking available regardless.

### 7. Hindu spirituality
- Add a respectful Hindu spirituality space with a customizable daily practice, puja/prayer reminders, festival notes, mantra/japa counter, Bhagavad Gita reading tracker, reflections, and personal spiritual goals.
- Do not assume a user's beliefs, practices, or preferred tradition. Make every practice optional and user-configurable. Avoid presenting generated religious interpretations as authoritative scripture.

### 8. Astrology and reflection
- Provide editable birth details and chart placements, a Big Three overview, journaling prompts, and an astrology reflection area.
- Do not fabricate planetary positions, current transits, or chart calculations. If accurate chart calculation is not implemented with a reliable ephemeris, label the section as user-entered placements and reflective content only.
- Never use astrology to make medical, financial, legal, or other high-stakes recommendations.

### 9. Cross-domain AI coach
- Build one AURA coach with selectable contexts: Daily planning, Academics, Career, Fitness, Wellbeing, Money, Spirituality, and General.
- The coach may use the user's authorized AURA records to summarize priorities, suggest schedules, identify deadline conflicts, and propose manageable next actions.
- Show which records or assumptions informed a recommendation. Never fabricate tasks, grades, appointments, expenses, or achievements.
- Ask before making consequential changes. For schedule changes, show a proposed plan and require confirmation before saving.
- Include a daily briefing and weekly review generated from real stored data.
- Keep the tone encouraging, intelligent, grounded, and nonjudgmental. Do not overwhelm the user with notifications.

## Google Workspace integrations

- Prefer AI Studio's supported Google Workspace integration flow for Google Calendar rather than hand-rolled OAuth credentials where available.
- Request the minimum required scopes and explain why access is needed. Start with read-only access if possible; ask separately before enabling event creation or modification.
- Do not claim calendar sync is active until OAuth succeeds and a real read/write test passes.
- If Workspace integration is unavailable in the current project, keep the calendar fully functional inside AURA and display a clearly labeled “Connect Google Calendar” setup state.

## Design direction

- Premium futuristic personal command center: deep plum/near-black surfaces, neon pink, lavender, violet and subtle cyan accents, soft luminous gradients, glass-like panels, fine borders, glowing progress indicators, and restrained motion.
- Avoid clutter, excessive glow, tiny text, or a generic admin dashboard appearance. Make the design calm, elegant, feminine-leaning but not childish, and highly legible.
- Desktop: persistent sidebar and spacious dashboard. Mobile: bottom navigation or compact drawer, touch-friendly controls, and no horizontal overflow.
- Add reduced-motion support, keyboard navigation, visible focus states, semantic labels, and accessible contrast.
- Keep user customization for accent color, theme, week start, time format, currency, and measurement units.

## Quality, privacy, and acceptance tests

Before declaring the work complete:
1. Run the app in the AI Studio live preview and fix build/runtime errors.
2. Test adding/editing/completing/deleting tasks and moving calendar events.
3. Test adding a class, entering assignment scores, and verifying grade calculations with known examples.
4. Test syllabus parsing with missing/ambiguous fields and ensure uncertain values are flagged rather than guessed.
5. Test career pipeline creation and filtering.
6. Test manual income/expense entry and monthly budget calculations.
7. Test mobile layout at narrow widths.
8. Test sign-in and verify one user cannot read another user's records.
9. Test Gemini errors, missing secrets, offline state, and empty states gracefully.
10. Provide a concise setup checklist listing any integrations that still require the user's explicit authorization.

Build the real working application, not just a plan or a static mockup. If a feature cannot be completed safely in this environment, implement the usable manual version and clearly label the integration as not connected yet.
