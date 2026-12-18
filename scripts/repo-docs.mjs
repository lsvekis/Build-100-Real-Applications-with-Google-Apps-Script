// Generates the repository's root documents and reports from the canonical sources:
// README.md, CHANGELOG.md, CONTRIBUTING.md, LICENSE-PENDING.md, manifest.json,
// reports/COVERAGE.md, reports/TECHNICAL-VERIFICATION.md, reports/LIMITATIONS.md, reports/COMPARISON.md.
// Usage: node scripts/repo-docs.mjs   (run after validate and the browser tests)
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadAll, ACADEMY, COLLECTIONS, PROJECTS } from "./lib/load.mjs";
import { coverage } from "./lib/coverage.mjs";
import { WORKSHOPS, ASSESSMENTS } from "../content/workshops.mjs";

const projects = await loadAll();
const validation = JSON.parse(fs.readFileSync(path.join(ROOT, "reports/validation.json"), "utf8"));
const readJson = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { return null; } };
const smoke = readJson("reports/smoke.json"), functional = readJson("reports/functional.json");
const complete = projects.filter(p => validation.projects[p.id] && validation.projects[p.id].complete);
const cov = coverage({ projects: complete, validation });
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const pad = n => String(n).padStart(2, "0");
const builtNums = new Set(complete.map(p => p.number));
const localTests = p => p.tests.filter(t => t.kind === "local").length;

const results = [
  "- Content validation (`npm run validate`): " + validation.summary.complete + "/" + validation.summary.projects + " projects complete, " + (validation.summary.checks - validation.summary.failures) + "/" + validation.summary.checks + " checks passed (" + validation.generated + ").",
  smoke ? "- Page smoke test (`npm run test:smoke`): " + (smoke.pages - smoke.failed) + "/" + smoke.pages + " pages passed (" + smoke.date + ")." : "- Page smoke test: not run.",
  functional ? "- Browser journeys (`npm run test:functional`): " + functional.passed + "/" + (functional.passed + functional.failed) + " checks passed (" + functional.date + ")." : "- Browser journeys: not run.",
  "- Live Google Apps Script: not verified by this build. Every project lists manual verification steps.",
].join("\n");

write("README.md", `# ${ACADEMY.title}

**${ACADEMY.subtitle}**

The source for the interactive course at ${ACADEMY.base}: 100 Google Apps Script applications in 10 collections, each taught as a complete lesson with runnable code, a browser simulator of Google Sheets, Docs, Drive, Gmail, Forms, Calendar and Tasks, a labelled preview of HTML Service sidebars, dialogs and web apps, tests, experiments, exercises, debugging investigations, AI prompts and video recording guides.

Version ${ACADEMY.version} · Author: ${ACADEMY.author}

## What is built

${complete.length === 100 ? "All 100 projects are complete and verified in the lesson simulator. Collections 1–10 are finished. Each project also lists a manual test for a real Google account; none has been run in a live account by this build." : complete.length + " of 100 projects are complete and verified. Collections 1–" + Math.floor(complete.length / 10) + " are finished; the remaining collections are listed in the curriculum and marked “not built yet” on the site."}

| # | Project | Services | Local tests |
|---|---|---|---|
${complete.map(p => `| ${pad(p.number)} | [${p.title}](${p.repoPath}/) | ${p.services.join(", ")} | ${localTests(p)} |`).join("\n")}

Also built: Workshop plan ${WORKSHOPS.map(w => w.collection).join(", ")} and mastery assessment ${ASSESSMENTS.map(a => a.collection).join(", ")} (${ASSESSMENTS.reduce((n, a) => n + a.questions.length, 0)} questions).

## Test results

${results}

## Repository layout

- \`curriculum/curriculum.mjs\`: the canonical list of all 100 projects, collections, levels and pathways.
- \`collections/<collection>/project-NNN-slug/\`: \`solution/\` (Code.gs, Tests.gs, appsscript.json), \`starter/\`, \`setup/\`, \`data/\`, \`expected/\`, \`tests/\` and generated READMEs.
- \`content/projects/pNNN.mjs\`: lesson content (highlights, build steps, experiments, exercises, investigations, questions, prompts, tests, recording guide).
- \`web/assets/js/engine/workspace-engine.js\`: the virtual Workspace engine (runs the real project code in a Web Worker or Node).
- \`scripts/\`: \`validate.mjs\`, \`build-site.mjs\`, \`repo-docs.mjs\`. \`tests/browser/\`: Playwright smoke and journey tests.
- \`reports/\`: coverage, technical verification, limitations and the comparison with the existing DiscoveryVIP AI workshop.

## Use a project in Google Apps Script

1. Open a Google Sheet and choose **Extensions → Apps Script**.
2. Paste \`solution/Code.gs\` (and optionally \`Tests.gs\` and \`setup/Setup.gs\`) from the project folder.
3. Run the setup function, or paste the CSV files from \`data/\` into sheets with the names in the README.
4. Run the main function and approve the authorization prompt.

Every project only reads and writes the spreadsheet it is bound to (\`@OnlyCurrentDoc\`). Nothing sends email, deletes files, changes sharing or calls an external service.

## Build the site

\`\`\`
npm run validate          # schema + every test, experiment, exercise, investigation and checkpoint in the engine
npm run build             # writes dist/apps-script-100-projects/
npm run serve             # serves dist/ on http://localhost:8765/
npm run test:smoke        # every page loads without errors (needs Playwright)
npm run test:functional   # learner and presenter journeys (needs Playwright)
npm run docs              # regenerates this README and reports/
\`\`\`

Requires Node 20 or later. The browser tests use Playwright with Chromium.

## Licence

No licence has been chosen yet. See LICENSE-PENDING.md.
`);

