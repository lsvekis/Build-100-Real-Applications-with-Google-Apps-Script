# Project 73 — Questions and answers

## 1. Why is there a Share with AI box for each document?

_concept · mc_

- A) People decide which documents may be sent to an AI service
- B) Gemini needs it
- C) It makes summaries shorter
- D) Docs requires it

**Answer:** A) People decide which documents may be sent to an AI service

**Explanation:** Explicit consent.

**Common misreading:** Being able to open a document does not mean it may be shared.

**Related concept:** Consent · code section `h1`

## 2. Why is each document a separate request?

_concept · mc_

- A) Documents are long, and one failure should not affect the others
- B) Gemini accepts one document a day
- C) It is cheaper than batching
- D) Apps Script requires it

**Answer:** A) Documents are long, and one failure should not affect the others

**Explanation:** Isolation.

**Common misreading:** Batching is not always best.

**Related concept:** Isolation · code section `h4`

## 3. Which call reads a document's text?

_method · mc_

- A) DocumentApp.openById(id).getBody().getText()
- B) DriveApp.getText(id)
- C) DocumentApp.read(id)
- D) Docs.text(id)

**Answer:** A) DocumentApp.openById(id).getBody().getText()

**Explanation:** Open, body, text.

**Common misreading:** DriveApp does not read Doc text.

**Related concept:** DocumentApp · code section `h1`

## 4. What does DocumentApp.openById() do with a wrong ID?

_method · mc_

- A) Throws an exception, which the script turns into Failed for that row
- B) Returns null
- C) Creates a document
- D) Opens the last document

**Answer:** A) Throws an exception, which the script turns into Failed for that row

**Explanation:** Caught per row.

**Common misreading:** It does not return null.

**Related concept:** Errors · code section `h1`

## 5. The sample runs twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** Fingerprints match.

**Common misreading:** Not 2.

**Related concept:** Idempotency · code section `h1`

## 6. An action has due "next Friday". What is written as its due date?

_prediction · predict_

**Answer:** nothing

**Explanation:** Not yyyy-mm-dd.

**Common misreading:** The script does not convert it.

**Related concept:** Verification · code section `h3`

## 7. A row shows Failed: cannot open this document. What do you check first?

_debugging · mc_

- A) The Document ID and whether your account can open it
- B) The key
- C) The model
- D) maxChars

**Answer:** A) The Document ID and whether your account can open it

**Explanation:** openById failed.

**Common misreading:** Gemini was never called.

**Related concept:** Debugging · code section `h1`

## 8. Why does a failed row keep its previous summary?

_architecture · mc_

- A) Old but correct data is more useful than an empty cell
- B) It cannot be cleared
- C) The schema requires it
- D) To save tokens

**Answer:** A) Old but correct data is more useful than an empty cell

**Explanation:** Fail safe.

**Common misreading:** Clearing on failure loses work.

**Related concept:** Reliability · code section `h4`

## 9. Complete the date check: /^\d{4}-\d{2}-\d{__}$/

_modification · complete_

**Answer:** 2

**Explanation:** yyyy-mm-dd.

**Common misreading:** Not 4.

**Related concept:** Regular expressions · code section `h3`

## 10. Which documents would you summarize, which fields would you ask for, and which would you check against the text?

_transfer · short_

**Answer:** For example weekly status reports: progress, blockers and next steps; check that every person and date appears in the report.

**Explanation:** Same pattern.

**Common misreading:** Every generated field deserves a check.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names documents
- Lists fields
- Names a check

