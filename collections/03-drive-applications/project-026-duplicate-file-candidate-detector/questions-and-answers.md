# Project 26 — Questions and answers

## 1. Why does the application move files to a review folder instead of deleting them?

_concept · mc_

- A) Matching metadata does not prove the content is the same, so a person must be able to undo it
- B) Apps Script cannot delete files
- C) Moving is faster
- D) Deleted files still use space

**Answer:** A) Matching metadata does not prove the content is the same, so a person must be able to undo it

**Explanation:** Review before any removal.

**Common misreading:** Duplicates by name can hold different work.

**Related concept:** Safety · code section `h4`

## 2. Why is type part of the group key?

_concept · mc_

- A) Proposal.pdf and Proposal.docx are different files even with the same name
- B) Drive requires it
- C) To sort groups
- D) Names are not unique

**Answer:** A) Proposal.pdf and Proposal.docx are different files even with the same name

**Explanation:** A PDF export is not a duplicate of its source.

**Common misreading:** Same name does not mean same file.

**Related concept:** Grouping · code section `h2`

## 3. What does File.getSize() return for a Google Doc?

_method · mc_

- A) 0
- B) The number of characters
- C) The size of its PDF
- D) null

**Answer:** A) 0

**Explanation:** Google files report 0 bytes.

**Common misreading:** That is why their content must be compared by a person.

**Related concept:** Size · code section `h2`

## 4. What does file.moveTo(folder) keep?

_method · mc_

- A) The file's ID, sharing and history
- B) Nothing; it makes a copy
- C) Only the content
- D) Only the name

**Answer:** A) The file's ID, sharing and history

**Explanation:** Moving is reversible.

**Common misreading:** Links keep working after a move.

**Related concept:** Moving · code section `h4`

## 5. What does normalizeName("Copy of Report (3).PDF", false) return?

_prediction · predict_

**Answer:** report

**Explanation:** Extension, Copy of and (3) are removed, then lower case.

**Common misreading:** The extension is removed before (3) is.

**Related concept:** Normalization · code section `h1`

## 6. Group 2 has Logo.png (keep) and logo.PNG. Both are marked. What is logo.PNG's status after moving?

_prediction · predict_

**Answer:** Skipped: would move every copy

**Explanation:** Every row of the group is marked.

**Common misreading:** The guard comes before the changed check.

**Related concept:** Guards · code section `h3`

## 7. An approved row says Skipped: changed since the list was made. What do you do?

_debugging · error_

- A) Find candidates again and review the file as it is now
- B) Delete the row
- C) Mark it again and move
- D) Change the Modified cell

**Answer:** A) Find candidates again and review the file as it is now

**Explanation:** The file changed after the decision.

**Common misreading:** Editing the Modified cell would defeat the check.

**Related concept:** Fresh decisions · code section `h4`

## 8. Why is the review folder skipped when listing files?

_architecture · mc_

- A) So moved files are not found again as new candidates
- B) It is private
- C) It is in the trash
- D) Drive hides it

**Answer:** A) So moved files are not found again as new candidates

**Explanation:** Repeatable runs.

**Common misreading:** A clean-up should not feed itself.

**Related concept:** Repeatability · code section `h5`

## 9. Complete the pattern that removes a trailing (1), (2)…: /\s*\(____\)\s*$/

_modification · complete_

**Answer:** \d+

**Explanation:** One or more digits.

**Common misreading:** \d alone matches only one digit.

**Related concept:** Regular expressions · code section `h1`

## 10. Where else would you find likely duplicates and let a person decide?

_transfer · short_

**Answer:** Contacts with the same email, CRM records, products with similar names, calendar events at the same time, form responses submitted twice.

**Explanation:** Normalize, group, rate, review, reversible action.

**Common misreading:** Merging or deleting automatically is rarely safe.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the records
- Says what makes two records match
- Says what the safe action is

