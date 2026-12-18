# Project 54 — Apps Script Web Application Starter

A first complete Apps Script web app: Team Hub. doGet(e) reads ?page= from the address, evaluates one layout template (Page.html) with shared styles and scripts, and returns Home, Schedule, About or a Page not found page. The Schedule page is built on the server from a sheet; the Home page uses google.script.run to ask the server for the next session. The lesson covers deployment, who the code runs as, who can open it, test deployments and new versions.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/54-web-application-starter/

## Application overview

**Problem.** People need a simple page with team information that lives in a spreadsheet, but they should not need access to the spreadsheet itself, and sharing a copy goes out of date.

**Who uses it.** Anyone building a first internal web page from Google Sheets data: schedules, handbooks, status pages, small tools.

**Value.** A reusable web app skeleton with routing, templates, includes, a server call and a safe deployment, ready to grow into the applications of the next projects.

Difficulty: Intermediate · Learning time: 75 min · Video: 12 min quick / 28 min complete

## Learning objectives

- Write doGet(e) and return an evaluated HtmlOutput with a title and a viewport meta tag.
- Route pages with e.parameter and handle missing and unknown values.
- Split a web app into a layout template, a styles file and a script file with include().
- Build links from ScriptApp.getService().getUrl().
- Deploy a web app, choose Execute as and Who has access, test with /dev and publish new versions.
- Explain which code runs in the visitor's browser and which on Google's servers, and why not every Apps Script project needs a deployment.

## Required services

- HtmlService
- ScriptApp (web app URL)
- SpreadsheetApp
- Session
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: doGet(), routing and data
- `solution/Page.html` — The layout template for every page
- `solution/Styles.html` — Browser side: CSS included in the head
- `solution/Script.html` — Browser side: JavaScript included at the end of the body
- `solution/Tests.gs` — Unit tests for routing, links and sessions
- `setup/Setup.gs` — Optional: creates a Schedule sheet with practice sessions
- `solution/appsscript.json` — Manifest: scopes and the web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupSchedule() once: it creates a Schedule sheet with four sessions in the coming days.
3. Add the files: Code.gs, Page.html, Styles.html, Script.html, Setup.gs, Tests.gs (optional), appsscript.json (optional: Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Web app → open the URL ending in /dev. Running doGet in the editor only checks it for errors; it does not show the page.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: The Team Hub Home page opens; the Schedule link lists the practice sessions; What's next? names the soonest one.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Only myself while testing; then Anyone within your organization for a team page.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Only myself while testing; then Anyone within your organization for a team page.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. getNextSession() and getSessions() only read the schedule, so they are safe for visitors to call.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Schedule**

```csv
Date,Time,Session,Room,Host
2026-03-12,'14:00,Planning kickoff,Room 1,Ana
2026-03-17,'10:00,Design review,Room 2,Ben
2026-03-16,'15:30,Weekly stand-up,Room 1,Keiko
2026-03-24,'09:30,Customer interviews,Online,Ana
2026-03-19,'13:00,Accessibility workshop,,Dana
```

## Expected output

**The Home page (simulated web app)** (`doGet()` on the sample data)

**What the Home page's button receives** (`getNextSession()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The Home page opens without a query — locally verified in the academy simulator
- ?page=schedule shows four upcoming sessions — locally verified in the academy simulator
- Unknown pages show Page not found — locally verified in the academy simulator
- The Home page's server call answers with text — locally verified in the academy simulator
- The visitor's email appears when available — locally verified in the academy simulator
- Larger data: blanks, a text date and spaces — locally verified in the academy simulator
- Larger data: same day sorts by time — locally verified in the academy simulator
- A missing sheet gives a clear error on the Schedule page — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the schedule once — locally verified in the academy simulator
- Real deployment: /dev and /exec — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Opening the page again only reads the sheet; nothing is written.
- **data is missing:** Rows without a real date or a name are skipped; an empty room shows To be confirmed; a missing sheet shows Apps Script's error page for the Schedule page and an error message for What's next?.
- **a service fails:** Errors in getNextSession() reach the failure handler and are shown in red.
- **permissions:** The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; visitors never get access to the spreadsheet.
- **resources created or modified:** Reads the Schedule sheet only. Never writes.
- **recovery:** Archive the deployment in Deploy → Manage deployments to take the app offline; the URL then stops working.

## Exercises

See `exercises/README.md`: Requests and deployments; Rename the hub; A Contact page; Test an empty ?page=; Filter by host.

## AI prompts

See `prompts/README.md`: Plan apps script web app for your data; Explain the apps script web app code; Grow the web app; Debug the apps script web app; Refactor the apps script web app for production.

## Troubleshooting

- **Script function not found: doGet** — Save the project and make sure the function is called exactly doGet.
- **The /exec page shows old content** — Deploy → Manage deployments → edit → Version: New version → Deploy.
- **Sorry, unable to open the file at this time** — You are signed in to several Google accounts; open the URL in a window signed in to only the right account.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment (Deploy → Manage deployments), then delete the Schedule sheet if no longer needed.

## Extension idea

**A JSON endpoint.** Make ?format=json return the upcoming sessions as JSON with ContentService instead of HTML, for other tools to read.

- Check e.parameter.format in doGet().
- ContentService.createTextOutput(JSON.stringify(…)).setMimeType(ContentService.MimeType.JSON).
- Keep the HTML pages unchanged.

## Official documentation

- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)
- [HTML Service: best practices (separating HTML, CSS and JavaScript)](https://developers.google.com/apps-script/guides/html/best-practices)
- [Create and manage deployments](https://developers.google.com/apps-script/concepts/deployments)
- [Class Service (ScriptApp.getService())](https://developers.google.com/apps-script/reference/script/service)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
