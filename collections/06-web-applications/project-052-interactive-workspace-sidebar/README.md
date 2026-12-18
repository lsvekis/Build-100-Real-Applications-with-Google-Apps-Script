# Project 52 — Interactive Google Workspace Sidebar

A Meeting Actions sidebar inside Google Sheets. Sidebar.html is the browser side: it lists open actions with an owner filter, has a form to add an action and a Done button for each one. Every button calls a server-side Apps Script function with google.script.run, waits for the answer and updates the list. The server checks every value again, because anything sent from a browser can be changed.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/52-interactive-workspace-sidebar/

## Application overview

**Problem.** Action items from meetings sit in a long sheet. People scroll, filter and type into the wrong row, nobody sees what is overdue, and new items arrive without an owner or with a date in the past.

**Who uses it.** Teams that track actions, issues or requests in a sheet, and anyone learning how browser-side JavaScript and server-side Apps Script work together.

**Value.** A focused panel next to the data: the open items, a safe way to add one and a one-click way to finish one, all checked on the server.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 24 min complete

## Learning objectives

- Show an HTML sidebar from a template with HtmlService and Ui.showSidebar().
- Separate browser-side JavaScript (in the HTML file) from server-side Apps Script (in .gs files).
- Call server functions with google.script.run, with success and failure handlers.
- Send a whole form to the server and validate every field there.
- Return only plain values to the browser: strings instead of Date objects.
- Keep the interface responsive: loading text, disabled buttons and clear messages.

## Required services

- HtmlService
- SpreadsheetApp
- Ui (sidebar)
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: shows the sidebar and answers its calls
- `solution/Sidebar.html` — Browser side: the sidebar's HTML and JavaScript (a template)
- `solution/SidebarCss.html` — Browser side: the sidebar's styles, included by Sidebar.html
- `solution/Tests.gs` — Unit tests for validation, items, IDs and sorting
- `setup/Setup.gs` — Optional: creates an Actions sheet with practice actions
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupActions() once: it creates an Actions sheet with four practice actions.
3. Add the files: Code.gs, Sidebar.html, SidebarCss.html, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **setupActions, then reload the spreadsheet and choose Actions → Open the sidebar (or run showSidebar).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: A sidebar titled Meeting actions lists the open practice actions; adding and finishing actions changes the sheet.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Actions**

```csv
ID,Action,Owner,Due,Status
A-1,Book venue,Ana,2026-03-18,Open
A-2,Send invitations,Ben,2026-03-13,Open
A-3,Order catering,Keiko,2026-03-20,Open
A-4,Print name tags,Ana,2026-03-12,Done
A-5,Confirm speakers,Ben,,Open
```

## Expected output

**The sidebar (simulated)** (`showSidebar()` on the sample data)

**What the sidebar receives from getOpenActions()** (`getOpenActions()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sidebar opens from the template — locally verified in the academy simulator
- The sidebar receives plain items, oldest first — locally verified in the academy simulator
- A good form is added with the next ID — locally verified in the academy simulator
- Bad forms are refused on the server — locally verified in the academy simulator
- Finished and unknown actions are refused — locally verified in the academy simulator
- Larger data: messy owners and statuses — locally verified in the academy simulator
- Larger data: the next ID follows the highest — locally verified in the academy simulator
- A missing sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and the menu work — locally verified in the academy simulator
- Real Sheets: the sidebar talks to the server — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Adding the same form twice creates two actions with different IDs; finishing an action twice is refused with a message.
- **data is missing:** Empty or too long actions, missing owners and past or invalid dates are refused on the server; a missing sheet gives an error the sidebar shows.
- **a service fails:** Every server error reaches the failure handler and is shown in red; the button is re-enabled so the person can try again.
- **permissions:** The current spreadsheet and the container UI (to show the sidebar).
- **resources created or modified:** Appends rows to Actions and changes Status to Done. Never deletes rows.
- **recovery:** Edit or delete a wrong row by hand; set Status back to Open to reopen an action.

## Exercises

See `exercises/README.md`: Browser or server?; Another date format; A count for the heading; Test the date rule; Only overdue.

## AI prompts

See `prompts/README.md`: Plan google sheets sidebar for your data; Explain the google sheets sidebar code; Grow the sidebar; Debug the google sheets sidebar; Refactor the google sheets sidebar for production.

## Troubleshooting

- **The sidebar shows Loading… forever** — Open the browser console (F12): a server error or a null value from a Date is the usual cause.
- **Exception: No HTML file named Sidebar was found** — Create the file with + → HTML and name it Sidebar (without .html).
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Close the sidebar, delete the Actions sheet and remove the menu if no longer needed.

## Extension idea

**Edit an action.** Add an Edit button: the sidebar fills the form with the action's values, and a server function updateAction(id, form) validates and writes them.

- Reuse validateAction().
- Refuse finished actions.
- Return the updated item as plain values.

## Official documentation

- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)
- [Class google.script.run (client-side API)](https://developers.google.com/apps-script/guides/html/reference/run)
- [HTML Service: templated HTML](https://developers.google.com/apps-script/guides/html/templates)
- [Dialogs and sidebars in Google Workspace documents](https://developers.google.com/apps-script/guides/dialogs)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
