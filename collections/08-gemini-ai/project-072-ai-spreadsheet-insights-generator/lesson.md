# Project 72 — AI Spreadsheet Insights Generator

An insights generator that writes short, checkable observations about a sales table. The script calculates the facts itself (totals, shares and changes) and lists them with IDs in a Facts sheet. Only those facts, never the raw rows, are sent to Gemini, which must cite the fact IDs behind every insight. Each insight is checked: unknown fact IDs are rejected and numbers that do not appear in the cited facts are flagged. When the data has not changed, no request is sent at all.

## Architecture

- **Calculate facts** — Code does the arithmetic. (input: Sales rows; output: Facts F1–F7)
- **Skip when unchanged** — A fingerprint of the facts. (input: Facts text; output: Ask or skip)
- **Ask for insights** — Schema with evidence IDs. (input: Facts only; output: Insights with evidence)
- **Check and write** — Supported, Check or Rejected. (input: Insights; output: Insights sheet)

## Code walkthrough

### 1. Code calculates, AI describes (Code.gs lines 68–84)

```javascript
function buildFacts(rows) {
  const facts = [];
  const add = (label, value) => facts.push({ id: "F" + (facts.length + 1), label, value: String(value) });
  const sum = (list) => Math.round(list.reduce((n, r) => n + r.revenue, 0) * 100) / 100;
  const keys = (key) => rows.map(r => r[key]).filter((v, i, a) => a.indexOf(v) === i);
  const total = sum(rows);
  const months = keys("month").sort();
  const ranked = (key) => keys(key).map(k => ({ k, v: sum(rows.filter(r => r[key] === k)) })).sort((a, b) => b.v - a.v);
  add("Total revenue (all months)", total);
  add("Revenue by month", months.map(m => m + ": " + sum(rows.filter(r => r.month === m))).join("; "));
  if (months.length > 1) {
    const a = months[months.length - 2], b = months[months.length - 1];
    add("Change from " + a + " to " + b, change(sum(rows.filter(r => r.month === a)), sum(rows.filter(r => r.month === b))));
  }
  add("Revenue by region (share of total)", ranked("region").map(x => x.k + ": " + x.v + " (" + round1(x.v / total * 100) + "%)").join("; "));
  add("Revenue by product (share of total)", ranked("product").map(x => x.k + ": " + x.v + " (" + round1(x.v / total * 100) + "%)").join("; "));
  add("Total units", rows.reduce((n, r) => n + r.units, 0));
```

The script adds up revenue by month, region and product, works out shares and changes, and numbers each fact F1, F2 and so on. These facts are written to the Facts sheet and are the only data the AI sees.

- **Why:** Arithmetic in code is exact and testable; the AI's job is only to put the facts into words.
- **Input:** 18 rows
- **Output:** F1 Total revenue = 40000 …
- **Watch out:** Sending raw rows would share more data than needed and invite the model to calculate.
- **Modify it:** Add a fact for the best-selling product in the last month.

### 2. Evidence is part of the schema (Code.gs lines 105–121)

```javascript
function insightSchema() {
  return {
    type: "object",
    required: ["insights"],
    properties: {
      insights: {
        type: "array",
        minItems: 1,
        maxItems: INSIGHTS.maxInsights,
        items: {
          type: "object",
          required: ["kind", "title", "text", "evidence"],
          properties: {
            kind: { type: "string", enum: ["trend", "comparison", "risk", "opportunity"] },
            title: { type: "string", maxLength: 60 },
            text: { type: "string", maxLength: 300 },
            evidence: { type: "array", minItems: 1, items: { type: "string" } },
```

Each insight must have a kind from a fixed list, a short title, a text of at most 300 characters and at least one evidence ID. maxItems limits the answer to five insights.

- **Why:** Asking for evidence makes every claim traceable, and the schema makes the request fail loudly when the format is wrong.
- **Input:** 5 insights
- **Output:** accepted
- **Watch out:** Without minItems an insight could cite nothing.
- **Modify it:** Shorter titles (Exercise 2).

