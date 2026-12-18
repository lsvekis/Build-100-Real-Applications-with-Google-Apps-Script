# Project 57 — Guided exercises

## 1. Who calculates? (understand)

**Objective:** Separate calculation from drawing.

**Instructions:** Read Code.gs and DashboardJs.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Where is reduce() used?
2. What does pct mean?
3. Which function does the page call?

<details><summary>Solution</summary>

getDashboardData; 100; no.

**Why:** The server calculates; the browser draws.

</details>

## 2. Canadian dollars (modify)

**Objective:** Change the configuration.

**Instructions:** Show money as CA$3,580 by changing DB only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** CA$3,580.

**Hints:**

1. Look at the top of Code.gs.
2. currency.
3. "CA$".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  currency: "$",
```

with:

```javascript
  currency: "CA$",
```

**Why:** One setting for every value.

</details>

## 3. The best region (build)

**Objective:** Reuse the grouping for a headline.

**Instructions:** Add getBestRegion(): it returns "North ($1,450)" for the sample data, using readSales_() and groupTotals().

**Starting point:** the complete solution with the `sample` data

**Expected result:** North ($1,450)

**Hints:**

1. groupTotals(readSales_().rows, r => r.region, k => k).
2. Sort by value, largest first.
3. Use label and text.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Revenue, units, orders and the average order, formatted for the tiles. */
```

with:

```javascript
/** Called from the page: the region with the most revenue, as text. */
function getBestRegion() {
  const best = groupTotals(readSales_().rows, r => r.region, k => k).sort((a, b) => b.value - a.value)[0];
  return best ? best.label + " (" + best.text + ")" : "No sales yet.";
}

/** Revenue, units, orders and the average order, formatted for the tiles. */
```

**Why:** Small helpers make new tiles easy.

</details>

## 4. Test the average's rounding (test)

**Objective:** Protect summarize() with a test.

**Instructions:** Add a test: orders of 1 and 2 give an average of "$2" (1.5 rounds up). Verify runs your tests on the real code and on a version that rounds the average down.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. summarize([{ revenue: 1, units: 1 }, { revenue: 2, units: 1 }]).average.
2. Expect "$2".
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("no rows gives zero KPIs, not NaN"
```

with:

```javascript
    test_("the average rounds half up", () => {
      assertEqual_(summarize([{ revenue: 1, units: 1 }, { revenue: 2, units: 1 }]).average, "$2");
    }),
    test_("no rows gives zero KPIs, not NaN"
```

**Why:** Rounding rules are easy to break silently.

</details>

## 5. A product filter (extend)

**Objective:** Add a filter on the server.

**Instructions:** Let getDashboardData() accept filters.product (any capitals). { product: "gadgets" } gives 3 orders and $1,080.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 3 orders for gadgets.

**Hints:**

1. Read f.product like f.region.
2. Add one more condition to the filter.
3. Compare lower-cased values.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const month = String(f.month || "").trim();
```

with:

```javascript
  const month = String(f.month || "").trim();
  const product = String(f.product || "").trim().toLowerCase();
```

In `Code.gs` replace:

```javascript
    (!month || monthKey(r.date, tz) === month));
```

with:

```javascript
    (!month || monthKey(r.date, tz) === month) &&
    (!product || r.product.toLowerCase() === product));
```

**Why:** Every filter is one more condition on the server.

</details>

## Debugging investigations

### Every bar is short

After a change to groupTotals(), North's bar fills only about 40% of its track and no bar is ever full.

**Expected:** North pct 100

**Actual:** North pct 41, West 24, South 21, East 14.

**Symptoms:**

- The bars still have the right order
- No bar reaches the end
- Totals are right

**Hints:**

1. What is max now?
2. Should the largest bar or the sum be 100%?
3. Compare with the solution.

<details><summary>Cause and fix</summary>

Bars are scaled against the sum of all totals instead of the largest total

For bar charts, scale against the largest value so the longest bar fills the track.

**Prevention:** Keep the test that expects pct 100 for the largest group.

</details>

### The dashboard stays on Loading…

After someone made the status line "more precise", the dashboard shows Loading… forever and the browser console says Cannot read properties of null.

**Expected:** An object with asOf as text

**Actual:** The function runs without an error in the editor, but the page's success handler receives null.

**Symptoms:**

- Works in the editor
- null in the browser
- Only since the asOf change

**Hints:**

1. What type is asOf now?
2. What can google.script.run return?
3. Project 52 had the same problem.

<details><summary>Cause and fix</summary>

asOf is a Date object, so the whole returned value arrives as null in the browser

Format dates as text on the server before returning them.

**Prevention:** Never put a Date in a value returned to the page.

</details>

### Every region is empty

After a cleanup of the filter, choosing any region shows "No sales match these filters." All regions together still work.

**Expected:** North: 4 orders

**Actual:** 0 orders for every region.

**Symptoms:**

- All regions works
- Any single region is empty
- No error

**Hints:**

1. What does the filter value look like after it is read?
2. What does r.region look like?
3. Compare capitals.

<details><summary>Cause and fix</summary>

The filter value is lower-cased but the row's region is not, so "north" never equals "North"

Normalize both sides of a comparison the same way.

**Prevention:** Add a test that filters with a capitalized region.

</details>

## Experiments

1. **An eleventh order** — Append 2026-03-13, East, Widgets, 4, 200. Predict: A new order is appended. How many orders does the tile show? Expected: "orders":11
2. **Euros** — Set DB.currency to "€". Predict: DB.currency becomes "€". How does revenue read? Expected: €3,580
3. **Top two** — Set DB.topProducts to 2. Predict: DB.topProducts becomes 2. Is Cables still in the products chart? Expected: Only Widgets and Gadgets.
4. **Full month names** — Set DB.monthFormat to "MMMM". Predict: DB.monthFormat becomes "MMMM". What is January's label? Expected: "label":"January"
5. **A broken revenue cell** — Set Sales!E2 to n/a. Predict: One revenue cell becomes "n/a". What happens to the dashboard? Expected: "skipped":1
