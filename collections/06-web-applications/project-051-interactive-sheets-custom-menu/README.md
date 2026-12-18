# Project 51 — Interactive Google Sheets Custom Menu

A Task Tools menu for a shared task list. onOpen() adds it every time the spreadsheet opens: highlight overdue tasks, sort by due date, mark a task done by its number, show a summary, and a Settings submenu to change the highlight colour or clear it. Each item confirms what it did with a toast or an alert.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/51-interactive-sheets-custom-menu/

## Application overview

**Problem.** A team keeps its tasks in a sheet, but the same chores are done by hand every day: scanning for late items, re-sorting rows, finding a task to tick off and counting what is left. People also forget which filter or colour rule to use.

**Who uses it.** Anyone who shares a spreadsheet with people who should not need to open the script editor: team leads, coordinators, teachers and office staff.

**Value.** Everyday operations become one click in the spreadsheet's own menu bar, with clear feedback, so anyone can use them safely.

Difficulty: Intermediate · Learning time: 50 min · Video: 8 min quick / 20 min complete

## Learning objectives

- Build a custom menu in onOpen() with items, a separator and a submenu.
- Connect each menu item to a top-level function by its name.
- Ask for input with Ui.prompt() and handle OK, Cancel and wrong input.
- Give feedback with toast() and alert() so people know what happened.
- Colour and sort rows by writing whole ranges with setBackgrounds() and setValues().
- Store a per-spreadsheet setting in Document Properties.

## Required services

- SpreadsheetApp
- Ui (menus, prompts, alerts)
- PropertiesService

## Files

- `solution/Code.gs` — The menu and every menu action
- `solution/Tests.gs` — Unit tests for overdue, sorting, summary, numbers and colours
- `setup/Setup.gs` — Optional: creates a Tasks sheet with practice tasks
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupTasks() once: it creates a Tasks sheet with five practice tasks.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **setupTasks, then reload the spreadsheet; Task Tools appears in the menu bar.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Task Tools shows four items, a separator and Settings ▸ two items; Highlight overdue tasks colours the two overdue practice tasks.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Tasks**

```csv
Task #,Task,Owner,Due,Status
T-1,Send agenda,Ana,2026-03-13,Open
T-2,Book room,Ben,2026-03-19,Open
T-3,Order coffee,Ana,2026-03-15,Open
T-4,Print badges,Ben,2026-03-12,Done
T-5,Write thank-you note,,,Open
T-6,Confirm speakers,Keiko,2026-03-16,Open
T-7,Update website,Keiko,2026-03-10,open
```

## Expected output

**Highlighted overdue tasks** (`highlightOverdue()` on the sample data)

**The summary alert** (`showSummary()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Overdue tasks are highlighted and others cleared — locally verified in the academy simulator
- Sorting keeps the header and puts blanks last — locally verified in the academy simulator
- The summary alert — locally verified in the academy simulator
- Marking the same task twice says it is already done — locally verified in the academy simulator
- A colour setting is checked and used — locally verified in the academy simulator
- A wrong colour is refused — locally verified in the academy simulator
- Larger data: capitals, text dates and spaces — locally verified in the academy simulator
- A missing Tasks sheet stops with a clear message — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and the menu work — locally verified in the academy simulator
- Real Sheets: the menu appears on open — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Highlighting and sorting give the same result the second time; marking a task done twice says it is already done.
- **data is missing:** Rows without a task are ignored; a due date typed as text is never overdue; a missing Tasks sheet stops with a message that names setupTasks().
- **a service fails:** Each action reads once and writes once, so a failure leaves the sheet as it was or fully updated.
- **permissions:** The current spreadsheet and the container UI (menus, prompts and alerts). No other data is used.
- **resources created or modified:** Changes Status, row order and background colours in Tasks, and one Document Property for the colour.
- **recovery:** Clear highlights from the Settings submenu; undo (Ctrl+Z) reverses a sort or a status change.

## Exercises

See `exercises/README.md`: Read the menu; Rename the menu; Due today; Test messy statuses; Reopen a task.

## AI prompts

See `prompts/README.md`: Plan custom spreadsheet menu for your data; Explain the custom spreadsheet menu code; Grow the menu; Debug the custom spreadsheet menu; Refactor the custom spreadsheet menu for production.

## Troubleshooting

- **The menu does not appear** — Reload the spreadsheet and wait a few seconds; onOpen() only runs for people with edit access.
- **Nothing is highlighted** — The Due cells must be real dates; re-enter text dates.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Clear highlights, delete the Tasks sheet and the script's onOpen() if you no longer want the menu.

## Extension idea

**Archive finished tasks.** Add Archive done tasks to the menu: after a YES_NO confirmation, move every Done row to an Archive sheet (created if missing) and remove it from Tasks, from the bottom up.

- Ask first with ButtonSet.YES_NO.
- Append to Archive in one setValues() call.
- Toast how many rows were archived.

## Official documentation

- [Custom menus in Google Workspace](https://developers.google.com/apps-script/guides/menus)
- [Ui class](https://developers.google.com/apps-script/reference/base/ui)
- [Dialogs and sidebars (alerts and prompts)](https://developers.google.com/apps-script/guides/dialogs)
- [Simple triggers](https://developers.google.com/apps-script/guides/triggers)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
