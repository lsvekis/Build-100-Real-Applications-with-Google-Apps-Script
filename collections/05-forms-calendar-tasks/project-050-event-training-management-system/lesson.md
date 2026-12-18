# Project 50 — Complete Event and Training Management System

The capstone of Collection 5: one spreadsheet runs a training programme from sign-up to session day. It imports sign-ups from a Google Form and gives seats in the order people signed up, schedules approved sessions in Google Calendar, builds a Drive folder and a Google Docs brief for each session from a template, prepares confirmation and "session full" drafts in Gmail, and writes every step to an audit log. An optional form-submit trigger runs the whole workflow. Nothing is sent, shared or deleted, and no invitations go out.

## Architecture

- **Import sign-ups** — New responses only, oldest first. (input: Form responses; output: Registrations with a status)
- **Schedule sessions** — Create, update, cancel. (input: Approved sessions; output: Calendar events)
- **Session packs** — Built once, reused folders. (input: Template, participants; output: Folder and brief per session)
- **Confirmations** — Never sent. (input: Registrations without a draft; output: Gmail drafts)
- **Audit and trigger** — What happened, when. (input: Each step; output: Audit Log rows)

## Code walkthrough

### 1. A seat for each sign-up (Code.gs lines 72–80)

```javascript
function seatFor(a, s, rows) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email)) return "Invalid email";
  if (!s) return "Unknown session";
  if (s.problem || s.status !== "Approved") return "Session not open";
  const same = rows.filter(r => String(r[RC.session]) === s.id);
  const held = same.some(r => String(r[RC.email]).toLowerCase() === a.email && (r[RC.status] === "Confirmed" || r[RC.status] === "Full"));
  if (held) return "Duplicate";
  const taken = same.filter(r => r[RC.status] === "Confirmed").length;
  return taken < s.capacity ? "Confirmed" : "Full";
```

A sign-up is checked in order: a valid email, a known session, a session that is approved, not already holding a place. Then it gets a seat if fewer Confirmed rows exist for that session than its capacity. Cancelled rows are not counted, so a cancellation frees a seat for the next new sign-up.

- **Why:** Seats go fairly, in the order people signed up, and every refusal has a reason people understand.
- **Input:** Priya, S-201 with 3 Confirmed of 3
- **Output:** "Full"
- **Watch out:** Counting Duplicate or Full rows as taken would turn people away from free seats.
- **Modify it:** Add a waiting list as in Project 43.

### 2. Create, update or cancel (Code.gs lines 130–136)

```javascript
function eventAction(s, ev) {
  if (s.status === "Cancelled") return ev && ev.getTitle().indexOf(SYS.cancelPrefix) !== 0 ? "cancel" : "none";
  if (s.status !== "Approved") return "none";
  if (!ev) return "create";
  const same = ev.getTitle() === s.title && ev.getStartTime().getTime() === s.start.getTime() &&
    ev.getEndTime().getTime() === s.end.getTime() && ev.getLocation() === s.location;
  return same ? "none" : "update";
```

A cancelled session's event is renamed once. An approved session without an event gets one. If the title, start, end or location differ from the sheet, the event is updated. Proposed sessions are left alone.

- **Why:** The calendar follows the sheet without duplicates and without deleting anything.
- **Input:** S-202 in Room C, sheet says Room B
- **Output:** update
- **Watch out:** Comparing Dates with === compares objects, so getTime() is needed.
- **Modify it:** Also update the description when the organizer changes.

### 3. Fill in the brief (Code.gs lines 165–179)

```javascript
function fillBrief(doc, s, people, settings) {
  const tz = Session.getScriptTimeZone();
  const fields = {
    "Programme": settings.programme,
    "Title": s.title,
    "Session ID": s.id,
    "When": Utilities.formatDate(s.start, tz, SYS.dateFormat + ", HH:mm") + "–" + Utilities.formatDate(s.end, tz, "HH:mm"),
    "Location": s.location,
    "Seats": people.length + " of " + s.capacity,
  };
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  if (people.length) people.forEach(p => body.appendListItem(p.name + " (" + p.email + ")"));
  else body.appendParagraph("No confirmed participants yet.");
  doc.saveAndClose();
```

