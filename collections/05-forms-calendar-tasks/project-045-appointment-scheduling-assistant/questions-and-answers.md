# Project 45 — Questions and answers

## 1. Why are proposals written to the sheet instead of booked in the calendar?

_concept · mc_

- A) The person has not accepted yet; booking before that would block time and send nothing useful
- B) CalendarApp cannot create events
- C) Sheets are faster
- D) To avoid authorization

**Answer:** A) The person has not accepted yet; booking before that would block time and send nothing useful

**Explanation:** Propose, then book.

**Common misreading:** Booking is the next project's job, after approval.

**Related concept:** Human approval · code section `h4`

## 2. Why are earlier proposals reserved?

_concept · mc_

- A) So two people are never offered the same time
- B) To speed up the script
- C) Calendar requires it
- D) To delete old rows

**Answer:** A) So two people are never offered the same time

**Explanation:** The calendar does not know about proposals.

**Common misreading:** Only events are visible to getEvents().

**Related concept:** Reservations · code section `h3`

## 3. Which call returns the events between two dates?

_method · mc_

- A) calendar.getEvents(start, end)
- B) calendar.getEventsBetween(start, end)
- C) CalendarApp.find(start, end)
- D) calendar.listEvents()

**Answer:** A) calendar.getEvents(start, end)

**Explanation:** Overlapping events, all-day included.

**Common misreading:** getEventsForDay() is for one day.

**Related concept:** Reading events · code section `h1`

## 4. What does getStartTime() return for an all-day event?

_method · mc_

- A) Midnight at the start of the day
- B) null
- C) An error
- D) The time the event was created

**Answer:** A) Midnight at the start of the day

**Explanation:** So the whole day is busy.

**Common misreading:** isAllDayEvent() tells you which kind it is.

**Related concept:** All-day events · code section `h1`

## 5. Day Start 09:00, Slot Minutes 30, a free window starts at 10:15. What is the first possible start?

_prediction · predict_

**Answer:** 10:30

**Explanation:** Rounded up to the grid.

**Common misreading:** Not 10:15.

**Related concept:** Slot grid · code section `h2`

## 6. An event runs 13:00–14:30 with a 15-minute buffer. When does the free time after it start?

_prediction · predict_

**Answer:** 14:45

**Explanation:** End plus buffer.

**Common misreading:** Not 14:30.

**Related concept:** Buffers · code section `h1`

## 7. Every request suddenly gets No times available. What do you check first?

_debugging · mc_

- A) The settings: Working Days, Day Start/End and Days Ahead, by running List free times
- B) Gmail
- C) The trigger
- D) The requests' emails

**Answer:** A) The settings: Working Days, Day Start/End and Days Ahead, by running List free times

**Explanation:** No free time means the settings or the calendar.

**Common misreading:** Free Times shows what the script sees.

**Related concept:** Debugging · code section `h5`

## 8. Why does the manifest use the calendar.readonly scope?

_architecture · mc_

- A) The script only reads the calendar, so it asks for no more access than it needs
- B) It is the only calendar scope
- C) Read-only is faster
- D) To hide events

**Answer:** A) The script only reads the calendar, so it asks for no more access than it needs

**Explanation:** Least privilege.

**Common misreading:** Booking would need the full scope.

**Related concept:** Scopes · code section `h1`

## 9. Complete the afternoon test: return start.____() >= 12;

_modification · complete_

**Answer:** getHours

**Explanation:** The hour in the script's time zone.

**Common misreading:** getDay() is the weekday.

**Related concept:** Dates · code section `h2`

## 10. What else could you schedule with free-time search?

_transfer · short_

**Answer:** Interviews, office hours, maintenance windows, room bookings, tutoring, support calls.

**Explanation:** Any time-boxed resource.

**Common misreading:** It is not only for clients.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names what is scheduled
- Names the constraints (hours, length, buffer)
- Says who approves before booking

