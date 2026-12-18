# Project 36 — Guided exercises

## 1. Read the plan (understand)

**Objective:** Follow the sample attachments through the checks.

**Instructions:** Use the trace, the plan and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Plan attachments.
2. Compare the two invoice rows.
3. Look at saveOne_().

<details><summary>Solution</summary>

It has the same hash as the first one; getHash(); 1 (the parking receipt).

**Why:** Hash first, then rules, then your approval.

</details>

## 2. Compact dates (modify)

**Objective:** Change the naming in the configuration.

**Instructions:** Make saved names start with the date as yyyyMMdd (for example 20260312 Invoice-INV-3301.pdf) by changing ATTACH_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Save As shows 20260312 Invoice-INV-3301.pdf.

**Hints:**

1. Look at the top of Code.gs.
2. saveAsName() uses ATTACH_CONFIG.dateFormat.
3. Utilities.formatDate patterns: yyyy, MM, dd.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "yyyy-MM-dd"
```

with:

```javascript
  dateFormat: "yyyyMMdd"
```

**Why:** Any name that starts with year, month, day sorts by date.

</details>

## 3. Files per folder (build)

**Objective:** Write a report from the log.

**Instructions:** Add savedByFolder(). It reads Attachment Log and logs the folders alphabetically with their counts: Saved files by folder: Contracts 1, Invoices 1, Receipts 1.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After saving: Contracts 1, Invoices 1, Receipts 1.

**Hints:**

1. Folder is column C, index 2.
2. Count with an object.
3. Object.keys(counts).sort().

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs how many files Attachment Log has saved into each folder. */
function savedByFolder() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ATTACH_CONFIG.logSheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.forEach(r => { counts[r[2]] = (counts[r[2]] || 0) + 1; });
  const parts = Object.keys(counts).sort().map(k => k + " " + counts[k]);
  console.log("Saved files by folder: " + (parts.join(", ") || "none"));
  return counts;
}
```

**Why:** The log is the history; reports read it instead of Drive.

</details>

## 4. Test names with several dots (test)

**Objective:** Protect extensionOf() with a test.

**Instructions:** Add a test: extensionOf("statement.march.2026.PDF") returns "pdf". Verify runs your tests on the real code and on a version that cuts at the first dot.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. The last dot matters.
3. Expect "pdf".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the first matching rule wins"
```

with:

```javascript
    test_("only the last dot starts the extension", () => {
      assertEqual_(extensionOf("statement.march.2026.PDF"), "pdf");
    }),
    test_("the first matching rule wins"
```

**Why:** Real file names often contain dates with dots.

</details>

## 5. Mark the email (extend)

**Objective:** Make an approved change in Gmail.

**Instructions:** When saveOne_() saves a file, add the Gmail label Saved to Drive to the message's thread (create the label if it is missing). Threads whose files were not saved keep their labels.

**Starting point:** the complete solution with the `sample` data

**Expected result:** fin-3301 has Saved to Drive; fin-park does not; nothing is sent.

**Hints:**

1. msg.getThread() gives the thread.
2. GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name).
3. Add the label just before return { file }.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));
```

with:

```javascript
  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));
  msg.getThread().addLabel(GmailApp.getUserLabelByName("Saved to Drive") || GmailApp.createLabel("Saved to Drive"));
```

**Why:** The label is added only after the approved file was saved.

</details>

## Debugging investigations

### The plan will not start

Someone reorganised Drive and now Plan attachments stops with an error.

**Expected:** Proposed 3 attachment(s) to save; 4 skipped. Set Approve? to Yes, then run Save approved. Nothing was saved yet.

**Actual:** Error: Attachment Rules row 3: folder virtual-folder-old-receipts was not found or you cannot open it.

**Symptoms:**

- No rows appear in the Attachment Plan
- The error names a rule row
- Gmail is fine

**Hints:**

1. Read the error: which row?
2. Look at Attachment Rules!C3.
3. Which folders exist in the Drive tab?

<details><summary>Cause and fix</summary>

Rule row 3 points to a folder ID that no longer exists

Checking every folder before planning means no row is proposed for a folder that cannot take it.

**Prevention:** Keep folder IDs in the rules and use the setup function to create them.

</details>

### The old receipt again

After a change to savedHashes_(), the plan proposes receipt-0301.pdf although it was saved on 2 March.

**Expected:** receipt-0301.pdf: Skipped: already saved on 2026-03-02.

**Actual:** Ran without an error, but the log says Proposed 4 attachment(s) to save; 3 skipped and receipt-0301.pdf is Proposed.

**Symptoms:**

- Files saved before are proposed again
- Approving them would save a second copy
- Only the history check fails

**Hints:**

1. What does the plan compare with the log?
2. Which column of Attachment Log holds the hash?
3. Count from column A = 0.

<details><summary>Cause and fix</summary>

savedHashes_() reads column E (Message ID) instead of column F (Hash), so no saved hash is found

The duplicate check is only as good as the key it reads.

**Prevention:** Keep a test dataset with a file that was saved before, as the sample does.

</details>

### Saved without asking

After a refactor, Save approved also saved the parking receipt, which nobody approved.

**Expected:** Saved 2 attachment(s) to Drive; 1 waiting for approval; 0 skipped. Nothing was deleted and Gmail was not changed.

**Actual:** Ran without an error, but the log says Saved 3 attachment(s) to Drive; 0 waiting for approval and Receipts has 2 files.

**Symptoms:**

- Blank rows are saved
- 0 waiting for approval
- More files than approved

**Hints:**

1. Which rows should be saved?
2. What does the condition test?
3. Blank is not No.

<details><summary>Cause and fix</summary>

The approval check skips only rows marked No, so blank rows are treated as approved

Approval means an explicit Yes; anything else waits.

**Prevention:** Test with a blank approval, as the sample does.

</details>

## Experiments

1. **Allow big files** — Set Attachment Settings!B4 to 30. Predict: Raise Max Size MB to 30. What happens to the 25 MB report? Expected: The report is Proposed, in Documents (the general pdf rule).
2. **No images** — Set Attachment Settings!B3 to pdf, jpg, csv, xlsx. Predict: Remove png from Allowed Types. What does the plan say about receipt-0313.png? Expected: The receipt is skipped by type, and so is the logo.
3. **Approve the receipt** — Set Attachment Plan!A4 to Yes. Predict: Type Yes next to receipt-0313.png and save. How many files are saved? Expected: Saved 3; Receipts now holds 2 files.
4. **The name is taken** — Add a file with that name to Invoices. Predict: A file called 2026-03-12 Invoice-INV-3301.pdf is already in Invoices. What happens to the approved invoice? Expected: 1 saved (the contract), 1 skipped.
5. **General rule first** — Swap Attachment Rules rows 2 and 5. Predict: Swap rule 1 (pdf + invoice) and rule 4 (any pdf → Documents). Where is the invoice proposed? Expected: Every pdf goes to Documents; the png receipt still goes to Receipts.
