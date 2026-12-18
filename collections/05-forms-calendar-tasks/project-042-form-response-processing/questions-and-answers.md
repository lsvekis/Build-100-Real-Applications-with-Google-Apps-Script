# Project 42 — Questions and answers

## 1. Why does each result row keep the response key?

_concept · mc_

- A) So later runs can skip responses that already have a result
- B) Forms needs it
- C) To sort the sheet
- D) It is the reference

**Answer:** A) So later runs can skip responses that already have a result

**Explanation:** State in the sheet.

**Common misreading:** The reference is for people; the key is for the script.

**Related concept:** Idempotency · code section `h2`

## 2. Why are columns found by header name?

_concept · mc_

- A) Adding or moving a form question does not shift the values the script reads
- B) It is faster
- C) getValues() needs names
- D) To check spelling

**Answer:** A) Adding or moving a form question does not shift the values the script reads

**Explanation:** Positions change, names stay.

**Common misreading:** Renaming a question still matters (investigation 1).

**Related concept:** Robust reading · code section `h1`

## 3. In a form-submit trigger, what is e.namedValues["Team"]?

_method · mc_

- A) A list with the answer as text, such as ["Sales"]
- B) The string "Sales"
- C) A Range
- D) A FormResponse

**Answer:** A) A list with the answer as text, such as ["Sales"]

**Explanation:** Each title maps to a list.

**Common misreading:** Take the first item.

**Related concept:** Event objects · code section `h5`

## 4. Which builder installs the trigger for this script?

_method · mc_

- A) ScriptApp.newTrigger("handleFormSubmit").forSpreadsheet(ss).onFormSubmit().create()
- B) FormApp.onSubmit(handleFormSubmit)
- C) ScriptApp.newTrigger("handleFormSubmit").timeBased().create()
- D) SpreadsheetApp.onFormSubmit()

**Answer:** A) ScriptApp.newTrigger("handleFormSubmit").forSpreadsheet(ss).onFormSubmit().create()

**Explanation:** Triggers.gs.

**Common misreading:** A simple onFormSubmit function needs no install only in a form-bound script.

**Related concept:** Triggers · code section `h5`

## 5. What does nextReferenceNumber(["REQ-0003", "REQ-0012"]) return?

_prediction · predict_

**Answer:** 13

**Explanation:** Highest plus one.

**Common misreading:** Not the number of rows.

**Related concept:** Sequences · code section `h4`

## 6. Quantity is "2.5" and Max Quantity is 10. Is the response accepted?

_prediction · predict_

**Answer:** No

**Explanation:** Whole numbers only.

**Common misreading:** 2.5 is within the range but not whole.

**Related concept:** Validation · code section `h3`

## 7. Every run adds the same responses again. Where do you look first?

_debugging · error_

- A) Where the Set of done keys is filled from Processing Results
- B) validateResponse()
- C) The form
- D) nextReferenceNumber()

**Answer:** A) Where the Set of done keys is filled from Processing Results

**Explanation:** Investigation 2.

**Common misreading:** Duplicates come from the key check, not the rules.

**Related concept:** Debugging · code section `h2`

## 8. Why do processNewResponses() and handleFormSubmit() share fromRow(), validateResponse() and resultRow()?

_architecture · mc_

- A) A response gets the same result whichever way it is processed
- B) Triggers require it
- C) It is faster
- D) To save quota

**Answer:** A) A response gets the same result whichever way it is processed

**Explanation:** One set of rules.

**Common misreading:** Two copies would drift apart.

**Related concept:** Reuse · code section `h5`

## 9. Complete the quantity check: if (!/^\d+$/.test(rec.quantity) || q < 1 || q ____ rules.maxQuantity)

_modification · complete_

**Answer:** >

**Explanation:** Above the limit is a problem; equal is fine.

**Common misreading:** >= would refuse exactly 10.

**Related concept:** Comparisons · code section `h3`

## 10. Which other form in your work could be processed like this?

_transfer · short_

**Answer:** Leave requests, room bookings, purchase requests, support tickets, event sign-ups, expense claims.

**Explanation:** Rules plus a result row.

**Common misreading:** It is not only for equipment.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the form
- Names two rules
- Says who reviews the flagged ones

