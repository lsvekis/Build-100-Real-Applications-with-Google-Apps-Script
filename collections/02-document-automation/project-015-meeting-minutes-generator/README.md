# Project 15 — Meeting Minutes Generator

Turn structured meeting notes in a sheet into formatted Google Docs minutes: classify each note as discussion, decision or action, build bulleted and numbered sections and an action-item table sorted by due date, and append every new action item to a tracking sheet.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/15-meeting-minutes-generator/

## Application overview

**Problem.** After each meeting someone rewrites rough notes into minutes, copies action items into a tracker by hand and forgets who owns what. Decisions get buried in paragraphs and action items without owners or dates disappear.

**Who uses it.** Team leads, project managers, committee secretaries and anyone who writes minutes.

**Value.** Minutes look the same every time, decisions are numbered, and every action item lands in one tracker with an owner and a due date, or is clearly marked Unassigned.

Difficulty: Beginner · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Classify text with a column value or a prefix, with a clear order of precedence.
- Group rows from one sheet by a key that links to another sheet.
- Build a whole document in code: title, headings, bulleted and numbered lists and a table.
- Sort records by date with records that have no date placed last.
- Append new rows below existing ones without overwriting them.
- Keep reruns safe so minutes and action items are never duplicated.

## Required services

- DocumentApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Note classification, minutes documents, action tracker
- `solution/Tests.gs` — Unit tests for classification, grouping and sorting
- `setup/Setup.gs` — Optional: creates the Meetings, Notes and Action Items sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs.
2. Prepare the data: Run setupMinutes() once: it creates the Meetings, Notes and Action Items sheets with sample data.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. Minutes are created in My Drive; no template or folder IDs are needed.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **generateMinutes** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs access. Read the list before you allow it.
9. Verify: Two minutes documents appear in My Drive; Meetings shows Created and links; Action Items has the new rows.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Meetings**

```csv
Meeting ID,Title,Date,Attendees,Status,Minutes URL
M-101,Weekly Product Sync,2026-03-16,"Ana Silva, Ben Okafor, Cara Nguyen",,
M-102,Budget Review,2026-03-17,Dev Patel; Eve Martin,,
M-103,Hiring Plan,2026-03-18,"Ana Silva, Fay Ortiz",,
M-100,Project Kickoff,2026-03-09,"Ana Silva, Ben Okafor",Created,virtual://docs/earlier-kickoff
```

**Notes**

```csv
Meeting ID,Type,Text,Owner,Due
M-101,Discussion,Release 2.3 is on track for April.,,
M-101,Decision,Move the beta to March 30.,,
M-101,Action,Update the release notes,Ben Okafor,2026-03-20
M-101,,Action: Book the demo room,Cara Nguyen,2026-03-19
M-101,,Customers asked for CSV export.,,
M-102,Discussion,Travel costs are 12% over plan.,,
M-102,,Decision: Freeze new travel until April.,,
M-102,Action,Send the revised forecast,Eve Martin,2026-03-24
M-102,Action,Review vendor contracts,,
```

**Action Items**

```csv
Meeting ID,Action,Owner,Due,Status
M-100,Draft the project charter,Ana Silva,2026-03-13,Done
```

## Expected output

**Minutes for Weekly Product Sync (simulated Google Doc)** (`generateMinutes()` on the sample data)

Document **Minutes - Weekly Product Sync - 2026-03-16** (Google Docs, in My Drive):

```text
Weekly Product Sync
Date: Monday, March 16, 2026 · Attendees: Ana Silva, Ben Okafor, Cara Nguyen
Discussion
Release 2.3 is on track for April.
Customers asked for CSV export.
Decisions
Move the beta to March 30.
Action items
Action	Owner	Due
Book the demo room	Cara Nguyen	Mar 19
Update the release notes	Ben Okafor	Mar 20
```

Execution log:

```
Created 2, skipped 1, already created 1 · 4 action items
```

**Minutes for Budget Review** (`generateMinutes()` on the sample data)

Document **Minutes - Budget Review - 2026-03-17** (Google Docs, in My Drive):

