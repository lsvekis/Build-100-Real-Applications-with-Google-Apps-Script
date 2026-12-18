# Project 30 — Guided exercises

## 1. Read the system (understand)

**Objective:** Follow the features with the sample data.

**Instructions:** Use the trace, the sheets and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count rows in the plan after planning.
2. Which category does Meeting notes have?
3. Which Folder method makes a new folder?

<details><summary>Solution</summary>

6; no category matches it, so it has no target; Folder.createFolder().

**Why:** Uncategorized files stay where they are.

</details>

## 2. Rename the menu (modify)

**Objective:** Change a visible label.

**Instructions:** Call the menu Workspace Tools.

**Starting point:** the complete solution with the `sample` data

**Expected result:** onOpen adds Workspace Tools with the same four items.

**Hints:**

1. Look in onOpen().
2. createMenu() takes the caption.
3. Items stay the same.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
createMenu("Drive Manager")
```

with:

```javascript
createMenu("Workspace Tools")
```

**Why:** Menu items name functions, so captions can change freely.

</details>

## 3. Skip private folders (build)

**Objective:** Add a setting that every feature respects.

**Instructions:** Read a Skip Folders setting (comma-separated top-level folder names) and leave files in those folders out of the inventory.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Skip Folders = Private, Private invoice.pdf is not in the inventory.

**Hints:**

1. Return skip from readSettings_().
2. Filter in buildInventory() before categorizing.
3. Compare the first part of relPath, in lower case.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { searchText: String(map["Search Text"] || "").trim(), category: String(map.Category || "").trim() };
```

with:

```javascript
  return { searchText: String(map["Search Text"] || "").trim(), category: String(map.Category || "").trim(), skip: String(map["Skip Folders"] || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean) };
```

In `Code.gs` replace:

```javascript
  const items = listFiles_(root).map(f => {
```

with:

```javascript
  const skip = readSettings_(readTable_(ss, MANAGER_CONFIG.settingsSheet)).skip;
  const items = listFiles_(root).filter(f => skip.indexOf(f.relPath.split(" / ")[0].toLowerCase()) < 0).map(f => {
```

**Why:** Because plan uses buildInventory(), skipped files are never proposed or moved either.

</details>

## 4. Test capital letters in names (test)

**Objective:** Protect categorize() with a unit test.

**Instructions:** Add a test: INVOICE 0042.PDF (a PDF) is in Invoices. Verify runs your tests on the real code and on a version that compares names with capitals.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first categorize test.
2. Use file("INVOICE 0042.PDF", "application/pdf").
3. Expect Invoices.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("Image matches every image type"
```

with:

```javascript
    test_("names in capitals still match", () => {
      assertEqual_(categorize(file("INVOICE 0042.PDF", "application/pdf"), cats).name, "Invoices");
    }),
    test_("Image matches every image type"
```

**Why:** Scanners and phones often write names in capitals; the larger dataset has one.

</details>

## 5. Undo the moves (extend)

**Objective:** Use the log to reverse changes.

**Instructions:** Add undoMoves(): move every Manager Log file not yet marked back to its From folder and write Undone in column F (header Undo).

**Starting point:** the complete solution with the `sample` data

**Expected result:** After apply and undo, the invoices are back in Inbox.

**Hints:**

1. From is a path below the root, or (top).
2. ensurePath_() finds the folder again.
3. Mark rows so a second undo does nothing.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Moves files listed in Manager Log back to the folder they came from. Marks each row in column F. */
function undoMoves() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(MANAGER_CONFIG.logSheet);
  if (!sheet) return 0;
  const root = DriveApp.getFolderById(requireProperty_(MANAGER_CONFIG.rootProperty));
  const values = sheet.getDataRange().getValues();
  let undone = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i][5]) continue;
    const file = DriveApp.getFileById(String(values[i][1]));
    const from = String(values[i][3]);
    file.moveTo(from === "(top)" ? root : ensurePath_(root, from, []));
    values[i][5] = "Undone";
    undone++;
  }
  values[0][5] = "Undo";
  sheet.getRange(1, 1, values.length, 6).setValues(values.map(r => r.slice(0, 5).concat([r[5] || ""])));
  console.log("Undone " + undone);
  return undone;
}
```

**Why:** Folders created by the plan stay; they are empty and harmless, and a person can remove them.

</details>

## Debugging investigations

### The inventory will not start

Someone typed Spreadsheet as a category type and now every feature stops.

**Expected:** An inventory of 9 files.

**Actual:** Error: Categories row 6: unknown Type "Spreadsheet".

**Symptoms:**

- Nothing is written
- The error names a row
- Search still works on the old inventory

**Hints:**

1. Read the error.
2. Look at Categories!B6.
3. Type names are in MANAGER_TYPES.

<details><summary>Cause and fix</summary>

Spreadsheet is not a type name; Google Sheets is

One set of rules means one place to fix them.

**Prevention:** Use a dropdown with the type names in column B.

</details>

### Files already in place are proposed

After a change to planOrganization(), the plan asks to move Budget 2025 into Library / Finance, where it already is.

**Expected:** 6 proposed moves.

**Actual:** Ran without an error, but the log says Proposed 7 moves and Budget 2025 is proposed from Library / Finance to Library / Finance.

**Symptoms:**

- From and To are the same on one row
- The Dashboard still says 1 in place
- Other rows are fine

**Hints:**

1. Compare From and To on the extra row.
2. Which files should the plan include?
3. Read the filter in planOrganization().

<details><summary>Cause and fix</summary>

The plan no longer leaves out files whose folder is already the target

A plan should list only the decisions that are needed.

**Prevention:** Keep a file that is already in place in the test data, like Budget 2025.

</details>

### Two Finance folders

After applying a plan, Library has several folders called Finance, and Budget 2026 is not next to Budget 2025.

**Expected:** One Finance folder with Budget 2025, Budget 2026 and an Invoices folder.

**Actual:** Ran without an error, but Library now has three folders called Finance and the log says created 6 folder(s).

**Symptoms:**

- Folder names repeat
- Every move created folders
- Nothing was deleted

**Hints:**

1. Read the created list in the log.
2. Look at ensurePath_().
3. When should createFolder() run?

<details><summary>Cause and fix</summary>

ensurePath_() no longer uses the folder it finds and always creates a new one

Find first, create only if missing: the rule from Project 23.

**Prevention:** Keep an existing target folder in the test data, like Library / Finance.

</details>

## Experiments

1. **Approve the report** — Set Organization Plan!E6 to Yes. Predict: Approve Q1 report and apply. Which folder does the run create for it? Expected: 4 moved; two folders created.
2. **A new category** — Add a row to Categories. Predict: Add a Notes category (Google Docs, notes, Library / Notes) and build the inventory. What is Meeting notes' category? Expected: 7 files to move now.
3. **Search one category** — Set Manager Settings!B3 to Invoices. Predict: Set Category to Invoices and search northwind. How many results? Expected: Only the March invoice.
4. **A shorter target** — Set Categories!D3 to Library / Legal. Predict: Change the Contracts target to Library / Legal and plan. Where would the contract go? Expected: The plan shows Library / Legal.
5. **Someone files the budget** — Move virtual-file-b26 in Drive. Predict: Someone moves Budget 2026 into Library / Finance by hand. How many files are out of place? Expected: Budget 2026 is In Place.
