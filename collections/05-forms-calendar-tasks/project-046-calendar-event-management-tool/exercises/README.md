# Project 46 — Guided exercises

## 1. Read the plan (understand)

**Objective:** Follow each row through planRow().

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview changes.
2. Which event overlaps the retro?
3. What does Approved say for the follow-up?

<details><summary>Solution</summary>

Client review; it is not approved; [Cancelled] .

**Why:** Conflicts, approval and cancellation.

</details>

## 2. A different cancellation label (modify)

**Objective:** Change the configuration.

**Instructions:** Mark cancelled events with the prefix CANCELLED – (with spaces) by changing EVT_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The launch prep becomes CANCELLED – Product launch prep.

**Hints:**

1. Look at the top of Code.gs.
2. cancelPrefix.
3. "CANCELLED – ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  cancelPrefix: "[Cancelled] ",
```

with:

```javascript
  cancelPrefix: "CANCELLED – ",
```

**Why:** Labels are policy; keep them in one place.

</details>

## 3. List the sheet's events (build)

**Objective:** Write a report that reads the linked events.

**Instructions:** Add listSheetEvents(). After apply it logs the linked events in time order: Tue 15:00 Onboarding: Week 1; Thu 12:00 Apps Script clinic; Thu 16:00 [Cancelled] Product launch prep

**Starting point:** the complete solution with the `sample` data

**Expected result:** Tue 15:00 Onboarding: Week 1; Thu 12:00 Apps Script clinic; Thu 16:00 [Cancelled] Product launch prep

**Hints:**

1. Use context_() for the calendar and rows.
2. getEventById() for each stored ID.
3. Sort by getStartTime().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function context_() {
```

with:

```javascript
/** Logs the sheet's events that are in the calendar, in time order. */
function listSheetEvents() {
  const ctx = context_();
  const lines = ctx.rows.filter(r => String(r[COL.eventId]).trim())
    .map(r => ctx.cal.getEventById(String(r[COL.eventId]).trim()))
    .filter(e => e)
    .sort((a, b) => a.getStartTime() - b.getStartTime())
    .map(e => Utilities.formatDate(e.getStartTime(), Session.getScriptTimeZone(), "EEE HH:mm") + " " + e.getTitle());
  console.log(lines.join("; "));
  return lines;
}

function context_() {
```

**Why:** The stored IDs make the calendar searchable from the sheet.

</details>

## 4. Test the date comparison (test)

**Objective:** Protect differences() with a test.

**Instructions:** Add a test: an event and a row with the same times give no changes. Verify runs your tests on the real code and on a version that compares Dates with !==.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use fakeEvent("ev-1", "Clinic", at(12), at(13)).
2. differences(ev, toSpec(row("E-1", "Clinic", "12:00", "13:00")))
3. Expect [].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a cancelled row is marked once"
```

with:

```javascript
    test_("the same times are not a change", () => {
      assertEqual_(differences(fakeEvent("ev-1", "Clinic", at(12), at(13)), toSpec(row("E-1", "Clinic", "12:00", "13:00"))), []);
    }),
    test_("a cancelled row is marked once"
```

**Why:** Date equality is a classic bug; a test keeps it fixed.

</details>

## 5. Colour by approval (extend)

**Objective:** Use another CalendarEvent setter.

**Instructions:** When an event is created, colour it green with ev.setColor(CalendarApp.EventColor.PALE_GREEN).

**Starting point:** the complete solution with the `sample` data

**Expected result:** The clinic is pale green.

**Hints:**

1. After setTag().
2. CalendarApp.EventColor.PALE_GREEN.
3. Chain or a new line.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      ev.setTag(EVT_CONFIG.tagKey, id);
```

with:

```javascript
      ev.setTag(EVT_CONFIG.tagKey, id);
      ev.setColor(CalendarApp.EventColor.PALE_GREEN);
```

**Why:** Colours make sheet-managed events easy to spot.

</details>

## Debugging investigations

### An event that exists is ready to create

Someone cleared the Calendar Event ID column while tidying the sheet. Now the preview says Ready to create for the onboarding session, which is already in the calendar.

**Expected:** E-101: Ready to update: end time

**Actual:** Ran without an error, but the onboarding row says Ready to create; applying would put a second Onboarding: Week 1 in the calendar.

**Symptoms:**

- Preview offers to create an event that already exists
- Calendar Event ID is empty
- No conflict is reported

**Hints:**

1. How does planRow() find the existing event?
2. Look at column K of row 2.
3. Why is the existing event not reported as a conflict?

<details><summary>Cause and fix</summary>

The Calendar Event ID was cleared, so planRow() thinks the row is new; the tag stops it counting as a conflict

The stored ID is the row's link to its event. Restoring it fixes the row; the tag (sheetEventId) is what you would search for to find the ID again.

**Prevention:** Protect the Calendar Event ID column, or extend planRow() to search for the tag when the ID is empty.

</details>

### An event conflicts with itself

After a refactor of the conflict check, the onboarding row says Conflict with Onboarding: Week 1 when its end time changes.

**Expected:** E-101: Ready to update: end time

**Actual:** Ran without an error, but the onboarding row says Conflict with Onboarding: Week 1 and the launch prep is fine only because it is cancelled.

**Symptoms:**

- A row conflicts with an event of the same name
- Only rows with an event are affected
- New rows are fine

**Hints:**

1. Which events does getEvents() return for 15:00–16:30?
2. Is the row's own event among them?
3. Compare the chain with the original.

<details><summary>Cause and fix</summary>

The filter that removes the row's own event (same ID or tag) was deleted

When you move an event, its old time is in the calendar; that is not a conflict.

**Prevention:** Keep the "own event is not a conflict" test in Tests.gs.

</details>

### Guests got invitations

After a change to the create call, the Calendar tab shows simulated invitations for Ana and Ben when the clinic was created.

**Expected:** No invitations

**Actual:** Ran without an error, but the clinic was created with two simulated invitations.

**Symptoms:**

- Invitations recorded for new events
- Updated events are fine
- The trace mentions SIMULATED invitations

**Hints:**

1. Read the trace line for createEvent.
2. Look at the options object.
3. What does sendInvites do?

<details><summary>Cause and fix</summary>

sendInvites was switched to true in createEvent's options

Invitations email real people. The academy's tools never send them; a person sends them from Calendar when ready.

**Prevention:** Keep sendInvites: false in one place and test for noInvites.

</details>

## Experiments

1. **Move the retro** — Set Event Requests!D4 to 14:30 and E4 to 15:00. Predict: The team retro moves to 14:30–15:00. What does the preview say? Expected: 14:30 is exactly when the review ends, so there is no overlap.
2. **Approve the follow-up** — Set Event Requests!I5 to Yes. Predict: Approved for the budget follow-up becomes Yes. How many events are created? Expected: The clinic and the follow-up are created.
3. **A new room** — Set Event Requests!F2 to Room 5. Predict: The onboarding moves to Room 5 as well. What does the preview say? Expected: Both changes are listed.
4. **Someone deleted the event** — Set Event Requests!K2 to an ID that does not exist. Predict: The onboarding's Calendar Event ID points to an event that is gone. What happens on apply? Expected: The row is reported, not recreated.
5. **A guest for the onboarding** — Set Event Requests!H2 to maya.chen@example.com. Predict: A guest is added to the onboarding row. Is anyone emailed on apply? Expected: Updated: end time, guests; no invitation is sent.