### 3. Check every claim (Code.gs lines 130–135)

```javascript
function checkInsight(insight, byId) {
  const unknown = insight.evidence.filter(id => !byId[id]);
  if (unknown.length) return "Rejected: cites unknown fact " + unknown.join(", ");
  const source = numbersIn(insight.evidence.map(id => byId[id].label + " " + byId[id].value).join(" "));
  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0);
  if (missing.length) return "Check: " + missing.join(", ") + " not found in " + insight.evidence.join(", ");
```

An insight that cites a fact ID that does not exist is rejected. Otherwise every number in its text must appear in the cited facts; any that does not is listed in a Check status for a person to look at.

- **Why:** Generated text can sound right while quoting a number that is not in your data. This check catches the most common slip.
- **Input:** 65% with F5 = 65.3%
- **Output:** Check: 65 not found in F5
- **Watch out:** Building the evidence from the labels alone would flag everything (Investigation 2).
- **Modify it:** Accept rounded numbers (Exercise 5).

### 4. Nothing changed, nothing sent (Code.gs lines 145–147)

```javascript
function factsUnchanged_(ss, factsText) {
  const last = PropertiesService.getScriptProperties().getProperty("insightsFacts");
  return !!last && last === promptId_(factsText) && !!ss.getSheetByName(INSIGHTS.insightsSheet);
```

After a successful run the script stores a fingerprint of the facts in Script Properties. If the next run calculates exactly the same facts and the Insights sheet is still there, it stops without a request.

- **Why:** Clicking the menu twice should not cost twice. When the data changes, the fingerprint changes and new insights are requested.
- **Input:** Same 18 rows
- **Output:** Insights are up to date
- **Watch out:** Ignoring the fingerprint leaves old insights after new data arrives (Investigation 3).
- **Modify it:** Show the date of the last insights in the log.

### 5. Clean data first (Code.gs lines 52–60)

```javascript
function readSales(values) {
  const rows = [];
  values.slice(1).forEach((r, i) => {
    if (r.every(v => String(v).trim() === "")) return;
    const where = "Sales row " + (i + 2) + ": ";
    const month = String(r[0]).trim(), region = String(r[1]).trim(), product = String(r[2]).trim();
    if (!month || !region || !product) throw new Error(where + "Month, Region and Product are required.");
    if (typeof r[3] !== "number" || r[3] < 0) throw new Error(where + "Units is not a number. Fix the data before asking for insights.");
    if (typeof r[4] !== "number" || r[4] < 0) throw new Error(where + "Revenue is not a number. Fix the data before asking for insights.");
```

Every non-empty row needs a month, region and product, and Units and Revenue must be numbers that are not negative. The first problem stops the run with the row number.

- **Why:** Insights about wrong data are worse than none; better to stop and say which cell to fix.
- **Input:** Revenue TBC in row 8
- **Output:** Sales row 8: Revenue is not a number. Fix the data before asking for insights.
- **Watch out:** Skipping bad rows silently would change the totals without anyone knowing.
- **Modify it:** Report every bad row at once instead of the first.

## Guided build

1. **Look at the data** — Open Sales. Expected: Which region had the most revenue in March? Checkpoint: Sales is loaded
2. **Calculate the facts** — Write buildFacts(). Click Check Step. Expected: Seven facts in the Facts sheet. Checkpoint: Facts are calculated
3. **Check the claims** — Write checkInsight(). Click Check Step. Expected: Insight 5 is marked Check. Checkpoint: Unsupported numbers are flagged
4. **Skip when nothing changed** — Write factsUnchanged_(). Click Check Step: it runs twice. Expected: The second run sends nothing. Checkpoint: No request when the facts are the same

## Reflection

- Which numbers do you describe in words every month?
- Which facts could code calculate?
- Which claim would hurt most if it were wrong?
- Who reads the draft before it is shared?
- What data should never leave the sheet?

