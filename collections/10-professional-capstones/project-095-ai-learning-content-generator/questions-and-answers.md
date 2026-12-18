# Project 95 — Questions and answers

## 1. Why is L-3 never sent to Gemini?

_concept · mc_

- A) 120 minutes is outside 10 to 90, so the request is refused first
- B) It has no objectives
- C) It is already approved
- D) The topic is too short

**Answer:** A) 120 minutes is outside 10 to 90, so the request is refused first

**Explanation:** Requests are checked before anything is sent.

**Common misreading:** Bad requests make bad drafts.

**Related concept:** Validation first · code section `h1`

## 2. Why does every draft Doc start with a banner?

_concept · mc_

- A) So nobody mistakes an unreviewed AI draft for an approved lesson
- B) Docs require a subtitle
- C) To store the version
- D) To help the model

**Answer:** A) So nobody mistakes an unreviewed AI draft for an approved lesson

**Explanation:** Label AI output until a person approves it.

**Common misreading:** A tidy draft looks finished.

**Related concept:** Labelling · code section `h4`

## 3. Which call moves a new Doc into the drafts folder?

_method · mc_

- A) File.moveTo(folder)
- B) DocumentApp.create(folder)
- C) Folder.addFile()
- D) Doc.setParent()

**Answer:** A) File.moveTo(folder)

**Explanation:** DocumentApp.create makes it in My Drive; moveTo puts it in the folder.

**Common misreading:** Create does not take a folder.

**Related concept:** Drive · code section `h4`

## 4. Which array method adds up the outline minutes?

_method · mc_

- A) reduce
- B) map
- C) filter
- D) some

**Answer:** A) reduce

**Explanation:** reduce((s, x) => s + x.minutes, 0).

**Common misreading:** map returns an array.

**Related concept:** Totals · code section `h3`

## 5. How many requests does Generate drafts send on the sample?

_prediction · predict_

**Answer:** 2

**Explanation:** L-1 and L-2; L-3 is refused, L-4 and L-5 are in review.

**Common misreading:** Review rows are not drafted.

**Related concept:** Statuses · code section `h2`

## 6. After Apply reviews and Generate drafts, which version number does L-5's new draft have?

_prediction · predict_

**Answer:** 2

**Explanation:** Version 1 was sent back.

**Common misreading:** Versions never overwrite.

**Related concept:** Versions · code section `h4`

## 7. A lesson appears twice in the Library after a stopped run. What do you check first?

_debugging · mc_

- A) Whether applyReviews skips a request and version already recorded
- B) The Gemini model
- C) The banner text
- D) The minutes

**Answer:** A) Whether applyReviews skips a request and version already recorded

**Explanation:** The recorded list is the guard.

**Common misreading:** The status alone is not the record.

**Related concept:** Idempotency · code section `h5`

## 8. Why are the minutes and quiz coverage checked in code rather than trusted?

_architecture · mc_

- A) A schema checks shapes, not sums or coverage, and models make such mistakes
- B) Code is faster than the model
- C) Gemini cannot count
- D) To save tokens

**Answer:** A) A schema checks shapes, not sums or coverage, and models make such mistakes

**Explanation:** Check what you can check.

**Common misreading:** Valid JSON is not a valid lesson.

**Related concept:** Business rules · code section `h3`

## 9. Complete the status a sent-back lesson gets: "Revision ____"

_modification · complete_

**Answer:** requested

**Explanation:** Revision requested rows are drafted again with the note.

**Common misreading:** The status drives the next step.

**Related concept:** Workflow · code section `h5`

## 10. Describe another content type you could generate this way: the request fields, two checks code can make, and who reviews it.

_transfer · short_

**Answer:** For example job descriptions: role, team, level and must-have skills; checks that every must-have skill is mentioned and that the salary line is left for HR; reviewed by the hiring manager and HR.

**Explanation:** Request, checks, review, record.

**Common misreading:** The pattern is not only for lessons.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Request fields
- Code checks
- Reviewer

