# CareerCompass AI

**From Confusion to Career – One Step at a Time.**

A working React/TypeScript student career companion with live Gemini guidance, persistent roadmaps, daily learning activities, projects, a personalised dashboard, and private student accounts.

## Run the application

Requirements: Node.js 22+, Corepack and pnpm 10.18.0.

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Open `http://localhost:3000`. The server and frontend share one Express/Vite development process. For production:

```bash
pnpm build
pnpm start
```

`PORT` defaults to 3000. `/api/health` is the readiness endpoint. The included Dockerfile builds and runs the production app. Use `pnpm check`, `pnpm test`, and `pnpm build` before deployment. The managed deployment supplies database and platform credentials at runtime, not in client code.

## Try the complete student journey

The app opens at `/` in **clearly labelled local demo mode** as Ananya: an Intermediate MPC student interested in technology and problem-solving, with Basic C Programming skills and a Software Developer goal. Initial roadmap and checklist completions are sample progress, not achievements attributed to you.

1. Open **Discover Careers** and complete the eight-question interest reflection. Gemini generates recommendations with reasons, education pathways, skills, opportunities, growth possibilities and alternatives.
2. Choose a direction yourself. If it changes, the app asks you to acknowledge replacement of the old roadmap, tasks, projects and weekly plan. Profile and completed skills stay.
3. Review Gemini’s new roadmap. Edit titles, accept the draft, or reject it. Every milestone includes a description, skills, estimated duration and curated resource links.
4. Expand a milestone and mark it complete. The dashboard, next step and progress indicators immediately update. Refreshing preserves the demo journey in this browser.
5. Open **Learn & Upskill**, complete or edit daily activities, add completed skills, filter learning resources and save bookmarks. Ask Gemini to personalise the learning week, create a practice exercise or explain a concept.
6. Open **Projects**, inspect the implementation guide and mark a project started or completed. Gemini can suggest additional projects using your actual background.
7. Open **AI Career Agent**. Chat uses your profile, goal, milestones, skills, learning plan, project state and recent conversation context. Generate a weekly plan, edit its three goals, then accept or reject it.
8. Open **My Profile** to change educational background, interests and goals, export your journey, or reset the local demo.

The public product homepage is `/home`. All eight workspace pages are linked in the responsive sidebar. Mobile uses an accessible navigation drawer. The route manifest is `/manus-routes.json`.

## AI configuration

This build runs on **Manus-managed infrastructure**, not inside Google AI Studio. Live Gemini 3.8 Flash is provided server-side through the project AI service. No API key is needed in the browser. Usage is charged to the project’s AI allowance/balance, so apply an appropriate usage policy before public launch.

For a portable deployment using your own Google AI Studio key, set `GEMINI_API_KEY` and `GEMINI_MODEL` on the server. An explicitly supplied Google key takes priority over the managed service. The direct integration uses the official Gemini `generateContent` REST endpoint with `responseJsonSchema`; use a model available to your own Google account. No other model provider is silently substituted. Missing provider configuration produces a clear error — it does not fall back to hardcoded AI answers.

Named server functions implement career recommendations, interest analysis, roadmap generation, skill-gap analysis, learning recommendations, weekly plans, Q&A, projects, practice and explanations. Outputs use action-specific structured schemas and shared Zod validation. Unknown resource IDs and falsely completed draft milestones/tasks/projects are rejected. The interface exposes loading, retry and error states. Calls time out; transport retries are reserved for transient failures. A per-user/IP in-process limiter allows 20 requests per ten minutes and one concurrent call per identity. For high-traffic multi-instance production, replace this limiter with a shared gateway limiter.

Generated suggestions are guidance, not scientific aptitude findings, promises of employment or important career decisions made for the student. Students review recommendations before adopting them. AI can make mistakes.

## Authentication, Firebase and persistence

**No Firebase configuration was supplied, so Firebase Authentication and Firestore are not represented as configured.** The working local demo uses browser local storage, as permitted by the requested fallback. The managed app additionally provides real secure Manus sign-in and owner-isolated MySQL storage. Login can create a new managed account; students then fill in their profile. Sign-in opens through the configured secure identity portal. Accounts are separate from the Ananya demo.

