# Project 95 — AI-Assisted Learning Content Generator

A lesson studio in Google Sheets. Each Requests row asks for a lesson: topic, audience, minutes and two to five objectives. Gemini drafts an outline, worked examples, a quiz and resources to look up; code checks that the minutes add up, that every objective is quizzed, that no question repeats a choice and that no links were invented, then writes a draft Doc marked as not approved. A reviewer writes Approve or Revise with a note: approved lessons go to the Library once, and sent-back lessons are drafted again with the note.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/95-ai-learning-content-generator/

## Application overview

**Problem.** Writing a short lesson with examples and a quiz takes hours. AI can draft one in seconds, but drafts can be too long, skip objectives, repeat answers or point at links that do not exist, and nothing should reach learners before a person has checked it.

**Who uses it.** Trainers, learning designers and team leads who write short internal lessons.

**Value.** First drafts in seconds, checked for the mistakes code can catch, with a clear review step and a Library of approved lessons only.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Check a request before sending anything to an AI service.
- Ask for a lesson in a JSON schema sized to the request.
- Check in code what a schema cannot: totals, coverage, duplicates and links.
- Write a draft Doc that says clearly it is not approved.
- Run an Approve or Revise review that records each version once.
- Send reviewer notes back into the next draft.

## Required services

- Gemini API
- DocumentApp
- DriveApp
- SpreadsheetApp
- UrlFetchApp
- LockService

## Files

- `solution/Code.gs` — Request checks, drafting, lesson checks, draft Docs and reviews
- `solution/Gemini.gs` — Shared Gemini client (same as Collection 8)
- `solution/Tests.gs` — Unit tests (no Drive, no requests)
- `setup/Setup.gs` — Optional: creates Requests, Library and Audit Log
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupStudio() for Requests (with one practice request), Library and Audit Log. Create a folder for drafts and save its ID as LESSON_FOLDER_ID in Script Properties.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **generateDrafts, open the draft Doc, write Approve or Revise (with a note) in Review, then applyReviews (or the Lesson Studio menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: A DRAFT Doc with the banner appears in the folder; approved lessons appear once in the Library without DRAFT in their name; the Audit Log lists every step.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See, edit, create and delete your Drive files (drive), to create, move and rename draft Docs; nothing is shared or deleted.
- See and edit your Docs (documents), to write the drafts.
- See your email address (userinfo.email) for the Approved by column.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
Request ID,Topic,Audience,Minutes,Objectives,Status,Draft Doc ID,Version,Review,Reviewer note
L-1,Spreadsheet formulas basics,New office staff,30,"Write a SUM formula
Use relative and absolute references
Fix a #REF! error",New,,,,
L-2,Phishing awareness,All staff,20,"Spot a phishing email
Report a suspicious message",,,,,
L-3,Writing meeting notes,Team leads,120,"Record decisions and owners
Share notes within a day",New,,,,
L-4,Giving feedback,New managers,45,"Prepare specific feedback
Deliver it in private
Agree on a next step",Ready for review,virtual-doc-l4,1,Approve,
L-5,Customer service basics,Store staff,30,"Greet customers warmly
Handle a complaint calmly",Ready for review,virtual-doc-l5,1,Revise,Use examples from a retail store.
```

**Library**

```csv
Approved,Request ID,Document,URL,Version,Approved by
```

**Audit Log**

```csv
Time,Request ID,Event,Detail
2026-03-13 11:00:00,L-4,Draft v1 ready,First draft
2026-03-13 11:01:00,L-5,Draft v1 ready,First draft
```

**DRAFT L-4 v1 Giving feedback** (Google Docs template (simulated), `data/sample-draft-l-4-v1-giving-feedback.txt`)

```text
Giving feedback that helps
AI draft for review. Not approved for learners.
For New managers, 45 minutes. Version 1.
Outline
Prepare (15 min)
Deliver (20 min)
Follow up (10 min)
```

**DRAFT L-5 v1 Customer service basics** (Google Docs template (simulated), `data/sample-draft-l-5-v1-customer-service-basics.txt`)

```text
Customer service basics
AI draft for review. Not approved for learners.
For Store staff, 30 minutes. Version 1.
Outline
Greeting (10 min)
Complaints (20 min)
```

## Expected output

**Execution log of generateDrafts** (`generateDrafts()` on the sample data)

Execution log:

```
Drafts: 1 ready for review, 2 to check, 0 waiting, 0 failed (1407 tokens). Nothing reaches learners until a reviewer approves.
```

**Execution log of applyReviews** (`applyReviews()` on the sample data)

Execution log:

```
Reviews: 1 approved, 1 sent back, 0 to check (Revise needs a reviewer note). Nothing was shared or published.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- A request that fits becomes a draft Doc — locally verified in the academy simulator
- A request that cannot be met is never sent — locally verified in the academy simulator
- A sent-back lesson is drafted again with the note — locally verified in the academy simulator
- Reviews are applied once — locally verified in the academy simulator
- A stopped run does not duplicate the Library — locally verified in the academy simulator
- A lesson that breaks the rules is not written — locally verified in the academy simulator
- The key is a header and never logged — locally verified in the academy simulator
- Larger requests are checked — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real studio — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Generate drafts only picks new, waiting, failed and sent-back rows, and reuses a Doc with the same name; Apply reviews only reads Ready for review rows and records each request and version in the Library once.
- **data is missing:** Requests without a topic, with minutes outside 10 to 90, with fewer than 2 or more than 5 objectives, or a new version without a note are marked Check and never sent. Missing LESSON_FOLDER_ID stops the run with a message.
- **a service fails:** A failed request (after one retry for 429/5xx) or an answer that breaks the schema becomes Failed with the reason; the next run asks again, which is safe. Lessons that break the rules become Check with the reasons.
- **permissions:** The current spreadsheet, Drive (create and move draft Docs, rename approved ones), Docs (write drafts), your email address for the Library, and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Creates draft Docs in your drafts folder and writes Requests, Library, Audit Log and AI Exchange. Sends the request (topic, audience, minutes, objectives, reviewer note) to the AI service you use. Nothing is shared, published or deleted.
- **recovery:** Set a row's Status back to New to draft it again. Delete unwanted drafts yourself; the Library keeps the approved versions.

## Exercises

See `exercises/README.md`: Read the run; A stronger banner; List the Library; Test www. links; A reading level.

## AI prompts

See `prompts/README.md`: Plan ai lesson studio for your data; Explain the ai lesson studio code; Grow the studio; Debug the ai lesson studio; Refactor the ai lesson studio for production.

## Troubleshooting

- **Add LESSON_FOLDER_ID in Script Properties** — Copy the folder ID from the folder's URL (the part after /folders/) into Script Properties.
- **Check: the outline adds up to … minutes, not …** — The draft did not fit the request. Set Status back to New to draft it again, or adjust the minutes.
- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the draft Docs you made, clear Requests, Library and Audit Log rows, delete AI Exchange, and remove your key from Script Properties when done.

## Extension idea

**A quiz form from an approved lesson.** Add makeQuizForm(id): for an Approved lesson, create a Google Form with the quiz questions as multiple-choice items, store the form ID in a new Library column, and never publish or share it.

- Only Approved lessons.
- One form per request and version.
- Existing tests pass.

## Official documentation

- [DocumentApp.create](https://developers.google.com/apps-script/reference/document/document-app#create(String))
- [File.moveTo](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
