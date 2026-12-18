# Project 45 — Guided exercises

## 1. Read the proposals (understand)

**Objective:** Follow requests through the free times.

**Instructions:** Use the trace, the Free Times sheet and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run List free times and Propose times.
2. Why is Tuesday 10:30 not offered to Dana?
3. What happens on Wednesday?

<details><summary>Solution</summary>

Keiko's (Tue 10:30 is reserved); the all-day Spring Product Workshop fills Wednesday; 240.

**Why:** Events, reservations and limits.

</details>

## 2. Two options per request (modify)

**Objective:** Change a configuration value.

**Instructions:** Offer at most two options per request by changing APPT_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Dana gets Tuesday and Thursday, with a blank Option 3.

**Hints:**

1. Look at the top of Code.gs.
2. options.
3. 2.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  options: 3,
```

with:

```javascript
  options: 2,
```

**Why:** Fewer, better options are easier to answer.

</details>

## 3. How busy is the week? (build)

**Objective:** Reuse freeTimes() for a report.

**Instructions:** Add busyShare(). It logs the share of working time that is busy, including buffers: Busy: 63% of working time.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Busy: 63% of working time

**Hints:**

1. freeTimes([], …) gives all working time.
2. Sum end - start of both lists.
3. Math.round(100 * (work - free) / work).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function fitsPreference(start, preferred) {
```

with:

```javascript
/** Logs the share of working time that is already busy. */
function busyShare() {
  const settings = readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(APPT_CONFIG.settingsSheet).getDataRange().getValues());
  const range = searchRange(settings, new Date());
  const work = freeTimes([], settings, range.start, range.end).reduce((n, w) => n + (w.end - w.start), 0);
  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end).reduce((n, w) => n + (w.end - w.start), 0);
  const pct = Math.round(100 * (work - free) / work);
  console.log("Busy: " + pct + "% of working time");
  return pct;
}

function fitsPreference(start, preferred) {
```

**Why:** The same functions answer more than one question.

</details>

## 4. Test the buffer (test)

**Objective:** Protect the clash check with a test.

**Instructions:** Add a test: with a time taken from 09:00 to 09:30 and a 15-minute buffer, a 30-minute request on an empty Tuesday is not offered 09:30. Verify runs your tests on the real code and on a version without the buffer in the clash check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the "already offered" test.
2. Expect the first option not to be Tue 09:30.
3. hhmm(options[0].start) !== "Tue 09:30".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("bad requests are explained"
```

with:

```javascript
    test_("the buffer applies after a reserved time", () => {
      const free = freeTimes([], settings, tue, wed);
      const options = optionsFor(req(30), free, [{ start: t(tue, 9), end: t(tue, 9, 30) }], settings);
      assertEqual_(hhmm(options[0].start) !== "Tue 09:30", true);
    }),
    test_("bad requests are explained"
```

**Why:** Buffers are invisible until they are missing.

</details>

## 5. Name the busy event (extend)

**Objective:** Explain No times available better.

**Instructions:** When a request gets no times, add the titles of the events on its days to the note: … to Wed 18 Mar. Busy: Spring Product Workshop.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Omar's note names the workshop.

**Hints:**

1. Keep the busy list in a variable in proposeAppointments().
2. Filter events that overlap req.earliest..req.latestEnd.
3. Join their titles with ", ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end);
  const sh = sheet_(ss, APPT_CONFIG.requestsSheet);
```

with:

```javascript
  const busy = busyTimes(calendarFor(settings), range.start, range.end);
  const free = freeTimes(busy, settings, range.start, range.end);
  const sh = sheet_(ss, APPT_CONFIG.requestsSheet);
```

In `Code.gs` replace:

```javascript
 + " to " + day_(new Date(req.latestEnd.getTime() - 1)) + "."];
```

with:

```javascript
 + " to " + day_(new Date(req.latestEnd.getTime() - 1)) + ". Busy: " + busy.filter(b => b.start < req.latestEnd && b.end > req.earliest).map(b => b.title).join(", ") + "."];
```

**Why:** A reason helps you decide whether to move something.

</details>

## Debugging investigations

### Nobody gets a time

Someone typed Working Days as Monday-Friday. Since then every new request says No times available.

**Expected:** Dana: Proposed

**Actual:** Ran without an error, but every new request is No times available, although the calendar has free time on Tuesday, Thursday and Friday.

**Symptoms:**

- Every request has no times
- List free times shows nothing
- The calendar is not full

**Hints:**

1. Run List free times: how many rows?
2. How does readSettings() split Working Days?
3. What does "Monday-Friday".slice(0, 3) give?

<details><summary>Cause and fix</summary>

Working Days is split on commas, so Monday-Friday becomes just Mon and only Mondays (none in the range) are working days

Settings are code written by people. Here the fix is the data: list the days, separated by commas.

**Prevention:** Validate Working Days and log the days the script understood.

</details>

### Back-to-back proposals

After a refactor Dana is offered Tuesday 11:00, straight after Keiko's 10:30–11:00, with no break.

**Expected:** Dana: Tue 11:30

**Actual:** Ran without an error, but Dana's first option is Tuesday 11:00.

**Symptoms:**

- Proposals touch each other
- Events still have their buffer
- Only proposals are affected

**Hints:**

1. Where is buf used?
2. Compare the clash line with the original.
3. Events get their buffer in freeTimes(); proposals only here.

<details><summary>Cause and fix</summary>

The clash check no longer adds the buffer around taken times

Events are cut out with a buffer in freeTimes(); proposals are only checked in optionsFor(), so the buffer must be there too.

**Prevention:** Keep the buffer test in Tests.gs.

</details>

### A time during the workshop

After a change to busyTimes(), Omar is offered Wednesday 09:00, the day of the all-day Spring Product Workshop.

**Expected:** Omar: No times available

**Actual:** Ran without an error, but Omar is offered Wednesday 09:00 and Dana a Wednesday time too.

**Symptoms:**

- Wednesday looks free
- Timed events are respected
- The Calendar tab shows the workshop

**Hints:**

1. Which events does busyTimes() keep?
2. What is isAllDayEvent() for the workshop?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The new filter drops all-day events, so Wednesday has no busy time

An all-day event is busy for the whole day unless you decide otherwise; filtering it needs a reason, such as a free/busy setting.

**Prevention:** Keep the all-day test in Tests.gs.

</details>

## Experiments

1. **No buffer** — Set Scheduling Settings!B6 to 0. Predict: Buffer Minutes becomes 0. When is Dana's Tuesday option? Expected: Dana is offered 11:00, right after Keiko's 10:30–11:00.
2. **A shorter horizon** — Set Scheduling Settings!B7 to 3. Predict: Days Ahead becomes 3 (Tuesday to Thursday). How many options does Dana get? Expected: Tuesday and Thursday only; the note says so.
3. **Luis is flexible** — Set Appointment Requests!G4 to Any. Predict: Luis changes Morning to Any. How many options does he get? Expected: Three options on three days.
4. **A quick call for Omar** — Set Appointment Requests!D6 to 15 and F6 to 2026-03-20. Predict: Omar now needs only 15 minutes, any day until Friday. When is his first option? Expected: Thursday 09:00 fits in the 15-minute gap before budget planning; Friday 11:30 is the second option.
5. **An earlier start** — Set Scheduling Settings!B3 to 08:00. Predict: Day Start becomes 08:00. How many options does Luis get? Expected: Dana moves to 08:00 slots, which frees Tuesday 11:30 for Luis; he gets Tuesday and Friday.
