# Project 50 — Questions and answers

## 1. Why must every step be safe to run twice?

_concept · mc_

- A) The trigger runs everything after each sign-up, so repeated runs must only add what is new
- B) Apps Script runs each function twice
- C) To save quota
- D) Gmail requires it

**Answer:** A) The trigger runs everything after each sign-up, so repeated runs must only add what is new

**Explanation:** Idempotent steps.

**Common misreading:** Repeat runs are normal in automation.

**Related concept:** Idempotence · code section `h5`

## 2. Why does the Session ID appear in the form answer, the sheet, the event tag and the folder name?

_concept · mc_

- A) It is the key that joins every service to the same session
- B) Google requires an ID
- C) To make titles longer
- D) For sorting only

**Answer:** A) It is the key that joins every service to the same session

**Explanation:** One key everywhere.

**Common misreading:** Titles change; IDs should not.

**Related concept:** Keys · code section `h1`

## 3. Which call creates a brief from the template inside the session folder?

_method · mc_

- A) template.makeCopy(name, folder)
- B) DocumentApp.copy(template)
- C) folder.addFile(template)
- D) DriveApp.duplicate(template, folder)

**Answer:** A) template.makeCopy(name, folder)

**Explanation:** makeCopy with a destination.

**Common misreading:** The template itself is never edited.

**Related concept:** Templates · code section `h3`

## 4. Which builder runs a function after each form submission?

_method · mc_

- A) ScriptApp.newTrigger(fn).forForm(formId).onFormSubmit().create()
- B) FormApp.onSubmit(fn)
- C) ScriptApp.newTrigger(fn).timeBased().everyMinutes(1)
- D) form.addTrigger(fn)

**Answer:** A) ScriptApp.newTrigger(fn).forForm(formId).onFormSubmit().create()

**Explanation:** A form trigger.

**Common misreading:** A time trigger would poll instead.

**Related concept:** Triggers · code section `h5`

## 5. S-201 has capacity 3 and Ana is already Confirmed. Keiko, Maya and Priya sign up in that order. What is Priya's status?

_prediction · predict_

**Answer:** Full

**Explanation:** Ana, Keiko, Maya hold the three seats.

**Common misreading:** Existing rows count.

**Related concept:** Allocation · code section `h1`

## 6. A session is Proposed and has no event. What does eventAction() return?

_prediction · predict_

**Answer:** none

**Explanation:** Only approved sessions are scheduled.

**Common misreading:** Not create.

**Related concept:** Status · code section `h2`

## 7. Every brief says "No confirmed participants yet." What do you check first?

_debugging · mc_

- A) How participants_() matches registrations to the session
- B) The calendar ID
- C) The Gmail drafts
- D) The trigger

**Answer:** A) How participants_() matches registrations to the session

**Explanation:** The join.

**Common misreading:** Statuses can be right while the join is wrong.

**Related concept:** Debugging · code section `h3`

## 8. Why are the four steps separate functions that runEventSystem() calls in order?

_architecture · mc_

- A) Each can be run, tested and fixed alone, and the order makes later steps see earlier results
- B) Apps Script limits function length
- C) Triggers need four functions
- D) To make the menu longer

**Answer:** A) Each can be run, tested and fixed alone, and the order makes later steps see earlier results

**Explanation:** Composable steps.

**Common misreading:** One big function is harder to debug.

**Related concept:** Workflow design · code section `h5`

## 9. Complete the seat rule: return taken < s.____ ? "Confirmed" : "Full";

_modification · complete_

**Answer:** capacity

**Explanation:** The Capacity column.

**Common misreading:** Not a fixed number.

**Related concept:** Settings · code section `h1`

## 10. What other programme could this system run?

_transfer · short_

**Answer:** Conferences, webinars, open days, workshops, volunteer shifts, clinic appointments, onboarding cohorts.

**Explanation:** Any sign-up with sessions.

**Common misreading:** Not only training.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the programme
- Names what the form collects
- Says what the session pack holds

