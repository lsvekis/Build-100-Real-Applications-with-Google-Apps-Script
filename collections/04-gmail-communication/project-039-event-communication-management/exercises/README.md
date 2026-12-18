# Project 39 — Guided exercises

## 1. Read the decisions (understand)

**Objective:** Follow the participants through decide().

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview messages.
2. Look at Ben's row after Prepare drafts.
3. Why does George get nothing?

<details><summary>Solution</summary>

In confirmation; his status is Invited, so the script waits for his reply; decide().

**Why:** Status, columns and days left decide everything.

</details>

## 2. A different date style (modify)

**Objective:** Change the date format in the configuration.

**Instructions:** Write dates as 18 Mar 2026 in every message by changing EVENT_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Subjects say on 18 Mar 2026.

**Hints:**

1. Look at the top of Code.gs.
2. dateFormat is used for Date and RSVP By.
3. d MMM yyyy.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "EEEE d MMMM",
```

with:

```javascript
  dateFormat: "d MMM yyyy",
```

**Why:** One format setting keeps every template consistent.

</details>

## 3. RSVP summary (build)

**Objective:** Write a report from the participants.

**Instructions:** Add rsvpSummary(). It counts named participants by status and logs: RSVPs: 3 confirmed, 1 invited, 1 declined, 3 without a status.

**Starting point:** the complete solution with the `sample` data

**Expected result:** RSVPs: 3 confirmed, 1 invited, 1 declined, 3 without a status

**Hints:**

1. Read Participants and skip rows without a name.
2. Compare lower-case trimmed statuses.
3. A helper n(status) keeps it short.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs how many participants have each status. */
function rsvpSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EVENT_CONFIG.sheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const n = s => rows.filter(r => String(r[2]).trim().toLowerCase() === s).length;
  console.log("RSVPs: " + n("confirmed") + " confirmed, " + n("invited") + " invited, " + n("declined") + " declined, " + n("") + " without a status");
  return rows.length;
}
```

**Why:** Organisers check numbers more often than drafts.

</details>

## 4. Test tomorrow (test)

**Objective:** Protect whenText() with a test.

**Instructions:** Add a test: whenText(1) is tomorrow. Verify runs your tests on the real code and on a version without the tomorrow case.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the whenText test.
2. assertEqual_(whenText(1), "tomorrow").
3. Without the case it says in 1 days.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("today and several days are written in words"
```

with:

```javascript
    test_("one day is tomorrow", () => {
      assertEqual_(whenText(1), "tomorrow");
    }),
    test_("today and several days are written in words"
```

**Why:** "in 1 days" is the kind of mistake every participant notices.

</details>

## 5. Copy the organiser (extend)

**Objective:** Add an option for one message type.

**Instructions:** Add an Organizer Email row to Event. When it is filled, confirmation drafts are created with that address in cc; invitations and reminders are not.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ben's confirmation has cc sam.rivera@northwind.example; Farah's invitation has no cc.

**Hints:**

1. Read map["Organizer Email"] in readEvent().
2. Pass a fourth argument to createDraft only for Confirmation.
3. { cc: ctx.event.organizerEmail }.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
rsvpBy: map["RSVP By"], reminderDays };
```

with:

```javascript
rsvpBy: map["RSVP By"], reminderDays, organizerEmail: String(map["Organizer Email"] || "").trim() };
```

In `Code.gs` replace:

```javascript
fillTemplate(t.subject, values), fillTemplate(t.body, values));
```

with:

```javascript
fillTemplate(t.subject, values), fillTemplate(t.body, values), d.type === "Confirmation" && ctx.event.organizerEmail ? { cc: ctx.event.organizerEmail } : {});
```

**Why:** Options can depend on the message type.

</details>

## Debugging investigations

### Nothing is prepared

Someone edited the reminder text and now both menu items stop with an error.

**Expected:** Prepared 4 draft(s): 2 invitation, 1 confirmation, 1 reminder · 1 skipped (invalid email). Nothing was sent.

**Actual:** Error: Event Templates: Reminder uses {{Room}}, which is not a known placeholder. Use one of: First Name, Name, Event, Date, Time, Location, RSVP By, Organizer, When.

**Symptoms:**

- No drafts at all
- The error names a template
- Invitations would have been fine

**Hints:**

1. Read the error.
2. Look at Event Templates row 4.
3. Which placeholder holds the room?

<details><summary>Cause and fix</summary>

The reminder body uses {{Room}}, which is not a known placeholder

Stopping all messages is better than sending one with {{Room}} in it.

**Prevention:** List the placeholders next to the templates sheet.

</details>

### Tomorrow or in 2 days?

After someone simplified daysBetween(), Ana's reminder says the workshop is tomorrow. It is on Wednesday; today is Monday.

**Expected:** Reminder: Spring Product Workshop in 2 days

**Actual:** Ran without an error, but the reminder subject is Reminder: Spring Product Workshop tomorrow.

**Symptoms:**

- Days are one short
- Depends on the time of day
- Only reminders look wrong

**Hints:**

1. What time is it now?
2. How many hours are there from Monday 9 a.m. to Wednesday midnight?
3. Compare the calendar days.

<details><summary>Cause and fix</summary>

The new version divides milliseconds from now, so 1.6 days becomes 1 instead of counting calendar days

People count calendar days; the code must too.

**Prevention:** Keep the clock-change test in Tests.gs.

</details>

### Two emails for Ben

After a refactor, Ben gets his confirmation today and a reminder on the next run, minutes later.

**Expected:** 4 drafts after two runs.

**Actual:** Ran without an error, but after two runs there are 5 drafts: Ben has a confirmation and a reminder.

**Symptoms:**

- A second run prepares a reminder
- Only people who confirmed close to the event
- Reminder Draft stays empty

**Hints:**

1. Look at Ben's Reminder Draft after the first run.
2. What does decide() check for a reminder?
3. Where was In confirmation written?

<details><summary>Cause and fix</summary>

prepareEventDrafts() no longer writes In confirmation, so the next run thinks Ben still needs a reminder

State the script relies on must be written where the next run reads it.

**Prevention:** Keep a run-twice test, as build step 5 does.

</details>

## Experiments

1. **George says yes** — Set Participants!C5 to Confirmed. Predict: George replies that he will come, and you set his Status to Confirmed. Which draft does he get? Expected: A confirmation for George; Reminder Draft says In confirmation.
2. **Remind later** — Set Event!B8 to 1. Predict: Set Reminder Days to 1. How many drafts are prepared? Expected: Ana's reminder waits; Ben's confirmation no longer counts as his reminder.
3. **RSVPs closed** — Set Event!B7 to 2026-03-15. Predict: RSVP By was yesterday, 15 March. How many invitations are prepared? Expected: No invitations; the confirmation and the reminder are still prepared.
4. **Save the date** — Set Event Templates!B2. Predict: Change the invitation subject to Save the date: {{Event}}. What is Farah's subject? Expected: Both invitations use the new subject.
5. **Fix Luis's address** — Set Participants!B7. Predict: Correct Luis's address to luis.ortega@example.org. How many drafts are prepared? Expected: Luis gets an invitation; no invalid email note.
