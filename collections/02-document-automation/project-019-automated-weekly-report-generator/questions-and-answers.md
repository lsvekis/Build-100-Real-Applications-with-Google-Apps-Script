# Project 19 — Questions and answers

## 1. Why does the report cover the last full week instead of the last 7 days?

_concept · mc_

- A) Weeks are compared like for like, whatever day or time the script runs
- B) 7-day ranges cannot be calculated
- C) Triggers only run on Mondays
- D) To make the report shorter

**Answer:** A) Weeks are compared like for like, whatever day or time the script runs

**Explanation:** Monday-to-Sunday weeks are stable.

**Common misreading:** "Last 7 days" changes with the run time.

**Related concept:** Calendar weeks · code section `h2`

## 2. Why is Report Log checked before the document is created?

_concept · mc_

- A) So a second run in the same week creates nothing
- B) Logs must be read first
- C) To save the folder ID
- D) Documents need a log row

**Answer:** A) So a second run in the same week creates nothing

**Explanation:** Idempotency.

**Common misreading:** Triggers and people can both run it.

**Related concept:** Idempotency · code section `h6`

## 3. What does ScriptApp.newTrigger("generateWeeklyReport").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create() do?

_method · mc_

- A) Runs generateWeeklyReport every Monday between 7 and 8 a.m.
- B) Runs it once at 7 a.m. today
- C) Runs it every hour on Mondays
- D) Emails the report at 7

**Answer:** A) Runs generateWeeklyReport every Monday between 7 and 8 a.m.

**Explanation:** atHour() picks a one-hour window.

**Common misreading:** The exact minute is chosen by Google.

**Related concept:** Triggers · code section `h6`

## 4. Why does Triggers.gs check getProjectTriggers() first?

_method · mc_

- A) To avoid installing a second trigger that would run the report twice
- B) Triggers must be listed before use
- C) To read the time zone
- D) It is required by newTrigger()

**Answer:** A) To avoid installing a second trigger that would run the report twice

**Explanation:** Each create() adds another trigger.

**Common misreading:** Running the installer twice is a common mistake.

**Related concept:** Trigger management · code section `h6`

## 5. What does compare(45, 50, false).verdict return?

_prediction · predict_

**Answer:** better

**Explanation:** Down 10% and lower is better.

**Common misreading:** A decrease can be good.

**Related concept:** Direction-aware metrics · code section `h4`

## 6. If the report runs on Thursday, March 19, 2026, which date does the reported week start on?

_prediction · predict_

**Answer:** 2026-03-09

**Explanation:** The last full week before the week of March 16.

**Common misreading:** The week is not "the last 7 days".

**Related concept:** Calendar weeks · code section `h2`

## 7. The weekly totals are slightly lower than expected and the log says 12 rows this week. What do you check first?

_debugging · error_

- A) Whether the week's end date is included in the comparison
- B) The currency
- C) The trigger time
- D) Report Log

**Answer:** A) Whether the week's end date is included in the comparison

**Explanation:** Investigation 2.

**Common misreading:** Off-by-one errors hide at boundaries.

**Related concept:** Inclusive ranges · code section `h3`

## 8. Why is the trigger installer in its own file and not called by setup?

_architecture · mc_

- A) Scheduling is a deliberate step the owner takes once, after checking the report works
- B) Setup cannot call ScriptApp
- C) Triggers need their own project
- D) Files must be separated

**Answer:** A) Scheduling is a deliberate step the owner takes once, after checking the report works

**Explanation:** Test first, then schedule.

**Common misreading:** Automatic scheduling can surprise people.

**Related concept:** Deliberate automation · code section `h6`

## 9. Complete the call that moves the report into the folder: DriveApp.getFileById(doc.getId()).____(folder);

_modification · complete_

**Answer:** moveTo

**Explanation:** File.moveTo().

**Common misreading:** addFile() is the older way.

**Related concept:** Drive · code section `h6`

## 10. Which other recurring report could use a configuration sheet and a trigger like this?

_transfer · short_

**Answer:** Monthly finance summaries, daily stock levels, weekly class attendance, monthly website traffic, quarterly KPI reviews.

**Explanation:** Configure, compare, schedule.

**Common misreading:** Only the metrics and the schedule change.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a report
- Names its metrics and direction
- Names the schedule

