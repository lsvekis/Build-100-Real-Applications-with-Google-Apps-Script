# Project 83 — Guided exercises

## 1. Read the checks (understand)

**Objective:** Explain one run.

**Instructions:** Run Check expenses, read the Status column, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count OK.
2. Read EXP-05.
3. Which line keeps its status?

<details><summary>Solution</summary>

3; receipt needed; EXP-08 (already Approved).

**Why:** The status says what to do.

</details>

## 2. Name the threshold (modify)

**Objective:** Make a reason clearer.

**Instructions:** Change "receipt needed" to "receipt needed over <threshold>", using money_() and the category's Receipt over.

**Starting point:** the complete solution with the `sample` data

**Expected result:** EXP-05: Check: receipt needed over $0.00

**Hints:**

1. receiptProblems_().
2. rule.receiptOver.
3. money_() adds $ and cents.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
? ["receipt needed"] : [];
```

with:

```javascript
? ["receipt needed over " + money_(rule.receiptOver)] : [];
```

**Why:** A reason that names the rule saves a question.

</details>

## 3. Lines to check (build)

**Objective:** Give the reviewer a list.

**Instructions:** Add checkSummary(): after Check expenses it logs To check: EXP-03, EXP-05, EXP-06, EXP-07

**Starting point:** the complete solution with the `sample` data

**Expected result:** To check: EXP-03, EXP-05, EXP-06, EXP-07

**Hints:**

1. Status starts with Check:.
2. Map to the Line ID.
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** 62.4 → "$62.40". */
```

with:

```javascript
/** Logs the lines that need a person's attention. */
function checkSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EXPENSE.expenseSheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => String(r[XC.status]).indexOf("Check:") === 0).map(r => r[XC.id]);
  const text = "To check: " + (ids.length ? ids.join(", ") : "none");
  console.log(text);
  return text;
}

/** 62.4 → "$62.40". */
```

**Why:** A short list for a busy reviewer.

</details>

## 4. Test future dates (test)

**Objective:** Protect the date rule.

**Instructions:** Add a test: a line dated 20 March 2026 gives ["date is in the future"]. Verify runs your tests on the real code and on a version without the future check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. lineProblems_(line("E1", "Maya", day(20), "Meals", 30), policy, settings).
2. Compare with ["date is in the future"].
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("old lines are reported"
```

with:

```javascript
    test_("future dates are reported", () => {
      assertEqual_(lineProblems_(line("E1", "Maya", day(20), "Meals", 30), policy, settings), ["date is in the future"]);
    }),
    test_("old lines are reported"
```

**Why:** Each rule has a test.

</details>

## 5. A receipt used twice (extend)

**Objective:** Catch reused receipts.

**Instructions:** In checkExpenses(), add the reason "receipt already used by <ID>" when an earlier line (not Rejected) has the same Receipt ID.

**Starting point:** the complete solution with the `sample` data

**Expected result:** EXP-02 with rcpt-01: Check: receipt already used by EXP-01

**Hints:**

1. rows.slice(1, i).find(…).
2. Ignore empty IDs.
3. Push before the status is built.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (dup) reasons.push("possible duplicate of " + dup);
```

with:

```javascript
    if (dup) reasons.push("possible duplicate of " + dup);
    const used = rows.slice(1, i).find(x => String(r[XC.receipt]).trim() && x[XC.receipt] === r[XC.receipt] && x[XC.status] !== "Rejected");
    if (used) reasons.push("receipt already used by " + used[XC.id]);
```

**Why:** One receipt, one claim.

</details>

## Debugging investigations

### Nothing was checked

Check expenses stops at once with an error about the policy; no line has a status.

**Expected:** Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid.

**Actual:** Policy for Meals: limits must be numbers. Fix the Policy sheet; nothing was checked.

**Symptoms:**

- No status was written
- The error names Meals
- Other categories look fine

**Hints:**

1. Open Policy.
2. Is every limit a number?
3. What would Number("75 CAD") be?

<details><summary>Cause and fix</summary>

The Meals limit is the text 75 CAD, so the policy is refused before any line is checked

Stopping early is better than checking every line against a limit that does not work.

**Prevention:** Use number validation on the Policy columns.

</details>

### A receipt in Downloads

Dev's desk lamp shows OK, but the auditor cannot find its receipt in the Receipts folder.

**Expected:** Check: receipt is not in the Receipts folder

**Actual:** OK

**Symptoms:**

- The receipt file exists
- It is in Downloads
- Other receipts are fine

**Hints:**

1. Read receiptProblems_().
2. What does inFolder compare?
3. Which folder is rcpt-12 in?

<details><summary>Cause and fix</summary>

inFolder only checks that the file has a parent, not that the parent is the Receipts folder

Receipts must be where auditors look for them.

**Prevention:** Test a receipt stored in another folder.

</details>

### The lunch nobody flagged

Ana's client lunch was claimed twice and both lines show OK.

**Expected:** EXP-10: Check: possible duplicate of EXP-01

**Actual:** OK

**Symptoms:**

- Same employee, date and amount
- No duplicate is ever found
- The dates look identical

**Hints:**

1. Read duplicateOf_().
2. What does === compare for objects?
3. Try getTime().

<details><summary>Cause and fix</summary>

Two Date objects are never === even when they hold the same moment; getTime() must be compared

Compare dates by value.

**Prevention:** A unit test with two equal dates.

</details>

## Experiments

1. **A higher meal limit** — Set Policy B2 to 200. Predict: The Meals limit is raised to $200. What happens to Ben's $180 dinner? Expected: EXP-03 is OK; 4 OK, 3 to check.
2. **File the missing receipt** — Add plugin.pdf (rcpt-05) to Receipts and set Expenses G6 to rcpt-05. Predict: Keiko's plugin receipt is added to Receipts and its ID entered. What is EXP-05's status? Expected: EXP-05 is OK.
3. **A five-day limit** — Set Settings B4 to 5. Predict: Max age is set to 5 days. What does Ben's 9 March dinner show? Expected: EXP-03: over the Meals limit of $75.00; older than 5 days.
4. **Approve the dinner** — Set Expenses H4 to Approved. Predict: A reviewer approves EXP-03. How many lines are checked? Expected: EXP-03 stays Approved; 6 lines checked.
5. **Today's report already exists** — Add a document named Expense review 2026-03-16 to Expense reports. Predict: Expense review 2026-03-16 is already in Expense reports. Is a second one created? Expected: The Review sheet is updated; no second document.
