# Project 02 — Guided exercises

## 1. Read the cleaner (understand)

**Objective:** Identify the important values and functions for the sample data.

**Instructions:** Use the Code tab and Step Through Example, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Raw Data rows including the header.
2. Look for the function with no SpreadsheetApp calls.
3. Linus Torvalds has an empty cell in a required column.

<details><summary>Solution</summary>

getValues() returns 6 rows. cleanRows() is the pure function. Linus Torvalds is missing Email.

**Why:** Knowing which function is pure tells you where to add tests.

</details>

## 2. Rename the output sheet (modify)

**Objective:** Change a requirement through configuration.

**Instructions:** Make the cleaner write to a sheet called Cleaned Contacts instead of Clean Data. Change only CLEAN_CONFIG. Run, then click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Cleaned Contacts sheet with the 5-row clean table; no Clean Data sheet.

**Hints:**

1. The sheet names are in CLEAN_CONFIG.
2. outputSheet is the one to change.
3. outputSheet: "Cleaned Contacts"

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
outputSheet: "Clean Data",
```

with:

```javascript
outputSheet: "Cleaned Contacts",
```

**Why:** Because the name is only in the config, one edit changes every place that uses it.

</details>

## 3. Add a Source Row column (build)

**Objective:** Implement traceability: show which Raw Data row each clean row came from.

**Instructions:** Add a Source Row column after Missing that holds the original sheet row number (header is row 1, so the first record is row 2). Loop with for (const [index, record] of records.entries()) and append index + 2.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Clean Data F1 is Source Row; Linus Torvalds (F4) is 5 and Margaret Hamilton (F5) is 6.

**Hints:**

1. records.entries() gives [index, record] pairs.
2. The blank row is skipped but still uses up a row number, which is why Linus is 5.
3. Add "Source Row" to the header row too: headers.concat("Missing", "Source Row").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  for (const record of records) {
```

with:

```javascript
  for (const [index, record] of records.entries()) {
```

In `Code.gs` replace:

```javascript
    rows.push(clean.concat(missing.join(", ")));
```

with:

```javascript
    rows.push(clean.concat(missing.join(", "), index + 2));
```

In `Code.gs` replace:

```javascript
[headers.concat("Missing")]
```

with:

```javascript
[headers.concat("Missing", "Source Row")]
```

**Why:** Traceability lets a reviewer jump from a clean row back to the original. Appending the column at the end keeps every existing index (and test) valid.

</details>

## 4. Test hyphenated and apostrophe names (test)

**Objective:** Write a test that would catch a weaker title-case function.

**Instructions:** Add a test to runAllTests: cleanRows(["Name"], [["mary-jane o'neil"]], CLEAN_CONFIG).rows[0][0] must be "Mary-Jane O'Neil". Verify runs your tests on the real code and on a broken toTitleCase that only capitalizes the first letter of each space-separated word.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 6 passed, 0 failed on the real code; at least one failure on the broken version.

**Hints:**

