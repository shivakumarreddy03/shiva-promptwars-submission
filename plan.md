# CareerCompass AI

Build a working React 19 + TypeScript career operating system using the initialized Express/tRPC/Drizzle stack. The current environment is Manus, not Google AI Studio; the code remains portable. No Firebase project has been supplied, so use the existing secure managed sign-in and per-user MySQL persistence, plus an explicitly labelled local Ananya demo. Do not pretend Firebase is configured. Gemini 3.8 Flash is available through the server-only project service; also support a direct Google Gemini API key for standalone deployment. Never fabricate AI responses or live opportunities.

## Product and architecture

The app opens to a polished dashboard in clearly labelled interactive Ananya demo mode, with an accessible public landing page at /home. Sidebar routes: /, /discover, /roadmap, /learn, /projects, /opportunities, /agent, /profile. Users can leave demo for secure sign-in and start their own profile. Each user's profile, assessments, chosen goal, milestones, learning checklist, projects, weekly plan, and chat are a single validated career-state document. Demo state persists only in this browser; authenticated state uses ownership-bound server queries. Profile and state changes must update every connected view immediately.

Separate validated AI functions cover career/interest analysis, roadmap generation, gap analysis, learning recommendations, weekly plans, project ideas, practice/explanations, and contextual chat. Recommendations are drafts the student can accept, edit, or reject. AI receives actual saved state, and does not decide a career for students. Links from AI must be restricted to the verified resource catalog. Show pending, error and retry states.

Career discovery uses an eight-dimension interest questionnaire, age-appropriate educational pathways, reasons, education, skills, opportunities, future possibilities, and alternatives. Roadmaps include descriptions, skills, resources, duration, completion controls and progress. Learning has level filters, resources, a seven-day editable checklist, skills, and AI practice/explanations. Projects have difficulty, skills, outcomes, implementation steps and persistent status. Opportunities contain official directories (no assumed deadline or live vacancy) and optional clearly labelled sample cards.

## Project structure

- shared/career.ts: shared Zod domain schema, safe data types, demo state and curated resource catalog.
- server/careerRouter.ts, server/careerAI.ts: ownership-protected persistence and validated live Gemini functions.
- drizzle/schema.ts and migrations: users and per-user career-state data.
- client/src/contexts/CareerContext.tsx: demo and signed-in state, persistence and derived progress.
- client/src/components/career/: reusable navigation, cards, modals and status UI.
- client/src/pages/: dashboard, discovery, roadmap, learning, projects, opportunities, agent, profile and landing.
- client/src/index.css: responsive brand and component styles.

## Design

Follow the requested premium white/navy/purple SaaS direction. A crisp white fixed sidebar, cool off-white main canvas, spacious modular content, slim charcoal typography, restrained lavender gradients and bright amethyst (#7954d6). The dashboard has an asymmetric welcome illustration banner and AI companion panel; clear metric cards, a roadmap timeline, weekly activity chart, learning cards and a compact weekly checklist. Use Plus Jakarta Sans for headings and body, generous space, 12–18px rounded cards, thin lavender-grey borders, minimal shadows. A compass-shaped Lucide mark within a purple rounded square forms the wordmark. Brand voice is warm, grounded and encouraging: 'Small steps. A clearer future.' and 'Your next best step'. Animate only short hover/focus transitions and loading indicators; respect reduced motion. Mobile navigation uses an accessible drawer and stacks content without overflow. Clearly distinguish sample data, live Gemini output, official resources and progress estimates.

## Build and delivery

Implement the connected student journey first, then run TypeScript, build, unit/integration tests, HTTP checks and a read-only independent requirements trace. No browser automation is needed without explicit user instruction. Include README.md, .env.example, ownership tests, and setup instructions. Save a Manus checkpoint; publication remains a separate user-controlled action.
