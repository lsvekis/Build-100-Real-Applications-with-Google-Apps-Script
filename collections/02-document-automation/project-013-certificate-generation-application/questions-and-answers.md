# Project 13 — Questions and answers

## 1. Why does the certificate ID not use Utilities.getUuid()?

_concept · mc_

- A) A UUID would be different on every run, so a reissued certificate would get a new ID
- B) UUIDs are too short
- C) getUuid() is not available
- D) UUIDs contain the email

**Answer:** A) A UUID would be different on every run, so a reissued certificate would get a new ID

**Explanation:** certificateId() gives the same ID for the same course, date and email.

**Common misreading:** Unique is not enough; it must also be repeatable.

**Related concept:** Deterministic IDs · code section `h3`

## 2. What is the difference between "Skipped" and "Not eligible"?

_concept · mc_

- A) Skipped means the data is incomplete; Not eligible means a rule was not met
- B) There is no difference
- C) Not eligible rows are deleted
- D) Skipped rows get a certificate later automatically

**Answer:** A) Skipped means the data is incomplete; Not eligible means a rule was not met

**Explanation:** Fix data for Skipped rows; Not eligible is an outcome.

**Common misreading:** Both block a certificate, for different reasons.

**Related concept:** Status meaning · code section `h4`

## 3. What does parent.getFoldersByName("Sheets for Teams") return?

_method · mc_

- A) A FolderIterator over matching child folders
- B) A Folder
- C) true or false
- D) An array of names

**Answer:** A) A FolderIterator over matching child folders

**Explanation:** Use hasNext() and next() to read it.

**Common misreading:** Drive can have several folders with the same name, so it returns an iterator.

**Related concept:** Iterators · code section `h5`

## 4. Which object has setFontSize() in hit.getElement().setFontSize(28)?

_method · mc_

- A) Text, the element findText() matched
- B) Body
- C) Document
- D) Paragraph heading

**Answer:** A) Text, the element findText() matched

**Explanation:** findText() returns a RangeElement; getElement() gives the Text.

**Common misreading:** Formatting is applied to text elements.

**Related concept:** Document elements · code section `h6`

## 5. Fay has attendance 0.85 and score 70. What is her Status after the run?

_prediction · predict_

**Answer:** Issued

**Explanation:** Both limits are inclusive.

**Common misreading:** 70 is not below 70.

**Related concept:** Inclusive limits · code section `h2`

## 6. How many folders named Apps Script Basics exist after two runs?

_prediction · predict_

**Answer:** 1

**Explanation:** The first run creates it; later runs find it.

**Common misreading:** Get-or-create never duplicates.

**Related concept:** Get or create · code section `h5`

## 7. Status says "Skipped: invalid completion date". What do you check?

_debugging · error_

- A) That Completed On holds a real date, not text
- B) The template
- C) The Courses sheet
- D) The attendance

**Answer:** A) That Completed On holds a real date, not text

**Explanation:** instanceof Date failed for that cell.

**Common misreading:** Text that looks like a date is not a date.

**Related concept:** Dates as values · code section `h4`

## 8. Why are hours and instructor in a Courses sheet instead of on each participant row?

_architecture · mc_

- A) They are facts about the course, typed once and looked up
- B) Apps Script cannot read more columns
- C) To save Drive space
- D) Certificates need two sheets

**Answer:** A) They are facts about the course, typed once and looked up

**Explanation:** One change in Courses updates every new certificate (experiment 4).

**Common misreading:** Repeating course details invites inconsistencies.

**Related concept:** Normalized data · code section `h1`

## 9. Complete the line that centres a paragraph: p.____(DocumentApp.HorizontalAlignment.CENTER);

_modification · complete_

**Answer:** setAlignment

**Explanation:** Paragraph.setAlignment().

**Common misreading:** setAlign() and center() do not exist.

**Related concept:** Paragraph formatting · code section `h6`

## 10. What else could be issued only when rules are met, with an ID people can quote?

_transfer · short_

**Answer:** Membership cards, safety training records, volunteer hour letters, exam result letters, permits, warranty registrations.

**Explanation:** Rules, an ID and a register are a reusable pattern.

**Common misreading:** The register sheet matters as much as the document.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a document with eligibility rules
- States the rules
- Explains how the ID would be verified

