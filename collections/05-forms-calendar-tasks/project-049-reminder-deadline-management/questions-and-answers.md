# Project 49 — Questions and answers

## 1. Why one reminder per owner instead of one per deadline?

_concept · mc_

- A) One message with everything is easier to act on than many small ones
- B) Gmail limits drafts
- C) It is faster to code
- D) Owners prefer email

**Answer:** A) One message with everything is easier to act on than many small ones

**Explanation:** Respect attention.

**Common misreading:** More emails do not mean more action.

**Related concept:** Message design · code section `h3`

## 2. Why is a finished deadline's marker renamed instead of deleted?

_concept · mc_

- A) The calendar keeps a record that the work was done, and renaming can be undone
- B) Deleting is not possible
- C) To save quota
- D) To send an invitation

**Answer:** A) The calendar keeps a record that the work was done, and renaming can be undone

**Explanation:** History matters.

**Common misreading:** Nothing is ever deleted by these tools.

**Related concept:** Safe changes · code section `h4`

## 3. Which call moves an all-day marker to another day?

_method · mc_

- A) event.setAllDayDate(date)
- B) event.setTime(date)
- C) event.move(date)
- D) calendar.moveEvent(id, date)

**Answer:** A) event.setAllDayDate(date)

**Explanation:** The all-day setter.

**Common misreading:** setTime() makes it a timed event.

**Related concept:** All-day events · code section `h4`

## 4. Which builder runs a function every day around 8:00?

_method · mc_

- A) ScriptApp.newTrigger(fn).timeBased().everyDays(1).atHour(8).create()
- B) ScriptApp.daily(fn, 8)
- C) Utilities.schedule(fn, "08:00")
- D) ScriptApp.newTrigger(fn).onOpen()

**Answer:** A) ScriptApp.newTrigger(fn).timeBased().everyDays(1).atHour(8).create()

**Explanation:** A clock trigger.

**Common misreading:** atHour() picks the hour window.

**Related concept:** Triggers · code section `h5`

## 5. Today is Monday 16 March. How many days is a deadline on Friday 13 March from today?

_prediction · predict_

**Answer:** -3

**Explanation:** Negative means overdue.

**Common misreading:** Not 3.

**Related concept:** Day counts · code section `h2`

## 6. Reminder Days is 7. Is a deadline 7 days away reminded today? (yes or no)

_prediction · predict_

**Answer:** no

**Explanation:** days < 7 only.

**Common misreading:** The window is 0–6 days.

**Related concept:** Windows · code section `h2`

## 7. People say they get the same reminder twice a day. What do you check first?

_debugging · mc_

- A) Whether Last Reminder is being written, and whether two triggers exist
- B) The time zone of Gmail
- C) The marker titles
- D) The owner names

**Answer:** A) Whether Last Reminder is being written, and whether two triggers exist

**Explanation:** Memory and schedule.

**Common misreading:** Two triggers and no memory both cause it.

**Related concept:** Debugging · code section `h5`

## 8. Why does markerAction() only return a word?

_architecture · mc_

- A) The decision can be tested with a fake event; the caller does the calendar work
- B) Apps Script cannot return objects
- C) To save memory
- D) Calendar requires it

**Answer:** A) The decision can be tested with a fake event; the caller does the calendar work

**Explanation:** Decide, then act.

**Common misreading:** Tests.gs uses fake events.

**Related concept:** Testable design · code section `h4`

## 9. Complete the skip rule: if (days >= ctx.settings.____) return;

_modification · complete_

**Answer:** reminderDays

**Explanation:** The horizon setting.

**Common misreading:** Not 7: it is configurable.

**Related concept:** Settings · code section `h3`

## 10. What other dates could you remind people about this way?

_transfer · short_

**Answer:** Contract renewals, certificate expiries, invoice due dates, review dates, licence renewals, birthdays.

**Explanation:** Any owned date.

**Common misreading:** Not only project deadlines.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the dates
- Names the owner field
- Says how repeats are prevented

