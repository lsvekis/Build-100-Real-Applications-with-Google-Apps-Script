# Project 86 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain the moves.

**Instructions:** Run Advance items, read Content, History and the Gmail tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the drafts.
2. Which item moved to In review?
3. Read C-204's Note.

<details><summary>Solution</summary>

3; C-203; it has only 24 words (50 needed).

**Why:** Every move has a reason you can read.

</details>

## 2. TBD counts too (modify)

**Objective:** Tighten the gate.

**Instructions:** Some authors write TBD instead of TODO. Make the quality gate refuse both.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A draft with TBD gets Check: remove TODO notes.

**Hints:**

1. draftProblem_().
2. A regular expression with |.
3. /\b(TODO|TBD)\b/.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (/\bTODO\b/.test(text)) return
```

with:

```javascript
  if (/\b(TODO|TBD)\b/.test(text)) return
```

**Why:** Gates grow with the team's habits.

</details>

## 3. The last moves (build)

**Objective:** Read the history.

**Instructions:** Add lastMoves(): it logs the three most recent History rows as <ID> <From> → <To>. After Advance items it logs: Last moves: C-205 In review → Drafting, C-206 In review → Approved, C-207 Approved → Published

**Starting point:** the complete solution with the `sample` data

**Expected result:** Last moves: C-205 In review → Drafting, C-206 In review → Approved, C-207 Approved → Published

**Hints:**

1. getDataRange().getValues().slice(1).
2. rows.slice(-3).
3. r[1] + " " + r[2] + " → " + r[3].

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: items per stage in the log. */
```

with:

```javascript
/** Logs the three most recent moves from History. */
function lastMoves() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.historySheet).getDataRange().getValues().slice(1);
  const text = "Last moves: " + rows.slice(-3).map(r => r[1] + " " + r[2] + " → " + r[3]).join(", ");
  console.log(text);
  return text;
}

/** Menu: items per stage in the log. */
```

**Why:** History answers "what just happened?".

</details>

## 4. Test an approval (test)

**Objective:** Protect the reviewer's word.

**Instructions:** Add a test: an In review item with Decision Approved moves to Approved. Verify runs your tests on the real code and on a version that only accepts "approved" in lower case.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. advance_(item("In review", { decision: "Approved" }), ctx()).to.
2. Approval creates no draft.
3. Expect "Approved".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an unknown stage is reported"
```

with:

```javascript
    test_("an approval moves the item on", () => {
      assertEqual_(advance_(item("In review", { decision: "Approved" }), ctx()).to, "Approved");
    }),
    test_("an unknown stage is reported"
```

**Why:** The most important decision deserves a test.

</details>

## 5. Tell the author (extend)

**Objective:** Close the loop on approval.

**Instructions:** When an item is approved, also prepare a draft to its author with the subject Approved: <Title>.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A draft to george@northwind.example: Approved: March newsletter; four drafts in total.

**Hints:**

1. fromReview_().
2. GmailApp.createDraft(r[KC.email], …).
3. Count it in ctx.n.drafts.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (decision === "Approved") {
```

with:

```javascript
  if (decision === "Approved") {
    GmailApp.createDraft(r[KC.email], "Approved: " + r[KC.title], "Hi " + r[KC.author] + ",\n\n" + r[KC.title] + " was approved. It will be published soon.\n\nPublishing");
    ctx.n.drafts++;
```

**Why:** Good news is worth a message too, and a person still sends it.

</details>

## Debugging investigations

### Accepted ideas stay stuck

Ben's idea was accepted on Friday, but Advance items writes an error on it and nothing appears in Content drafts.

**Expected:** Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.

**Actual:** Advanced items: 0 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 1 error(s). 3 draft email(s) prepared; nothing was sent or published.

**Symptoms:**

- Other items moved normally
- C-202's Note starts with Error: No item with the given ID
- Someone tidied the Templates folder

**Hints:**

1. Read Settings.
2. Which files does the Templates folder have?
3. Which step reads the template?

<details><summary>Cause and fix</summary>

Template Doc ID points to a document that no longer exists

The error stayed on one row, nothing half-done was left, and the next run recovers.

**Prevention:** Keep templates in a folder that is not tidied, and check IDs in Settings.

</details>

### Two copies of Ben's draft

After a run stopped on Friday, Content drafts has two documents called C-202 Five ways to cut shipping costs. Ben wrote in one, the sheet points to the other.

**Expected:** Doc ID doc-202-old, still 9 files

**Actual:** A new copy, 10 files

**Symptoms:**

- The first copy was made by a run that stopped
- The Doc ID was never written
- The retry made another copy

**Hints:**

1. Look at the Drive tab.
2. Read fromAccepted_().
3. What should happen when a copy already exists?

<details><summary>Cause and fix</summary>

The check for an existing copy was disabled, so every retry copies the template again

Look before you create, by a name that identifies the item.

**Prevention:** Test a retry after a partial run.

</details>

### Back to review in a minute

The reviewer asked for changes on Office move update, and a minute later received the same draft for review again.

**Expected:** C-205 waits in Drafting

**Actual:** C-205 In review again after the second run

**Symptoms:**

- Farah has not changed anything
- Two review drafts for one item
- History shows In review → Drafting → In review

**Hints:**

1. Run Advance items twice.
2. What does Drafting wait for?
3. What should Changes requested reset?

<details><summary>Cause and fix</summary>

Ready is no longer cleared when changes are requested, so the next run sends it back to review

When a step goes back, reset what the earlier stage waits for.

**Prevention:** Test two runs after every decision.

</details>

## Experiments

1. **Not ready after all** — Clear Content F5. Predict: Luis clears Ready on C-204. What does the run say about it? Expected: 0 to check; C-204's Note stays empty.
2. **A lower bar** — Set Settings B6 to 20. Predict: Minimum words becomes 20. What happens to C-204? Expected: Two items sent for review.
3. **A copy left behind** — Add C-202 Five ways to cut shipping costs (doc-202-old) to Content drafts. Predict: A run stopped after copying C-202's template. What does the next run do? Expected: Doc ID doc-202-old; History says reused.
4. **Changes without comments** — Set Content H7 to Changes requested. Predict: George's reviewer writes Changes requested with no comments. What does George's draft say? Expected: A draft to george@northwind.example with (no comments).
5. **An http link** — Set Content J8 to http://www.northwind.example/blog/holiday-hours. Predict: Holiday hours' URL starts with http://. Is the announcement prepared? Expected: Check: the Published URL must start with https://
