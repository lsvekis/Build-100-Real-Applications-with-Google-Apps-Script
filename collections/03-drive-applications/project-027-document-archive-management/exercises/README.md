# Project 27 — Guided exercises

## 1. Read the preview (understand)

**Objective:** Follow the rules with the sample data.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Proposed rows after previewing.
2. Look at the Status of Contract template.
3. Which rule has 730 days?

<details><summary>Solution</summary>

3; it is starred, so it is Protected; Anything untouched for two years.

**Why:** Protection is shown, not hidden, so people know why a file stays.

</details>

## 2. A different archive folder (modify)

**Objective:** Change a configuration value.

**Instructions:** Name the archive folder Old Files instead of Archive.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The contract is archived to Projects / Old Files / Contracts / 2023.

**Hints:**

1. Look in ARCHIVE_CONFIG.
2. archiveFolderName holds the name.
3. The folder is created if it does not exist.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  archiveFolderName: "Archive",
```

with:

```javascript
  archiveFolderName: "Old Files",
```

**Why:** The old Archive folder is now an ordinary folder and would be searched; rename it in Drive as well.

</details>

## 3. A #keep tag (build)

**Objective:** Add a second kind of protection.

**Instructions:** Protect files whose description contains #keep: list them as Protected (#keep), never Proposed.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With #keep in its description, Old logo.png is Protected (#keep).

**Hints:**

1. Read getDescription() in listFiles_(); it can be null.
2. Add keep to the plain object.
3. Check it next to starred in previewArchive().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
starred: f.isStarred(), path: path
```

with:

```javascript
starred: f.isStarred(), keep: String(f.getDescription() || "").indexOf("#keep") >= 0, path: path
```

In `Code.gs` replace:

```javascript
    if (f.starred) {
      counts.protected++;
      rows.push([f.name, f.path, f.updated, age, rule.name, target, "", "Protected (starred)", f.id]);
```

with:

```javascript
    if (f.starred || f.keep) {
      counts.protected++;
      rows.push([f.name, f.path, f.updated, age, rule.name, target, "", f.starred ? "Protected (starred)" : "Protected (#keep)", f.id]);
```

**Why:** A description is shared with everyone, unlike a personal star. The log line still says "protected by a star"; update it too.

</details>

## 4. Test look-alike folder names (test)

**Objective:** Protect matchRule() with a unit test.

**Instructions:** Add a test: a PDF in Contracts 2023, 800 days old, does not match Old contracts (it matches Any). Verify runs your tests on the real code and on a version that matches folders by prefix.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the subfolder test.
2. Use relPath "Contracts 2023".
3. Expect the name Any.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("files younger than every limit match nothing"
```

with:

```javascript
    test_("a look-alike folder name is not the rule's folder", () => {
      assertEqual_(matchRule(file("E.pdf", "application/pdf", "Contracts 2023", 800), rules).name, "Any");
    }),
    test_("files younger than every limit match nothing"
```

**Why:** The larger dataset has a Contracts 2023 folder for this reason.

</details>

## 5. Say where it came from (extend)

**Objective:** Leave a note on each archived file.

**Instructions:** When a file is archived, set its description to Archived from <Folder> on <time> by rule <Rule>.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The contract's description is Archived from Projects / Contracts on 2026-03-16 09:00 by rule Old contracts.

**Hints:**

1. Use file.setDescription().
2. Build the text from the row.
3. Do it after moveTo().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    file.moveTo(target);
```

with:

```javascript
    file.moveTo(target);
    file.setDescription("Archived from " + row[cols.Folder] + " on " + stamp + " by rule " + row[cols.Rule] + ".");
```

**Why:** Anyone who finds the file in the archive can see where it belongs; the log has the same information.

</details>

## Debugging investigations

### The preview will not start

Someone typed "half a year" into a rule and now the preview stops at once.

**Expected:** A preview with 3 proposals.

**Actual:** Error: Archive Rules row 3: Not Modified For (Days) must be a positive number.

**Symptoms:**

- Nothing is written
- The error names a row
- Drive is unchanged

**Hints:**

1. Read the error.
2. Look at Archive Rules!E3.
3. Days must be a number.

<details><summary>Cause and fix</summary>

Row 3's Not Modified For (Days) is text, not a number of days

Rules are validated before any file is matched.

**Prevention:** Use data validation: a number greater than 0 in column E.

</details>

### Archived files come back

After a change to listFiles_(), an old report that is already in Archive / 2024 is proposed again, to be moved into Archive / Archive / Untouched / 2023.

**Expected:** 3 proposed; nothing from the Archive folder.

**Actual:** Ran without an error, but the log says Proposed 4 files and Old report 2023.pdf from Projects / Archive / 2024 is listed.

**Symptoms:**

- The extra file's folder starts with Projects / Archive
- It matches the general rule
- Other files are unchanged

**Hints:**

1. Look at the Folder column of the extra row.
2. Which folders does listFiles_() add to the queue?
3. Archive should be left out.

<details><summary>Cause and fix</summary>

The Archive folder is no longer skipped, so its files are matched again

The destination of an operation should never also be its source.

**Prevention:** Keep a file in Archive in the test data, as the sample does.

</details>

### A report edited this week is proposed

After a "simplification", Q3 report 2025, which was edited four days ago, is proposed for the archive.

**Expected:** Q3 report 2025 is not proposed.

**Actual:** Ran without an error, but the log says Proposed 4 files and Q3 report 2025 is listed with a Modified date in July 2025.

**Symptoms:**

- The Modified column shows creation dates
- Files that are edited often are listed
- Old untouched files still appear

**Hints:**

1. Compare the Modified column with Drive.
2. Read the plain object in listFiles_().
3. Which File method says when it was last changed?

<details><summary>Cause and fix</summary>

The age uses getDateCreated() instead of getLastUpdated()

Old means not changed for a long time, not created a long time ago.

**Prevention:** Keep an old file that was edited recently in the test data, like Q3 report 2025.

</details>

## Experiments

1. **Approve the old logo** — Set Archive Preview!G3 to Yes. Predict: Approve Old logo.png and archive. Which folder is it in afterwards? Expected: 3 archived; two folders are created for the logo.
2. **A shorter limit for reports** — Set Archive Rules!E3 to 30. Predict: Set Old reports to 30 days and preview. How many files are proposed? Expected: Q4 report 2025 (60 days) joins; Q3 was edited 4 days ago.
3. **Remove the star** — Unstar virtual-file-tpl in Drive. Predict: Someone removes the star from Contract template. What does the preview say? Expected: 4 proposed, 0 protected.
4. **Archive by folder** — Set Archive Rules!F4 to {year} / {folder}. Predict: Set the general rule's Archive To to {year} / {folder}. Where would Old logo.png go? Expected: Archive To shows 2023 / Active.
5. **Rule order matters** — Change Archive Rules row 4. Predict: Replace the general rule with Old images (Type Image, 365 days, Images / {year}). How many rows does the preview have? Expected: The logo goes to Images / 2023; the template no longer matches any rule.
