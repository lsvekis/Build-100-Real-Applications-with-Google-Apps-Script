# Project 56 — Interactive Inventory Management Web Application

An inventory web app for an Items sheet with a Movements log. People search items, filter to low stock, create items and record stock movements with a reason. Received always adds, Sold and Damaged always remove, Count correction can go either way, and stock can never go below zero. Every change is written to Movements with who made it and the new balance, under a script lock.

Part of **Google Apps Script — 100 Applications Project Academy**, User Interfaces and Web Applications (Collection 6), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/56-inventory-management-web-app/

## Application overview

**Problem.** Stock levels are typed over directly in a sheet. Nobody knows why a number changed, sold items are sometimes added instead of removed, quantities go negative and low stock is noticed only when a customer asks.

**Who uses it.** Small shops, offices, labs, schools and clubs that keep equipment or stock in a sheet.

**Value.** Quantities that only change through recorded movements, clear low-stock flags and a log that explains every number.

Difficulty: Intermediate · Learning time: 75 min · Video: 12 min quick / 28 min complete

## Learning objectives

- Model stock as a quantity that only changes through validated movements.
- Log every change with who, why and the resulting balance.
- Enforce business rules on the server: signs by reason, limits and no negative stock.
- Show and filter low-stock items in a responsive table.
- Reuse one lock helper for every write.
- Use one browser-side submit helper for two forms that call different server functions.

## Required services

- HtmlService
- SpreadsheetApp
- LockService
- Session
- google.script.run (browser side)

## Files

- `solution/Code.gs` — Server side: search, rules, lock and log
- `solution/Inventory.html` — The page: table, filters and two forms
- `solution/InventoryJs.html` — Browser side: loading, rendering and submitting
- `solution/InventoryCss.html` — Browser side: styles, low stock in red
- `solution/Tests.gs` — Unit tests for the stock rules
- `setup/Setup.gs` — Optional: creates Items and Movements with practice data
- `solution/appsscript.json` — Manifest: scopes and web app settings
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
2. Prepare the data: Run setupInventory() once: it creates Items with four practice items and an empty Movements log.
3. Add the files: Code.gs, Inventory.html, InventoryJs.html, InventoryCss.html, Setup.gs, Tests.gs (optional), appsscript.json (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Web app → open the /dev URL. Add ?low=1 to start with low stock only.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: The practice items are listed with low stock in red; movements change Items and add rows to Movements.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().

## Deploy as a web app

1. Save the project, then click Deploy → New deployment.
2. Click the gear next to Select type and choose Web app.
3. Description: for example "First version".
4. Execute as: Me (the script runs with your permissions; visitors never see the spreadsheet itself).
5. Who has access: Only myself while testing; then Anyone within your organization for the stock-room team.
6. Click Deploy, authorize, and copy the Web app URL ending in /exec.

- **Execute as:** Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as "not signed in".
- **Who has access:** Only myself while testing; then Anyone within your organization for the stock-room team.
- **Testing:** Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.
- **Updating a deployment:** Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.
- **Security:** Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. adjustStock() and createItem() change data, so everyone with access can change stock; keep access to the people who handle it.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Items**

```csv
SKU,Name,Category,Qty,Reorder at,Location
CBL-101,USB-C cable 1 m,Cables,42,20,A1
HDM-120,HDMI cable 2 m,Cables,18,20,A2
KBD-210,Wireless keyboard,Peripherals,6,8,B2
MON-300,27-inch monitor,Displays,12,4,C1
MSE-115,Optical mouse,Peripherals,3,10,B2
```

**Movements**

```csv
Date,SKU,Change,Reason,By,Balance
2026-03-12,CBL-101,20,Received,ana@example.com,42
2026-03-13,MSE-115,-2,Sold,ben@example.com,3
```

## Expected output

**The app (simulated web app)** (`doGet()` on the sample data)

**What the page receives from searchItems()** (`searchItems()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The app opens — locally verified in the academy simulator
- The page receives every item with low flags — locally verified in the academy simulator
- Receiving stock updates and logs — locally verified in the academy simulator
- A positive sale still removes stock — locally verified in the academy simulator
- Overselling is refused and nothing is logged — locally verified in the academy simulator
- New items log their opening stock; duplicates are refused — locally verified in the academy simulator
- An existing SKU in other capitals is refused — locally verified in the academy simulator
- Larger data: tidy SKUs, empty quantities and zero stock — locally verified in the academy simulator
- A missing Movements sheet stops before writing — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sheets once — locally verified in the academy simulator
- Real deployment: movements and the log — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Recording the same movement twice changes the stock twice and logs two rows, as it should; creating the same SKU twice is refused.
- **data is missing:** Missing SKUs, unknown reasons, zero or fractional quantities and invalid new items are refused with messages; empty quantities count as 0.
- **a service fails:** If the lock cannot be taken in 10 seconds nothing is written and the page shows the error.
- **permissions:** The current spreadsheet and your email address (userinfo.email, for the By column). The web app runs as you; visitors never get access to the spreadsheet.
- **resources created or modified:** Updates quantities in Items, appends items and appends Movements rows. Never deletes rows.
- **recovery:** Record a Count correction to fix a wrong quantity; the log keeps both rows.

## Exercises

See `exercises/README.md`: Where the rules live; Smaller movements; A reorder list; Test negative corrections; Filter by category.

## AI prompts

See `prompts/README.md`: Plan inventory web app for your data; Explain the inventory web app code; Grow the inventory app; Debug the inventory web app; Refactor the inventory web app for production.

## Troubleshooting

- **Only N in stock: cannot remove …** — That is the rule working. Record a Count correction if the sheet was wrong.
- **By is empty in Movements** — Session.getActiveUser() is empty for visitors outside your organization when the app runs as you.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Archive the deployment, then delete the Items and Movements sheets if they only hold practice data.

## Extension idea

**Stock history for one item.** Add a History button per row: getHistory(sku) returns the last 10 movements for that SKU as text values, shown in a panel.

- Dates formatted as text on the server.
- Newest first.
- Unknown SKUs give an empty list.

## Official documentation

- [Lock Service](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Web Apps (Apps Script guide)](https://developers.google.com/apps-script/guides/web)
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)
- [Class Sheet: appendRow()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
