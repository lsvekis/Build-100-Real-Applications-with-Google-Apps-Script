# Project 20 — Guided exercises

## 1. Read the workflow (understand)

**Objective:** Follow one run for the sample data.

**Instructions:** Use the trace, the folders and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the PDFs in Exports after a run.
2. Compare R-103 and R-104.
3. Which Document method converts to PDF?

<details><summary>Solution</summary>

1; a reviewer name; Document.getAs().

**Why:** Approved needs a named reviewer before export.

</details>

## 2. Day-first due dates (modify)

**Objective:** Change how dates appear in documents.

**Instructions:** Show due dates as "31 March 2026".

**Starting point:** the complete solution with the `sample` data

**Expected result:** This quote is valid until 31 March 2026.

**Hints:**

1. Look in FLOW_CONFIG.
2. dateFormat controls it.
3. "d MMMM yyyy".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "MMMM d, yyyy"
```

with:

```javascript
  dateFormat: "d MMMM yyyy"
```

**Why:** One pattern for every document.

</details>

## 3. Record the approval date (build)

**Objective:** Add information to the note.

**Instructions:** When a request is exported, write "Approved by <reviewer> on <yyyy-MM-dd>" in Notes.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Approved by Maya Chen on 2026-03-16.

**Hints:**

1. today already holds yyyy-MM-dd.
2. Find where Notes is set in the Approved branch.
3. Add " on " + today.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      row[cols.Notes] = "Approved by " + reviewer;
```

with:

```javascript
      row[cols.Notes] = "Approved by " + reviewer + " on " + today;
```

**Why:** The audit log has the full history; Notes shows the latest fact at a glance.

</details>

## 4. Test an email with a space (test)

**Objective:** Protect the email check with a unit test.

**Instructions:** Add a test: an email of "ana @example.com" gives "email address is not valid". Verify runs your tests on the real code and on a version whose pattern allows spaces.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version that allows spaces fails.

**Hints:**

1. Copy the "email without @" test.
2. Put a space before the @.
3. Expect the same message.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a zero amount is refused"
```

with:

```javascript
    test_("an email with a space is not valid", () => {
      assertEqual_(check(request({ Email: "ana @example.com" })), "email address is not valid");
    }),
    test_("a zero amount is refused"
```

**Why:** \s in the pattern is what refuses spaces; only a test with a space proves it.

</details>

## 5. Status summary (extend)

**Objective:** See the workflow at a glance.

**Instructions:** Add writeStatusSummary(): a Status Summary sheet with Status and Requests (count), sorted by status, treating empty as New.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After runWorkflow: Exported 2, In review 3, Invalid 1.

**Hints:**

1. Count with a Map.
2. Skip blank rows.
3. Sort by the status text.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Number of requests per status, in a Status Summary sheet. */
function writeStatusSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, FLOW_CONFIG.requestsSheet);
  const cols = findColumns(values[0], FLOW_CONFIG.columns, FLOW_CONFIG.requestsSheet);
  const counts = new Map();
  values.slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const status = String(r[cols.Status]).trim() || "New";
    counts.set(status, (counts.get(status) || 0) + 1);
  });
  const out = [["Status", "Requests"]].concat(Array.from(counts).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Status Summary");
  if (!sheet) sheet = ss.insertSheet("Status Summary");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 2).setValues(out);
}
```

**Why:** A count per status shows where work is waiting.

</details>

## Debugging investigations

### An approval is ignored

Maya approved R-103 this morning, but after the run it is still not exported and nothing appears in the Audit Log for it.

**Expected:** R-103 Exported.

**Actual:** Ran without an error, but R-103's Status is still "approved" and no PDF was created.

**Symptoms:**

- Other requests move on
- The reviewer is filled in
- The status looks right at a glance

**Hints:**

1. Look closely at Requests!G4.
2. Which exact text does the Approved branch compare with?
3. Capital letters matter.

<details><summary>Cause and fix</summary>

The status was typed as "approved" in lower case, which matches no branch

Statuses are compared exactly. Unknown statuses are left alone on purpose, so the script never guesses.

**Prevention:** Use a dropdown (data validation) on the Status column with the five allowed values.

</details>

### Version 2 is called v1

Omar requested changes to R-105. Drafts now has two files called "Letter R-105 - Granite Gym v1" and the Version column still says 1.

**Expected:** Letter R-105 - Granite Gym v2 and Version 2.

**Actual:** Ran without an error, but the new draft is named v1 and Version is 1.

**Symptoms:**

- Two drafts with the same name
- Only Changes requested rows are affected
- The Audit Log says New version

**Hints:**

1. Look at Requests!I6.
2. Read the Changes requested branch.
3. What should the next version be?

<details><summary>Cause and fix</summary>

The version is read but not increased before the new draft is made

Each round of changes must produce a new, numbered version.

**Prevention:** Test that the version increases (test t1 checks I6).

</details>

### Fixed requests never move on

R-109 was Invalid because of a typo in the email. The email was fixed yesterday, but the request is still Invalid.

**Expected:** R-109 is drafted and In review.

**Actual:** Ran without an error, but R-109 is still Invalid with the old note.

**Symptoms:**

- New requests are validated
- Invalid requests are counted as unchanged
- The data is now correct

**Hints:**

1. Look at the log's unchanged count.
2. Which statuses are validated?
3. Invalid should be retried.

<details><summary>Cause and fix</summary>

Only New requests are validated, so Invalid requests are never checked again

Invalid is a temporary state: fix the data and the next run moves it on.

**Prevention:** Keep an already-Invalid but now-correct row in your test data (larger dataset).

</details>

## Experiments

1. **Name a reviewer** — Set Requests!H5 to Omar Haddad. Predict: Type Omar Haddad as R-104's reviewer. What is its Status after the run? Expected: R-104 is exported to PDF.
2. **Fix the email** — Set Requests!D3 to ben@example.com. Predict: Correct R-102's email to ben@example.com. What happens? Expected: Letter R-102 - Blue Harbor Clinic v1.
3. **Request changes instead** — Set Requests!G4 to Changes requested. Predict: Change R-103 from Approved to Changes requested. What is its Version after the run? Expected: Quote R-103 - Lakeside Bakery v2, In review, no PDF.
4. **A due date in the past** — Set Requests!F2 to 2026-03-13. Predict: Set R-101's due date to 2026-03-13. What does Notes say? Expected: R-101 is Invalid.
5. **Amounts in euros** — Set FLOW_CONFIG.currency to €. Predict: Set currency to €. What does R-101's draft say? Expected: Total: €5,445.00.
