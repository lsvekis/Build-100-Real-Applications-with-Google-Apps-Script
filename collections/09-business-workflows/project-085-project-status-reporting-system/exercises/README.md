# Project 85 — Guided exercises

## 1. Read the health (understand)

**Objective:** Explain one run.

**Instructions:** Run Update health, read the Projects sheet, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at column J.
2. Column G is the next milestone.
3. Count At risk.

<details><summary>Solution</summary>

P-2 Office move; Visual design; 1.

**Why:** The rules, not a person, decide the colour.

</details>

## 2. Report on Fridays (modify)

**Objective:** Change the schedule.

**Instructions:** Make the weekly trigger run on Friday instead of Monday, then run Install weekly trigger.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A weeklyRun trigger on FRIDAY.

**Hints:**

1. PM.reportDay.
2. ScriptApp.WeekDay.FRIDAY.
3. Only one trigger is installed.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  reportDay: "MONDAY",
```

with:

```javascript
  reportDay: "FRIDAY",
```

**Why:** Settings belong in one place.

</details>

## 3. Needs attention (build)

**Objective:** Answer a manager's question.

**Instructions:** Add attentionList(): it logs the projects that are Overdue or At risk with their owners: Needs attention: P-2 Office move (Overdue, Omar Haddad), P-3 Payroll system upgrade (At risk, Lena Park)

**Starting point:** the complete solution with the `sample` data

**Expected result:** Needs attention: P-2 Office move (Overdue, Omar Haddad), P-3 Payroll system upgrade (At risk, Lena Park)

**Hints:**

1. readProjects_(ss, new Date()).projects.
2. Filter on p.health.
3. p.id + " " + p.name + " (" + p.health + ", " + p.owner + ")".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function countHealth_(projects) {
```

with:

```javascript
/** Logs the projects that are overdue or at risk, with their owners. */
function attentionList() {
  const projects = readProjects_(SpreadsheetApp.getActiveSpreadsheet(), new Date()).projects;
  const list = projects.filter(p => p.health === "Overdue" || p.health === "At risk").map(p => p.id + " " + p.name + " (" + p.health + ", " + p.owner + ")");
  const text = "Needs attention: " + (list.length ? list.join(", ") : "none");
  console.log(text);
  return text;
}

function countHealth_(projects) {
```

**Why:** The same data answers a new question.

</details>

## 4. Complete beats late (test)

**Objective:** Protect the rule order.

**Instructions:** Add a test: a project whose due date has passed but whose milestones are all completed is Complete. Verify runs your tests on the real code and on a version that checks Overdue before Complete.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. stats_([ms("A", day(2), day(2))], today) is 100%.
2. project("Active", day(10)) is past due.
3. Expect "Complete".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("on hold wins over everything"
```

with:

```javascript
    test_("complete beats a passed due date", () => {
      assertEqual_(health_(project("Active", day(10)), stats_([ms("A", day(2), day(2))], today), today), "Complete");
    }),
    test_("on hold wins over everything"
```

**Why:** When order is the policy, test the order.

</details>

## 5. What got done (extend)

**Objective:** Report progress, not only problems.

**Instructions:** Add a "Completed in the last 7 days" section to the weekly report, after the two lists, with one line per milestone completed since a week ago: <Project>: <Milestone> (<completed day>).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Office move: Book movers (2026-03-09), Annual report: Review (2026-03-12), Annual report: Print (2026-03-13).

**Hints:**

1. dayKey_(addDays_(today, -7)).
2. p.milestones has completed dates.
3. Reuse section_().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
```

with:

```javascript
  const since = dayKey_(addDays_(today, -7));
  const recent = [];
  projects.forEach(p => p.milestones.forEach(m => {
    if (m.completed instanceof Date && dayKey_(m.completed) >= since) recent.push(p.name + ": " + m.name + " (" + dayKey_(m.completed) + ")");
  }));
  section_(body, "Completed in the last 7 days", recent);
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
```

**Why:** A report that only lists problems is read less.

</details>

## Debugging investigations

### No report this Monday

The weekly run failed this morning with "Reports folder not found". Someone reorganized Drive last week.

**Expected:** Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent.

**Actual:** Reports folder not found: check Reports Folder ID on the Settings sheet. Nothing was created.

**Symptoms:**

- Health was updated
- No new document anywhere in Drive
- Report Log has no row for this week

**Hints:**

1. Read Settings.
2. Which folders does the Drive tab show?
3. Was anything half-created?

<details><summary>Cause and fix</summary>

Reports Folder ID points to a folder that no longer exists

Because the folder is checked first, the failed run left nothing behind and the next run simply works.

**Prevention:** Check every resource before creating anything.

</details>

### Three reports for one week

The Status reports folder has three copies of this week's report.

**Expected:** One report per week

**Actual:** A new report on every run

**Symptoms:**

- The copies are identical
- Report Log has a row per copy
- Someone clicked the menu after the trigger ran

**Hints:**

1. Run weeklyReport twice.
2. What is the log for?
3. Read the line after the filter.

<details><summary>Cause and fix</summary>

The check on Report Log was disabled, so every run creates a report

An idempotency key is only useful if it is checked.

**Prevention:** Test two runs in a row.

</details>

### Launch is next?

The report says Website redesign's next milestone is Launch on 30 April, but Visual design is due this Friday.

**Expected:** Visual design (2026-03-20)

**Actual:** Launch (2026-04-30)

**Symptoms:**

- Launch is listed above Visual design in Milestones
- Other projects look right
- The due dates are correct

**Hints:**

1. Look at the order of P-1's rows.
2. How is the next milestone chosen?
3. Read stats_().

<details><summary>Cause and fix</summary>

Open milestones are not sorted by due day, so the first row wins

Never rely on row order for meaning.

**Prevention:** Put rows out of order in test data.

</details>

## Experiments

1. **The migration is done** — Set Milestones D11 to 2026-03-13. Predict: Data migration is completed on 13 March. What is Payroll system upgrade's health? Expected: P-3 On track, 50%.
2. **A new move date** — Set Projects D3 to 2026-03-27. Predict: Office move's due date moves to 27 March. What is its health? Expected: P-2 At risk: Move day is still overdue.
3. **Back from hold** — Set Projects E6 to Active. Predict: Partner portal becomes Active again. What is its health? Expected: P-5 At risk: Requirements was due 10 March.
4. **Look two weeks ahead** — Set horizonDays to 14. Predict: horizonDays becomes 14. How many milestones are due in the report's window? Expected: Visual design and Content ready.
5. **This week is already logged** — Set Report Log A2 to 2026-03-16. Predict: Someone typed 2026-03-16 over last week's Report Log row. What does the report do? Expected: Status report 2026-03-16 already exists (doc-report-0309).
