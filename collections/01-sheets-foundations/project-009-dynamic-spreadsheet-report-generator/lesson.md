# Project 09 — Dynamic Spreadsheet Report Generator

Let users choose a date range, regions, categories, a minimum amount and a grouping in a Report Settings sheet; validate those settings, filter the data with one predicate function and write a filtered report plus a grouped summary.

## Architecture

- **Read settings** — Labels become keys; values keep their types. (input: Report Settings rows; output: { Start Date, End Date, Region, … })
- **Validate criteria** — Bad settings stop the run with a plain message. (input: Settings object; output: Criteria object)
- **Filter rows** — One predicate applies every criterion. (input: Sales rows + criteria; output: 7 matching rows)
- **Group and sort** — Group by the user's chosen column. (input: Matching rows; output: Summary by Rep)
- **Report, summary, log** — The log says exactly what was filtered. (input: Rows, summary, criteria; output: Two sheets and a criteria line)

## Code walkthrough

### 1. Settings sheet to object (Code.gs lines 32–38)

```javascript
function readSettings(values) {
  const settings = {};
  values.slice(1).forEach(([name, value]) => {
    const key = String(name).trim();
    if (key) settings[key] = value;
  });
  return settings;
```

Each row after the header is destructured into name and value. The label is trimmed and used as a key, so " Region " still becomes Region; rows without a label are ignored. Values keep the type getValues() gave them: Start Date is a Date, Min Amount a number, Region a string. The rest of the code reads settings["Start Date"] instead of a cell address.

- **Why:** Users edit labels and values they can read; the code never depends on which row a setting is in.
- **Input:** [["Setting", "Value"], ["Start Date", 2026-03-01], …, ["Group By", "Rep"]]
- **Output:** { "Start Date": Date, "End Date": Date, Region: "East, West", Category: "", "Min Amount": 100, "Group By": "Rep" }
- **Watch out:** A misspelled label ("Start date") becomes a different key and the setting is silently ignored.
- **Modify it:** Warn about unknown labels by comparing Object.keys(settings) with the expected list.

### 2. Validate before filtering (Code.gs lines 42–56)

```javascript
function parseCriteria(settings) {
  const start = dateSetting_(settings, "Start Date");
  const end = dateSetting_(settings, "End Date");
  if (start && end && start > end) {
    throw new Error("Report Settings: Start Date is after End Date.");
  }

  const min = settings["Min Amount"];
  if (min !== undefined && min !== "" && typeof min !== "number") {
    throw new Error("Report Settings: Min Amount must be a number.");
  }

  const groupBy = String(settings["Group By"] || "Category").trim();
  if (!REPORT_CONFIG.groupable.includes(groupBy)) {
    throw new Error("Report Settings: Group By must be one of " + REPORT_CONFIG.groupable.join(", ") + ".");
```

dateSetting_ returns null for a blank date and throws if the value is not a real Date (for example "1st March" typed as text). A Start Date after the End Date is rejected. Min Amount must be blank or a number. Group By defaults to Category and must be one of the allowed columns. Every message starts with "Report Settings:" so the user knows where to look.

- **Why:** Settings are typed by people. Checking them first turns a confusing empty report into a clear instruction.
- **Input:** { "Group By": "Month", … }
- **Output:** Exception: Report Settings: Group By must be one of Region, Category, Rep.
- **Watch out:** A date typed as text is not a Date; the run stops (investigation 1). That is better than silently ignoring the filter.
- **Modify it:** Add a Max Amount setting with the same check as Min Amount.

### 3. One predicate for every criterion (Code.gs lines 70–77)

```javascript
function matches(row, cols, c) {
  const date = row[cols.Date];
  if (!(date instanceof Date) || typeof row[cols.Amount] !== "number") return false;
  if (c.start && date < c.start) return false;
  if (c.end && date > c.end) return false;
  if (c.regions.length && !c.regions.includes(String(row[cols.Region]).trim().toLowerCase())) return false;
  if (c.categories.length && !c.categories.includes(String(row[cols.Category]).trim().toLowerCase())) return false;
  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;
```

