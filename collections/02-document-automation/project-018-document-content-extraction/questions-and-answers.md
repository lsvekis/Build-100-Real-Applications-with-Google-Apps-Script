# Project 18 — Questions and answers

## 1. Why does readBody_() turn elements into plain records first?

_concept · mc_

- A) So extraction can be tested with hand-made records, without opening documents
- B) Docs elements cannot be read twice
- C) Records use less memory
- D) Apps Script requires it

**Answer:** A) So extraction can be tested with hand-made records, without opening documents

**Explanation:** The unit tests build records directly.

**Common misreading:** Separating reading from logic makes both simpler.

**Related concept:** Testability · code section `h2`

## 2. Why are rows for removed documents kept instead of deleted?

_concept · mc_

- A) So the history of a contract is not lost when its file is moved or deleted
- B) Sheets cannot delete rows
- C) To make the sheet longer
- D) Drive requires it

**Answer:** A) So the history of a contract is not lost when its file is moved or deleted

**Explanation:** Removed from folder is a status, not a deletion.

**Common misreading:** Reconciliation reports differences; it does not erase them.

**Related concept:** Reconciliation · code section `h6`

## 3. What should you call before el.asTable()?

_method · mc_

- A) el.getType(), to be sure it is a TABLE
- B) el.getText()
- C) el.getParent()
- D) Nothing; asTable() works on any element

**Answer:** A) el.getType(), to be sure it is a TABLE

**Explanation:** as…() on the wrong type throws.

**Common misreading:** Check, then convert.

**Related concept:** Element types · code section `h2`

## 4. What does file.getLastUpdated() return?

_method · mc_

- A) A Date with the time the file was last changed
- B) A string
- C) The number of edits
- D) The editor's email

**Answer:** A) A Date with the time the file was last changed

**Explanation:** Compare it with getTime().

**Common misreading:** It is a Date object.

**Related concept:** Metadata · code section `h5`

## 5. What does convertValue("€ 4,800.50", "number") return?

_prediction · predict_

**Answer:** 4800.5

**Explanation:** Symbols, spaces and commas are removed.

**Common misreading:** Formatting characters are not part of the number.

**Related concept:** Conversion · code section `h4`

## 6. On the second run of the sample data, how many documents are opened?

_prediction · predict_

**Answer:** 0

**Explanation:** All three Google Docs are unchanged.

**Common misreading:** Incremental runs only read changes.

**Related concept:** Incremental processing · code section `h5`

## 7. Every run re-reads every document. What do you check first?

_debugging · error_

- A) How the stored and current Last Updated dates are compared
- B) The Fields sheet
- C) The folder ID
- D) The title

**Answer:** A) How the stored and current Last Updated dates are compared

**Explanation:** === on Date objects is always false (investigation 2).

**Common misreading:** Equal-looking dates are different objects.

**Related concept:** Comparing dates · code section `h5`

## 8. Why is the Extracted sheet rewritten in full rather than appended to?

_architecture · mc_

- A) Columns come from Fields and rows must match the current folder, so a full rewrite is simplest and consistent
- B) Appending is not possible
- C) It is faster to append
- D) To delete history

**Answer:** A) Columns come from Fields and rows must match the current folder, so a full rewrite is simplest and consistent

**Explanation:** Previous rows are carried into the rewrite.

**Common misreading:** Rewrite does not mean losing data here.

**Related concept:** Rewrite versus append · code section `h6`

## 9. Complete the call that reads a table cell's text: row.getCell(c).____()

_modification · complete_

**Answer:** getText

**Explanation:** TableCell.getText().

**Common misreading:** getValue() is a Sheets method.

**Related concept:** Tables · code section `h2`

## 10. Which other documents could be turned into rows the same way?

_transfer · short_

**Answer:** Job applications, inspection reports, purchase requests, lesson plans, incident forms, supplier questionnaires.

**Explanation:** Labelled documents are data waiting to be extracted.

**Common misreading:** Consistent labels in a template make extraction reliable.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a document type
- Names the fields
- Names what the sheet is used for

