# Project 06 — Guided exercises

## 1. Read the monitor (understand)

**Objective:** Follow the calculation for the sample data.

**Instructions:** Use the trace and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. 120 − 80.
2. Look at the P-999 movement.
3. Which Range method takes a 2D array of colors?

<details><summary>Solution</summary>

40; P-999 is not a known product SKU; setBackgrounds().

**Why:** The skipped count and the trace explain every number.

</details>

## 2. Order in packs of 10 (modify)

**Objective:** Change a business rule.

**Instructions:** Suppliers sell in packs of 10. Round every non-zero reorder quantity up to a multiple of 10.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Toner 10 (was 9), Pens 160, Staples 30.

**Hints:**

1. Find the reorderQty line.
2. Math.ceil(x / 10) * 10 rounds up to the next 10.
3. 0 stays 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
const reorderQty = status === "OK" ? 0 : Math.max(p.target - current, 0);
```

with:

```javascript
const reorderQty = status === "OK" ? 0 : Math.ceil(Math.max(p.target - current, 0) / 10) * 10;
```

**Why:** Business rules change; keeping each one on one line makes the change small and testable.

</details>

## 3. Count movements per product (build)

**Objective:** Add a new output column.

**Instructions:** Add a Movements column (G) with the number of valid movements for each product. Keep a second Map of counts in calculateStock.

**Starting point:** the complete solution with the `sample` data

**Expected result:** G1 Movements; Printer Paper 2, Toner 1, Pens 1, Staples 1.

**Hints:**

1. const counts = new Map(); next to stock.
2. After stock.set(...) in the movement loop: counts.set(sku, (counts.get(sku) || 0) + 1);
3. Return counts.get(p.sku) || 0 as a seventh value and add "Movements" to the header.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const stock = new Map();
```

with:

```javascript
  const stock = new Map();
  const counts = new Map();
```

In `Code.gs` replace:

```javascript
    stock.set(sku, stock.get(sku) + (kind === "IN" ? qty : -qty));
```

with:

```javascript
    stock.set(sku, stock.get(sku) + (kind === "IN" ? qty : -qty));
    counts.set(sku, (counts.get(sku) || 0) + 1);
```

In `Code.gs` replace:

```javascript
    return [p.sku, p.name, current, cover, status, reorderQty];
```

with:

```javascript
    return [p.sku, p.name, current, cover, status, reorderQty, counts.get(p.sku) || 0];
```

In `Code.gs` replace:

```javascript
"Status", "Reorder Qty"]]
```

with:

```javascript
"Status", "Reorder Qty", "Movements"]]
```

**Why:** The color code uses column 5 explicitly, so adding a column at the end does not break it.

</details>

## 4. Test negative stock (test)

**Objective:** Protect the Out of stock threshold.

