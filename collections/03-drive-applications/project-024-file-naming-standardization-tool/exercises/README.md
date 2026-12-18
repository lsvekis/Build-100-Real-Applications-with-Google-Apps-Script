# Project 24 — Guided exercises

## 1. Read the preview (understand)

**Objective:** Follow the rename logic with the sample data.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count approved rows whose name is unchanged.
2. Compare the logo's name in the preview and in Drive.
3. Which File method renames?

<details><summary>Solution</summary>

2; it was renamed to Company logo.png after the preview; File.setName().

**Why:** The approval was for logo.PNG, not for Company logo.png.

</details>

## 2. Shorter names (modify)

**Objective:** Change a configuration value.

**Instructions:** Set the maximum length to 20 characters (before the extension).

**Starting point:** the complete solution with the `sample` data

**Expected result:** The invoice is proposed as 2026-03-02 Invoice N.pdf.

**Hints:**

1. Look in NAME_CONFIG.
2. maxLength holds the number.
3. The extension is added after cutting.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxLength: 80,
```

with:

```javascript
  maxLength: 20,
```

**Why:** Long names are cut; a real convention would cut on word boundaries.

</details>

## 3. A prefix setting (build)

**Objective:** Add a setting to the convention.

**Instructions:** Read an optional Prefix setting and put it after the date: 2026-03-02 NW Invoice Northwind.pdf.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Prefix NW the invoice is 2026-03-02 NW Invoice Northwind.pdf.

**Hints:**

1. Return prefix from readSettings().
2. Insert it before the title in standardName().
3. Skip it when it is empty.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { caseStyle, separator, removeWords };
```

with:

```javascript
  const prefix = String(map.Prefix || "").trim();
  return { caseStyle, separator, removeWords, prefix };
```

In `Code.gs` replace:

```javascript
  let result = date + (title ? " " + title : "");
```

with:

```javascript
  let result = date + (settings.prefix ? " " + settings.prefix : "") + (title ? " " + title : "");
```

**Why:** A new setting flows through one object. Update the readSettings() test in Tests.gs, which compares the whole object.

</details>

## 4. Test other copy markers (test)

**Objective:** Protect cleanWords() with a unit test.

**Instructions:** Add a test: cleanWords("report (2)", []) is ["report"]. Verify runs your tests on the real code and on a version that only removes (1).

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the copy-marker test.
2. Use (2) instead of (1).
3. No remove words are needed.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("settings are read and remove words trimmed"
```

with:

```javascript
    test_("any numbered copy marker is removed", () => {
      assertEqual_(cleanWords("report (2)", []), ["report"]);
    }),
    test_("settings are read and remove words trimmed"
```

**Why:** Drive numbers duplicates (1), (2), (3)…; test more than the first.

</details>

## 5. Undo renames (extend)

**Objective:** Use the log to reverse changes.

**Instructions:** Add undoRenames(): for each Rename Log row not yet marked, if the file still has the new name, give it back the old name and write Undone in column E (header Undo).

**Starting point:** the complete solution with the `sample` data

**Expected result:** After apply and undo, the meeting notes are called Copy of meeting_notes_20260310 again.

**Hints:**

1. Read the log with getDataRange().getValues().
2. Compare file.getName() with the New Name.
3. Write column E so a second undo does nothing.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Gives files in Rename Log their old names back, if they still have the new one. Marks each row in column E. */
function undoRenames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(NAME_CONFIG.logSheet);
  if (!sheet) return 0;
  const values = sheet.getDataRange().getValues();
  let undone = 0;
  for (let i = values.length - 1; i >= 1; i--) {
    const [time, id, oldName, newName, mark] = values[i];
    if (mark) continue;
    const file = DriveApp.getFileById(String(id));
    if (file.getName() === newName) {
      file.setName(oldName);
      values[i][4] = "Undone";
      undone++;
    } else {
      values[i][4] = "Not undone: name changed";
    }
  }
  values[0][4] = "Undo";
  sheet.getRange(1, 1, values.length, 5).setValues(values.map(r => [r[0], r[1], r[2], r[3], r[4] || ""]));
  console.log("Undone " + undone);
  return undone;
}
```

**Why:** Because every rename was logged, a bad convention can be reversed in one run.

</details>

## Debugging investigations

### The preview will not start

A colleague changed the Case setting and now the preview stops immediately.

**Expected:** A preview with 4 proposals.

**Actual:** Error: Naming Settings: Case must be Title, Lower or Upper.

**Symptoms:**

- Nothing is written
- The error names a setting
- Drive is unchanged

**Hints:**

1. Read the error.
2. Look at Naming Settings!B2.
3. Only three values are allowed.

<details><summary>Cause and fix</summary>

Case is spelled Titel, which is not an allowed value

Settings are validated before any name is computed.

**Prevention:** Use a dropdown with Title, Lower and Upper for the Case value.

</details>

### A rename that copies a name

Someone already renamed one copy of the budget by hand to 2026-02-20 Budget V2.xlsx. The preview proposes exactly that name for the other copy, and nobody noticed the duplicate until after applying.

**Expected:** budget   v2 (1).xlsx is a conflict with 2026-02-20 Budget V2.xlsx.

**Actual:** Ran without an error, but budget   v2 (1).xlsx is Proposed with a name another file already has.

**Symptoms:**

- Two files would share one name
- The standard file is listed as Already standard
- Other conflicts are still found

**Hints:**

1. Which names are in taken before the loop?
2. Standard files keep their names.
3. Look for the line that reserves them.

<details><summary>Cause and fix</summary>

Names that are already standard are no longer reserved before checking proposals

Conflict checks must include names that will not change.

**Prevention:** Keep a file with an already-standard duplicate name in the test data.

</details>

### The date appears twice

After the date pattern was "simplified", the meeting notes are proposed as 2026-03-10 Meeting Notes 20260310.

**Expected:** 2026-03-10 Meeting Notes.

**Actual:** Ran without an error, but the notes are proposed as 2026-03-10 Meeting Notes 20260310.

**Symptoms:**

- Names with dashes are fine
- The date at the front comes from the created date
- The old date stays in the words

**Hints:**

1. Which names contain dates without dashes?
2. Read the pattern in findDate().
3. What does ? after [-_] mean?

<details><summary>Cause and fix</summary>

The pattern now requires dashes, so 20260310 is not found and stays in the name

The sample created date happens to be the same day, which hid the problem in the date part.

**Prevention:** The unit test with notes_20260310 catches it (Tests.gs).

</details>

## Experiments

1. **Approve the budget** — Set Rename Preview!C3 to Yes. Predict: Approve the budget row and apply. What is the file called afterwards? Expected: 3 renamed.
2. **Lower case names** — Set Naming Settings!B2 to Lower. Predict: Set Case to Lower and preview. What is proposed for the budget? Expected: Every proposal is lower case.
3. **Underscores between words** — Set Naming Settings!B3 to _. Predict: Set Separator to _ and preview. What happens to 2026-01-15 Launch Plan.pdf? Expected: Launch Plan and Meeting Notes are joined with _.
4. **Remove version numbers** — Set Naming Settings!B4 to copy of; final; draft; v2. Predict: Add v2 to Remove Words and preview. What is proposed for the budget? Expected: 2026-02-20 Budget.xlsx.
5. **Resolve the conflict** — Rename the file virtual-file-inv2 in Drive. Predict: Someone renames the second invoice to Invoice Northwind 2026-03-03.pdf. What does the preview say now? Expected: No conflicts.
