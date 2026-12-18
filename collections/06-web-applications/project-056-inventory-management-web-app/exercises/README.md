# Project 56 — Guided exercises

## 1. Where the rules live (understand)

**Objective:** Explain how stock changes.

**Instructions:** Read Code.gs and InventoryJs.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which function computes the balance?
2. Which sheet explains every number?
3. What decides the sign of a movement?

<details><summary>Solution</summary>

applyChange; Movements; the reason.

**Why:** Rules on the server, history in a log.

</details>

## 2. Smaller movements (modify)

**Objective:** Change a limit through configuration.

**Instructions:** Allow at most 500 per movement by changing INV only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Receiving 600 is refused.

**Hints:**

1. Look at the top of Code.gs.
2. maxChange.
3. 500.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxChange: 1000,
```

with:

```javascript
  maxChange: 500,
```

**Why:** Limits catch typing mistakes such as an extra zero.

</details>

## 3. A reorder list (build)

**Objective:** Write a server function for the page.

**Instructions:** Add getLowStock(): one line per low item, "SKU Name (qty/reorder)". The sample gives three lines starting with HDM-120 HDMI cable 2 m (18/20).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Three lines.

**Hints:**

1. itemRows_().map(toItem).
2. Filter on it.low.
3. Build each string.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the page: creates a new item with its opening stock. */
```

with:

```javascript
/** Called from the page: one line per low-stock item, for a reorder list. */
function getLowStock() {
  return itemRows_().map(toItem).filter(it => it.low)
    .map(it => it.sku + " " + it.name + " (" + it.qty + "/" + it.reorder + ")");
}

/** Called from the page: creates a new item with its opening stock. */
```

**Why:** Small server functions feed small page features.

</details>

## 4. Test negative corrections (test)

**Objective:** Protect the limit with a test.

**Instructions:** Add a test: a Count correction of -1001 is refused with "Change must be at most 1000 at a time." Verify runs your tests on the real code and on a version that only checks positive numbers.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. validateAdjustment({ sku: "x", reason: "Count correction", change: "-1001" }).errors.
2. Use INV.maxChange in the text.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("stock never goes below zero"
```

with:

```javascript
    test_("large negative corrections are refused", () => {
      assertEqual_(validateAdjustment({ sku: "x", reason: "Count correction", change: "-1001" }).errors, ["Change must be at most " + INV.maxChange + " at a time."]);
    }),
    test_("stock never goes below zero"
```

**Why:** Test both directions of a limit.

</details>

## 5. Filter by category (extend)

**Objective:** Add a parameter to a server function.

**Instructions:** Give searchItems() a third parameter category: when it is set, only items in that category (any capitals) are shown. peripherals gives KBD-210 and MSE-115.

**Starting point:** the complete solution with the `sample` data

**Expected result:** shown 2 for peripherals.

**Hints:**

1. function searchItems(query, lowOnly, category).
2. Add one more .filter().
3. Compare lower-cased values.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function searchItems(query, lowOnly) {
```

with:

```javascript
function searchItems(query, lowOnly, category) {
```

In `Code.gs` replace:

```javascript
    .filter(it => !lowOnly || it.low)
```

with:

```javascript
    .filter(it => !lowOnly || it.low)
    .filter(it => !category || it.category.toLowerCase() === String(category).trim().toLowerCase())
```

**Why:** Filters combine: search, low stock and category.

</details>

## Debugging investigations

### Minus two mice

After a "tidy-up" of applyChange(), MSE-115 shows -2 after someone sold 5. The Movements log says Balance -2.

**Expected:** Only 3 in stock: cannot remove 5.

**Actual:** The sale is saved and MSE-115 is now -2.

**Symptoms:**

- Negative quantities
- Only for large sales
- No error

**Hints:**

1. Which function computes the balance?
2. Compare it with the solution.
3. What should happen when the balance would be negative?

<details><summary>Cause and fix</summary>

applyChange() no longer throws when the balance would be negative

Invariants such as "never below zero" belong in one function that throws before anything is written.

**Prevention:** Keep the test "stock never goes below zero".

</details>

### Sales add stock

Since a change to validateAdjustment(), selling 2 monitors raised MON-300 from 12 to 14. Damaged items still go down.

**Expected:** MON-300 is now 10

**Actual:** MON-300 is now 14 when 2 are sold.

**Symptoms:**

- Only Sold
- Damaged works
- No error

**Hints:**

1. Which reasons should remove stock?
2. Look at the lines after the checks.
3. What sign does the typed 2 have?

<details><summary>Cause and fix</summary>

Sold is missing from the rule that makes the change negative, so the typed positive number is added

The server, not the person typing, decides whether a reason adds or removes.

**Prevention:** Keep the test for Sold, Damaged and Received signs.

</details>

### The HDMI cables are not low

HDM-120 has exactly 20 in stock and a reorder level of 20, but it is not red and the badge says 2 low.

**Expected:** "low":3

**Actual:** "low":2 — the item exactly at its level is not flagged.

**Symptoms:**

- Only items exactly at the level
- Items below are flagged
- No error

**Hints:**

1. What does "reorder at 20" mean?
2. Compare < and <=.
3. Look at toItem().

<details><summary>Cause and fix</summary>

< excludes items exactly at the reorder level; it must be <=

"Reorder at 20" includes 20. Boundaries need their own test.

**Prevention:** Keep the test "an item at its reorder level is low".

</details>

## Experiments

1. **Monitors run low** — Set Items!D5 to 4. Predict: MON-300's quantity becomes 4, its reorder level. How many items are low? Expected: "low":4
2. **A higher reorder level** — Set Items!E2 to 50. Predict: CBL-101's reorder level becomes 50. Is it low? Expected: CBL-101 is flagged.
3. **A Returned reason** — Add "Returned" to INV.reasons. Predict: "Returned" is added to INV.reasons. Where does it appear? Expected: <option>Returned</option>
4. **Another title** — Set INV.title to "Stock room". Predict: INV.title becomes "Stock room". What is the tab title? Expected: Stock room.
5. **A sixth item** — Append WEB-010 Webcam to Items. Predict: A new item row is added in the sheet. What is the total? Expected: "total":6
