# Project 86 — Content Publishing Workflow

An editorial workflow in Google Sheets. Each content item moves through Idea, Accepted, Drafting, In review, Approved and Published. People make every decision: an editor accepts an idea, the author marks a draft ready, a reviewer approves or asks for changes, and someone publishes and pastes the URL. The script does the work that follows each decision exactly once: it copies a template into a draft document, checks a draft before review, prepares review, change and announcement emails as Gmail drafts, and records every move in a History sheet. Nothing is sent and nothing is published by the script.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/86-content-publishing-workflow/

## Application overview

**Problem.** Content teams track articles in a spreadsheet, but documents are created by hand with the wrong template, drafts reach reviewers half-written, feedback gets lost in chat, and nobody remembers to announce what was published.

**Who uses it.** Marketing, communications and documentation teams; anyone who reviews content before it goes out.

**Value.** Every item follows the same path, every move is recorded, and every message is ready for a person to check and send.

Difficulty: Advanced · Learning time: 80 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Model a workflow as stages with one allowed step from each stage.
- Let people make decisions and let the script do the follow-up work once.
- Create documents from a template and reuse a copy left by a run that stopped.
- Check content quality before it reaches a reviewer.
- Record every stage change in an append-only history.
- Prepare messages as drafts so a person always sends them.

## Required services

- SpreadsheetApp
- DriveApp
- DocumentApp
- GmailApp (drafts only)
- LockService

## Files

