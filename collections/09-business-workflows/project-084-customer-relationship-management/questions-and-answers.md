# Project 84 — Questions and answers

## 1. Why is each logged email keyed by its message ID?

_concept · mc_

- A) So running the log again never adds the same message twice
- B) Gmail requires it
- C) To sort the log
- D) To find attachments

**Answer:** A) So running the log again never adds the same message twice

**Explanation:** Idempotent logging.

**Common misreading:** Dates and subjects are not unique.

**Related concept:** Keys · code section `h2`

## 2. Why is Gmail only read?

_concept · mc_

- A) A CRM log should never change, send or delete mail
- B) Writing is not possible
- C) To save quota
- D) Because of the horizon

**Answer:** A) A CRM log should never change, send or delete mail

**Explanation:** Least privilege.

**Common misreading:** The manifest asks only for gmail.readonly.

**Related concept:** Permissions · code section `h1`

## 3. Which query finds mail from or to ben@lakeside.example in the last 30 days?

_method · mc_

- A) {from:ben@lakeside.example to:ben@lakeside.example} newer_than:30d
- B) from:ben@lakeside.example AND to:ben@lakeside.example
- C) ben@lakeside.example last:30
- D) in:ben newer:30

**Answer:** A) {from:ben@lakeside.example to:ben@lakeside.example} newer_than:30d

**Explanation:** Braces mean OR.

**Common misreading:** Space alone means AND.

**Related concept:** Gmail search · code section `h1`

## 4. How does the script know a follow-up task was completed?

_method · mc_

- A) Tasks.Tasks.get() returns status completed and a completed time
- B) The sheet says so
- C) Gmail sends a notice
- D) The due date passed

**Answer:** A) Tasks.Tasks.get() returns status completed and a completed time

**Explanation:** Read the source of truth.

**Common misreading:** The sheet follows Tasks.

**Related concept:** Tasks · code section `h3`

## 5. logEmails runs twice on the sample. How many rows does Interactions have, header included?

_prediction · predict_

**Answer:** 7

**Explanation:** 2 + 4 + header.

**Common misreading:** Not 11.

**Related concept:** Idempotency · code section `h2`

## 6. scheduleFollowUps runs twice. How many tasks are in the CRM list?

_prediction · predict_

**Answer:** 5

**Explanation:** Two existing plus three; open tasks are kept.

**Common misreading:** Not 8.

**Related concept:** One open item · code section `h4`

## 7. A new follow-up task is due in the past. What is the likely cause?

_debugging · mc_

- A) It was scheduled from the old due date instead of the completion date
- B) The horizon is too long
- C) Gmail was searched too far back
- D) The stage is Won

**Answer:** A) It was scheduled from the old due date instead of the completion date

**Explanation:** Base the next step on completion.

**Common misreading:** Old dates linger.

**Related concept:** Scheduling · code section `h3`

## 8. Why are tasks only created for follow-ups within 7 days?

_architecture · mc_

- A) A short task list is acted on; far dates stay as Scheduled in the sheet
- B) Tasks cannot hold far dates
- C) To save quota
- D) Gmail limits it

**Answer:** A) A short task list is acted on; far dates stay as Scheduled in the sheet

**Explanation:** The horizon.

**Common misreading:** More reminders are not better.

**Related concept:** Design · code section `h4`

## 9. Complete: if (dayKey_(next) > __) return { … "Scheduled " … };

_modification · complete_

**Answer:** horizon

**Explanation:** Today + horizonDays as a day key.

**Common misreading:** Compare days, not times.

**Related concept:** Day keys · code section `h4`

## 10. Describe another list in your work that could log Gmail history and create one follow-up task per record.

_transfer · short_

**Answer:** For example suppliers: log emails per supplier, set a review date and create one task when a contract review is near; completion schedules the next review.

**Explanation:** The same CRM pattern.

**Common misreading:** Reminders need state.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- History by message ID
- Stages or states
- One task per record
- Completion drives the next date

