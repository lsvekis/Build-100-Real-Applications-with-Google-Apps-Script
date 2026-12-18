# Project 48 — Guided exercises

## 1. Read the report (understand)

**Objective:** Follow a learner through the rules.

**Instructions:** Use the trace, the report and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Import and build the report.
2. Read Luis's notes.
3. Which result does Omar's sign-in get?

<details><summary>Solution</summary>

Kick-off and Formulas lab; Not on roster; her project is not handed in yet (due 20 Mar).

**Why:** Notes explain every status.

</details>

## 2. Another date style (modify)

**Objective:** Change the configuration.

**Instructions:** Show due dates as 20/03 in the notes by changing TRAIN_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Maya's note says Project due 20/03.

**Hints:**

1. Look at the top of Code.gs.
2. dateFormat.
3. dd/MM.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "d MMM",
```

with:

```javascript
  dateFormat: "dd/MM",
```

**Why:** Formats belong in configuration.

</details>

## 3. Completion by team (build)

**Objective:** Summarise the report.

**Instructions:** Add teamCompletion(). After the report it logs: Sales 2/2, Support 0/2, Finance 0/1

**Starting point:** the complete solution with the `sample` data

**Expected result:** Sales 2/2, Support 0/2, Finance 0/1

**Hints:**

1. Read Completion Report.
2. Keep teams in first-seen order.
3. Count Complete per team.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function readSettings(values) {
```

with:

```javascript
/** Logs the share of each team that is Complete. */
function teamCompletion() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TRAIN_CONFIG.reportSheet).getDataRange().getValues().slice(1);
  const teams = [];
  rows.forEach(r => { if (teams.indexOf(r[2]) < 0) teams.push(r[2]); });
  const text = teams.map(t => { const mine = rows.filter(r => r[2] === t); return t + " " + mine.filter(r => r[7] === "Complete").length + "/" + mine.length; }).join(", ");
  console.log(text);
  return text;
}

function readSettings(values) {
```

**Why:** Managers ask per team.

</details>

## 4. Test the overdue rule (test)

**Objective:** Protect learnerStatus() with a test.

**Instructions:** Add a test: with no scores, Quiz 1 (due 12 March) is overdue on 16 March and the learner is At risk. Verify runs your tests on the real code and on a version that never marks anything overdue.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. status(["S1", "S2"], {}).
2. Expect status At risk.
3. And notes starting with Quiz 1 overdue.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the average has one decimal"
```

with:

```javascript
    test_("an assignment past its due date without a score is overdue", () => {
      const s = status(["S1", "S2"], {});
      assertEqual_([s.status, s.notes], ["At risk", "Quiz 1 overdue; Project due 20 Mar"]);
    }),
    test_("the average has one decimal"
```

**Why:** Dates make rules easy to get wrong; tests fix the day.

</details>

## 5. At risk first (extend)

**Objective:** Sort the report.

**Instructions:** Write the report with At risk learners first, then In progress, Not started, Complete; keep roster order within a status.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ben and Luis first, Ana and Keiko last.

**Hints:**

1. Sort rows before writing.
2. Rank: { "At risk": 0, "In progress": 1, "Not started": 2, "Complete": 3 }.
3. Array sort is stable.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);
```

with:

```javascript
  const rank = { "At risk": 0, "In progress": 1, "Not started": 2, "Complete": 3 };
  rows.sort((a, b) => rank[a[7]] - rank[b[7]]);
  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);
```

**Why:** Put the people who need attention at the top.

</details>

## Debugging investigations

### Nobody attended the office hours

Someone retyped the Sessions sheet and the third title is now Office hour. Ana signed in to the office hours, but the log says Unknown session.

**Expected:** Imported 6 sign-in(s): 4 recorded, 1 duplicate, 1 not on roster, 0 unknown session.

**Actual:** Ran without an error, but Ana's office hours sign-in says Unknown session and the import counts 3 recorded, 1 unknown session.

**Symptoms:**

- Unknown session in the log
- Only one session is affected
- Other sign-ins are fine

**Hints:**

1. Compare the answer in the Forms tab with the Sessions sheet.
2. How is a session found?
3. Exact title, letter by letter.

<details><summary>Cause and fix</summary>

The Sessions title is Office hour but the form's choice is Office hours, and titles must match exactly

The session title links the form to the sheet. Correct the sheet, then import again; if a row was already logged as Unknown session, correct it by hand, because the log keeps what happened.

**Prevention:** Build the form's choices from the Sessions sheet, for example with the Project 41 form builder.

</details>

### Keiko attended three sessions

After a refactor of classifySignIn(), Keiko's second sign-in to the lab is Recorded and her Optional Sessions count looks wrong.

**Expected:** Keiko's second lab sign-in: Duplicate

**Actual:** Ran without an error, but both of Keiko's lab sign-ins say Recorded and the log counts 5 recorded, 0 duplicate.

**Symptoms:**

- Two Recorded rows for the same person and session
- The import log shows 0 duplicates
- The report still looks right

**Hints:**

1. What does seen contain?
2. Is it ever checked now?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The duplicate check was removed, so seen is filled but never consulted

The report hides this bug because attendance is a Set, but the log is the record and must be right. Bugs that hide are the reason for log tests.

**Prevention:** Keep the duplicate test in Tests.gs.

</details>

### Everyone is at risk

After a change to learnerStatus(), Maya is At risk with the note Project overdue, although the project is due on 20 March.

**Expected:** Maya: In progress

**Actual:** Ran without an error, but Maya and Ben are At risk with Project overdue, and Luis's Quiz 1 says due 12 Mar.

**Symptoms:**

- Future assignments are overdue
- Past ones are due
- Statuses look upside down

**Hints:**

1. Compare a.due with today for Quiz 1 and Project.
2. Which one is in the past?
3. Read the comparison.

<details><summary>Cause and fix</summary>

The comparison was flipped to a.due > today, so future assignments count as overdue

Overdue means the due date is before today.

**Prevention:** Keep the overdue test, which fixes today's date.

</details>

## Experiments

1. **A lower pass mark** — Set Training Settings!B2 to 60. Predict: Pass Score becomes 60. What is Ben's status? Expected: Ben passes Quiz 1 but still missed the Formulas lab.
2. **The lab becomes optional** — Set Sessions!D3 to No. Predict: Formulas lab is no longer required. What is Ben's Required Sessions? Expected: Ben: 1 of 1; the lab now counts as optional for those who came.
3. **Maya hands in the project** — Add Maya's project score. Predict: Maya scores 81 on the project. What is her status? Expected: Maya is Complete with an average of 79.5.
4. **Omar joins the roster** — Add Omar to the Roster. Predict: Omar is added to the roster before importing. What is his sign-in's result? Expected: His Formulas lab sign-in is recorded.
5. **Later in the week** — Clear Keiko's project score. Predict: Ana has a Project score already. If Keiko's project row is removed, what does her note say? Expected: Keiko is In progress; the project is not due yet.
