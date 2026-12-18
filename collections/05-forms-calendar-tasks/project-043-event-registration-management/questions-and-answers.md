# Project 43 — Questions and answers

## 1. Why are statuses recomputed on every run instead of stored once?

_concept · mc_

- A) So a cancellation automatically gives the seat to the next person
- B) It is faster
- C) Forms requires it
- D) To change the draft

**Answer:** A) So a cancellation automatically gives the seat to the next person

**Explanation:** Allocation from scratch.

**Common misreading:** Cancelled is the one status kept.

**Related concept:** Recomputing state · code section `h3`

## 2. Why are rows sorted by Registered At before seats are given?

_concept · mc_

- A) Seats go to the people who registered first, whatever order the sheet is in
- B) Sorting is required by setValues()
- C) To group sessions
- D) It looks nicer

**Answer:** A) Seats go to the people who registered first, whatever order the sheet is in

**Explanation:** Fairness.

**Common misreading:** Someone may sort the sheet by name.

**Related concept:** Ordering · code section `h1`

## 3. Which call returns the answers of one registration?

_method · mc_

- A) response.getItemResponses()
- B) form.getItems()
- C) response.getAnswers()
- D) form.getResponse()

**Answer:** A) response.getItemResponses()

**Explanation:** One ItemResponse per answered question.

**Common misreading:** getItems() returns the questions, not the answers.

**Related concept:** Form responses · code section `h2`

## 4. How does the script stop new registrations?

_method · mc_

- A) form.setAcceptingResponses(false)
- B) form.close()
- C) form.deleteAllResponses()
- D) FormApp.lock()

**Answer:** A) form.setAcceptingResponses(false)

**Explanation:** The documented switch.

**Common misreading:** Deleting responses would lose data.

**Related concept:** Closing a form · code section `h4`

## 5. Capacity 2, waiting list 1, four valid registrations. What is the fourth person's status?

_prediction · predict_

**Answer:** Full

**Explanation:** 2 seats, 1 waiting, then Full.

**Common misreading:** Not Waitlisted 2.

**Related concept:** Allocation · code section `h3`

## 6. Priya is Waitlisted #1 and has a waiting-list draft. Ben cancels. After the next update and prepare, which draft does Priya get?

_prediction · predict_

**Answer:** A confirmation

**Explanation:** Confirmed without a confirmation draft.

**Common misreading:** The waiting-list draft does not count as a confirmation.

**Related concept:** Drafts · code section `h5`

## 7. Every new registration says Unknown session. Where do you look first?

_debugging · error_

- A) The question titles in REG_CONFIG.questions and in the form
- B) allocate()
- C) Gmail
- D) The trigger

**Answer:** A) The question titles in REG_CONFIG.questions and in the form

**Explanation:** Investigation 1.

**Common misreading:** The session names may be fine; the answer is empty.

**Related concept:** Debugging · code section `h2`

## 8. Why are updating registrations and preparing drafts two separate functions?

_architecture · mc_

- A) The organiser can check the seats before any email is prepared
- B) Gmail and Forms cannot be used together
- C) Triggers need it
- D) It is shorter

**Answer:** A) The organiser can check the seats before any email is prepared

**Explanation:** Review, then act.

**Common misreading:** The trigger only updates; drafts stay a deliberate step.

**Related concept:** Separation · code section `h5`

## 9. Complete the duplicate key: const key = email.toLowerCase() + "|" + ____;

_modification · complete_

**Answer:** s.name

**Explanation:** The same person may join two different sessions.

**Common misreading:** Email alone would block a second session.

**Related concept:** Composite keys · code section `h3`

## 10. What else could be allocated like this?

_transfer · short_

**Answer:** Course places, volunteer shifts, interview slots, sports teams, room bookings, tickets.

**Explanation:** Capacity plus a waiting list.

**Common misreading:** It is not only for events.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the limited resource
- Names the order rule
- Says what happens to a cancellation

