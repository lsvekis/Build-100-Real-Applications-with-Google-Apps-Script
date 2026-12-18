# Project 04 — Guided exercises

## 1. Read the validator (understand)

**Objective:** Identify the key values and structures.

**Instructions:** Use the Code tab and Step Through Example, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the report rows below the header.
2. Which variable remembers IDs already seen?
3. Look at the constant above validateData.

<details><summary>Solution</summary>

7 issues; seen; EMAIL_PATTERN.

**Why:** Knowing where each rule lives tells you where to change it.

</details>

## 2. List the allowed categories (modify)

**Objective:** Improve a message for the people who fix the data.

**Instructions:** Change the Unknown category message to include the allowed values: Unknown category (allowed: Retail, Wholesale, Online). Build it from rules.categories so it stays correct.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Row 6's problem reads Unknown category (allowed: Retail, Wholesale, Online).

**Hints:**

1. Find the "Unknown category" string.
2. rules.categories.join(", ") gives the list.
3. "Unknown category (allowed: " + rules.categories.join(", ") + ")"

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
: "Unknown category");
```

with:

```javascript
: "Unknown category (allowed: " + rules.categories.join(", ") + ")");
```

**Why:** A message that says how to fix the problem saves a round trip to the developer.

</details>

## 3. Add a Validation Summary sheet (build)

**Objective:** Aggregate the issues by field.

**Instructions:** After writing the report, count issues per field with a Map (first-seen order) and write Field | Issues to a sheet named Validation Summary.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Email 1, Category 2, Name 1, Amount 2, ID 1.

**Hints:**

1. const byField = new Map();
2. issues.forEach(i => byField.set(i.field, (byField.get(i.field) || 0) + 1));
3. Write [["Field", "Issues"], ...byField] with setValues().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  output.getRange(1, 1, report.length, 4).setValues(report);
```

with:

```javascript
  output.getRange(1, 1, report.length, 4).setValues(report);

  const byField = new Map();
  issues.forEach(i => byField.set(i.field, (byField.get(i.field) || 0) + 1));
  const summaryRows = [["Field", "Issues"], ...byField];
  const summary = ss.getSheetByName("Validation Summary") || ss.insertSheet("Validation Summary");
  summary.clearContents();
  summary.getRange(1, 1, summaryRows.length, 2).setValues(summaryRows);
```

**Why:** The same grouping pattern as Project 01, applied to issues: it shows which rule fails most.

</details>

## 4. Test duplicates with stray spaces (test)

**Objective:** Protect the trimming in the duplicate check.

**Instructions:** Add a test: IDs "C1" and " C1 " must be reported as a duplicate (Duplicate of row 2). Verify runs your tests on the real code and on a version that does not trim IDs.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails at least one test.

**Hints:**

