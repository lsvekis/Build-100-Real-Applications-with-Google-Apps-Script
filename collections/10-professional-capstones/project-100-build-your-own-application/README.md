# Project 100 — Build Your Own Professional Apps Script Application

The final project has two parts. First, a fully implemented reference capstone: Expense Claims, a web app over a Google Sheet where employees submit claims, the Policy sheet's limits and receipt rules are checked on the server, each submission is recorded once by its key, approvers decide claims but never their own, each decision prepares a Gmail draft, and every action is audited. CAPSTONE.md documents it in thirteen parts. Second, the capstone builder: a page where you plan, document and export your own application in the same thirteen parts, saved in your browser.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/100-build-your-own-application/

## Application overview

**Problem.** A working script is not yet a professional application. Employers and clients look for the parts around the code: a defined problem, testable requirements, a data model, the fewest services and scopes, tests, a security review, documentation, a deployment plan and a clear demonstration.

**Who uses it.** Everyone finishing the academy, and developers preparing a portfolio piece or a first application for their team.

**Value.** A reference you can read end to end, and your own documented, tested application ready to show.

Difficulty: Advanced · Learning time: 150 min · Video: 14 min quick / 45 min complete

## Learning objectives

- Read a complete application through its thirteen professional parts, from problem to portfolio.
- Keep business rules in a configuration sheet and enforce them on the server.
- Make submissions idempotent with a client key and a script lock.
- Separate duties: approvers decide, but never their own claims.
- Choose the deployment (execute as, access) that matches the security review.
- Plan, document, test and export your own application with the capstone builder.

## Required services

- HtmlService
- SpreadsheetApp
- GmailApp
- LockService
- Session
- Utilities

## Files

- `solution/Code.gs` — Web app, policy checks, idempotent submissions, decisions, drafts and audit
- `solution/Claims.html` — The web page
- `solution/Tests.gs` — Unit tests (no sheets, no email)
- `setup/Setup.gs` — Optional: creates Claims, Policy, Approvers and Audit Log
- `solution/appsscript.json` — Manifest: scopes and web app settings
- `solution/CAPSTONE.md` — The reference capstone documented in thirteen parts
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupClaims() for Claims, Policy (four categories), Approvers (you) and Audit Log.
3. Add the files: Code.gs, Claims.html, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"), CAPSTONE.md (keep it with the code as documentation). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy the web app and open its /exec URL; submit a claim, then ask a colleague in your organization to approve it.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Your claim appears as Submitted; a second click after a failure does not add a row; a colleague's approval adds a draft to you in the owner's Drafts and an Audit Log row; approving your own claim is refused.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this one broad scope; the application only creates drafts and never sends or deletes email.

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Anyone within your organization.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Anyone within your organization.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. Executing as the owner keeps the spreadsheet private: employees only reach the rules in submitClaim and decide.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Claims**

```csv
ID,Submitted,Employee,Spent on,Category,Amount,Description,Receipt,Status,Reviewer,Note,Key
C-1,2026-03-13 11:10:00,ana.silva@riverside.example,2026-03-11 08:00:00,Travel,240,Train to Ottawa for the client visit,https://drive.example/receipts/c1.pdf,Submitted,,,k1mq8x2a9qa
C-2,2026-03-13 12:40:00,ben.okafor@riverside.example,2026-03-10 08:00:00,Meals,42,Lunch with the Lakeview client,https://drive.example/receipts/c2.pdf,Submitted,,,k1mq9b7c3wd
C-3,2026-03-05 09:00:00,maya.chen@riverside.example,2026-03-02 07:00:00,Supplies,85,Whiteboard markers and flip chart paper,https://drive.example/receipts/c3.pdf,Approved,finance@riverside.example,,k1mp2v6d8ze
C-4,2026-03-14 09:20:00,learner@example.com,2026-03-09 08:00:00,Training,300,Online Apps Script course,https://drive.example/receipts/c4.pdf,Submitted,,,k1mr4n1e5xf
C-5,2026-02-23 13:00:00,learner@example.com,2026-02-20 07:00:00,Meals,22,Team breakfast,,Rejected,finance@riverside.example,Team meals come from the events budget.,k1mn7h3f2yg
```

**Policy**

```csv
Category,Limit,Receipt over
Travel,500,75
Meals,60,25
Supplies,200,50
Training,1000,0
```

**Approvers**

```csv
Email,Name
learner@example.com,You (the lesson's user)
finance@riverside.example,Finance
```

