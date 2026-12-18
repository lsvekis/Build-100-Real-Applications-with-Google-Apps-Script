# Project 21 — Guided exercises

## 1. Read the explorer (understand)

**Objective:** Follow one run with the sample data.

**Instructions:** Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the file rows after a run.
2. Which folder is listed but not opened?
3. Which Folder method lists subfolders?

<details><summary>Solution</summary>

6; Old Proposal.docx (inside Archive 2025); Folder.getFolders().

**Why:** Personal notes is not listed either, because it is outside the starting folder.

</details>

## 2. Rename the report (modify)

**Objective:** Change a configuration value.

**Instructions:** Write the report to a sheet named Folder Contents instead of Drive Explorer.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Folder Contents sheet with 10 rows.

**Hints:**

1. Look in EXPLORER_CONFIG.
2. sheet holds the name.
3. Only one line changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  sheet: "Drive Explorer",
```

with:

```javascript
  sheet: "Folder Contents",
```

**Why:** Names live in configuration, so the logic never changes for a rename.

</details>

## 3. Add a Link column (build)

**Objective:** Read one more piece of metadata.

**Instructions:** Add a URL column (header "URL") after ID with each item's getUrl().

**Starting point:** the complete solution with the `sample` data

**Expected result:** H1 is URL and H2 is virtual://drive/virtual-file-budget.

**Hints:**

1. Add url: item.getUrl() in fileInfo_().
2. Push info.url at the end of describeFile().
3. Add "URL" to EXPLORER_CONFIG.headers.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  headers: ["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID"],
```

with:

```javascript
  headers: ["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID", "URL"],
```

In `Code.gs` replace:

```javascript
    id: item.getId()
  };
```

with:

```javascript
    id: item.getId(),
    url: item.getUrl()
  };
```

In `Code.gs` replace:

```javascript
    info.id
  ];
```

with:

```javascript
    info.id,
    info.url
  ];
```

**Why:** A link makes the report clickable in real Sheets. Update the describeFile() test in Tests.gs too, because rows are now one column longer.

</details>

## 4. Test the rounding in the summary (test)

**Objective:** Protect the summary with a unit test.

**Instructions:** Add a test: two PDF rows of 0.1 and 0.2 KB give [["PDF", 2, 0.3]]. Verify runs your tests on the real code and on a version without rounding.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without rounding fails.

**Hints:**

