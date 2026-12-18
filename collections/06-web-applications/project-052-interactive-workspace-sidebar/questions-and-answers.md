# Project 52 — Questions and answers

## 1. Where does the JavaScript inside Sidebar.html run?

_concept · mc_

- A) In the user's browser, inside the sidebar
- B) On Google's servers with the .gs files
- C) In the spreadsheet's formulas
- D) Nowhere until deployment

**Answer:** A) In the user's browser, inside the sidebar

**Explanation:** Browser side.

**Common misreading:** .html files are not server code.

**Related concept:** Client and server · code section `h2`

## 2. Why does the server validate the form again when the page could check it?

_concept · mc_

- A) Anything in the browser can be changed or skipped, so only server checks protect the sheet
- B) Browsers cannot check forms
- C) Apps Script requires double checks
- D) To make it slower

**Answer:** A) Anything in the browser can be changed or skipped, so only server checks protect the sheet

**Explanation:** Never trust the browser.

**Common misreading:** Browser checks are for convenience.

**Related concept:** Security · code section `h4`

## 3. How does the sidebar get the list of actions?

_method · mc_

- A) google.script.run.withSuccessHandler(render).getOpenActions(owner)
- B) var data = getOpenActions(owner)
- C) fetch("getOpenActions")
- D) SpreadsheetApp.getActive() in the browser

**Answer:** A) google.script.run.withSuccessHandler(render).getOpenActions(owner)

**Explanation:** An asynchronous call with a handler.

**Common misreading:** The return value arrives in the handler.

**Related concept:** google.script.run · code section `h2`

## 4. Which call puts the template's output into the sidebar?

_method · mc_

- A) SpreadsheetApp.getUi().showSidebar(template.evaluate())
- B) SpreadsheetApp.getUi().showSidebar(template)
- C) HtmlService.showSidebar("Sidebar")
- D) template.show()

**Answer:** A) SpreadsheetApp.getUi().showSidebar(template.evaluate())

**Explanation:** Evaluate first.

**Common misreading:** A template is not an HtmlOutput.

**Related concept:** Templates · code section `h1`

## 5. A server function returns { when: new Date() }. What does the success handler receive?

_prediction · predict_

**Answer:** null

**Explanation:** A Date anywhere makes the value null.

**Common misreading:** Not a Date or a string.

**Related concept:** Serialization · code section `h3`

## 6. The form is sent with action "  Send   minutes ". What text is stored?

_prediction · predict_

**Answer:** Send minutes

**Explanation:** Trimmed and single-spaced.

**Common misreading:** The server tidies input.

**Related concept:** Validation · code section `h4`

## 7. The sidebar shows nothing and the success handler got null. What do you check first?

_debugging · mc_

- A) Whether the server's return value contains a Date or another type that cannot be sent
- B) The spreadsheet's sharing
- C) The CSS
- D) The menu

**Answer:** A) Whether the server's return value contains a Date or another type that cannot be sent

**Explanation:** The classic null.

**Common misreading:** The function itself did not fail.

**Related concept:** Debugging · code section `h3`

## 8. Why does addAction() throw an Error instead of returning { ok: false }?

_architecture · mc_

- A) The thrown error goes to withFailureHandler, keeping success and failure handling separate
- B) Returning objects is not allowed
- C) Errors are faster
- D) To stop the sidebar

**Answer:** A) The thrown error goes to withFailureHandler, keeping success and failure handling separate

**Explanation:** Two clear paths.

**Common misreading:** Both designs work; this one uses the built-in failure path.

**Related concept:** Error handling · code section `h5`

## 9. Complete the call: google.script.run.____(onDone).withFailureHandler(onError).completeAction(id);

_modification · complete_

**Answer:** withSuccessHandler

**Explanation:** The success callback.

**Common misreading:** Not then().

**Related concept:** google.script.run · code section `h2`

## 10. Which sidebar would help in one of your own spreadsheets?

_transfer · short_

**Answer:** A lookup panel for customers, a quick form for logging calls, a checklist for a selected row, a status panel for approvals.

**Explanation:** Any focused task next to data.

**Common misreading:** Sidebars are not only for add-ons.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names the sheet
- Names the server functions
- Says what the server validates

