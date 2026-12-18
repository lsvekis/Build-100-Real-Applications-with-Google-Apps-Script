# Project 15 — Guided exercises

## 1. Read the minutes generator (understand)

**Objective:** Follow classification for the sample data.

**Instructions:** Use the trace, the documents and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the action rows in the trace.
2. Look at the last part of classifyNote().
3. Which Body method makes the table?

<details><summary>Solution</summary>

4; discussion; Body.appendTable().

**Why:** The trace shows the rule used for each note.

</details>

## 2. A friendlier placeholder owner (modify)

**Objective:** Change a configuration value.

**Instructions:** Show "To be assigned" instead of Unassigned.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Review vendor contracts · To be assigned.

**Hints:**

1. Look in MIN_CONFIG.
2. unassigned holds the text.
3. Change it in one place.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  unassigned: "Unassigned",
```

with:

```javascript
  unassigned: "To be assigned",
```

**Why:** The same value is used in the document and the tracker.

</details>

## 3. A source line (build)

**Objective:** Add a paragraph at the end of the minutes.

**Instructions:** End every minutes document with "Generated from meeting <ID>."

**Starting point:** the complete solution with the `sample` data

**Expected result:** The last line of the Weekly Product Sync minutes is Generated from meeting M-101.

**Hints:**

1. Add it in buildMinutes_() before saveAndClose().
2. meeting.id holds the ID.
3. body.appendParagraph(…)

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  doc.saveAndClose();
  return doc;
```

with:

```javascript
  body.appendParagraph("Generated from meeting " + meeting.id + ".");
  doc.saveAndClose();
  return doc;
```

**Why:** Elements appear in the order they are appended.

</details>

## 4. Test an upper-case prefix (test)

**Objective:** Protect case-insensitive prefixes with a unit test.

**Instructions:** Add a test: classifyNote("", "DECISION: Hire two developers") returns { type: "decision", text: "Hire two developers" }. Verify runs your tests on the real code and on a version whose regular expression is case-sensitive.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the case-sensitive version fails.

**Hints:**

1. Copy the Action: prefix test.
2. Use DECISION in capitals.
3. assertEqual_ compares objects as JSON.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a note with no type or prefix is discussion"
```

with:

```javascript
    test_("an upper-case prefix is detected", () => {
      assertEqual_(classifyNote("", "DECISION: Hire two developers"), { type: "decision", text: "Hire two developers" });
    }),
    test_("a note with no type or prefix is discussion"
```

**Why:** The existing tests only use lower or title case, so they would not notice.

</details>

## 5. Owner summary (extend)

**Objective:** Summarize open actions per owner.

**Instructions:** Add writeOwnerSummary(): an Owner Summary sheet with Owner, Open actions and Next due (earliest due date, or empty) for Open rows of Action Items, sorted by owner.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ben 1 Mar 20, Cara 1 Mar 19, Eve 1 Mar 24, Unassigned 1 (no date). The Done kickoff item is not counted.

**Hints:**

1. Filter Action Items rows whose Status is Open.
2. A Map from owner to { open, next }.
3. Keep the smaller date in next.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Open action items per owner, with the earliest due date, in an Owner Summary sheet. */
function writeOwnerSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, MIN_CONFIG.actionsSheet);
  const cols = findColumns(values[0], MIN_CONFIG.actionHeaders, MIN_CONFIG.actionsSheet);
  const owners = new Map();
  values.slice(1).filter(r => r[cols.Status] === "Open").forEach(r => {
    const owner = String(r[cols.Owner]).trim() || MIN_CONFIG.unassigned;
    const o = owners.get(owner) || { open: 0, next: "" };
    o.open++;
    const due = r[cols.Due];
    if (due instanceof Date && (!o.next || due < o.next)) o.next = due;
    owners.set(owner, o);
  });
  const rows = Array.from(owners, ([owner, o]) => [owner, o.open, o.next]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Owner Summary");
  if (!sheet) sheet = ss.insertSheet("Owner Summary");
  sheet.clearContents();
  const out = [["Owner", "Open actions", "Next due"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** The tracker is the source; the summary is a grouping over it.

</details>

## Debugging investigations

### Budget Review has no minutes

Eve typed the Budget Review notes. The run says Budget Review was skipped because it has no notes, but the notes are right there.

**Expected:** Minutes for Budget Review.

**Actual:** Ran without an error, but Meetings!E3 says "Skipped: no notes".

**Symptoms:**

- Only Budget Review is affected
- Its notes exist in Notes
- Weekly Product Sync works

**Hints:**

1. Compare Meetings!A3 with Notes!A7.
2. How are notes matched to meetings?
3. M-102 and M102 are different keys.

<details><summary>Cause and fix</summary>

The notes use the Meeting ID M102 instead of M-102, so they are grouped under a different key

Keys must match exactly (apart from spaces at the ends, which are trimmed).

**Prevention:** Use a dropdown (data validation from Meetings!A:A) for the Meeting ID column in Notes.

</details>

### Undated actions come first

In the Budget Review minutes, "Review vendor contracts" (no date) is listed before the forecast that is due on Tuesday.

**Expected:** Dated actions first, undated last.

**Actual:** Ran without an error, but the undated action is the first row of the table.

**Symptoms:**

- Only meetings with an undated action are affected
- Dated actions are in the right order
- The tracker has the same order

**Hints:**

1. Look at the Budget Review table.
2. What is null − a date in JavaScript?
3. Read sortActions().

<details><summary>Cause and fix</summary>

The comparator subtracts dates even when one is missing; null − date is negative, so undated actions sort first

Missing values need an explicit rule in a comparator.

**Prevention:** Keep a unit test with an undated action (Tests.gs).

</details>

### The kickoff action disappeared

After the minutes ran, the Action Items tracker no longer shows "Draft the project charter" from the kickoff meeting.

**Expected:** New items below the existing ones.

**Actual:** Ran without an error, but the earlier action item was overwritten by the first new one.

**Symptoms:**

- The tracker has 4 rows instead of 5
- The first row is now Book the demo room
- The minutes documents are correct

**Hints:**

1. Compare Action Items before and after.
2. Where does the new block start?
3. Which method tells you the last used row?

<details><summary>Cause and fix</summary>

New rows are written from row 2 instead of after the last used row

getLastRow() + 1 is the first free row.

**Prevention:** Always start test data with existing rows in any sheet you append to.

</details>

## Experiments

1. **Turn a note into an action** — Set Notes!C6 to Action: Add CSV export to the roadmap. Predict: Change "Customers asked for CSV export." to "Action: Add CSV export to the roadmap" with no owner. Where does it appear? Expected: A third action row, last because it has no date.
2. **Longer due dates** — Set MIN_CONFIG.dueFormat to "MMMM d". Predict: Change dueFormat to "MMMM d". What does the first due date show? Expected: Book the demo room · Cara Nguyen · March 19.
3. **Add notes for Hiring Plan** — Append M-103 | Discussion | We need two developers by June. Predict: Add one discussion note for M-103. What happens? Expected: Minutes - Hiring Plan - 2026-03-18 with empty-state sentences.
4. **Type beats prefix** — Set Notes!B5 to Decision. Predict: Set Type to Decision on the row "Action: Book the demo room". What is it now? Expected: Decisions lists Book the demo room; the table has one action.
5. **Remove a due date** — Clear Notes!E4. Predict: Clear the due date of Update the release notes. Which action is first now? Expected: Update the release notes moves last with No date.
