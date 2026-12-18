# Project 47 — Guided exercises

## 1. Read the sync (understand)

**Objective:** Follow each row through syncTasks().

**Instructions:** Use the trace, the Tasks tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Sync with Google Tasks.
2. Compare the badges' due dates.
3. What does the Tasks API keep of a due date?

<details><summary>Solution</summary>

Send agenda; its due date; no, only the date.

**Why:** Two-way completion, one-way edits, date-only due.

</details>

## 2. A two-week window (modify)

**Objective:** Change the configuration.

**Instructions:** Count tasks due within 14 days instead of 7 by changing TASK_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Priya's feedback task counts as soon; the header says Due in 14 Days.

**Hints:**

1. Look at the top of Code.gs.
2. soonDays.
3. 14.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  soonDays: 7,
```

with:

```javascript
  soonDays: 14,
```

**Why:** The window is a team decision.

</details>

## 3. What is overdue in Google Tasks? (build)

**Objective:** Read the tasks directly.

**Instructions:** Add listOverdue(). It logs the open tasks in the list whose due date is before today: Overdue: Book venue for offsite

**Starting point:** the complete solution with the `sample` data

**Expected result:** Overdue: Book venue for offsite

**Hints:**

1. Reuse readSettings(), taskList_() and fetchTasks().
2. Compare t.due.slice(0, 10) with today as yyyy-MM-dd.
3. Skip completed tasks.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function taskList_(settings) {
```

with:

```javascript
/** Logs the open tasks in Google Tasks whose due date has passed. */
function listOverdue() {
  const settings = readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TASK_CONFIG.settingsSheet).getDataRange().getValues());
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const byId = fetchTasks(taskList_(settings).id);
  const late = Object.keys(byId).map(id => byId[id]).filter(t => t.status !== "completed" && t.due && t.due.slice(0, 10) < today).map(t => t.title);
  console.log("Overdue: " + (late.join(", ") || "none"));
  return late;
}

function taskList_(settings) {
```

**Why:** Date strings in yyyy-MM-dd form compare correctly as text.

</details>

## 4. Test that nothing is reopened (test)

**Objective:** Protect changesFor() with a test.

**Instructions:** Add a test: a completed task and a row that is not done give no status in the patch. Verify runs your tests on the real code and on a version that pushes the sheet's status.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use task({ status: "completed" }) and rowToTask(row()).
2. Look at ch.patch.status.
3. Expect undefined, or check "status" in ch.patch is false.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("owners get open, overdue, soon and completed counts"
```

with:

```javascript
    test_("the patch never sets a completed task back to needsAction", () => {
      assertEqual_("status" in changesFor(task({ status: "completed" }), rowToTask(row())).patch, false);
    }),
    test_("owners get open, overdue, soon and completed counts"
```

**Why:** Reopening someone's finished work is the kind of bug that destroys trust in a sync.

</details>

## 5. Total row (extend)

**Objective:** Add a totals row to the summary.

**Instructions:** Below the owners, add a row Total with the sums of each column.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Total, 4, 1, 2, 2

**Hints:**

1. The totals are already computed for the log (t).
2. Push ["Total", t.open, t.overdue, t.soon, t.completed] onto the table.
3. Compute t before writing.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  sh.getRange(1, 1, table.length, 5).setValues(table);
  const t = summary.reduce((a, s) => ({ open: a.open + s.open, overdue: a.overdue + s.overdue, soon: a.soon + s.soon, completed: a.completed + s.completed }), { open: 0, overdue: 0, soon: 0, completed: 0 });
```

with:

```javascript
  const t = summary.reduce((a, s) => ({ open: a.open + s.open, overdue: a.overdue + s.overdue, soon: a.soon + s.soon, completed: a.completed + s.completed }), { open: 0, overdue: 0, soon: 0, completed: 0 });
  table.push(["Total", t.open, t.overdue, t.soon, t.completed]);
  sh.getRange(1, 1, table.length, 5).setValues(table);
```

**Why:** Totals make the table complete.

</details>

## Debugging investigations

### The script stops: list not found

Someone renamed the list in Google Tasks to Team actions (small a). The next sync stops before doing anything.

**Expected:** Synced Team Actions: 3 created, 1 updated, 1 completed in Tasks, 1 unchanged, 2 error(s). Nothing was deleted.

**Actual:** Error: Task list not found: Team actions. Create it in Google Tasks or set Create List If Missing to Yes.

**Symptoms:**

- The sync stops at once
- Nothing is created
- The Tasks tab shows Team Actions

**Hints:**

1. Read the error.
2. Compare Task Settings with the list title in the Tasks tab.
3. Titles are matched exactly.

<details><summary>Cause and fix</summary>

The Task List setting no longer matches the list's exact title

Lists are found by exact title. Stopping is better than creating a second, empty list.

**Prevention:** Store the list ID after the first run, or keep Create List If Missing at No.

</details>

### Dana's task was reopened

After a refactor of changesFor(), Send agenda is open again in Google Tasks after every sync, although Dana completed it.

**Expected:** Send agenda: completed; Done = Yes

**Actual:** Ran without an error, but Send agenda is needsAction again and the row says Updated: status.

**Symptoms:**

- Completed tasks reopen
- Done stays empty
- Sync Status says Updated: status

**Hints:**

1. Which side wins for status now?
2. Look at pulled and at the status line in changesFor().
3. Compare with the original.

<details><summary>Cause and fix</summary>

Completions are no longer pulled, and the patch now copies the sheet's status, reopening the task

Completion is a one-way door in this design: either side can complete, nobody reopens automatically.

**Prevention:** Keep the never-reopen test in Tests.gs.

</details>

### An owner with no tasks

After a change to ownerSummary(), Omar Haddad appears in Task Summary with two open tasks, but he has nothing in Google Tasks.

**Expected:** Four owners: Sam, Dana, Keiko, Priya

**Actual:** Ran without an error, but Task Summary has a fifth row, Omar Haddad, with 2 open tasks, and the log counts 8 tasks.

**Symptoms:**

- An extra owner in the summary
- The totals are higher than Google Tasks
- Only rows with errors are affected

**Hints:**

1. Which rows have no Task ID?
2. What did ownerSummary() skip before?
3. Compare the first line of the loop with the original.

<details><summary>Cause and fix</summary>

The check that skips rows without a Task ID was removed, so the two error rows are counted

The summary should describe what exists in Google Tasks; rows with errors exist only in the sheet.

**Prevention:** Keep the summary test, which includes a row without a Task ID.

</details>

## Experiments

1. **Tick it off in the sheet** — Set Task Sheet!F5 to Yes. Predict: Done becomes Yes for Prepare slides before the sync. What happens in Google Tasks? Expected: Prepare slides is created with status completed.
2. **No due date** — Clear Task Sheet!D4. Predict: The badges' Due is cleared in the sheet. What does Sync Status say? Expected: The task loses its due date.
3. **A different list** — Set Task Settings!B2 to Sprint 12 and B3 to Yes. Predict: Task List becomes Sprint 12 (created if missing). What happens to rows that already have a Task ID? Expected: Sprint 12 is created with the three new tasks; the three old rows say Missing in Google Tasks.
4. **Sam finishes on his phone** — Complete task-t101 in Google Tasks. Predict: Sam completes Book venue in Google Tasks. What is Done in the sheet after the sync? Expected: Done = Yes and Completed in Tasks.
5. **A new owner** — Set Task Sheet!C4 to Priya Nair. Predict: The badges move from Keiko to Priya. Which field of the task changes? Expected: Updated: notes, due; the notes name Priya.