write("CHANGELOG.md", `# Changelog

## 1.0.0 (2026-12-18)

- Collection 10 Professional Capstone Applications is complete, and with it all 100 projects: Projects 91 AI-Powered Document Processing Center, 92 Intelligent Google Workspace Search Application, 93 AI-Powered Workspace Knowledge Assistant, 94 Automated Corporate Training Management Platform, 95 AI-Assisted Learning Content Generator, 96 Intelligent Business Reporting Platform, 97 Professional Google Workspace Add-on Prototype, 98 Configurable Automation Workflow Builder, 99 Complete AI-Powered Google Workspace Application and 100 Build Your Own Professional Apps Script Application.
- AI answers are checked in code before use (schemas, required fields, numbers and citations that must come from the source, policy phrases), doubtful results go to a person, and every request is logged. Servers decide what each person may search, see, approve or decide.
- Project 97 is a Gmail add-on prototype built with Card Service, with ADDON.md covering architecture, testing with a test deployment, every scope and what publication would need. It is not published.
- Project 100 has a fully implemented reference capstone (Expense Claims: rules from a Policy sheet, one claim per form key, approvers who never decide their own claims, Gmail drafts only, an Audit Log and an execute-as-owner web app) documented in thirteen parts in CAPSTONE.md, and a new capstone builder page (capstone/) where learners plan, document and export their own application in the same thirteen parts, saved in the browser only.
- Engine 1.8.0: Card Service is simulated as data (card, header, section, text paragraph, decorated text, text input, selection input, buttons, button set, divider, fixed footer, actions, notifications, navigation and action responses); GmailApp.setCurrentMessageAccessToken is accepted and recorded; SpreadsheetApp.openById opens the lesson spreadsheet by its id. Cards are shown as data, not as Gmail would draw them.
- Workshop 10 plan and the Collection 10 mastery assessment (20 questions, per-skill results).

## 0.10.0 (2026-12-17)

- Collection 9 Professional Automation and Business Workflows is complete: Projects 81 Employee Onboarding Automation System, 82 Purchase Request Approval Workflow, 83 Expense Reimbursement Management System, 84 Customer Relationship Management System, 85 Project Management and Status Reporting System, 86 Content Publishing Workflow, 87 Support Ticket Management Application, 88 Business Operations Audit Dashboard, 89 Scheduled Multi-Service Automation System and 90 Complete Business Process Automation Platform.
- Every project is idempotent (each finished step records an ID, key or status and is skipped on the next run, so a run that stops halfway is resumed and nothing is created twice), changes shared rows under a script lock, keeps rules, approvers, templates and settings in sheets, and writes an audit or history row for every action.
- Project 89 shows a retry policy: only safe, repeatable reads are retried, with growing waits; a step that creates something is tried once and resumed on the next run. Project 88 turns a shared Audit Log into operational monitoring (OK, Failing or Stale per workflow, unresolved records and failures by cause). Project 90 checks its configuration before any request changes.
- People make every decision; the scripts record it and prepare Gmail drafts. Nothing is sent, approved, published or deleted by the script.
- Workshop 9 plan and the Collection 9 mastery assessment (20 questions, per-skill results).

## 0.9.0 (2026-12-17)

- Collection 8 Gemini and AI-Powered Applications is complete: Projects 71 Gemini-Powered Data Classifier, 72 AI Spreadsheet Insights Generator, 73 AI Document Summarizer, 74 AI Email Writing Assistant, 75 AI File Information Extractor, 76 AI Customer Feedback Analyzer, 77 AI Receipt and Expense Extractor, 78 AI Personal Study Assistant, 79 AI Knowledge Base Question Answering Application and 80 Complete AI Business Workflow Assistant.
- Gemini.gs, a small client shared by every Collection 8 project: the Gemini Interactions API with a JSON schema for every answer, the key in the GEMINI_API_KEY Script Property sent only in the x-goog-api-key header, the model name in the GEMINI_MODEL Script Property (never hardcoded), one retry on 429 or 5xx, and a bring-your-own-AI mode (the AI Exchange sheet) when no key is set. Every answer is parsed and checked against its schema before use; source text is fenced off as data so instructions inside it are ignored.
- Every project shows what happens with no key, with missing data, with a failed service and when it runs twice; asks for consent or masks personal data before sending Workspace content; never sends email, approves, deletes or retries a side effect; and leaves drafts, approvals and filing to a person.
- Workshop 8 plan and the Collection 8 mastery assessment (20 questions, per-skill results).
- Engine 1.7.0: prepared responses can also be matched by text in the request body (payloadIncludes), so each Gemini prompt gets its own labelled sample answer in the documented Interactions format; the x-goog-api-key header is masked; the Requests tab shows request bodies. No model runs in the simulator.

## 0.8.0 (2026-12-17)

- Collection 7 External APIs and Data Integration is complete: Projects 61 External API Data Importer, 62 JSON Data Exploration and Transformation Tool, 63 Public Weather Data Dashboard, 64 Currency Exchange Data Tracker, 65 Public Website Metadata Inspector, 66 Multi-API Data Integration Application, 67 API Response Validation and Error Reporter, 68 Cached External Data Application, 69 Scheduled Data Synchronization Application and 70 Complete External Data Integration Platform.
- Real, documented APIs only: JSONPlaceholder, the Open-Meteo forecast and geocoding APIs and Frankfurter (none needs a key under their current terms; Open-Meteo asks commercial users for a paid plan). The one service that needs a key (Project 70's Orders) is fictional and lives on api.example.com. Keys are read from Script Properties and sent only as headers; every project lists its hosts in urlFetchWhitelist.
- Every script checks the response code and the JSON before writing, retries only 429 and 5xx with growing pauses or Retry-After, and isolates failures per source or per city.
- Workshop 7 plan and the Collection 7 mastery assessment (20 questions, per-skill results).
- Engine 1.6.0: simulated UrlFetchApp (fetch, fetchAll, getRequest, HTTPResponse with code, headers, text and blobs) answering from prepared responses in each API's documented format, matched by address, method and query; a Requests tab lists every request with keys masked; muteHttpExceptions behaves as in Apps Script. Time-based triggers (everyHours, everyDays, atHour, onWeekDay) are recorded but never run; CacheService expiry follows the simulated clock (at most 6 hours); LockService always grants the lock; Utilities.sleep is traced and not waited.
- New checks for lessons: request counts and request details (method, address, headers, payload), triggers, cached keys, Script Properties and trace text; new test setup steps for prepared responses, the clock, triggers and the cache.

## 0.7.0 (2026-12-17)

- Collection 6 User Interfaces and Web Applications is complete: Projects 51 Interactive Google Sheets Custom Menu, 52 Interactive Google Workspace Sidebar, 53 Spreadsheet Data Entry Dialog, 54 Apps Script Web Application Starter, 55 Spreadsheet-Powered Contact Management Application, 56 Interactive Inventory Management Web Application, 57 Spreadsheet-Powered Data Dashboard, 58 Searchable Document Resource Portal, 59 Project Request Submission and Tracking Portal and 60 Complete Business Management Web Application.
- Browser-side code (HTML files) and server-side code (.gs files) are kept apart in every project; the server validates every value again, writes under a script lock where IDs or stock change, and filters rows and columns for the visitor. Roles are checked in every server function, not only in the navigation.
- Workshop 6 plan and the Collection 6 mastery assessment (20 questions, per-skill results).
- Engine 1.5.0: simulated HtmlService (createHtmlOutput, createHtmlOutputFromFile, createTemplateFromFile with <? ?>, <?= ?> and <?!= ?> scriptlets, getContent, setTitle, setWidth and setHeight), Ui.showSidebar() and showModalDialog(), doGet(e) web apps with ?page= parameters, and a labelled preview pane in lessons where google.script.run and google.script.host call the virtual workspace. Values cross the browser/server boundary as in Apps Script (Dates become null). ScriptApp.getService().getUrl() returns a fictional VIRTUAL-DEPLOYMENT address; nothing is ever deployed. Session.getActiveUser() returns a fictional learner, and the userinfo.email scope is listed where a project reads it.
- New checks for lessons: rendered HTML (title, includes, not includes), no interface shown, and browser journeys that fill, click and check the preview.

## 0.6.0 (2026-12-14)

- Collection 5 Google Forms, Calendar and Tasks is complete: Projects 41 Automated Google Form Builder, 42 Form Response Processing Application, 43 Event Registration Management System, 44 Survey Results Analysis Dashboard, 45 Appointment Scheduling Assistant, 46 Google Calendar Event Management Tool, 47 Automated Task Management System, 48 Training Attendance and Completion Tracker, 49 Reminder and Deadline Management Application and 50 Complete Event and Training Management System.
- No project sends invitations, books real appointments or deletes events or tasks: proposed bookings and calendar changes go through a reviewed sheet, cancelled events are renamed, and confirmations are Gmail drafts.
- Workshop 5 plan and the Collection 5 mastery assessment (20 questions, per-skill results).
- Engine 1.4.0: simulated FormApp (forms, items, choices, responses), CalendarApp (calendars, timed and all-day events, tags, guest lists, colours, setAllDayDate; invitations are never sent) and the Tasks advanced service (task lists and tasks with paging; deleting is refused), with Forms, Calendar and Tasks tabs in lessons. Date methods such as getHours() and getDate() now follow the script time zone, as in Apps Script.
- New checks for lessons: form counts and contents, event counts and details, no invitations, calendar unchanged, task counts and details.

## 0.5.0 (2026-12-13)

- Collection 4 Gmail and Communication Automation is complete: Projects 31 Personalized Gmail Draft Builder, 32 Email Template Management Application, 33 Gmail Email Analytics Dashboard, 34 Email Follow-Up Tracking System, 35 Customer Inquiry Management Application, 36 Email Attachment Processing Workflow, 37 Automated Weekly Email Report Builder, 38 Email Classification and Labeling Assistant, 39 Event Communication Management Application and 40 Complete Communication Workflow System.
- Draft creation is the default everywhere: no project sends email. Labels and attachment filing use a plan sheet and apply only approved rows; every run is logged.
- Workshop 4 plan and the Collection 4 mastery assessment (20 questions, per-skill results).
- Engine 1.3.0: a simulated Gmail mailbox (threads, messages, labels, attachments, drafts) with a subset of GmailApp, the Gmail search operators (from:, to:, subject:, label:, in:, is:, has:attachment, newer_than:, older_than:, after:, before:, including from:me and to:me), and a "Gmail" tab in lessons showing threads and drafts. Utilities.formatDate supports the "u" day-of-week pattern. Sending is never simulated as a real send.
- New checks for lessons: draft counts and contents, no email sent, mailbox unchanged, thread labels and states, and Drive folder file counts.

## 0.4.0 (2026-12-12)

- Collection 3 Google Drive Applications is complete: Projects 21 Google Drive File Explorer, 22 Intelligent File Organizer, 23 Automated Project Folder Creator, 24 File Naming Standardization Tool, 25 Drive Inventory Reporter, 26 Duplicate File Candidate Detector, 27 Document Archive Management, 28 Batch Document Conversion Utility, 29 Shared File Permission Audit and 30 Drive Resource Management System.
- Every project that changes Drive writes a plan sheet first and applies only approved rows, checks that each file is unchanged since review, never trashes or deletes, and logs every change.
- Workshop 3 plan and the Collection 3 mastery assessment (20 questions, per-skill results).
- Engine 1.2.0: simulated Drive search query language (title contains, mimeType, modifiedDate, parents, starred, trashed), owners, stars, sharing access and permissions, Session.getEffectiveUser(), and a subset of the Drive advanced service (Drive.Files.copy for documented conversions). Lessons show a "Drive" tab with the folder tree. Number formats with minutes and 24-hour time display correctly.
- New checks for lessons: file locations, names, parents, sharing and folder counts.

## 0.3.0 (2026-12-11)

- Collection 2 Google Docs and Document Automation is complete: Projects 11 Personalized Document Generator, 12 PDF Invoice Builder, 13 Certificate Generation, 14 Employee Onboarding, 15 Meeting Minutes, 16 Business Proposal Builder, 17 Document Template Management, 18 Document Content Extraction, 19 Weekly Report Generator and 20 Document Production Workflow.
- Workshop 2 plan and the Collection 2 mastery assessment (20 questions, per-skill results).
- Engine 1.1.0: simulated DocumentApp (body, paragraphs, headings, list items, tables, replaceText), DriveApp (folders, files, makeCopy, getFilesByType), MimeType and Blob, with labelled stand-in PDF export. Lessons show a "Drive and Docs" tab next to the sheets. \`new Date(y, m, d)\` uses the script time zone.
- New checks for lessons: document text, elements and tables, file counts and unchanged documents.

## 0.2.0 (2026-12-11)

- Projects 07 Student Grade Calculator, 08 Expense and Budget Tracker, 09 Dynamic Report Generator and 10 Operations Dashboard. Collection 1 is complete.
- Workshop 1 plan and the Collection 1 mastery assessment (20 questions, per-skill results).
- Engine: dates read from cells pass \`instanceof Date\` inside scripts; a cancelled \`Ui.prompt()\` returns empty text; \`runCase\` applies code patches before recalculating formulas; \`setBackgrounds()\` checks the array shape like Apps Script.
- Lessons: in-page dialog answers \`Ui.prompt()\`; custom menus run their functions; experiments without a function recalculate formulas.
- Repository documents and reports are generated by \`scripts/repo-docs.mjs\`.

## 0.1.0 (2026-12-10)

- Site shell, curriculum of 100 projects, library, pathways, reference, help, laboratory, AI studio, presenter mode, production dashboard and portfolio.
- Virtual Workspace engine for Google Sheets with custom-function formulas, Properties, Cache, Lock, Utilities, Session and Logger.
- Projects 01–06.
`);

