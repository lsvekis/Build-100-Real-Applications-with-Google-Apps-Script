# Project 06 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build an inventory monitor in Google Apps Script that calculates current stock from a log of deliveries and usage, flags what needs reordering, suggests how much to order and color-codes the results.

**Learning objectives**

- Join two tables by SKU with a Map
- Apply a movement log to opening balances
- Turn thresholds into statuses and quantities
- Color cells with setBackgrounds

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 06
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After updateStockStatus runs, Stock Status shows Printer Paper 35 (OK, green), Toner 3 (Reorder 9, yellow), Pens 40 (Reorder 160, yellow) and Staples 0 (Out of stock, reorder 30, red). The log shows 2 skipped movements: an unknown SKU and a RETURN type.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Hand-kept stock levels drift and run out unnoticed. Expected: The colored preview.
2. **Show the two tables** — Show: Products and Movements. Click: Data tab → Products, then Movements. Explain: Master data and a log; spot the two bad movements. Expected: 4 products, 7 movements.
3. **Opening balances** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: A Map from SKU to stock joins the tables. Expected: Map code highlighted.
4. **Apply movements** — Show: Card 3 and the trace. Click: Next card, Step Through Example. Highlight: card 3. Explain: IN adds, OUT subtracts, bad rows are counted. Expected: Running stock in the trace.
5. **Predict** — Show: Movements. Explain: Ask: how much Toner is left, and should we order? (3, yes, 9) Expected: Viewers predict.
6. **Business rules** — Show: Card 4. Click: Next card. Highlight: card 4. Explain: Status, days of cover, reorder quantity. Expected: Rules highlighted.
7. **Colors** — Show: Card 5. Click: Next card. Highlight: card 5. Explain: One setBackgrounds call with a 2D array. Expected: Write code highlighted.
8. **Run the monitor** — Show: Run tab. Click: Run Application, Stock Status. Explain: Green, yellow, red. Expected: 35 OK, 3 Reorder 9, 40 Reorder 160, 0 Out of stock 30.
9. **Record a delivery** — Show: Experiment 1. Click: Experiments → Record a delivery. Explain: Log the delivery and Toner turns green. Expected: Toner OK.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Smarter reorder rules. Explain: Ask for usage-based reordering and verify it. Expected: The prompt with your code.

**Closing takeaway.** We've built an inventory monitor that calculates stock from a movement log, flags what to reorder with a suggested quantity, colors the results and counts bad rows instead of hiding them. Try it with your own products, then add usage-based reordering.

**Optional extension.** Type '15 in a Qty cell and show the skipped count rising (investigation 1).

## Complete project lesson (16 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build an inventory monitor in Google Apps Script that calculates current stock from a log of deliveries and usage, flags what needs reordering, suggests how much to order and color-codes the results.
- Problem: Stock levels kept by hand drift from reality: someone forgets to subtract a delivery note, a product runs out before anyone notices, and the reorder list is rebuilt from memory every Friday.
- Who uses it: Small business owners, office managers, warehouse and retail staff, school and lab coordinators.

### Architecture — Learn tab, about 2 min

- Click the Read two tables stage: readTable_ stops with a clear message if either sheet is missing.
- Click the Opening balances stage: Each SKU gets its opening stock; duplicates stop the run.
- Click the Apply movements stage: IN adds, OUT subtracts; invalid rows are counted and skipped.
- Click the Business rules stage: Thresholds decide the status and the reorder quantity.
- Click the Colored Stock Status stage: One write for values, one for colors.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Movements sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create Products and Movements sheets and paste the sample CSVs into A1, or run setupInventory from Setup.gs.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the inventory: Open the Data tab and click Load Sample Data. Expected: Two sheets: Products and Movements.
- Step 2 — Read both tables: Read Products and Movements with readTable_() and log their sizes. Click Check Step. Expected: The log shows 4 products, 7 movements; without Products the run stops.
- Step 3 — Calculate current stock: Put opening stock in a Map, apply IN/OUT movements and count skipped rows. Click Check Step. Expected: [["P-100",35],["P-200",3],["P-300",40],["P-400",0]] skipped 2.
- Step 4 — Apply the business rules: Add statusFor(), days of cover and the reorder quantity. Click Check Step. Expected: Toner is Reorder 9, Pens Reorder 160, Staples Out of stock 30.
- Step 5 — Write and color the sheet: Write Stock Status and color the Status column with setBackgrounds(). Click Check Step (it runs twice). Expected: The colored table, identical after a second run; inputs unchanged.

