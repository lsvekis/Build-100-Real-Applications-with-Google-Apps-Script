# Project 99 — Questions and answers

## 1. Why are category, sentiment and urgency enums in the schema?

_concept · mc_

- A) So the sheet only holds agreed values that filters and reports can use
- B) Enums are cheaper
- C) Gemini needs them to answer
- D) To shorten the reply

**Answer:** A) So the sheet only holds agreed values that filters and reports can use

**Explanation:** Structured output.

**Common misreading:** Free text drifts.

**Related concept:** Schema · code section `h2`

## 2. Why does approve() check the policy again when analyze() already did?

_concept · mc_

- A) The reviewer may have edited the reply, and the page can be changed
- B) To use more quota
- C) analyze() is unreliable
- D) The lock requires it

**Answer:** A) The reviewer may have edited the reply, and the page can be changed

**Explanation:** Check at the moment of the decision.

**Common misreading:** A check on the draft is not a check on the final text.

**Related concept:** Defense in depth · code section `h4`

## 3. Which call tells approve() who is approving?

_method · mc_

- A) Session.getActiveUser().getEmail()
- B) Session.getScriptTimeZone()
- C) SpreadsheetApp.getOwner()
- D) google.script.host

**Answer:** A) Session.getActiveUser().getEmail()

**Explanation:** With the web app executing as the user accessing it.

**Common misreading:** The page cannot be trusted to say who you are.

**Related concept:** Identity · code section `h4`

## 4. How does the page show AI text safely?

_method · mc_

- A) textContent and value
- B) innerHTML
- C) document.write
- D) eval

**Answer:** A) textContent and value

**Explanation:** Text, never markup.

**Common misreading:** AI output is untrusted.

**Related concept:** Safe output · code section `h5`

## 5. How many items does the desk list on the sample?

_prediction · predict_

**Answer:** 5

**Explanation:** All but the approved F-5.

**Common misreading:** Approved items are done.

**Related concept:** Listing · code section `h5`

## 6. A draft says "You will be refunded." What is the first word of the status?

_prediction · predict_

**Answer:** Check

**Explanation:** refund matches at the start of refunded.

**Common misreading:** Word-start patterns catch longer forms.

**Related concept:** Policy · code section `h3`

## 7. Opening an item that was ready for review sends a new request. What do you check first?

_debugging · mc_

- A) Whether analyze() returns stored results before asking Gemini
- B) The Policy sheet
- C) The reviewer list
- D) The page's CSS

**Answer:** A) Whether analyze() returns stored results before asking Gemini

**Explanation:** Idempotency.

**Common misreading:** Status is state.

**Related concept:** Idempotency · code section `h1`

## 8. Why does the web app execute as the user accessing it?

_architecture · mc_

- A) So the script knows who is approving and each person uses their own access
- B) It is faster
- C) Gemini requires it
- D) To hide the spreadsheet

**Answer:** A) So the script knows who is approving and each person uses their own access

**Explanation:** Identity for the reviewer check and the audit.

**Common misreading:** Execute as me hides who acted.

**Related concept:** Deployment · code section `h4`

## 9. Complete the sheet name the reviewer check reads: "_________"

_modification · complete_

**Answer:** Reviewers

**Explanation:** DESK.reviewersSheet.

**Common misreading:** Access control as data.

**Related concept:** Authorization · code section `h4`

## 10. Describe an AI application for your work built this way: the data, the schema, two policy rules, who approves, and what the audit records.

_transfer · short_

**Answer:** For example job-application screening notes: applications in a sheet; schema with role enum, years of experience and a short summary; rules banning age or nationality mentions and any contact details; hiring managers approve; the audit records who analyzed and approved each application and the tokens used.

**Explanation:** The same five parts.

**Common misreading:** A complete AI app is mostly checks and records.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Data
- Schema
- Policy rules
- Approver
- Audit