On a standalone checkout without managed OAuth configuration, the local demo remains available. Private managed accounts require the documented managed project environment or replacement with your own configured identity provider. Firebase is a future adapter, not an implemented or simulated integration. This source does not claim to be hosted on Google AI Studio or silently invent a Firebase project.

Each authenticated account has one `careerStates` document, indexed by its server-derived numeric user ID. Load/save endpoints require authentication and do not accept a target student ID. Signed-in AI uses the owner’s stored state after pending changes are saved. Explicit demo AI remains bound to the supplied demo even if the browser also has a signed-in account. Profiles, assessments, selected career, roadmaps, tasks, skill progress, projects, weekly plans, bookmarks, activities and chat are persisted. Demo data never goes into the private database.

Apply database migrations only after configuring MySQL:

```bash
pnpm db:migrate
```

The managed database is shared between development and production. The student-state migration is additive and is already applied in this prepared environment. Do not drop tables to reset a demo; demo reset touches local browser storage only.

Session validation checks identity, project binding and expiry. Private data is protected at the API layer, independently of public/private site visibility. Public HTTPS Preview cookies use `SameSite=None; Secure`. No server credential belongs in a `VITE_` environment variable. The `.env.example` contains names only, not secrets. Never commit `.env` files.

## Data and resource integrity

The resource library contains official Python documentation, MDN learning modules and freeCodeCamp. It is a focused **programming/technology library**, not a fabricated all-career course marketplace. Recommendations for other fields can still discuss skills and education; do not assume every field has a verified specialist course here. Resource durations are self-paced, not invented course lengths. Student milestone durations are estimates.

The Opportunities page uses verified official directories for hackathons/build competitions, internships, scholarships and developer events/workshops. They are clearly labelled **directories**, not verified open vacancies. Eligibility and deadlines vary by individual listing. No fictional event is presented as real. Sources and verification date are in `RESOURCE_SOURCES.md` and `shared/opportunity-sources.md`.

The learning-rhythm chart records checklist/milestone interactions performed in the app; it does not invent study hours. Roadmap completion is not a validated employability score. Skills are self-reported, not certifications.

## Privacy and safety

Only guidance-relevant information is requested: a name, age range, educational context, subjects, interests, skills, career preferences, goals and learning style. The board/university is optional. Birth dates, addresses, identity documents and payment information are not requested.

When a student asks for AI guidance, their saved context is sent to Gemini/the configured AI provider. The interface discloses this. Do not enter sensitive personal information. Chat can be cleared and the journey exported. If deploying to children or minors at scale, obtain appropriate consent, review provider terms and regional privacy requirements, define retention/deletion policies, and add operational abuse protection before launch.

## Architecture

- `client/src/pages`: dashboard, landing, discovery, roadmap, learning, projects, opportunities, agent and profile.
- `client/src/contexts/CareerContext.tsx`: shared reactive state, local demo/private-account separation, persistence and progress operations.
- `client/src/components/career`: responsive workspace shell and reusable cards/dialogs/progress/weekly plans.
- `shared/career.ts`: Zod domain contracts, curated learning catalog and explicit demo data.
- `server/careerRouter.ts`: protected state APIs and rate-limited public/demo AI endpoint.
- `server/careerAI.ts`: server-only Gemini adapters, contextual prompts and response validation.
- `server/db.ts`, `drizzle/schema.ts`, `drizzle/*.sql`: owner-bound persistence and additive migrations.
- `server/_core`: authenticated request context, session/OAuth, production serving and service transports.

## Checks and publication

The project includes server tests for ownership, unauthenticated access, structured responses, resource validation and demo isolation, as well as DOM-based frontend interaction tests. Frontend tests mock AI responses; they are not production fallbacks. One real Gemini weekly-plan call has also been verified. No live AI batch benchmarks are required to run the tests.

The app is ready to preview and save as a managed checkpoint. Publication is a separate user-controlled action. Source code is suitable for a public repository only after confirming no real secrets or user exports have been added. The generated career illustration uses a project-managed storage path; outside Manus, copy your own licensed image to `client/public` and update `ART_URL` in `shared/career.ts`.
