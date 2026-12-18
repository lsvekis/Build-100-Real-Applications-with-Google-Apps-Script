# Project 52 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build an HTML sidebar in Google Sheets that talks to Apps Script on the server with google.script.run.

**Learning objectives**

- Show a sidebar from a template
- Call the server from the browser
- Return plain values
- Validate on the server

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 52
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- Expected result verified: With the sample data the Actions sheet has five actions. Opening the sidebar shows four open ones, oldest first: A-2 Send invitations (Fri 13 Mar, overdue, in red), A-1, A-3 and A-5. Adding "Send minutes" for Ana on 20 March appends A-6. Clicking Done next to A-2 sets its Status to Done and the list reloads. An empty form gets "Action is required. Owner is required." from the server.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Actions lost in a sheet. Expected: The preview paragraph.
2. **The actions** — Show: Data tab. Click: Data tab → Actions. Explain: Five actions. Expected: The sheet.
3. **Show the sidebar** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Template and showSidebar. Expected: showSidebar highlighted.
4. **Open it** — Show: Run tab. Click: Run Application. Highlight: card 1. Explain: The simulated sidebar appears. Expected: Four actions.
5. **Browser to server** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: google.script.run and handlers. Expected: load() highlighted.
6. **Plain values** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Dates as text. Expected: toItem highlighted.
7. **Validate** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Never trust the browser. Expected: validateAction highlighted.
8. **Add and finish** — Show: Run tab: the sidebar. Click: Add an action, then Done on A-2. Type: `Send minutes · Ana`. Highlight: card 5. Explain: The sheet changes. Expected: A-6 in the sheet.
9. **Debug** — Show: Investigation 1. Click: Debugging → The sidebar stays empty. Highlight: card 3. Explain: Dates become null. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the sidebar. Explain: Edit buttons. Expected: The prompt with your code.

**Closing takeaway.** We've built a sidebar that talks to the server. Next, we'll build a validated data entry dialog.

**Optional extension.** Show the larger dataset: owners with spaces and a DONE in capitals.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an HTML sidebar in Google Sheets that talks to Apps Script on the server with google.script.run.
- Problem: Action items from meetings sit in a long sheet. People scroll, filter and type into the wrong row, nobody sees what is overdue, and new items arrive without an owner or with a date in the past.
- Who uses it: Teams that track actions, issues or requests in a sheet, and anyone learning how browser-side JavaScript and server-side Apps Script work together.

### Architecture — Learn tab, about 2 min

- Click the Show the sidebar stage: Template with scriptlets.
- Click the Browser-side JavaScript stage: Runs in the sidebar.
- Click the List open actions stage: Text dates only.
- Click the Validate on the server stage: Never trust the browser.
- Click the Add or finish stage: Then the list reloads.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Actions sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupActions() once: it creates an Actions sheet with four practice actions.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the actions: Open the Data tab and the Actions sheet. Open Sidebar.html in the Code tab. Expected: Which action is overdue?
- Step 2 — List open actions: Write getOpenActions(). Click Check Step: it calls it the way the sidebar does. Expected: Four items, text dates, three owners.
- Step 3 — Validate and add: Write validateAction(). Click Check Step: it sends a good form and an empty one. Expected: A-6 is appended; the empty form is refused.
- Step 4 — Finish an action: Write completeAction(). Click Check Step: it finishes A-2, then tries A-2 again. Expected: A-2 is Done; the second try is refused.
- Step 5 — Show the sidebar: Write showSidebar(). Click Check Step, then Run Application and use the sidebar above the grid. Expected: A sidebar titled Meeting actions.

### Code explanation — Code tab, about 5 min

- Card 1 Show the sidebar (Code.gs lines 24–29): The page is prepared on the server with values from your configuration, then runs in the browser.
- Card 2 Call the server from the browser (Sidebar.html lines 36–40): The browser cannot read the spreadsheet itself; it asks the server and waits.
- Card 3 Plain values for the browser (Code.gs lines 92–99): The sidebar receives exactly what it needs, already formatted.
- Card 4 Validate on the server (Code.gs lines 71–88): Anyone can change browser code or call addAction directly; only server checks protect the sheet.
- Card 5 Errors reach the failure handler (Code.gs lines 50–56): One clear path for success and one for failure.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Actions sheet has five actions. Opening the sidebar shows four open ones, oldest first: A-2 Send invitations (Fri 13 Mar, overdue, in red), A-1, A-3 and A-5. Adding "Send minutes" for Ana on 20 March appends A-6. Clicking Done next to A-2 sets its Status to Done and the list reloads. An empty form gets "Action is required. Owner is required." from the server.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- The sidebar opens from the template — Template, evaluate, show.
- The sidebar receives plain items, oldest first — Text dates.
- A good form is added with the next ID — Tidied and appended.
- Bad forms are refused on the server — Never trust the browser.

### Debugging — Debug tab, about 3 min

- Open The sidebar stays empty. Scenario: After a "simplification" of toItem(), the sidebar shows nothing and the browser console says Cannot read properties of null (reading 'owners').
- Click Run the Broken Application. Actual: The function runs without an error in the editor, but the sidebar's success handler receives null.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test that checks typeof it.due is "string".

### Independent extension — Overview tab, about 1 min

- Edit an action: Add an Edit button: the sidebar fills the form with the action's values, and a server function updateAction(id, form) validates and writes them.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Add Sidebar and SidebarCss as HTML files.
5. Run setupActions and reload.
6. Open the sidebar from the Actions menu.
7. Add and finish actions.
8. Open the browser console to see the iframe.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an Interactive Sidebar with google.script.run

**Alternative title:** Connect an HTML Sidebar to Apps Script on the Server

**Thumbnail concept:** A Google Sheet with a Meeting actions sidebar and arrows between the browser and the server, text "Browser ↔ Server".

**YouTube description:**

```text
A Meeting Actions sidebar inside Google Sheets. Sidebar.html is the browser side: it lists open actions with an owner filter, has a form to add an action and a Done button for each one. Every button calls a server-side Apps Script function with google.script.run, waits for the answer and updates the list. The server checks every value again, because anything sent from a browser can be changed.

In this lesson you will:
• Show a sidebar from a template
• Call the server from the browser
• Return plain values
• Validate on the server

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/52-interactive-workspace-sidebar/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-052-interactive-workspace-sidebar

Chapters (add timestamps after recording):
00:00 Actions lost in a sheet
00:00 HtmlService templates
00:00 Showing the sidebar
00:00 Browser-side JavaScript
00:00 google.script.run and handlers
00:00 Plain values and dates
00:00 Server validation
00:00 Debug the null value
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Interactive Google Workspace Sidebar. Action items from meetings sit in a long sheet. In about 10 minutes you will show a sidebar from a template and validate on the server. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/52-interactive-workspace-sidebar/ #GoogleAppsScript #Automation
```

