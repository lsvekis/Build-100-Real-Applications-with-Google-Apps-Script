# Project 46 — Google Calendar Event Management Tool

An event manager that keeps Google Calendar in step with a sheet of event requests. Preview checks every row (times, guests, conflicts with other events, what would change) without touching the calendar. Apply then creates or updates only the rows marked Approved, tags each event with its sheet ID, adds guests without sending invitations, and marks cancelled events by renaming them. Nothing is ever deleted.

## Architecture

- **Rows to specs** — Validated first. (input: Event Requests; output: { title, start, end, guests } or { error })
- **Plan each row** — Read-only. (input: Spec, calendar; output: create / update / cancel / conflict)
- **What changed** — Only changed fields. (input: Event, spec; output: ["end time"])
- **Apply approved** — Approved rows only; no invitations. (input: Plans; output: Events created, updated, renamed)
- **Status in the sheet** — The sheet remembers. (input: Results; output: Status, Calendar Event ID, Last Synced)

## Code walkthrough

### 1. A row becomes an event spec (Code.gs lines 97–107)

```javascript
function toSpec(r) {
  const title = String(r[COL.title]).trim();
  if (!title) return { error: "Title is empty" };
  if (!(r[COL.date] instanceof Date)) return { error: "Date is not a date" };
  const start = timeOn_(r[COL.date], r[COL.start]), end = timeOn_(r[COL.date], r[COL.end]);
  if (!start || !end) return { error: "Start and End must look like 09:30" };
  if (end <= start) return { error: "End is not after Start" };
  const guests = String(r[COL.guests]).split(/[,;\s]+/).map(g => g.trim().toLowerCase()).filter(Boolean);
  const bad = guests.filter(g => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g));
  if (bad.length) return { error: "Invalid guest " + bad.join(", ") };
  return { title: title, start: start, end: end, location: String(r[COL.location]).trim(), description: String(r[COL.description]).trim(), guests: guests };
```

Each field is checked in turn: a title, a real date, times that look like 09:30 (or time values), an end after the start and valid guest emails. The first problem becomes { error }, which the preview shows in Status. Start and end are built on the row's date in the script's time zone.

- **Why:** Bad rows are explained in the sheet instead of creating broken events.
- **Input:** Vendor demo, 11:00–10:00
- **Output:** { error: "End is not after Start" }
- **Watch out:** Accepting "9" as a time would create events at midnight.
- **Modify it:** Allow a Duration column instead of End.

### 2. Plan the row before doing anything (Code.gs lines 73–93)

```javascript
function planRow(r, cal) {
  const id = String(r[COL.id]).trim();
  const approval = String(r[COL.approved]).trim().toLowerCase();
  const calId = String(r[COL.eventId]).trim();
  const existing = calId ? cal.getEventById(calId) : null;
  if (calId && !existing) return { action: "error", message: "Missing in calendar: clear Calendar Event ID to create it again" };
  if (approval === "cancelled") {
    if (!existing) return { action: "none", message: "Nothing to cancel" };
    if (existing.getTitle().indexOf(EVT_CONFIG.cancelPrefix) === 0) return { action: "none", message: "Unchanged" };
    return { action: "cancel", message: "Ready to mark cancelled", event: existing };
  }
  const spec = toSpec(r);
  if (spec.error) return { action: "error", message: "Error: " + spec.error };
  const clashes = cal.getEvents(spec.start, spec.end)
    .filter(e => e.getId() !== calId && e.getTag(EVT_CONFIG.tagKey) !== id)
    .map(e => e.getTitle());
  if (clashes.length) return { action: "conflict", message: "Conflict with " + clashes.join(", ") };
  if (!existing) return { action: "create", message: "Ready to create", spec: spec };
  const changes = differences(existing, spec);
  if (!changes.length) return { action: "none", message: "Unchanged" };
  return { action: "update", message: "Ready to update: " + changes.join(", "), spec: spec, event: existing, changes: changes };
```

planRow() only reads. A stored Calendar Event ID that no longer exists is reported. Cancelled rows are checked first. Otherwise the row's time is checked against every other event; the row's own event (same ID or same tag) is not a conflict. Then the row is new (create), unchanged, or different (update with the list of changes).

