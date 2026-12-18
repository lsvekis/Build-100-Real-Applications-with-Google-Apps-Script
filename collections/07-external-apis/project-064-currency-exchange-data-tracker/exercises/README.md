# Project 64 — Guided exercises

## 1. Why Friday? (understand)

**Objective:** Read the response's date.

**Instructions:** Run Record latest rates, open the Requests tab and Rate History, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the Date column.
2. Look at appendNew_().
3. Count the requests.

<details><summary>Solution</summary>

2026-03-13; appendNew_; 1.

**Why:** The response's date, not today's.

</details>

## 2. Add Swiss francs to new sheets (modify)

**Objective:** Change a default in setup code.

**Instructions:** Change setupFx() in Setup.gs so new spreadsheets track CHF as well (USD, EUR, GBP, CHF). Verify runs setupFx and recordRates in a new spreadsheet; a response with CHF is prepared.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Rate History has four rows; the last is CHF.

**Hints:**

1. Open Setup.gs.
2. Find the Symbols row.
3. Add , CHF.

<details><summary>Solution</summary>

In `Setup.gs` replace:

```javascript
    ["Symbols", "USD, EUR, GBP"],
```

with:

```javascript
    ["Symbols", "USD, EUR, GBP, CHF"],
```

**Why:** Defaults live in setup; each sheet can still change them.

</details>

## 3. Big moves (build)

**Objective:** Read the summary back.

**Instructions:** Add bigMoves(limit): it logs every currency in Rate Summary whose change is at least limit percent (default 0.3), like: Big moves: USD +0.39%

**Starting point:** the complete solution with the `sample` data

**Expected result:** Big moves: USD +0.39%

**Hints:**

1. Read Rate Summary.
2. Math.abs(change) >= limit.
3. Add + for positive changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Base, Symbols and the optional backfill range, checked before any request. */
```

with:

```javascript
/** Logs every currency whose last change is at least limit percent (up or down). */
function bigMoves(limit) {
  limit = limit === undefined ? 0.3 : limit;
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FX.summarySheet).getDataRange().getValues().slice(1);
  const moves = rows.filter(r => r[4] !== "" && Math.abs(r[4]) >= limit).map(r => r[0] + " " + (r[4] > 0 ? "+" : "") + r[4] + "%");
  const text = moves.length ? "Big moves: " + moves.join(", ") : "No big moves.";
  console.log(text);
  return moves.length;
}

/** Base, Symbols and the optional backfill range, checked before any request. */
```

**Why:** Fetch, store, then analyse.

</details>

## 4. Test the key (test)

**Objective:** Protect duplicate detection with a test.

**Instructions:** Add a test: rowKey() gives the same key for the date text "2026-03-13" and for a Date of that day. Verify runs your tests on the real code and on a version that uses String(r[0]).

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. new Date(2026, 2, 13) is 13 March in the script's time zone.
2. assertEqual_(rowKey([d, "CAD", "USD"]), "2026-03-13|CAD|USD").
3. Real Sheets often turn date text into a date.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("change is a percentage with two decimals"
```

with:

```javascript
    test_("a date cell gives the same key as date text", () => {
      assertEqual_(rowKey([new Date(2026, 2, 13), "CAD", "USD"]), "2026-03-13|CAD|USD");
    }),
    test_("change is a percentage with two decimals"
```

**Why:** The same rate stored two ways must still be one rate.

</details>

## 5. A history limit (extend)

**Objective:** Keep the sheet small.

**Instructions:** Support an optional Keep Days setting in FX Settings. After new rows are added, delete history rows older than Keep Days before the newest date. With Keep Days 2 and a backfill of 9–13 March, only 12 and 13 March remain (6 rows).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Rate History has 7 rows with Keep Days 2.

**Hints:**

1. Return keepDays from readFxSettings() and pass it to appendNew_().
2. Compare dates as yyyy-MM-dd text.
3. Rewrite the kept rows with clearContent() and setValues().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { base, symbols, start, end };
```

with:

```javascript
  return { base, symbols, start, end, keepDays: Number(map["Keep Days"]) || 0 };
