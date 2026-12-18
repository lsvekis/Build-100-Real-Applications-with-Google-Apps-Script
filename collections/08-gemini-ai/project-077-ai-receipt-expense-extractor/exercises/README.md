# Project 77 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what happened.

**Instructions:** Run Extract new receipts, read Receipts and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the Check: rows.
2. Which total is not printed on its receipt?
3. Search the Status column for Approved.

<details><summary>Solution</summary>

3; R-102; 0.

**Why:** Checks, not approvals.

</details>

## 2. A new category (modify)

**Objective:** Change the policy list.

**Instructions:** Add Software to POLICY.categories, before Other.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The schema's category enum includes Software.

**Hints:**

1. POLICY.categories.
2. Keep Other last.
3. The schema reads the list.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Parking", "Other"],
```

with:

```javascript
"Parking", "Software", "Other"],
```

**Why:** The policy list feeds the schema.

</details>

## 3. The check list (build)

**Objective:** Help the reviewer.

**Instructions:** Add checkList(): after the sample run it logs 3 receipt(s) to check: R-102, R-104, R-106.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 3 receipt(s) to check: R-102, R-104, R-106

**Hints:**

1. Status is column K (index 10).
2. indexOf("Check:") === 0.
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs the receipts a person must look at closely. */
function checkList() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(POLICY.sheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => String(r[10]).indexOf("Check:") === 0).map(r => r[0]);
  const text = ids.length + " receipt(s) to check: " + ids.join(", ");
  console.log(text);
  return text;
}

function onOpen() {
```

**Why:** The sheet is the work list.

</details>

## 4. Test one cent (test)

**Objective:** Protect the exact total check.

**Instructions:** Add a test: a total that is one cent off is reported. Verify runs your tests on the real code and on a version that allows one cent of difference.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. withValues({ total: 37.02 }).
2. Add " 37.02" to the text so only the sum fails.
3. Expect one message.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a total that is not printed is reported"
```

with:

```javascript
    test_("one cent off is reported", () => {
      assertEqual_(checkReceipt(withValues({ total: 37.02 }), text + " 37.02", "2026-03-16"), ["subtotal + tax is 37.01, not the total 37.02"]);
    }),
    test_("a total that is not printed is reported"
```

**Why:** Money checks must be exact.

</details>

## 5. Weekend receipts (extend)

**Objective:** Add a policy rule.

**Instructions:** Add the problem dated on a weekend for receipts dated on a Saturday or Sunday.

**Starting point:** the complete solution with the `larger` data

**Expected result:** R-108 (Saturday 14 March) needs a check.

**Hints:**

1. new Date(d.date + "T00:00:00Z").getUTCDay().
2. 0 is Sunday, 6 is Saturday.
3. Only for real dates.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (POLICY.currencies.indexOf(d.currency) < 0)
```

with:

```javascript
  if (realDate_(d.date) && new Date(d.date + "T00:00:00Z").getUTCDay() % 6 === 0) issues.push("dated on a weekend");
  if (POLICY.currencies.indexOf(d.currency) < 0)
```

**Why:** Rules are easy to add when each one is a line of code.

</details>

## Debugging investigations

### Food is not a category

R-101 shows Failed this morning; the other receipts were extracted.

**Expected:** R-101: Ready for review

**Actual:** Failed: The answer for R-101 does not follow the schema: answer.category must be one of Meals, Travel, Lodging, Office supplies, Parking, Other.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only R-101 failed
- The message lists the categories

**Hints:**

1. Read the answer's category.
2. Compare with POLICY.categories.
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model answered Food, which is not an allowed category; the schema refused it

Run again (here the prepared answer now fits). Failed rows are picked up by the next run.

**Prevention:** Keep the allowed categories in the prompt as well as in the schema.

</details>

### 34.30 is not 34.30

After a cleanup, R-101 shows Check: subtotal + tax is 34.30, not the total 34.30. The numbers look identical.

**Expected:** Ready for review

**Actual:** Check: subtotal + tax is 34.30, not the total 34.30

**Symptoms:**

- The message shows the same number twice
- Only some receipts are affected
- cents_() changed

**Hints:**

1. Run 30.35 * 100 + 3.95 * 100 in your head, then in JavaScript.
2. Look at cents_().
3. What does Math.round do?

<details><summary>Cause and fix</summary>

Without Math.round, 30.35 * 100 is not a whole number, so the sum is a tiny bit off and the comparison fails

Decimal fractions are not exact in binary. Convert money to whole cents before comparing or adding.

**Prevention:** Keep a test with amounts like 30.35 + 3.95.

</details>

### Unreviewed money in the report

The Expense Summary shows receipts nobody looked at, including the overdue taxi and the euro dinner.

**Expected:** Ready for review; Expense Summary empty

**Actual:** Approved; Expense Summary with two receipts

**Symptoms:**

- Status says Approved right after extraction
- No person changed anything
- The summary grows on its own

**Hints:**

1. Who writes Approved?
2. Search Code.gs for Approved.
3. What should a clean receipt's Status be?

<details><summary>Cause and fix</summary>

The script writes Approved for receipts that pass the checks, so no person reviews them

Passing checks means ready for a person, not approved.

**Prevention:** Never let code write the approval value.

</details>

## Experiments

1. **A lower manager limit** — Change POLICY.reviewAbove to 400. Predict: reviewAbove becomes 400. What happens to the 442.26 hotel bill? Expected: R-103 needs a manager.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. How many prompts wait in AI Exchange? Expected: Five prompts wait; the empty receipt is still skipped.
3. **Accept euros** — Add "EUR" to POLICY.currencies. Predict: EUR is added to the accepted currencies. What is R-104's Status? Expected: R-104 is ready for review.
4. **Reject one receipt** — Set R-111's Status to Rejected. Predict: R-111 is set to Rejected. What is the Meals total? Expected: Meals: 1 receipt, 41.75.
5. **Rate limited** — Add a prepared 429 answer for R-102. Predict: Gemini answers 429 for R-102 every time. What happens to the others? Expected: R-102 fails after one retry; the next run tries again.
