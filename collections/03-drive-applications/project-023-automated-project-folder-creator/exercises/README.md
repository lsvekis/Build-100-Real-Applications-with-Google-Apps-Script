# Project 23 — Guided exercises

## 1. Read the run (understand)

**Objective:** Follow the run with the sample data.

**Instructions:** Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. P-103 already has 01 Admin.
2. Look at P-099's Status and Folder URL.
3. Which Folder method creates a subfolder?

<details><summary>Solution</summary>

4 (02 Design, Drafts, Final, 03 Delivery); its Status is Created and it already has a Folder URL; Folder.createFolder().

**Why:** Ready plus an empty Folder URL is what marks a row as work to do.

</details>

## 2. Approved instead of Ready (modify)

**Objective:** Change a configuration value.

**Instructions:** Process rows whose Status is Approved instead of Ready.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A row set to Approved is created.

**Hints:**

1. Look in FOLDER_CONFIG.
2. readyStatus holds the text.
3. One line changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  readyStatus: "Ready",
```

with:

```javascript
  readyStatus: "Approved",
```

**Why:** The trigger word is configuration.

</details>

## 3. Describe the folder (build)

**Objective:** Store project details on the folder itself.

**Instructions:** Give every created or linked project folder the description "Client: Northwind · Template: Standard" (with that row's values).

**Starting point:** the complete solution with the `sample` data

**Expected result:** P-101's folder description is Client: Northwind · Template: Standard.

**Hints:**

1. Folder.setDescription(text).
2. Call it after the folder is created or found.
3. Use row[cols.Client] and row[cols.Template].

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    let added = 0;
```

with:

```javascript
    folder.setDescription("Client: " + row[cols.Client] + " · Template: " + row[cols.Template]);
    let added = 0;
```

**Why:** Descriptions show in Drive's details panel and are searchable.

</details>

## 4. Test a three-level path (test)

**Objective:** Protect buildTree() with a unit test.

