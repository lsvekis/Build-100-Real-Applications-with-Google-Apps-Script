# Project 57 — Recording guide

## Quick demonstration (11 minutes)

**Opening hook.** In this lesson we'll build a live sales dashboard web app from a Google Sheet, with tiles, bar charts and filters.

**Learning objectives**

- Aggregate on the server
- Return chart-ready values
- Filter on the server
- Draw bars with CSS

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 57
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Expected result verified: With the sample data the Sales sheet has ten orders from January to March. The dashboard shows $3,580 revenue, 90 units, 10 orders and a $358 average order. North has the longest region bar ($1,450), February the longest month bar ($1,650) and Widgets leads the products. Choosing North shows $1,450 from 4 orders; ?region=North opens the dashboard already filtered.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Weekly copy-and-paste reports. Expected: The preview paragraph.
2. **The sales** — Show: Data tab. Click: Data tab → Sales. Explain: Ten orders. Expected: The sheet.
3. **Open the dashboard** — Show: Run tab. Click: Run Application. Highlight: card 5. Explain: Tiles and bars. Expected: $3,580.
4. **Clean data** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Skip and count. Expected: readSales_ highlighted.
5. **Filters** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: On the server. Expected: getDashboardData highlighted.
6. **KPIs** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: No NaN. Expected: summarize highlighted.
7. **Bars** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Largest = 100%. Expected: groupTotals highlighted.
8. **Filter live** — Show: Run tab. Click: Region → North. Highlight: card 2. Explain: Only North. Expected: $1,450.
9. **Debug** — Show: Investigation 1. Click: Debugging → Every bar is short. Highlight: card 4. Explain: Scaling. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the dashboard. Explain: More filters. Expected: The prompt with your code.

**Closing takeaway.** We've built a live dashboard. Next, we'll build a portal for finding approved documents.

**Optional extension.** Show the larger dataset: two skipped rows and a blank region.

## Complete project lesson (26 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a live sales dashboard web app from a Google Sheet, with tiles, bar charts and filters.
- Problem: Managers ask for the same numbers every week. Someone copies the sheet into a slide, filters by hand and makes charts that are out of date by the next meeting.
- Who uses it: Anyone who reports totals from a sheet: sales, donations, tickets, hours, expenses.

### Architecture — Learn tab, about 3 min

- Click the Read and clean stage: Bad rows are counted, not fatal.
- Click the Filter on the server stage: Any capitals.
- Click the KPIs stage: No NaN for empty results.
- Click the Chart data stage: Largest = 100%.
- Click the Draw in the browser stage: No calculation in the page.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Sales sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupSales() once: it creates a Sales sheet with eight practice orders in the last three months.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the sales: Open the Data tab and the Sales sheet. Open Dashboard.html in the Code tab. Expected: Which region sold the most?
- Step 2 — KPIs: Write summarize(). Click Check Step: it summarizes two orders and no orders. Expected: $950 from 2 orders; zeros for none.
- Step 3 — Chart data: Write groupTotals(). Click Check Step: it runs Tests.gs, which checks bars and an empty list. Expected: PASS group totals carry text and bar lengths.
- Step 4 — The dashboard data: Write getDashboardData(). Click Check Step, then Run Application and use the filters. Expected: Everything for the page; North alone gives $1,450.

### Code explanation — Code tab, about 5 min

- Card 1 Read and skip bad rows (Code.gs lines 99–116): One bad cell should not hide everyone's numbers.
- Card 2 Filters chosen in the browser, applied on the server (Code.gs lines 33–41): Only the filtered totals travel to the browser.
- Card 3 KPIs without NaN (Code.gs lines 55–62): The tiles always show something sensible.
- Card 4 Bars as percentages (Code.gs lines 67–76): One function feeds all three charts.
- Card 5 The browser only draws (DashboardJs.html lines 17–28): Presentation in the browser, numbers from the server.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Sales sheet has ten orders from January to March. The dashboard shows $3,580 revenue, 90 units, 10 orders and a $358 average order. North has the longest region bar ($1,450), February the longest month bar ($1,650) and Widgets leads the products. Choosing North shows $1,450 from 4 orders; ?region=North opens the dashboard already filtered.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 11 local tests should pass.
- The dashboard opens — doGet and the template.
- The page receives everything it draws — Plain values.
- The region filter ignores capitals — Server-side filter.
- The month filter — yyyy-MM keys.

### Debugging — Debug tab, about 3 min

- Open Every bar is short. Scenario: After a change to groupTotals(), North's bar fills only about 40% of its track and no bar is ever full.
- Click Run the Broken Application. Actual: North pct 41, West 24, South 21, East 14.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test that expects pct 100 for the largest group.

### Independent extension — Overview tab, about 1 min

- Compare with last month: Add a change indicator to the Revenue tile: this month versus last month, as "+12%" or "−5%", calculated on the server.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add Dashboard, DashboardJs and DashboardCss as HTML files.
4. Run setupSales.
5. Deploy → Test deployments → open /dev.
6. Use the filters.
7. Open it on a phone.
8. Deploy for your team.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Live Dashboard Web App from Google Sheets

**Alternative title:** KPI Tiles and Bar Charts with HTML Service and CSS

**Thumbnail concept:** A dashboard with four tiles and blue bars by region, text "Live from Sheets".

**YouTube description:**

```text
A responsive sales dashboard web app built from a Sales sheet. The server reads the rows, skips invalid ones, filters by region and month, and returns ready-to-draw values: four KPI tiles (revenue, units, orders, average order) and bar charts by region, month and top product with their bar lengths in percent. The browser only draws: no totals are calculated in the page. The charts are plain HTML and CSS bars, so no chart library is needed.

In this lesson you will:
• Aggregate on the server
• Return chart-ready values
• Filter on the server
• Draw bars with CSS

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/57-spreadsheet-data-dashboard-web-app/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-057-spreadsheet-data-dashboard-web-app

Chapters (add timestamps after recording):
00:00 Weekly copy-and-paste
00:00 Reading and cleaning
00:00 Filters on the server
00:00 KPI tiles
00:00 Grouping and scaling
00:00 Drawing bars with CSS
00:00 Responsive layout
00:00 Debug the short bars
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Spreadsheet-Powered Data Dashboard. Managers ask for the same numbers every week. In about 11 minutes you will aggregate on the server and draw bars with CSS. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/57-spreadsheet-data-dashboard-web-app/ #GoogleAppsScript #Automation
```

