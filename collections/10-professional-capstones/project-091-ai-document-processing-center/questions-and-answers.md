# Project 91 — Questions and answers

## 1. Why is the Fabrikam invoice Needs review even though its JSON is valid?

_concept · mc_

- A) A required field is missing and the confidence is Medium
- B) The file is a text file
- C) JSON is never trusted
- D) It was processed before

**Answer:** A) A required field is missing and the confidence is Medium

**Explanation:** Valid JSON is only the first check.

**Common misreading:** Well-formed does not mean correct.

**Related concept:** Validation · code section `h2`

## 2. Why does a Ready for review row still need a person's Approve?

_concept · mc_

- A) Only a person's decision may add a record to the Register
- B) Gemini requires it
- C) Sheets cannot append rows
- D) To save tokens

**Answer:** A) Only a person's decision may add a record to the Register

**Explanation:** Human in the loop for every record.

**Common misreading:** Ready means easy to check, not approved.

**Related concept:** Human review · code section `h5`

## 3. Which call gives the text of a Google Doc?

_method · mc_

- A) DocumentApp.openById(id).getBody().getText()
- B) DriveApp.getFileById(id).getText()
- C) file.getContent()
- D) file.getMimeType()

**Answer:** A) DocumentApp.openById(id).getBody().getText()

**Explanation:** Docs are read through DocumentApp.

**Common misreading:** A Doc's blob is not its plain text.

**Related concept:** DocumentApp · code section `h2`

## 4. What does File.getLastUpdated() let the center do?

_method · mc_

- A) Skip files that have not changed since their Queue row
- B) Find the newest Gemini model
- C) Sort the Register
- D) Lock the file

**Answer:** A) Skip files that have not changed since their Queue row

**Explanation:** Change detection.

**Common misreading:** Not a lock.

**Related concept:** Idempotency · code section `h1`

## 5. processInbox runs twice on the sample. How many requests are sent in total?

_prediction · predict_

**Answer:** 3

**Explanation:** The second run finds every file unchanged.

**Common misreading:** Not 6.

**Related concept:** Idempotency · code section `h1`

## 6. The answer gives Total 980 for a document that says 98 dollars. Is the row Ready for review? (yes or no)

_prediction · predict_

**Answer:** no

**Explanation:** Total 980 is not in the document.

**Common misreading:** 98 is part of the text, but 980 is not.

**Related concept:** Grounding · code section `h4`

## 7. Every invoice over 999 dollars needs review. What do you check first?

_debugging · mc_

- A) Whether thousands separators are removed before comparing
- B) The Gemini key
- C) The lock
- D) The Register

**Answer:** A) Whether thousands separators are removed before comparing

**Explanation:** 1,240.50 vs 1240.5.

**Common misreading:** The model is not always the problem.

**Related concept:** Normalization · code section `h4`

## 8. Why does recordDecisions() check Type and Data again?

_architecture · mc_

- A) The person may have edited them after processing
- B) Gemini may answer again
- C) To use more tokens
- D) Sheets forget values

**Answer:** A) The person may have edited them after processing

**Explanation:** Check at the moment of action.

**Common misreading:** Earlier checks do not cover later edits.

**Related concept:** Re-validation · code section `h5`

## 9. Complete the skip test: if (k && (/^(Recorded|__)/.test(k.status) || sameSecond_(k.updated, updated)))

_modification · complete_

**Answer:** Rejected

**Explanation:** Decided rows are final.

**Common misreading:** A rejected file should not come back on its own.

**Related concept:** Workflow states · code section `h1`

## 10. Describe a document flow in your work: the types, one field per type, how a value is checked against the document, and who approves.

_transfer · short_

**Answer:** For example job applications: types CV and cover letter; fields name and email; the email must appear in the file; a recruiter approves before it enters the candidate list.

**Explanation:** The same four parts.

**Common misreading:** Extraction without a check is guessing.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Types
- Fields
- Check against the source
- Approver

