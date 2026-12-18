# Project 10 — Guided exercises

## 1. Read the dashboard (understand)

**Objective:** Follow the numbers for the sample data.

**Instructions:** Use the trace and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. 2400 + 1250 + 3100 + 1500.
2. Look at O-1003's status.
3. Which service keeps values between runs?

<details><summary>Solution</summary>

8250; it is Cancelled; in Script Properties (REVENUE_TARGET).

**Why:** The trace shows why each row counts, is ignored or is an issue.

</details>

## 2. Add a Close status (modify)

**Objective:** Change a status rule.

**Instructions:** Revenue status: On target from 100%, Close from 80%, otherwise Behind.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 82.5% shows Close; with a target of 20000 it shows Behind.

**Hints:**

1. Find percent >= 100 ? … in buildDashboard.
2. Chain a second ternary: percent >= 80 ? "Close" : "Behind".
3. STATUS_COLORS can get a Close color too (optional).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
percent >= 100 ? "On target" : "Behind"
```

with:

```javascript
percent >= 100 ? "On target" : percent >= 80 ? "Close" : "Behind"
```

**Why:** Status rules are one line; tests with two targets check both branches.

</details>

## 3. Count customers (build)

**Objective:** Add a metric.

**Instructions:** Add a Customers this month metric (distinct customers among counted orders) right after Orders this month.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Customers this month 3 (Acme Co ordered twice); Data issues moves to row 14.

**Hints:**

1. const customers = new Set(); next to byRegion.
2. customers.add(customer) where orderCount++ is.
3. Insert ["Customers this month", customers.size, ""] after the Orders this month row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const byRegion = new Map();
```

with:

```javascript
  const byRegion = new Map();
  const customers = new Set();
```

In `Code.gs` replace:

```javascript
    orderCount++;
```

with:

```javascript
    orderCount++;
    customers.add(customer);
```

In `Code.gs` replace:

```javascript
    ["Orders this month", orderCount, ""],
```

with:

```javascript
    ["Orders this month", orderCount, ""],
    ["Customers this month", customers.size, ""],
```

**Why:** Because colors are built from the metrics array, the new row is colored correctly without other changes.

</details>

## 4. Test In progress tickets (test)

**Objective:** Protect the open-ticket rule.