**Instructions:** Add a test: buildTree(["A/B/C"]) is ["A", "A/B", "A/B/C"]. Verify runs your tests on the real code and on a version that adds only the first level and the full path.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the "a path listed twice" test.
2. Use one path with three levels.
3. The middle level is the one the broken version forgets.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a path listed twice appears once"
```

with:

```javascript
    test_("every level of a deep path is included", () => {
      assertEqual_(buildTree(["A/B/C"]), ["A", "A/B", "A/B/C"]);
    }),
    test_("a path listed twice appears once"
```

**Why:** The sample templates only have two levels, so only a deeper test catches this.

</details>

## 5. A folder summary (extend)

**Objective:** Report what each project folder contains.

**Instructions:** Add summarizeProjectFolders(): for each row with a Folder URL, count all subfolders and files below the folder and write Project Code, Subfolders and Files to a Project Folder Summary sheet.

**Starting point:** the complete solution with the `sample` data

**Expected result:** P-099 0 0 · P-101 5 1 · P-102 5 1 · P-103 5 1.

**Hints:**

1. The folder ID is the last part of the URL.
2. Write a recursive helper like listFolder_() in Project 21.
3. Count files and folders in one object.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Subfolders and files inside each project folder listed in the Projects sheet. */
function summarizeProjectFolders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, FOLDER_CONFIG.projectsSheet);
  const cols = findColumns(values[0], FOLDER_CONFIG.projectColumns, FOLDER_CONFIG.projectsSheet);
  const rows = [];
  values.slice(1).forEach(r => {
    const url = String(r[cols["Folder URL"]]);
    if (!url) return;
    const counts = { folders: 0, files: 0 };
    countTree_(DriveApp.getFolderById(url.split("/").pop()), counts);
    rows.push([r[cols["Project Code"]], counts.folders, counts.files]);
  });
  const sheet = ss.getSheetByName("Project Folder Summary") || ss.insertSheet("Project Folder Summary");
  sheet.clearContents();
  const out = [["Project Code", "Subfolders", "Files"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}

function countTree_(folder, counts) {
  const files = folder.getFiles();
  while (files.hasNext()) { files.next(); counts.files++; }
  const subs = folder.getFolders();
  while (subs.hasNext()) { counts.folders++; countTree_(subs.next(), counts); }
}
```

**Why:** A summary shows at a glance which projects already hold files.

</details>

## Debugging investigations

### Standard is unknown

A new project was typed with the template written in lower case. The row now says the template is unknown, although Standard is clearly in Folder Templates.

**Expected:** P-101 is Created.

**Actual:** Ran without an error, but P-101's Status is "Invalid: unknown template standard".

**Symptoms:**

- Only one row is affected
- The template exists
- The reason names the template

**Hints:**

1. Compare Projects!D3 with Folder Templates.
2. Map keys are compared exactly.
3. Capital letters matter.

<details><summary>Cause and fix</summary>

The template is typed in lower case and names are matched exactly

The validation did its job: nothing was created from an unclear row. The fix is in the data. Notice that the fixed row is now Invalid, so set it back to Ready before running.

**Prevention:** Use a dropdown (data validation) with the template names in the Template column.

</details>

### Two folders for the same project

After a change to the code, P-103 Office Move now appears twice in the Projects folder, and the old one still holds the files.

**Expected:** P-103's existing folder is reused.

**Actual:** Ran without an error, but Projects contains two folders named P-103 Office Move.

**Symptoms:**

- The Status says Linked existing folder
- The URL points to the new, empty folder
- Drive allows duplicate names

**Hints:**

1. Count folders named P-103 Office Move.
2. Is existing used at all?
3. Read the line that creates the project folder.

<details><summary>Cause and fix</summary>

The project folder is always created instead of reusing the one found

Drive does not stop duplicate names, so the code must look up first.

**Prevention:** Keep an existing project folder in the test data (sample dataset).

</details>

### Two Design folders

Someone typed "02 Design / Drafts" with spaces in Folder Templates, and a recent edit simplified how paths are read. New projects now have two folders that both look like 02 Design.

**Expected:** One 02 Design folder holding Drafts and Final.

**Actual:** Ran without an error, but P-101 has two folders that look like 02 Design.

**Symptoms:**

- Only the path typed with spaces is affected
- One of the two folders has a trailing space in its name
- Drafts is inside the wrong one

**Hints:**

1. Look at Folder Templates!B3 character by character.
2. How is each level of the path cleaned?
3. Compare "02 Design " and "02 Design".

<details><summary>Cause and fix</summary>

The levels of the path are no longer trimmed, so "02 Design " (with a space) is a different name

Folder names are compared exactly, spaces included. Clean every level of every path once, where it is read.

**Prevention:** The unit test "template paths are grouped and trimmed" uses a path with spaces (Tests.gs).

</details>

## Experiments

1. **Fix the project code** — Set Projects!A6 to P-100. Predict: Change P-10 to P-100. What happens to that row? Expected: Folder P-100 Typo Project with five subfolders.
2. **The draft becomes ready** — Set Projects!E8 to Ready. Predict: Set P-105's Status to Ready. Is a folder created? Expected: P-105 Draft idea is created; Client is not required.
3. **Add a folder to the template** — Append [Standard, 04 Invoices] to Folder Templates. Predict: Add "04 Invoices" to the Standard template. Which projects get it? Expected: 04 Invoices inside P-101 and P-103.
4. **Pick an existing template** — Set Projects!D7 to Marketing. Predict: Change P-104's template from Unknown to Marketing. What is its Status? Expected: P-104 Annual Report with Briefs, Assets and Reports.
5. **Allow shorter codes** — Set FOLDER_CONFIG.codePattern to /^P-\d{2,4}$/. Predict: Change codePattern to allow 2 to 4 digits. What happens to P-10? Expected: P-10 Typo Project is created.