```text
Budget Review
Date: Tuesday, March 17, 2026 · Attendees: Dev Patel, Eve Martin
Discussion
Travel costs are 12% over plan.
Decisions
Freeze new travel until April.
Action items
Action	Owner	Due
Send the revised forecast	Eve Martin	Mar 24
Review vendor contracts	Unassigned	No date
```

Execution log:

```
Created 2, skipped 1, already created 1 · 4 action items
```

**Action Items after the run** (`generateMinutes()` on the sample data)

```csv
Meeting ID,Action,Owner,Due,Status
M-100,Draft the project charter,Ana Silva,2026-03-13,Done
M-101,Book the demo room,Cara Nguyen,2026-03-19,Open
M-101,Update the release notes,Ben Okafor,2026-03-20,Open
M-102,Send the revised forecast,Eve Martin,2026-03-24,Open
M-102,Review vendor contracts,Unassigned,,Open
```

Execution log:

```
Created 2, skipped 1, already created 1 · 4 action items
```

**Execution log** (`generateMinutes()` on the sample data)

Execution log:

```
Created 2, skipped 1, already created 1 · 4 action items
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Weekly Product Sync minutes have the exact expected text — locally verified in the academy simulator
- Budget Review: Unassigned and No date, listed last — locally verified in the academy simulator
- Document structure: title, headings and list types — locally verified in the academy simulator
- Action items are appended below existing rows — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice adds nothing — locally verified in the academy simulator
- The action table header is shaded — locally verified in the academy simulator
- Larger data: blank row, missing ID, text date, trimmed IDs and prefixes in any case — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sheets once — locally verified in the academy simulator
- Real Docs: headings, lists and table — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Created meetings are skipped, so no minutes or action items are duplicated (test t6).
- **data is missing:** Missing sheets or columns stop the run. Meetings with no ID, an invalid date or no notes are skipped with the reason in Status. Actions without an owner or due date get Unassigned and No date.
- **a service fails:** If a run stops part-way, minutes already created exist in My Drive but Status and the tracker are not written yet; the next run would create them again. Check My Drive before rerunning.
- **permissions:** Spreadsheets and Google Docs access. It never deletes, shares or emails documents.
- **resources created or modified:** Creates one Google Doc per new meeting in My Drive, writes Status and Minutes URL, and appends rows to Action Items.
- **recovery:** Fix the data named in Status and run again. To recreate minutes, clear Status and remove the matching rows from Action Items first.

## Exercises

See `exercises/README.md`: Read the minutes generator; A friendlier placeholder owner; A source line; Test an upper-case prefix; Owner summary.

## AI prompts

See `prompts/README.md`: Plan meeting minutes generator for your data; Explain the meeting minutes generator code; More minutes sections; Debug the meeting minutes generator; Refactor the meeting minutes generator for production.

## Troubleshooting

- **Status says Skipped: no notes** — The Meeting ID in Notes must match Meetings exactly.
- **An action shows as discussion** — Set Type to Action, or start the text with Action: (any case).
- **Action items appear twice** — Do not clear Status unless you also remove the matching tracker rows.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: generateMinutes** — Save the project (Ctrl+S / Cmd+S) and choose generateMinutes in the function menu before clicking Run.

## Reset

Clear Status and Minutes URL in Meetings and delete the new rows in Action Items to start again. The script never deletes documents.

## Extension idea

**Weekly action digest document.** Create one "Action digest - <week>" document listing every Open action item grouped by owner, with overdue items marked.

- One heading per owner, sorted by name.
- A list of their open actions with due dates.
- Items due before today are marked Overdue.
- Running twice in the same week updates the same document instead of creating another.

## Official documentation

- [DocumentApp.create()](https://developers.google.com/apps-script/reference/document/document-app#create(String))
- [Body.appendTable()](https://developers.google.com/apps-script/reference/document/body#appendTable(String[][]))
- [Body.appendListItem()](https://developers.google.com/apps-script/reference/document/body#appendListItem(String))
- [Sheet.getLastRow()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
