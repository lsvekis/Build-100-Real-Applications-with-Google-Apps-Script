# Project 48 — Questions and answers

## 1. Why is the Attendance Log appended to instead of rebuilt?

_concept · mc_

- A) It is the record of who came, including corrections; rebuilding from the form would lose them
- B) Appending is required
- C) The form deletes responses
- D) It is faster

**Answer:** A) It is the record of who came, including corrections; rebuilding from the form would lose them

**Explanation:** Logs are records.

**Common misreading:** The report is the rebuilt part.

**Related concept:** Append-only logs · code section `h1`

## 2. Why are sign-ins from people not on the roster logged at all?

_concept · mc_

- A) So the trainer can see them and decide, without counting them as attendance
- B) To send them email
- C) Forms requires it
- D) By mistake

**Answer:** A) So the trainer can see them and decide, without counting them as attendance

**Explanation:** Keep evidence, count carefully.

**Common misreading:** Not on roster is not an error.

**Related concept:** Classification · code section `h2`

## 3. Which value keeps each response from being imported twice?

_method · mc_

- A) response.getId()
- B) response.getTimestamp()
- C) The email
- D) The row number

**Answer:** A) response.getId()

**Explanation:** Unique per submission.

**Common misreading:** Two people can sign in at the same minute.

**Related concept:** Natural keys · code section `h1`

## 4. How are all new log rows written?

_method · mc_

- A) One setValues() call starting at getLastRow() + 1
- B) appendRow() for each row
- C) setValue() per cell
- D) insertRows()

**Answer:** A) One setValues() call starting at getLastRow() + 1

**Explanation:** One call is fast.

**Common misreading:** appendRow() in a loop is slower.

**Related concept:** Batch writes · code section `h1`

## 5. Today is 16 March. An assignment is due 20 March and has no score. Is the learner at risk because of it? (yes or no)

_prediction · predict_

**Answer:** no

**Explanation:** Not due yet.

**Common misreading:** Due later is not overdue.

**Related concept:** Due dates · code section `h4`

## 6. Scores 92 and 85. What is the average shown?

_prediction · predict_

**Answer:** 88.5

**Explanation:** One decimal.

**Common misreading:** Not 88.

**Related concept:** Rounding · code section `h4`

## 7. A sign-in says Unknown session. What do you check first?

_debugging · mc_

- A) Whether the form's choice matches a title in the Sessions sheet exactly
- B) The pass score
- C) The roster
- D) Gmail

**Answer:** A) Whether the form's choice matches a title in the Sessions sheet exactly

**Explanation:** Titles link them.

**Common misreading:** Spaces and plurals count.

**Related concept:** Debugging · code section `h1`

## 8. Why is learnerStatus() a separate function with plain inputs?

_architecture · mc_

- A) The rules can be tested with made-up learners without any sheets or forms
- B) Apps Script requires it
- C) To make it slower
- D) To hide it

**Answer:** A) The rules can be tested with made-up learners without any sheets or forms

**Explanation:** Pure rules are testable.

**Common misreading:** Tests.gs uses it directly.

**Related concept:** Testable design · code section `h4`

## 9. Complete the duplicate key: const key = email + "|" + ____;

_modification · complete_

**Answer:** session.code

**Explanation:** Person and session.

**Common misreading:** Email alone would block other sessions.

**Related concept:** Composite keys · code section `h2`

## 10. What else could you track like this?

_transfer · short_

**Answer:** Compliance training, volunteer hours, course modules, certifications, safety briefings.

**Explanation:** Evidence plus rules.

**Common misreading:** It is not only for training.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the evidence (sign-ins, scores)
- Names the completion rule
- Says who acts on At risk

