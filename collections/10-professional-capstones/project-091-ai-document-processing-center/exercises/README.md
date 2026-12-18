# Project 91 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what the center did.

**Instructions:** Run Process the inbox, read Queue and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Ready for review.
2. Count the requests.
3. Look at the Drive tab.

<details><summary>Solution</summary>

3 (with the earlier Adatum row); 3; 0.

**Why:** Unchanged and unsupported files are never sent.

</details>

## 2. Approved works too (modify)

**Objective:** Accept the words people type.

**Instructions:** Make recordDecisions() accept Approved and Rejected as well as Approve and Reject.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A row with Approved is recorded.

**Hints:**

1. Change how decision is computed.
2. A regular expression can drop the d or ed.
3. Keep the lower-case step.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      const decision = String(r[Q.decision]).trim().toLowerCase();
```

with:

```javascript
      const decision = String(r[Q.decision]).trim().toLowerCase().replace(/^(approve|reject)(d|ed)$/, "$1");
```

**Why:** Be generous in what people type, strict in what you record.

</details>

## 3. The queue at a glance (build)

**Objective:** Help the reviewer.

**Instructions:** Add queueSummary(): after Process the inbox it logs Queue: 3 ready, 1 need review, 1 unsupported

**Starting point:** the complete solution with the `sample` data

**Expected result:** Queue: 3 ready, 1 need review, 1 unsupported

**Hints:**

1. Status is Q.status.
2. Count rows whose status starts with Ready, Needs review and Unsupported.
3. indexOf(s) === 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Appends one line to the Audit Log. */
```

with:

```javascript
/** Logs how many Queue rows are ready, need review or are unsupported. */
function queueSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CENTER.queueSheet).getDataRange().getValues().slice(1);
  const n = s => rows.filter(r => String(r[Q.status]).indexOf(s) === 0).length;
  const text = "Queue: " + n("Ready") + " ready, " + n("Needs review") + " need review, " + n("Unsupported") + " unsupported";
  console.log(text);
  return text;
}

/** Appends one line to the Audit Log. */
```

**Why:** A count tells the reviewer where to start.

</details>

## 4. Test negative totals (test)

**Objective:** Protect a rule.

**Instructions:** Add a test: a Total of -5 gives Total is not a number. Verify runs your tests on the real code and on a version that accepts negative numbers.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 10 passed, 0 failed; the broken version fails.

**Hints:**

1. fieldProblems_({ "Vendor": "A", "Total": -5, "Due date": "2026-04-15" }, types.Invoice).
2. Expect ["Total is not a number"].
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an impossible date is refused"
```

with:

```javascript
    test_("a negative total is refused", () => {
      assertEqual_(fieldProblems_({ "Vendor": "A", "Total": -5, "Due date": "2026-04-15" }, types.Invoice), ["Total is not a number"]);
    }),
    test_("an impossible date is refused"
```

**Why:** Every rule deserves its own test.

</details>

## 5. No due dates in the past (extend)

**Objective:** Add an approval rule.

**Instructions:** In approvalProblems_(), add Due date is in the past when the Due date is before today (yyyy-MM-dd in the script time zone).

**Starting point:** the complete solution with the `sample` data

**Expected result:** An invoice due 2026-03-01 is not recorded.

**Hints:**

1. Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd").
2. yyyy-mm-dd strings compare correctly as text.
3. Push to the problems list.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return fieldProblems_(data, types[type]);
```

with:

```javascript
  const problems = fieldProblems_(data, types[type]);
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  if (data["Due date"] && String(data["Due date"]) < today) problems.push("Due date is in the past");
  return problems;
```

**Why:** The approval step is the right place for rules about today.

</details>

## Debugging investigations

### Purchase order is not a type

The Northwind invoice shows Failed this morning; the other files are queued.

**Expected:** INV-2026-031 Northwind: Ready for review

**Actual:** Failed: The answer for INV-2026-031 Northwind does not follow the schema: answer.type must be one of Invoice, Contract, Other.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only Northwind failed
- The message lists the allowed types

**Hints:**

1. Read the answer's type.
2. Compare with the Types sheet.
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model answered Purchase order, which is not in the Types sheet; the schema refused it

Run again (here the prepared answer now fits). If purchase orders really arrive, add the type to the Types sheet.

**Prevention:** Review Failed rows each day; a type that keeps appearing belongs in the sheet.

</details>

### Every big total needs review

Since a change last week, the Northwind invoice always needs review even though its total is right.

**Expected:** Ready for review

**Actual:** Needs review: Total 1240.5 is not in the document

**Symptoms:**

- The document says 1,240.50
- The answer says 1240.5
- Small totals are fine

**Hints:**

1. How is the total written in the document?
2. What does plain contain?
3. Run the separator test.

<details><summary>Cause and fix</summary>

The thousands separators are no longer removed, so 1240.5 is not found in 1,240.50

Normalize the document the same way the answer is normalized before comparing.

**Prevention:** Keep a test with a thousands separator.

</details>

### An invoice without a due date was recorded

The Register holds the Fabrikam invoice, but it has no due date.

**Expected:** Check: Due date is missing. Fix it, then approve again.

**Actual:** Recorded

**Symptoms:**

- The row said Needs review
- Someone set Approve anyway
- Register has a row with no Due date

**Hints:**

1. What runs before appendRow?
2. Read approvalProblems_().
3. Which problems can it return now?

<details><summary>Cause and fix</summary>

approvalProblems_() no longer checks the fields, so any approved row is recorded

Approval is a person's judgement, not a bypass: the data must still be complete.

**Prevention:** Test an approved row that is missing a required field.

</details>

## Experiments

1. **Reject instead** — Set Queue H2 to Reject. Predict: The Adatum row's Decision is changed to Reject. How many Register rows are added? Expected: Rejected; the Register stays empty.
2. **Due date is optional** — Set Types D5 (Invoice, Due date, Required) to FALSE. Predict: Due date is no longer required. What is Fabrikam's status? Expected: Only the confidence reason is left.
3. **A lower bar** — Change the confidence check to Low only. Predict: Only Low confidence needs review now. What is Fabrikam's status? Expected: The missing due date still needs review.
4. **Gemini fails for one file** — Add a prepared 500 answer for the Northwind invoice. Predict: Gemini answers 500 for the Northwind invoice every time. What happens to the other files? Expected: Northwind Failed after one retry; the rest are queued.
5. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. How many Queue rows are added? Expected: Three prompts wait in AI Exchange; only the photo gets a row.
