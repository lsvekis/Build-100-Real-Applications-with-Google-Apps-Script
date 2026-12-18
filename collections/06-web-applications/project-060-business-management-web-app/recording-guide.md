# Project 60 — Recording guide

## Quick demonstration (14 minutes)

**Opening hook.** In this capstone we'll build a complete business web app with navigation, data entry, reporting, settings and role-based access.

**Learning objectives**

- Route pages by role
- Guard every server action
- Price orders on the server
- Edit configuration safely

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 60
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data learner@example.com is staff. The app opens on the Dashboard: 3 orders and $1,254.30 revenue, by status and by product, with links to Dashboard and Orders only. On Orders, creating an order for Harbour Books (Website audit × 2) stores O-1004 with $600 + $78 tax = $678.00, using the price from Products even if the form says otherwise. ben@example.com (viewer) gets "Not available" for ?page=orders and an error if he calls createOrder() directly. ana@example.com (admin) can change the tax rate in Settings.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: One sheet, everyone can change everything. Expected: The preview paragraph.
2. **Four sheets** — Show: Data tab. Click: Data tab → Users. Explain: Users, Settings, Products, Orders. Expected: The sheets.
3. **Open the app** — Show: Run tab. Click: Run Application. Highlight: card 1. Explain: Staff see two links. Expected: Dashboard.
4. **Pages by role** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: denied and noaccess. Expected: pageFor highlighted.
5. **The guard** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Hidden links are not security. Expected: requirePage_ highlighted.
6. **Server prices** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Products and Settings. Expected: createOrder highlighted.
7. **Create an order** — Show: Run tab: Orders. Click: Orders → Create order. Type: `Harbour Books · Website audit · 2`. Highlight: card 3. Explain: $678.00. Expected: O-1004.
8. **Settings** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Admins only, validated. Expected: saveSettings highlighted.
9. **Debug** — Show: Investigation 1. Click: Debugging → A viewer created an order. Highlight: card 2. Explain: The missing guard. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the business app. Explain: An audit log. Expected: The prompt with your code.

**Closing takeaway.** We've built a complete business web app and finished the User Interfaces and Web Apps collection. Next comes Workshop 6, where you'll design one of your own.

**Optional extension.** Run the tests as ben@example.com and ana@example.com to compare the three roles.

## Complete project lesson (34 minutes)

### The problem — Overview tab, about 3 min

- In this capstone we'll build a complete business web app with navigation, data entry, reporting, settings and role-based access.
- Problem: The studio keeps orders, prices and the tax rate in one shared spreadsheet. Anyone can change anything, totals are typed by hand, and the owner cannot give the bookkeeper read-only numbers without showing the whole sheet.
- Who uses it: Small businesses, clubs and teams that run a process from a spreadsheet and need different people to do different things.

### Architecture — Learn tab, about 3 min

- Click the Route by role stage: Links only for permitted pages.
- Click the Guard every action stage: Hidden links are not security.
- Click the Order entry stage: Prices from Products, tax from Settings.
- Click the Configuration stage: Admins only, validated.
- Click the Reporting stage: Any known user.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Orders sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupBusiness() once: it creates Users (you as admin), Settings, three Products and an empty Orders sheet.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the four sheets: Open the Data tab: Users, Settings, Products and Orders. Open App.html in the Code tab. Expected: What may ben@example.com do?
- Step 2 — Permissions: Write can(). Click Check Step: a viewer asks for Orders and calls createOrder() directly. Expected: Not available, and the call is refused.
- Step 3 — Price orders: Write priceOrder(). Click Check Step: it creates Harbour Books' order with a forged price in the form. Expected: $600 + $78 = $678.00 from Products and Settings.
- Step 4 — The report: Write getReport(). Click Check Step, then Run Application and move between the pages. Expected: 3 orders, $1,254.30, by status and by product.

### Code explanation — Code tab, about 7 min

- Card 1 Pages by role (Code.gs lines 48–52): People see a clean app with only what they may use.
- Card 2 Every action checks the role (Code.gs lines 191–196): The server is the only place where access control is real.
- Card 3 Prices from the server (Code.gs lines 113–127): A price typed or changed in the browser can never reach the sheet.
- Card 4 Configuration in a sheet, edited by admins (Code.gs lines 134–152): Business rules change more often than code.
- Card 5 The report (Code.gs lines 69–91): The bookkeeper gets the numbers without seeing or changing the sheet.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data learner@example.com is staff. The app opens on the Dashboard: 3 orders and $1,254.30 revenue, by status and by product, with links to Dashboard and Orders only. On Orders, creating an order for Harbour Books (Website audit × 2) stores O-1004 with $600 + $78 tax = $678.00, using the price from Products even if the form says otherwise. ben@example.com (viewer) gets "Not available" for ?page=orders and an error if he calls createOrder() directly. ana@example.com (admin) can change the tax rate in Settings.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 13 local tests should pass.
- Staff see the dashboard without Settings — Links by role.
- The dashboard report — Reporting.
- Orders are priced on the server — A forged price is ignored.
- Viewers are refused by the server — The guard.

### Debugging — Debug tab, about 4 min

- Open A viewer created an order. Scenario: Ben is a viewer and has no Orders link, yet an order with By = ben@example.com appeared. He called createOrder() from the browser console after someone "cleaned up" the function.
- Click Run the Broken Application. Actual: The order is created for a viewer.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add a test case per action that calls it as a viewer.

### Independent extension — Overview tab, about 2 min

- An audit log: Record every change (orders created, statuses changed, settings saved) in an Audit sheet with time, email, action and details, and show the last 20 entries to admins on a new Audit page.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add App, AppJs and AppCss as HTML files.
4. Run setupBusiness.
5. Add colleagues to Users.
6. Deploy as me for your organization.
7. Try each role.
8. Publish a new version after a change.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Complete Business Web App with Roles, Orders and Reports

**Alternative title:** Role-Based Access, Data Entry and Reporting in One Apps Script Web App

**Thumbnail concept:** A web app with Dashboard, Orders and Settings tabs and three role badges, text "Viewer · Staff · Admin".

**YouTube description:**

```text
The collection's capstone: a small business management web app for a design studio. It has navigation between a Dashboard (reporting), an Orders page (data entry with validation) and a Settings page (configuration), with access controls from a Users sheet: viewers see the dashboard, staff also create orders, admins also change settings. The page only shows the links a role may use, but every server function checks the role again, and prices and tax are always calculated on the server from the Products and Settings sheets.

In this lesson you will:
• Route pages by role
• Guard every server action
• Price orders on the server
• Edit configuration safely

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/60-business-management-web-app/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-060-business-management-web-app

Chapters (add timestamps after recording):
00:00 One sheet for everything
00:00 Four sheets, three roles
00:00 Pages by role
00:00 Guarding every action
00:00 Orders priced on the server
00:00 Settings without code
00:00 The report
00:00 Deploying and updating
00:00 Debug the viewer's order
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Business Management Web Application. The studio keeps orders, prices and the tax rate in one shared spreadsheet. In about 14 minutes you will route pages by role and edit configuration safely. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/60-business-management-web-app/ #GoogleAppsScript #Automation
```

