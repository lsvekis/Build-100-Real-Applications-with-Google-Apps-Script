# Project 74 — Questions and answers

## 1. Why does the script create drafts instead of sending emails?

_concept · mc_

- A) A person reads, edits and sends each email; the script never sends on its own
- B) Gmail cannot send from Apps Script
- C) Drafts are cheaper
- D) Gemini requires it

**Answer:** A) A person reads, edits and sends each email; the script never sends on its own

**Explanation:** Human in the loop.

**Common misreading:** Apps Script can send email; this application chooses not to.

**Related concept:** Human in the loop · code section `h4`

## 2. Why is the recipient's address not in the prompt?

_concept · mc_

- A) The model does not need it to write the email, so it is not shared
- B) Gemini refuses addresses
- C) It would break the schema
- D) Addresses are too long

**Answer:** A) The model does not need it to write the email, so it is not shared

**Explanation:** Data minimization.

**Common misreading:** Send only what the task needs.

**Related concept:** Privacy · code section `h1`

## 3. What does GmailApp.createDraft(to, subject, body) do?

_method · mc_

- A) Creates a draft in Gmail Drafts without sending it
- B) Sends the email
- C) Schedules the email
- D) Opens Gmail

**Answer:** A) Creates a draft in Gmail Drafts without sending it

**Explanation:** Draft only.

**Common misreading:** A draft is not sent until someone sends it.

**Related concept:** GmailApp · code section `h4`

## 4. What does "a b".match(/x/g) return?

_method · mc_

- A) null
- B) []
- C) ""
- D) false

**Answer:** A) null

**Explanation:** No match gives null, hence the || [].

**Common misreading:** It is not an empty array.

**Related concept:** String.match · code section `h3`

## 5. The sample runs Write email text twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** Written rows are skipped; E-104 fails before a request.

**Common misreading:** Failed rows are tried again, but E-104 never reaches Gemini.

**Related concept:** Idempotency · code section `h5`

## 6. A body contains {{first_name}}. What does its Status start with?

_prediction · predict_

**Answer:** Check:

**Explanation:** A template tag is a placeholder.

**Common misreading:** It is not Ready for review.

**Related concept:** Verification · code section `h3`

## 7. createDraft() failed for a row. Why is it not retried automatically?

_debugging · mc_

- A) A draft may exist even when an error came back; a person checks first
- B) Retries are not allowed in Apps Script
- C) The quota is gone
- D) The row is deleted

**Answer:** A) A draft may exist even when an error came back; a person checks first

**Explanation:** Unknown side effect.

**Common misreading:** Retrying side effects can duplicate them.

**Related concept:** Retries · code section `h4`

## 8. Why are writing the text and creating drafts two separate menu items?

_architecture · mc_

- A) A person must review and approve between them
- B) Apps Script cannot do both
- C) To use two keys
- D) Gmail requires a delay

**Answer:** A) A person must review and approve between them

**Explanation:** Approval step.

**Common misreading:** Automation does not mean no review.

**Related concept:** Workflow · code section `h4`

## 9. Complete the check so only approved rows become drafts: if (String(r[8]).trim() !== "____") return;

_modification · complete_

**Answer:** Approved

**Explanation:** Exact text.

**Common misreading:** Not Ready for review.

**Related concept:** Workflow state · code section `h4`

## 10. Which emails would you draft this way, what would you check in the text, and who would approve them?

_transfer · short_

**Answer:** For example renewal reminders: check that the price and renewal date match the account sheet and that there is no placeholder; the account manager approves.

**Explanation:** Same pattern.

**Common misreading:** Every generated email deserves a reader.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names emails
- Names a check
- Names an approver

