# Project 07 — Guided exercises

## 1. Read the calculator (understand)

**Objective:** Follow the calculation for the sample data.

**Instructions:** Use the trace and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at Ada's row in Grade Report.
2. Which cell in Eli's row is empty?
3. Where do the 30, 20, 20, 30 live?

<details><summary>Solution</summary>

93.3; his midterm score is blank; GRADE_CONFIG.weights.

**Why:** The trace shows the arithmetic for every student.

</details>

## 2. Report whole-number grades (modify)

**Objective:** Change a rounding rule and see its effect.

**Instructions:** The school reports whole numbers. Change weightedScore so the grade is rounded to the nearest whole number.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ada 93, Chen 60 and now a D.

**Hints:**

1. Find the return line in weightedScore.
2. Math.round(total / 100).
3. Watch what happens to Chen's letter.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return round1_(total / 100);
```

with:

```javascript
  return Math.round(total / 100);
```

**Why:** Rounding rules change letters near boundaries. Decide them on purpose and write them down.

</details>

## 3. Show the weakest component (build)

**Objective:** Add a new output column.

**Instructions:** Add a Weakest column (F) naming the component with the lowest score for each graded student, blank otherwise.

**Starting point:** the complete solution with the `sample` data

**Expected result:** F1 Weakest; Ada Quizzes, Ben Midterm, Chen Quizzes, Dana Midterm, Eli blank.

**Hints:**

1. names.reduce((a, b) => scores[b] < scores[a] ? b : a) finds the lowest.
2. Push it as a sixth value for graded rows and "" for the other two kinds.
3. Add "Weakest" to the header row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      rows.push([id, row[1], "", "INC", "Incomplete"]);
```

with:

```javascript
      rows.push([id, row[1], "", "INC", "Incomplete", ""]);
```

In `Code.gs` replace:

```javascript
      rows.push([id, row[1], "", "", "Check scores"]);
```

with:

```javascript
      rows.push([id, row[1], "", "", "Check scores", ""]);
```

In `Code.gs` replace:

```javascript
    rows.push([id, row[1], grade, letter, PERFORMANCE[letter]]);
```

with:

```javascript
    const weakest = names.reduce((a, b) => scores[b] < scores[a] ? b : a);
    rows.push([id, row[1], grade, letter, PERFORMANCE[letter], weakest]);
```

In `Code.gs` replace:

```javascript
"Letter", "Performance"]]
```

with:

```javascript
"Letter", "Performance", "Weakest"]]
```

**Why:** Every row must have the same number of columns, including the flagged ones, or setValues() rejects the table.

</details>

## 4. Test the exact boundary (test)

**Objective:** Protect the ≥ comparison.

