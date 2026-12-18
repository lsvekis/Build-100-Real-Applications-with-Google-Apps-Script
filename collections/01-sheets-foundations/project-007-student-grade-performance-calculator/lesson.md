# Project 07 — Student Grade and Performance Calculator

Calculate a weighted grade for every student from a configurable set of weights, assign letters and performance categories, flag incomplete or invalid scores, and write a grade report plus a class summary.

## Architecture

- **Read and map columns** — Columns are found by header, so their order does not matter. (input: Scores sheet; output: values + column positions by header)
- **Check each student** — Blank and invalid scores are flagged, never treated as 0. (input: One score row; output: Incomplete, Check scores or valid)
- **Weighted grade** — Σ score × weight ÷ 100, rounded once. (input: Four scores + weights; output: 93.3)
- **Letter and category** — First band reached, highest first. (input: Grade + thresholds; output: A, Excellent)
- **Report and summary** — The summary is computed from the same graded rows. (input: Rows and grades; output: Grade Report and Grade Summary)

## Code walkthrough

### 1. Find columns by header (Code.gs lines 113–121)

```javascript
function findColumns(header, names) {
  const clean = header.map(h => String(h).trim());
  const cols = {};
  names.forEach(name => {
    const index = clean.indexOf(name);
    if (index === -1) {
      throw new Error("Missing column in Scores: " + name);
    }
    cols[name] = index;
```

findColumns receives the header row and the component names from the weights (Assignments, Quizzes, Midterm, Final). It trims each header and looks up its position with indexOf. If a header is missing it throws "Missing column in Scores: Final", naming the column so the user knows exactly what to fix. The result maps each name to its index: {"Assignments":2,"Quizzes":3,"Midterm":4,"Final":5}.

- **Why:** Teachers insert and reorder columns. Looking columns up by name keeps grades correct when they do.
- **Input:** ["Student ID", "Name", "Assignments", "Quizzes", "Midterm", "Final"]
- **Output:** { Assignments: 2, Quizzes: 3, Midterm: 4, Final: 5 }
- **Watch out:** A header typed as "Final Exam" no longer matches; the error says so instead of grading with the wrong column.
- **Modify it:** Accept aliases, such as "Final Exam" for Final, with a small lookup object.

### 2. Blank or invalid scores (Code.gs lines 60–67)

```javascript
    if (list.some(score => score === "")) {
      stats.incomplete++;
      rows.push([id, row[1], "", "INC", "Incomplete"]);
      continue;
    }
    if (list.some(score => typeof score !== "number" || score < 0 || score > 100)) {
      stats.invalid++;
      rows.push([id, row[1], "", "", "Check scores"]);
```

