# Project 60 — Complete Business Management Web Application

The collection's capstone: a small business management web app for a design studio. It has navigation between a Dashboard (reporting), an Orders page (data entry with validation) and a Settings page (configuration), with access controls from a Users sheet: viewers see the dashboard, staff also create orders, admins also change settings. The page only shows the links a role may use, but every server function checks the role again, and prices and tax are always calculated on the server from the Products and Settings sheets.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/60-business-management-web-app/

## Application overview

**Problem.** The studio keeps orders, prices and the tax rate in one shared spreadsheet. Anyone can change anything, totals are typed by hand, and the owner cannot give the bookkeeper read-only numbers without showing the whole sheet.

**Who uses it.** Small businesses, clubs and teams that run a process from a spreadsheet and need different people to do different things.

**Value.** One app that combines everything from this collection: routing, templates, server calls, validation, locking, reporting, configuration and role-based access.

Difficulty: Advanced · Learning time: 90 min · Video: 14 min quick / 34 min complete

## Learning objectives

- Combine routing, templates, server calls, validation and reporting in one web app.
- Design role-based access with a permissions map and enforce it in every server function.
- Show only permitted navigation, while never relying on hidden links for security.
- Calculate prices and tax on the server from configuration sheets.
- Keep configuration in a Settings sheet that admins edit through the app.
- Plan deployment, testing and updates for an app other people depend on.

## Required services

- HtmlService
- ScriptApp (web app URL)
- SpreadsheetApp
- Session
- LockService
- Utilities
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: access, orders, settings and reports
- `solution/App.html` — The layout and all pages (a template)
- `solution/AppJs.html` — Browser side: loading and submitting for each page
- `solution/AppCss.html` — Browser side: styles
- `solution/Tests.gs` — Unit tests for permissions, roles, pages, orders and money
- `setup/Setup.gs` — Optional: creates Users (you as admin), Settings, Products and Orders
- `solution/appsscript.json` — Manifest: scopes and web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupBusiness() once: it creates Users (you as admin), Settings, three Products and an empty Orders sheet.
3. Add the files: Code.gs, App.html, AppJs.html, AppCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → open /dev while building; then Deploy → New deployment → Web app, Execute as Me, Who has access: Anyone within your organization.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: You see Dashboard, Orders and Settings; a colleague added as viewer sees only the Dashboard.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Anyone within your organization. Roles in the Users sheet then decide what each person may do.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Anyone within your organization. Roles in the Users sheet then decide what each person may do.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. Because the app runs as you, everyone who can open it acts through your permissions; requirePage_() in every action is what keeps viewers from writing. Keep the spreadsheet itself shared only with the people who manage roles.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Users**

```csv
Email,Role
learner@example.com,staff
ana@example.com,admin
ben@example.com,viewer
```

**Settings**

```csv
Key,Value
businessName,Northwind Studio
taxRate,0.13
currency,$
```

**Products**

```csv
Code,Name,Price,Active
P-100,Logo design,450,Yes
P-200,Website audit,300,Yes
P-300,Social media pack,120,Yes
P-900,Print flyers,80,No
```

**Orders**

```csv
Order,Date,Customer,Product,Qty,Unit price,Subtotal,Tax,Total,Status,By
O-1001,2026-03-02,Lakeside Café,P-100,1,450,450,58.5,508.5,Paid,ana@example.com
O-1002,2026-03-05,Riverside Gym,P-300,3,120,360,46.8,406.8,Invoiced,learner@example.com
O-1003,2026-03-10,Lakeside Café,P-200,1,300,300,39,339,Draft,learner@example.com
```

## Expected output

**The Dashboard for staff (simulated web app)** (`doGet()` on the sample data)

**What the Dashboard receives from getReport()** (`getReport()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Staff see the dashboard without Settings — locally verified in the academy simulator
- The dashboard report — locally verified in the academy simulator
- Orders are priced on the server — locally verified in the academy simulator
- Viewers are refused by the server — locally verified in the academy simulator
- Unknown people get no access anywhere — locally verified in the academy simulator
- Admins save validated settings — locally verified in the academy simulator
- Bad settings and non-admins are refused — locally verified in the academy simulator
- Staff cannot save settings — locally verified in the academy simulator
- Larger data: tidy roles and products, unknown roles ignored — locally verified in the academy simulator
- Larger data: an unknown role gets no access — locally verified in the academy simulator
- A missing Users sheet gives a clear error — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the four sheets once — locally verified in the academy simulator
- Real deployment: three roles — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Creating the same order twice creates two orders with different numbers; saving the same settings twice writes the same values; reading is safe to repeat.
- **data is missing:** Missing customers, inactive or unknown products, bad quantities, empty names and out-of-range tax rates are refused; unknown roles and blank emails get no access; a missing sheet gives a clear message.
- **a service fails:** Errors reach the failure handler and appear in red; if the lock times out nothing is written.
- **permissions:** The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; nobody else needs access to the spreadsheet.
- **resources created or modified:** Appends Orders rows and updates Settings values. Never deletes rows.
- **recovery:** Fix orders or settings directly in the sheet; File → Version history restores earlier values; archive the deployment to take the app offline.

## Exercises

See `exercises/README.md`: Where access is enforced; Smaller orders; Change an order's status; Test the tax rounding; A bookkeeper role.

## AI prompts

See `prompts/README.md`: Plan business management web app for your data; Explain the business management web app code; Grow the business app; Debug the business management web app; Refactor the business management web app for production.

## Troubleshooting

- **No access** — Add the person's email to Users with admin, staff or viewer, and make sure they open the app with that account.
- **Your role (…) cannot use …** — That is the guard working; change their role in Users if they need more.
- **Changes do not appear at /exec** — Deploy → Manage deployments → edit → Version: New version.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the four sheets if they only hold practice data.

## Extension idea

**An audit log.** Record every change (orders created, statuses changed, settings saved) in an Audit sheet with time, email, action and details, and show the last 20 entries to admins on a new Audit page.

- One private helper audit_(action, details).
- A new page key audit for admins in APP.perms.
- Never let staff or viewers read the log.

## Official documentation

- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)
- [Create and manage deployments](https://developers.google.com/apps-script/concepts/deployments)
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)
- [Class Session](https://developers.google.com/apps-script/reference/base/session)
- [Lock Service](https://developers.google.com/apps-script/reference/lock/lock-service)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
