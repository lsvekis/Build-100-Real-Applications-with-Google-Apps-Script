# Project 58 — Searchable Document Resource Portal

A searchable portal for approved documents listed in a Resources sheet. The server decides what each person may see: only Approved resources, Managers resources only for people in the Managers sheet, and links only when they point to Google Docs or Drive. Results are ranked by where the search words appear (title, topic, summary). The browser never receives drafts, retired documents or resources for other audiences, so nothing can leak through the page.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/58-document-resource-portal/

## Application overview

**Problem.** Staff search shared drives and old emails for the right policy or form, find outdated copies and drafts, and managers' documents sit in the same folder as everyone else's.

**Who uses it.** Teams, schools and organizations that keep an index of official documents in a sheet.

**Value.** One place to find the current, approved version of a document, filtered on the server by status and audience.

Difficulty: Intermediate · Learning time: 70 min · Video: 11 min quick / 26 min complete

## Learning objectives

- Filter data on the server by status and audience before anything reaches the browser.
- Decide a person's role from Session.getActiveUser() and a list in the sheet.
- Rank search results with weighted matches.
- Allow only safe link addresses in a page.
- Explain why hiding something with CSS or browser code is not access control.
- Pre-fill a search from ?q= and ?type=.

## Required services

- HtmlService
- SpreadsheetApp
- Session
- Utilities
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: roles, visibility, ranking and safe links
- `solution/Portal.html` — The page: search box, type filter and results
- `solution/PortalJs.html` — Browser side: searching and drawing results
- `solution/PortalCss.html` — Browser side: styles
- `solution/Tests.gs` — Unit tests for roles, visibility, scores and links
- `setup/Setup.gs` — Optional: creates practice Resources and a Managers list
- `solution/appsscript.json` — Manifest: scopes and web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupResources() once: it creates practice Resources (with placeholder links to replace) and a Managers sheet with your email.
3. Add the files: Code.gs, Portal.html, PortalJs.html, PortalCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Web app → open the /dev URL. Add ?q=expense to start with a search.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Approved resources appear; drafts do not; your email in Managers shows the manager resources.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Anyone within your organization, so Session.getActiveUser() can identify people.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Anyone within your organization, so Session.getActiveUser() can identify people.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. searchResources() applies isVisible() before returning anything, so drafts and other audiences never leave the server.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Resources**

```csv
ID,Title,Type,Audience,Topic,URL,Status,Updated,Summary
R-01,Expense policy,Policy,All staff,Finance,https://docs.google.com/document/d/EXAMPLE-01,Approved,2026-02-10,How to claim travel and meal expenses.
R-02,Travel request form,Form,All staff,Travel,https://docs.google.com/forms/d/EXAMPLE-02,Approved,2026-01-20,Request approval before booking travel.
R-03,Budget template,Template,Managers,Finance,https://docs.google.com/spreadsheets/d/EXAMPLE-03,Approved,2026-03-02,Quarterly budget planning sheet.
R-04,Onboarding guide,Guide,All staff,People,https://docs.google.com/document/d/EXAMPLE-04,Approved,2026-02-25,First week checklist for new staff and their managers.
R-05,Expense policy (old),Policy,All staff,Finance,https://docs.google.com/document/d/EXAMPLE-05,Retired,2025-06-01,Replaced by R-01.
R-06,Remote work policy draft,Policy,All staff,People,https://docs.google.com/document/d/EXAMPLE-06,Draft,2026-03-10,Under review.
R-07,Performance review guide,Guide,Managers,People,https://docs.google.com/document/d/EXAMPLE-07,Approved,2026-01-12,How to prepare and run reviews.
R-08,Laptop request form,Form,All staff,IT,http://example.com/laptop,Approved,2026-03-05,Ask for a new or replacement laptop.
```

**Managers**

```csv
Manager email
ana@example.com
Keiko@Example.com
```

## Expected output

**The portal (simulated web app)** (`doGet()` on the sample data)

**What a staff member's page receives** (`searchResources()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The portal opens — locally verified in the academy simulator
- Staff receive exactly the approved staff resources — locally verified in the academy simulator
- A manager receives manager resources too — locally verified in the academy simulator
- A Managers entry in capitals still counts — locally verified in the academy simulator
- Search ranks by weighted matches — locally verified in the academy simulator
- Type and query together — locally verified in the academy simulator
- Larger data: tidy values, no title, unknown audience — locally verified in the academy simulator
- A missing sheet gives a clear error — locally verified in the academy simulator
- ?q= and ?type= reach the page — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sheets once — locally verified in the academy simulator
- Real deployment: two accounts — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Searching is read-only and safe to repeat.
- **data is missing:** Rows without an ID or title are skipped; unknown audiences and statuses are hidden; unsafe links are withheld; a missing Managers sheet means everyone is staff; a missing Resources sheet gives a clear error.
- **a service fails:** Errors reach the failure handler and replace the count in red.
- **permissions:** The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; visitors never see the sheet.
- **resources created or modified:** Reads Resources and Managers only. Never writes and never opens the listed documents.
- **recovery:** Change a Status back to Draft to withdraw a document immediately.

## Exercises

See `exercises/README.md`: Where access is decided; ISO dates; Recently updated; Test a disguised link; Filter by topic.

## AI prompts

See `prompts/README.md`: Plan document resource portal for your data; Explain the document resource portal code; Grow the portal; Debug the document resource portal; Refactor the document resource portal for production.

## Troubleshooting

- **Everyone is Staff, even managers** — Session.getActiveUser() is empty for people outside your organization when the app runs as you; deploy for your organization, or check the spelling in Managers.
- **Link pending review** — The link does not start with https://docs.google.com/ or https://drive.google.com/; fix it in the sheet or add the address to RP.allowedLinks.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the Resources and Managers sheets if they only hold practice data.

## Extension idea

**Report a broken link.** Add a Report button to each result: reportLink(id, note) appends a row to a Reports sheet with the resource, the note, the reporter's email and the time, and refuses resources the person cannot see.

- Check visibility again on the server.
- Limit the note to 200 characters.
- Return a thank-you message.

## Official documentation

- [Class Session](https://developers.google.com/apps-script/reference/base/session)
- [Web Apps: permissions](https://developers.google.com/apps-script/guides/web#permissions)
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)
- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