write("CONTRIBUTING.md", `# Contributing

This repository is maintained by ${ACADEMY.author}. Issues and suggestions are welcome.

## Adding or changing a project

1. Put the source in \`collections/<collection>/project-NNN-slug/\` (\`solution/\`, \`starter/\`, \`setup/\`).
2. Write the lesson in \`content/projects/pNNN.mjs\` (see an existing project for every field).
3. Run \`npm run validate pNNN\`. A project is only published when every check passes: tests, expected outputs, experiments (fail before, pass after), exercises (fail on the starter, pass with the solution), investigations (fail broken, pass fixed) and build checkpoints.
4. Run \`npm run build\`, then the browser tests.

## Rules

- Use only documented Apps Script APIs, and link to the official reference.
- Never include API keys, personal data or confidential workplace data, in code, data or prompts.
- Projects must not send email, delete files, change permissions or write outside their own outputs automatically; drafts and previews are the default.
- Label every simulated result as simulated. Do not claim live verification that has not happened.
`);

write("LICENSE-PENDING.md", `# Licence pending

No open-source licence has been chosen for this repository yet. Until one is added, all rights are reserved by ${ACADEMY.author}. You may read the code and run it in your own Google account for learning.
`);

const manifest = {
  name: ACADEMY.repoName, title: ACADEMY.title, version: ACADEMY.version, generated: validation.generated, site: ACADEMY.base,
  collections: COLLECTIONS.map(c => ({ n: c.n, title: c.title, status: PROJECTS.filter(p => p.collection === c.n).every(p => builtNums.has(p.number)) ? "available" : PROJECTS.some(p => p.collection === c.n && builtNums.has(p.number)) ? "partial" : "not-built" })),
  projects: PROJECTS.map(p => ({ number: p.number, title: p.title, path: p.repoPath, status: builtNums.has(p.number) ? "available" : "not-built" })),
  workshops: WORKSHOPS.map(w => w.collection), assessments: ASSESSMENTS.map(a => a.collection),
};
write("manifest.json", JSON.stringify(manifest, null, 2) + "\n");

