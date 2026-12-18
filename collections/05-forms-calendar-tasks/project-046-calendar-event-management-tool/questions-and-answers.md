# Project 46 — Questions and answers

## 1. Why is there a separate preview?

_concept · mc_

- A) To see every change and problem before anything in Calendar is touched
- B) Calendar requires it
- C) It is faster
- D) To send invitations

**Answer:** A) To see every change and problem before anything in Calendar is touched

**Explanation:** Plan, then act.

**Common misreading:** Preview and apply share planRow().

**Related concept:** Preview then apply · code section `h2`

## 2. Why are cancelled events renamed instead of deleted?

_concept · mc_

- A) Renaming can be undone and keeps the guests and history; deleting cannot
- B) Apps Script cannot delete events
- C) To save quota
- D) Deleted events come back

**Answer:** A) Renaming can be undone and keeps the guests and history; deleting cannot

**Explanation:** Reversible actions.

**Common misreading:** A person deletes it in Calendar if needed.

**Related concept:** Safe changes · code section `h2`

## 3. Which option stops createEvent() from emailing guests?

_method · mc_

- A) sendInvites: false
- B) notify: false
- C) guests: ""
- D) silent: true

**Answer:** A) sendInvites: false

**Explanation:** A documented advanced argument.

**Common misreading:** Leaving guests out also avoids it, but then they are not on the event.

**Related concept:** Invitations · code section `h4`

## 4. How does an event remember which row it belongs to?

_method · mc_

- A) event.setTag("sheetEventId", id)
- B) event.setDescription(id)
- C) event.setId(id)
- D) PropertiesService

**Answer:** A) event.setTag("sheetEventId", id)

**Explanation:** Tags are private key/values on the event.

**Common misreading:** setId() does not exist.

**Related concept:** Event tags · code section `h4`

## 5. An event runs 13:00–14:30. A row asks for 14:30–15:00. Conflict or not? (answer conflict or free)

_prediction · predict_

**Answer:** free

**Explanation:** getEvents() returns events that overlap; touching is not overlapping.

**Common misreading:** End equals start is fine.

**Related concept:** Overlap · code section `h2`

## 6. Apply runs twice on the sample. How many events are created on the second run?

_prediction · predict_

**Answer:** 0

**Explanation:** The IDs are stored.

**Common misreading:** Not 1.

**Related concept:** Idempotency · code section `h5`

## 7. Preview says Ready to create for an event you can see in Calendar. What do you check first?

_debugging · mc_

- A) Whether the row's Calendar Event ID was cleared or changed
- B) The time zone
- C) Gmail
- D) The menu

**Answer:** A) Whether the row's Calendar Event ID was cleared or changed

**Explanation:** The ID is the link.

**Common misreading:** The tag can find it again.

**Related concept:** Debugging · code section `h2`

## 8. Why is planRow() free of any calendar changes?

_architecture · mc_

- A) So preview can call it safely and apply acts on exactly the same plan
- B) Calendar is read-only
- C) To make it slower
- D) To avoid tests

**Answer:** A) So preview can call it safely and apply acts on exactly the same plan

**Explanation:** Pure decisions, separate actions.

**Common misreading:** Side effects belong in apply.

**Related concept:** Separation · code section `h2`

## 9. Complete the time comparison: ev.getEndTime().____() !== spec.end.getTime()

_modification · complete_

**Answer:** getTime

**Explanation:** Compare milliseconds.

**Common misreading:** Dates are objects.

**Related concept:** Equality · code section `h3`

## 10. What else could be kept in step with a sheet this way?

_transfer · short_

**Answer:** Room bookings, course schedules, shift rotas, holiday calendars, maintenance windows, release dates.

**Explanation:** Sheet as source, calendar as view.

**Common misreading:** Not only events for teams.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the records
- Names the link (ID or tag)
- Says who approves

