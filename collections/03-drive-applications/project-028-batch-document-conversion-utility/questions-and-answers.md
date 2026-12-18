# Project 28 — Questions and answers

## 1. Why does the tool make a converted copy instead of changing the original?

_concept · mc_

- A) The original stays exactly as it was, so nothing is lost if the conversion changes formatting
- B) Drive cannot change files
- C) Copies are faster
- D) To save space

**Answer:** A) The original stays exactly as it was, so nothing is lost if the conversion changes formatting

**Explanation:** Preserve originals.

**Common misreading:** Conversion can change layout; keep the source.

**Related concept:** Preservation · code section `h4`

## 2. What does an advanced service need before Drive.Files.copy() works?

_concept · mc_

- A) Turning on Drive API under Services in the editor (it is listed in appsscript.json)
- B) An API key in the code
- C) A paid account
- D) Nothing

**Answer:** A) Turning on Drive API under Services in the editor (it is listed in appsscript.json)

**Explanation:** Advanced services are enabled per project.

**Common misreading:** No API key: it uses the script's authorization.

**Related concept:** Advanced services · code section `h4`

## 3. In Drive.Files.copy(resource, fileId), what makes the copy a Google Doc?

_method · mc_

- A) mimeType: "application/vnd.google-apps.document" in the resource
- B) The name ending in .gdoc
- C) parents
- D) A separate convert() call

**Answer:** A) mimeType: "application/vnd.google-apps.document" in the resource

**Explanation:** The target mimeType asks Drive to import.

**Common misreading:** There is no convert method; copy with a Google type.

**Related concept:** Conversion · code section `h4`

## 4. What does parents: [output.getId()] do in the resource?

_method · mc_

- A) Puts the copy in the Converted folder
- B) Moves the original
- C) Shares the copy
- D) Names the copy

**Answer:** A) Puts the copy in the Converted folder

**Explanation:** parents is a list of folder IDs.

**Common misreading:** Without it the copy lands next to the original.

**Related concept:** Folders · code section `h4`

## 5. What is conversionPlan("Price list.csv", "text/csv").targetLabel?

_prediction · predict_

**Answer:** Google Sheets

**Explanation:** CSV imports as a spreadsheet.

**Common misreading:** Tables go to Sheets, text to Docs.

**Related concept:** Mapping · code section `h1`

## 6. With maxPerRun 1 and the sample approvals, how many approved files are left for the next run?

_prediction · predict_

**Answer:** 2

**Explanation:** Budget converts; after that the limit is reached before Price list and Proposal are checked, so both wait. Price list's change is found on the next run.

**Common misreading:** The limit is checked before the change check.

**Related concept:** Batch limits · code section `h5`

## 7. A row says Failed: API call to drive.files.copy failed with error: Conversion from … is not supported. What do you check?

_debugging · error_

- A) That the target mimeType is one Drive can import that source type into
- B) The Script Property
- C) The approval
- D) The time zone

**Answer:** A) That the target mimeType is one Drive can import that source type into

**Explanation:** Investigation 2.

**Common misreading:** The message names both types.

**Related concept:** Errors · code section `h1`

## 8. Why is the copy call inside try…catch?

_architecture · mc_

- A) So one failed file is reported on its row and the rest of the batch still runs
- B) Apps Script requires it
- C) To hide errors
- D) To retry forever

**Answer:** A) So one failed file is reported on its row and the rest of the batch still runs

**Explanation:** Per-item error handling.

**Common misreading:** The error is written, not hidden.

**Related concept:** Robustness · code section `h4`

## 9. Complete the resource so the copy is named Proposal: { name: ____, mimeType: plan.targetType, parents: [output.getId()] }

_modification · complete_

**Answer:** plan.newName

**Explanation:** v3 uses name; v2 used title.

**Common misreading:** title is the v2 field.

**Related concept:** Resources · code section `h4`

## 10. What other batch job would you run as preview, approve, process with per-item errors?

_transfer · short_

**Answer:** Exporting Docs to PDF, resizing images, importing CSV files into one sheet, sending invoices, creating calendar events from rows.

**Explanation:** The pattern is general.

**Common misreading:** Every batch needs a limit and a log.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the job
- Says what is checked before processing
- Says how one failure is reported