### Code explanation — Code tab, about 3 min

- Card 1 Read the two tables (Code.gs lines 88–93): Reading in one place, with one error message pattern, keeps the main function short and the calculation testable.
- Card 2 Opening balances in a Map (Code.gs lines 49–55): The Map is the join between the two tables: movements will look products up by SKU.
- Card 3 Apply the movement log (Code.gs lines 59–65): Bad movement rows are common. Counting them tells you to look, without letting them corrupt the stock.
- Card 4 Status, days of cover and reorder quantity (Code.gs lines 69–76): Turning numbers into decisions (what to order, how urgent) is what makes the sheet useful.
- Card 5 Write and color the Stock Status sheet (Code.gs lines 30–35): Color makes the urgent rows visible at a glance; batching keeps it fast.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After updateStockStatus runs, Stock Status shows Printer Paper 35 (OK, green), Toner 3 (Reorder 9, yellow), Pens 40 (Reorder 160, yellow) and Staples 0 (Out of stock, reorder 30, red). The log shows 2 skipped movements: an unknown SKU and a RETURN type.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 11 local tests should pass.
- Sample data produces the expected Stock Status — Stock, cover, status and reorder quantity.
- Execution log counts statuses and skipped movements — Unknown SKU and RETURN are counted.
- Status cells are colored — Green, yellow and red.
- A duplicate SKU stops the run — Ambiguous master data is not guessed.

### Debugging — Debug tab, about 2 min

- Open Printer Paper looks too healthy. Scenario: The storeroom counted 35 reams of Printer Paper, but Stock Status says 50. Nobody changed the code.
- Click Run the Broken Application. Actual: Ran without an error, but Printer Paper shows 50 and the log says skippedMovements 3.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Watch skippedMovements, add data validation (number > 0) to the Qty column, or list skipped rows in a report.

### Independent extension — Overview tab, about 1 min

- Usage-based reordering: Calculate average daily usage from the last 14 days of OUT movements and add supplier lead time, so the reorder decision adapts to demand.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Products.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select updateStockStatus in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Also create the Movements tab. Inspect the colored Stock Status tab.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an Automated Inventory Monitor with Reorder Alerts in Google Sheets

**Alternative title:** Low-Stock Alerts and Reorder Quantities with Apps Script

**Thumbnail concept:** A Stock Status table with green, yellow and red status cells and a Reorder Qty column, text "Never run out".

**YouTube description:**

```text
Calculate current stock from opening stock plus IN and OUT movements, work out days of cover, flag products to reorder or that are out of stock, and write a color-coded Stock Status sheet with suggested reorder quantities.

In this lesson you will:
• Join two tables by SKU with a Map
• Apply a movement log to opening balances
• Turn thresholds into statuses and quantities
• Color cells with setBackgrounds

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/06-automated-inventory-monitor/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-006-automated-inventory-monitor

Chapters (add timestamps after recording):
00:00 Stock that drifts
00:00 Products and movements
00:00 Join with a Map
00:00 Apply the log
00:00 Business rules
00:00 Color with setBackgrounds
00:00 Run the monitor
00:00 Record a delivery
00:00 Debug a text quantity
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Inventory Monitor. Stock levels kept by hand drift from reality: someone forgets to subtract a delivery note, a product runs out before anyone notices, and the reorder list is rebuilt from memory every Friday.. In about 7 minutes you will join two tables by SKU with a Map and color cells with setBackgrounds. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/06-automated-inventory-monitor/ #GoogleAppsScript #Automation
```

