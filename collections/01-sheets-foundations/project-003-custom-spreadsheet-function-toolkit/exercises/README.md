# Project 03 — Guided exercises

## 1. Read the toolkit (understand)

**Objective:** Predict results and identify how custom functions are found.

**Instructions:** Use the Code tab and the trace, then answer and click Verify.

**Starting point:** the complete solution with the `formulas` data

**Expected result:** All three answers correct.

**Hints:**

1. 2 × 1200 × 0.9.
2. Look at the last line of the JSDoc block.
3. Its name ends with an underscore.

<details><summary>Solution</summary>

2160; @customfunction; lineTotal_ (private because of the trailing underscore).

**Why:** Private helpers keep the formula list short and the logic testable.

</details>

## 2. Count values at or above the threshold (modify)

**Objective:** Change a requirement in a range function.

**Instructions:** Change COUNT_ABOVE so values equal to the threshold are counted too. Verify types =COUNT_ABOVE(B2:B5, 2) into G2.

**Starting point:** the complete solution with the `formulas` data

**Expected result:** G2 = 3 (quantities 2, 3 and 5).

**Hints:**

1. Find the comparison in COUNT_ABOVE.
2. > means strictly greater.
3. Use >= instead.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
typeof v === "number" && v > threshold
```

with:

```javascript
typeof v === "number" && v >= threshold
```

**Why:** Boundary rules (> versus >=) are a common source of off-by-one errors. Decide them explicitly and test them.

</details>

## 3. Add a TAX function (build)

**Objective:** Implement a new range-aware custom function.

**Instructions:** Add TAX(amount, rate) with JSDoc and @customfunction: amount × rate / 100 rounded to cents, rejecting non-numbers, and returning one [tax] per row for ranges. Verify types =TAX(F2:F5, 13) into G2.

**Starting point:** the complete solution with the `formulas` data

**Expected result:** G2:G5 = 280.8, 175.5, 15.6, 24.7.

**Hints:**

1. Copy the structure of LINE_TOTAL.
2. For ranges: return amount.map(row => [TAX(row[0], rate)]);
3. Math.round(amount * rate) / 100 rounds to cents.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/**
 * Writes example formulas
```

with:

```javascript
/**
 * Tax on an amount at a percentage rate, rounded to cents. Works on ranges.
 *
 * @param {number|number[][]} amount An amount or a range of amounts.
 * @param {number} rate Tax rate in percent, e.g. 13.
 * @return {number|number[][]} The tax.
 * @customfunction
 */
function TAX(amount, rate) {
  if (Array.isArray(amount)) {
    return amount.map(row => [TAX(row[0], rate)]);
  }
  if (typeof amount !== "number" || typeof rate !== "number") {
    throw new Error("TAX needs numbers.");
  }
  return Math.round(amount * rate) / 100;
}

/**
 * Writes example formulas
```

**Why:** A function can call itself for each row (TAX(row[0], rate)), which keeps the single-value and range paths consistent.

</details>

## 4. Test the discount limit (test)

**Objective:** Write a test that catches a missing validation rule.

**Instructions:** Add a test: calling LINE_TOTAL(1, 100, 150) must throw "Discount must be between 0 and 100." Verify runs your tests on the real code and on a version without the range check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails at least one test.

**Hints:**

