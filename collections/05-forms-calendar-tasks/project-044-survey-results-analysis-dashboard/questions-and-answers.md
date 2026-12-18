# Project 44 — Questions and answers

## 1. Why are blank answers removed before averaging?

_concept · mc_

- A) Number("") is 0, so unanswered optional questions would score badly
- B) Blanks are errors
- C) Forms does not allow blanks
- D) To save time

**Answer:** A) Number("") is 0, so unanswered optional questions would score badly

**Explanation:** Missing is not zero.

**Common misreading:** A blank is not a low rating.

**Related concept:** Missing values · code section `h2`

## 2. Why does the dashboard flag Too few responses?

_concept · mc_

- A) A result from very few people is unreliable and should not be compared as if it were solid
- B) Google Forms needs it
- C) To hide bad results
- D) It makes the sheet shorter

**Answer:** A) A result from very few people is unreliable and should not be compared as if it were solid

**Explanation:** Sample size.

**Common misreading:** 2.5 from two people is not the same evidence as 2.5 from eight.

**Related concept:** Reliability · code section `h3`

## 3. How does the script find the highest point of a rating scale?

_method · mc_

- A) item.asScaleItem().getUpperBound()
- B) item.getMax()
- C) Assume 5
- D) response.getScore()

**Answer:** A) item.asScaleItem().getUpperBound()

**Explanation:** Read it from the form.

**Common misreading:** Not every scale is 1–5.

**Related concept:** Scale items · code section `h1`

## 4. What does ItemResponse.getResponse() return for a checkbox question?

_method · mc_

- A) An array of the chosen options
- B) One string with commas
- C) A number
- D) A Choice object

**Answer:** A) An array of the chosen options

**Explanation:** A String[].

**Common misreading:** Scales and choices return a string; checkboxes a list.

**Related concept:** Response types · code section `h2`

## 5. Scale 1–5, answers 5, 4, 3, 2. What is the Top-2 %?

_prediction · predict_

**Answer:** 50

**Explanation:** 4 and 5 are the top two: 2 of 4.

**Common misreading:** Not 25: 4 counts too.

**Related concept:** Top box · code section `h2`

## 6. Minimum Responses is 3 and a category has 2 scored answers averaging 4.5. What is its status?

_prediction · predict_

**Answer:** Too few responses

**Explanation:** The count is checked first.

**Common misreading:** Not Strong.

**Related concept:** Thresholds · code section `h3`

## 7. A category's score jumps after someone edits the form. What do you check first?

_debugging · mc_

- A) Whether a question title changed and now shows as Missing
- B) The Gmail drafts
- C) The time zone
- D) Minimum Responses

**Answer:** A) Whether a question title changed and now shows as Missing

**Explanation:** Titles are the contract.

**Common misreading:** The log names unmapped questions.

**Related concept:** Debugging · code section `h1`

## 8. Why are the dashboard sheets cleared and rewritten on every run?

_architecture · mc_

- A) They only hold results derived from the form, which is the source of truth
- B) To save storage
- C) setValues() requires it
- D) To send a notification

**Answer:** A) They only hold results derived from the form, which is the source of truth

**Explanation:** Derived data.

**Common misreading:** Never type notes into a rebuilt sheet.

**Related concept:** Derived data · code section `h4`

## 9. Complete the top-box filter: scores.filter(s => s > upper - ____)

_modification · complete_

**Answer:** SURVEY_CONFIG.topBox

**Explanation:** Above upper - 2 means the top two points.

**Common misreading:** >= upper - 2 would include three points.

**Related concept:** Comparisons · code section `h2`

## 10. What other data could you summarise by category like this?

_transfer · short_

**Answer:** Course evaluations, customer satisfaction, employee engagement, audit checklists, product ratings.

**Explanation:** Any rated data with groups.

**Common misreading:** It is not only for workshops.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a rating source
- Names the categories
- Says what the minimum count protects against