write("reports/COVERAGE.md", `# Coverage (${validation.generated})

Only content in projects that passed every validation check is counted.

| Resource | Done | Goal |
|---|---|---|
${cov.rows.map(r => `| ${r.label} | ${r.done} | ${r.goal} |`).join("\n")}

## Test results

${results}

## How content is verified

${cov.method.map(m => "- " + m).join("\n")}

## Per project

| # | Project | Highlights | Experiments | Exercises | Investigations | Questions | Prompts | Local tests | Manual tests |
|---|---|---|---|---|---|---|---|---|---|
${complete.map(p => `| ${pad(p.number)} | ${p.title} | ${p.codeHighlights.length} | ${p.experiments.length} | ${p.exercises.length} | ${p.investigations.length} | ${p.questions.length} | ${p.prompts.length} | ${localTests(p)} | ${p.tests.length - localTests(p)} |`).join("\n")}

## Not built yet

Projects ${PROJECTS.filter(p => !builtNums.has(p.number)).map(p => p.number)[0]}–100 (Collections 2–10), their workshops and assessments.
`);

write("reports/TECHNICAL-VERIFICATION.md", `# Technical verification (${validation.generated})

| Area | How it was checked |
|---|---|
${cov.technical.map(([a, b]) => `| ${a} | ${b} |`).join("\n")}

Services used by the built projects: ${Array.from(new Set(complete.flatMap(p => p.services))).join(", ")}.

Live Google Apps Script verification has not been performed by this build. Each project has a manual test (“Requires manual verification”) that lists what to check in a real spreadsheet.
`);

write("reports/LIMITATIONS.md", `# Known limitations (${validation.generated})

${cov.limitations.map(l => "- " + l).join("\n")}
`);

const overlaps = PROJECTS.filter(p => p.existing);
write("reports/COMPARISON.md", `# Comparison with the existing DiscoveryVIP AI workshop

The site already has /ai-workshop/ (Hands-On AI: 30 Google Apps Script & Gemini Automation Projects). This academy reuses its ideas where they overlap but teaches each project as a separate, longer lesson. Notes for every overlapping project:

| # | Academy project | Status | Workshop project | Difference |
|---|---|---|---|---|
${overlaps.map(p => `| ${pad(p.number)} | ${p.title} | ${builtNums.has(p.number) ? "built" : "not built yet"} | ${p.existing.guide} #${p.existing.project} | ${p.existing.note} |`).join("\n")}

Projects 04, 05, 07, 09 and 10 in Collection 1 have no counterpart in the workshop.
`);

console.log("Wrote README.md, CHANGELOG.md, CONTRIBUTING.md, LICENSE-PENDING.md, manifest.json and 4 reports for " + complete.length + " verified projects.");
