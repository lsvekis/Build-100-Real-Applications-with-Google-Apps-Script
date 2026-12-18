# Project 59 — Project Request Submission and Tracking Portal

A request portal where people submit requests and follow only their own. The server identifies each visitor with Session.getActiveUser(), stores that email with the request, and returns only public columns of the visitor's own requests: the assignee and internal notes stay in the sheet for the team. Asking for someone else's request answers "not found", a limit stops one person from filling the queue, and High priority needs an explanation.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/59-request-submission-tracking-portal/

## Application overview

**Problem.** Requests arrive by email and chat, people ask "what is the status?" again and again, and a shared tracking sheet would show everyone's requests and the team's internal notes.

**Who uses it.** Facilities, IT, HR and any team that receives requests from colleagues.

**Value.** A self-service portal: submit once, see your own status any time, and never see anybody else's requests or internal notes.

Difficulty: Advanced · Learning time: 80 min · Video: 12 min quick / 30 min complete

## Learning objectives

- Identify the visitor on the server and store their identity with their data.
- Return only the visitor's own records and only public columns.
- Answer requests for other people's records without revealing that they exist.
- Enforce per-person limits and dependent rules on the server.
- Explain why the page never sends an email address or a user ID.
- Choose deployment settings (Execute as me, organization access) that make identity available.

## Required services

- HtmlService
- SpreadsheetApp
- Session
- LockService
- Utilities
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: identity, ownership, public view, limits
- `solution/Requests.html` — The page: form, my requests and details
- `solution/RequestsJs.html` — Browser side: submitting and showing my requests
- `solution/RequestsCss.html` — Browser side: styles
- `solution/Tests.gs` — Unit tests for validation, ownership and the public view
- `setup/Setup.gs` — Optional: creates the Requests sheet
- `solution/appsscript.json` — Manifest: scopes and web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupRequests() once: it creates an empty Requests sheet with the header row.
3. Add the files: Code.gs, Requests.html, RequestsJs.html, RequestsCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → New deployment → Web app, Execute as Me, Who has access: Anyone within your organization. Open the /exec URL (or /dev while testing).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Your submitted requests appear under My requests; a colleague sees only theirs.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Anyone within your organization. With Anyone (anonymous) Session.getActiveUser() is empty and the portal refuses visitors.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Anyone within your organization. With Anyone (anonymous) Session.getActiveUser() is empty and the portal refuses visitors.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. Each server function checks the visitor and ownership itself; currentUser_() and the helpers end in _ so the page cannot call them.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
ID,Submitted,Requester,Title,Category,Priority,Details,Status,Assignee,Internal notes,Updated
Q-1,2026-03-02,learner@example.com,Broken desk chair,Facilities,Normal,The left armrest is loose.,Done,ana@example.com,Replaced on 4 March.,2026-03-04
Q-2,2026-03-09,ben@example.com,VPN access,IT,High,Needed for travel next week.,In progress,keiko@example.com,Waiting for a licence.,2026-03-10
Q-3,2026-03-11,learner@example.com,Second monitor,IT,Normal,For data work.,In progress,keiko@example.com,Ordered; budget code 4410.,2026-03-12
Q-4,2026-03-13,LEARNER@example.com ,Parking permit,Facilities,Low,,,,,2026-03-13
Q-5,2026-03-13,dana@example.com,Payslip question,HR,Normal,February payslip shows the wrong hours.,New,,Check with payroll.,2026-03-13
```

## Expected output

**The portal (simulated web app)** (`doGet()` on the sample data)

**What learner@example.com's page receives** (`getMyRequests()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The portal opens — locally verified in the academy simulator
- learner receives only their public requests — locally verified in the academy simulator
- Ben receives only his — locally verified in the academy simulator
- Details for my request, not found for others — locally verified in the academy simulator
- Another person's request is not found — locally verified in the academy simulator
- A new request is stored with the server's email — locally verified in the academy simulator
- The open-request limit — locally verified in the academy simulator
- Larger data: cancelled, missing dates, no requester — locally verified in the academy simulator
- A missing sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sheet once — locally verified in the academy simulator
- Real deployment: two people — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Submitting the same form twice creates two requests (within the open limit); reading is safe to repeat.
- **data is missing:** Missing titles, unknown categories or priorities, long details and High without details are refused; rows without an ID or requester are ignored; a missing email stops the portal with a clear message.
- **a service fails:** If the lock cannot be taken nothing is written and the page shows the error.
- **permissions:** The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; requesters never get access to the sheet.
- **resources created or modified:** Appends rows to Requests. Never changes or deletes existing requests.
- **recovery:** The team edits Status, Assignee and notes directly in the sheet.

## Exercises

See `exercises/README.md`: Who is asking?; Two open requests; My status counts; Test the details limit; Cancel my request.

## AI prompts

See `prompts/README.md`: Plan request tracking portal for your data; Explain the request tracking portal code; Grow the request portal; Debug the request tracking portal; Refactor the request tracking portal for production.

## Troubleshooting

- **Please sign in with your organization account to use this portal.** — The visitor's email is not available: deploy for Anyone within your organization and open it with an organization account.
- **You already have 3 open requests** — That is the limit working; the team can mark one Done, or raise RQ.maxOpen.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the Requests sheet if it only holds practice data.

## Extension idea

**A public response.** Add a Response column that the team writes for the requester. Show it in the detail panel; keep Internal notes private.

- Add the column to QC and toPublic().
- Show it with textContent.
- Keep the projection test up to date.

## Official documentation

- [Class Session](https://developers.google.com/apps-script/reference/base/session)
- [Web Apps: permissions](https://developers.google.com/apps-script/guides/web#permissions)
- [Lock Service](https://developers.google.com/apps-script/reference/lock/lock-service)
- [HTML Service: communicate with server functions (security considerations)](https://developers.google.com/apps-script/guides/html/communication)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