getValues() returns "" for an empty cell. If any component is blank, the student is marked INC / Incomplete and the loop moves on with continue. Otherwise, any score that is not a number (text such as "absent" or '88) or is outside 0–100 marks the row Check scores. Neither kind of row is added to grades, so the class statistics only include students with a full set of valid scores.

- **Why:** A missing score is not a zero. Counting it as 0 would give Eli an F for work that has not been graded yet.
- **Input:** ["S05", "Eli Novak", 91, 80, "", 84]
- **Output:** ["S05", "Eli Novak", "", "INC", "Incomplete"]
- **Watch out:** A score typed with an apostrophe ('88) is text and is flagged, which surprises users (investigation 1).
- **Modify it:** Treat "EX" (excused) as a skipped component and re-weight the remaining ones.

### 3. The weighted grade (Code.gs lines 96–98)

```javascript
function weightedScore(scores, weights) {
  const total = Object.keys(weights).reduce((sum, name) => sum + scores[name] * weights[name], 0);
  return round1_(total / 100);
```

For each component name, the score is multiplied by its weight in percent and added to the running total. Ada: 95×30 + 88×20 + 92×20 + 96×30 = 9330; ÷ 100 = 93.3. round1_ rounds once, at the end, to one decimal. checkWeights() has already confirmed the weights add up to 100, so dividing by 100 is safe.

- **Why:** Weights in whole percentages keep the arithmetic exact and easy to check by hand.
- **Input:** { Assignments: 95, Quizzes: 88, Midterm: 92, Final: 96 }
- **Output:** 93.3
- **Watch out:** Rounding to whole numbers instead changes letters near a boundary: 59.5 becomes 60, a D instead of an F (exercise 2).
- **Modify it:** Add a Participation component: add its column to Scores and its weight to GRADE_CONFIG, keeping the total at 100.

### 4. Letter and performance category (Code.gs lines 102–103)

```javascript
function letterFor(grade, letters) {
  return letters.find(([min]) => grade >= min)[1];
```

letters is [[90, "A"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]]. find() checks each band from the top and returns the first one whose minimum the grade reaches: 86.1 is not ≥ 90 but is ≥ 80, so B. [1] takes the letter from the pair. PERFORMANCE then maps the letter to a category: B → On track.

- **Why:** An ordered list of thresholds replaces a chain of if/else statements and can be edited as data.
- **Input:** 86.1
- **Output:** "B" → "On track"
- **Watch out:** If the bands are listed lowest first, every grade reaches 0 first and everybody gets an F (investigation 3).
- **Modify it:** Add an A+ band: [97, "A+"] first, and PERFORMANCE["A+"] = "Excellent".

### 5. Class summary from the graded rows (Code.gs lines 79–90)

```javascript
  const average = grades.length ? round1_(grades.reduce((a, b) => a + b, 0) / grades.length) : "";
  stats.average = average;
  const summary = [
    ["Students", stats.students],
    ["Graded", stats.graded],
    ["Class average", average],
    ["Highest", grades.length ? Math.max(...grades) : ""],
    ["Lowest", grades.length ? Math.min(...grades) : ""],
    ["At risk", rows.filter(r => r[4] === "At risk").length],
    ["Incomplete", stats.incomplete],
    ["Check scores", stats.invalid]
  ].concat(config.letters.map(([min, letter]) => ["Letter " + letter, letterCounts[letter]]));
```

grades holds only the valid, complete grades. The average divides by grades.length (4), not by the number of students (5), and is blank when nobody is graded. Highest and lowest use Math.max/min with the spread operator. At risk is counted from the report rows, and the letter distribution comes from letterCounts, filled in the same loop. Because everything is calculated from one pass, the summary always matches the report.

- **Why:** A summary that is recalculated separately can disagree with the report; one source of truth avoids that.
- **Input:** grades [93.3, 76.6, 59.5, 86.1]
- **Output:** Class average 78.9, Highest 93.3, Lowest 59.5
- **Watch out:** Dividing by the number of students counts incomplete students as 0 and lowers the average (investigation 2).
- **Modify it:** Add a Median row: sort a copy of grades and take the middle value.

## Guided build

1. **Load the scores** — Open the Data tab and click Load Sample Data. Expected: A Scores sheet with 6 rows. Checkpoint: Scores is loaded
2. **Read and find the columns** — Read Scores and find each weighted column by its header. Click Check Step. Expected: 5 students; columns {"Assignments":2,…,"Final":5}. A renamed header stops the run. Checkpoint: Columns are found by header
3. **Calculate weighted grades** — Check the weights, flag blank or invalid scores and calculate each weighted grade. Click Check Step. Expected: Ada 93.3, Ben 76.6, Chen 59.5, Dana 86.1; Eli INC. Checkpoint: Weighted grades are correct
4. **Add letters and categories** — Add letterFor() and the PERFORMANCE category. Click Check Step. Expected: Chen 59.5 F At risk; Dana 86.1 B On track. Checkpoint: Letters and categories are correct
5. **Write the report and summary** — Write Grade Report and Grade Summary. Click Check Step (it runs twice). Expected: Both tables match; Scores is unchanged. Checkpoint: Report and summary match

## Reflection

- Which grading rule in your course would you move into configuration first?
- How would you explain the difference between INC and F to a student?
- Who should approve a change to the letter thresholds?
- What would you check before sharing a Grade Report with students?
- Where could rounding rules cause a dispute?

