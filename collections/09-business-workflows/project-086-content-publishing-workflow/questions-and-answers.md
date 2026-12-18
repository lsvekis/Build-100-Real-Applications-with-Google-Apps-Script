# Project 86 — Questions and answers

## 1. Why does each item move at most one stage per run?

_concept · mc_

- A) So every decision is made by a person and seen before the next step
- B) Sheets limits it
- C) To save quota
- D) Drafts need it

**Answer:** A) So every decision is made by a person and seen before the next step

**Explanation:** One step per decision.

**Common misreading:** Faster is not better when a reviewer is skipped.

**Related concept:** State machine · code section `h2`

## 2. Why does fromAccepted_() look for a file with the item's name first?

_concept · mc_

- A) A run that stopped after copying must not lead to a second copy
- B) Drive requires it
- C) To find the template
- D) To share the file

**Answer:** A) A run that stopped after copying must not lead to a second copy

**Explanation:** Idempotent create.

**Common misreading:** Retries happen.

**Related concept:** Recovery · code section `h3`

## 3. Which call fills {{TITLE}} in the copied document?

_method · mc_

- A) body.replaceText("\\{\\{TITLE\\}\\}", title)
- B) body.replace("{{TITLE}}", title)
- C) doc.setTitle(title)
- D) DriveApp.replace("TITLE")

**Answer:** A) body.replaceText("\\{\\{TITLE\\}\\}", title)

**Explanation:** replaceText takes a regular expression.

**Common misreading:** Braces must be escaped.

**Related concept:** Docs · code section `h3`

## 4. What does GmailApp.createDraft() do?

_method · mc_

- A) Saves a message in Drafts without sending it
- B) Sends it
- C) Schedules it
- D) Creates a label

**Answer:** A) Saves a message in Drafts without sending it

**Explanation:** A person sends.

**Common misreading:** Drafts wait.

**Related concept:** Gmail · code section `h5`

## 5. advanceAll runs on the sample. How many rows does History have, header included?

_prediction · predict_

**Answer:** 7

**Explanation:** 1 + 5 + header.

**Common misreading:** C-204 did not move.

**Related concept:** History · code section `h1`

## 6. advanceAll runs twice. How many draft emails exist?

_prediction · predict_

**Answer:** 3

**Explanation:** The second run moves nothing.

**Common misreading:** Not 6.

**Related concept:** Idempotency · code section `h5`

## 7. An item returns to review a minute after changes were requested. What is the likely cause?

_debugging · mc_

- A) Ready was not cleared
- B) The reviewer clicked twice
- C) The lock failed
- D) The template changed

**Answer:** A) Ready was not cleared

**Explanation:** Reset what the earlier stage waits for.

**Common misreading:** Loops come from state.

**Related concept:** Debugging · code section `h5`

## 8. Why is every move appended to History instead of only changing Stage?

_architecture · mc_

- A) So anyone can see who moved where and when, and audits stay possible
- B) Sheets needs it
- C) To count words
- D) To send emails

**Answer:** A) So anyone can see who moved where and when, and audits stay possible

**Explanation:** An audit trail.

**Common misreading:** The current stage hides the path.

**Related concept:** Audit · code section `h1`

## 9. Complete so only https links are announced: if (!/^__:\/\//.test(url))

_modification · complete_

**Answer:** https

**Explanation:** Plain http is refused.

**Common misreading:** Check before announcing.

**Related concept:** Validation · code section `h5`

## 10. Describe another workflow in your work that could use stages, one step per decision and a history sheet.

_transfer · short_

**Answer:** For example policy updates: Draft, Legal review, Approved, Published; documents from a template, drafts to reviewers, every move in History.

**Explanation:** The same workflow pattern.

**Common misreading:** Automation follows decisions.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Named stages
- People decide
- Script follows up once
- History

