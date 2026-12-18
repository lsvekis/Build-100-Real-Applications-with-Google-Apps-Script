# Project 10 — Spreadsheet Operations Management Dashboard

Bring everything from Collection 1 together: combine an Orders sheet and a Tickets sheet into one Dashboard with revenue against a target, order and ticket metrics, revenue by region, color-coded statuses and a Data Issues list, driven from a custom Operations menu with settings stored in Script Properties.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/10-spreadsheet-operations-dashboard/

## Application overview

**Problem.** Operations data lives in separate sheets kept by different people. Every Monday someone copies numbers into a summary by hand, misses the cancelled orders, doesn't notice the oldest open ticket and never finds the typo in a status.

**Who uses it.** Operations, sales and support leads, small business owners and office managers who report on more than one list.

**Value.** One menu click rebuilds the whole dashboard from the source sheets, applies the same rules every time, shows which rows have problems and remembers the target and the last refresh without anyone editing code.

Difficulty: Intermediate · Learning time: 80 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Add a custom menu with onOpen() and connect menu items to functions.
- Store user settings and state in Script Properties instead of in code.
- Combine two datasets into one set of metrics with a pure function.
- Validate every source row and report problems with their sheet and row number.
- Lay out a dashboard in blocks and color its statuses.
- Prevent overlapping runs with LockService and release the lock in finally.
- Ask for and validate input with Ui.prompt() and Ui.alert().

## Required services

- SpreadsheetApp
- PropertiesService
- LockService
- Utilities

## Files

- `solution/Code.gs` — Configuration, menu, refresh, the pure buildDashboard(), dialogs and writers
- `solution/Tests.gs` — Unit tests for revenue, tickets and data issues
- `setup/Setup.gs` — Optional: creates the two source sheets with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create Orders and Tickets sheets and paste the sample CSVs into A1, or run setupOperations from Setup.gs. Change the dates to the current month in a real spreadsheet.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: Optional. REVENUE_TARGET is set from Operations → Set revenue target… (default 10000); LAST_REFRESH is written by each refresh. Both appear in Project Settings → Script Properties.
6. Advanced services: None.
7. Choose **onOpen** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Reload the spreadsheet: the Operations menu appears. Choose Operations → Refresh dashboard; the Dashboard and Data Issues sheets appear and a toast confirms the refresh.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid`, `noTickets` (one CSV per sheet, plus JSON).

**Orders**

```csv
Order ID,Date,Customer,Region,Amount,Status
O-0999,2026-02-27,Birch Ltd,West,1800,Shipped
O-1001,2026-03-02,Acme Co,East,2400,Shipped
O-1002,2026-03-04,Birch Ltd,West,1250,Shipped
O-1003,2026-03-05,Cobalt Inc,East,980,Cancelled
O-1004,2026-03-09,Delta LLC,North,3100,Processing
O-1005,2026-03-11,Acme Co,East,1500,Shipped
O-1006,2026-03-13,Echo Group,West,,Processing
O-1007,2026-03-14,Fjord AS,North,760,Shiped
```

**Tickets**

```csv
Ticket ID,Opened,Customer,Priority,Status
T-501,2026-03-03,Acme Co,High,Open
T-502,2026-03-08,Birch Ltd,Low,Closed
T-503,2026-03-10,Delta LLC,Medium,Open
T-504,2026-03-12,Echo Group,High,In progress
T-505,2026-03-15,Cobalt Inc,Urgent,Open
```

## Expected output

**Dashboard metrics (A3:C13)** (`refreshDashboard()` on the sample data)

```csv
Operations Dashboard,Refreshed 2026-03-16 09:00,,,,
,,,,,
Metric,Value,Status,,Region,Revenue
Revenue this month,8250,Behind,,East,3900
Target,10000,,,North,3100
% of target,82.5,,,West,1250
Orders this month,4,,,,
Average order value,2062.5,,,,
Orders processing,1,,,,
Open tickets,3,,,,
High priority open,2,Attention,,,
Oldest open ticket (days),13,Overdue,,,
Data issues,3,Review,,,
```

Execution log:

```
{"revenue":8250,"target":10000,"openTickets":3,"issues":3}
```

**Revenue by region (E3:F6)** (`refreshDashboard()` on the sample data)

```csv
Operations Dashboard,Refreshed 2026-03-16 09:00,,,,
,,,,,
Metric,Value,Status,,Region,Revenue
Revenue this month,8250,Behind,,East,3900
Target,10000,,,North,3100
% of target,82.5,,,West,1250
Orders this month,4,,,,
Average order value,2062.5,,,,
Orders processing,1,,,,
Open tickets,3,,,,
High priority open,2,Attention,,,
Oldest open ticket (days),13,Overdue,,,
Data issues,3,Review,,,
```

Execution log:

```
{"revenue":8250,"target":10000,"openTickets":3,"issues":3}
```

**Data Issues sheet** (`refreshDashboard()` on the sample data)

```csv
Sheet,Row,Problem
Orders,8,Amount is not a positive number
Orders,9,Unknown status: Shiped
Tickets,6,Unknown priority: Urgent
```

Execution log:

```
{"revenue":8250,"target":10000,"openTickets":3,"issues":3}
```

**Execution log** (`refreshDashboard()` on the sample data)

Execution log:

```
{"revenue":8250,"target":10000,"openTickets":3,"issues":3}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected metrics — locally verified in the academy simulator
- Regions, data issues and log — locally verified in the academy simulator
- onOpen adds the Operations menu — locally verified in the academy simulator
- Refresh saves LAST_REFRESH, colors statuses and shows a toast — locally verified in the academy simulator
- The target property is used — locally verified in the academy simulator
- setRevenueTarget validates input — locally verified in the academy simulator
- Cancel leaves the target unchanged — locally verified in the academy simulator
- Invalid rows only: every row is an issue — locally verified in the academy simulator
- Missing Orders sheet stops with a clear error and releases the lock — locally verified in the academy simulator
- Larger dataset and repeated runs — locally verified in the academy simulator
- No tickets: zero open, oldest 0 — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup does not overwrite existing sheets — locally verified in the academy simulator
- Real Sheets: menu, dialogs and properties — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Dashboard and Data Issues are cleared and rebuilt each run (tests t10 and t4).
- **data is missing:** Missing sheets stop the run (and the lock is released). Bad rows are listed on Data Issues. No orders gives zero revenue and a blank average; no tickets gives zeros.
- **a service fails:** Sources are never written. The lock prevents overlapping refreshes; if a run fails half-way, run it again.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc). Properties and locks need no extra scopes.
- **resources created or modified:** Creates or rewrites Dashboard and Data Issues; writes REVENUE_TARGET (when set) and LAST_REFRESH to Script Properties.
- **recovery:** Fix the rows listed on Data Issues and refresh. Delete the properties to return to the default target.