- `solution/Code.gs` — Stages, template copies, checks, drafts and history
- `solution/Tests.gs` — Unit tests (no copies, no drafts)
- `setup/Setup.gs` — Optional: practice folder, template and sheets
- `solution/appsscript.json` — Manifest: Docs, Drive and Gmail
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts, Google Drive and Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts, Google Drive and Google Docs.
2. Prepare the data: Run setupPublishing(): it creates a Content drafts (practice) folder, a template document and the Settings, Content and History sheets with one accepted idea; every address is your own.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Drafts Folder ID and Template Doc ID on the Settings sheet (setupPublishing fills them).
5. Script Properties: None.
6. Advanced services: None.
7. Choose **advanceAll and stageSummary (or the Publishing menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: C-1 moves to Drafting with a copy of the template; after you mark it ready and write enough, a review draft appears in Gmail Drafts; Sent stays empty.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Drafts Folder ID,folder-drafts
Template Doc ID,doc-template
Reviewer Email,editor@northwind.example
Announce To,newsletter@northwind.example
Minimum words,50
```

**Content**

```csv
ID,Title,Author,Author Email,Stage,Ready,Doc ID,Decision,Comments,Published URL,Note
C-201,Spring product guide,Ana Silva,ana@northwind.example,Idea,,,,,,
C-202,Five ways to cut shipping costs,Ben Okafor,ben@northwind.example,Accepted,,,,,,
C-203,Customer story: Cedar Co,Keiko Sato,keiko@northwind.example,Drafting,Yes,doc-203,,,,
C-204,How we test our software,Luis Ortega,luis@northwind.example,Drafting,Yes,doc-204,,,,
C-205,Office move update,Farah Haddad,farah@northwind.example,In review,Yes,doc-205,Changes requested,Add the new address and the opening date.,,Waiting for the reviewer
C-206,March newsletter,George Li,george@northwind.example,In review,Yes,doc-206,Approved,,,Waiting for the reviewer
C-207,Holiday opening hours,Maya Chen,maya@northwind.example,Approved,Yes,doc-207,Approved,,https://www.northwind.example/blog/holiday-hours,"Publish it, then paste the Published URL"
C-208,Pricing update,Omar Haddad,omar@northwind.example,Published,Yes,doc-208,Approved,,https://www.northwind.example/blog/pricing-2026,Announcement draft ready to review
```

**History**

```csv
Time,ID,From,To,Detail
2026-03-12 11:00:00,C-208,Approved,Published,https://www.northwind.example/blog/pricing-2026
```

**Content template** (Google Docs template (simulated), `data/sample-content-template.txt`)

```text
{{TITLE}}
By {{AUTHOR}}
TODO: write the article here.
```

**C-203 Customer story: Cedar Co** (Google Docs template (simulated), `data/sample-c-203-customer-story-cedar-co.txt`)

```text
Customer story: Cedar Co
By Keiko Sato
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-204 How we test our software** (Google Docs template (simulated), `data/sample-c-204-how-we-test-our-software.txt`)

```text
How we test our software
By Luis Ortega
Every release runs our automated tests first. We will explain the three levels of tests here.
```

**C-205 Office move update** (Google Docs template (simulated), `data/sample-c-205-office-move-update.txt`)

```text
Office move update
By Farah Haddad
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-206 March newsletter** (Google Docs template (simulated), `data/sample-c-206-march-newsletter.txt`)

```text
March newsletter
By George Li
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-207 Holiday opening hours** (Google Docs template (simulated), `data/sample-c-207-holiday-opening-hours.txt`)

```text
Holiday opening hours
By Maya Chen
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-208 Pricing update** (Google Docs template (simulated), `data/sample-c-208-pricing-update.txt`)

```text
Pricing update
By Omar Haddad
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-211 Team spotlight** (Google Docs template (simulated), `data/sample-c-211-team-spotlight.txt`)

```text
Team spotlight
By Dev Patel
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

**C-212 New partner programme** (Google Docs template (simulated), `data/sample-c-212-new-partner-programme.txt`)

```text
New partner programme
By Ivy Chan
Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.
```

## Expected output

**Content after advanceAll** (`advanceAll()` on the sample data)

```csv
ID,Title,Author,Author Email,Stage,Ready,Doc ID,Decision,Comments,Published URL,Note
C-201,Spring product guide,Ana Silva,ana@northwind.example,Idea,,,,,,
C-202,Five ways to cut shipping costs,Ben Okafor,ben@northwind.example,Drafting,,virtual-doc-0001,,,,"Write the draft, then set Ready to Yes"
C-203,Customer story: Cedar Co,Keiko Sato,keiko@northwind.example,In review,Yes,doc-203,,,,Waiting for the reviewer
C-204,How we test our software,Luis Ortega,luis@northwind.example,Drafting,Yes,doc-204,,,,Check: 24 words; at least 50 needed
C-205,Office move update,Farah Haddad,farah@northwind.example,Drafting,,doc-205,,Add the new address and the opening date.,,Changes requested
C-206,March newsletter,George Li,george@northwind.example,Approved,Yes,doc-206,Approved,,,"Publish it, then paste the Published URL"
C-207,Holiday opening hours,Maya Chen,maya@northwind.example,Published,Yes,doc-207,Approved,,https://www.northwind.example/blog/holiday-hours,Announcement draft ready to review
C-208,Pricing update,Omar Haddad,omar@northwind.example,Published,Yes,doc-208,Approved,,https://www.northwind.example/blog/pricing-2026,Announcement draft ready to review
```

Execution log:

```
Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.
```

**History after advanceAll** (`advanceAll()` on the sample data)

```csv
Time,ID,From,To,Detail
2026-03-12 11:00:00,C-208,Approved,Published,https://www.northwind.example/blog/pricing-2026
2026-03-16 09:00:00,C-202,Accepted,Drafting,created C-202 Five ways to cut shipping costs
2026-03-16 09:00:00,C-203,Drafting,In review,review requested
2026-03-16 09:00:00,C-205,In review,Drafting,changes requested
2026-03-16 09:00:00,C-206,In review,Approved,approved
2026-03-16 09:00:00,C-207,Approved,Published,https://www.northwind.example/blog/holiday-hours
```

Execution log:

```
Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.
```

**Execution log of advanceAll** (`advanceAll()` on the sample data)

Execution log:

```
Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Items advance — locally verified in the academy simulator
- Drafts for review, changes and announcement — locally verified in the academy simulator
- The new draft document — locally verified in the academy simulator
- A second run moves nothing — locally verified in the academy simulator
- Larger: every problem on its own row — locally verified in the academy simulator
- Invalid: a missing template — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real workflow — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each stage waits for a person's decision, so a second run moves nothing; Changes requested clears Ready and Decision; copies are found by name before creating.
- **data is missing:** A missing title, an unknown stage, an unclear decision or a plain http link is written to the Note; empty rows are skipped; missing settings stop the run before anything changes.
- **a service fails:** An error is written to that item's Note and the others continue. A copy made before a failure is reused by name on the next run. Nothing is retried automatically.
- **permissions:** The current spreadsheet, Google Docs (https://www.googleapis.com/auth/documents), Google Drive (https://www.googleapis.com/auth/drive, to copy the template) and Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts).
- **resources created or modified:** Writes Content and History, copies the template into the Drafts folder and creates Gmail drafts. It never sends, publishes, shares or deletes.
- **recovery:** Fix the setting or data and run again. Delete unwanted drafts in Gmail. To restart an item, set its Stage back and clear Doc ID; History keeps the old moves.

## Exercises

See `exercises/README.md`: Read one run; TBD counts too; The last moves; Test an approval; Tell the author.

## AI prompts

See `prompts/README.md`: Plan content publishing workflow for your data; Explain the content publishing workflow code; Grow the publishing workflow; Debug the content publishing workflow; Refactor the content publishing workflow for production.

## Troubleshooting

- **Error: No item with the given ID could be found** — Check Template Doc ID and Drafts Folder ID on the Settings sheet.
- **Check: remove TODO notes** — Delete the TODO line from the template copy before setting Ready.
- **Script function not found: advanceAll** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice folder, the template, the Gmail drafts and the Settings, Content and History sheets.

## Extension idea

**A weekly editorial digest.** Every Monday, prepare one Gmail draft to the editor listing items waiting for review, items approved but not published, and everything published last week from History.

- One draft per week.
- The lists come from Content and History.
- The draft is never sent.

## Official documentation

- [File.makeCopy](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))
- [Body.replaceText](https://developers.google.com/apps-script/reference/document/body#replaceText(String,String))
- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