1. Copy the duplicate IDs test.
2. Use " C1 " for the second record's ID.
3. assertEqual_(issues.map(i => i.problem), ["Duplicate of row 2"]);

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("duplicate IDs point to the first row"
```

with:

```javascript
    test_("duplicate IDs ignore surrounding spaces", () => {
      const issues = findIssues(TEST_HEADERS, [["C1", "A", "a@b.co", 1, "Retail"], [" C1 ", "B", "b@b.co", 1, "Retail"]], VALIDATION_RULES);
      assertEqual_(issues.map(i => i.problem), ["Duplicate of row 2"]);
    }),
    test_("duplicate IDs point to the first row"
```

**Why:** Invisible whitespace is the most common reason two "identical" IDs do not match.

</details>

## 5. Highlight problem cells (extend)

**Objective:** Apply the validator to formatting: color each problem cell.

**Instructions:** Add highlightIssues(): reuse findIssues() and color each problem cell #f4cccc with one setBackgrounds() call over the data area (null for cells without problems). Do not change any values.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Customers C3, E3, B4, D4, D5, A5 and E6 are light red; other cells have no color; values unchanged.

**Hints:**

1. Build a 2D array of nulls the same size as the records.
2. For each issue: colors[issue.row - 2][headers.indexOf(issue.field)] = "#f4cccc";
3. sheet.getRange(2, 1, colors.length, headers.length).setBackgrounds(colors);

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/**
 * Pure validation
```

with:

```javascript
/**
 * Colors every problem cell in the Customers sheet light red and clears the color elsewhere.
 * Only backgrounds change; values are never modified.
 */
function highlightIssues() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(VALIDATION_RULES.sheet);
  if (!sheet) {
    throw new Error("Customers sheet not found.");
  }
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const records = rows.slice(1);
  const colors = records.map(record => record.map(() => null));
  findIssues(headers, records, VALIDATION_RULES).forEach(issue => {
    colors[issue.row - 2][headers.indexOf(issue.field)] = "#f4cccc";
  });
  sheet.getRange(2, 1, colors.length, headers.length).setBackgrounds(colors);
}

/**
 * Pure validation
```

**Why:** Reusing the pure findIssues() means the colors and the report can never disagree. One setBackgrounds() call is the batch equivalent of setValues().

</details>

## Debugging investigations

### Missing columns, but the data is there

Someone renamed the Email header to Email Address to make it clearer. Now validation stops immediately.

**Expected:** The 7-issue report.

**Actual:** Exception: Missing columns: Email

**Symptoms:**

- Nothing is checked.
- The email values are still in column C.
- The message names Email.

**Hints:**

1. The script looks columns up by header text.
2. Compare C1 with VALIDATION_RULES.required.
3. Rename the header back (or update the rules).

<details><summary>Cause and fix</summary>

The header Email Address does not match the required name Email

The structural check did its job: without it, every email check would read the wrong column and report nonsense.

**Prevention:** Agree on header names, protect the header row, or support aliases in the rules.

</details>

### The inconsistency nobody sees

To "reduce noise", someone made the category check ignore case. The report is shorter, but the export to the accounting system still rejects row 3.

**Expected:** Row 3: Inconsistent category: use Wholesale.

**Actual:** Ran without an error, but the report has 6 issues and row 3's wholesale is not reported.

**Symptoms:**

- No error.
- Unknown categories are still reported.
- The log shows issues 6.

**Hints:**

1. Which rows changed compared with the expected report?
2. What does lower-casing both sides do to "wholesale"?
3. The exact check must come first; case-insensitive matching is only for the suggestion.

<details><summary>Cause and fix</summary>

Comparing in lower case makes "wholesale" look allowed, so the inconsistency branch never runs

Downstream systems compare exactly. A validator that is more forgiving than the system it protects lets bad data through.

**Prevention:** Keep a unit test for the inconsistent case (Tests.gs has one) and run it after changing rules.

</details>

### Every customer is a duplicate

After a refactor of the duplicate check, every row is reported as a duplicate of itself.

**Expected:** One duplicate: row 5 is a duplicate of row 2.

**Actual:** Ran without an error, but every row has Duplicate of row (its own row number), 11 issues in total.

**Symptoms:**

- Row 2 says Duplicate of row 2.
- The issue count jumped from 7 to 11.
- Row 5 says Duplicate of row 5, not row 2.

**Hints:**

1. Read the two lines in order: what does the Map contain when has() runs?
2. set() happens before has().
3. Check first, then remember.

<details><summary>Cause and fix</summary>

The ID is stored before checking, so has() always finds the ID that was just added

Order matters with stateful checks: look up, then record. set() also overwrote the first row number.

**Prevention:** Unit test the first and second occurrence separately (Tests.gs: duplicate IDs point to the first row).

</details>

## Experiments

1. **Fix an email** — Set Customers!C3 to grace@example.com. Predict: Change grace@example to grace@example.com. How many issues remain? Expected: 6 issues; row 3 still has its category problem.
2. **Allow a new category** — Edit Code.gs: categories: ["Retail", "Wholesale", "Online", "Partner"]. Predict: Add Partner to the allowed categories. How many valid rows are there now? Expected: 6 issues, 2 valid rows (Ada and Alan).
3. **Add a row with several problems** — Append ["C006", "", "bad", "", "retail"]. Predict: Append C006, (blank name), bad, (blank amount), retail. How many issues does that row add? Expected: 10 issues: missing name, invalid email and inconsistent category for row 7. The blank amount is not an issue.
4. **Raise the minimum amount** — Edit Code.gs: numberFields: { Amount: { min: 500 } }. Predict: Set the Amount minimum to 500. How many issues are there? Expected: 9 issues: Grace (450) and Alan (300) are now below the minimum.
5. **Change the logic: sort the report by field** — Edit Code.gs: after findIssues(), add issues.sort((a, b) => a.field.localeCompare(b.field) || a.row - b.row); Predict: Sort issues by field, then row. Which field is listed first? Expected: The report starts with Amount (row 4), then Amount (row 5), then Category…
