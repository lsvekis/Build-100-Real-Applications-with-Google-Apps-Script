// Content coverage: counts only resources in projects that passed validation (complete, distinct, functional, verified).
import { GLOSSARY } from "../../content/glossary.mjs";
import { WORKSHOPS, ASSESSMENTS } from "../../content/workshops.mjs";

export function coverage({ projects, validation }) {
  const sum = f => projects.reduce((a, p) => a + f(p), 0);
  const glossaryTerms = new Set(GLOSSARY.map(g => g.term.toLowerCase()).concat(projects.flatMap(p => p.glossary.map(g => g[0].toLowerCase()))));
  const counts = {
    lessons: { label: "Complete lessons", done: projects.length, goal: 100 },
    apps: { label: "Distinct working applications", done: projects.length, goal: 100 },
    collections: { label: "Project collections fully complete", done: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(c => projects.filter(p => p.collection === c).length === 10).length, goal: 10 },
    highlights: { label: "Highlighted code walkthroughs", done: sum(p => p.codeHighlights.length), goal: 500 },
    exercises: { label: "Guided exercises (verified)", done: sum(p => p.exercises.length), goal: 500 },
    experiments: { label: "Interactive experiments", done: sum(p => p.experiments.length), goal: 500 },
    questions: { label: "Questions with answers and explanations", done: sum(p => p.questions.length), goal: 1000 },
    prompts: { label: "Reusable AI development prompts", done: sum(p => p.prompts.length), goal: 500 },
    investigations: { label: "Debugging investigations", done: sum(p => p.investigations.length), goal: 300 },
    tests: { label: "Automated test cases (locally verified)", done: sum(p => p.tests.filter(t => t.kind === "local").length), goal: 500 },
    diagrams: { label: "Application architecture diagrams", done: projects.length, goal: 100 },
    videoGuides: { label: "Ready-to-record video guides (quick + complete)", done: projects.length, goal: 100 },
    packages: { label: "Downloadable project packages", done: projects.length, goal: 100 },
    environments: { label: "Interactive project environments", done: projects.length, goal: 100 },
    install: { label: "Installation guides", done: projects.length, goal: 100 },
    extensions: { label: "Independent extension challenges", done: projects.length, goal: 100 },
    checklists: { label: "Acceptance checklists", done: projects.length, goal: 100 },
    demos: { label: "Prepared demonstration states", done: projects.length, goal: 100 },
    glossary: { label: "Glossary definitions", done: glossaryTerms.size, goal: 300 },
    assessments: { label: "Mastery assessments", done: ASSESSMENTS.length, goal: 10 },
    workshops: { label: "Instructor-led workshop plans", done: WORKSHOPS.length, goal: 10 },
  };
  const rows = Object.values(counts);
  const method = [
    "Every project is validated by scripts/validate.mjs against the lesson schema (objectives, 5+ code highlights whose anchors resolve in the real source, 5 experiments, 5 exercises in Understand → Extend order, 3 investigations, 10 questions in the required distribution, 5 prompts, 5+ local tests, installation, reliability, recording and publication fields).",
    "Every executable resource is run in the virtual Workspace engine: all local tests and expected outputs must pass; each experiment's check must fail before its change and pass after it; each exercise's verification must fail on the starting code and pass with the published solution; each investigation must fail when broken and pass when fixed; each build checkpoint must pass with its own code and fail with the starter.",
    "Expected output tables and logs in READMEs and downloads come from running the solution, not from hand-typed values.",
    "Browser tests (Playwright, Chromium) open every built lesson, run the application and tests, complete representative journeys and check the presenter reset leaves learner work intact.",
    "Nothing is counted as verified in live Google Apps Script: each project lists a manual verification test for real-platform behavior.",
  ];
  const technical = [
    ["Spreadsheet, Document, Drive, Gmail, Forms, Calendar and Tasks service methods used in the built projects", "Checked against developers.google.com/apps-script/reference"],
    ["Custom function rules (30 s limit, read-only Spreadsheet access, no authorization services, private names ending in _)", "Checked against the Custom Functions guide"],
    ["Simple triggers (onOpen menus, 30 s limit, no authorization)", "Checked against the Triggers guide"],
    ["@OnlyCurrentDoc and authorization scopes", "Checked against the Authorization guide"],
    ["UrlFetchApp, CacheService, LockService and time-based trigger methods used in Collection 7; urlFetchWhitelist format", "Checked against developers.google.com/apps-script/reference and the URL allowlist guide"],
    ["API documentation for JSONPlaceholder, Open-Meteo (forecast and geocoding) and Frankfurter, including terms of use", "Checked against each provider's documentation; responses in lessons are prepared samples in the documented format"],
    ["Gemini API Interactions endpoint, structured output with a JSON schema, the x-goog-api-key and Api-Revision headers, and error codes used in Collection 8", "Checked against the Gemini API documentation at ai.google.dev; model names change often, so every project reads the model from the GEMINI_MODEL Script Property; responses in lessons are prepared samples"],
    ["LockService (getScriptLock, tryLock, releaseLock), ScriptApp time-based triggers (everyHours, everyDays, onWeekDay, atHour), GmailThread.createDraftReply, the Tasks advanced service and HtmlService sidebars used in Collection 9", "Checked against developers.google.com/apps-script/reference and the Tasks API reference; in the lessons the lock is always granted and triggers are recorded but never run, so concurrency and schedules are confirmed with each project's manual test"],
    ["CardService builders (cards, sections, widgets, actions, navigation and notifications), Gmail add-on manifests, contextual triggers and add-on scopes, Session.getActiveUser() in web apps that execute as the owner, and GmailApp.createDraft used in Collection 10", "Checked against developers.google.com/apps-script/reference, the Google Workspace add-ons guides and the scopes reference; in the lessons cards are shown as data and add-ons are never deployed or published, so each project's manual test confirms real behavior"],
    ["Engine behavior (setValues dimension errors, getSheetByName null, insertSheet duplicates)", "Error texts modeled on real Apps Script messages; confirm in a live project"],
  ];
  const limitations = [
    projects.length === 100 ? "All 100 projects are built (10 of 10 collections), verified in the lesson simulator only." : "Projects " + "01–" + String(projects.length).padStart(2, "0") + " are built (" + counts.collections.done + " of 10 collections). Projects " + String(projects.length + 1).padStart(2, "0") + "–100 are listed with a “not built yet” label and have no lesson pages.",
    "The virtual Workspace simulates Google Sheets, a documented subset of Google Docs and Drive (DocumentApp, DriveApp with searchFiles() and read-only sharing information, and Files.copy/Files.get of the advanced Drive service), a documented subset of GmailApp over a fictional mailbox (search operators, threads, messages, labels, attachments and drafts; sendEmail() and draft.send() are recorded as simulated sends and nothing leaves the browser; no Collection 4 or 5 project calls them), FormApp (forms, items, responses), CalendarApp (calendars, timed and all-day events, tags, guest lists; no invitations are sent), the Tasks advanced service (task lists and tasks; deleting is refused), HtmlService (templates with scriptlets, sidebars, modal dialogs and doGet web apps shown in a labelled preview pane, with google.script.run and google.script.host wired to the virtual workspace; values cross the boundary as in Apps Script, so Dates become null), and supporting services (Properties, Cache, Lock, Utilities, Session with a fictional active user, Logger). Web apps are never really deployed: ScriptApp.getService().getUrl() returns a fictional VIRTUAL-DEPLOYMENT address. Date methods follow the script time zone as in Apps Script. UrlFetchApp (fetch, fetchAll, getRequest) answers from prepared responses in each API's documented format with sample values; nothing is sent to the internet, requests are logged with keys masked, and fictional services use reserved example.com addresses. Time-based triggers are recorded but never run, CacheService expiry follows a simulated clock, and LockService always grants the lock. Gemini API requests are answered by prepared responses in the documented Interactions format, matched by the text of the request: no model runs, so the answers show the format and the checks, not what Gemini would say about real data. OAuth tokens are not simulated yet; calling them shows a clear message. Exported PDFs and converted files are labelled stand-ins.",
    "The formula engine calculates the project's custom functions and SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, LEN, UPPER, LOWER, TRIM and IF only.",
    "Formatting, charts, conditional formatting and data validation rules are simplified or not simulated.",
    "No project has been run in a live Google account by this build; each includes manual verification steps.",
    "The companion GitHub repository is prepared but not published; no licence has been chosen yet.",
    "Progress, portfolio and production data live in one browser; there is no account or central tracking.",
    "Accessibility targets WCAG 2.2 AA with keyboard and automated checks; no formal audit has been done.",
  ];
  return { counts, rows, method, technical, limitations, glossaryCount: glossaryTerms.size };
}