- **Why:** Preview and apply share the same decision, so what you preview is what you get.
- **Input:** E-103 Team retro, Tue 13:30–14:00
- **Output:** Conflict with Client review
- **Watch out:** Without excluding the row's own event, moving it by 30 minutes would conflict with itself.
- **Modify it:** Allow conflicts when a column says Allow overlap.

### 3. Only what changed (Code.gs lines 111–119)

```javascript
function differences(ev, spec) {
  const out = [];
  if (ev.getTitle() !== spec.title) out.push("title");
  if (ev.getStartTime().getTime() !== spec.start.getTime()) out.push("start time");
  if (ev.getEndTime().getTime() !== spec.end.getTime()) out.push("end time");
  if (ev.getLocation() !== spec.location) out.push("location");
  if (ev.getDescription() !== spec.description) out.push("description");
  const have = ev.getGuestList().map(g => g.getEmail().toLowerCase());
  if (spec.guests.some(g => have.indexOf(g) < 0)) out.push("guests");
```

Each field of the calendar event is compared with the row. Times are compared with getTime(), because two Date objects are never === each other. Guests count as changed only when the row lists someone not yet on the event.

- **Why:** The Status tells you exactly what apply will change; unchanged events are left alone.
- **Input:** Onboarding ends 16:00 in Calendar, 16:30 in the sheet
- **Output:** ["end time"]
- **Watch out:** Comparing Dates with !== reports every event as changed.
- **Modify it:** Report the old and new value: end time 16:00 → 16:30.

### 4. Create with a tag, no invitations (Code.gs lines 54–56)

```javascript
      const ev = ctx.cal.createEvent(plan.spec.title, plan.spec.start, plan.spec.end, { location: plan.spec.location, description: plan.spec.description, guests: plan.spec.guests.join(","), sendInvites: false });
      ev.setTag(EVT_CONFIG.tagKey, id);
      eventId = ev.getId(); status = "Created"; synced = new Date(); created++;
```

Approved new rows become events with their location, description and guests; sendInvites: false means nobody is emailed. The tag stores the sheet's Event ID on the event, and the event's ID goes back into the row.

- **Why:** Two links, one in each direction: the row knows its event and the event knows its row.
- **Input:** E-102 Apps Script clinic
- **Output:** Created, ev0008@virtual.calendar
- **Watch out:** Forgetting to store the ID creates a duplicate on every run.
- **Modify it:** Colour events by Location with setColor().

### 5. Write the result back (Code.gs lines 66–68)

```javascript
    ctx.sh.getRange(i + 2, COL.status + 1, 1, 3).setValues([[status, eventId, synced]]);
  });
  console.log("Applied: " + created + " created, " + updated + " updated, " + cancelled + " marked cancelled, " + skipped + " skipped. No invitations were sent and nothing was deleted.");
```

Every row gets its Status, its Calendar Event ID and Last Synced in one call. Rows that were skipped keep their ID and date, and their Status says why.

- **Why:** The sheet is the audit trail: you can see what happened to every request.
- **Input:** 6 rows
- **Output:** Updated, Created, Conflict, Waiting for approval, Error, Marked cancelled
- **Watch out:** Writing only successes would hide why the retro was not created.
- **Modify it:** Add a run log sheet with one line per change.

## Guided build

1. **Look at the requests** — Open Event Requests and the Calendar tab. Expected: Which request clashes with the calendar? Checkpoint: Requests and events are loaded
2. **Rows to specs** — Write toSpec(). Click Check Step: it runs previewEvents. Expected: Ready to create, a conflict and an error. Checkpoint: The preview finds creates, conflicts and errors
3. **What changed** — Write differences(). Click Check Step. Expected: The onboarding row is Ready to update: end time. Checkpoint: The whole preview is right
4. **Apply approved rows** — Write applyApprovedEvents(). Click Check Step. Expected: One created, one updated, one marked cancelled. Checkpoint: Events are applied
5. **Apply again** — Click Check Step: it applies twice. Expected: Nothing new; still nine plus one events. Checkpoint: Repeated runs change nothing

## Reflection

- Who should approve calendar changes in your team?
- What would you rather rename than delete?
- Which conflicts are acceptable?
- When should guests be invited, and by whom?
- What would you log for an audit?

