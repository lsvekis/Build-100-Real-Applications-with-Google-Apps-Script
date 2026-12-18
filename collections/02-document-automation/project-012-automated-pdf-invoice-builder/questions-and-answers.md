# Project 12 — Questions and answers

## 1. Why does calculateInvoice() return { problem } instead of throwing an error?

_concept · mc_

- A) So one bad invoice is skipped with a reason and the others are still exported
- B) Because errors cannot be thrown in Apps Script
- C) To make the code shorter
- D) Because Docs cannot handle errors

**Answer:** A) So one bad invoice is skipped with a reason and the others are still exported

**Explanation:** Errors in settings stop the run; problems with one invoice only skip that invoice.

**Common misreading:** Not every problem should stop the whole run.

**Related concept:** Error handling · code section `h3`

## 2. Why is the line-item table built with insertTable() instead of replaceText()?

_concept · mc_

- A) The number of rows varies; replaceText() can only replace text inside a paragraph
- B) replaceText() is slower
- C) Tables cannot contain placeholders
- D) PDF export ignores replaced text

**Answer:** A) The number of rows varies; replaceText() can only replace text inside a paragraph

**Explanation:** A marker paragraph shows where the table goes.

**Common misreading:** Placeholders work for single values, not for repeating structures.

**Related concept:** Document structure · code section `h5`

## 3. What does doc.getAs(MimeType.PDF) return?

_method · mc_

- A) A Blob with the PDF data
- B) A Drive File
- C) The PDF's URL
- D) A Document

**Answer:** A) A Blob with the PDF data

**Explanation:** Folder.createFile(blob) turns the Blob into a File.

**Common misreading:** Converting and saving are two steps.

**Related concept:** Blobs · code section `h5`

## 4. What is marker.getElement().getParent() in exportInvoice_()?

_method · mc_

- A) The paragraph that contains {{ITEMS}}
- B) The body
- C) The template file
- D) The table

**Answer:** A) The paragraph that contains {{ITEMS}}

**Explanation:** findText() returns a RangeElement whose element is Text; its parent is the Paragraph.

**Common misreading:** The match is the text inside the paragraph, not the paragraph itself.

**Related concept:** Document elements · code section `h5`

## 5. What is INV-1002's subtotal (Logo refresh 1 × 450, Business cards 3 × 39.99)?

_prediction · predict_

**Answer:** 569.97

**Explanation:** 450 + 119.97.

**Common misreading:** Each line is rounded before adding.

**Related concept:** Line amounts · code section `h3`

## 6. INV-1005 is issued March 16 with 7 Due Days. What is its due date?

_prediction · predict_

**Answer:** March 23, 2026

**Explanation:** 16 + 7 = 23.

**Common misreading:** Calendar days, not business days.

**Related concept:** Dates · code section `h7`

## 7. The run stops with "Invoice Template: the {{ITEMS}} line is missing." What do you check?

_debugging · error_

- A) That the template has a paragraph containing {{ITEMS}}
- B) The tax rate
- C) The PDF folder
- D) The Line Items sheet

**Answer:** A) That the template has a paragraph containing {{ITEMS}}

**Explanation:** findText() returned null because the marker is not in the template.

**Common misreading:** The message is about the template, not the data.

**Related concept:** Template contracts · code section `h5`

## 8. Why are totals written back to the Invoices sheet?

_architecture · mc_

- A) So reports and summaries can use them without opening any document
- B) Apps Script requires it
- C) PDFs cannot show totals
- D) To slow down reruns

**Answer:** A) So reports and summaries can use them without opening any document

**Explanation:** Exercise 5 summarizes clients from the sheet alone.

**Common misreading:** The sheet is the system of record; documents are outputs.

**Related concept:** System of record · code section `h6`

## 9. Complete the call that saves the PDF: folder.____(doc.getAs(MimeType.PDF));

_modification · complete_

**Answer:** createFile

**Explanation:** Folder.createFile(blob).

**Common misreading:** saveFile() and addFile() do not take a Blob.

**Related concept:** Drive methods · code section `h5`

## 10. What else in your work has line items, totals and a PDF?

_transfer · short_

**Answer:** Quotes and estimates, purchase orders, receipts, expense claims, packing slips, course registration confirmations.

**Explanation:** The marker-table pattern works for any repeating rows.

**Common misreading:** The calculation must stay testable without Docs.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a document with repeating rows
- Says which totals are calculated
- Says how duplicates are prevented

