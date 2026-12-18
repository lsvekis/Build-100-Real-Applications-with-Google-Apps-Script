# Project 93 — Questions and answers

## 1. Why is the Drafts bonus policy never used in answers?

_concept · mc_

- A) Drafts is not approved, so it is not indexed
- B) The model ignores drafts
- C) It is not a Google Doc
- D) It is flagged

**Answer:** A) Drafts is not approved, so it is not indexed

**Explanation:** Owners approve collections.

**Common misreading:** The assistant only knows the index.

**Related concept:** Approval · code section `h1`

## 2. Why does the football question send no request?

_concept · mc_

- A) No passage shares a word with it, so there is nothing to answer from
- B) Sports are blocked
- C) The key is missing
- D) It is too short

**Answer:** A) No passage shares a word with it, so there is nothing to answer from

**Explanation:** No match, no request.

**Common misreading:** The model is not a search engine here.

**Related concept:** Retrieval · code section `h2`

## 3. Which call tells the index where a new section starts?

_method · mc_

- A) Paragraph.getHeading()
- B) Body.getText()
- C) Document.getName()
- D) Paragraph.getAttributes()

**Answer:** A) Paragraph.getHeading()

**Explanation:** HEADING1 to HEADING3.

**Common misreading:** Plain text loses the headings.

**Related concept:** Docs structure · code section `h1`

## 4. What makes a citation to an unsent passage impossible to accept?

_method · mc_

- A) An enum of the sent IDs in the schema
- B) A longer prompt
- C) A lower temperature
- D) Sorting the passages

**Answer:** A) An enum of the sent IDs in the schema

**Explanation:** The schema refuses it.

**Common misreading:** Asking nicely is not a check.

**Related concept:** Structured output · code section `h2`

## 5. How many passages does the sample index hold, flagged ones included?

_prediction · predict_

**Answer:** 5

**Explanation:** HR-1, HR-2, IT-1, IT-2, IT-3.

**Common misreading:** Drafts adds none.

**Related concept:** Indexing · code section `h1`

## 6. The answer says 14 characters but cites IT-1, which says 12. What status is shown?

_prediction · predict_

**Answer:** Check

**Explanation:** 14 is not in the cited passage.

**Common misreading:** A citation alone does not prove the answer.

**Related concept:** Validation · code section `h4`

## 7. An unapproved collection still appears in answers after a rebuild. What do you look at first?

_debugging · mc_

- A) Whether rebuildIndex() clears the old index
- B) The Gemini model
- C) The sidebar
- D) The question length

**Answer:** A) Whether rebuildIndex() clears the old index

**Explanation:** Old rows survive without clearContents().

**Common misreading:** Rebuild means replace.

**Related concept:** Full rebuild · code section `h1`

## 8. Why is the index built without AI?

_architecture · mc_

- A) Splitting at headings is free, repeatable and needs no data sent
- B) AI cannot read Docs
- C) Gemini has no index
- D) To use fewer sheets

**Answer:** A) Splitting at headings is free, repeatable and needs no data sent

**Explanation:** Use code where code is enough.

**Common misreading:** Not every step needs a model.

**Related concept:** Cost and privacy · code section `h1`

## 9. Complete the filter that keeps injected passages out: .filter(p => !p.__)

_modification · complete_

**Answer:** flag

**Explanation:** Flagged passages are never sent.

**Common misreading:** Fencing alone is not enough.

**Related concept:** Prompt injection · code section `h3`

## 10. Describe an assistant for your team: the approved collections, who approves them, a question it must refuse, and what you would look for in the log.

_transfer · short_

**Answer:** For example a sales playbook assistant: the Playbooks and Pricing folders approved by the sales lead; it must refuse questions about individual discounts; the log shows Not found questions about new products.

**Explanation:** The same four parts.

**Common misreading:** An assistant needs owners.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Collections
- Approver
- Refused question
- Log review

