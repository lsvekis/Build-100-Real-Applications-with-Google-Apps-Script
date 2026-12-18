# Project 42 — Guided exercises

## 1. Read the results (understand)

**Objective:** Follow responses through the rules and keys.

**Instructions:** Use the trace, the results and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Process the new responses.
2. Look at Luis's row.
3. Which column holds the key?

<details><summary>Solution</summary>

REQ-0006; his Needed By is only 2 days after the request (Lead Days is 3); Response Key.

**Why:** References, reasons and keys.

</details>

## 2. IT references (modify)

**Objective:** Change the reference prefix in the configuration.

**Instructions:** New references should start with IT- instead of REQ-. Change RESP_CONFIG only; numbering continues from the existing REQ-0001.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Luis gets IT-0006.

**Hints:**

1. Look at the top of Code.gs.
2. referencePrefix.
3. nextReferenceNumber() only reads the digits.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  referencePrefix: "REQ-",
```

with:

```javascript
  referencePrefix: "IT-",
```

**Why:** The number continues because only the digits are compared.

</details>

## 3. Review list (build)

**Objective:** Write a report from Processing Results.

**Instructions:** Add reviewList(). It logs the names of requests that need review, in order: 4 need review: Ben Okafor, Farah Haddad, George Li, Keiko Sato.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 4 need review: Ben Okafor, Farah Haddad, George Li, Keiko Sato

**Hints:**

1. Process first, then read Processing Results.
2. Result is column I (index 8); Name is index 2.
3. Join the names with ", ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function resultsSheet_(ss) {
```

with:

```javascript
/** Logs the people whose requests need review, in the order they arrived. */
function reviewList() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RESP_CONFIG.resultsSheet).getDataRange().getValues().slice(1);
  const names = rows.filter(r => r[8] === "Needs review").map(r => r[2]);
  console.log(names.length + " need review: " + names.join(", "));
  return names.length;
}

function resultsSheet_(ss) {
```

**Why:** The results sheet is the work list.

</details>

## 4. Test US-style dates (test)

**Objective:** Protect parseFormDate() with a test.

**Instructions:** Form events send dates as text such as 3/20/2026. Add a test that parseFormDate("3/20/2026") is 20 March 2026. Verify runs your tests on the real code and on a version that swaps day and month.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Compare getTime() values.
2. new Date(2026, 2, 20) is 20 March.
3. assertEqual_(parseFormDate("3/20/2026").getTime(), new Date(2026, 2, 20).getTime()).

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("dates written as text are read"
```

with:

```javascript
    test_("US-style dates from a form event are read", () => {
      assertEqual_(parseFormDate("3/20/2026").getTime(), new Date(2026, 2, 20).getTime());
    }),
    test_("dates written as text are read"
```

**Why:** 20/3 and 3/20 are both plausible; a test pins down which one the code expects.

</details>

## 5. Urgent requests (extend)

**Objective:** Add a column computed from the dates.

**Instructions:** Add an Urgent column after Reference. Accepted requests needed within 7 calendar days of the response say Yes; every other row says No.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Maya's request (16 → 19 March) is urgent; Luis's (15 → 24 March) is not.

**Hints:**

1. Add "Urgent" to resultHeaders.
2. Use daysBetween(rec.received, rec.neededBy).
3. Only Accepted rows can be urgent.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  resultHeaders: ["Response Key", "Received", "Name", "Email", "Team", "Request", "Quantity", "Needed By", "Result", "Problems", "Reference"],
```

with:

```javascript
  resultHeaders: ["Response Key", "Received", "Name", "Email", "Team", "Request", "Quantity", "Needed By", "Result", "Problems", "Reference", "Urgent"],
```

In `Code.gs` replace:

```javascript
    /^\d+$/.test(rec.quantity) ? Number(rec.quantity) : rec.quantity, rec.neededBy || "", problems.length ? "Needs review" : "Accepted", problems.join("; "), reference];
```

with:

```javascript
    /^\d+$/.test(rec.quantity) ? Number(rec.quantity) : rec.quantity, rec.neededBy || "", problems.length ? "Needs review" : "Accepted", problems.join("; "), reference,
    !problems.length && daysBetween(rec.received, rec.neededBy) <= 7 ? "Yes" : "No"];
```

**Why:** Derived columns help people sort the work.

</details>

## Debugging investigations

### The processor stops

Someone renamed a question in the form, and Process new responses now stops with an error.

**Expected:** Processed 6 new response(s): 2 accepted, 4 need review. 1 already processed.

**Actual:** Error: Form Responses 1: missing column Needed By.

**Symptoms:**

- No result rows are added
- The error names a column
- The responses are all there

**Hints:**

1. Read the error.
2. Compare G1 with RESP_CONFIG.columns.
3. Look at the capital letters.

<details><summary>Cause and fix</summary>

The question was renamed Needed by, and the script looks for Needed By

Columns are found by exact name, so renaming a question in the form renames the column the script reads.

**Prevention:** Keep question titles stable, or update RESP_CONFIG.columns when you rename one.

</details>

### Duplicates on every run

After a small change, each run of Process new responses adds all seven responses again.

**Expected:** Eight rows after two runs.

**Actual:** Ran without an error, but after two runs Processing Results has fifteen rows and Ana appears three times.

**Symptoms:**

- Every run adds the same responses
- Ana's earlier result is ignored
- References keep growing

**Hints:**

1. Which column holds the key?
2. What does results.slice(1).map(…) collect now?
3. Compare r[0] and r[1].

<details><summary>Cause and fix</summary>

The Set is filled from column B (Received), so no key ever matches

The memory only works when the code reads the column it wrote the key to.

**Prevention:** Find the key column by header name too.

</details>

### Maya needs review?

After someone simplified daysBetween(), Maya's request from Monday 8:10 a.m. for Thursday is flagged as too soon. Thursday is three days after Monday.

**Expected:** Maya: Accepted

**Actual:** Ran without an error, but Maya's result is Needs review: Needed By is less than 3 days after the request.

**Symptoms:**

- Only requests made during the day
- One day short
- Ben's result does not change

**Hints:**

1. How many hours are there from Monday 8:10 to Thursday 00:00?
2. What does Math.floor() do with 2.66?
3. Compare calendar days.

<details><summary>Cause and fix</summary>

The new version divides milliseconds, so the time of day makes 3 calendar days 2.66, rounded down to 2

People count calendar days; the code must too.

**Prevention:** Keep the lead-days test in Tests.gs.

</details>

## Experiments

1. **A higher limit** — Set Processing Rules!B3 to 12. Predict: Raise Max Quantity to 12. What is Keiko's result? Expected: Keiko is accepted.
2. **Tablets are allowed** — Set Processing Rules!B2 to Laptop; Monitor; Headset; Software licence; Tablet. Predict: Add Tablet to Request Types. What is George's result? Expected: George is accepted.
3. **Shorter lead time** — Set Processing Rules!B4 to 1. Predict: Set Lead Days to 1. What is Ben's result? Expected: Ben is accepted: 12 to 14 March is 2 days.
4. **A new response arrives** — Append a response from Priya Nair. Predict: One more response arrives before the run. How many rows does Processing Results have afterwards (with the header)? Expected: Seven new results, Priya's is REQ-0008.
5. **Any email address** — Clear Processing Rules!B5. Predict: Clear Email Domain. What is Farah's result? Expected: Farah is accepted.
