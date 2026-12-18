# Project 10 — Spreadsheet Operations Management Dashboard

Bring everything from Collection 1 together: combine an Orders sheet and a Tickets sheet into one Dashboard with revenue against a target, order and ticket metrics, revenue by region, color-coded statuses and a Data Issues list, driven from a custom Operations menu with settings stored in Script Properties.

## Architecture

- **Menu and settings** — Menu items call functions by name. (input: Spreadsheet opened; output: Operations menu)
- **Lock and read** — One refresh at a time; target from properties. (input: Orders, Tickets, Script Properties; output: Two tables and a target)
- **Validate and combine** — Every bad row becomes an issue with its row number. (input: Order and ticket rows; output: Metrics, regions, issues)
- **Dashboard blocks** — Three blocks written separately. (input: Metrics and regions; output: Dashboard with colored statuses)
- **Settings dialog** — Only a positive number is saved. (input: Typed target; output: REVENUE_TARGET property)

## Code walkthrough

### 1. A custom menu with onOpen() (Code.gs lines 29–36)

```javascript
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Operations")
    .addItem("Refresh dashboard", "refreshDashboard")
    .addItem("Set revenue target…", "setRevenueTarget")
    .addSeparator()
    .addItem("Show last refresh", "showLastRefresh")
    .addToUi();
```

onOpen is a simple trigger: Apps Script runs it automatically when someone with edit access opens the spreadsheet. It builds a menu called Operations. Each addItem() takes the label people see and the name of the function to run, as a string. addSeparator() draws a line, and addToUi() puts the menu on the menu bar. In the simulator, run onOpen once and the menu appears above the virtual sheet.

- **Why:** A menu turns script functions into buttons that non-programmers can find and use.
- **Input:** Spreadsheet opened
- **Output:** Operations ▸ Refresh dashboard, Set revenue target…, Show last refresh
- **Watch out:** The function name is a plain string: a typo is not caught until someone clicks the item (investigation 3).
- **Modify it:** Add a fourth item, Save snapshot, that calls saveSnapshot() from exercise 5.

### 2. Lock, read and find the target (Code.gs lines 40–49)

```javascript
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error("Another refresh is running. Try again in a moment.");
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    const orders = readTable_(ss, DASHBOARD_CONFIG.ordersSheet);
    const tickets = readTable_(ss, DASHBOARD_CONFIG.ticketsSheet);
    const target = Number(props.getProperty(DASHBOARD_CONFIG.targetProperty)) || DASHBOARD_CONFIG.defaultTarget;
```

getScriptLock() returns one lock shared by every run of the script. tryLock(10000) waits up to 10 seconds; if someone else is refreshing, it returns false and the run stops with a clear message. The rest of the work is inside try { … } finally { lock.releaseLock(); }, so the lock is always released. The target comes from Script Properties: getProperty returns a string or null, Number() converts it, and || falls back to 10,000 when it is missing.

- **Why:** Two refreshes writing the same sheet at once can interleave and leave a mixed result. Properties let people change the target without editing code.
- **Input:** REVENUE_TARGET not set
- **Output:** target 10000
- **Watch out:** Number("10,000") is NaN, so a target saved with a comma would silently use the default. setRevenueTarget strips commas before saving.
- **Modify it:** Read maxTicketAgeDays from a property too, with the config value as the default.

### 3. Validate and combine order rows (Code.gs lines 77–88)

```javascript
  for (let i = 1; i < orders.length; i++) {
    const [id, date, customer, region, amount, status] = orders[i];
    const row = i + 1; // sheet row number
    if (!id) continue;
    if (!(date instanceof Date)) { issues.push(["Orders", row, "Date is not a date"]); continue; }
    if (typeof amount !== "number" || amount <= 0) { issues.push(["Orders", row, "Amount is not a positive number"]); continue; }
    if (!DASHBOARD_CONFIG.orderStatuses.includes(status)) { issues.push(["Orders", row, "Unknown status: " + status]); continue; }
    if (status === "Cancelled" || Utilities.formatDate(date, tz, "yyyy-MM") !== month) continue;
    revenue = round2_(revenue + amount);
    orderCount++;
    if (status === "Processing") processing++;
    byRegion.set(region, round2_((byRegion.get(region) || 0) + amount));
```

The loop starts at 1 to skip the header; i + 1 is the row number in the sheet. Blank rows are skipped. A row with a date that is not a Date, an amount that is not a positive number or a status not in the configured list becomes an issue such as ["Orders", 9, "Unknown status: Shiped"], and continue moves to the next row. Valid rows that are cancelled or from another month are ignored. Everything left counts as revenue, per order and per region.

- **Why:** The dashboard must never hide bad data. Listing each problem with its row turns "the numbers look odd" into a short to-do list.
- **Input:** ["O-1007", 2026-03-14, "Fjord AS", "North", 760, "Shiped"]
- **Output:** issue: Orders row 9, Unknown status: Shiped
- **Watch out:** Removing the Cancelled check inflates revenue by every cancelled order (investigation 2).
- **Modify it:** Count Processing orders separately as pipeline instead of revenue.

