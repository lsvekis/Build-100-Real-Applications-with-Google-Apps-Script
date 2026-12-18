# Project 17 — Guided exercises

## 1. Read the audit (understand)

**Objective:** Follow the audit for the sample data.

**Instructions:** Use the trace, the folder and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Issues cells that are not OK after a run.
2. Compare Invoice's placeholders with the Invoices rule.
3. Which Folder method lists only Google Docs?

<details><summary>Solution</summary>

3; Total; Folder.getFilesByType().

**Why:** Invoice, Proposal - Standard and Certificate have issues.

</details>

## 2. A clearer status for new templates (modify)

**Objective:** Change a configuration value.

**Instructions:** Give unregistered templates the Status "Unregistered".

**Starting point:** the complete solution with the `sample` data

**Expected result:** Meeting Notes Template · Unregistered.

**Hints:**

1. Look in TPL_CONFIG.
2. newStatus holds the text.
3. Change it in one place.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  newStatus: "Needs review",
```

with:

```javascript
  newStatus: "Unregistered",
```

**Why:** Status values are configuration.

</details>

## 3. Templates with no placeholders (build)

**Objective:** Add an issue.

**Instructions:** Report "no placeholders" (after any other issue) when a template contains none. Verify replaces the Welcome Letter's text with plain sentences.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Welcome Letter · missing {{Name}}; missing {{Date}}; no placeholders.

**Hints:**

1. Add it in templateIssues().
2. scan.names.length is 0.
3. Push it after the unbalanced braces check.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!scan.balanced) issues.push("unbalanced braces");
```

with:

```javascript
  if (!scan.balanced) issues.push("unbalanced braces");
  if (!scan.names.length) issues.push("no placeholders");
```

**Why:** A template with no placeholders is usually a copy of a finished document saved in the wrong place.

</details>

## 4. Test that names are listed once (test)

**Objective:** Protect de-duplication with a unit test.

**Instructions:** Add a test: scanPlaceholders("{{Name}} and {{Name}}").names is ["Name"]. Verify runs your tests on the real code and on a version that lists every match.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without de-duplication fails.

**Hints:**

1. Copy the first test.
2. Use the same placeholder twice.
3. Expect one name.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("spaces inside the braces are ignored in the name"
```

with:

```javascript
    test_("a placeholder used twice is listed once", () => {
      assertEqual_(scanPlaceholders("{{Name}} and {{Name}}").names, ["Name"]);
    }),
    test_("spaces inside the braces are ignored in the name"
```

**Why:** The sample Invoice uses {{Client}} twice, but no unit test checked it.

</details>

## 5. Category summary (extend)

**Objective:** Summarize the library.

**Instructions:** Add writeCategorySummary(): a Category Summary sheet with Category, Active, With issues and Retired for every row that has a category, sorted by category.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After auditTemplates: Certificates 1/1/0, Invoices 1/1/0, Letters 1/0/1, Proposals 1/1/0.

**Hints:**

1. Skip rows with an empty Category.
2. With issues means Issues is not empty and not OK.
3. Use a Map from category to [active, issues, retired].

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Active, with-issues and retired templates per category, in a Category Summary sheet. */
function writeCategorySummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, TPL_CONFIG.librarySheet);
  const cols = findColumns(values[0], TPL_CONFIG.libraryColumns, TPL_CONFIG.librarySheet);
  const byCategory = new Map();
  values.slice(1).forEach(row => {
    const category = String(row[cols.Category]).trim();
    if (!category) return;
    const c = byCategory.get(category) || [0, 0, 0];
    if (row[cols.Status] === TPL_CONFIG.retiredStatus) {
      c[2]++;
    } else {
      c[0]++;
      const issues = String(row[cols.Issues]);
      if (issues && issues !== TPL_CONFIG.okText) c[1]++;
    }
    byCategory.set(category, c);
  });
  const rows = Array.from(byCategory, ([category, c]) => [category].concat(c)).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Category Summary");
  if (!sheet) sheet = ss.insertSheet("Category Summary");
  sheet.clearContents();
  const out = [["Category", "Active", "With issues", "Retired"]].concat(rows);
  sheet.getRange(1, 1, out.length, 4).setValues(out);
}
```

**Why:** The register is the source of truth; the summary is a grouping over it.

</details>

## Debugging investigations

### The welcome letter cannot be found

A colleague updated the Welcome Letter's Document ID by copying it from the browser. Now the audit says the document is not found, and the Welcome Letter is also added again as unregistered.

**Expected:** Welcome Letter · OK.

**Actual:** Ran without an error, but F2 says "document not found" and a new Welcome Letter row appears at the end.

**Symptoms:**

- The document opens fine in the browser
- Only this row is affected
- The appended row has the correct ID

**Hints:**

1. Look at Template Library!C2.
2. What does openById() expect?
3. The ID is the part between /d/ and /edit.

<details><summary>Cause and fix</summary>

The whole URL was pasted instead of the document ID

openById() needs the bare ID. Because the URL never matched, the real ID also looked unregistered. Delete the extra appended row after fixing.

**Prevention:** Accept URLs too: extract the ID with /\/d\/([\w-]+)/ before opening.

</details>

### Every template is missing something

After someone tidied the Categories sheet, every template reports missing placeholders that are clearly there, such as "missing {{ Date}}".

**Expected:** Welcome Letter · OK.

**Actual:** Ran without an error, but Welcome Letter says "missing {{ Date}}".

**Symptoms:**

- The first required name always matches
- Later names never match
- The issue text has a space after {{

**Hints:**

1. Look closely at "{{ Date}}".
2. What separates names in Categories?
3. Read readRequired().

<details><summary>Cause and fix</summary>

The required names are not trimmed, so " Date" (with a space) never matches Date

People type "Name; Date" with a space; the code must trim.

**Prevention:** Keep a unit test with spaces around the separators (Tests.gs).

</details>

### A retired template comes back

Old Letter 2024 was retired months ago. Today's audit added it again at the bottom as Needs review.

**Expected:** Only Meeting Notes Template is added.

**Actual:** Ran without an error, but Old Letter 2024 is also appended as Needs review.

**Symptoms:**

- Only retired templates come back
- Active templates are fine
- The retired row itself is unchanged

**Hints:**

1. Which IDs are in the registered Set?
2. When is a retired row skipped?
3. Compare the order of the lines.

<details><summary>Cause and fix</summary>

Retired rows are skipped before their ID is added to the registered Set

Statement order decides what the Set knows. Register first, then skip.

**Prevention:** Keep a retired template in the folder in your test data (sample dataset).

</details>

## Experiments

1. **Fix the invoice template** — Add Total due: {{Total}} to the Invoice template. Predict: Add a "Total due: {{Total}}" line to the Invoice template. What does its Issues cell say? Expected: Invoice · OK.
2. **Retire the invoice** — Set Template Library!D3 to Retired. Predict: Set the Invoice's Status to Retired. What happens to its Issues cell? Expected: Invoice is not checked; 3 templates are.
3. **Register the meeting notes template** — Append the template to the library and the category to Categories. Predict: Add Meeting Notes Template to the library with a Meetings category requiring Meeting and Date. How many unregistered templates remain? Expected: Meeting Notes Template · OK; nothing appended.
4. **Fix the brace** — Correct the typo in Proposal - Standard. Predict: Change {Client}} to {{Client}} in the proposal template. What does Issues say? Expected: Proposal - Standard · OK.
5. **Require a signature** — Set Categories!B2 to Name; Date; Signature. Predict: Add Signature to the Letters requirements. What happens to Welcome Letter? Expected: Welcome Letter · missing {{Signature}}.
