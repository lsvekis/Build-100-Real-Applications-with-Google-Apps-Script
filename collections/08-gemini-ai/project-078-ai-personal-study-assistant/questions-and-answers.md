# Project 78 — Questions and answers

## 1. Why must every question include a source quote?

_concept · mc_

- A) So the code can check that the question comes from your notes
- B) Gemini needs it
- C) It makes questions harder
- D) Sheets requires it

**Answer:** A) So the code can check that the question comes from your notes

**Explanation:** Grounding.

**Common misreading:** A quote alone proves nothing until it is checked.

**Related concept:** Grounding · code section `h3`

## 2. Why are old questions kept when the notes change?

_concept · mc_

- A) They hold your answers and progress; you decide what to delete
- B) They cannot be deleted
- C) To save tokens
- D) Gemini needs them

**Answer:** A) They hold your answers and progress; you decide what to delete

**Explanation:** User data safety.

**Common misreading:** Automatic deletion loses work.

**Related concept:** Safety · code section `h5`

## 3. How does the script know where a topic starts?

_method · mc_

- A) A paragraph whose getHeading() is HEADING1 or HEADING2
- B) Bold text
- C) A blank line
- D) The word Topic

**Answer:** A) A paragraph whose getHeading() is HEADING1 or HEADING2

**Explanation:** Document structure.

**Common misreading:** Formatting like bold is not a heading.

**Related concept:** Docs · code section `h1`

## 4. What does norm_("  Water  Cycle. ") return?

_method · mc_

- A) "water cycle"
- B) "Water Cycle"
- C) "water  cycle."
- D) "watercycle"

**Answer:** A) "water cycle"

**Explanation:** Lower case, single spaces, no final full stop.

**Common misreading:** Inner spaces become one.

**Related concept:** Normalizing · code section `h3`

## 5. The sample runs twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** All three fingerprints match.

**Common misreading:** Not 3.

**Related concept:** Idempotency · code section `h5`

## 6. A learner types b for a question whose Correct is B. What is the Result?

_prediction · predict_

**Answer:** Correct

**Explanation:** Answers are upper-cased.

**Common misreading:** Case does not matter.

**Related concept:** Marking · code section `h4`

## 7. makeQuestions finds 0 topics in your notes. What do you check first?

_debugging · mc_

- A) That topic titles use Heading 1 or Heading 2
- B) The key
- C) The model
- D) The Score sheet

**Answer:** A) That topic titles use Heading 1 or Heading 2

**Explanation:** No headings, no topics.

**Common misreading:** Large bold text is not a heading.

**Related concept:** Debugging · code section `h1`

## 8. Why does the code, not Gemini, mark the answers?

_architecture · mc_

- A) Comparing letters is exact, free and repeatable
- B) Gemini cannot read letters
- C) It needs no sheet
- D) To use fewer rows

**Answer:** A) Comparing letters is exact, free and repeatable

**Explanation:** Use AI for language, code for logic.

**Common misreading:** Not every step needs AI.

**Related concept:** Architecture · code section `h4`

## 9. Complete the schema: answer: { type: "integer", minimum: 0, maximum: __ }

_modification · complete_

**Answer:** 3

**Explanation:** Four choices: 0 to 3.

**Common misreading:** Not 4.

**Related concept:** Schemas · code section `h2`

## 10. Which notes or documents would you turn into practice questions, and what would you check before using a question?

_transfer · short_

**Answer:** For example onboarding guides for new staff: check that each question quotes the guide, that choices differ and that no question repeats.

**Explanation:** Same pattern.

**Common misreading:** Generated questions need checks too.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names documents
- Names checks