```

In `Code.gs` replace:

```javascript
  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols));
```

with:

```javascript
  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols), s.keepDays);
```

In `Code.gs` replace:

```javascript
  const result = appendNew_(ss, rows);
```

with:

```javascript
  const result = appendNew_(ss, rows, s.keepDays);
```

In `Code.gs` replace:

```javascript
function appendNew_(ss, rows) {
```

with:

```javascript
function appendNew_(ss, rows, keepDays) {
```

In `Code.gs` replace:

```javascript
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
```

with:

```javascript
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
  if (keepDays > 0) {
    const all = sh.getDataRange().getValues();
    const dates = all.slice(1).map(r => toIsoDate(r[0])).sort();
    const newest = new Date(dates[dates.length - 1] + "T00:00:00Z");
    const cutoff = Utilities.formatDate(new Date(newest.getTime() - (keepDays - 1) * 86400000), "UTC", "yyyy-MM-dd");
    const kept = all.slice(1).filter(r => toIsoDate(r[0]) >= cutoff);
    if (kept.length < all.length - 1) {
      sh.getRange(2, 1, all.length - 1, 4).clearContent();
      if (kept.length) sh.getRange(2, 1, kept.length, 4).setValues(kept);
    }
  }
```

**Why:** History grows forever unless you decide otherwise.

</details>

## Debugging investigations

### EURO is refused

Someone added the euro to Symbols by name. Now nothing is recorded.

**Expected:** Recorded 2 new rate(s) for 2026-03-13 (0 already recorded).

**Actual:** Error: FX Settings: EURO is not a three-letter currency code.

**Symptoms:**

- No request in the Requests tab
- The message names EURO
- USD alone works

**Hints:**

1. Read the message.
2. Currency codes are three letters.
3. The euro's code is EUR.

<details><summary>Cause and fix</summary>

EURO is not the ISO code; the euro is EUR

Codes, not names.

**Prevention:** Copy codes from the API's /currencies list.

</details>

### Friday three times

After someone simplified appendNew_(), the history has Friday's rates three times after a weekend of daily runs.

**Expected:** 3 rows after two runs

**Actual:** 6 rows: Friday's rates twice

**Symptoms:**

- Duplicates have the same date
- The log says 0 already recorded
- Only repeated runs are affected

**Hints:**

1. Run recordRates twice.
2. Read the filter in appendNew_().
3. What does the filter return for a key it has seen?

<details><summary>Cause and fix</summary>

The filter keeps every row: it returns true for new keys and also falls through to true for seen ones

A filter must return false for what it drops.

**Prevention:** Keep the run-twice check as a test.

</details>

### Two triggers

The manager clicked Install daily trigger twice and now there are two runs every day.

**Expected:** One trigger

**Actual:** Two triggers for recordRates

**Symptoms:**

- Each click adds a trigger
- The message about an existing trigger never appears
- Duplicates are stopped by the history key, but requests double

**Hints:**

1. Compare the names.
2. getHandlerFunction() returns the function name.
3. One letter.

<details><summary>Cause and fix</summary>

The check compares with recordRate, so the existing recordRates trigger is never found

A name in a string is not checked by anything.

**Prevention:** Keep the function name in one constant.

</details>

## Experiments

1. **A different order** — Set FX Settings!B3 to GBP, USD, EUR. Predict: Symbols becomes GBP, USD, EUR. Which currency is in C2? Expected: C2 is GBP.
2. **An earlier trigger** — Change FX.triggerHour to 6 and install the trigger. Predict: triggerHour becomes 6. When does the trigger run? Expected: every 1 day at about 06:00
3. **An unknown currency** — Set FX Settings!B2 to XYZ. Predict: Base becomes XYZ (three letters, but not a currency). What happens? Expected: Error: The rates API answered 404 …
4. **Too long a range** — Set FX Settings!B4 to 2026-01-01. Predict: Backfill Start becomes 2026-01-01. How many requests are sent? Expected: Error: backfill at most 31 days at a time.
5. **One decimal** — Round to one decimal in changePercent() and build the summary. Predict: changePercent rounds to one decimal. What is EUR's change? Expected: E3 is -0.1.
