# Project 11 — Questions and answers

## 1. Why does the generator copy the template instead of editing it?

_concept · mc_

- A) So the template keeps its placeholders for the next row and the next run
- B) Because Docs cannot be edited by scripts
- C) Copies are faster to edit
- D) To share the template

**Answer:** A) So the template keeps its placeholders for the next row and the next run

**Explanation:** Each letter is a filled copy; the template is the master.

**Common misreading:** Editing the template works for one letter, then every later letter is wrong.

**Related concept:** Copy then fill · code section `h4`

## 2. What makes it safe to run generateDocuments() twice?

_concept · mc_

- A) Rows with Status Created are skipped
- B) makeCopy() refuses to create duplicates
- C) Drive deletes duplicate names
- D) The template is locked

**Answer:** A) Rows with Status Created are skipped

**Explanation:** Status is written after each run and checked before each row.

**Common misreading:** Drive allows many files with the same name; it never prevents duplicates.

**Related concept:** Idempotency · code section `h3`

## 3. Why is the key escaped in body.replaceText("\\{\\{" + escapeRegex_(key) + "\\}\\}", value)?

_method · mc_

- A) replaceText() treats its first argument as a regular expression
- B) replaceText() only accepts escaped text
- C) To make the text bold
- D) Docs stores braces escaped

**Answer:** A) replaceText() treats its first argument as a regular expression

**Explanation:** { } and characters such as . or ( have special meanings in patterns.

**Common misreading:** replaceText() is not a plain find-and-replace.

**Related concept:** Regular expressions · code section `h4`

## 4. What does template.makeCopy(name, folder) return?

_method · mc_

- A) The new File
- B) The template File
- C) A Document
- D) The folder

**Answer:** A) The new File

**Explanation:** The returned File's getId() is the ID to open with DocumentApp.

**Common misreading:** makeCopy() returns a File, not a Document; you still need DocumentApp.openById().

**Related concept:** File and Document · code section `h4`

## 5. With the sample data, how many rows get a new Document URL?

_prediction · predict_

**Answer:** 3

**Explanation:** Ana, Ben and Eve. Cara is skipped and Dev keeps the link he already had.

**Common misreading:** Dev's URL is unchanged, not new.

**Related concept:** Skipping rows · code section `h3`

## 6. If the Recipients sheet has a new column Department, which placeholder can the template use without changing code?

_prediction · predict_

**Answer:** {{Department}}

**Explanation:** buildFields() turns every header into a key.

**Common misreading:** The code does not list the placeholders; the headers do.

**Related concept:** Dynamic keys · code section `h2`

## 7. The run stops with "Template not found. Check Script Property TEMPLATE_ID (…)." What do you do?

_debugging · error_

- A) Correct TEMPLATE_ID in Script Properties or run the setup again
- B) Rename the template
- C) Delete the output folder
- D) Change the Recipients sheet

**Answer:** A) Correct TEMPLATE_ID in Script Properties or run the setup again

**Explanation:** The message names the property and the ID that failed.

**Common misreading:** The template's name does not matter; its ID does.

**Related concept:** Configuration errors · code section `h6`

## 8. Why are buildFields() and validateFields() separate from createDocument_()?

_architecture · mc_

- A) They are pure functions that can be unit tested without Drive
- B) Apps Script requires it
- C) They run faster
- D) Docs functions must be private

**Answer:** A) They are pure functions that can be unit tested without Drive

**Explanation:** Tests.gs checks them with plain arrays and objects.

**Common misreading:** Most of the logic can be tested without creating a single document.

**Related concept:** Testable design · code section `h2`

## 9. Complete the line that copies the template into the folder: const copy = template.____(name, folder);

_modification · complete_

**Answer:** makeCopy

**Explanation:** File.makeCopy(name, destination).

**Common misreading:** copy() and duplicate() do not exist.

**Related concept:** Drive methods · code section `h4`

## 10. Which documents in your own work could be generated from a sheet and a template?

_transfer · short_

**Answer:** Offer letters, appointment confirmations, course completion letters, membership cards, policy acknowledgements, rental agreements, event invitations.

**Explanation:** Any repeated document with a few personal details fits this pattern.

**Common misreading:** Templates are not only for letters; reports and forms work too.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names a document sent to many people
- Lists the columns it would need
- Says what must never change (the template, the sent documents)

