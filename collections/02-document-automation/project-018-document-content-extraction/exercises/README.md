# Project 18 — Guided exercises

## 1. Read the extractor (understand)

**Objective:** Follow the run for the sample data.

**Instructions:** Use the trace, the folder and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the log: Extracted 2…
2. Read Blue Harbor's Status.
3. Which Folder method lists every file?

<details><summary>Solution</summary>

2; Start Date; Folder.getFiles().

**Why:** Lakeside is unchanged and the PDF is skipped, so only two documents are opened.

</details>

## 2. A friendlier status (modify)

**Objective:** Change a configuration value.

**Instructions:** Show "Up to date" instead of Unchanged.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Lakeside · Up to date.

**Hints:**

1. Look in EXT_CONFIG.
2. unchanged holds the text.
3. Change it in one place.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  unchanged: "Unchanged",
```

with:

```javascript
  unchanged: "Up to date",
```

**Why:** Status texts are configuration.

</details>

## 3. Count headings (build)

**Objective:** Add a metadata column.

**Instructions:** Add a Headings column after Tables: the number of HEADING1–HEADING6 paragraphs (not the TITLE).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Northwind has 1 heading (Terms).

**Hints:**

1. Add "Headings" to EXT_CONFIG.fixedColumns after Tables.
2. Count elements whose heading starts with HEADING.
3. Add Headings to the record built in extractDocuments().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Words", "Tables"],
```

with:

```javascript
"Words", "Tables", "Headings"],
```

In `Code.gs` replace:

```javascript
      Title: summary.title, Words: summary.words, Tables: summary.tables,
```

with:

```javascript
      Title: summary.title, Words: summary.words, Tables: summary.tables,
      Headings: elements.filter(e => String(e.heading || "").indexOf("HEADING") === 0).length,
```

**Why:** Because rows are built by header name, a new column needs only a header and a value.

</details>

## 4. Test an empty number (test)

**Objective:** Protect the empty-value check with a unit test.

**Instructions:** Add a test: convertValue("", "number") returns null. Verify runs your tests on the real code and on a version without the empty check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without the check fails.

**Hints:**

1. Copy the dates test.
2. Pass an empty string.
3. Expect null, not 0.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("dates must be written yyyy-mm-dd"
```

with:

```javascript
    test_("an empty number is not zero", () => {
      assertEqual_(convertValue("", "number"), null);
    }),
    test_("dates must be written yyyy-mm-dd"
```

**Why:** "Contract value:" with nothing after it must be reported, not recorded as 0.

</details>

## 5. Totals per account owner (extend)

**Objective:** Summarize extracted values.

**Instructions:** Add writeOwnerTotals(): an Owner Totals sheet with Account Owner, Contracts and Total Value for rows whose Status starts with Extracted or is Unchanged, sorted by owner.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After extractDocuments: Ana Silva 1 12000, Ben Okafor 1 4800, Cara Nguyen 1 2400 (Old Client is removed, so it is not counted).

**Hints:**

1. Use findColumns() on the Extracted header.
2. Skip Removed and Skipped rows.
3. Only add numbers to the total.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Contracts and total value per account owner, for rows still in the folder, in an Owner Totals sheet. */
function writeOwnerTotals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, EXT_CONFIG.outputSheet);
  const cols = findColumns(values[0], ["Account Owner", "Contract Value", "Status"], EXT_CONFIG.outputSheet);
  const owners = new Map();
  values.slice(1).forEach(r => {
    const status = String(r[cols.Status]);
    if (status.indexOf("Extracted") !== 0 && status !== EXT_CONFIG.unchanged) return;
    const owner = String(r[cols["Account Owner"]]).trim();
    if (!owner) return;
    const o = owners.get(owner) || [0, 0];
    o[0]++;
    if (typeof r[cols["Contract Value"]] === "number") o[1] += r[cols["Contract Value"]];
    owners.set(owner, o);
  });
  const out = [["Account Owner", "Contracts", "Total Value"]].concat(Array.from(owners, ([k, o]) => [k].concat(o)).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Owner Totals");
  if (!sheet) sheet = ss.insertSheet("Owner Totals");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** Typed values make totals possible; text like "$12,000.00" could not be added.

</details>

## Debugging investigations

### Contract values are never found

Someone tidied the Fields sheet. Now every new contract says "Contract Value not found", even Northwind, which clearly has one.

**Expected:** Northwind · Contract Value 12000.

**Actual:** Ran without an error, but Status says "Extracted with issues: Contract Value not found".

**Symptoms:**

- Only Contract Value is affected
- The label looks right
- Other fields are found

**Hints:**

1. Look closely at Fields!B3.
2. What does the extractor compare the label with?
3. The colon is not part of the label.

<details><summary>Cause and fix</summary>

The label was typed with a colon, but the text before the colon is "Contract value" without one

Labels are compared without the colon. Clearing Northwind's Last Updated (C4) forces it to be read again, because an unchanged document is not re-read when Fields changes.

**Prevention:** Add a note to the Label header, or strip a trailing colon in readFields().

</details>

### Lakeside lost its values

Nobody touched the Lakeside contract, but after the run its row shows issues and empty values instead of the figures from last time.

**Expected:** Lakeside · Unchanged.

**Actual:** Ran without an error, but Lakeside is re-read and says "Extracted with issues: …".

**Symptoms:**

- Every Google Doc is re-read every run
- The log never shows unchanged
- Dates look identical in the sheet

**Hints:**

1. Compare C3 with the file's last updated date.
2. What does === compare for objects?
3. Compare the numbers inside the dates.

<details><summary>Cause and fix</summary>

Two Date objects are compared with ===, which is only true for the same object, so no document is ever unchanged

Compare dates with getTime(): equal moments give equal numbers.

**Prevention:** Run twice in a test and expect unchanged documents (test t6).

</details>

### Values in tables are ignored

Northwind's contract value is in a table. The run says it was not found.

**Expected:** Contract Value 12000.

**Actual:** Ran without an error, but Status says "Extracted with issues: Contract Value not found".

**Symptoms:**

- Values in paragraphs are found
- Values in two-column tables are not
- Blue Harbor (no table) is unaffected

**Hints:**

1. Where is Northwind's value?
2. How many cells does each table row have?
3. Read the table part of extractFields().

<details><summary>Cause and fix</summary>

Rows must have more than two cells, so every two-column row is skipped

A label and a value need at least two cells: >= 2.

**Prevention:** Keep a two-column table in the test data (Tests.gs).

</details>

## Experiments

1. **Extract one more field** — Append Payment | Payment | text to Fields. Predict: Add a Payment field (label Payment, text). Which rows get a value? Expected: A Payment column; Northwind says Monthly.
2. **Fix Blue Harbor's date** — Edit the Blue Harbor contract. Predict: Change the contract to "Start date: 2026-04-15". What is its Status? Expected: Start Date 2026-04-15, Status Extracted.
3. **Force a re-read** — Set Extracted!C2 to 2026-03-01. Predict: Change Lakeside's stored Last Updated to 2026-03-01. What happens to its row? Expected: Lakeside · Extracted with issues: Contract Value not found; Start Date not found; Account Owner not found.
4. **Keep the value as text** — Set Fields!C3 to text. Predict: Change Contract Value's type to text. What is Northwind's value? Expected: $12,000.00 as written.
5. **Rename a label** — Set Fields!B5 to Owner. Predict: Change the Account Owner label to "Owner". What does Northwind's Status say? Expected: Account Owner is empty with an issue.