1. Copy the "rejects text quantities" test.
2. Capture e.message in a try/catch.
3. assertEqual_(message, "Discount must be between 0 and 100.");

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("PROPER_NAME and INITIALS clean names"
```

with:

```javascript
    test_("LINE_TOTAL rejects discounts above 100", () => {
      let message = "";
      try { LINE_TOTAL(1, 100, 150); } catch (e) { message = e.message; }
      assertEqual_(message, "Discount must be between 0 and 100.");
    }),
    test_("PROPER_NAME and INITIALS clean names"
```

**Why:** Without the check, a 150% discount returns −50: a silent, wrong number. The test makes the rule permanent.

</details>

## 5. Find the top item (extend)

**Objective:** Combine two ranges in a new function.

**Instructions:** Add TOP_ITEM(items, totals) that returns the item with the largest numeric total. Verify types =TOP_ITEM(A2:A5, F2:F5) into G2.

**Starting point:** the complete solution with the `formulas` data

**Expected result:** G2 = Laptop.

**Hints:**

1. Loop over items with forEach((row, i) => ...).
2. Compare totals[i][0] with the best so far.
3. Start bestTotal at -Infinity.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/**
 * Writes example formulas
```

with:

```javascript
/**
 * Returns the item with the largest total.
 *
 * @param {string[][]} items A range of item names.
 * @param {number[][]} totals A range of totals, same size.
 * @return {string} The item with the largest total.
 * @customfunction
 */
function TOP_ITEM(items, totals) {
  let best = "";
  let bestTotal = -Infinity;
  items.forEach((row, i) => {
    const total = totals[i][0];
    if (typeof total === "number" && total > bestTotal) {
      bestTotal = total;
      best = row[0];
    }
  });
  return best;
}

/**
 * Writes example formulas
```

**Why:** Formulas can depend on other custom-function results (F2:F5), and Sheets recalculates them in order.

</details>

## Debugging investigations

### #NAME? in every row

A colleague typed the formulas by hand. Column F shows #NAME? on every order, but the code looks fine.

**Expected:** Line totals 2160, 1350, 120, 189.99.

**Actual:** Every F cell shows #NAME? Unknown function: LINE_TOTALS.

**Symptoms:**

- #NAME? rather than #ERROR!.
- The H2 range formula works.
- No error in the editor.

**Hints:**

1. #NAME? means the function name is unknown.
2. Compare the formula with the function name letter by letter.
3. Fix the formulas in column F.

<details><summary>Cause and fix</summary>

The formulas call LINE_TOTALS, but the function is LINE_TOTAL

#NAME? is Sheets saying it has no function with that name. #ERROR! would mean the function ran and threw.

**Prevention:** Use autocomplete (thanks to @customfunction) instead of typing names from memory.

</details>

### Permission error in a formula

Someone made LINE_TOTAL also write "Discount applied" to G1 so reviewers notice discounts. Now every total shows an error.

**Expected:** Totals 2160, 1350, 120, 189.99.

**Actual:** Discounted rows show #ERROR! You do not have permission to call Range.setValue.

**Symptoms:**

- Only rows with a discount fail.
- The Monitor row (0%) still works.
- The message mentions permission.

**Hints:**

1. Which rows fail? What do they have in common?
2. Custom functions are read-only.
3. Remove the write; flag discounts with a separate formula or conditional formatting instead.

<details><summary>Cause and fix</summary>

Custom functions cannot change the spreadsheet; setValue() is not allowed inside them

Custom functions run with no authorization and only return values. Any set*() call throws a permission error, which the cell displays.

**Prevention:** Keep custom functions pure: inputs in, value out. Put changes in a normal function run from a menu or trigger.

</details>

### The range totals that are all wrong

After an edit, the single-cell formulas in F are correct but the H2 range formula shows different numbers for every row except the first.

**Expected:** H2:H5 = 2160, 1350, 120, 189.99.

**Actual:** H2:H5 shows 2160, 3600, 4800, 1140 (every row uses the Laptop price).

**Symptoms:**

- Column F is correct.
- H2 is correct; H3:H5 are not.
- Each wrong value equals qty × 1200 minus its discount.

**Hints:**

1. Only the range branch is involved.
2. Which row of price is read for row i?
3. price[0][0] is always the first price.

<details><summary>Cause and fix</summary>

The range branch reads price[0][0] for every row instead of price[i][0]

row comes from qty, but price is a separate array. Row i of price is price[i]; price[0] is always the first row.

**Prevention:** Test the range path with different values in every row (Tests.gs does), not just the first row.

</details>

## Experiments

1. **Change a discount** — Set Orders!D2 to 25. Predict: Laptop's discount changes from 10 to 25. What does F2 show? Expected: F2 = 1800 and H2 = 1800.
2. **Type a new formula** — Set Orders!G2 to =INITIALS(E2). Predict: Type =INITIALS(E2) into G2. What appears? Expected: G2 = AL.
3. **Enter an invalid quantity** — Set Orders!B3 to three. Predict: Monitor's quantity becomes the text three. What does F3 show? Expected: F3 shows #ERROR! with "LINE_TOTAL needs numbers…"
4. **Block a spill** — Set J3 to a note and J2 to the range formula. Predict: Type a note into J3, then =LINE_TOTAL(B2:B5, C2:C5, D2:D5) into J2. What does J2 show? Expected: J2 shows #REF! and the note is kept.
5. **Change the logic: whole-dollar rounding** — Edit lineTotal_: return Math.round(qty * price * (1 - pct / 100)); Predict: Round to whole dollars instead of cents. What does the Headset total (F5) become? Expected: F5 = 190.