**Audit Log**

```csv
Time,User,Action,Claim,Result
2026-02-23 13:00:00,learner@example.com,Submit,C-5,Submitted
2026-02-24 09:00:00,finance@riverside.example,Decide,C-5,Rejected
2026-03-05 09:00:00,maya.chen@riverside.example,Submit,C-3,Submitted
2026-03-06 10:30:00,finance@riverside.example,Decide,C-3,Approved
2026-03-13 11:10:00,ana.silva@riverside.example,Submit,C-1,Submitted
2026-03-13 12:40:00,ben.okafor@riverside.example,Submit,C-2,Submitted
2026-03-14 09:20:00,learner@example.com,Submit,C-4,Submitted
```

## Expected output

**The claims page (simulated web app)** (`doGet()` on the sample data)

**Execution log of runAllTests** (`runAllTests()` on the sample data)

Execution log:

```
PASS a claim within the rules has no problems
PASS an unknown category is refused
PASS a claim over the limit is refused
PASS a receipt is needed over the receipt amount
PASS a zero amount is refused
PASS a future date is refused
PASS a claim older than 60 days is refused
PASS the next ID follows the highest number
PASS approvers are matched without case
PASS days are counted between date keys
10 passed, 0 failed
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Submitting a claim — locally verified in the academy simulator
- The same form twice gives one claim — locally verified in the academy simulator
- Over the limit is refused — locally verified in the academy simulator
- A receipt is needed over the receipt amount — locally verified in the academy simulator
- Approving a colleague's claim — locally verified in the academy simulator
- Your own claim is refused — locally verified in the academy simulator
- A rejection needs a note — locally verified in the academy simulator
- Only approvers decide — locally verified in the academy simulator
- A decided claim is not changed — locally verified in the academy simulator
- My view — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup works on a new spreadsheet — locally verified in the academy simulator
- The real application — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The same form submitted twice returns the first claim; the same decision twice returns the claim unchanged; a different decision on a decided claim is refused.
- **data is missing:** A missing key, an unknown category, a zero or too-large amount, a missing receipt, a bad, future or old date, a short description, an unknown claim ID and a rejection without a note are refused with a message. A Policy row without numbers stops with the row named.
- **a service fails:** A busy lock asks the person to try again; the page keeps the key, so the retry is safe. Nothing outside Google Workspace is called.
- **permissions:** The current spreadsheet, Gmail (the one broad scope GmailApp needs; only drafts are created) and your email address. The web app executes as its owner for people in the organization.
- **resources created or modified:** Writes Claims and Audit Log and creates Gmail drafts in the owner's mailbox. Nothing is sent and nothing is deleted.
- **recovery:** Every change is in the Audit Log. To undo a decision, set the claim's Status back to Submitted and clear Reviewer and Note, then delete the draft if it was not sent.

## Exercises

See `exercises/README.md`: Read the capstone; A kinder rejection message; Totals by status; Test the receipt link; Refuse copies.

## AI prompts

See `prompts/README.md`: Plan expense claims web app (reference capstone) for your data; Explain the expense claims web app (reference capstone) code; Grow the capstone; Debug the expense claims web app (reference capstone); Refactor the expense claims web app (reference capstone) for production.

## Troubleshooting

- **Sign in with your organization account to use Expense claims.** — The visitor is not in the same Google Workspace organization as the owner, so their email is not available. Use accounts in the organization.
- **Only approvers can decide claims. Ask an owner to add you to the Approvers sheet.** — Add the approver's email to Approvers.
- **Policy row 3 (Meals) needs numbers in Limit and Receipt over.** — Type numbers in that Policy row.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the web app deployment, delete the four sheets and any test drafts when done.

## Extension idea

**Your own application.** Open the capstone builder and plan your own application in the thirteen parts. Build it in the Laboratory or the AI Studio, test it in a real test copy, and export your plan as a portfolio document.

- All thirteen parts written, with their checklists reviewed.
- At least five tests, including one that runs an action twice.
- A security review that maps each threat to a control in the code.

## Official documentation

- [Web apps](https://developers.google.com/apps-script/guides/web)
- [Session.getActiveUser()](https://developers.google.com/apps-script/reference/base/session#getActiveUser())
- [Lock service](https://developers.google.com/apps-script/reference/lock/lock-service)
- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [Authorization scopes](https://developers.google.com/apps-script/concepts/scopes)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
