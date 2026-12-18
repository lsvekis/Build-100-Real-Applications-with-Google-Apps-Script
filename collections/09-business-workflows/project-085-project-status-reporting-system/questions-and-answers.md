# Project 85 — Questions and answers

## 1. Why is each weekly report recorded in Report Log by its Monday?

_concept · mc_

- A) So a second run in the same week creates nothing
- B) Docs needs it
- C) To sort the reports
- D) To share them

**Answer:** A) So a second run in the same week creates nothing

**Explanation:** An idempotency key.

**Common misreading:** Checking by document name alone breaks when someone renames it.

**Related concept:** Idempotency · code section `h4`

## 2. Why is the folder checked before DocumentApp.create()?

_concept · mc_

- A) So a bad folder ID stops the run before anything is created
- B) It is faster
- C) Docs requires a folder
- D) To share the folder

**Answer:** A) So a bad folder ID stops the run before anything is created

**Explanation:** Check before create.

**Common misreading:** Failures in the middle leave stray files.

**Related concept:** Failure recovery · code section `h4`

## 3. Which call installs the Monday trigger?

_method · mc_

- A) ScriptApp.newTrigger("weeklyRun").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create()
- B) ScriptApp.weekly("weeklyRun")
- C) Utilities.sleep(604800000)
- D) LockService.schedule("MONDAY")

**Answer:** A) ScriptApp.newTrigger("weeklyRun").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create()

**Explanation:** A time-driven trigger.

**Common misreading:** Scripts do not keep running.

**Related concept:** Triggers · code section `h5`

## 4. What does lock.tryLock(30000) return when another run holds the lock for 30 seconds?

_method · mc_

- A) false
- B) It throws at once
- C) true
- D) null

**Answer:** A) false

**Explanation:** tryLock returns false; waitLock throws.

**Common misreading:** The run must check the result.

**Related concept:** Locks · code section `h5`

## 5. weeklyReport runs twice on the sample. How many documents are in Status reports?

_prediction · predict_

**Answer:** 2

**Explanation:** Last week's and this week's.

**Common misreading:** Not 3.

**Related concept:** Idempotency · code section `h4`

## 6. What is Office move's Done %?

_prediction · predict_

**Answer:** 67

**Explanation:** 2 of 3, rounded.

**Common misreading:** Not 66.

**Related concept:** Progress · code section `h2`

## 7. A finished project shows Overdue. What is the likely cause?

_debugging · mc_

- A) Overdue is checked before Complete
- B) The milestones are wrong
- C) The lock is busy
- D) The report already exists

**Answer:** A) Overdue is checked before Complete

**Explanation:** Rule order.

**Common misreading:** Order is policy.

**Related concept:** Rules · code section `h3`

## 8. Why does weeklyRun() release the lock in finally?

_architecture · mc_

- A) So the lock is released even when the report fails
- B) finally is faster
- C) Locks need it to start
- D) To retry the report

**Answer:** A) So the lock is released even when the report fails

**Explanation:** try … finally.

**Common misreading:** An error would otherwise keep the lock until the script ends.

**Related concept:** Concurrency · code section `h5`

## 9. Complete so the report looks two weeks ahead: horizonDays: __,

_modification · complete_

**Answer:** 14

**Explanation:** One setting.

**Common misreading:** Not in weeklyReport.

**Related concept:** Configuration · code section `h2`

## 10. Describe another weekly report in your work that could follow this pattern.

_transfer · short_

**Answer:** For example a support backlog: tickets and SLAs in two sheets, a health rule per queue, and one Monday document logged by week.

**Explanation:** The same reporting pattern.

**Common misreading:** Reports need keys too.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Two related sheets
- Ordered rules
- One report per period, logged
- Check resources first

