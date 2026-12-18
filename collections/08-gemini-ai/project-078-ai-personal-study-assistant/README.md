# Project 78 — AI Personal Study Assistant

A study assistant that turns your notes (one Google Doc, one heading per topic) into multiple-choice practice questions. Every question must quote the sentence of your notes that proves its answer; questions whose quote is not in the notes, whose choices repeat or that were already asked are rejected and reported. You answer in the sheet and the code marks your answers and keeps a score per topic. Unchanged topics cost nothing; when notes change you are told, and old questions are never deleted for you.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/78-ai-personal-study-assistant/

## Application overview

**Problem.** Re-reading notes feels like studying but tests little. Practice questions help, but writing them takes time, and AI-written questions can drift away from what you actually learned.

**Who uses it.** Students, trainers and anyone preparing for a test from their own notes.

**Value.** Practice questions that stay inside your notes, with a quote for every answer and a score that shows which topics need work.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 25 min complete

## Learning objectives

- Split a Google Doc into topics by its headings.
- Ask for multiple-choice questions with a strict schema (four choices, an answer index from 0 to 3).
- Require a source quote and check that it is really in the notes.
- Reject repeated choices and duplicate questions with normalized text.
- Mark answers and calculate scores in code.
- Detect changed notes without deleting the learner's work.

## Required services

- Gemini API
- DocumentApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Topics, questions, checks and marking
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates practice notes and sets STUDY_DOC_ID
- `solution/appsscript.json` — Manifest: scopes (including Docs) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupStudy() for practice notes, or save your own notes Doc's ID as STUDY_DOC_ID. Use Heading 1 or Heading 2 for each topic.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: STUDY_DOC_ID in Script Properties (the notes Doc's ID from its address).
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **makeQuestions, answer in My answer (A to D), then scoreQuiz (or the AI Study menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Questions has rows with a Source from your notes; Topics lists any rejected questions; Score shows a percentage per topic.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads your notes (Setup creates one practice Doc).

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Topics**

```csv
Topic,Fingerprint,Questions,Status
```

**Questions**

```csv
Topic,Question,A,B,C,D,Correct,Explanation,Source,My answer,Result
```

**Biology notes** (Google Docs template (simulated), `data/sample-biology-notes.txt`)

```text
Biology notes
Spring term, unit 2
Photosynthesis
Photosynthesis happens in the chloroplasts of plant cells.
It uses light energy, water and carbon dioxide to make glucose and oxygen.
The green pigment chlorophyll absorbs mostly red and blue light.
Cell respiration
Cell respiration releases energy from glucose.
It happens mainly in the mitochondria.
Aerobic respiration needs oxygen and produces carbon dioxide and water.
The water cycle
Water evaporates from oceans and lakes when the sun heats it.
Water vapour cools and condenses into clouds.
Precipitation returns water to the ground as rain, snow or hail.
```

## Expected output

**Questions after makeQuestions** (`makeQuestions()` on the sample data)

```csv
Topic,Question,A,B,C,D,Correct,Explanation,Source,My answer,Result
Photosynthesis,Where in plant cells does photosynthesis happen?,In the chloroplasts,In the mitochondria,In the nucleus,In the cell wall,A,The notes say photosynthesis happens in the chloroplasts.,Photosynthesis happens in the chloroplasts of plant cells.,,
Photosynthesis,Which gas does photosynthesis produce?,Carbon dioxide,Oxygen,Nitrogen,Hydrogen,B,Photosynthesis makes glucose and oxygen.,"It uses light energy, water and carbon dioxide to make glucose and oxygen.",,
Cell respiration,Where does cell respiration mainly happen?,In the mitochondria,In the chloroplasts,In the cell membrane,In the nucleus,A,The notes say it happens mainly in the mitochondria.,It happens mainly in the mitochondria.,,
Cell respiration,What does cell respiration release from glucose?,Water,Energy,Light,Chlorophyll,B,Cell respiration releases energy from glucose.,Cell respiration releases energy from glucose.,,
The water cycle,What makes water evaporate from oceans and lakes?,The sun heating it,The moon,Wind only,Clouds,A,Water evaporates when the sun heats it.,Water evaporates from oceans and lakes when the sun heats it.,,
The water cycle,What happens when water vapour cools?,It evaporates,It condenses into clouds,It freezes into hail,It disappears,B,Cooling vapour condenses into clouds.,Water vapour cools and condenses into clouds.,,
The water cycle,Which of these is a form of precipitation?,Evaporation,Condensation,Snow,Vapour,C,"Rain, snow and hail are precipitation.","Precipitation returns water to the ground as rain, snow or hail.",,
```

Execution log:

```
Made 7 question(s) for 3 topic(s): 2 rejected, 0 unchanged, 0 changed (1637 tokens).
```

**Topics after makeQuestions** (`makeQuestions()` on the sample data)

```csv
Topic,Fingerprint,Questions,Status
Photosynthesis,P48e2e777,2,"2 question(s); rejected: quote not in the notes for ""Why do leaves look green?"""
Cell respiration,Pa515c03d,2,"2 question(s); rejected: choices repeat in ""What does aerobic respiration produce?"""
The water cycle,P294bb798,3,3 question(s)
```

Execution log:

```
Made 7 question(s) for 3 topic(s): 2 rejected, 0 unchanged, 0 changed (1637 tokens).
```

**Execution log of makeQuestions** (`makeQuestions()` on the sample data)

Execution log:

```
Made 7 question(s) for 3 topic(s): 2 rejected, 0 unchanged, 0 changed (1637 tokens).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample becomes seven checked questions — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header, not in the log — locally verified in the academy simulator
- One bad answer fails one topic — locally verified in the academy simulator
- Larger: unchanged, changed, new and a duplicate — locally verified in the academy simulator
- Marking and scores — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real notes — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Topics with the same fingerprint are skipped, so a second run sends nothing and adds no questions. Marking can run any number of times.
- **data is missing:** A missing STUDY_DOC_ID stops the run before any request. Notes without headings give no topics. Empty My answer cells are not marked; anything other than A to D gets a hint.
- **a service fails:** Each topic is one request: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that topic Failed: without a fingerprint, so the next run asks again.
- **permissions:** The current spreadsheet, Google Docs (to read the notes; nothing is edited) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Creates and writes Topics, Questions, Score and AI Exchange. Setup creates one practice Doc. Sends each topic's notes to the AI service you use.
- **recovery:** Fix the Doc ID, key or model and run again. To get new questions for a changed topic, delete its old questions if you want, then clear its Fingerprint.

## Exercises

See `exercises/README.md`: Read one run; Better distractors; List the topics; Test reworded case; Point to the notes.

## AI prompts

See `prompts/README.md`: Plan ai personal study assistant for your data; Explain the ai personal study assistant code; Grow the study assistant; Debug the ai personal study assistant; Refactor the ai personal study assistant for production.

## Troubleshooting

- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete Topics, Questions, Score and AI Exchange, the practice Doc and the STUDY_DOC_ID property, and remove your key when done.

## Extension idea

**Study next.** After marking, suggest the topic to study next: the lowest score with at least two answers, with its unanswered questions listed.

- Ties go to the topic with more wrong answers.
- Topics without answers are suggested first.
- No request is made.

## Official documentation

- [Body.getParagraphs](https://developers.google.com/apps-script/reference/document/body#getParagraphs())
- [Paragraph.getHeading](https://developers.google.com/apps-script/reference/document/paragraph#getHeading())
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
