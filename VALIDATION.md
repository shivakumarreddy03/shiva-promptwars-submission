# Validation results

Validated December 3, 2026.

`pnpm check` passes. Automated testing passes with 33 tests in five files, including 11 DOM interaction tests. `pnpm build` produces the client bundle and production server successfully. Non-blocking warnings concern the Markdown renderer’s optional syntax/diagram chunks and third-party annotations.

## Student interactions

Eleven DOM-based frontend tests exercise real React components and context state, with AI/network calls mocked. They cover milestone completion and dashboard updates, browser-local persistence after remount, editing the student profile, daily checklists, completed skills, resource bookmarking/filtering, project start/completion and implementation guidance, all eight assessment questions, career selection and automatic roadmap generation, editing and accepting a roadmap draft, generating/editing/accepting a weekly plan, accepting a learning checklist, preserving chat input on AI failure, retrying chat, official opportunity filters, demo/private workspace separation, safe recovery from private-data load failure without an empty-profile overwrite, and opening/closing mobile navigation.

These are DOM tests, not screenshots or claims of a visual device/browser audit. Responsive layouts are implemented with CSS breakpoints at 1550, 1200, 1000, 760 and 390 pixels, flexible content grids, mobile navigation and reduced-motion handling.

## Server and data

Server tests cover anonymous load/save rejection, owner-derived database IDs, stored account context for AI, explicit demo context even in an authenticated browser, forwarding-header spoof resistance, schema validation, catalog-only resource IDs, malformed AI output, all AI action families, direct Google JSON Schema request shape, existing auth logout, project-bound session validation, and safe public runtime configuration.

The additive `careerStates` table migration was successfully applied. The managed database is shared by development and production; no real student records were created or modified by the mocked tests.

HTTP checks returned 200 for `/api/health`, all nine page routes, the favicon and `/manus-routes.json`; the latter returned JSON with nine source-matched routes, not SPA HTML.

## Real Gemini call

One small live request through `POST /api/trpc/career.ai` using the Ananya demo and the weekly action succeeded. Its result passed Zod validation with exactly three goals, skills including Python and functions, a number guessing game activity, a relevant next milestone, and known resource IDs `python` and `fcc`. Other AI cases use mocks to avoid unnecessary provider usage; no mock is used as a production response fallback.

A read-only independent requirements trace found modal focus instability, untrusted forwarding-header rate limits, and an unguarded diagnostic storage write. These were corrected. Private writes were also serialized and demo/private hydration given explicit provenance to prevent state crossing between workspaces.

## Boundaries

The real external sign-in UI was not driven by automation; the preserved secure identity/session implementation is covered by server tests. No Firebase project or credentials were supplied, so Firebase is not configured. This build runs in Manus, not Google AI Studio, and provides a server-only direct Google Gemini adapter for portable setup. The curated course library is technology-focused. Opportunity links are verified official directories, not claims of open individual vacancies. Publication remains separate from Preview and checkpointing.
