# Project 28 — Guided exercises

## 1. Read the queue (understand)

**Objective:** Follow the conversion with the sample data.

**Instructions:** Use the trace, the queue and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count approved, unchanged rows.
2. Compare Price list.csv's Modified with Drive.
3. Which advanced service method makes the copy?

<details><summary>Solution</summary>

2; it was replaced on 2026-03-13, after the preview; Drive.Files.copy().

**Why:** The approval was for the file as it was.

</details>

## 2. Another output folder (modify)

**Objective:** Change a configuration value.

**Instructions:** Put converted copies in a folder called Google versions.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Proposal is in Uploads / Google versions.

**Hints:**

1. Look in CONVERT_CONFIG.
2. outputFolderName holds the name.
3. The folder is created if missing.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  outputFolderName: "Converted",
```

with:

```javascript
  outputFolderName: "Google versions",
```

**Why:** Agenda in the old Converted folder is no longer seen, so it would be offered again; move it too.

</details>

## 3. Say where the copy came from (build)

**Objective:** Use more of the copy resource.

**Instructions:** Give each converted copy the description Converted from <original name> on <time>.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Proposal's description is Converted from Proposal.docx on 2026-03-16 09:00.

**Hints:**

1. The resource object accepts description.
2. Build the text from file.getName() and stamp.
3. The original is not changed.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
{ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()] }
```

with:

```javascript
{ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()], description: "Converted from " + file.getName() + " on " + stamp }
```

**Why:** Anyone who finds the copy can trace it back to the original.

</details>

## 4. Test upper-case extensions (test)

**Objective:** Protect conversionPlan() with a unit test.

**Instructions:** Add a test: conversionPlan("SCAN 0042.DOCX", Word).newName is SCAN 0042. Verify runs your tests on the real code and on a version that only removes lower-case extensions.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Use WORD as the type.
3. Expect "SCAN 0042".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a name without an extension is kept"
```

with:

```javascript
    test_("upper-case extensions are removed", () => {
      assertEqual_(conversionPlan("SCAN 0042.DOCX", WORD).newName, "SCAN 0042");
    }),
    test_("a name without an extension is kept"
```

**Why:** Scanners and older systems often write extensions in capitals.

</details>

## 5. Links in the log (extend)

**Objective:** Make the log more useful.

**Instructions:** Add a Link column to Conversion Log with the converted copy's URL.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Conversion Log!G2 holds the Budget 2026 copy's link.

**Hints:**

1. DriveApp.getFileById(copy.id).getUrl().
2. Add Link to the header row.
3. Write 7 columns instead of 6.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel]);
```

with:

```javascript
      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel, DriveApp.getFileById(copy.id).getUrl()]);
```

In `Code.gs` replace:

```javascript
"New File ID", "New Name", "Format"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 6).setValues(log);
```

with:

```javascript
"New File ID", "New Name", "Format", "Link"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 7).setValues(log);
```

**Why:** An existing log with 6 columns gets the Link only for new rows; add the header by hand there.

</details>

## Debugging investigations

### The preview will not start

In a copy of the spreadsheet, the preview stops immediately.

**Expected:** A queue of 7 files.

**Actual:** Error: Script Property CONVERT_SOURCE_ID is missing. Run setupConversion() first.

**Symptoms:**

- Nothing is written
- The error names a Script Property
- Drive is unchanged

**Hints:**

1. Read the error.
2. Script Properties belong to the script project.
3. Which folder holds the uploads?

<details><summary>Cause and fix</summary>

CONVERT_SOURCE_ID is not set for this script

Folder IDs are configuration, not code.

**Prevention:** Run setupConversion() in every copy, or set the property in Project Settings.

</details>

### The budget will not convert

After someone edited the conversion table, converting marks Budget 2026.xlsx as Failed while Proposal.docx converts fine.

**Expected:** Budget 2026 is a Google Sheets file in Converted.

**Actual:** Ran without an error, but the budget row says Failed: API call to drive.files.copy failed with error: Conversion from … is not supported.

**Symptoms:**

- The batch finished
- The error comes from drive.files.copy
- The queue still says Google Sheets

**Hints:**

1. Read the whole Failed message.
2. Which mimeType does the resource use?
3. Look at the Excel line in CONVERSIONS.

<details><summary>Cause and fix</summary>

The Excel entry sends the Google Docs mimeType, and Drive cannot import a spreadsheet as a document

The label and the target type must agree; a test that checks targetType would catch it. Because of try…catch the other file still converted.

**Prevention:** The Excel test in Tests.gs checks the label; extend it to check targetType too.

</details>

### Agenda converted again

After a change to the preview, Agenda.docx is offered every week and Converted now has several files called Agenda.

**Expected:** Agenda.docx is Already converted.

**Actual:** Ran without an error, but the log says Proposed 5 conversions, 0 already converted.

**Symptoms:**

- Agenda.docx is Proposed
- Converted already has Agenda
- Other rows are unchanged

**Hints:**

1. Which names does outputNames_() return?
2. Where is existing used?
3. Read the first check after the plan.

<details><summary>Cause and fix</summary>

The check against names in Converted no longer runs

A batch tool must remember what it did; here the Converted folder is that memory.

**Prevention:** Keep an already converted file in the test data, like Agenda.

</details>

## Experiments

1. **Approve the notes** — Set Conversion Queue!E6 to Yes. Predict: Approve notes.txt and convert. What appears in Converted? Expected: 3 converted; notes.txt stays in Uploads.
2. **A Rich Text upload** — Add Terms.rtf to Uploads. Predict: Upload Terms.rtf and preview. How many conversions are proposed? Expected: Terms.rtf → Google Docs "Terms".
3. **Convert Agenda again** — Remove virtual-file-agenda-doc. Predict: Someone deletes the Agenda copy in Converted. What does the preview say for Agenda.docx? Expected: Agenda.docx is offered again.
4. **Converted by hand** — Add a Google Doc called notes to Converted. Predict: Someone converted notes.txt by hand into Converted. What does the preview say now? Expected: notes.txt is not offered.
5. **Two files, one name** — Add Proposal.txt to Uploads. Predict: Upload Proposal.txt as well. What does its row say? Expected: Only Proposal.docx is proposed.
