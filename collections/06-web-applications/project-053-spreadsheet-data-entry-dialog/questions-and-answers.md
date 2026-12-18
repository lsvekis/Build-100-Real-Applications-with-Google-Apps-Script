# Project 53 — Questions and answers

## 1. Why does the dialog check for empty fields if the server checks them again?

_concept · mc_

- A) For quick feedback; only the server check protects the sheet
- B) Because the server cannot see empty fields
- C) Apps Script requires it
- D) To send less data

**Answer:** A) For quick feedback; only the server check protects the sheet

**Explanation:** Convenience versus protection.

**Common misreading:** Browser checks are not security.

**Related concept:** Client and server · code section `h3`

## 2. What does a modal dialog do that a sidebar does not?

_concept · mc_

- A) It blocks the spreadsheet until it is closed
- B) It runs on the server
- C) It can call google.script.run
- D) It stays open for every user

**Answer:** A) It blocks the spreadsheet until it is closed

**Explanation:** Modal means blocking.

**Common misreading:** Both can call the server.

**Related concept:** Dialogs · code section `h1`

## 3. Which call closes the dialog from its own JavaScript?

_method · mc_

- A) google.script.host.close()
- B) window.close()
- C) SpreadsheetApp.getUi().close()
- D) google.script.run.close()

**Answer:** A) google.script.host.close()

**Explanation:** The host API.

**Common misreading:** window.close() does not close Apps Script dialogs.

**Related concept:** google.script.host · code section `h3`

## 4. Which scriptlet prints a category name safely?

_method · mc_

- A) <?= categories[i] ?>
- B) <?!= categories[i] ?>
- C) <? categories[i] ?>
- D) {{ categories[i] }}

**Answer:** A) <?= categories[i] ?>

**Explanation:** Escaped printing.

**Common misreading:** <? ?> prints nothing.

**Related concept:** Templates · code section `h2`

## 5. The form has amount "12,50". Which error does the server give?

_prediction · predict_

**Answer:** Amount must be a number with up to 2 decimals.

**Explanation:** The comma does not match the pattern.

**Common misreading:** It is not silently converted.

**Related concept:** Validation · code section `h4`

## 6. An unticked receipt box: what is form.receipt on the server?

_prediction · predict_

**Answer:** undefined

**Explanation:** Unticked checkboxes are not sent.

**Common misreading:** Not "no" or false.

**Related concept:** Forms · code section `h4`

## 7. The same claim was saved twice and findDuplicate() returned 0. What do you check first?

_debugging · mc_

- A) How dates are compared: === on two Date objects is always false
- B) The sheet's sharing settings
- C) The dialog size
- D) The menu

**Answer:** A) How dates are compared: === on two Date objects is always false

**Explanation:** Object identity.

**Common misreading:** Dates need a value comparison.

**Related concept:** Debugging · code section `h5`

## 8. Why are categories read from a sheet instead of written into Dialog.html?

_architecture · mc_

- A) The sheet owner can change them, and the server validates against the same list
- B) HTML cannot contain lists
- C) It is faster
- D) Templates require it

**Answer:** A) The sheet owner can change them, and the server validates against the same list

**Explanation:** One list for the page and the rule.

**Common misreading:** A list in HTML could drift from the server check.

**Related concept:** Configuration · code section `h2`

## 9. Complete the line so the dialog is 600 pixels wide: template.evaluate().____(600).setHeight(DE.height)

_modification · complete_

**Answer:** setWidth

**Explanation:** HtmlOutput.setWidth().

**Common misreading:** Not width().

**Related concept:** Dialogs · code section `h1`

## 10. Which records in your own work would benefit from an entry dialog?

_transfer · short_

**Answer:** Time entries, visits, incidents, purchase requests, stock counts, attendance.

**Explanation:** Any structured record typed by several people.

**Common misreading:** Dialogs are not only for admins.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the fields
- Names at least two server rules
- Says where the allowed values live