Every {{placeholder}} in the copied template is replaced from one fields object, the date and time are formatted in the script's time zone, and each confirmed participant becomes a bullet at the end.

- **Why:** Trainers get a ready document in the session folder without copying anything by hand.
- **Input:** S-201, Ana, Keiko, Maya
- **Output:** Seats taken: 3 of 3 and three bullets
- **Watch out:** replaceText() takes a regular expression, so the braces are escaped.
- **Modify it:** Add a {{Trainer}} placeholder from a new Sessions column.

### 4. The right message (Code.gs lines 201–212)

```javascript
function messageFor(r, s, settings) {
  if (!s || s.problem || s.status !== "Approved") return null;
  const tz = Session.getScriptTimeZone();
  const first = String(r[RC.name]).trim().split(/\s+/)[0] || "there";
  const what = s.title + " (" + s.id + ")";
  const day = Utilities.formatDate(s.start, tz, SYS.dateFormat);
  const time = Utilities.formatDate(s.start, tz, "HH:mm") + "–" + Utilities.formatDate(s.end, tz, "HH:mm");
  if (r[RC.status] === "Confirmed") {
    return { subject: "Confirmed: " + what, body: "Hi " + first + ",\n\nYour place is confirmed for " + what + " on " + day + ", " + time + ", " + s.location + ".\n\nSee you there,\n" + settings.organizer };
  }
  if (r[RC.status] === "Full") {
    return { subject: "Session full: " + what, body: "Hi " + first + ",\n\n" + what + " on " + day + " is full, so we could not confirm your place. Reply to this message if another session suits you.\n\n" + settings.organizer };
```

Only rows for approved sessions get a draft. Confirmed rows get the date, time and room; Full rows get a polite refusal; every other status gets nothing, because Notes and the status already explain it.

- **Why:** People hear back once, with the details they need.
- **Input:** Keiko, Confirmed, S-201
- **Output:** Confirmed: Sheets Basics (S-201)
- **Watch out:** Sending confirmations for a cancelled session would be worse than sending nothing.
- **Modify it:** Add the session folder link for trainers only.

### 5. Run on every sign-up (Triggers.gs lines 6–14)

```javascript
function installFormSubmitTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const formId = readSettings(ss.getSheetByName(SYS.settingsSheet).getDataRange().getValues()).formId;
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "runEventSystem");
  if (exists) {
    console.log("The form-submit trigger already exists.");
    return;
  }
  ScriptApp.newTrigger("runEventSystem").forForm(formId).onFormSubmit().create();
```

The trigger is installed once, after checking that it does not exist. After every form submission Google runs runEventSystem(), which does all four steps and writes the audit rows.

- **Why:** Each step is safe to repeat, so running everything after each sign-up keeps every service up to date.
- **Input:** No trigger
- **Output:** A form-submit trigger
- **Watch out:** Steps that are not safe to repeat would create duplicates on every submission.
- **Modify it:** Run only the import and drafts on submit, and the rest nightly.

## Guided build

1. **Look at the system** — Open the Data tab: System Settings, Sessions, Registrations, then the Forms, Calendar and Drive tabs. Expected: Which sessions are approved? Checkpoint: The system is loaded
2. **Give seats** — Write seatFor(). Click Check Step: it runs importRegistrations. Expected: Three Confirmed, Priya Full and three explained refusals. Checkpoint: Every sign-up has the right status
3. **Schedule the sessions** — Write eventAction(). Click Check Step: it runs scheduleSessions. Expected: One created, one updated, one marked cancelled. Checkpoint: Events are right
4. **Build the session packs** — Write fillBrief(). Click Check Step: it imports sign-ups, then builds the packs. Expected: Two briefs; Sheets Basics lists three participants. Checkpoint: Folders and briefs are right
5. **Prepare the drafts** — Write messageFor(). Click Check Step: it runs everything. Expected: Four drafts, remembered in the Draft column. Checkpoint: Drafts are right
6. **Run it twice** — Click Check Step: it runs runEventSystem twice. Expected: Still 4 drafts, 4 events and 2 briefs. Checkpoint: A second run changes nothing

## Reflection

- Which step of your own events is still manual?
- Who needs the session brief, and what else should it contain?
- What should happen when a session is cancelled after people signed up?
- Which actions should always stay with a person?
- What would you look for first in the audit log after a complaint?