## Exercises

See `exercises/README.md`: Read the dashboard; Add a Close status; Count customers; Test In progress tickets; Keep a history.

## AI prompts

See `prompts/README.md`: Plan operations dashboard for your data; Explain the operations dashboard code; History, months and charts; Debug the operations dashboard; Refactor the operations dashboard for production.

## Troubleshooting

- **No Operations menu** — Reload the spreadsheet, or run onOpen once from the editor. Simple triggers do not run for view-only users.
- **Script function not found: …** — The second argument of addItem() must match a function name exactly.
- **Revenue is 0 in a real spreadsheet** — The sample dates are March 2026. Change them to the current month.
- **Script function not found: onOpen** — Save the project (Ctrl+S / Cmd+S) and choose onOpen in the function menu before clicking Run.

## Reset

Delete Dashboard and Data Issues, and remove REVENUE_TARGET and LAST_REFRESH in Project Settings → Script Properties. Orders and Tickets are never changed.

## Extension idea

**Daily history and a revenue chart.** Record a snapshot every morning with a time-driven trigger, and add a chart of revenue by region to the Dashboard.

- saveSnapshot() appends Time, Revenue, Open tickets and Data issues to History.
- installDailyTrigger() creates one time-driven trigger at 7:00 and never a duplicate.
- A column chart of the region block is created once and updated on refresh.
- The menu gets Save snapshot and Install daily snapshot items.

## Official documentation

- [Custom menus in Google Workspace](https://developers.google.com/apps-script/guides/menus)
- [Simple triggers (onOpen)](https://developers.google.com/apps-script/guides/triggers)
- [Properties service](https://developers.google.com/apps-script/guides/properties)
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Dialogs and sidebars (Ui.prompt)](https://developers.google.com/apps-script/guides/dialogs)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
