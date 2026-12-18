# Project 96 — Intelligent Business Reporting Platform

A weekly reporting platform that combines spreadsheet metrics, automated reports and AI-assisted analysis. Metrics are rows in a sheet (column, sum, average or count, and an optional target). The script calculates every number for this week and the week before, writes a report Doc with tables, and asks Gemini only for a short summary of those numbers. If the summary quotes any number that is not in the tables, it is withheld and the report goes out with the numbers alone. One report per week, recorded in a sheet, built by a Monday trigger.

## Architecture

- **Metrics** — Configuration, not code. (input: Metrics sheet; output: Metric definitions)
- **Clean the data** — Text in a number column is skipped. (input: Sales; output: Usable rows, skipped count)
- **Calculate** — Every number in code. (input: Rows, two weeks; output: Metric lines)
- **Summarise and check** — Quoted numbers must be in the tables. (input: Calculated numbers; output: Checked or withheld summary)
- **Write the report** — One Doc per week. (input: Tables, summary; output: Weekly report Doc)
- **Once a week** — Built once; Waiting or Failed weeks again. (input: Monday trigger; output: Reports row)

## Code walkthrough

### 1. Clean before calculating (Code.gs lines 78–96)

```javascript
function cleanRows_(values, metrics, tz) {
  const head = values[0].map(h => String(h).trim());
  const need = metrics.map(m => m.column).filter((c, i, a) => a.indexOf(c) === i);
  need.forEach(c => {
    if (head.indexOf(c) < 0) throw new Error("Metrics: the column " + c + " is not in " + REPORT.salesSheet + ".");
  });
  const rows = [];
  let skipped = 0;
  values.slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const date = r[head.indexOf("Date")];
    const bad = !(date instanceof Date) || need.some(c => typeof r[head.indexOf(c)] !== "number");
    if (bad) {
      skipped++;
      return;
    }
    const v = {};
    need.forEach(c => { v[c] = r[head.indexOf(c)]; });
    rows.push({ day: Utilities.formatDate(date, tz, "yyyy-MM-dd"), region: String(r[head.indexOf("Region")]), values: v });
```

Every column a metric uses must exist in Sales. A row without a real date, or with anything but a number in one of those columns, is skipped and counted; the others become { day, region, values }.

- **Why:** A single n/a turns a sum into text. Counting skipped rows tells readers the report is complete or not.
- **Input:** 16 sales rows
- **Output:** 14 used, 2 skipped
- **Watch out:** Without the number check, n/a is added as text and the revenue cell becomes nonsense (Investigation 2).
- **Modify it:** Fix the n/a row (Experiment 5).

### 2. Every number from code (Code.gs lines 102–108)

```javascript
function metricsFor_(rows, metrics, days, prevDays) {
  return metrics.map(m => {
    const value = aggregate_(rows.filter(r => days.indexOf(r.day) >= 0).map(r => r.values[m.column]), m.aggregate);
    const previous = aggregate_(rows.filter(r => prevDays.indexOf(r.day) >= 0).map(r => r.values[m.column]), m.aggregate);
    const change = previous ? Math.round((value - previous) / previous * 100) : null;
    const status = m.target === null ? "" : value >= m.target ? "On target" : "Below target";
    return { id: m.id, label: m.label, value: value, previous: previous, change: change, target: m.target, status: status };
```

For each metric the column is aggregated over this week's days and the previous week's, the change is a whole percentage, and the target gives On target or Below target.

- **Why:** Calculated numbers are exact and repeatable. The model never adds anything up.
- **Input:** Revenue, sum, target 50,000
- **Output:** 56,500, 41,500, +36%, On target
- **Watch out:** A model asked to total raw rows can be confidently wrong.
- **Modify it:** Lower the units target (Experiment 1).

### 3. Check the summary's numbers (Code.gs lines 127–144)

```javascript
function summary_(week, table, regions) {
  const lines = ["Week: " + week].concat(table.map(t => t.id + " " + t.label + ": " + t.value + " (previous week " + t.previous + (t.change === null ? "" : ", change " + t.change + "%") + (t.target === null ? "" : ", target " + t.target + ", " + t.status) + ")"))
    .concat(regions.map(g => "Region " + g.region + " revenue: " + g.revenue));
  const schema = {
    type: "object", required: ["summary", "highlights", "watch"],
    properties: { summary: { type: "string", maxLength: 600 }, highlights: { type: "array", maxItems: 3, items: { type: "string", maxLength: 200 } }, watch: { type: "array", maxItems: 3, items: { type: "string", maxLength: 200 } } },
  };
  let answer;
  try {
    answer = askGemini_(buildPrompt_(REPORT.instructions, lines.join("\n")), schema, "the summary for " + week);
  } catch (e) {
    return { status: "Failed: " + e.message, tokens: 0, data: null };
  }
  if (!answer) return { status: "Waiting for the AI answer (see AI Exchange)", tokens: 0, data: null };
  const allowed = allowedNumbers_(table, regions);
  const unknown = numbersNotIn_([answer.data.summary].concat(answer.data.highlights, answer.data.watch), allowed);
  if (unknown.length) return { status: "Withheld: quoted " + unknown.join(", ") + ", which is not in the tables", tokens: answer.tokens, data: null };
  return { status: "Checked", tokens: answer.tokens, data: answer.data };
```