1. Copy the last test.
2. Rows need the type in column 3 and KB in column 4.
3. 0.1 + 0.2 is 0.30000000000000004 without rounding.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("types are counted without folders, most files first"
```

with:

```javascript
    test_("kilobytes per type are rounded to one decimal", () => {
      assertEqual_(summarizeTypes([["R", "a", "PDF", 0.1], ["R", "b", "PDF", 0.2]]), [["PDF", 2, 0.3]]);
    }),
    test_("types are counted without folders, most files first"
```

**Why:** Floating-point sums need rounding; a test with 0.1 + 0.2 keeps it.

</details>

## 5. A large files list (extend)

**Objective:** Reuse the report in a new function.

**Instructions:** Add listLargeFiles(): read Drive Explorer and write Name, Path and Size (KB) of files over 40 KB to a Large Files sheet, largest first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Launch Plan.pdf 150, then Budget 2026.xlsx 48.

**Hints:**

1. Read the Drive Explorer sheet with getDataRange().getValues().
2. Filter out folders and rows with 40 KB or less.
3. Sort by size, largest first.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Files over 40 KB from the Drive Explorer sheet, largest first, in a Large Files sheet. */
function listLargeFiles() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = ss.getSheetByName(EXPLORER_CONFIG.sheet).getDataRange().getValues();
  const rows = values.slice(1)
    .filter(r => r[2] !== "Folder" && Number(r[3]) > 40)
    .map(r => [r[1], r[0], r[3]])
    .sort((a, b) => b[2] - a[2]);
  const sheet = ss.getSheetByName("Large Files") || ss.insertSheet("Large Files");
  sheet.clearContents();
  const out = [["Name", "Path", "Size (KB)"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** The report is data too: other functions can build on it without reading Drive again.

</details>

## Debugging investigations

### No item with the given ID

A colleague set the explorer up for their own folder by copying the folder's address from the browser. Now the script stops immediately.

**Expected:** The report with 6 files and 3 folders.

**Actual:** Exception: No item with the given ID could be found. Possibly because you have not edited this item or you do not have permission to access it.

**Symptoms:**

- The run stops on the first Drive call
- The folder opens fine in the browser
- Nothing is written

**Hints:**

1. Look at the Script Property EXPLORER_FOLDER_ID.
2. What does getFolderById() expect?
3. The ID is the part after /folders/.

<details><summary>Cause and fix</summary>

The whole URL was stored instead of the folder ID

IDs and URLs are different strings. getFolderById() needs the bare ID.

**Prevention:** Accept URLs too: extract the ID with /folders\/([\w-]+)/ before opening.

</details>

### The same files under every folder

After a tidy-up of the code, Projects seems to contain Budget 2026.xlsx and the team handbook, and its own files are missing.

**Expected:** Launch Plan.pdf and Website Brief under Team Drive Practice / Projects.

**Actual:** Ran without an error, but rows under Team Drive Practice / Projects repeat the starting folder's files.

**Symptoms:**

- No error
- Paths look right
- Launch Plan.pdf is missing

**Hints:**

1. Compare the names under each path with the Drive and Docs tab.
2. Which folder is passed to the recursive call?
3. Read the line inside the for loop over folders.

<details><summary>Cause and fix</summary>

The recursive call passes the current folder instead of the subfolder

The path was built from sub, but the folder passed was folder, so every level listed the parent again.

**Prevention:** Keep a test dataset with different file names in every folder (sample dataset).

</details>

### Folders counted as a file type

The File Types sheet now starts with Folder 3, and the team asks what kind of file a folder is.

**Expected:** File Types starts with Google Docs 2.

**Actual:** Ran without an error, but File Types starts with Folder 3.

**Symptoms:**

- Drive Explorer is correct
- Only the summary is wrong
- The Folder row has 0 KB

**Hints:**

1. Which rows does summarizeTypes() receive?
2. Folders are rows too.
3. Look for the line that skipped them.

<details><summary>Cause and fix</summary>

summarizeTypes() no longer skips folder rows

The report mixes files and folders on purpose; the summary must filter.

**Prevention:** The unit test "types are counted without folders" catches this (Tests.gs).

</details>

## Experiments

1. **Open one more level** — Set EXPLORER_CONFIG.maxDepth to 3. Predict: Set maxDepth to 3. Which file appears that was missing before? Expected: 7 files and 3 folders; Archive 2025 is opened.
2. **Add a file to Projects** — Add a Google Doc named Sprint Notes in Projects. Predict: Add a document Sprint Notes to Projects. Where does its row appear? Expected: Sprint Notes is row 7, sorted by name inside Projects.
3. **Explore a smaller folder** — Set the Script Property EXPLORER_FOLDER_ID to virtual-folder-projects. Predict: Point EXPLORER_FOLDER_ID at Projects. How many files are listed? Expected: 3 files: Launch Plan.pdf, Website Brief and Old Proposal.docx (Archive 2025 is now one level down).
4. **A type nobody named** — Add demo.mp4 (video/mp4) to Team Drive Practice. Predict: Add a video demo.mp4 to the starting folder. What does its Type cell show? Expected: Row 3 shows demo.mp4 · video/mp4 · 5120 KB.
5. **A small item limit** — Set EXPLORER_CONFIG.maxItems to 5. Predict: Set maxItems to 5. How many data rows are written? Expected: 5 rows and "stopped after 5 items" in the log.
