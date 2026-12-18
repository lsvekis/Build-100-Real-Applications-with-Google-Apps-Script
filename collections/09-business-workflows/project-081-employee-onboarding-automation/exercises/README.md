# Project 81 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what the workflow did.

**Instructions:** Run Onboard approved employees, read Employees, the Audit Log and the Tasks tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Complete rows that changed.
2. Read the Status column.
3. Read the Audit Log detail for E-105.

<details><summary>Solution</summary>

2; E-103 (Keiko Sato); 3.

**Why:** The sheet and the log tell the whole story.

</details>

## 2. A manager is required (modify)

**Objective:** Add a validation rule.

**Instructions:** In checkEmployee_(), after the role check, return "missing manager" when Manager is empty.

**Starting point:** the complete solution with the `larger` data

**Expected result:** E-106 Fix: missing manager; Ana is still onboarded.

**Hints:**

1. EC.manager is the column.
2. String(...).trim().
3. Keep the order: name, email, role, manager, date.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!String(r[EC.role]).trim()) return "missing role";
```

with:

```javascript
  if (!String(r[EC.role]).trim()) return "missing role";
  if (!String(r[EC.manager]).trim()) return "missing manager";
```

**Why:** Rules live in one function, so adding one is one line.

</details>

## 3. Open items (build)

**Objective:** Help HR see what is left.

**Instructions:** Add openItems(): after the sample onboarding it logs Open: E-102 Waiting for approval; E-103 Fix: invalid email

**Starting point:** the complete solution with the `sample` data

**Expected result:** Open: E-102 Waiting for approval; E-103 Fix: invalid email

**Hints:**

1. Skip rows without an ID and Complete rows.
2. ID + " " + Status.
3. join("; ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Appends one line to the Audit Log. */
```

with:

```javascript
/** Logs the employees who still need something from a person. */
function openItems() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONBOARD.employeeSheet).getDataRange().getValues().slice(1);
  const open = rows.filter(r => String(r[EC.id]).trim() && r[EC.status] !== "Complete").map(r => r[EC.id] + " " + r[EC.status]);
  const text = "Open: " + open.join("; ");
  console.log(text);
  return text;
}

/** Appends one line to the Audit Log. */
```

**Why:** A to-do list for people, built from the same sheet.

</details>

## 4. Test the role rule (test)

**Objective:** Protect a validation rule.

**Instructions:** Add a test: a row without a role gives "missing role". Verify runs your tests on the real code and on a version without the role check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. checkEmployee_(row("Lena Fischer", "lena@example.com", "", start)).
2. Compare with "missing role".
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("due dates count from the start date"
```

with:

```javascript
    test_("a missing role is reported", () => {
      assertEqual_(checkEmployee_(row("Lena Fischer", "lena@example.com", "", start)), "missing role");
    }),
    test_("due dates count from the start date"
```

**Why:** Each rule gets a test, so nobody removes it by accident.

</details>

## 5. Start dates in the past (extend)

**Objective:** Refuse late onboarding.

**Instructions:** In checkEmployee_(), return "start date has passed" when the start date is before today (midnight).

**Starting point:** the complete solution with the `sample` data

**Expected result:** A start date of 10 March 2026 gives Fix: start date has passed.

**Hints:**

1. const today = new Date(); today.setHours(0, 0, 0, 0);
2. Compare after the date-type check.
3. Complete rows are skipped anyway.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return "start date is not a date";
```

with:

```javascript
  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return "start date is not a date";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (r[EC.start] < today) return "start date has passed";
```

**Why:** A business rule written as code is checked every time.

</details>

## Debugging investigations

### Stuck at tasks

Ana and Maya both show Stopped at tasks this morning, although their folders and welcome packs exist.

**Expected:** Complete

**Actual:** Stopped at tasks: API call to tasks.tasks.list failed with error: Not Found (task list list-old). Fix it and run again; finished steps are kept.

**Symptoms:**

- The folder and document steps worked
- Both stopped at the same step
- The message says Not Found (task list list-old)

**Hints:**

1. Read Settings.
2. Which list does the Tasks tab show?
3. What does the next run do with finished steps?

<details><summary>Cause and fix</summary>

Task List ID in Settings points to a list that no longer exists

Correct the setting and run again: the stored IDs mean the folder and pack are reused and only the missing steps run.

**Prevention:** Check settings at the start of a run, or keep the list ID in a dropdown.

</details>

### Two laptop tasks for Maya

Maya's task list shows Prepare laptop and accounts twice after her onboarding finished.

**Expected:** 3 new of 4

**Actual:** 4 new of 4

**Symptoms:**

- Her first run stopped after creating one task
- The rerun created all four
- Ana is fine

**Hints:**

1. Read addTasks_().
2. What is existing used for?
3. Look at the notes of Maya's tasks.

<details><summary>Cause and fix</summary>

The check for an existing key was removed, so every checklist item is inserted again

A key stored in each task turns a retry into a no-op for what already exists.

**Prevention:** Test a rerun after a partial failure.

</details>

### Approved, but still waiting

HR approved Ben this morning, but his status still says Waiting for approval.

**Expected:** Complete

**Actual:** Waiting for approval

**Symptoms:**

- G3 shows Yes
- Other approved rows show TRUE
- No error

**Hints:**

1. Compare G3 with G2.
2. What does the code compare Approved with?
3. Is Yes the same as TRUE?

<details><summary>Cause and fix</summary>

Approved holds the text Yes, and only TRUE (a ticked checkbox) counts as approved

A strict check (=== true) is safer than guessing what Yes, Y or OK mean; a checkbox makes the right value easy to enter.

**Prevention:** Use Insert → Checkbox for the Approved column.

</details>

## Experiments

1. **Approve Ben** — Set E-102's Approved (Employees G3) to TRUE. Predict: Ben's Approved cell is set to TRUE. How many employees are onboarded? Expected: Ben is Complete and has a welcome draft.
2. **Fix Keiko's email** — Set Employees C4 to keiko.sato@example.com. Predict: Keiko's email is corrected. What is her status after the run? Expected: Keiko is onboarded.
3. **A new checklist item** — Add Meet your buddy | 1 to the Checklist. Predict: Meet your buddy (1 day after the start) is added to the Checklist. When is Ana's task due? Expected: Ana gets five tasks; Maya gets four new.
4. **A wrong task list** — Set Settings B6 to list-old. Predict: Task List ID points to a list that does not exist. What happens to Ana? Expected: Both approved employees stop at tasks; no new drafts.
5. **No manager yet** — Clear Employees E2. Predict: Ana's Manager is cleared. What does her welcome pack say? Expected: The pack says your manager; the email leaves the manager out.