matches() answers one question: should this row be in the report? It returns false at the first criterion that fails. Rows without a real date or a numeric amount never match. Each optional criterion is skipped when blank: if c.start is null the start check does nothing, and an empty regions list matches every region. Regions and categories are compared in lower case, so "west" matches West. The end date is inclusive: a sale on 15 March is kept.

- **Why:** Keeping all the rules in one small function makes them easy to read, test and extend.
- **Input:** [2026-03-15, "west", "Services", "Ben", 410]
- **Output:** true
- **Watch out:** Writing date >= c.end makes the end date exclusive and drops the last day (investigation 2).
- **Modify it:** Add a Rep setting: one more line with the same shape as the Region check (exercise 3).

### 4. Group by the user's choice (Code.gs lines 87–97)

```javascript
  const groups = new Map();
  keep.forEach(row => {
    const key = String(row[cols[criteria.groupBy]]).trim();
    const g = groups.get(key) || { count: 0, total: 0 };
    g.count++;
    g.total = round2_(g.total + row[cols.Amount]);
    groups.set(key, g);
  });

  const summary = Array.from(groups, ([key, g]) => [key, g.count, g.total, round2_(g.total / g.count)])
    .sort((a, b) => b[2] - a[2]);
```

criteria.groupBy is a column name such as Rep; cols[criteria.groupBy] is its index, so the same code groups by Region, Category or Rep. Each group keeps a count and a running total, rounded to cents. Array.from(groups, fn) turns the Map into rows [key, count, total, average], and sort() puts the largest total first. Ana: 1200 + 150 + 500 = 1850 in 3 sales, average 616.67.

- **Why:** Letting the user pick the grouping removes the need for three nearly identical reports.
- **Input:** 7 matching rows, groupBy "Rep"
- **Output:** [["Ana", 3, 1850, 616.67], ["Ben", 3, 1350, 450], ["Cara", 1, 220, 220]]
- **Watch out:** Dividing a group's total by all matching rows instead of the group's count gives wrong averages (investigation 3).
- **Modify it:** Add a Share column: group total ÷ overall total, as a percentage.

### 5. Explain the report in the log (Code.gs lines 104–108)

```javascript
function describeCriteria(c, tz) {
  const day = d => d ? Utilities.formatDate(d, tz, "yyyy-MM-dd") : "any";
  const all = list => list.length ? list.join(", ") : "all";
  return day(c.start) + " to " + day(c.end) + "; region " + all(c.regions) + "; category " + all(c.categories) +
    "; min " + (c.minAmount === null ? "none" : c.minAmount) + "; by " + c.groupBy;
```

describeCriteria turns the criteria back into one readable line: dates formatted with Utilities.formatDate in the spreadsheet's time zone (or "any" when blank), lists joined with commas (or "all"), the minimum (or "none") and the grouping. generateReport logs it with the row count: "2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep → 7 rows".

- **Why:** When someone asks "where did this number come from?", the log answers it.
- **Input:** criteria object
- **Output:** "2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep"
- **Watch out:** Logging the raw object would print dates in UTC ISO format, which is harder to read and can show the previous day.
- **Modify it:** Also write the criteria line into Filtered Report above the table.

## Guided build

1. **Load sales and settings** — Open the Data tab and click Load Sample Data. Expected: Sales and Report Settings sheets. Checkpoint: Both sheets are loaded
2. **Read the settings** — Read both sheets and turn Report Settings into an object. Click Check Step. Expected: Start Date, End Date, Region, Category, Min Amount, Group By | Region East, West. Checkpoint: Settings are read
3. **Validate the criteria** — Add parseCriteria() and describeCriteria(). Click Check Step. Expected: 2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep; Group By Month is rejected. Checkpoint: Criteria are validated
4. **Filter and group** — Add matches() and buildReport(). Click Check Step. Expected: 7 rows; Ana 1850, Ben 1350, Cara 220. Checkpoint: Filter and summary are correct
5. **Write the report** — Write Filtered Report and Report Summary and log the criteria. Click Check Step (it runs twice). Expected: Both tables match; inputs unchanged. Checkpoint: Report and summary match

## Reflection

- Which report do you rebuild by hand most often?
- Which settings would your colleagues need?
- What is the best message for a setting that matches nothing?
- Who should be allowed to edit Report Settings?
- How would you prove which criteria produced last month's numbers?