**Instructions:** Add a test: a High ticket with status In progress counts as open. Verify runs your tests on the real code and on a version that only counts status Open.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the closed tickets test.
2. buildDashboard([O_HEAD], [T_HEAD, ["T1", d(12), "A", "High", "In progress"]], 1000, NOW, TZ)
3. Expect r.stats.openTickets to be 1.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("ticket age is in whole days"
```

with:

```javascript
    test_("in progress tickets are open", () => {
      const r = buildDashboard([O_HEAD], [T_HEAD, ["T1", d(12), "A", "High", "In progress"]], 1000, NOW, TZ);
      assertEqual_(r.stats.openTickets, 1);
    }),
    test_("ticket age is in whole days"
```

**Why:** "Open" means "not closed". The test documents that definition.

</details>

## 5. Keep a history (extend)

**Objective:** Reuse buildDashboard() to track numbers over time.

**Instructions:** Add saveSnapshot(): append Time | Revenue | Open tickets | Data issues to a History sheet (create it with a header the first time). Verify runs it twice.

**Starting point:** the complete solution with the `sample` data

**Expected result:** History has a header and two rows: 2026-03-16 09:00, 8250, 3, 3.

**Hints:**

1. Calculate with buildDashboard(readTable_(…), readTable_(…), target, now, tz).
2. Create the sheet and appendRow() the header only if it does not exist.
3. appendRow() adds one row at the bottom each run.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu item: shows when the dashboard was last refreshed. */
```

with:

```javascript
/** Appends the key numbers of this moment to a History sheet (one row per run). */
function saveSnapshot() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const now = new Date();
  const target = Number(PropertiesService.getScriptProperties().getProperty(DASHBOARD_CONFIG.targetProperty)) || DASHBOARD_CONFIG.defaultTarget;
  const result = buildDashboard(readTable_(ss, DASHBOARD_CONFIG.ordersSheet), readTable_(ss, DASHBOARD_CONFIG.ticketsSheet), target, now, tz);
  let sheet = ss.getSheetByName("History");
  if (!sheet) {
    sheet = ss.insertSheet("History");
    sheet.appendRow(["Time", "Revenue", "Open tickets", "Data issues"]);
  }
  sheet.appendRow([Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm"), result.stats.revenue, result.stats.openTickets, result.stats.issues]);
}

/** Menu item: shows when the dashboard was last refreshed. */
```

**Why:** History is the one sheet that is appended to instead of rebuilt; a time-driven trigger could call saveSnapshot daily.

</details>

## Debugging investigations

### Revenue dropped by 2,400

Monday's dashboard shows revenue of 5,850, but Acme's 2,400 order on 2 March definitely shipped.

**Expected:** Revenue 8250; 3 data issues.

**Actual:** Ran without an error, but revenue is 5850 and Data issues shows 4.

**Symptoms:**

- Data Issues has a new row: Orders 3, Unknown status: shipped.
- East revenue dropped to 1500.
- The order looks correct at a glance.

**Hints:**

1. Open the Data Issues sheet.
2. Compare shipped with the allowed statuses.
3. includes() is case-sensitive.

<details><summary>Cause and fix</summary>

The status is typed in lower case, which is not an allowed status, so the row is reported as an issue

The dashboard did not hide the problem: it listed it with its row number.

**Prevention:** Add a drop-down (data validation list) to the Status column, or compare statuses case-insensitively on purpose.

</details>

### Revenue is too high

Finance says the dashboard's revenue of 9,230 is 980 more than what was actually sold this month.

**Expected:** Revenue 8250.

**Actual:** Ran without an error, but revenue is 9230 and East shows 4880.

**Symptoms:**

- 980 is exactly the cancelled Cobalt order.
- Orders this month is 5 instead of 4.
- No data issue is reported.

**Hints:**

1. Which order is worth 980?
2. What is its status?
3. Where should cancelled orders be skipped?

<details><summary>Cause and fix</summary>

The Cancelled check was removed, so cancelled orders count as revenue

A business rule lived in one condition; a tidy-up removed it without any error.

**Prevention:** Keep the "revenue excludes cancelled orders" unit test, and compare the dashboard with an expected table after changes.

</details>

### The menu item does nothing

After someone edited onOpen(), Operations → Refresh dashboard shows an error instead of refreshing.

**Expected:** Refresh dashboard → refreshDashboard.

**Actual:** The menu appears, but clicking Refresh dashboard fails: Script function not found: refreshDashbord.

**Symptoms:**

- onOpen runs without an error.
- The other two menu items work.
- Running refreshDashboard from the function list works.

**Hints:**

1. Compare the second argument of addItem with the function name.
2. Function names in menus are plain strings.
3. Look closely at the spelling.

<details><summary>Cause and fix</summary>

The function name in addItem() is misspelled (refreshDashbord), and strings are not checked until the item is clicked

Menus refer to functions by name. A typo is only discovered when someone clicks.

**Prevention:** Click every menu item after changing onOpen(), or test the menu as this investigation does.

</details>

## Experiments

1. **Lower the target** — Set Script Property REVENUE_TARGET = 8000. Predict: Set the REVENUE_TARGET property to 8000. What does the revenue status say? Expected: 103.1% of target, On target (green).
2. **Fix a typo in the data** — Set Orders!F9 to Shipped. Predict: Correct Shiped to Shipped in Orders!F9. What is the revenue? Expected: Revenue 9010, North 3860, 2 data issues.
3. **Close the oldest ticket** — Set Tickets!E2 to Closed. Predict: Close T-501 (opened 3 March). How old is the oldest open ticket now? Expected: Oldest open ticket 6 days, OK; 2 open, 1 high priority.
4. **Relax the overdue limit** — Edit DASHBOARD_CONFIG.maxTicketAgeDays. Predict: Change maxTicketAgeDays to 14. What status does the 13-day ticket get? Expected: Oldest open ticket 13 days, OK (green).
5. **Accept a new priority** — Edit DASHBOARD_CONFIG.priorities. Predict: Add Urgent to the allowed priorities. How many open tickets are there? Expected: 4 open tickets; 2 data issues.
