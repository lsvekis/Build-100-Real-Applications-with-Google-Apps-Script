# Project 57 — Spreadsheet-Powered Data Dashboard

A responsive sales dashboard web app built from a Sales sheet. The server reads the rows, skips invalid ones, filters by region and month, and returns ready-to-draw values: four KPI tiles (revenue, units, orders, average order) and bar charts by region, month and top product with their bar lengths in percent. The browser only draws: no totals are calculated in the page. The charts are plain HTML and CSS bars, so no chart library is needed.

## Architecture

- **Read and clean** — Bad rows are counted, not fatal. (input: Sales sheet; output: Valid sale objects and a skipped count)
- **Filter on the server** — Any capitals. (input: { region, month }; output: Matching rows)
- **KPIs** — No NaN for empty results. (input: Rows; output: Four formatted tiles)
- **Chart data** — Largest = 100%. (input: Rows; output: Bars with text and pct)
- **Draw in the browser** — No calculation in the page. (input: Plain values; output: Tiles and bars)

## Code walkthrough

### 1. Read and skip bad rows (Code.gs lines 99–116)

```javascript
function readSales_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(DB.sheet);
  if (!sh) throw new Error("Missing sheet " + DB.sheet + ". Run setupSales() first.");
  const rows = [];
  let skipped = 0;
  sh.getDataRange().getValues().slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const revenue = Number(r[SL.revenue]);
    if (!(r[SL.date] instanceof Date) || r[SL.revenue] === "" || isNaN(revenue)) { skipped++; return; }
    rows.push({
      date: r[SL.date],
      region: String(r[SL.region]).trim() || "(none)",
      product: String(r[SL.product]).trim() || "(none)",
      units: Number(r[SL.units]) || 0,
      revenue: revenue,
    });
  });
  return { rows: rows, skipped: skipped };
```

Every non-empty row is checked: it needs a real Date and a numeric revenue. Good rows become small objects with trimmed names (a blank region becomes "(none)"); bad rows are counted so the page can say how many were skipped instead of the whole dashboard failing.

- **Why:** One bad cell should not hide everyone's numbers.
- **Input:** 12 rows with 2 problems
- **Output:** 10 sales, skipped: 2
- **Watch out:** Number("") is 0, so an empty revenue is treated as invalid explicitly.
- **Modify it:** Also skip negative revenue.

### 2. Filters chosen in the browser, applied on the server (Code.gs lines 33–41)

```javascript
function getDashboardData(filters) {
  const f = filters || {};
  const tz = Session.getScriptTimeZone();
  const read = readSales_();
  const region = String(f.region || "").trim().toLowerCase();
  const month = String(f.month || "").trim();
  const rows = read.rows.filter(r =>
    (!region || r.region.toLowerCase() === region) &&
    (!month || monthKey(r.date, tz) === month));
```

The page sends { region, month }. Region is compared without capitals and month as a yyyy-MM key, so the filtering is the same whoever calls the function. Empty filters mean everything.

- **Why:** Only the filtered totals travel to the browser.
- **Input:** { region: "north" }
- **Output:** 4 rows
- **Watch out:** A case-sensitive comparison makes every region filter empty (investigation 3).
- **Modify it:** Add a product filter (exercise 5).

### 3. KPIs without NaN (Code.gs lines 55–62)

```javascript
function summarize(rows) {
  const revenue = rows.reduce((s, r) => s + r.revenue, 0);
  const units = rows.reduce((s, r) => s + r.units, 0);
  return {
    revenue: money(revenue),
    units: units,
    orders: rows.length,
    average: rows.length ? money(revenue / rows.length) : money(0),
```

Revenue and units are added with reduce(); the number of orders is the number of rows. The average is only calculated when there are rows, so a filter with no matches shows $0 instead of NaN. Money values are formatted on the server.

- **Why:** The tiles always show something sensible.
- **Input:** 10 rows
- **Output:** { revenue: "$3,580", units: 90, orders: 10, average: "$358" }
- **Watch out:** 0 / 0 is NaN and would appear on the page.
- **Modify it:** Add a median order tile.

### 4. Bars as percentages (Code.gs lines 67–76)

```javascript
function groupTotals(rows, keyFn, labelFn) {
  const totals = {};
  rows.forEach(r => { const k = keyFn(r); totals[k] = (totals[k] || 0) + r.revenue; });
  const max = Math.max.apply(null, Object.keys(totals).map(k => totals[k]).concat([0]));
  return Object.keys(totals).map(k => ({
    key: k,
    label: labelFn(k),
    value: totals[k],
    text: money(totals[k]),
    pct: max ? Math.round(totals[k] / max * 100) : 0,
```

Revenue is added up per key (region, month or product). The largest total becomes 100% and the others are scaled against it, so the longest bar always fills its track. Each bar carries its formatted text so the browser does no maths.

- **Why:** One function feeds all three charts.
- **Input:** North 1450, West 870
- **Output:** pct 100 and 60
- **Watch out:** Scaling against the sum makes every bar short (investigation 1).
- **Modify it:** Return units as a second value.

### 5. The browser only draws (DashboardJs.html lines 17–28)

```javascript
  function bars(id, list) {
    var box = document.getElementById(id);
    box.innerHTML = "";
    list.forEach(function (b) {
      var row = document.createElement("div"); row.className = "bar-row";
      var label = document.createElement("span"); label.className = "label"; label.textContent = b.label;
      var track = document.createElement("div"); track.className = "track";
      var fillBar = document.createElement("span"); fillBar.style.width = b.pct + "%"; track.appendChild(fillBar);
      var value = document.createElement("span"); value.className = "value"; value.textContent = b.text;
      row.appendChild(label); row.appendChild(track); row.appendChild(value);
      box.appendChild(row);
    });
```

For each bar the browser creates a label, a track and a coloured span whose width is pct%, plus the formatted value. textContent keeps names from becoming HTML. The CSS grid makes the tiles and charts stack on phones and sit side by side on wide screens.

- **Why:** Presentation in the browser, numbers from the server.
- **Input:** { label: "North", pct: 100, text: "$1,450" }
- **Output:** A full-width bar
- **Watch out:** innerHTML with region names from the sheet could inject markup.
- **Modify it:** Colour the selected region's bar differently.

## Guided build

1. **Look at the sales** — Open the Data tab and the Sales sheet. Open Dashboard.html in the Code tab. Expected: Which region sold the most? Checkpoint: The sales are loaded
2. **KPIs** — Write summarize(). Click Check Step: it summarizes two orders and no orders. Expected: $950 from 2 orders; zeros for none. Checkpoint: The tiles get the right numbers
3. **Chart data** — Write groupTotals(). Click Check Step: it runs Tests.gs, which checks bars and an empty list. Expected: PASS group totals carry text and bar lengths. Checkpoint: Bars are scaled correctly
4. **The dashboard data** — Write getDashboardData(). Click Check Step, then Run Application and use the filters. Expected: Everything for the page; North alone gives $1,450. Checkpoint: The page gets its data

## Reflection

- Which report do you rebuild by hand every week?
- Which numbers matter most, and which filters would people use?
- Who should see the totals, and who the raw data?
- What should the dashboard do when data is wrong?
- How fresh must the numbers be?

