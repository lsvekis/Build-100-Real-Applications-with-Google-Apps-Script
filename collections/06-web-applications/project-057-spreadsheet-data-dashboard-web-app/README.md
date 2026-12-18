# Project 57 — Spreadsheet-Powered Data Dashboard

A responsive sales dashboard web app built from a Sales sheet. The server reads the rows, skips invalid ones, filters by region and month, and returns ready-to-draw values: four KPI tiles (revenue, units, orders, average order) and bar charts by region, month and top product with their bar lengths in percent. The browser only draws: no totals are calculated in the page. The charts are plain HTML and CSS bars, so no chart library is needed.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/57-spreadsheet-data-dashboard-web-app/

## Application overview

**Problem.** Managers ask for the same numbers every week. Someone copies the sheet into a slide, filters by hand and makes charts that are out of date by the next meeting.

**Who uses it.** Anyone who reports totals from a sheet: sales, donations, tickets, hours, expenses.

**Value.** An always-current dashboard on a URL, with filters, that never exposes the raw spreadsheet.

Difficulty: Intermediate · Learning time: 70 min · Video: 11 min quick / 26 min complete

## Learning objectives

- Aggregate sheet data on the server into KPIs and grouped totals.
- Return chart-ready plain values: labels, formatted text and bar lengths.
- Filter on the server from values chosen in the browser.
- Draw responsive KPI tiles and bar charts with HTML and CSS only.
- Skip and count invalid rows instead of failing the whole dashboard.
- Keep presentation (browser) and calculation (server) separate.

## Required services

- HtmlService
- SpreadsheetApp
- Utilities
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: reading, filtering and totals
- `solution/Dashboard.html` — The page: filters, tiles and chart areas
- `solution/DashboardJs.html` — Browser side: draws tiles and bars
- `solution/DashboardCss.html` — Browser side: responsive grid and bar styles
- `solution/Tests.gs` — Unit tests for KPIs, groups and formatting
- `setup/Setup.gs` — Optional: creates a Sales sheet with practice orders
- `solution/appsscript.json` — Manifest: scope and web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupSales() once: it creates a Sales sheet with eight practice orders in the last three months.
3. Add the files: Code.gs, Dashboard.html, DashboardJs.html, DashboardCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Web app → open the /dev URL. Add ?region=North to open it filtered.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Four tiles and three bar charts appear; the filters change the numbers.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Only myself while testing; then Anyone within your organization for the people who need the numbers.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Only myself while testing; then Anyone within your organization for the people who need the numbers.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. getDashboardData() returns totals only, never rows, so visitors cannot see individual orders.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sales**

```csv
Date,Region,Product,Units,Revenue
2026-01-08,North,Widgets,10,500
2026-01-15,South,Gadgets,4,360
2026-01-22,East,Widgets,6,300
2026-02-03,North,Gadgets,5,450
2026-02-11,West,Widgets,12,600
2026-02-19,South,Widgets,8,400
2026-02-27,East,Cables,20,200
2026-03-02,North,Widgets,7,350
2026-03-09,West,Gadgets,3,270
2026-03-12,North,Cables,15,150
```

## Expected output

**The dashboard (simulated web app)** (`doGet()` on the sample data)

**What the page receives from getDashboardData()** (`getDashboardData()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The dashboard opens — locally verified in the academy simulator
- The page receives everything it draws — locally verified in the academy simulator
- The region filter ignores capitals — locally verified in the academy simulator
- The month filter — locally verified in the academy simulator
- No matches gives zeros and empty charts — locally verified in the academy simulator
- Larger data: bad rows are skipped and counted — locally verified in the academy simulator
- Larger data: trimmed region names merge — locally verified in the academy simulator
- ?region= is passed to the page — locally verified in the academy simulator
- A missing sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sales once — locally verified in the academy simulator
- Real deployment: phone and desktop — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Reading is safe to repeat; nothing is written.
- **data is missing:** Rows without a date or with text revenue are skipped and counted; blank names become (none); no matches gives zeros instead of errors; a missing sheet gives a clear message.
- **a service fails:** Errors reach the failure handler and replace the status line in red.
- **permissions:** Only the current spreadsheet. The web app runs as you; visitors see totals, never the spreadsheet.
- **resources created or modified:** Reads the Sales sheet only. Never writes.
- **recovery:** Fix the sheet and click Refresh.

## Exercises

See `exercises/README.md`: Who calculates?; Canadian dollars; The best region; Test the average's rounding; A product filter.

## AI prompts

See `prompts/README.md`: Plan dashboard web app for your data; Explain the dashboard web app code; Grow the dashboard; Debug the dashboard web app; Refactor the dashboard web app for production.

## Troubleshooting

- **The dashboard stays on Loading…** — Open the browser console (F12): a Date in the returned value or a server error is the usual cause.
- **N rows skipped** — Those rows have no real date or a revenue that is not a number; fix them in the sheet.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the Sales sheet if it only holds practice data.

## Extension idea

**Compare with last month.** Add a change indicator to the Revenue tile: this month versus last month, as "+12%" or "−5%", calculated on the server.

- Use the latest month in the data as "this month".
- Return the change as text.
- Show nothing when there is no previous month.

## Official documentation

- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)
- [HTML Service: best practices (load data asynchronously)](https://developers.google.com/apps-script/guides/html/best-practices#load_data_asynchronously_not_in_templates)
- [Class Utilities: formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
