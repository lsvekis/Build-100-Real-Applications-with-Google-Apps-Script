# Project 64 — Currency Exchange Data Tracker

A tracker that records daily reference exchange rates from the Frankfurter API into a Rate History sheet, without ever adding the same rate twice. It can backfill a week of history with one time-series request, build a summary with the latest rate, the change since the previous day and the low and high, and install one daily trigger so the history grows by itself. Frankfurter publishes central-bank reference rates and needs no key.

## Architecture

- **Read the settings** — Codes checked before any request. (input: FX Settings; output: { base, symbols, start, end })
- **Latest or range** — /latest or /start..end. (input: Base and symbols; output: Rates)
- **Only new rows** — date|base|currency keys. (input: Rows; output: Rate History)
- **Summary and schedule** — Latest, change, low, high. (input: Rate History; output: Rate Summary, one trigger)

## Code walkthrough

### 1. Currency codes checked first (Code.gs lines 79–92)

```javascript
function readFxSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = r[1]; });
  const base = String(map["Base"] || "").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(base)) throw new Error("FX Settings: Base must be a three-letter currency code such as CAD.");
  const symbols = String(map["Symbols"] || "").split(",").map(c => c.trim().toUpperCase()).filter(Boolean);
  if (!symbols.length) throw new Error("FX Settings: list at least one currency in Symbols.");
  symbols.forEach(c => {
    if (!/^[A-Z]{3}$/.test(c)) throw new Error("FX Settings: " + c + " is not a three-letter currency code.");
    if (c === base) throw new Error("FX Settings: " + c + " is the base currency.");
  });
  const start = map["Backfill Start"] ? toIsoDate(map["Backfill Start"]) : "";
  const end = map["Backfill End"] ? toIsoDate(map["Backfill End"]) : "";
  return { base, symbols, start, end };
```

Base and Symbols are upper-cased and must be three letters (ISO 4217 codes such as CAD, USD, EUR). The base cannot also be a symbol. Backfill dates are read whether the cell holds text or a date.

- **Why:** A typo such as EURO would otherwise cost a request and give an error from the API that is harder to read.
- **Input:** Symbols "USD, EURO"
- **Output:** FX Settings: EURO is not a three-letter currency code.
- **Watch out:** Three letters is not proof the API supports the currency; the API's /currencies list is the real source.
- **Modify it:** Check symbols against /currencies.

### 2. Latest rates (Code.gs lines 24–29)

```javascript
function recordRates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = readFxSettings(ss.getSheetByName(FX.settingsSheet).getDataRange().getValues());
  const data = fetchJson_(FX.api + "/latest?" + query_({ base: s.base, symbols: s.symbols.join(",") }));
  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols));
  const message = "Recorded " + result.added + " new rate(s) for " + data.date + " (" + result.skipped + " already recorded).";
```

/latest?base=CAD&symbols=USD,EUR,GBP returns the most recent published rates and the date they belong to. That date can be earlier than today: rates are published once per working day, so on a weekend or early in the morning you get the previous working day's rates. The log says which date was recorded.

- **Why:** Using the response's own date instead of today's date keeps the history true.
- **Input:** Monday 09:00 in Toronto
- **Output:** date 2026-03-13 (Friday)
- **Watch out:** Writing today's date would label Friday's rates as Monday's.
- **Modify it:** Record the request time in another column.

### 3. No duplicates (Code.gs lines 105–116)

```javascript
function appendNew_(ss, rows) {
  const sh = historySheet_(ss);
  const seen = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { seen[rowKey(r)] = true; });
  const fresh = rows.filter(r => {
    const k = rowKey(r);
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
  return { added: fresh.length, skipped: rows.length - fresh.length };
```

Every existing row becomes a key (date|base|currency) in a lookup object. New rows whose key is already there are skipped; the key is added as soon as a row is kept, so a batch cannot duplicate itself. Only new rows are written, below the existing ones.

- **Why:** Triggers, retries and people clicking twice all run the same code again. A key makes every run safe to repeat.
- **Input:** Run recordRates twice
- **Output:** 3 added, then 0 added and 3 skipped
- **Watch out:** Comparing a date cell with text would never match; rowKey() turns both into yyyy-MM-dd.
- **Modify it:** Update a rate if the provider corrects it.

### 4. Exactly one trigger (Code.gs lines 130–136)

```javascript
function installDailyTrigger() {
  const existing = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "recordRates");
  if (existing.length) {
    console.log("A daily trigger for recordRates already exists.");
    return 0;
  }
  ScriptApp.newTrigger("recordRates").timeBased().everyDays(1).atHour(FX.triggerHour).create();
```

getProjectTriggers() lists this script's triggers. If one already runs recordRates, nothing is added. Otherwise a time-based trigger runs recordRates every day at about 12:00 in the script's time zone; Apps Script chooses the exact minute within that hour.

- **Why:** Each extra trigger means another run and another request. Checking first keeps it to one.
- **Input:** Install twice
- **Output:** 1 trigger
- **Watch out:** A trigger runs as the person who created it, with their permissions.
- **Modify it:** Change triggerHour.

### 5. Change since the previous day (Code.gs lines 54–66)

```javascript
function buildSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = readFxSettings(ss.getSheetByName(FX.settingsSheet).getDataRange().getValues());
  const sh = ss.getSheetByName(FX.historySheet);
  const history = sh ? sh.getDataRange().getValues().slice(1) : [];
  const table = [["Currency", "Latest date", "Latest", "Previous", "Change %", "Low", "High", "Days"]];
  s.symbols.forEach(cur => {
    const points = history.filter(r => r[1] === s.base && r[2] === cur).map(r => ({ date: toIsoDate(r[0]), rate: r[3] }))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    if (!points.length) return;
    const last = points[points.length - 1], prev = points.length > 1 ? points[points.length - 2] : null;
    const rates = points.map(p => p.rate);
    table.push([cur, last.date, last.rate, prev ? prev.rate : "", prev ? changePercent(last.rate, prev.rate) : "", Math.min.apply(null, rates), Math.max.apply(null, rates), points.length]);
```

For each currency the history is filtered to the base, sorted by date and summarized: the last two points give the latest rate, the previous rate and the change in percent; all points give the low, high and number of days.

- **Why:** People want to know how much a rate moved, not just what it is.
- **Input:** USD 0.6964 → 0.6991
- **Output:** +0.39%
- **Watch out:** With only one day there is no change; the cell stays empty.
- **Modify it:** Flag big moves (Exercise 3).

## Guided build

1. **Look at the settings** — Open FX Settings and the Requests tab. Expected: Which currencies are tracked? Checkpoint: Settings are loaded
2. **Rates to rows** — Write ratesToRows(). Click Check Step: it runs recordRates. Expected: Three rows dated 2026-03-13. Checkpoint: History is right
3. **No duplicates** — Finish appendNew_(). Click Check Step: it runs recordRates twice. Expected: Still three rows; the log says 3 already recorded. Checkpoint: Running twice is safe
4. **Summary and trigger** — Write changePercent() and installDailyTrigger(). Click Check Step. Expected: USD +0.39%; one trigger. Checkpoint: Summary and one trigger

## Reflection

- Which values do you look up repeatedly?
- Would a history of them help you?
- What should the key be?
- When is the right time for a daily run?
- Who should be told about big changes?

