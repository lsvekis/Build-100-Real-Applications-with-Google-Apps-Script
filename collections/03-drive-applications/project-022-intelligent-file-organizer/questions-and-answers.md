# Project 22 — Questions and answers

## 1. Why are planning and applying two separate functions?

_concept · mc_

- A) So a person can review and approve every change before Drive is touched
- B) Apps Script cannot do both in one function
- C) To run faster
- D) Because moveTo() needs a new execution

**Answer:** A) So a person can review and approve every change before Drive is touched

**Explanation:** Plan, review, apply.

**Common misreading:** Automation does not have to mean unsupervised.

**Related concept:** Plan then apply · code section `h3`

## 2. Why does applyApprovedMoves() check the file's parents first?

_concept · mc_

- A) The file may have been moved since the plan was made
- B) moveTo() needs it
- C) To find the target
- D) To count files

**Answer:** A) The file may have been moved since the plan was made

**Explanation:** A plan is a snapshot of the past.

**Common misreading:** Approved does not mean still valid.

**Related concept:** Checks before changes · code section `h4`

## 3. What does file.getParents() return?

_method · mc_

- A) A FolderIterator over the folders that contain the file
- B) The parent folder's name
- C) An array of IDs
- D) The owner

**Answer:** A) A FolderIterator over the folders that contain the file

**Explanation:** Read with hasNext() and next().

**Common misreading:** It is an iterator, not a single folder.

**Related concept:** Parents · code section `h4`

## 4. Which call moves a file into a folder?

_method · mc_

- A) file.moveTo(folder)
- B) folder.addFile(file)
- C) file.setParent(folder)
- D) DriveApp.move(file, folder)

**Answer:** A) file.moveTo(folder)

**Explanation:** File.moveTo(destination).

**Common misreading:** Use moveTo() for moves in current Apps Script code.

**Related concept:** Moving · code section `h5`

## 5. What does isApproved(" Y ") return?

_prediction · predict_

**Answer:** true

**Explanation:** Trimmed and lower-cased, it is y.

**Common misreading:** Spaces and capitals are normalized.

**Related concept:** Normalizing · code section `h4`

## 6. How many rows does Organizer Log have (including the header) after applying the sample plan twice?

_prediction · predict_

**Answer:** 4

**Explanation:** The second run finds no open approved rows.

**Common misreading:** Moved rows are closed.

**Related concept:** Idempotency · code section `h5`

## 7. Applying fails with Error: Missing column in Organization Plan: Approve. What do you check?

_debugging · error_

- A) The plan's header row
- B) The Inbox folder
- C) The rules
- D) The Script Properties

**Answer:** A) The plan's header row

**Explanation:** Investigation 1.

**Common misreading:** The error message names the problem.

**Related concept:** Headers · code section `h4`

## 8. Why are target folders created only when an approved move needs them?

_architecture · mc_

- A) So planning never changes Drive and no empty folders appear for rejected moves
- B) createFolder() is slow
- C) Folders cannot be created while planning
- D) To save quota

**Answer:** A) So planning never changes Drive and no empty folders appear for rejected moves

**Explanation:** Changes happen only after approval.

**Common misreading:** Creating a folder is a change too.

**Related concept:** Side effects · code section `h5`

## 9. Complete the line that finds the first matching rule: return rules.____(r => …) || null;

_modification · complete_

**Answer:** find

**Explanation:** Array.prototype.find().

**Common misreading:** filter() returns every match, not the first.

**Related concept:** find · code section `h2`

## 10. Where else would a plan-review-apply workflow protect people from automation mistakes?

_transfer · short_

**Answer:** Bulk renaming, archiving old files, changing calendar events, updating prices in a catalog, sending a batch of emails as drafts first.

**Explanation:** Review before bulk changes is a general pattern.

**Common misreading:** The review step is part of the design, not an extra.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a bulk change
- Says what is reviewed
- Says what is checked before applying