**Instructions:** Add a test: statusFor(-3, 5) must be "Out of stock". Verify runs your tests on the real code and on a version that only treats exactly 0 as out of stock.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 6 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the status thresholds test.
2. assertEqual_(statusFor(-3, 5), "Out of stock");
3. The broken version returns Reorder for −3.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("reorder quantity tops up to the target"
```

with:

```javascript
    test_("negative stock is out of stock", () => {
      assertEqual_(statusFor(-3, 5), "Out of stock");
    }),
    test_("reorder quantity tops up to the target"
```

**Why:** Negative stock happens when OUT movements exceed what was recorded. It must never look healthier than zero.

</details>

## 5. Build a reorder list (extend)

**Objective:** Reuse calculateStock() for a purchasing view.

**Instructions:** Add buildReorderList(): write SKU | Product | Reorder Qty to a Reorder List sheet for products that are not OK, sorted by days of cover (most urgent first).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Staples 30, Pens 160, Toner 9.

**Hints:**

1. calculateStock(products, movements).rows gives the status rows.
2. filter(row => row[4] !== "OK")
3. sort((a, b) => a[3] - b[3]) sorts by days of cover.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function statusFor(current, reorderPoint) {
```

with:

```javascript
/** Writes only the products that need ordering, most urgent (lowest days of cover) first. */
function buildReorderList() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const products = readTable_(ss, INVENTORY_CONFIG.productsSheet);
  const movements = readTable_(ss, INVENTORY_CONFIG.movementsSheet);
  const needed = calculateStock(products, movements).rows
    .filter(row => row[4] !== "OK")
    .sort((a, b) => a[3] - b[3]);
  const output = [["SKU", "Product", "Reorder Qty"]].concat(needed.map(row => [row[0], row[1], row[5]]));
  const sheet = ss.getSheetByName("Reorder List") || ss.insertSheet("Reorder List");
  sheet.clearContents();
  sheet.getRange(1, 1, output.length, 3).setValues(output);
}

function statusFor(current, reorderPoint) {
```

**Why:** Because the calculation is pure, a second report costs a few lines and always agrees with Stock Status.

</details>

## Debugging investigations

### Printer Paper looks too healthy

The storeroom counted 35 reams of Printer Paper, but Stock Status says 50. Nobody changed the code.

**Expected:** Printer Paper 35; 2 skipped movements.

**Actual:** Ran without an error, but Printer Paper shows 50 and the log says skippedMovements 3.

**Symptoms:**

- Only Printer Paper is wrong.
- The skipped count went up by one.
- Movements!D2 looks like 15.

**Hints:**

1. Compare the skipped count with the expected 2.
2. Which check could reject a 15?
3. The cell holds the text '15, not the number 15.

<details><summary>Cause and fix</summary>

The quantity in D2 is stored as text, so typeof qty !== "number" skips the movement

A leading apostrophe (or a pasted value) stores digits as text. The validator correctly refused to guess, and the skipped count was the clue.

**Prevention:** Watch skippedMovements, add data validation (number > 0) to the Qty column, or list skipped rows in a report.

</details>

### Reorder quantities that do not add up

Purchasing says the suggested quantities are wrong: ordering them does not bring stock back to target. The statuses look right.

**Expected:** Toner 9, Pens 160, Staples 30.

**Actual:** Ran without an error, but Toner shows 8, Pens 150 and Staples 25.

**Symptoms:**

- Statuses and stock levels are correct.
- Each quantity is target − reorder point.
- Staples has 0 in stock but only 25 is suggested for a target of 30.

**Hints:**

1. Recalculate Staples by hand: target 30, current 0.
2. Which value should be subtracted from the target?
3. The reorder point is a trigger, not the starting level.

<details><summary>Cause and fix</summary>

The quantity subtracts the reorder point instead of the current stock from the target

The bug produced plausible numbers, which is why it survived. A hand-checked expected table catches it immediately.

**Prevention:** Keep the reorder-quantity unit test and an expected output table for the sample data.

</details>

### Coloring fails after a tidy-up

Someone simplified the colors line. Now every run fails at the very end, after the values are written.

**Expected:** Colored Status cells.

**Actual:** Exception: The parameters (String[]) don't match the method signature for SpreadsheetApp.Range.setBackgrounds.

**Symptoms:**

- The values in Stock Status are correct.
- No cell is colored.
- The error names setBackgrounds.

**Hints:**

1. setBackgrounds takes the same shape as setValues.
2. Print colors: is it ["#…", …] or [["#…"], …]?
3. Wrap each color in its own array.

<details><summary>Cause and fix</summary>

colors is a flat array of strings, but setBackgrounds needs a 2D array (one array per row)

Every batch Range method (setValues, setBackgrounds, setFontWeights…) takes rows of cells, even for a single column.

**Prevention:** Build format arrays with the same map(row => [ … ]) pattern as values, and test that a color is applied.

</details>

## Experiments

1. **Record a delivery** — Append 2026-03-15, P-200, IN, 10 to Movements. Predict: 10 Toner (P-200) arrive. Log an IN of 10. What is Toner's status? Expected: Toner 13, OK, reorder 0; only Pens still needs ordering.
2. **Raise a reorder point** — Set Products!D2 to 40. Predict: Raise Printer Paper's reorder point from 20 to 40. What reorder quantity is suggested? Expected: Printer Paper: 35 ≤ 40 → Reorder, 100 − 35 = 65.
3. **Correct an unknown SKU** — Set Movements!B7 to P-100. Predict: The P-999 movement was really P-100. Correct it. What is Printer Paper's stock? Expected: Printer Paper 33; skipped movements 1.
4. **Change a status color** — Edit STATUS_COLORS: "Reorder": "#fce5cd". Predict: Change the Reorder color to orange #fce5cd. Which cells change color? Expected: E3 and E4 are orange.
5. **Change the logic: accept returns** — Edit calculateStock so RETURN adds stock. Predict: Treat RETURN like IN. What reorder quantity is suggested for Pens? Expected: Pens 45, reorder 155; 1 skipped movement.
