# Project 26 — Guided exercises

## 1. Read the list (understand)

**Objective:** Follow the grouping with the sample data.

**Instructions:** Use the trace, the list and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the Group numbers.
2. Compare Proposal.pdf and Proposal.docx.
3. Which File method changes the folder?

<details><summary>Solution</summary>

4; it is a PDF and the others are Word files, and type is part of the key; File.moveTo().

**Why:** Same name is not enough; the type must match too.

</details>

## 2. Rename the review folder (modify)

**Objective:** Change a configuration value.

**Instructions:** Call the review folder Possible Duplicates.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Moved files are in Team Share / Possible Duplicates.

**Hints:**

1. Look in DUP_CONFIG.
2. reviewFolderName holds the name.
3. The log uses it too.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  reviewFolderName: "Duplicates Review",
```

with:

```javascript
  reviewFolderName: "Possible Duplicates",
```

**Why:** The same name is used to create, skip and log the folder.

</details>

## 3. Windows copies (build)

**Objective:** Extend the name rules.

**Instructions:** Also remove a trailing " - Copy" (Windows) so Proposal - Copy.docx joins the proposal group.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Group 4 has three files.

**Hints:**

1. Add another replace() in normalizeName().
2. Use /\s+-\s+copy$/.
3. Names are already lower case there.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    .replace(/\s*\(\d+\)\s*$/, "")
```

with:

```javascript
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/\s+-\s+copy$/, "")
```

**Why:** Each tool marks copies its own way; the rules collect them in one place.

</details>

## 4. Test repeated Copy of (test)

**Objective:** Protect normalizeName() with a unit test.

**Instructions:** Add a test: normalizeName("Copy of Copy of Plan.txt", false) is plan. Verify runs your tests on the real code and on a version that removes only one Copy of.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Use two Copy of.
3. Expect "plan".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("Google file names keep their dots"
```

with:

```javascript
    test_("repeated Copy of is removed", () => {
      assertEqual_(normalizeName("Copy of Copy of Plan.txt", false), "plan");
    }),
    test_("Google file names keep their dots"
```

**Why:** Copying a copy is common; the larger dataset has one.

</details>

## 5. Space used by copies (extend)

**Objective:** Summarize the groups.

**Instructions:** After writing the list, write a Duplicate Summary sheet: Group, Keep (the oldest name), Copies, Extra Size (KB) of the other files.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Group 1 keeps Budget 2026.xlsx with 2 copies and 40 KB extra.

**Hints:**

1. groups is already sorted oldest first.
2. group.slice(1) are the copies.
3. Use reduce() for the size.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  console.log("Found " + groups.length
```

with:

```javascript

  const summary = ss.getSheetByName("Duplicate Summary") || ss.insertSheet("Duplicate Summary");
  summary.clearContents();
  const sumRows = [["Group", "Keep", "Copies", "Extra Size (KB)"]].concat(groups.map((group, g) => [g + 1, group[0].name, group.length - 1, Math.round(group.slice(1).reduce((t, f) => t + f.size, 0) / 1024 * 10) / 10]));
  summary.getRange(1, 1, sumRows.length, 4).setValues(sumRows);
  console.log("Found " + groups.length
```

**Why:** Space is a good argument for a clean-up; Google files show 0 because they do not use storage quota the same way.

</details>

## Debugging investigations

### The search will not start

In a copy of the spreadsheet, finding candidates stops immediately.

**Expected:** A list of 4 groups.

**Actual:** Error: Script Property DUPLICATE_FOLDER_ID is missing. Run setupDuplicates() first.

**Symptoms:**

- Nothing is written
- The error names a Script Property
- Drive is unchanged

**Hints:**

1. Read the error.
2. Script Properties are not copied with the spreadsheet's sheets.
3. Which folder should be searched?

<details><summary>Cause and fix</summary>

DUPLICATE_FOLDER_ID is not set in this script's properties

The folder is configuration, kept outside the code.

**Prevention:** Run setupDuplicates() in every new copy, or document the property.

</details>

### Reports has no budget any more

A reviewer marked all three budget files. After moving, the budget is gone from Reports and Old; every copy is in Duplicates Review.

**Expected:** Group 1 is skipped with Skipped: would move every copy.

**Actual:** Ran without an error, but all three budget files were moved to Duplicates Review.

**Symptoms:**

- Duplicate Log has three budget rows
- Other groups behave normally
- Nothing was deleted

**Hints:**

1. Which check looks at the whole group?
2. Read groupsMovingEveryCopy().
3. Is its result used?

<details><summary>Cause and fix</summary>

The every-copy guard is no longer checked before moving

People make mistakes in long lists; the code must keep one copy in place.

**Prevention:** Keep an experiment that marks a whole group.

</details>

### The logo copies are not found

After a change to normalizeName(), only 2 groups are found; Logo.png and logo.PNG, and Copy of Budget 2026.xlsx, are no longer grouped.

**Expected:** 4 groups.

**Actual:** Ran without an error, but the log says Found 2 groups with 4 files.

**Symptoms:**

- Groups whose names differ only in capitals are missing
- Copy of is not removed from Copy of Budget
- Drive is unchanged

**Hints:**

1. Compare Logo and logo.
2. The Copy of pattern is lower case.
3. Which step runs before the replacements?

<details><summary>Cause and fix</summary>

Names are no longer lower-cased, so capitals differ and the lower-case Copy of pattern does not match

Normalization steps depend on each other; lower case comes first.

**Prevention:** The unit test with Copy of Budget 2026 (1).XLSX catches it.

</details>

## Experiments

1. **Approve the other proposal** — Set Duplicate Candidates!I10 to Yes. Predict: Mark Proposal (1).docx and move. Where is it afterwards? Expected: 3 moved.
2. **Mark every copy** — Set Duplicate Candidates!I2 to Yes. Predict: Also mark Budget 2026.xlsx, the suggested keep. What happens to group 1? Expected: Skipped: would move every copy, three times.
3. **A renamed copy** — Rename virtual-file-p2 in Drive. Predict: Someone renames Proposal (1).docx to Proposal draft.docx. How many groups are found? Expected: The proposal group is gone.
4. **A new copy appears** — Add a file to Team Share / Old. Predict: Add Copy of Invoice 2026-03-02.pdf with the same size. How many strong matches? Expected: 5 groups, 3 strong.
5. **Approve a Google Doc copy** — Set Duplicate Candidates!I8 to Move. Predict: You compared the two meeting notes and they are the same. Mark Copy of Meeting notes and move. Where is it? Expected: The Google Doc moves after a person checked it.
