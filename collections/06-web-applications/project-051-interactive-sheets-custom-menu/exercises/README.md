# Project 51 — Guided exercises

## 1. Read the menu (understand)

**Objective:** Connect menu items to functions.

**Instructions:** Run onOpen, open the Task Tools menu in the Data tab, try the items, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at onOpen().
2. Which function does Show summary run?
3. Why is T-6 not highlighted?

<details><summary>Solution</summary>

sortByDue; it is due today, not before today; two.

**Why:** A menu item is a caption plus a function name.

</details>

## 2. Rename the menu (modify)

**Objective:** Change the configuration.

**Instructions:** Call the menu Team Tasks by changing MENU only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Team Tasks menu.

**Hints:**

1. Look at the top of Code.gs.
2. MENU.name.
3. "Team Tasks".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  name: "Task Tools",
```

with:

```javascript
  name: "Team Tasks",
```

**Why:** Captions belong in configuration.

</details>

## 3. Due today (build)

**Objective:** Write a new menu action.

**Instructions:** Add highlightDueToday(): it colours open tasks due today #fff2cc and logs "1 task(s) due today."

**Starting point:** the complete solution with the `sample` data

**Expected result:** T-6 is light yellow.

**Hints:**

1. Copy the pattern of highlightOverdue().
2. Compare due.getTime() with today_().getTime().
3. setBackground("#fff2cc") on the row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** True when a task is not done and its due date is before today. */
```

with:

```javascript
/** Colours open tasks that are due today light yellow. */
function highlightDueToday() {
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues().slice(1);
  const today = today_();
  let n = 0;
  rows.forEach((r, i) => {
    const due = r[TC.due];
    if (due instanceof Date && due.getTime() === today.getTime() && String(r[TC.status]).trim().toLowerCase() !== "done") {
      sh.getRange(i + 2, 1, 1, r.length).setBackground("#fff2cc");
      n++;
    }
  });
  console.log(n + " task(s) due today.");
  return n;
}

/** True when a task is not done and its due date is before today. */
```

**Why:** Small helpers make new menu items quick.

</details>

## 4. Test messy statuses (test)

**Objective:** Protect isOverdue() with a test.

**Instructions:** Add a test: a task with status " done " (spaces) is not overdue. Verify runs your tests on the real code and on a version that does not trim the status.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. isOverdue(row(new Date(2026, 2, 13), " done "), today).
2. Expect false.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("sorting puts dates first, earliest first"
```

with:

```javascript
    test_("a status with spaces still counts as done", () => {
      assertEqual_(isOverdue(row(new Date(2026, 2, 13), " done "), today), false);
    }),
    test_("sorting puts dates first, earliest first"
```

**Why:** Typed data is messy; tests keep the tolerance.

</details>

## 5. Reopen a task (extend)

**Objective:** Add a prompt-driven menu item.

**Instructions:** Add reopenTask() (asks for a task number and sets Status back to Open) and a menu item Reopen a task… after Mark a task done….

**Starting point:** the complete solution with the `sample` data

**Expected result:** T-4 is Open again; the menu has the item.

**Hints:**

1. Copy markTaskDone().
2. setValue("Open").
3. addItem("Reopen a task…", "reopenTask").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    .addItem("Mark a task done…", "markTaskDone")
```

with:

```javascript
    .addItem("Mark a task done…", "markTaskDone")
    .addItem("Reopen a task…", "reopenTask")
```

In `Code.gs` replace:

```javascript
/** Shows the number of open, overdue and done tasks, and open tasks per owner. */
```

with:

```javascript
/** Asks for a task number and sets that task back to Open. */
function reopenTask() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt("Reopen a task", "Task number (for example T-4):", ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const id = normalizeId(answer.getResponseText());
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues();
  const i = rows.findIndex((r, k) => k > 0 && normalizeId(r[TC.id]) === id);
  if (i < 0) { ui.alert("No task " + id + " was found."); return "not found"; }
  sh.getRange(i + 1, TC.status + 1).setValue("Open");
  return "reopened";
}

/** Shows the number of open, overdue and done tasks, and open tasks per owner. */
```

**Why:** Every menu item is a function plus one line in onOpen().

</details>

## Debugging investigations

### An overdue task stays white

Someone typed T-1's due date as 13/03/2026. It is clearly overdue, but Highlight overdue tasks skips it.

**Expected:** T-1 highlighted

**Actual:** Ran without an error, but the toast says 2 overdue task(s) and T-1 is white.

**Symptoms:**

- Only one row
- Its date is left-aligned
- Other dates work

**Hints:**

1. What does isOverdue() check first?
2. Is D2 a Date or text?
3. Look at the alignment.

<details><summary>Cause and fix</summary>

The due date is text, not a Date, so it is never compared

Dates typed in a format the spreadsheet's locale does not read stay text. Re-enter them as real dates.

**Prevention:** Add date validation to the Due column.

</details>

### The header disappeared

After a refactor of sortByDue(), the header row vanished and one task appears twice.

**Expected:** Task # in A1

**Actual:** Ran without an error, but A1 now says T-7 and the last task appears twice.

**Symptoms:**

- Header overwritten
- A duplicate last row
- Order looks right

**Hints:**

1. Which row does the data start on?
2. Look at getRange() in sortByDue().
3. Compare with the original.

<details><summary>Cause and fix</summary>

The sorted rows are written from row 1 instead of row 2, over the header

Data starts on row 2; the write must start there too.

**Prevention:** Keep a test that sorts and checks the header.

</details>

### Script function not found

After a rename, clicking Sort by due date says "Script function not found: sortByDate".

**Expected:** Sort by due date → sortByDue

**Actual:** The menu builds fine, but the item points at sortByDate, which does not exist.

**Symptoms:**

- Only one item fails
- The error names a function
- onOpen() ran without errors

**Hints:**

1. Read the error's function name.
2. Find it in onOpen().
3. Compare with the function's real name.

<details><summary>Cause and fix</summary>

The menu item names a function that does not exist

Menu items store function names as text, so a typo is only found when someone clicks.

**Prevention:** Click every menu item after changing onOpen().

</details>

## Experiments

1. **Speakers confirmed** — Set Tasks!E7 to Done. Predict: T-6 is marked Done. What does the summary start with? Expected: One fewer open task.
2. **The room was due earlier** — Set Tasks!D3 to 2026-03-14. Predict: T-2 is now due Sat 14 March. How many tasks are highlighted? Expected: T-2 is overdue too.
3. **A date for the note** — Set Tasks!D6 to 2026-03-01. Predict: T-5 gets the due date 1 March. Where does it go after sorting? Expected: T-5 is the earliest now.
4. **Website done** — Set Tasks!E8 to Done. Predict: T-7 is Done. How many tasks are highlighted? Expected: T-7 is no longer highlighted.
5. **A softer colour** — Set MENU.defaultColour to "#ffd966". Predict: The default colour becomes #ffd966. What colour is T-1? Expected: Yellow highlights.
