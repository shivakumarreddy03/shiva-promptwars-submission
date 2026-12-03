# Resource provenance

Learning resource pages were opened and read on December 3, 2026. The curated app catalog uses the following official destinations; links are learning resources, not promises of course completion, certificates or job outcomes.

- Python Software Foundation tutorial: https://docs.python.org/3/tutorial/ — introduces Python for people with basic programming knowledge. The modules chapter is linked from the tutorial index: https://docs.python.org/3/tutorial/modules.html.
- MDN Learning Web Development: https://developer.mozilla.org/en-US/docs/Learn_web_development — structured tutorials, essential skills, challenges and references. Its official index links the core curriculum at https://developer.mozilla.org/en-US/docs/Learn_web_development/Core and extension modules at https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions.
- freeCodeCamp curriculum: https://www.freecodecamp.org/learn/ — offers free learning curricula including responsive web design, JavaScript, Python, relational databases and full-stack development.

The resources cover technology/programming skills. Other career pathways can be discussed with Gemini, but the app does not pretend that this catalog contains verified specialist courses for every career. AI-generated structured recommendations are restricted to the catalog IDs. Gemini is instructed not to invent links.

The opportunity-directory verification is documented in shared/opportunity-sources.md. No individual job, scholarship, event, or application deadline is claimed verified.

## Live integration verification

One live request was made through POST /api/trpc/career.ai on December 3, 2026 using the explicitly labelled Ananya demo and the weekly-plan action. The Gemini 3.8 Flash result passed the shared Zod schema and contained exactly three goals, Python/function practice, a number guessing game activity, an appropriate next milestone, and catalog resource IDs python/fcc. Other action validation and failure handling are exercised with mocked provider responses to avoid unnecessary live usage.

The official freeCodeCamp YouTube channel at https://www.youtube.com/@freecodecamp was also opened on December 3, 2026. The channel includes Python, JavaScript, HTML/CSS and broader programming playlists and full courses. The application links the official channel rather than inventing an individual course URL.

The direct Gemini integration's JSON Schema request field was checked against Google's generateContent API reference at https://ai.google.dev/api/generate-content and structured-output guidance at https://ai.google.dev/gemini-api/docs/structured-output. Runtime output is still parsed and validated by the application.
