# Project 20 — Questions and answers

## 1. Why does the script never set Status to Approved?

_concept · mc_

- A) Approval is a human decision; the workflow exists so a person checks documents before they leave
- B) Apps Script cannot write that word
- C) Approved is set by Drive
- D) To keep the log short

**Answer:** A) Approval is a human decision; the workflow exists so a person checks documents before they leave

**Explanation:** The script prepares and exports; people approve.

**Common misreading:** Automating the check removes the check.

**Related concept:** Human in the loop · code section `h1`

## 2. Why is a new draft version created instead of updating the old draft?

_concept · mc_

- A) The reviewer's comments refer to the version they saw, which must stay unchanged
- B) Drafts cannot be edited
- C) It is faster
- D) Drive limits edits

**Answer:** A) The reviewer's comments refer to the version they saw, which must stay unchanged

**Explanation:** Versions are history.

**Common misreading:** Overwriting loses context.

**Related concept:** Versioning · code section `h3`

## 3. What does exports.createFile(doc.getAs(MimeType.PDF)) do?

_method · mc_

- A) Saves a PDF copy of the document in the Exports folder
- B) Converts the draft in place
- C) Emails a PDF
- D) Shares the document

**Answer:** A) Saves a PDF copy of the document in the Exports folder

**Explanation:** getAs() makes a Blob; createFile() stores it.

**Common misreading:** The draft itself is unchanged.

**Related concept:** PDF export · code section `h4`

## 4. Why is the draft opened with DocumentApp.openByUrl()?

_method · mc_

- A) The sheet stores the draft's link, not its ID
- B) openById() cannot open drafts
- C) URLs are faster
- D) It creates a copy

**Answer:** A) The sheet stores the draft's link, not its ID

**Explanation:** openByUrl() reads the ID from the link.

**Common misreading:** Both work; use what you stored.

**Related concept:** Opening documents · code section `h4`

## 5. R-104 is Approved but Reviewer is empty. What is its Status after the run?

_prediction · predict_

**Answer:** In review

**Explanation:** Returned with a note.

**Common misreading:** Approved needs a name.

**Related concept:** Approval gates · code section `h4`

## 6. How many rows are in Audit Log (including the header) after two runs on the sample data?

_prediction · predict_

**Answer:** 7

**Explanation:** 1 header + 1 earlier + 5 new; the second run changes nothing (R-102's reason is the same).

**Common misreading:** Unchanged Invalid rows are not logged again.

**Related concept:** Audit trails · code section `h5`

## 7. A request you approved is not exported and not in the Audit Log. What do you check first?

_debugging · error_

- A) That Status is spelled exactly Approved
- B) The template
- C) The Exports folder
- D) The amount

**Answer:** A) That Status is spelled exactly Approved

**Explanation:** Investigation 1.

**Common misreading:** Unknown statuses are ignored on purpose.

**Related concept:** Exact values · code section `h1`

## 8. Why does every status change go to an append-only Audit Log?

_architecture · mc_

- A) So anyone can see who approved what and when, and history cannot be edited by the script
- B) The Requests sheet is too small
- C) Logs are required by Drive
- D) To make the script slower

**Answer:** A) So anyone can see who approved what and when, and history cannot be edited by the script

**Explanation:** The log answers accountability questions.

**Common misreading:** Current status is not history.

**Related concept:** Accountability · code section `h5`

## 9. Complete the regular expression test that checks an email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.____(email)

_modification · complete_

**Answer:** test

**Explanation:** RegExp.prototype.test() returns true or false.

**Common misreading:** match() returns an array, not a boolean.

**Related concept:** Regular expressions · code section `h2`

## 10. Which other process in your organization needs validate → draft → review → export → audit?

_transfer · short_

**Answer:** Contracts, purchase orders, offer letters, grant applications, press releases, policy updates.

**Explanation:** This is the shape of most document approval processes.

**Common misreading:** The template and the reviewers change; the workflow stays.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a document
- Names who reviews it
- Says what must be audited

