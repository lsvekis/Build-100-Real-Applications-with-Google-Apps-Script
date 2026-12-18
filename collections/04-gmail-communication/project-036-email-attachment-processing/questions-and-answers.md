# Project 36 — Questions and answers

## 1. Why is a hash better than a file name for finding duplicates?

_concept · mc_

- A) The same content has the same hash whatever the file is called, and different content has a different hash
- B) Hashes are shorter
- C) Names cannot be read
- D) Drive requires hashes

**Answer:** A) The same content has the same hash whatever the file is called, and different content has a different hash

**Explanation:** The resent invoice has the same name and the same hash; a renamed copy would have only the same hash.

**Common misreading:** Names can repeat for different files.

**Related concept:** Content hashing · code section `h2`

## 2. Why does saveOne_() check the hash again before saving?

_concept · mc_

- A) The message could have changed or been replaced since the plan was approved
- B) Hashes expire
- C) Drive needs it
- D) It is faster

**Answer:** A) The message could have changed or been replaced since the plan was approved

**Explanation:** You approved a specific file.

**Common misreading:** A plan is a snapshot, not a guarantee.

**Related concept:** Re-validation · code section `h5`

## 3. What does getAttachments({ includeInlineImages: false }) leave out?

_method · mc_

- A) Images shown inside the message body, such as signature logos
- B) All images
- C) PDF files
- D) Large files

**Answer:** A) Images shown inside the message body, such as signature logos

**Explanation:** Regular attached images are still included.

**Common misreading:** logo.png here is a regular attachment, so a rule decides.

**Related concept:** Inline images · code section `h1`

## 4. Which call saves an attachment into a folder?

_method · mc_

- A) folder.createFile(attachment.copyBlob())
- B) DriveApp.save(attachment)
- C) attachment.saveTo(folder)
- D) folder.addFile(attachment)

**Answer:** A) folder.createFile(attachment.copyBlob())

**Explanation:** createFile takes a blob.

**Common misreading:** addFile adds an existing Drive file, not a blob.

**Related concept:** Saving files · code section `h5`

## 5. With the sample rules, which folder gets "receipt-0313.pdf"?

_prediction · predict_

**Answer:** Receipts

**Explanation:** Rule 1 needs invoice; rule 2 matches pdf + receipt.

**Common misreading:** Rule 4 would match too, but rule 2 comes first.

**Related concept:** First match · code section `h3`

## 6. What does extensionOf("archive.tar.gz") return?

_prediction · predict_

**Answer:** gz

**Explanation:** Only the part after the last dot.

**Common misreading:** Not tar.gz.

**Related concept:** Extensions · code section `h3`

## 7. A file saved last month is proposed again. What should you check first?

_debugging · error_

- A) That the history check reads the hash column of Attachment Log
- B) The Max Size
- C) The rules
- D) The time zone

**Answer:** A) That the history check reads the hash column of Attachment Log

**Explanation:** Investigation 2.

**Common misreading:** Look at the key, not the rule.

**Related concept:** Debugging · code section `h2`

## 8. Why are planning and saving separate functions?

_architecture · mc_

- A) Planning is safe to run any time; saving is a deliberate step after approval
- B) Gmail forbids both together
- C) Drive is slow
- D) Sheets require it

**Answer:** A) Planning is safe to run any time; saving is a deliberate step after approval

**Explanation:** Plan, approve, apply.

**Common misreading:** Both can still be run from one menu.

**Related concept:** Separation · code section `h4`

## 9. Complete the size check: else if (it.att.getSize() ____ settings.maxBytes) status = "Skipped: larger than …";

_modification · complete_

**Answer:** >

**Explanation:** Exactly the maximum is still allowed.

**Common misreading:** >= would skip a file of exactly 10 MB.

**Related concept:** Comparisons · code section `h2`

## 10. Where else could "plan with reasons, approve, check again, apply, log with a hash" help?

_transfer · short_

**Answer:** Importing photos, moving scanned documents, publishing files to a shared folder, syncing exports from a system, archiving reports.

**Explanation:** The pattern is general.

**Common misreading:** It is not specific to email.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the files
- Names the approval
- Names what is checked again

