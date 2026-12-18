# Project 03 — Questions and answers

## 1. What is a custom function in Apps Script?

_concept · mc_

- A) A script function that a spreadsheet cell can call in a formula
- B) A built-in Sheets function such as SUM
- C) A function that runs on a timer
- D) A function that edits other cells

**Answer:** A) A script function that a spreadsheet cell can call in a formula

**Explanation:** Any top-level function can be used in a formula; @customfunction adds it to autocomplete.

**Common misreading:** Custom functions cannot edit cells; they only return values.

**Related concept:** Custom functions · code section `h1`

## 2. Why does lineTotal_ end with an underscore?

_concept · mc_

- A) It makes the function private, so it cannot be called from a cell or listed in the editor's run menu
- B) It makes it faster
- C) It is required for helpers
- D) It marks it as a test

**Answer:** A) It makes the function private, so it cannot be called from a cell or listed in the editor's run menu

**Explanation:** Trailing underscores hide functions from the run menu, autocomplete and cell formulas.

**Common misreading:** It still works when called from other script functions.

**Related concept:** Private functions · code section `h2`

## 3. What does a custom function receive when the formula is =LINE_TOTAL(B2:B5, C2:C5, D2:D5)?

_method · mc_

- A) Three 2D arrays of values
- B) Three Range objects
- C) Twelve separate numbers
- D) The A1 strings "B2:B5"…

**Answer:** A) Three 2D arrays of values

**Explanation:** Sheets passes range values as arrays of rows, never Range objects.

**Common misreading:** You cannot call getRange() on the argument.

**Related concept:** Range arguments · code section `h3`

## 4. Which are true about custom functions? Select all that apply.

_method · multi_

- A) They cannot call setValue()
- B) A thrown Error shows as #ERROR! in the cell
- C) They can send email with GmailApp
- D) A returned 2D array fills neighboring cells

**Answer:** A) They cannot call setValue(); B) A thrown Error shows as #ERROR! in the cell; D) A returned 2D array fills neighboring cells

**Explanation:** They are read-only and cannot use services needing authorization; errors and arrays behave as described.

**Common misreading:** Gmail requires authorization, which custom functions never get.

**Related concept:** Restrictions · code section `h6`

## 5. What does =LINE_TOTAL(3, 450, "") return?

_prediction · predict_

**Answer:** 1350

**Explanation:** A blank discount becomes 0, so 3 × 450 = 1350.

**Common misreading:** A blank is not an error here because the code defaults it.

**Related concept:** Defaults · code section `h2`

## 6. What does =COUNT_ABOVE(B2:B5, 2) return for quantities 2, 3, 5 and 1?

_prediction · predict_

**Answer:** 2

**Explanation:** Only 3 and 5 are greater than 2.

**Common misreading:** 2 is not greater than 2.

**Related concept:** Comparison · code section `h5`

## 7. A formula shows #NAME?. What is the most likely cause?

_debugging · error_

- A) The function name in the formula does not match any function (or it ends with _)
- B) The function threw an Error
- C) An argument is text
- D) The spill area is blocked

**Answer:** A) The function name in the formula does not match any function (or it ends with _)

**Explanation:** #NAME? means unknown function. A thrown error gives #ERROR!; a blocked spill gives #REF!.

**Common misreading:** Each error code points to a different stage of evaluation.

**Related concept:** Error codes · code section `h1`

## 8. Why is insertToolkitExamples a normal function instead of a custom function?

_architecture · mc_

- A) It changes the spreadsheet, which custom functions are not allowed to do
- B) Normal functions are faster
- C) Custom functions cannot use arrays
- D) It needs a menu

**Answer:** A) It changes the spreadsheet, which custom functions are not allowed to do

**Explanation:** Writing formulas means calling setValues(), which requires a normal execution with authorization.

**Common misreading:** The same file can hold both kinds of functions.

**Related concept:** Custom vs normal functions · code section `h6`

## 9. Complete the range branch so each row uses its own price: lineTotal_(row[0], price[____][0], …)

_modification · complete_

**Answer:** i

**Explanation:** map((row, i) => …) gives the index i of the current row.

**Common misreading:** price[0] would reuse the first row.

**Related concept:** Indexing · code section `h3`

## 10. When should you write a custom function instead of a long built-in formula?

_transfer · short_

**Answer:** When the logic is reused in many places, is hard to read as a formula, or needs validation and clear error messages; a named function is easier to understand, test and fix in one place.

**Explanation:** Built-in formulas are faster for simple cases; custom functions win for repeated, complex or validated logic.

**Common misreading:** Custom functions are slower than built-ins and should not replace simple SUMs.

**Related concept:** Design choice · code section `h2`

**Self-assessment rubric:**

- Mentions reuse or one place to fix
- Mentions readability
- Mentions validation, testing or clear errors