Only the calculated lines are sent, fenced as data. Every number in the summary, highlights and watch items must be one of the numbers in the tables; otherwise the summary is withheld with the numbers it invented.

- **Why:** Readers trust a report's numbers. A summary that repeats only those numbers adds value without adding risk.
- **Input:** Revenue reached 60,000
- **Output:** Withheld: quoted 60,000, which is not in the tables
- **Watch out:** Publishing unchecked summaries spreads wrong numbers to every reader.
- **Modify it:** Use a summary with a wrong number (Experiment 2).

### 4. The report Doc (Code.gs lines 166–185)

```javascript
function writeReport_(week, startDay, table, regions, summary, skipped) {
  const folder = DriveApp.getFolderById(folderId_());
  const name = "Weekly report " + startDay;
  const found = folder.getFilesByName(name);
  let doc;
  if (found.hasNext()) {
    doc = DocumentApp.openById(found.next().getId());
    doc.getBody().clear();
  } else {
    doc = DocumentApp.create(name);
    DriveApp.getFileById(doc.getId()).moveTo(folder);
  }
  const H = DocumentApp.ParagraphHeading;
  const body = doc.getBody();
  body.appendParagraph("Weekly business report: " + week).setHeading(H.TITLE);
  body.appendParagraph("Numbers are calculated by the script from the " + REPORT.salesSheet + " sheet. " + skipped + " row(s) were skipped because of missing or invalid values.");
  body.appendParagraph("Metrics").setHeading(H.HEADING1);
  body.appendTable([["Metric", "This week", "Previous week", "Change", "Target", "Status"]].concat(table.map(t => [t.label, fmt_(t.value), fmt_(t.previous), t.change === null ? "" : (t.change > 0 ? "+" : "") + t.change + "%", t.target === null ? "" : fmt_(t.target), t.status])));
  body.appendParagraph("Revenue by region").setHeading(H.HEADING1);
  body.appendTable([["Region", "Revenue"]].concat(regions.map(g => [g.region, fmt_(g.revenue)])));
```

The week's Doc is found by name and rewritten, or created and moved into the reports folder. It states where the numbers come from and how many rows were skipped, then writes the two tables.

- **Why:** One Doc per week, always in the same place, with its sources stated.
- **Input:** Week starting 2026-03-09
- **Output:** Weekly report 2026-03-09
- **Watch out:** Creating a new Doc on every rebuild leaves several versions of the same week.
- **Modify it:** Rename the status words (Exercise 2).

### 5. Once a week, under a lock (Code.gs lines 21–39)

```javascript
function buildWeeklyReport() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("Another report run is busy. Nothing was changed.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tz = Session.getScriptTimeZone();
    const days = daysBefore_(new Date(), 1, 7, tz);
    const prevDays = daysBefore_(new Date(), 8, 14, tz);
    const week = days[0] + " to " + days[6];
    const log = ss.getSheetByName(REPORT.reportsSheet);
    const logRows = log.getDataRange().getValues();
    // Sheets may turn the week key into a date, so compare day keys.
    const at = logRows.findIndex((r, i) => i > 0 && dayKey_(r[0], tz) === days[0]);
    if (at > 0 && !/^(Waiting|Failed)/.test(String(logRows[at][2]))) {
      console.log("The report for " + week + " is already built (" + logRows[at][1] + "). Nothing was changed.");
      return logRows[at][1];
```

The week is the seven days before today. If Reports already has the week with a summary that is not Waiting or Failed, nothing is done. Week keys are compared as day keys because Sheets may turn them into dates.

- **Why:** The trigger and the menu can both run without building or paying for the same report twice.
- **Input:** A second run on Monday
- **Output:** The report for 2026-03-09 to 2026-03-15 is already built (virtual-doc-0001). Nothing was changed.
- **Watch out:** Skipping the check rebuilds the report and asks Gemini again on every run (Investigation 3).
- **Modify it:** List the built weeks (Exercise 3).

## Guided build

1. **Look at the data** — Open Sales, Metrics and Reports. Expected: Which two rows will be skipped? Checkpoint: The sheets are loaded
2. **Calculate the metrics** — Write metricsFor_(). Click Check Step. Expected: The request to Gemini carries the calculated revenue line. Checkpoint: Metrics are calculated
3. **Check the summary** — Write numbersNotIn_(). Click Check Step. Expected: A summary that says 60,000 is withheld. Checkpoint: Invented numbers are caught
4. **Write the report** — Write writeReport_(). Click Check Step, then run it twice. Expected: Weekly report 2026-03-09 with both tables. Checkpoint: The report Doc is written

## Reflection

- Which weekly report in your work could be built like this?
- Which metrics would you define first?
- Who should own the Metrics sheet?
- What would you never let an AI summary say?
- What would you do with a withheld summary?

