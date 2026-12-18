# Project 25 — Guided exercises

## 1. Read the inventory (understand)

**Objective:** Follow the search with the sample data.

**Instructions:** Use the trace, the inventory and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the rows in Drive Inventory.
2. Look at the file the trace leaves out.
3. Which DriveApp method takes a query?

<details><summary>Solution</summary>

8; it is in the trash and the query has trashed = false; DriveApp.searchFiles().

**Why:** The query decides what Drive returns.

</details>

## 2. Show the time too (modify)

**Objective:** Change a configuration value.

**Instructions:** Show the Modified column as yyyy-mm-dd hh:mm.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The meeting notes show 2026-03-12 10:20.

**Hints:**

1. Look in INVENTORY_CONFIG.
2. dateFormat holds the number format of the Modified column.
3. hh:mm adds hours and minutes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "yyyy-mm-dd"
```

with:

```javascript
  dateFormat: "yyyy-mm-dd hh:mm"
```

**Why:** The cells hold real dates; the number format only changes how they are shown, so sorting and filtering still work.

</details>

## 3. An Owner filter (build)

**Objective:** Add a filter that becomes a query term.

**Instructions:** Read an optional Owner setting and add 'email' in owners to the query.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Owner design@example.com only Logo.png is listed.

**Hints:**

1. Return owner from readSearch().
2. Push "'" + quote_(owner) + "' in owners" in buildQuery().
3. Skip it when it is empty.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    staleDays: days
  };
```

with:

```javascript
    staleDays: days,
    owner: String(map.Owner || "").trim()
  };
```

In `Code.gs` replace:

```javascript
  return parts.join(" and ");
```

with:

```javascript
  if (search.owner) parts.push("'" + quote_(search.owner) + "' in owners");
  return parts.join(" and ");
```

**Why:** Every filter is one more term; the query language does the work.

</details>

## 4. Test backslashes (test)

**Objective:** Protect quote_() with a unit test.

**Instructions:** Add a test: quote_("a\\b") returns a\\\\b (the backslash doubled). Verify runs your tests on the real code and on a version that only escapes quotes.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the quotes test.
2. In Apps Script source a single backslash is written \\.
3. Expect two backslashes in the result.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an unknown type stops with a message"
```

with:

```javascript
    test_("backslashes in a value are doubled", () => {
      assertEqual_(quote_("a\\b"), "a\\\\b");
    }),
    test_("an unknown type stops with a message"
```

**Why:** Escape the escape character first, or the quote escapes get doubled too.

</details>

## 5. Largest files (extend)

**Objective:** Add a second view of the same rows.

**Instructions:** After the summary, write a Largest Files sheet with the three biggest files: Name, Folder, Size (KB).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Northwind contract 2025.pdf is first with 305.2 KB.

**Hints:**

1. Copy rows before sorting so the inventory order stays.
2. Sort by r[5] descending.
3. slice(0, 3).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const stale = rows.filter(r => r[7] === "Stale").length;
```

with:

```javascript

  const largest = rows.slice().sort((a, b) => b[5] - a[5]).slice(0, 3).map(r => [r[0], r[2], r[5]]);
  const top = ss.getSheetByName("Largest Files") || ss.insertSheet("Largest Files");
  top.clearContents();
  const topRows = [["Name", "Folder", "Size (KB)"]].concat(largest);
  top.getRange(1, 1, topRows.length, 3).setValues(topRows);
  const stale = rows.filter(r => r[7] === "Stale").length;
```

**Why:** One collection of rows can feed several reports.

</details>

## Debugging investigations

### The inventory will not start

A colleague typed a file type into Inventory Search and now the run stops at once.

**Expected:** An inventory of the budget spreadsheet.

**Actual:** Error: Inventory Search: unknown Type "Spreadsheet". Use one of: Google Docs, …

**Symptoms:**

- Nothing is written
- The error lists the allowed types
- Drive is unchanged

**Hints:**

1. Read the error.
2. Look at Inventory Search!B3.
3. The list of names is in INVENTORY_TYPES.

<details><summary>Cause and fix</summary>

Spreadsheet is not one of the type names; Google Sheets is

Filters are checked before Drive is searched.

**Prevention:** Use a dropdown (data validation) with the type names.

</details>

### An apostrophe breaks the search

Searching for Lakeside's stops with an error about the query, even though the file exists.

**Expected:** Lakeside's proposal.docx is listed.

**Actual:** Invalid argument: q (unclosed quote)

**Symptoms:**

- Other names work
- The logged query has three quotes in the title term
- Drive is unchanged

**Hints:**

1. Read the logged query.
2. Where does the quoted value end?
3. Look at quote_().

<details><summary>Cause and fix</summary>

quote_() no longer escapes the apostrophe, so it ends the quoted value early

Text put inside a query must be escaped, like text put inside HTML or SQL.

**Prevention:** The unit test for quotes in Tests.gs catches it.

</details>

### A deleted invoice is back

After a "cleanup" of buildQuery(), searching for invoice lists an invoice from 2024 that was deleted months ago.

**Expected:** 2 invoices.

**Actual:** Ran without an error, but 3 invoices are listed, including Invoice Northwind 2024-12-01.pdf from the trash.

**Symptoms:**

- The extra file is in the trash in Drive
- Other filters work
- With no filters at all the query is empty and fails

**Hints:**

1. Read the logged query.
2. Which term is missing?
3. Search returns trashed files unless told not to.

<details><summary>Cause and fix</summary>

trashed = false was removed from the query, and Drive search includes trashed files

Trashed files still exist until the trash is emptied, so search finds them.

**Prevention:** Keep a trashed file in the test data and check it is never listed.

</details>

## Experiments

1. **Find the invoices** — Set Inventory Search!B2 to invoice. Predict: Set Name Contains to invoice. How many files are listed? Expected: 2 invoices; the one in the trash is not listed.
2. **Only PDFs** — Set Inventory Search!B3 to PDF. Predict: Set Type to PDF. How many files are listed? Expected: Two invoices and the contract.
3. **A stricter stale limit** — Set Inventory Search!B6 to 10. Predict: Set Stale After Days to 10. What is the status of Invoice Northwind 2026-03-02.pdf? Expected: 6 stale files.
4. **One folder tree** — Set Inventory Search!B5 to virtual-folder-clients. Predict: Set Folder ID to virtual-folder-clients. How many files are listed? Expected: Files from Northwind and Lakeside; Finance and the logo are not listed.
5. **Recent changes** — Set Inventory Search!B4 to 2026-03-01. Predict: Set Modified After to 2026-03-01. How many files are listed? Expected: The notes, the budget and the March invoice.