**Instructions:** Add a test: a grade of exactly 90 is an A and 89.9 is a B. Verify runs your tests on the real code and on a version that uses > instead of ≥.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the letter thresholds test.
2. assertEqual_([letterFor(90, GRADE_CONFIG.letters), letterFor(89.9, GRADE_CONFIG.letters)], ["A", "B"]);
3. The broken version gives B for 90.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a blank score marks the student incomplete"
```

with:

```javascript
    test_("exact boundary is inclusive", () => {
      assertEqual_([letterFor(90, GRADE_CONFIG.letters), letterFor(89.9, GRADE_CONFIG.letters)], ["A", "B"]);
    }),
    test_("a blank score marks the student incomplete"
```

**Why:** Boundary values are where grading disputes happen. A test pins the rule down.

</details>

## 5. Rank the class (extend)

**Objective:** Reuse gradeStudents() for a second view.

**Instructions:** Add rankStudents(): write Rank | Name | Grade to a Ranking sheet for graded students only, highest grade first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 1 Ada 93.3, 2 Dana 86.1, 3 Ben 76.6, 4 Chen 59.5.

**Hints:**

1. gradeStudents(values, GRADE_CONFIG).rows gives the report rows.
2. filter(row => row[2] !== "") keeps graded students.
3. sort((a, b) => b[2] - a[2]) sorts highest first; map((row, i) => [i + 1, …]).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Weighted grade out of 100, rounded to one decimal. */
```

with:

```javascript
/** Writes graded students from highest to lowest grade with their rank. */
function rankStudents() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = ss.getSheetByName(GRADE_CONFIG.scoresSheet).getDataRange().getValues();
  const graded = gradeStudents(values, GRADE_CONFIG).rows
    .filter(row => row[2] !== "")
    .sort((a, b) => b[2] - a[2]);
  const output = [["Rank", "Name", "Grade"]].concat(graded.map((row, i) => [i + 1, row[1], row[2]]));
  writeTable_(ss, "Ranking", output);
}

/** Weighted grade out of 100, rounded to one decimal. */
```

**Why:** The pure calculation makes a second report a few lines long, and it always agrees with the first.

</details>

## Debugging investigations

### A strong student flagged as Check scores

Dana's report says Check scores, but all four of her scores look normal in the sheet. Nobody changed the code.

**Expected:** Dana 86.1 B On track.

**Actual:** Ran without an error, but Dana shows Check scores and the log says invalid 1.

**Symptoms:**

- Only Dana is affected.
- Scores!C5 looks like 88.
- The cell is left-aligned in a real sheet.

**Hints:**

1. Which check produces Check scores?
2. typeof score !== "number"…
3. The cell holds the text '88, not the number 88.

<details><summary>Cause and fix</summary>

The score in C5 is stored as text, so typeof score !== "number" flags it

Text that looks like a number is a common import problem. Flagging it is safer than guessing.

**Prevention:** Add data validation (number between 0 and 100) to the score columns, and check the Check scores count after each import.

</details>

### The class average is too low

The head of department says the class average of 63.1 cannot be right: the four graded students all have grades between 59.5 and 93.3.

**Expected:** Class average 78.9.

**Actual:** Ran without an error, but Grade Summary shows a class average of 63.1.

**Symptoms:**

- Every student's grade is correct.
- 63.1 × 5 = 315.5, the sum of the four grades.
- The average is lower than the lowest-but-one grade.

**Hints:**

1. Add the four grades: 315.5.
2. 315.5 ÷ 4 = 78.9; 315.5 ÷ 5 = 63.1.
3. What is the average divided by?

<details><summary>Cause and fix</summary>

The average divides by all students, so Eli counts as 0

The incomplete student was excluded from the sum but not from the count. Aggregates must use the same set of rows for both.

**Prevention:** Keep an expected summary for the sample data, and divide by the length of the array you summed.

</details>

### Everybody failed

After someone tidied up the configuration, every student is shown as F, even Ada with 93.3. The grades themselves are right.

**Expected:** A, C, F, B and INC.

**Actual:** Ran without an error, but every graded student has letter F and category At risk.

**Symptoms:**

- Weighted grades are correct.
- All letters are F.
- The letter list in GRADE_CONFIG is now in ascending order.

**Hints:**

1. find() returns the first match.
2. Is 93.3 ≥ 0?
3. Which band does find() check first now?

<details><summary>Cause and fix</summary>

The bands are listed lowest first, and every grade is ≥ 0, so find() always stops at F

find() depends on order. The comment in the configuration says "highest first" for a reason.

**Prevention:** Sort the bands in code (letters.slice().sort((a, b) => b[0] - a[0])) or test the thresholds, as Tests.gs does.

</details>

## Experiments

1. **Re-weight the final exam** — Edit GRADE_CONFIG.weights. Predict: Change the weights to Assignments 20, Quizzes 20, Midterm 20, Final 40. What is Ada's grade? Expected: Ada 93.4, Ben 76.2, Chen 59.4, Dana 85.8.
2. **Enter a missing score** — Set Scores!E6 to 85. Predict: Eli's midterm is graded: 85. What letter does Eli get? Expected: Eli 85.5 B On track; 5 graded students.
3. **Move a letter boundary** — Edit GRADE_CONFIG.letters: [87, "B"]. Predict: Raise the B threshold from 80 to 87. What letter does Dana (86.1) get? Expected: Dana C On track; Letter B count 0.
4. **Break the weights on purpose** — Edit GRADE_CONFIG.weights: Midterm: 10. Predict: Lower the Midterm weight to 10 without changing the others. What happens? Expected: Exception: Weights must add up to 100 (now 90).
5. **Improve one score** — Set Scores!F4 to 75. Predict: Chen retakes the final and scores 75 instead of 61. What letter does Chen get? Expected: Chen 63.7 D, still At risk.
