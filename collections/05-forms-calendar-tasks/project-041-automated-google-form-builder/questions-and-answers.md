# Project 41 — Questions and answers

## 1. Why are all questions checked before FormApp.create() is called?

_concept · mc_

- A) So a wrong row stops the run before a half-built form exists
- B) FormApp requires it
- C) It is faster
- D) To fill Form Log

**Answer:** A) So a wrong row stops the run before a half-built form exists

**Explanation:** Check, then build.

**Common misreading:** A half-built form must be deleted by hand.

**Related concept:** Fail before acting · code section `h5`

## 2. What stops a second run from building another form?

_concept · mc_

- A) The Form ID written back to Form Settings
- B) Google Forms refuses duplicate titles
- C) Form Log
- D) The preview

**Answer:** A) The Form ID written back to Form Settings

**Explanation:** State in the sheet.

**Common misreading:** Forms happily allow two forms with the same title.

**Related concept:** Idempotency · code section `h5`

## 3. Which call adds a dropdown question?

_method · mc_

- A) form.addListItem()
- B) form.addDropdownItem()
- C) form.addMultipleChoiceItem()
- D) form.addSelect()

**Answer:** A) form.addListItem()

**Explanation:** In FormApp a dropdown is a ListItem.

**Common misreading:** There is no addDropdownItem().

**Related concept:** Item types · code section `h4`

## 4. Which bounds can ScaleItem.setBounds() take?

_method · mc_

- A) Lower 0 or 1, upper 3 to 10
- B) Any two numbers
- C) 1 to 100
- D) Only 1 to 5

**Answer:** A) Lower 0 or 1, upper 3 to 10

**Explanation:** The limits parseScale() checks.

**Common misreading:** 1-12 fails.

**Related concept:** API limits · code section `h3`

## 5. What does normalizeType("  Multiple   CHOICE ") return?

_prediction · predict_

**Answer:** MULTIPLE_CHOICE

**Explanation:** Trimmed, lower-cased, spaces collapsed.

**Common misreading:** Case does not matter.

**Related concept:** Normalizing · code section `h2`

## 6. What does parseChoices("Yes;; No ;") return?

_prediction · predict_

**Answer:** ["Yes", "No"]

**Explanation:** Blanks are dropped.

**Common misreading:** Empty choices are not kept.

**Related concept:** Parsing · code section `h1`

## 7. Build stops with "row 6: Scale must look like 1-5 …" and the cell says 1-12. What is the fix?

_debugging · error_

- A) Use an upper bound from 3 to 10, for example 1-10
- B) Change the type to Paragraph
- C) Clear Form ID
- D) Set Required to No

**Answer:** A) Use an upper bound from 3 to 10, for example 1-10

**Explanation:** Forms scales stop at 10.

**Common misreading:** The code is fine; the data is not.

**Related concept:** Debugging · code section `h3`

## 8. Why does addQuestion_() hold the only switch over item types?

_architecture · mc_

- A) One place knows about FormApp classes, so adding a type means one change
- B) Switches are faster
- C) FormApp requires it
- D) To save memory

**Answer:** A) One place knows about FormApp classes, so adding a type means one change

**Explanation:** Separation of concerns.

**Common misreading:** checkAll() only needs the kind.

**Related concept:** Separation · code section `h4`

## 9. Complete the line that adds choices: form.addCheckboxItem().____(q.choices)

_modification · complete_

**Answer:** setChoiceValues

**Explanation:** Takes an array of strings.

**Common misreading:** setChoices() needs Choice objects.

**Related concept:** Choices · code section `h4`

## 10. What other form could your team keep as a table and build with this script?

_transfer · short_

**Answer:** Event registration, course evaluation, onboarding checklist, equipment request, incident report, quiz.

**Explanation:** Any repeated form.

**Common misreading:** It is not only for surveys.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names the form
- Names its question types
- Says who reviews the table