### 4. Write the dashboard in blocks (Code.gs lines 144–159)

```javascript
function writeDashboard_(ss, result, refreshed) {
  const sheet = ss.getSheetByName(DASHBOARD_CONFIG.dashboardSheet) || ss.insertSheet(DASHBOARD_CONFIG.dashboardSheet);
  sheet.clear();
  sheet.getRange(1, 1, 1, 2).setValues([["Operations Dashboard", "Refreshed " + refreshed]]);
  sheet.getRange(1, 1).setFontWeight("bold");

  const metrics = [["Metric", "Value", "Status"]].concat(result.metrics);
  sheet.getRange(3, 1, metrics.length, 3).setValues(metrics);
  sheet.getRange(3, 1, 1, 3).setFontWeight("bold");

  const regions = [["Region", "Revenue"]].concat(result.regions.length ? result.regions : [["(none)", 0]]);
  sheet.getRange(3, 5, regions.length, 2).setValues(regions);
  sheet.getRange(3, 5, 1, 2).setFontWeight("bold");

  const colors = result.metrics.map(([name, value, status]) => [STATUS_COLORS[status] || null]);
  sheet.getRange(4, 3, colors.length, 1).setBackgrounds(colors);
```

sheet.clear() removes old values and colors. The title and refresh time go in A1:B1, the metrics table (Metric | Value | Status) starts at A3, and the region table starts at E3, each with its own setValues() call because the blocks have different sizes. The Status column is colored with one setBackgrounds() call: each status is looked up in STATUS_COLORS, and a blank status gets null (no color).

- **Why:** Blocks keep the layout readable and let each table grow without overlapping the other.
- **Input:** 10 metrics, 3 regions
- **Output:** Dashboard A1:F13 with colored statuses
- **Watch out:** If more regions than metrics appeared, the region block would still fit because it is in its own columns.
- **Modify it:** Add a third block at H3 with the five most recent orders.

### 5. Ask for a target and validate it (Code.gs lines 124–133)

```javascript
function setRevenueTarget() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt("Revenue target", "Monthly revenue target (a positive number):", ui.ButtonSet.OK_CANCEL);
  if (response.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const value = Number(String(response.getResponseText()).replace(/[, ]/g, ""));
  if (!(value > 0)) {
    ui.alert("Target not changed", "Please enter a positive number, for example 12000.", ui.ButtonSet.OK);
    return "invalid";
  }
  PropertiesService.getScriptProperties().setProperty(DASHBOARD_CONFIG.targetProperty, String(value));
```

ui.prompt shows a dialog with OK and Cancel. If the user cancels, nothing changes. Otherwise commas and spaces are removed and the text is converted with Number(): "12,000" becomes 12000, "abc" becomes NaN. !(value > 0) rejects NaN, zero and negatives with an alert. A valid number is saved as a string in Script Properties and confirmed with another alert. In the simulator, a small in-page dialog answers the prompt.

- **Why:** Settings typed by people need the same validation as data typed by people.
- **Input:** "12,000"
- **Output:** REVENUE_TARGET = "12000"
- **Watch out:** Prompts need a person: calling setRevenueTarget from a time-driven trigger would fail.
- **Modify it:** Also ask for the overdue limit in days and save it as a second property.

## Guided build

1. **Load the two sources** — Open the Data tab and click Load Sample Data. Expected: Orders and Tickets sheets. Checkpoint: Both sheets are loaded
2. **Menu, lock and inputs** — Write onOpen() and the start of refreshDashboard(): lock, read both sheets and the target. Run onOpen, then Check Step. Expected: An Operations menu; 8 orders, 5 tickets, target 10000 (8000 when the property is set). Checkpoint: Menu and inputs work
3. **Order metrics** — In buildDashboard(), validate each order and calculate revenue, orders and regions. Click Check Step. Expected: Revenue 8250 (Behind), 4 orders, 1 processing; two order issues. Checkpoint: Order metrics are correct
4. **Ticket metrics** — Add the ticket loop: open, high priority, oldest age. Click Check Step. Expected: 3 open, 2 high priority, oldest 13 days (Overdue); 3 issues. Checkpoint: Ticket metrics are correct
5. **Write the dashboard** — Write the Dashboard blocks and Data Issues, save LAST_REFRESH and show a toast. Click Check Step (it runs twice). Expected: Dashboard, regions and issues match; LAST_REFRESH is 2026-03-16 09:00. Checkpoint: Dashboard matches
6. **Settings dialogs** — Add setRevenueTarget() and showLastRefresh(). Click Check Step (it answers the prompt with 12,000, then abc). Expected: 12,000 is saved as 12000; abc is rejected with an alert. Checkpoint: Dialogs work

## Reflection

- Which metric on your own dashboard would people look at first?
- Who should be allowed to change the target?
- What should happen when Data issues is not zero?
- Which other settings would you move into Script Properties?
- What would you add to make the dashboard trustworthy for your manager?

