# Project 07 — Questions and answers

## 1. Why is a blank score marked Incomplete instead of counted as 0?

_concept · mc_

- A) A blank means not graded yet; 0 would give the student a false failing grade
- B) Apps Script cannot read blank cells
- C) Blank cells are text
- D) It is faster

**Answer:** A) A blank means not graded yet; 0 would give the student a false failing grade

**Explanation:** Missing and zero mean different things and lead to different actions.

**Common misreading:** getValues() returns "" for blanks, not 0, so the code can tell them apart.

**Related concept:** Missing vs zero · code section `h2`

## 2. Why are the weights and letter thresholds kept in GRADE_CONFIG?

_concept · mc_

- A) They are policy that changes; keeping them as data makes changes safe and visible
- B) Apps Script requires it
- C) Constants run faster
- D) So they can be hidden

**Answer:** A) They are policy that changes; keeping them as data makes changes safe and visible

**Explanation:** A course can change its weighting without anyone editing the calculation.

**Common misreading:** Configuration still needs validation, which is why checkWeights() exists.

**Related concept:** Configuration · code section `h3`

## 3. What does letters.find(([min]) => grade >= min) return for grade 76.6?

_method · mc_

- A) [70, "C"]
- B) "C"
- C) [60, "D"]
- D) 2

**Answer:** A) [70, "C"]

**Explanation:** find() returns the whole matching element, the pair [70, "C"]; [1] then takes the letter.

**Common misreading:** find() returns the element, not its index (that is findIndex).

**Related concept:** Array.find · code section `h4`

## 4. What does header.indexOf("Final") return if the header says "Final Exam"?

_method · mc_

- A) −1
- B) 5
- C) 0
- D) undefined

**Answer:** A) −1

**Explanation:** indexOf needs an exact match; −1 means not found, and findColumns throws.

**Common misreading:** indexOf on an array compares whole elements, not substrings.

**Related concept:** Header lookup · code section `h1`

## 5. Scores 80, 80, 80, 80 with weights 30/20/20/30. What is the weighted grade?

_prediction · predict_

**Answer:** 80

**Explanation:** Equal scores give the same weighted grade, whatever the weights.

**Common misreading:** Weights only matter when scores differ.

**Related concept:** Weighted average · code section `h3`

## 6. How many students are included in the class average for the sample data?

_prediction · predict_

**Answer:** 4

**Explanation:** Eli is incomplete and excluded.

**Common misreading:** The average is over graded students, not all students.

**Related concept:** Aggregation · code section `h5`

## 7. The run stops with "Weights must add up to 100 (now 110)." What should you check?

_debugging · error_

- A) GRADE_CONFIG.weights: one weight is 10 too high
- B) The Scores sheet
- C) The letter thresholds
- D) The Grade Report sheet

**Answer:** A) GRADE_CONFIG.weights: one weight is 10 too high

**Explanation:** checkWeights() sums the configured weights before anything else runs.

**Common misreading:** The scores themselves are not involved in this error.

**Related concept:** Configuration validation · code section `h3`

## 8. Why does the summary use the grades array built in the same loop as the report rows?

_architecture · mc_

- A) One pass means the report and summary can never disagree
- B) Arrays are faster than sheets
- C) The summary has no other source
- D) To save memory

**Answer:** A) One pass means the report and summary can never disagree

**Explanation:** Calculating both from the same data keeps one source of truth.

**Common misreading:** Reading Grade Report back to summarize it would work, but adds a dependency on its layout.

**Related concept:** Single source of truth · code section `h5`

## 9. Complete the configuration to make Final worth 40% and Assignments 20%: weights: { Assignments: ____, Quizzes: 20, Midterm: 20, Final: 40 }

_modification · complete_

**Answer:** 20

**Explanation:** The total must stay at 100.

**Common misreading:** Changing one weight always means changing another.

**Related concept:** Weights · code section `h3`

## 10. Where else could a weighted score with threshold bands be useful?

_transfer · short_

**Answer:** Supplier or vendor scoring, job candidate evaluation, project prioritization, risk ratings, customer health scores, grant application reviews.

**Explanation:** Any decision based on several criteria of different importance fits this pattern.

**Common misreading:** The pattern is not specific to education.

**Related concept:** Pattern transfer · code section `h4`

**Self-assessment rubric:**

- Names a scoring use outside grades
- Identifies the criteria and their weights
- Identifies the bands or categories

