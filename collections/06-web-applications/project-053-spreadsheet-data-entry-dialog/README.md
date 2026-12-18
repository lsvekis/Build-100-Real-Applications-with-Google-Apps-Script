# Project 53 — Spreadsheet Data Entry Dialog

A modal data entry dialog for an Expenses sheet. Dialog.html is a form whose category list comes from a Categories sheet through a template. The browser checks for empty fields as a convenience; the server checks every rule again (dates, allowed categories, amounts, receipts, duplicates) before appending one clean row. Save and add another keeps the dialog open; Save and close closes it with google.script.host.close().

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/53-spreadsheet-data-entry-dialog/

## Application overview

**Problem.** People type expense claims straight into the sheet: dates as text, amounts with commas, categories that do not exist, missing receipts and the same lunch entered twice. Every month someone cleans it up by hand.

**Who uses it.** Anyone who collects structured records in a sheet: expenses, visits, incidents, orders, time entries.

**Value.** One form that only lets correct, complete rows into the sheet, with clear messages instead of silent mistakes.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 24 min complete

## Learning objectives

- Open a modal dialog from a template with Ui.showModalDialog() and set its size.
- Fill a select list from a sheet with a scriptlet loop, safely escaped with <?= ?>.
- Separate a quick browser-side check from the complete server-side validation.
- Validate dates, numbers, allowed values and dependent rules (a receipt over a limit) on the server.
- Refuse duplicate records before writing.
- Close the dialog from the browser with google.script.host.close().

## Required services

- HtmlService
- SpreadsheetApp
- Ui (modal dialog)
- Session
- google.script.run and google.script.host (browser side)

## Files

- `solution/Code.gs` — Server side: opens the dialog, validates and saves
- `solution/Dialog.html` — Browser side: the form and its JavaScript (a template)
- `solution/DialogCss.html` — Browser side: the dialog's styles
- `solution/Tests.gs` — Unit tests for validation and duplicates
- `setup/Setup.gs` — Optional: creates the Categories and Expenses sheets
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupExpenses() once: it creates the Categories sheet (five categories) and an empty Expenses sheet.
3. Add the files: Code.gs, Dialog.html, DialogCss.html, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **setupExpenses, then reload the spreadsheet and choose Expenses → New expense… (or run showEntryDialog).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: A dialog titled New expense opens; valid claims appear as new rows; invalid ones get messages.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Expenses**

```csv
Date,Employee,Category,Amount,Description,Receipt,Entered by
2026-03-02,Ana Silva,Travel,184.2,Train to Montreal,Yes,ana@example.com
2026-03-05,Ben Okafor,Meals,38.75,Team lunch,No,ben@example.com
2026-03-10,Keiko Tanaka,Software,29.99,Diagram tool (monthly),Yes,keiko@example.com
```

**Categories**

```csv
Category
Travel
Meals
Supplies
Software
Training
```

## Expected output

**The dialog (simulated)** (`showEntryDialog()` on the sample data)

**The categories the template receives** (`getCategories()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The dialog opens from the template — locally verified in the academy simulator
- A good form becomes one clean row — locally verified in the academy simulator
- The receipt rule is enforced on the server — locally verified in the academy simulator
- Categories must come from the list — locally verified in the academy simulator
- Duplicates are refused — locally verified in the academy simulator
- Larger data: tidy categories and a lower-case duplicate — locally verified in the academy simulator
- Larger data: " ben okafor " still counts as a duplicate — locally verified in the academy simulator
- A missing Categories sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and the menu work — locally verified in the academy simulator
- Real Sheets: the dialog saves rows — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Submitting the same claim twice is refused as a duplicate; Save and add another clears the form so it is not sent again by accident.
- **data is missing:** Empty fields are reported in the browser and again by the server; wrong formats, unknown categories and missing receipts are refused with messages.
- **a service fails:** Every server error reaches the failure handler and is shown in red; the buttons are re-enabled.
- **permissions:** The current spreadsheet, the container UI (to show the dialog) and your email address (userinfo.email, for Session.getActiveUser()).
- **resources created or modified:** Appends one row to Expenses per save. Never edits or deletes existing rows.
- **recovery:** Delete a wrong row by hand; change Categories to change the list.

## Exercises

See `exercises/README.md`: Browser or server?; Thirty days; Suggest employees; Test the description limit; Confirm a real duplicate.

## AI prompts

See `prompts/README.md`: Plan google sheets data entry dialog for your data; Explain the google sheets data entry dialog code; Grow the dialog; Debug the google sheets data entry dialog; Refactor the google sheets data entry dialog for production.

## Troubleshooting

- **The Category list is empty** — Check that Categories has names in column A below the header.
- **Entered by is empty** — Session.getActiveUser() can return an empty email for some account types; the claim is still saved.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Delete the rows you added, or delete the Expenses and Categories sheets.

## Extension idea

**Edit the selected claim.** Add a menu item Edit selected claim: the dialog opens with the values of the selected row, and updateExpense(row, form) validates and writes them back.

- Reuse validateExpense().
- Pass the row number to the template.
- Ignore the row itself in the duplicate check.

## Official documentation

- [Dialogs and sidebars in Google Workspace documents](https://developers.google.com/apps-script/guides/dialogs)
- [HTML Service: templated HTML](https://developers.google.com/apps-script/guides/html/templates)
- [Class google.script.host (client-side API)](https://developers.google.com/apps-script/guides/html/reference/host)
- [HTML Service: communicate with server functions (forms)](https://developers.google.com/apps-script/guides/html/communication#forms)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
