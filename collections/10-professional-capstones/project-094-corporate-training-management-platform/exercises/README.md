# Project 94 — Guided exercises

## 1. Read the run (understand)

**Objective:** Explain what each step did.

**Instructions:** Run gradeAssessments, nightly and scheduleSessions, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the execution log.
2. Read the Status column.
3. Read the Event ID column.

<details><summary>Solution</summary>

4; S-4; 75.

**Why:** Each step records what it did, so the next run knows.

</details>

## 2. An ISO date on certificates (modify)

**Objective:** Change the certificate.

**Instructions:** Change the date on certificates to the yyyy-MM-dd format (2026-03-16).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ana's certificate says 2026-03-16.

**Hints:**

1. Find {{Date}}.
2. Utilities.formatDate's last argument.
3. yyyy-MM-dd.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
Session.getScriptTimeZone(), "d MMMM yyyy")
```

with:

```javascript
Session.getScriptTimeZone(), "yyyy-MM-dd")
```

**Why:** One format string controls the date.

</details>

## 3. Who is at risk? (build)

**Objective:** Use the statuses.

**Instructions:** Add atRisk(): after the nightly job it logs At risk: Ben Okafor (SEC), Dev Patel (SEC)

**Starting point:** the complete solution with the `sample` data

**Expected result:** At risk: Ben Okafor (SEC), Dev Patel (SEC)

**Hints:**

1. Read Enrolments.
2. Status starts with In progress.
3. Join name (course).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs the enrolments that are still in progress. */
function atRisk() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TRAIN.enrolSheet).getDataRange().getValues().slice(1);
  const names = rows.filter(r => String(r[EN.status]).indexOf("In progress") === 0).map(r => r[EN.name] + " (" + r[EN.course] + ")");
  const text = "At risk: " + (names.length ? names.join(", ") : "nobody");
  console.log(text);
  return names.length;
}

function onOpen() {
```

**Why:** A short list for the coordinator's weekly check.

</details>

## 4. Test the exact pass mark (test)

**Objective:** Protect the boundary.

**Instructions:** Add a test: status_(2, 2, 80, 80) is Complete. Verify runs your tests on the real code and on a version that uses <= instead of <.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy a status_ test.
2. Score equal to the pass mark.
3. Expect Complete.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("all sessions and a high score are Complete"
```

with:

```javascript
    test_("exactly the pass mark is Complete", () => {
      assertEqual_(status_(2, 2, 80, 80), "Complete");
    }),
    test_("all sessions and a high score are Complete"
```

**Why:** Boundaries are where off-by-one mistakes hide.

</details>

## 5. Attendance in the report (extend)

**Objective:** Add a measure.

**Instructions:** Add an Attendance % column to the Report: the sessions attended by the course's enrolments as a percentage of the sessions they need, rounded. SEC is 63.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Report H1 Attendance %, H2 63, H3 100.

**Hints:**

1. Add the header.
2. Sum EN.attended for the course.
3. Divide by enrolments × sessions required.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Not passed", "Average best score"]];
```

with:

```javascript
"Not passed", "Average best score", "Attendance %"]];
```

In `Code.gs` replace:

```javascript
    out.push([id, courses[id].title, mine.length, count("Complete"), count("In progress"), count("Not passed"), avg]);
```

with:

```javascript
    const need = mine.length * courses[id].sessions;
    const att = need ? Math.round(mine.reduce((s, r) => s + (Number(r[EN.attended]) || 0), 0) / need * 100) : "";
    out.push([id, courses[id].title, mine.length, count("Complete"), count("In progress"), count("Not passed"), avg, att]);
```

**Why:** The report grows with one column and one calculation.

</details>

## Debugging investigations

### 80% is not a number

Grade assessments stopped with an error after someone edited the Courses sheet.

**Expected:** Assessments: 4 graded, 1 already graded, 1 to check.

**Actual:** Courses: SEC has the pass mark 80%. Use a number from 1 to 100.

**Symptoms:**

- Nothing was added to Scores
- Courses D2 shows 80%
- The message names SEC

**Hints:**

1. Read the message.
2. Look at Courses D2.
3. What does Number("80%") give?

<details><summary>Cause and fix</summary>

The pass mark was typed as text with a % sign, so it is not a number from 1 to 100

Type 80 in a cell formatted as a number. The check stops the run before any response is graded with a wrong pass mark.

**Prevention:** Check configuration first and stop with a message that names the cell.

</details>

### Ana is still waiting

Ana passed with 100% yesterday, but her status says In progress: assessment not taken.

**Expected:** Ana: Complete

**Actual:** Ana: In progress: assessment not taken

**Symptoms:**

- Scores has Ana's row with 100
- The email there is Ana.Silva@riverside.example
- Maya, who typed in lower case, is Complete

**Hints:**

1. Compare the emails in Scores and Enrolments.
2. How is the key built?
3. Which side is lower-cased?

<details><summary>Cause and fix</summary>

The form email is no longer lower-cased, so Ana.Silva@… does not match ana.silva@…

People type emails in any case. Normalise before you compare or store.

**Prevention:** Lower-case and trim every email in one place, and test a capitalised one.

</details>

### Two certificates for Maya

Yesterday's certificate run stopped halfway. After running it again, Maya has two certificate files.

**Expected:** One Certificate SHE Maya Chen

**Actual:** Two files named Certificate SHE Maya Chen

**Symptoms:**

- One copy still shows {{Name}}
- Maya's Certificate ID is the newer file
- Ana is not touched

**Hints:**

1. What did the stopped run leave behind?
2. What does the code do before copying?
3. Which call finds a file by name?

<details><summary>Cause and fix</summary>

The code always copies the template instead of reusing the copy the stopped run left

Between copying and writing the ID there is a gap. Looking for the file by name closes it. Delete the extra file yourself after checking it.

**Prevention:** Make every step that creates something find its earlier result first.

</details>

## Experiments

1. **A lower pass mark** — Set Courses D2 to 75. Predict: The SEC pass mark becomes 75. What is Keiko's status after the nightly job? Expected: Keiko's best score of 75 now passes.
2. **Ben attends part 2** — Set Attendance C6 to TRUE. Predict: Ben is marked present at S-2. What does his status say? Expected: Ben has every session but no score.
3. **The answer key changes** — Set Answer Key C3 to At least 8 characters. Predict: The password answer becomes At least 8 characters. What happens to Ana? Expected: Ana now has 3 of 4 right.
4. **Fix S-5's times** — Set Sessions E6 to 2026-03-25 14:00. Predict: S-5 ends at 14:00 instead of 10:00. Which Event ID does it get? Expected: S-4 and S-5 are scheduled, nobody is invited.
5. **Dev attends part 1** — Add an Attendance row: S-1, dev.patel@riverside.example, TRUE. Predict: Dev is added as present at S-1. What does his status say? Expected: Dev has one of two sessions.
