# Project 81 — Questions and answers

## 1. Why is every result written to the sheet as soon as its step finishes?

_concept · mc_

- A) So a run that stops later can resume without creating anything twice
- B) Sheets is faster that way
- C) Apps Script requires it
- D) To save quota

**Answer:** A) So a run that stops later can resume without creating anything twice

**Explanation:** Resumable steps.

**Common misreading:** Writing at the end loses track after a failure.

**Related concept:** Resumable workflow · code section `h2`

## 2. Why is the welcome email a draft?

_concept · mc_

- A) A person reviews and sends it; the script never sends email
- B) Drafts are faster
- C) createDraft is the only Gmail method
- D) To avoid the Gmail scope

**Answer:** A) A person reviews and sends it; the script never sends email

**Explanation:** Human approval for outgoing messages.

**Common misreading:** Automation can prepare; people send.

**Related concept:** Human in the loop · code section `h4`

## 3. Which call copies the template into the employee's folder?

_method · mc_

- A) template.makeCopy(name, folder)
- B) folder.addFile(template)
- C) DocumentApp.copy(template)
- D) template.moveTo(folder)

**Answer:** A) template.makeCopy(name, folder)

**Explanation:** makeCopy(name, destination).

**Common misreading:** moveTo would move the template itself.

**Related concept:** Drive · code section `h2`

## 4. What due value does the script send for a start of 23 March and -3 days?

_method · mc_

- A) 2026-03-20T00:00:00.000Z
- B) 2026-03-20
- C) 20/03/2026
- D) a Date object

**Answer:** A) 2026-03-20T00:00:00.000Z

**Explanation:** The Tasks API stores the date part of an RFC 3339 timestamp.

**Common misreading:** The time part is ignored by Tasks.

**Related concept:** Tasks due dates · code section `h3`

## 5. The sample is onboarded twice. How many drafts exist after the second run?

_prediction · predict_

**Answer:** 3

**Explanation:** r-0031 plus Ana's and Maya's; Complete rows are skipped.

**Common misreading:** Not 5.

**Related concept:** Idempotency · code section `h4`

## 6. Maya already has 1 of the 4 checklist tasks. How many are added?

_prediction · predict_

**Answer:** 3

**Explanation:** Her key is found for the first item.

**Common misreading:** Not 4.

**Related concept:** Deduplication · code section `h3`

## 7. Status says Stopped at welcome email draft: … What should HR check before running again?

_debugging · mc_

- A) Gmail Drafts: the draft may exist even though an error came back
- B) Nothing; just run again
- C) Delete the folder
- D) Untick Approved

**Answer:** A) Gmail Drafts: the draft may exist even though an error came back

**Explanation:** An error does not prove nothing happened.

**Common misreading:** Blind retries duplicate side effects.

**Related concept:** Retries · code section `h4`

## 8. Why does checkEmployees() exist next to onboardApproved()?

_architecture · mc_

- A) To preview problems without creating anything
- B) To send emails
- C) Because menus need two items
- D) To create tasks faster

**Answer:** A) To preview problems without creating anything

**Explanation:** Preview before acting.

**Common misreading:** A dry run builds trust.

**Related concept:** Preview · code section `h1`

## 9. Complete the task key: const key = "Onboarding " + id + ": " + __;

_modification · complete_

**Answer:** c.task

**Explanation:** Employee ID plus checklist item.

**Common misreading:** The title alone could change.

**Related concept:** Keys · code section `h3`

## 10. Describe another process in your work that could use approval, resumable steps and an audit log.

_transfer · short_

**Answer:** For example offboarding: when HR approves a leaving date, create a handover document, tasks for IT and the manager, and a farewell email draft, each step stored so a failure can resume.

**Explanation:** The same pattern fits many processes.

**Common misreading:** One big function is hard to resume.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Approval switch
- Steps with stored results
- Duplicate prevention
- Audit log