1. Copy an existing test_(...) block.
2. assertEqual_(r.rows[0][0], "Mary-Jane O'Neil");
3. The broken version gives "Mary-jane O'neil".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("leaves numbers unchanged"
```

with:

```javascript
    test_("title-cases hyphenated and apostrophe names", () => {
      const r = cleanRows(["Name"], [["mary-jane o'neil"]], CLEAN_CONFIG);
      assertEqual_(r.rows[0][0], "Mary-Jane O'Neil");
    }),
    test_("leaves numbers unchanged"
```

**Why:** \b matches at every word boundary, including after - and ', so each part is capitalized. A test with realistic names protects that behavior.

</details>

## 5. Count contacts by city (extend)

**Objective:** Reuse the pure cleaner in a new feature.

**Instructions:** Add countByCity() to Code.gs: clean the Raw Data rows with cleanRows(), count contacts per cleaned City (use "(no city)" for blanks) in first-seen order and write City | Contacts to a sheet named City Counts.

**Starting point:** the complete solution with the `larger` data

**Expected result:** With the larger dataset: London 3, New York 3, Helsinki 1, Boston 2, (no city) 1.

**Hints:**

1. Copy the first lines of cleanData() to read headers and records.
2. headers.indexOf("City") gives the column index.
3. A Map keeps first-seen order: writeSheet_(ss, "City Counts", [["City", "Contacts"], ...counts]).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function toTitleCase(text) {
```

with:

```javascript
function countByCity() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getSheetByName(CLEAN_CONFIG.sourceSheet);
  if (!source) {
    throw new Error("Raw Data sheet not found.");
  }
  const rows = source.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const cityIndex = headers.indexOf("City");
  const counts = new Map();
  for (const row of cleanRows(headers, rows.slice(1), CLEAN_CONFIG).rows) {
    const city = row[cityIndex] || "(no city)";
    counts.set(city, (counts.get(city) || 0) + 1);
  }
  writeSheet_(ss, "City Counts", [["City", "Contacts"], ...counts]);
}

function toTitleCase(text) {
```

**Why:** Without cleaning, "LONDON ", "london" and "London" would be three cities. Cleaning first is what makes grouping correct.

</details>

## Debugging investigations

### Emails that will not lower-case

Someone renamed the Email header to E-mail. The cleaner runs, but emails keep their capitals and nobody is flagged as missing an email.

**Expected:** ada@example.com in lower case and Linus Torvalds flagged as missing Email.

**Actual:** Ran without an error, but Clean Data B2 is ADA@Example.com and Linus Torvalds' Missing cell is empty.

**Symptoms:**

- No error.
- Trimming still works.
- Lower-casing and missing-value flags stopped working for one column only.

**Hints:**

1. Rules are matched by header text.
2. Compare Raw Data!B1 with CLEAN_CONFIG.lowerCase.
3. Rename the header back to Email (or add "E-mail" to the config).

<details><summary>Cause and fix</summary>

The header no longer matches "Email" in CLEAN_CONFIG, so no rule matches that column

Header-based rules are flexible about column order but strict about names. "E-mail" is not "Email", so the column was treated as an ordinary text column.

**Prevention:** Log or report headers that match no rule, protect the header row, or list accepted aliases in the config.

</details>

### Double spaces that survive

After a "small tidy-up" of the regular expression, Grace Hopper still has two spaces in her name and the report shows one fewer trimmed cell.

**Expected:** Grace Hopper (one space) and Cells trimmed 4.

**Actual:** Ran without an error, but Clean Data A3 is "Grace  Hopper" and Cells trimmed is 3.

**Symptoms:**

- No error.
- Leading and trailing spaces are still removed.
- Only internal double spaces remain.

**Hints:**

1. Compare the regular expression with the walkthrough card.
2. \s matches one whitespace character; \s+ matches a run of them.
3. Replacing each space with a space changes nothing.

<details><summary>Cause and fix</summary>

/\s/g replaces each single space with a space, so a run of two stays two; it needs \s+

+ means one or more. Without it, each whitespace character is replaced individually with a single space, which leaves runs of spaces unchanged.

**Prevention:** Keep a unit test with a double space (Tests.gs has one) and run the tests after every regex edit.

</details>

### The write that fails at the end

A tidy-up removed what looked like a redundant concat on the header row. Now every run fails after all the cleaning is done.

**Expected:** Clean Data with 5 columns including Missing.

**Actual:** Exception: The number of columns in the data does not match the number of columns in the range. The data has 5 but the range has 4.

**Symptoms:**

- The error appears at setValues() in writeSheet_.
- cleanRows() worked: the stats are correct.
- The header row has 4 values, data rows have 5.

**Hints:**

1. writeSheet_ sizes the range from values[0].length.
2. Count the values in the header row and in a data row.
3. Every data row has a Missing value appended.

<details><summary>Cause and fix</summary>

The header row has 4 columns but each data row has 5 (with Missing), so the array is not rectangular

The range width comes from the first row. With 4 headers the range is 4 columns wide, and the first 5-value data row is rejected.

**Prevention:** Build the header and the rows from the same column list, and test that every row has the same length (see Project 01's rectangular test).

</details>

## Experiments

1. **Add a messy record** — Append a messy row to Raw Data. Predict: Append "  alan turing ", " ALAN@EXAMPLE.COM", "manchester", "555-0104". What is the cleaned name? Expected: Clean Data row 6: Alan Turing, alan@example.com, Manchester.
2. **Fix the missing email** — Set Raw Data!B5 to linus@example.com. Predict: Type linus@example.com into Linus Torvalds' Email cell. What does "Rows with missing values" become? Expected: Rows with missing values 0; Linus' Missing cell is empty.
3. **Make Phone a required field** — Edit Code.gs: required: ["Name", "Email", "Phone"]. Predict: Add "Phone" to CLEAN_CONFIG.required. How many rows have missing values now? Expected: 2 rows with missing values; Margaret Hamilton's Missing cell says Phone.
4. **Stop title-casing cities** — Edit Code.gs: titleCase: ["Name"]. Predict: Remove "City" from titleCase. How many cells are re-cased now (it was 6)? Expected: Cells re-cased 3; London stays london.
5. **Change the logic: digits-only phone numbers** — Edit Code.gs: after the text line, add if (headers[i] === "Phone") return text.replace(/\D/g, ""); Predict: Add a rule that keeps only digits in Phone. What does 555-0101 become? Expected: Clean Data D2 is 5550101.
