# Project 22 — Guided exercises

## 1. Read the plan (understand)

**Objective:** Follow the approval logic with the sample data.

**Instructions:** Use the trace, the plan and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count approved rows whose file is still in the Inbox.
2. Where is the Lakeside invoice now?
3. Which File method moves a file?

<details><summary>Solution</summary>

2; it is no longer in the Inbox (someone moved it by hand); File.moveTo().

**Why:** Approval is necessary but not sufficient: the file must still be where the plan found it.

</details>

## 2. A friendlier no-match status (modify)

**Objective:** Change a configuration value.

**Instructions:** Show "Needs a rule" instead of "No match" for files no rule matches.

**Starting point:** the complete solution with the `sample` data

**Expected result:** random.txt · Needs a rule.

**Hints:**

1. Look in ORG_CONFIG.
2. noMatch holds the text.
3. One line changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  noMatch: "No match",
```

with:

```javascript
  noMatch: "Needs a rule",
```

**Why:** Status texts are configuration.

</details>

## 3. Rejected rows (build)

**Objective:** Add a decision.

**Instructions:** When Approve says No or N, applyApprovedMoves() writes Status "Rejected" and does not count the row as waiting.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Notes rejected: F4 Rejected; waiting for approval 1.

**Hints:**

1. Add a check before the waiting count.
2. Compare the trimmed, lower-cased value with "no" and "n".
3. Set row[cols.Status] = "Rejected" and continue.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
```

with:

```javascript
    if (["no", "n"].includes(String(row[cols.Approve]).trim().toLowerCase())) { row[cols.Status] = "Rejected"; continue; }
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
```

**Why:** A rejected row is closed: it no longer starts with Proposed, so it is never moved later.

</details>

## 4. Test a keyword-only rule description (test)

**Objective:** Protect describeRule() with a unit test.

**Instructions:** Add a test: describeRule({ keyword: "budget", type: "", target: "Finance" }) is keyword "budget". Verify runs your tests on the real code and on a version that always adds the type.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the describeRule test.
2. Use a rule without a type.
3. The expected text has no comma.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("rules are described in words"
```

with:

```javascript
    test_("a keyword-only rule has no type in its description", () => {
      assertEqual_(describeRule({ keyword: "budget", type: "", target: "Finance" }), "keyword \"budget\"");
    }),
    test_("rules are described in words"
```

**Why:** Each optional part needs its own test.

</details>

## 5. A plan summary (extend)

**Objective:** Summarize the plan for the approver.

**Instructions:** Add writePlanSummary(): for open rows (Status starting with Proposed), write Proposed Folder, Files and Approved to a Plan Summary sheet, sorted by folder.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Finance 1 0 · Images 1 1 · Invoices 2 2 · Meeting Notes 1 0.

**Hints:**

1. Read the plan with readTable_().
2. Use a Map from folder to [files, approved].
3. isApproved() already exists.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Proposed folders with the number of files and approvals, from the plan. */
function writePlanSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, ORG_CONFIG.planSheet);
  const cols = findColumns(values[0], ORG_CONFIG.planHeaders, ORG_CONFIG.planSheet);
  const byFolder = new Map();
  values.slice(1).forEach(r => {
    if (!String(r[cols.Status]).startsWith("Proposed")) return;
    const f = byFolder.get(r[cols["Proposed Folder"]]) || [0, 0];
    f[0]++;
    if (isApproved(r[cols.Approve])) f[1]++;
    byFolder.set(r[cols["Proposed Folder"]], f);
  });
  const rows = Array.from(byFolder, ([folder, f]) => [folder, f[0], f[1]]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const sheet = ss.getSheetByName("Plan Summary") || ss.insertSheet("Plan Summary");
  sheet.clearContents();
  const out = [["Proposed Folder", "Files", "Approved"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** Approvers decide faster when they see the plan per folder.

</details>

## Debugging investigations

### Approvals stopped working

Someone renamed the Approve column to Approved to make it read better. Now applying the plan fails at once.

**Expected:** Moved 2, skipped 1, waiting for approval 2.

**Actual:** Error: Missing column in Organization Plan: Approve

**Symptoms:**

- Nothing moves
- The error names a column
- The approvals are still there

**Hints:**

1. Read the error message.
2. Compare E1 with ORG_CONFIG.planHeaders.
3. Headers are found by exact name.

<details><summary>Cause and fix</summary>

The header was renamed, and columns are found by exact name

findColumns() stops the run instead of guessing, so no file is moved by mistake.

**Prevention:** Protect the header row in real Sheets (Data → Protect sheets and ranges).

</details>

### Every approved file is skipped

After a refactor, applying the plan reports every approved file as no longer in the Inbox, although they are clearly there.

**Expected:** Northwind and the photo are moved.

**Actual:** Ran without an error, but the log says Moved 0, skipped 3.

**Symptoms:**

- The files are in the Inbox
- All approved rows are skipped
- Unapproved rows are fine

**Hints:**

1. Look at the Organizer Log.
2. Which ID does isInFolder_() receive?
3. Files are in the Inbox, not in Organized.

<details><summary>Cause and fix</summary>

The check compares with the Organized folder instead of the Inbox

A safety check that is too strict blocks everything; one that is missing lets mistakes through. Both need tests.

**Prevention:** Keep an approved file that is still in the Inbox in the test data (sample dataset).

</details>

### Invoices no longer match

The plan now says No match for the Northwind invoice, although the rule clearly says invoice.

**Expected:** Invoice March - Northwind.pdf → Invoices.

**Actual:** Ran without an error, but the invoice's Status is No match.

**Symptoms:**

- Only names with capital letters fail
- Team photo.jpg still matches
- The rule text is unchanged

**Hints:**

1. Compare "Invoice" and "invoice".
2. Rules are lower-cased in readRules().
3. What about the name?

<details><summary>Cause and fix</summary>

The file name is no longer lower-cased before comparing

Both sides of a comparison must be normalized the same way.

**Prevention:** The unit test "keywords ignore capital letters" catches it (Tests.gs).

</details>

## Experiments

1. **Approve the budget** — Set Organization Plan!E5 to Yes. Predict: Type Yes in the budget's Approve cell and apply. Where does Q1 Budget.xlsx end up? Expected: Q1 Budget.xlsx is in Finance; 3 moved.
2. **Approve a move into a new folder** — Set Organization Plan!E4 to Yes. Predict: Approve the meeting notes. What happens to the Meeting Notes folder? Expected: A Meeting Notes folder holding the notes.
3. **A more specific rule first** — Insert [photo, , Team Photos] as the first rule. Predict: Insert a rule "photo" → Team Photos above the others and plan again. Where is the photo proposed? Expected: Team photo.jpg → Team Photos · new folder.
4. **A rule for text files** — Append [, Text, Misc] to Organizer Rules. Predict: Add a rule for type Text → Misc and plan again. What is random.txt's Status? Expected: random.txt → Misc (new folder).
5. **Withdraw an approval** — Set Organization Plan!E7 to No. Predict: Change the photo's Approve from Yes to No. How many files are moved? Expected: Only the Northwind invoice moves.
