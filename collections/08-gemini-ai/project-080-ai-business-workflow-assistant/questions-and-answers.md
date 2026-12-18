# Project 80 — Questions and answers

## 1. Why does the triage schema have no status or approval field?

_concept · mc_

- A) So no text in a request can approve or move anything through the workflow
- B) Gemini cannot write status
- C) Sheets would reject it
- D) To save tokens

**Answer:** A) So no text in a request can approve or move anything through the workflow

**Explanation:** Least privilege.

**Common misreading:** Safety by design, not by trust.

**Related concept:** Prompt injection · code section `h1`

## 2. The model says a refund request needs no person. What happens?

_concept · mc_

- A) The NEEDS_PERSON rule sets Needs human anyway
- B) The model wins
- C) The request fails
- D) A refund is sent

**Answer:** A) The NEEDS_PERSON rule sets Needs human anyway

**Explanation:** Rules have the last word.

**Common misreading:** The model is advice, not authority.

**Related concept:** Business rules · code section `h2`

## 3. Does /\bcancel\b/i match "cancelled"?

_method · mc_

- A) No; \b needs a word boundary after cancel
- B) Yes
- C) Only in lower case
- D) Only at the start

**Answer:** A) No; \b needs a word boundary after cancel

**Explanation:** Whole words only.

**Common misreading:** Add cancelled to the list if you want it.

**Related concept:** Regular expressions · code section `h2`

## 4. Which call adds a line to the Audit Log?

_method · mc_

- A) sheet.appendRow([new Date(), actionId, event, detail])
- B) sheet.insertRow()
- C) Logger.log()
- D) sheet.setValue()

**Answer:** A) sheet.appendRow([new Date(), actionId, event, detail])

**Explanation:** appendRow adds after the last row.

**Common misreading:** Logs in the console are not kept with the data.

**Related concept:** Audit · code section `h5`

## 5. The sample is triaged twice. How many rows does Review have after the second run?

_prediction · predict_

**Answer:** 6

**Explanation:** A-REQ-0 plus four; triaged rows are skipped.

**Common misreading:** No row is queued twice.

**Related concept:** Idempotency · code section `h3`

## 6. processDecisions runs twice on the sample. How many drafts exist?

_prediction · predict_

**Answer:** 1

**Explanation:** Decision becomes Drafted and the ID is stored.

**Common misreading:** Not 2.

**Related concept:** Idempotency · code section `h4`

## 7. Review says Draft failed: … What should the reviewer do first?

_debugging · mc_

- A) Look in Gmail Drafts; a draft may exist
- B) Set Approved again at once
- C) Delete the row
- D) Change the key

**Answer:** A) Look in Gmail Drafts; a draft may exist

**Explanation:** Unknown side effect.

**Common misreading:** An error does not prove nothing happened.

**Related concept:** Retries · code section `h4`

## 8. Why are triage and drafting separate menu items?

_architecture · mc_

- A) A person reviews and decides between them
- B) Apps Script limits one action per menu
- C) Gmail requires it
- D) To use two keys

**Answer:** A) A person reviews and decides between them

**Explanation:** Human in the loop.

**Common misreading:** Automation does not remove responsibility.

**Related concept:** Workflow · code section `h3`

## 9. Complete the Action ID: const actionId = "__" + r[0];

_modification · complete_

**Answer:** A-

**Explanation:** Derived from the request ID.

**Common misreading:** Not a random ID.

**Related concept:** Deterministic IDs · code section `h3`

## 10. Describe a workflow in your work with an AI step, a rule that overrides it, a human decision and a logged action.

_transfer · short_

**Answer:** For example job applications: AI summarizes and scores; a rule sends every application with a disability accommodation request to a person; a recruiter decides; an interview invitation draft is created and logged.

**Explanation:** The same four parts.

**Common misreading:** Every side effect needs an owner.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- AI step
- Rule
- Human decision
- Logged action

