# Project 75 — Questions and answers

## 1. Why are the fields in a sheet instead of in the code?

_concept · mc_

- A) The team can change what is extracted without changing code
- B) Gemini reads sheets
- C) Code cannot hold lists
- D) It is faster

**Answer:** A) The team can change what is extracted without changing code

**Explanation:** Configuration.

**Common misreading:** The prompt and schema are both built from it.

**Related concept:** Configuration · code section `h1`

## 2. Why leave a value empty instead of keeping the model's guess?

_concept · mc_

- A) An empty cell with a reason is safe; a wrong value looks trustworthy
- B) Sheets refuses guesses
- C) It saves tokens
- D) Gemini asks for it

**Answer:** A) An empty cell with a reason is safe; a wrong value looks trustworthy

**Explanation:** Safe failure.

**Common misreading:** A plausible value is not a correct value.

**Related concept:** Grounding · code section `h3`

## 3. How do you go through the files of a folder?

_method · mc_

- A) const it = folder.getFiles(); while (it.hasNext()) { const f = it.next(); … }
- B) folder.getFiles().forEach(…)
- C) folder.files[i]
- D) DriveApp.list(folder)

**Answer:** A) const it = folder.getFiles(); while (it.hasNext()) { const f = it.next(); … }

**Explanation:** A FileIterator.

**Common misreading:** It is not an array.

**Related concept:** DriveApp · code section `h5`

## 4. Why are PDFs not read with getBlob().getDataAsString()?

_method · mc_

- A) A PDF is binary, so the result is unreadable text
- B) It throws
- C) It is too slow
- D) PDFs are always empty

**Answer:** A) A PDF is binary, so the result is unreadable text

**Explanation:** Binary data.

**Common misreading:** Every blob is not text.

**Related concept:** Blobs · code section `h2`

## 5. The sample runs twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** All four files are unchanged.

**Common misreading:** The PDF row is stored too.

**Related concept:** Idempotency · code section `h5`

## 6. The answer gives End date 2026-06-31. What is written in the End date cell?

_prediction · predict_

**Answer:** nothing

**Explanation:** June has 30 days.

**Common misreading:** The format is right, the date is not.

**Related concept:** Validation · code section `h4`

## 7. The run stops with Fields row 4: type must be text, number or date. What do you fix?

_debugging · mc_

- A) The Type in row 4 of Fields
- B) The key
- C) The folder
- D) Gemini.gs

**Answer:** A) The Type in row 4 of Fields

**Explanation:** Configuration error.

**Common misreading:** Nothing was sent.

**Related concept:** Debugging · code section `h1`

## 8. Why does the manifest ask for drive.readonly instead of drive?

_architecture · mc_

- A) The project only reads files; least privilege limits the damage of a mistake
- B) drive is deprecated
- C) It is faster
- D) Gemini needs it

**Answer:** A) The project only reads files; least privilege limits the damage of a mistake

**Explanation:** Least privilege.

**Common misreading:** Ask only for what the code does.

**Related concept:** Permissions · code section `h2`

## 9. Complete the supported types: const SUPPORTED = [MimeType.GOOGLE_DOCS, MimeType.____];

_modification · complete_

**Answer:** PLAIN_TEXT

**Explanation:** Plain text files.

**Common misreading:** Not PDF.

**Related concept:** MimeType · code section `h2`

## 10. Which documents would you extract from, which fields would you list, and which would be required?

_transfer · short_

**Answer:** For example job applications: name, role, start date and notice period; name and role required.

**Explanation:** Same pattern.

**Common misreading:** Only require what every file has.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names documents
- Lists fields
- Names required fields

