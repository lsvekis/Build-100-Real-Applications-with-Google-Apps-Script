# Project 84 — Guided exercises

## 1. Read the log (understand)

**Objective:** Explain one run.

**Instructions:** Run Log emails, read Interactions and Contacts, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the new rows.
2. Look at Last Contact.
3. Look at the Gmail tab's Sent.

<details><summary>Solution</summary>

4; C-102 (Ben Okafor); 0.

**Why:** Gmail is read, never changed.

</details>

## 2. A shorter horizon (modify)

**Objective:** Change when tasks appear.

**Instructions:** Set horizonDays to 2, so only follow-ups in the next two days get a task.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Farah: Scheduled 2026-03-19; Ana still gets a task.

**Hints:**

1. CRM.horizonDays.
2. 16 + 2 = 18.
3. 19 March is beyond it.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  horizonDays: 7,
```

with:

```javascript
  horizonDays: 2,
```

**Why:** One number controls how early tasks appear.

</details>

## 3. Stale contacts (build)

**Objective:** Find quiet deals.

**Instructions:** Add staleContacts(): it logs open contacts with no email in the last 10 days: Stale: C-101 Ana Silva, C-103 Keiko Sato, C-105 Farah Haddad

**Starting point:** the complete solution with the `sample` data

**Expected result:** Stale: C-101 Ana Silva, C-103 Keiko Sato, C-105 Farah Haddad

**Hints:**

1. CRM.open.
2. addDays_(new Date(), -10).
3. No Last Contact counts as stale.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function addDays_(d, days) {
```

with:

```javascript
/** Logs open contacts with no email in the last 10 days. */
function staleContacts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CRM.contactSheet).getDataRange().getValues().slice(1);
  const limit = addDays_(new Date(), -10);
  const stale = rows.filter(r => CRM.open.indexOf(r[CC.stage]) >= 0 && (!(r[CC.last] instanceof Date) || r[CC.last] < limit)).map(r => r[CC.id] + " " + r[CC.name]);
  const text = "Stale: " + (stale.length ? stale.join(", ") : "none");
  console.log(text);
  return text;
}

function addDays_(d, days) {
```

**Why:** The same data, a different question.

</details>

## 4. Test the Proposal stage (test)

**Objective:** Protect the open stages.

**Instructions:** Add a test: a Proposal contact with a follow-up on 30 March is Scheduled 2026-03-30. Verify runs your tests on the real code and on a version where Proposal is not an open stage.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. followUp_(contact("Proposal", "", new Date(2026, 2, 30)), settings, today, horizon, counts()).status.
2. Compare with "Scheduled 2026-03-30".
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a missing date counts from the last contact"
```

with:

```javascript
    test_("a proposal is still open", () => {
      assertEqual_(followUp_(contact("Proposal", "", new Date(2026, 2, 30)), settings, today, horizon, counts()).status, "Scheduled 2026-03-30");
    }),
    test_("a missing date counts from the last contact"
```

**Why:** Every stage has a test.

</details>

## 5. Reply the next day (extend)

**Objective:** React when a contact writes.

**Instructions:** In logEmails(), when the newest new message is In, set Next Follow-up to the day after it, unless the current follow-up is already earlier.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ben (wrote 14 March): Next Follow-up 15 March. Farah keeps 10 March.

**Hints:**

1. found[found.length - 1].
2. addDays_(newest.date, 1).
3. Only move it earlier.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    added += found.length;
```

with:

```javascript
    const newest = found[found.length - 1];
    if (newest.direction === "In") {
      const reply = addDays_(newest.date, 1);
      if (!(r[CC.next] instanceof Date) || reply < r[CC.next]) sh.getRange(i + 1, CC.next + 1).setValue(reply);
    }
    added += found.length;
```

**Why:** A customer who writes deserves a quick answer.

</details>

## Debugging investigations

### Every follow-up failed

Schedule follow-ups shows Error on four contacts this morning.

**Expected:** Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent.

**Actual:** Follow-ups: 0 task(s) created, 0 completed and rescheduled, 1 date(s) set, 4 error(s). Nothing was sent.

**Symptoms:**

- Closed and far-away contacts are fine
- Every contact that needs Tasks failed
- The message says Not Found (task list list-old)

**Hints:**

1. Read Settings.
2. Which list does the Tasks tab show?
3. Which contacts did not need Tasks?

<details><summary>Cause and fix</summary>

Task List ID in Settings points to a list that no longer exists

Errors are written per contact, so the cause is visible and the next run recovers.

**Prevention:** Check settings at the start of a run.

</details>

### A log that keeps growing

Interactions has every message two or three times, and grows on every run.

**Expected:** 7 rows after any number of runs

**Actual:** 9 rows after one run, 15 after two

**Symptoms:**

- Old messages appear again
- No new mail arrived
- Last Contact is correct

**Hints:**

1. Run logEmails twice.
2. What is known used for?
3. Which line drops known messages?

<details><summary>Cause and fix</summary>

The filter on known message IDs was removed, so every message found is appended again

A log needs a key, checked before every append.

**Prevention:** Test two runs in a row.

</details>

### Farah's follow-up is already overdue

Farah completed her follow-up on 12 March, but the new task is due 10 March.

**Expected:** Task due 2026-03-19

**Actual:** Task due 2026-03-10

**Symptoms:**

- The old task is completed
- A new task was created
- Its due date is in the past

**Hints:**

1. Read followUp_() for completed tasks.
2. Where does next come from?
3. What should it be based on?

<details><summary>Cause and fix</summary>

The next date is no longer recalculated from the completion date, so the old date is reused

The next step starts when the last one finished.

**Prevention:** Test a completed task.

</details>

## Experiments

1. **Ana says yes** — Set Contacts E2 to Won. Predict: Ana's stage becomes Won. Is a follow-up task created for her? Expected: C-101 Closed (Won); two tasks created.
2. **Every two weeks** — Set Settings B3 to 14. Predict: Follow-up days becomes 14. What happens to Farah after her completed task? Expected: Farah is scheduled for 26 March; Ben's task is due 23 March.
3. **George's task is done** — Mark task-c106 as completed on 15 March. Predict: George's task is completed on 15 March. When is his next follow-up? Expected: C-106: Task due 2026-03-22.
4. **Search three months** — Set searchDays to 90. Predict: searchDays becomes 90. How many new emails are logged? Expected: Luis's January email is logged too.
5. **Farah is lost** — Set Contacts E6 to Lost. Predict: Farah's stage becomes Lost. Is her contract email logged? Expected: 3 new emails for 2 contacts.
