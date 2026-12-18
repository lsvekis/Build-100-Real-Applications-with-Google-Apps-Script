# Project 94 — Questions and answers

## 1. Why does a second Grade assessments run add no rows?

_concept · mc_

- A) Response IDs already in Scores are skipped
- B) The form stops accepting responses
- C) The trigger is removed
- D) Scores is cleared first

**Answer:** A) Response IDs already in Scores are skipped

**Explanation:** The response ID is the idempotency key.

**Common misreading:** Running twice must be safe.

**Related concept:** Idempotency · code section `h2`

## 2. Why are sessions scheduled without guests?

_concept · mc_

- A) So nobody is invited until the coordinator decides
- B) Guests are not supported
- C) To save quota
- D) Events with guests cannot have a room

**Answer:** A) So nobody is invited until the coordinator decides

**Explanation:** Invitations are emails to people.

**Common misreading:** Automation should not message people on its own.

**Related concept:** Safe side effects · code section `h1`

## 3. Which call gives the key that stops double grading?

_method · mc_

- A) FormResponse.getId()
- B) FormResponse.getTimestamp()
- C) Form.getTitle()
- D) ItemResponse.getItem()

**Answer:** A) FormResponse.getId()

**Explanation:** Each response has a stable ID.

**Common misreading:** Timestamps can repeat.

**Related concept:** Forms · code section `h2`

## 4. Which call finds a certificate left by a stopped run?

_method · mc_

- A) Folder.getFilesByName()
- B) DriveApp.getRootFolder()
- C) File.makeCopy()
- D) DocumentApp.create()

**Answer:** A) Folder.getFilesByName()

**Explanation:** The certificate's name is predictable.

**Common misreading:** Recovery needs a way to find earlier work.

**Related concept:** Recovery · code section `h4`

## 5. How many Enrolments are Complete after the nightly job on the sample?

_prediction · predict_

**Answer:** 2

**Explanation:** Ana and Maya.

**Common misreading:** Keiko needs 80.

**Related concept:** Status · code section `h3`

## 6. Luis scored 67 with a pass mark of 70 and attended his one session. What is the first word of his status?

_prediction · predict_

**Answer:** Not

**Explanation:** Not passed: best score 67%, pass mark 70%.

**Common misreading:** Attendance alone is not enough.

**Related concept:** Status · code section `h3`

## 7. A person's score is in Scores but their status says assessment not taken. What do you check first?

_debugging · mc_

- A) Whether the emails match exactly after lower-casing
- B) The calendar
- C) The certificate template
- D) The trigger

**Answer:** A) Whether the emails match exactly after lower-casing

**Explanation:** The key is course|email.

**Common misreading:** Same person, different spelling.

**Related concept:** Normalising · code section `h2`

## 8. Why are score_ and status_ separate from the functions that read sheets?

_architecture · mc_

- A) They are pure, so Tests.gs can check them without any service
- B) Apps Script requires it
- C) They run faster
- D) To use fewer scopes

**Answer:** A) They are pure, so Tests.gs can check them without any service

**Explanation:** Pure rules are easy to test.

**Common misreading:** Testing needs separation.

**Related concept:** Testable design · code section `h3`

## 9. Complete the line that releases the lock even after an error: } __ { lock.releaseLock(); }

_modification · complete_

**Answer:** finally

**Explanation:** try … finally.

**Common misreading:** catch alone does not run on success.

**Related concept:** Locking · code section `h5`

## 10. Describe another programme you could run this way: what is scheduled, what is graded, what makes someone complete, and what is issued.

_transfer · short_

**Answer:** For example a safety induction: site walk-throughs scheduled in Calendar, a 10-question quiz graded from a form, complete with the walk-through and 90%, and a signed-off Doc issued to the supervisor's folder.

**Explanation:** The same five steps.

**Common misreading:** The platform is a pattern, not a single course.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Scheduled sessions
- Graded assessment
- Completion rule
- Issued document

