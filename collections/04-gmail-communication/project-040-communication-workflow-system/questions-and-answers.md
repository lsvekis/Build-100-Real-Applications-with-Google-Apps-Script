# Project 40 — Questions and answers

## 1. Why do both the template and the campaign need an approval?

_concept · mc_

- A) One approves the words, the other approves who receives them; both mistakes are common
- B) Gmail requires two approvals
- C) It is faster
- D) To fill the Audit Log

**Answer:** A) One approves the words, the other approves who receives them; both mistakes are common

**Explanation:** Four-eyes principle.

**Common misreading:** One approval does not cover both decisions.

**Related concept:** Approvals · code section `h1`

## 2. Why is a blocked campaign written to the Audit Log?

_concept · mc_

- A) Failures and refusals are part of the history people will ask about
- B) To fill the sheet
- C) Gmail needs it
- D) It retries later

**Answer:** A) Failures and refusals are part of the history people will ask about

**Explanation:** Audit everything.

**Common misreading:** Logs are not only for successes.

**Related concept:** Audit trails · code section `h5`

## 3. What does the search in:sent to:keiko@sato.example subject:"Winter offers for Sato Design" return?

_method · mc_

- A) Threads with a message you sent to Keiko with that subject
- B) Only Keiko's replies
- C) Drafts
- D) All of Keiko's email

**Answer:** A) Threads with a message you sent to Keiko with that subject

**Explanation:** in:sent limits to threads with your messages.

**Common misreading:** Drafts are not sent messages.

**Related concept:** Search · code section `h4`

## 4. How does trackOutbox() know a draft still exists?

_method · mc_

- A) It collects the IDs from GmailApp.getDrafts()
- B) It opens each draft by URL
- C) It searches in:drafts
- D) It reads the Outbox only

**Answer:** A) It collects the IDs from GmailApp.getDrafts()

**Explanation:** One call, a lookup object.

**Common misreading:** The Outbox alone cannot know.

**Related concept:** Reconciliation · code section `h4`

## 5. With the sample data, how many contacts are Ready for SPRING-26 if Priya's First Name is filled in?

_prediction · predict_

**Answer:** 4

**Explanation:** Ana, Farah, Keiko and Priya.

**Common misreading:** George, Luis and Maya are still skipped.

**Related concept:** Checks · code section `h2`

## 6. What does placeholders("{{A}} {{B}} {{A}}") return?

_prediction · predict_

**Answer:** ["A", "B"]

**Explanation:** Each name once, in order.

**Common misreading:** Not three items.

**Related concept:** Placeholders · code section `h1`

## 7. An opted-out contact received a draft. Where do you look first?

_debugging · error_

- A) The opted-out check in recipientsFor()
- B) render()
- C) The Audit Log
- D) trackOutbox()

**Answer:** A) The opted-out check in recipientsFor()

**Explanation:** Investigation 2.

**Common misreading:** The template is not the cause.

**Related concept:** Debugging · code section `h2`

## 8. Why does prepareCampaignDrafts() stop at Max Drafts Per Run instead of doing everything?

_architecture · mc_

- A) Short runs stay within time and Gmail quotas, and the Outbox lets the next run continue safely
- B) Gmail allows only 20 drafts
- C) It is required by Sheets
- D) To make the log shorter

**Answer:** A) Short runs stay within time and Gmail quotas, and the Outbox lets the next run continue safely

**Explanation:** Batching with memory.

**Common misreading:** Without the Outbox, batching would cause duplicates.

**Related concept:** Batching · code section `h3`

## 9. Complete the composite key used for Outbox lookups: outboxKeys[c.id + "____" + x.Email]

_modification · complete_

**Answer:** |

**Explanation:** A separator that cannot appear in IDs or addresses.

**Common misreading:** Without a separator, keys can collide.

**Related concept:** Composite keys · code section `h3`

## 10. Which parts of this workflow would you keep for any automated message system?

_transfer · short_

**Answer:** Approval of content and audience, consent checks, a preview, a per-run limit, a record of each message and an audit log.

**Explanation:** These are the safety rails.

**Common misreading:** Automation without rails scales mistakes.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names approval
- Names consent
- Names tracking or audit

