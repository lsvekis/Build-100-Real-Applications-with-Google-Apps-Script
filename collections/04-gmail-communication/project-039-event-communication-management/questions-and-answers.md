# Project 39 — Questions and answers

## 1. Why does each message type have its own column?

_concept · mc_

- A) The column records that the message was prepared, so it is never prepared twice
- B) Gmail needs it
- C) It is faster
- D) Templates are stored there

**Answer:** A) The column records that the message was prepared, so it is never prepared twice

**Explanation:** State in the sheet.

**Common misreading:** A draft ID means prepared, not sent.

**Related concept:** Idempotency · code section `h5`

## 2. Why does decide() return a reason even when no message is due?

_concept · mc_

- A) The preview can explain every row, which makes mistakes easy to spot
- B) Gmail requires it
- C) To fill the Notes column
- D) It is shorter

**Answer:** A) The preview can explain every row, which makes mistakes easy to spot

**Explanation:** Explainable decisions.

**Common misreading:** "Nothing" is also a decision.

**Related concept:** Explainability · code section `h2`

## 3. What does Utilities.formatDate(date, tz, "EEEE d MMMM") give for 18 March 2026?

_method · mc_

- A) Wednesday 18 March
- B) Wed 18 Mar
- C) 18/03/2026
- D) 2026-03-18

**Answer:** A) Wednesday 18 March

**Explanation:** EEEE is the full weekday, MMMM the full month.

**Common misreading:** EEE and MMM are short forms.

**Related concept:** Date formats · code section `h4`

## 4. Which call creates the invitation?

_method · mc_

- A) GmailApp.createDraft(email, subject, body)
- B) GmailApp.sendEmail(email, subject, body)
- C) MailApp.sendEmail(…)
- D) GmailApp.createInvitation(…)

**Answer:** A) GmailApp.createDraft(email, subject, body)

**Explanation:** Draft-first.

**Common misreading:** sendEmail would send immediately.

**Related concept:** Drafts · code section `h5`

## 5. Status Confirmed, Confirmation Draft filled, Reminder Draft empty, 5 days left, Reminder Days 2. What does decide() return as type?

_prediction · predict_

**Answer:** "" (nothing yet)

**Explanation:** Reminder later.

**Common misreading:** Reminders wait until Reminder Days.

**Related concept:** Decisions · code section `h2`

## 6. What does whenText(0) return?

_prediction · predict_

**Answer:** today

**Explanation:** 0 days left.

**Common misreading:** Not "in 0 days".

**Related concept:** Wording · code section `h4`

## 7. A reminder says tomorrow but the event is in two days. Where do you look?

_debugging · error_

- A) daysBetween(): it should count calendar days
- B) fillTemplate()
- C) readTemplates()
- D) The Status column

**Answer:** A) daysBetween(): it should count calendar days

**Explanation:** Investigation 2.

**Common misreading:** The template is fine.

**Related concept:** Debugging · code section `h3`

## 8. Why do the preview and prepare functions share context_() and decide()?

_architecture · mc_

- A) The preview shows exactly what prepare will do
- B) To save memory
- C) Gmail requires it
- D) Triggers need it

**Answer:** A) The preview shows exactly what prepare will do

**Explanation:** One source of truth.

**Common misreading:** Two copies would drift apart.

**Related concept:** Reuse · code section `h2`

## 9. Complete the reminder check: if (!r[5] && daysLeft ____ event.reminderDays)

_modification · complete_

**Answer:** <=

**Explanation:** Due on the day and every day after, until prepared.

**Common misreading:** === would miss a day if the script did not run.

**Related concept:** Comparisons · code section `h2`

## 10. What other sequence of messages could work like this?

_transfer · short_

**Answer:** Onboarding emails for new staff, course welcome and reminders, appointment confirmations, renewal notices, volunteer shifts.

**Explanation:** Status plus a column per step.

**Common misreading:** It is not only for events.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the steps
- Names the status that drives them
- Names how each step is recorded

