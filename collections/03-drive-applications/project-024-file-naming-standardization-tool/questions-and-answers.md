# Project 24 — Questions and answers

## 1. Why are conflicts found before anything is renamed?

_concept · mc_

- A) So two files never end up with the same name because of the script
- B) Drive refuses duplicate names
- C) Renaming is slow
- D) To keep approvals

**Answer:** A) So two files never end up with the same name because of the script

**Explanation:** Check the whole plan first.

**Common misreading:** Drive allows duplicates, which is exactly why the script must prevent them.

**Related concept:** Conflicts · code section `h4`

## 2. Why does an approval stop counting when the file's name changed?

_concept · mc_

- A) The person approved a change from the old name, not from whatever it is called now
- B) setName() fails
- C) IDs change on rename
- D) To save time

**Answer:** A) The person approved a change from the old name, not from whatever it is called now

**Explanation:** Approvals are tied to File ID and name.

**Common misreading:** The ID stays the same on rename; the name is the check.

**Related concept:** Approvals · code section `h5`

## 3. What does file.setName("x.pdf") change?

_method · mc_

- A) Only the file's name; its ID, sharing and history stay the same
- B) The file type
- C) The file's folder
- D) Its owner

**Answer:** A) Only the file's name; its ID, sharing and history stay the same

**Explanation:** Renaming is safe for links.

**Common misreading:** Links use the ID, so they keep working.

**Related concept:** Renaming · code section `h5`

## 4. Why are Google Docs names not split at the last dot?

_method · mc_

- A) Google files have no extension, so a dot is part of the name
- B) They cannot contain dots
- C) getName() removes dots
- D) Docs are always renamed

**Answer:** A) Google files have no extension, so a dot is part of the name

**Explanation:** Q1.Review notes is one name.

**Common misreading:** Extensions belong to uploaded files.

**Related concept:** Extensions · code section `h3`

## 5. What does findDate("order 20261399").date return?

_prediction · predict_

**Answer:** ""

**Explanation:** Month 13 is not valid.

**Common misreading:** Eight digits are not always a date.

**Related concept:** Validation · code section `h2`

## 6. What is the standard name of "report_final.DOCX" created on 2026-03-05, with the sample settings?

_prediction · predict_

**Answer:** 2026-03-05 Report.docx

**Explanation:** Final is removed, the extension lower-cased.

**Common misreading:** Underscores become spaces before words are removed.

**Related concept:** Composition · code section `h3`

## 7. The preview stops with Naming Settings: Case must be Title, Lower or Upper. What do you check?

_debugging · error_

- A) The Case value in Naming Settings
- B) The folder ID
- C) The file names
- D) The approvals

**Answer:** A) The Case value in Naming Settings

**Explanation:** Investigation 1.

**Common misreading:** Settings errors stop the run before Drive is read.

**Related concept:** Settings · code section `h1`

## 8. Why is standardName() a pure function?

_architecture · mc_

- A) It can be tested with plain strings and dates, and gives the same result every time
- B) Apps Script requires it
- C) It runs faster
- D) It changes Drive

**Answer:** A) It can be tested with plain strings and dates, and gives the same result every time

**Explanation:** Decisions in pure functions; changes in one place.

**Common misreading:** Pure means no reads from Drive or Sheets.

**Related concept:** Testability · code section `h3`

## 9. Complete the pattern so an optional dash or underscore is allowed: /(\d{4})[-_]____(\d{2})/

_modification · complete_

**Answer:** ?

**Explanation:** ? makes the previous item optional.

**Common misreading:** * would allow many separators.

**Related concept:** Regular expressions · code section `h2`

## 10. What other data could you standardize with preview, conflict check and approval?

_transfer · short_

**Answer:** Sheet tab names, Gmail label names, contact names in a CRM, product codes in a catalog, calendar event titles.

**Explanation:** Standardization with review is general.

**Common misreading:** Conflicts exist in every naming system.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the data
- Says what a conflict would be
- Says how changes are reviewed

