# Use AURA in Google AI Studio

Google AI Studio Build mode creates a React web app with a Node.js server runtime. It supports importing an existing project from GitHub, server-side secrets (including `GEMINI_API_KEY`), Firebase Authentication/Firestore setup, and Google Workspace integrations where available.

## Recommended path: import the project

1. Put the contents of this folder into a GitHub repository (the repository should contain `src/`, `package.json`, and the other project files at its root).
2. Open [Google AI Studio Build](https://aistudio.google.com/apps).
3. Choose **Add files (+) → Import from GitHub** and select your repository.
4. After import, open `GOOGLE_AI_STUDIO_BUILD_PROMPT.md` and paste its full contents into the Build chat.
5. Ask the agent to inspect the current project, migrate the backend to AI Studio's supported Node runtime and Gemini server-side SDK, then run and fix the live preview.
6. In AI Studio Settings / Secrets, confirm `GEMINI_API_KEY` is configured. Do not put it in client-side code.
7. Ask AI Studio to configure Firebase Authentication and Firestore through its built-in integration. Review the generated Firestore security rules before using real personal data.
8. Use AI Studio's supported Google Workspace integration for Calendar if available; authorize only the scopes you need.

## Alternative: start from a prompt

If you do not want to import the existing repository, open Build mode, start a React web app, attach the AURA source files as context if the interface allows, and paste `GOOGLE_AI_STUDIO_BUILD_PROMPT.md`. Ask the agent to preserve the existing visual design and functionality while adapting the code to the AI Studio runtime.

## Important compatibility note

The original starter was written for local Vite + Express development and its AI endpoints use OpenAI. It is **not a drop-in AI Studio app without migration**. The included migration prompt tells the AI Studio agent exactly what to change: use its Node server runtime, replace OpenAI with server-side Gemini, use AI Studio Secrets, and configure Firebase/Workspace through supported integrations. Do not deploy or connect real financial/health/journal data until authentication, per-user access controls, and secure storage have been tested.

Official documentation: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
