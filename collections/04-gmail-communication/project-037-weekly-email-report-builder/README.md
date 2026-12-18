# Project 37 — Automated Weekly Email Report Builder

A weekly sales report that writes itself: last week's rows are totalled, compared with the week before, broken down by region with a top rep, and turned into a Gmail draft with a plain-text and an HTML version. One draft per week, logged, and never sent automatically; an optional Monday trigger prepares it before you start work.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/37-weekly-email-report-builder/

## Application overview

**Problem.** Every Monday someone copies numbers from the sales sheet into an email, recalculates totals, forgets the cancelled orders and sends a slightly different format each week.

**Who uses it.** Team leads, sales managers, office managers and anyone who sends a regular numbers email.

**Value.** The same correct report every week, ready in Drafts on Monday morning, so the only manual step is reading it and clicking Send.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Work out last week's Monday-to-Monday range in the spreadsheet's time zone.
- Summarise rows: count, total, cancelled, groups and a top performer.
- Compare with the previous week as a rounded percentage.
- Build a plain-text and an escaped HTML version of the same report.
- Create one draft per week with htmlBody and log it.
- Schedule the draft with a time-driven trigger that is installed once.

## Required services

- GmailApp
- SpreadsheetApp
- Utilities
- ScriptApp (trigger, real Apps Script only)

## Files

- `solution/Code.gs` — Week range, summary, text and HTML, and the draft
- `solution/Triggers.gs` — Install or remove the Monday trigger (real Apps Script only)
- `solution/Tests.gs` — Unit tests for weeks, sums, money and escaping
- `setup/Setup.gs` — Optional: creates the three sheets
- `solution/appsscript.json` — Manifest: time zone, V8 and the three scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupWeeklyReport() once: it creates Sales, Report Settings (with your own address in Recipients) and Report Log. Paste or type a few weeks of sales rows with real dates.
3. Add the files: Code.gs, Triggers.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewWeeklyReport, then createWeeklyReportDraft (or use the Weekly Report menu after reloading). Run installWeeklyTrigger once to create the draft every Monday at 7 a.m.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Report Preview shows the text; Gmail Drafts has the report with a region table; Report Log has one row for the week.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the Monday trigger in Triggers.gs.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sales**

```csv
Date,Region,Rep,Product,Amount,Status
2026-03-02,East,Ana,Widget,1200,Paid
2026-03-04,West,Ben,Gadget,800,Paid
2026-03-06,East,Ana,Gadget,400,Paid
2026-03-08,North,Cara,Widget,600,Paid
2026-03-09,East,Ana,Widget,1500,Paid
2026-03-10,West,Ben,Widget,900,Paid
2026-03-11,North,Cara,Gadget,450.5,Paid
2026-03-12,East,Dev,Gadget,700,Paid
2026-03-12,West,Ben,Gadget,300,Cancelled
2026-03-13,West,Ben,Service,650,Paid
2026-03-15,North,Cara,Widget,250,Paid
2026-03-16,East,Ana,Widget,999,Paid
```

**Report Settings**

```csv
Setting,Value
Recipients,"team@northwind.example, manager@northwind.example"
Subject,Weekly sales — week of {{Week}}
Greeting,"Hi team,"
Skip Empty Weeks,Yes
Week Of,
```

**Report Log**

```csv
Week,Draft ID,Created At,Total
2026-03-02,r-0042,2026-03-09,3000
```

## Expected output

**Report Preview after previewWeeklyReport** (`previewWeeklyReport()` on the sample data)

```csv
Subject: Weekly sales — week of 2026-03-09
"Hi team,"

Here is the sales summary for Monday 9 March to Sunday 15 March 2026.

"Total sales: $4,450.50 from 6 orders (+48.4% vs the previous week)."
Cancelled orders not counted: 1.

By region:
"- East: $2,200.00 (2 orders)"
"- West: $1,550.00 (2 orders)"
- North: $700.50 (2 orders)

"Top rep: Ben ($1,550.00)."

This draft was prepared by Apps Script from the Sales sheet. Please check it before sending.
```

Execution log:

```
Preview for the week of 2026-03-09: 6 orders, $4,450.50. No draft was created.
```

**Execution log of createWeeklyReportDraft** (`createWeeklyReportDraft()` on the sample data)

Execution log:

```
Created draft r-0101 to team@northwind.example, manager@northwind.example for the week of 2026-03-09. Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview has the right text — locally verified in the academy simulator
- The draft has both bodies and is logged — locally verified in the academy simulator
- One draft per week — locally verified in the academy simulator
- A bad recipient stops the run — locally verified in the academy simulator
- Week Of must be a Monday — locally verified in the academy simulator
- Larger data: big numbers, refunds, messy status, notes, HTML characters — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: the draft and the Monday trigger — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The week is looked up in Report Log first; a second run creates nothing and says which draft exists.
- **data is missing:** Missing sheets, wrong headers, empty or wrong Recipients and a Week Of that is not a Monday stop the run with a message; rows without a real date are ignored; an empty week is skipped when Skip Empty Weeks is Yes.
- **a service fails:** If Gmail fails, no log row is written, so the next run tries again.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/) to create drafts, and, for the trigger, https://www.googleapis.com/auth/script.scriptapp.
- **resources created or modified:** Writes Report Preview and Report Log and creates one draft per week. Never sends or deletes.
- **recovery:** Delete a wrong draft in Gmail and the week's row in Report Log, fix the data and run again.

## Exercises

See `exercises/README.md`: Read the report; Euros; Average order value; Test a Sunday; Copy the finance team.

## AI prompts

See `prompts/README.md`: Plan weekly email report for your data; Explain the weekly email report code; Grow the weekly report; Debug the weekly email report; Refactor the weekly email report for production.

## Troubleshooting

- **The report says there were no sales** — The Date column must hold real dates (right-aligned), not text, and last week means Monday to Sunday before today.
- **A second draft is not created** — That is on purpose: delete the week's row in Report Log to make a new draft.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewWeeklyReport, then createWeeklyReportDraft (or use the Weekly Report menu after reloading). Run installWeeklyTrigger once to create the draft every Monday at 7 a.m.** — Save the project (Ctrl+S / Cmd+S) and choose previewWeeklyReport, then createWeeklyReportDraft (or use the Weekly Report menu after reloading). Run installWeeklyTrigger once to create the draft every Monday at 7 a.m. in the function menu before clicking Run.

## Reset

Delete the practice drafts in Gmail, clear Report Log below the header and run removeWeeklyTrigger if you installed the trigger.

## Extension idea

**A four-week trend.** Add a small section with the totals of the last four weeks, oldest first, as text and as a simple HTML bar made of coloured cells, so readers see the direction at a glance.

- Four totals from summarize() with four ranges.
- Bars scale to the largest week.
- Weeks with no sales show 0.
- Still one draft per week.

## Official documentation

- [GmailApp.createDraft() with options](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object))
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
