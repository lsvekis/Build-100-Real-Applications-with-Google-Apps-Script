# Project 55 — Spreadsheet-Powered Contact Management Application

A contact manager web app on top of a Contacts sheet. The page searches as you type, lists the matching contacts and has one form for adding and editing. The server tidies every field, refuses invalid emails and phones, refuses an email that another contact already uses, and writes under a script lock so two people saving at once cannot take the same ID. Private helpers end in an underscore so the browser cannot call them.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/55-contact-management-web-app/

## Application overview

**Problem.** A shared contact sheet collects duplicates, emails in capitals, phone numbers with letters and rows edited halfway. People with view access to the sheet also see columns they should not change.

**Who uses it.** Small teams that keep clients, suppliers, volunteers or members in a sheet and want a simple, safe way to search and edit them.

**Value.** A search-and-edit app that keeps the sheet tidy and unique, with server-side rules no visitor can skip.

Difficulty: Intermediate · Learning time: 75 min · Video: 12 min quick / 28 min complete

## Learning objectives

- Build a single-page web app that loads its data with google.script.run after the page opens.
- Use one form and one server function for both adding and editing records.
- Validate, normalize and de-duplicate data on the server.
- Protect writes with LockService so simultaneous saves cannot collide.
- Keep helper functions private with a trailing underscore.
- Search across several columns with every word required.

## Required services

- HtmlService
- SpreadsheetApp
- LockService
- Utilities
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: search, validation, locking and writes
- `solution/App.html` — The page: search, list and form
- `solution/AppJs.html` — Browser side: JavaScript for searching, editing and saving
- `solution/AppCss.html` — Browser side: styles (two columns on wide screens)
- `solution/Tests.gs` — Unit tests for validation, tags, search and IDs
- `setup/Setup.gs` — Optional: creates a Contacts sheet with practice contacts
- `solution/appsscript.json` — Manifest: scope and web app settings (only myself)
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupContacts() once: it creates a Contacts sheet with three practice contacts at example addresses.
3. Add the files: Code.gs, App.html, AppJs.html, AppCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Web app → open the /dev URL. Add ?q=client to start with a search.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: The practice contacts are listed; searching, adding and editing change the sheet; a used email is refused.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Only myself. Contacts are personal data: widen access to Anyone within your organization only for the people who need it.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Only myself. Contacts are personal data: widen access to Anyone within your organization only for the people who need it.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. listContacts() returns every contact to anyone who can open the app, so access is the real privacy control.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Contacts**

```csv
ID,Name,Email,Phone,Company,Tags,Updated
C-1,Ana Silva,ana.silva@example.com,416-555-0101,Northwind,client,2026-03-02
C-2,Ben Okafor,ben@contoso.example,,Contoso,supplier,2026-02-20
C-3,Keiko Tanaka,keiko.t@example.org,647 555 0199,Fabrikam,"client, vip",2026-03-10
C-4,Dana Roy,dana.roy@example.com,,,partner,2026-01-15
```

## Expected output

**The app (simulated web app)** (`doGet()` on the sample data)

**What the page receives from listContacts()** (`listContacts()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The app opens — locally verified in the academy simulator
- The page receives every contact, sorted — locally verified in the academy simulator
- Search needs every word — locally verified in the academy simulator
- A new contact is tidied and gets the next ID — locally verified in the academy simulator
- An edit changes only its row — locally verified in the academy simulator
- A used email is refused in any capitals — locally verified in the academy simulator
- Larger data: rows without an ID or name are skipped — locally verified in the academy simulator
- Larger data: the next ID follows the highest — locally verified in the academy simulator
- A missing sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the contacts once — locally verified in the academy simulator
- Real deployment: search, add and edit — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Saving the same new contact twice is refused the second time (same email); saving the same edit twice simply writes the same values.
- **data is missing:** Missing or invalid names, emails and phones are refused with messages; rows without an ID or a name are skipped in the list; a missing sheet gives a clear error.
- **a service fails:** If the lock cannot be taken in 10 seconds waitLock() throws and the page shows the error; nothing is written.
- **permissions:** Only the current spreadsheet. The web app runs as you; visitors never get access to the spreadsheet itself.
- **resources created or modified:** Appends rows and updates contact rows in Contacts. Never deletes rows.
- **recovery:** Use File → Version history in the spreadsheet to restore earlier values.

## Exercises

See `exercises/README.md`: Doors into the sheet; Shorter names; Tag suggestions; Test letters in phones; Filter by tag.

## AI prompts

See `prompts/README.md`: Plan contact manager web app for your data; Explain the contact manager web app code; Grow the contact manager; Debug the contact manager web app; Refactor the contact manager web app for production.

## Troubleshooting

- **Lock timeout: another process was holding the lock for too long** — Someone else was saving; try again. Raise CM.lockMs only if saves are slow.
- **The page shows Loading… forever** — Open the browser console (F12): a server error or a Date in a returned value is the usual cause.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the Contacts sheet if it only holds practice data.

## Extension idea

**Archive instead of delete.** Add an Archive button: archiveContact(id) sets a Status column to Archived, and listContacts() hides archived contacts unless ?archived=1 is used.

- Never delete rows.
- Run under the same lock.
- Show archived contacts in grey when listed.

## Official documentation

- [Lock Service](https://developers.google.com/apps-script/reference/lock/lock-service)
- [HTML Service: communicate with server functions (private functions)](https://developers.google.com/apps-script/guides/html/communication#private_functions)
- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)
- [Class Range: setValues()](https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
