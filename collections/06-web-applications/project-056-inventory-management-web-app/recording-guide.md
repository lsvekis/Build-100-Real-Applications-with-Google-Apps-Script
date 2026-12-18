# Project 56 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll build an inventory web app where stock only changes through logged movements.

**Learning objectives**

- Search and flag low stock
- Decide signs by reason
- Never go below zero
- Log every change

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 56
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data the Items sheet has five items and three are at or below their reorder level, shown in red with a "3 low" badge. Recording Received 10 for KBD-210 sets its quantity to 16 and adds a movement row. Trying to sell 5 of MSE-115 is refused: "Only 3 in stock: cannot remove 5." Creating TBL-050 Tablet stand with 8 in stock adds an item and its opening movement.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Numbers without reasons. Expected: The preview paragraph.
2. **The sheets** — Show: Data tab. Click: Data tab → Items. Explain: Items and Movements. Expected: The sheet.
3. **Open the app** — Show: Run tab. Click: Run Application. Highlight: card 2. Explain: Three low items. Expected: 3 low.
4. **Forms** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: One submit helper. Expected: submit() highlighted.
5. **Search** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Low flags and counts. Expected: searchItems highlighted.
6. **Rules** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: The reason decides the sign. Expected: validateAdjustment highlighted.
7. **Lock** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Read, check, write, log. Expected: adjustStock highlighted.
8. **Record movements** — Show: Run tab. Click: Receive 10 keyboards, try to sell 5 mice. Type: `10 · 5`. Highlight: card 5. Explain: Never below zero. Expected: KBD-210 is 16; the sale is refused.
9. **Debug** — Show: Investigation 2. Click: Debugging → Sales add stock. Highlight: card 3. Explain: The missing reason. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the inventory app. Explain: A reorder list. Expected: The prompt with your code.

**Closing takeaway.** We've built an inventory app with a movement log. Next, we'll build a dashboard from spreadsheet data.

**Optional extension.** Show the larger dataset: a lower-case SKU and zero stock.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an inventory web app where stock only changes through logged movements.
- Problem: Stock levels are typed over directly in a sheet. Nobody knows why a number changed, sold items are sometimes added instead of removed, quantities go negative and low stock is noticed only when a customer asks.
- Who uses it: Small shops, offices, labs, schools and clubs that keep equipment or stock in a sheet.

### Architecture — Learn tab, about 3 min

- Click the Serve the page stage: The page loads items afterwards.
- Click the Search and flag low stock stage: qty <= reorder level.
- Click the Movement rules stage: The reason decides the sign.
- Click the Lock and apply stage: Never below zero.
- Click the Write and log stage: Every number is explained.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Items sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupInventory() once: it creates Items with four practice items and an empty Movements log.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the inventory: Open the Data tab: Items and Movements. Open Inventory.html in the Code tab. Expected: Which items are at or below their reorder level?
- Step 2 — Search items: Write searchItems(). Click Check Step: it lists everything, then searches for cables. Expected: 5 items with 3 low; 2 cables.
- Step 3 — Movement rules: Write validateAdjustment(). Click Check Step: it receives 10 keyboards and sells 2 monitors typed as a positive number. Expected: KBD-210 is 16; MON-300 is 10.
- Step 4 — Never below zero: Write applyChange(). Click Check Step, then Run Application and record movements in the simulated web app. Expected: Selling 5 of 3 mice is refused and nothing is logged.

### Code explanation — Code tab, about 6 min

- Card 1 One submit helper, two server functions (InventoryJs.html lines 37–46): One tested pattern for every form on the page.
- Card 2 Search and low-stock counts (Code.gs lines 36–43): The table, the filter and the badge come from one call.
- Card 3 The reason decides the sign (Code.gs lines 94–106): Typing 5 or -5 for a sale gives the same, correct result.
- Card 4 Lock, then apply the change (Code.gs lines 62–75): The check and the write must be one step for everyone.
- Card 5 Never below zero (Code.gs lines 110–113): The most important rule lives in one tested place.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Items sheet has five items and three are at or below their reorder level, shown in red with a "3 low" badge. Recording Received 10 for KBD-210 sets its quantity to 16 and adds a movement row. Trying to sell 5 of MSE-115 is refused: "Only 3 in stock: cannot remove 5." Creating TBL-050 Tablet stand with 8 in stock adds an item and its opening movement.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 11 local tests should pass.
- The app opens — doGet and the template.
- The page receives every item with low flags — Plain items.
- Receiving stock updates and logs — Quantity and log.
- A positive sale still removes stock — The reason decides.

### Debugging — Debug tab, about 3 min

- Open Minus two mice. Scenario: After a "tidy-up" of applyChange(), MSE-115 shows -2 after someone sold 5. The Movements log says Balance -2.
- Click Run the Broken Application. Actual: The sale is saved and MSE-115 is now -2.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test "stock never goes below zero".

### Independent extension — Overview tab, about 1 min

- Stock history for one item: Add a History button per row: getHistory(sku) returns the last 10 movements for that SKU as text values, shown in a panel.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add Inventory, InventoryJs and InventoryCss as HTML files.
4. Run setupInventory.
5. Deploy → Test deployments → open /dev.
6. Record movements and create an item.
7. Check the Movements log.
8. Deploy for your team.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an Inventory Management Web App with a Stock Log

**Alternative title:** Stock Movements, Low-Stock Alerts and Locks in Apps Script

**Thumbnail concept:** An inventory table with three red rows and a "3 low" badge, text "Never below zero".

**YouTube description:**

```text
An inventory web app for an Items sheet with a Movements log. People search items, filter to low stock, create items and record stock movements with a reason. Received always adds, Sold and Damaged always remove, Count correction can go either way, and stock can never go below zero. Every change is written to Movements with who made it and the new balance, under a script lock.

In this lesson you will:
• Search and flag low stock
• Decide signs by reason
• Never go below zero
• Log every change

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/56-inventory-management-web-app/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-056-inventory-management-web-app

Chapters (add timestamps after recording):
00:00 Numbers without reasons
00:00 Items and movements
00:00 Search and low stock
00:00 One submit helper
00:00 Signs by reason
00:00 Locks
00:00 Never below zero
00:00 The movement log
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Interactive Inventory Management Web Application. Stock levels are typed over directly in a sheet. In about 12 minutes you will search and flag low stock and log every change. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/56-inventory-management-web-app/ #GoogleAppsScript #Automation
```

