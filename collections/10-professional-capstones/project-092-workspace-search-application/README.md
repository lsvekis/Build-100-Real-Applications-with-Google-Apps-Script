# Project 92 — Intelligent Google Workspace Search Application

A search sidebar for Google Sheets that looks through the Drive folders and Gmail labels a Sources sheet allows, and nowhere else. Each result shows its evidence, a passage copied from the file or email that contains the search words, so people can judge a result without opening it. Results are ranked by where and how often the words appear. The browser sends only the words; the server decides what may be searched. Every search is logged by words and count, and nothing is changed.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/92-workspace-search-application/

## Application overview

**Problem.** Answers are spread over policy documents, shared folders and email threads. People search each place separately, open many files to find one sentence, and sometimes search where they should not.

**Who uses it.** Teams that keep policies, guides and client email in Google Workspace and want one search with clear limits.

**Value.** One search over approved places only, the passage that matters shown at once, ranked results and a log of what was searched.

Difficulty: Advanced · Learning time: 90 min · Video: 11 min quick / 30 min complete

## Learning objectives

- Limit a search to sources an administrator allows, decided on the server.
- Build Drive and Gmail search queries from cleaned search words.
- Rank results with a simple, explainable score.
- Show evidence copied from the source instead of a generated answer.
- Render untrusted text in the browser safely, as text and not HTML.
- Log searches without copying the content that was found.

## Required services

- HtmlService
- DriveApp
- DocumentApp
- GmailApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Sources, Drive and Gmail search, ranking, evidence and log
- `solution/Search.html` — The sidebar: search box and results
- `solution/Tests.gs` — Unit tests (no Drive, no Gmail)
- `setup/Setup.gs` — Optional: creates Sources and Search Log
- `solution/appsscript.json` — Manifest: read-only scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupSearch(): it creates Sources and Search Log. Add a Drive folder ID (from the folder's URL) or a Gmail label name per row, with Allowed set to Yes.
3. Add the files: Code.gs, Search.html, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Reload the spreadsheet and choose Search → Open Workspace search (or run showSearch), then type words and press Search.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Results come only from allowed sources, each with a line of evidence and a link; the Search Log gets one row per search.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- See your Drive files (drive.readonly), see and edit your Docs (documents; DocumentApp needs it to open a Doc, the project only reads) and read your Gmail (gmail.readonly). Nothing is changed.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sources**

```csv
Kind,Source,Name,Allowed
Drive folder,virtual-folder-hr,HR policies,Yes
Gmail label,clients,Client email,Yes
Drive folder,virtual-folder-finance,Finance,No
Gmail label,personal,Personal,No
```

**Search Log**

```csv
Time,User,Words,Results
```

**Leave policy** (Google Docs template (simulated), `data/sample-leave-policy.txt`)

```text
Leave policy
Every employee has 20 days of paid vacation each year.
Parental leave: up to 18 weeks of paid parental leave for each parent.
Sick leave: tell your manager before 9:00 on the first day.
Requests go through the HR portal.
```

**Remote work policy** (Google Docs template (simulated), `data/sample-remote-work-policy.txt`)

```text
Remote work policy
You may work from home up to three days a week.
Home office equipment is covered by the expenses guide.
Days on leave do not count as remote days.
```

**Salary bands** (Google Docs template (simulated), `data/sample-salary-bands.txt`)

```text
Salary bands 2026
Parental leave is paid through payroll code PL-1.
```

**Fictional mailbox (3 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread th-cover · labels: clients
From: Sam Rivera <sam@riverside.example>
To: team@riverside.example
Date: 2026-03-12 14:00 UTC
Subject: Contoso account cover during parental leave

While I am on parental leave from April, Priya covers the Contoso account.

From: Priya Nair <priya@riverside.example>
To: team@riverside.example
Date: 2026-03-12 15:00 UTC
Subject: Re: Contoso account cover during parental leave

Thanks Sam, I have the handover notes.

=== Thread th-invoice · labels: clients
From: Ana Silva <ana@birch.example>
To: team@riverside.example
Date: 2026-03-13 10:00 UTC
Subject: Invoice 4821 question

Can you resend invoice 4821?

=== Thread th-personal · labels: personal
From: Me <me@riverside.example>
To: team@riverside.example
Date: 2026-03-11 09:00 UTC
Subject: Leave plans

My parental leave starts in April.
```

## Expected output

**The search sidebar (simulated)** (`showSearch()` on the sample data)

**Tests.gs in the simulator** (`runAllTests()` on the sample data)

Execution log:

```
PASS words are cleaned and short or common words dropped
PASS duplicates count once and at most five words are kept
PASS a query without a usable word is refused
PASS only Yes rows are allowed
PASS an unknown kind stops the search
PASS a word in the title counts 3
PASS every mention in the text counts 1
PASS the evidence is the line with the most words
8 passed, 0 failed
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- parental leave: ranked results with evidence — locally verified in the academy simulator
- Sources marked No are never searched — locally verified in the academy simulator
- A short query is refused — locally verified in the academy simulator
- A wrong kind stops the search — locally verified in the academy simulator
- Larger: Finance allowed and a second thread — locally verified in the academy simulator
- Searching changes nothing in Drive or Gmail — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real search — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Searching changes nothing in Drive or Gmail; each search adds one Search Log row.
- **data is missing:** A query without a usable word is refused before anything is searched. Rows without a Source are ignored; a wrong Kind stops the search with a message naming it. A folder or label with no matches adds nothing.
- **a service fails:** If a folder cannot be opened (for example it was deleted or you lost access), the search stops with Apps Script's error; remove or fix that Sources row.
- **permissions:** The current spreadsheet, Drive read-only, Docs (DocumentApp needs the documents scope to open a Doc; this project only reads), Gmail read-only, your email address for the Search Log, and showing a sidebar.
- **resources created or modified:** Reads the files and threads in allowed sources only, at most 20 per source. Writes only the Search Log.
- **recovery:** Fix the Sources sheet and search again. Clear Search Log rows when they are no longer needed.

## Exercises

See `exercises/README.md`: Read one search; Longer evidence; Who searches?; Test the phrase bonus; Search one kind only.

## AI prompts

See `prompts/README.md`: Plan workspace search sidebar for your data; Explain the workspace search sidebar code; Grow the search; Debug the workspace search sidebar; Refactor the workspace search sidebar for production.

## Troubleshooting

- **Type at least one word of three or more letters.** — Use longer words; common words like the and and are ignored.
- **Exception: No HTML file named Search was found** — Create the file with + → HTML and name it Search (without .html).
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Delete the Sources and Search Log sheets.

## Extension idea

**Recent first.** Add the last-updated date to each result and, when two results have the same score, show the more recent one first.

- Dates are shown as yyyy-mm-dd in the script time zone.
- Ranking by score is unchanged.
- Existing tests pass.

## Official documentation

- [Folder.searchFiles](https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String))
- [Drive search query terms](https://developers.google.com/drive/api/guides/ref-search-terms)
- [GmailApp.search](https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer))
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
