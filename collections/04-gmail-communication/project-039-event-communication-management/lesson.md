# Project 39 — Event Communication Management Application

An event mailroom in a spreadsheet: each participant's status and the drafts already prepared decide which email is due next, an invitation, a confirmation or a reminder, written from templates with the event's details. Every draft ID is recorded in the participant's row, so each person gets each message once. Nothing is ever sent.

## Architecture

- **Event and templates** — Fail fast on bad settings. (input: Event, Event Templates; output: Checked settings, days left)
- **Next message** — One decision with a reason. (input: Participant row, days left; output: { type, reason })
- **Days left** — Calendar days. (input: Today, event date; output: 2)
- **Fill the template** — Placeholders from one object. (input: Template, values; output: Subject and body)
- **Draft and record** — Each message once. (input: Due messages; output: Drafts, IDs in the rows)

## Code walkthrough

### 1. Templates are checked first (Code.gs lines 163–174)

```javascript
function readTemplates(values) {
  const out = {};
  values.forEach(r => {
    const type = String(r[0]).trim();
    const t = { subject: String(r[1]), body: String(r[2]) };
    (t.subject + t.body).replace(/\{\{([^}]+)\}\}/g, (m, key) => {
      if (EVENT_CONFIG.placeholders.indexOf(key.trim()) < 0) throw new Error(EVENT_CONFIG.templatesSheet + ": " + type + " uses {{" + key + "}}, which is not a known placeholder. Use one of: " + EVENT_CONFIG.placeholders.join(", ") + ".");
      return m;
    });
    out[type] = t;
  });
  EVENT_CONFIG.types.forEach(type => { if (!out[type]) throw new Error(EVENT_CONFIG.templatesSheet + ": add a row for " + type + "."); });
```

Every {{placeholder}} in every subject and body is compared with the known list, and each of the three message types must have a row. A mistake stops the run before any draft exists.

- **Why:** A typo like {{Room}} would otherwise appear in dozens of emails.
- **Input:** Reminder body with {{Room}}
- **Output:** Error: Event Templates: Reminder uses {{Room}}, which is not a known placeholder.
- **Watch out:** Checking only the first template lets mistakes through in the others.
- **Modify it:** Add {{Map Link}} as a new placeholder.

### 2. One decision per person (Code.gs lines 72–86)

```javascript
function decide(r, event, daysLeft, rsvpOpen) {
  if (!String(r[0]).trim() && !String(r[1]).trim()) return { type: "", reason: "Empty row" };
  if (!validEmail(r[1])) return { type: "", reason: "Invalid email" };
  const status = String(r[2]).trim().toLowerCase();
  if (status === "declined") return { type: "", reason: "Declined" };
  if (status === "confirmed") {
    if (!r[4]) return { type: "Confirmation", reason: daysLeft <= event.reminderDays ? "Confirmed; the reminder is included" : "Confirmed" };
    if (!r[5] && daysLeft <= event.reminderDays) return { type: "Reminder", reason: "Event in " + daysLeft + (daysLeft === 1 ? " day" : " days") };
    return { type: "", reason: r[5] ? "All messages prepared" : "Reminder later" };
  }
  if (status === "invited") return { type: "", reason: "Waiting for a reply" };
  if (status !== "" && status !== "new") return { type: "", reason: "Unknown status: " + r[2] };
  if (r[3]) return { type: "", reason: "Invitation prepared; waiting for a reply" };
  if (!rsvpOpen) return { type: "", reason: "RSVP closed" };
  return { type: "Invitation", reason: "Not invited yet" };
```

The row is checked in order: empty, invalid email, declined, confirmed (confirmation first, then a reminder when the event is close), invited, unknown status, invitation already prepared, RSVP closed, and finally an invitation. Every branch returns a reason, even when nothing is due.

- **Why:** A single function that explains itself can be shown in the preview and tested on its own.
- **Input:** Ben: Confirmed, no confirmation draft, 2 days left
- **Output:** Confirmation · Confirmed; the reminder is included
- **Watch out:** Checking reminder before confirmation would send a reminder to someone never confirmed by email.
- **Modify it:** Add a Waitlist status.

### 3. Calendar days (Code.gs lines 102–104)

```javascript
function daysBetween(a, b, tz) {
  const d = x => { const p = Utilities.formatDate(x, tz, "yyyy-M-d").split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  return Math.round((d(b) - d(a)) / 86400000);
```

Both dates are turned into their calendar day in the spreadsheet's time zone and then into midnight UTC, so the difference is a whole number of days whatever the time of day or a clock change.

- **Why:** Monday 9 a.m. to Wednesday is two days for people, not 1.6.
- **Input:** Mon 16 March 09:00 → Wed 18 March
- **Output:** 2
- **Watch out:** Dividing raw milliseconds turns the reminder into "tomorrow" (investigation 2).
- **Modify it:** Count weekdays only.

### 4. Fill from one object (Code.gs lines 90–91)

```javascript
function fillTemplate(text, values) {
  return String(text).replace(/\{\{([^}]+)\}\}/g, (m, key) => values[key.trim()] !== undefined ? values[key.trim()] : m);
```

Every {{…}} is looked up in the values object built by eventValues(). Known keys are replaced; unknown ones stay visible, which readTemplates() has already prevented.

- **Why:** One values object per participant keeps subjects and bodies consistent.
- **Input:** "Reminder: {{Event}} {{When}}"
- **Output:** "Reminder: Spring Product Workshop in 2 days"
- **Watch out:** Replacing only the first match leaves later placeholders.
- **Modify it:** Add a fallback for missing first names.

### 5. Each message once (Code.gs lines 62–64)

```javascript
    const draft = GmailApp.createDraft(String(r[1]).trim(), fillTemplate(t.subject, values), fillTemplate(t.body, values));
    r[EVENT_CONFIG.column[d.type]] = "Draft " + draft.getId();
    if (d.type === "Confirmation" && ctx.daysLeft <= ctx.event.reminderDays) r[5] = "In confirmation";
```

The draft is created, its ID goes into the column for that message type, and a confirmation sent close to the event also fills Reminder Draft with In confirmation, so no second email follows the next day.

- **Why:** The row remembers what was prepared; the next run picks up exactly where this one stopped.
- **Input:** Ben, Confirmation
- **Output:** Confirmation Draft: Draft r-0102; Reminder Draft: In confirmation
- **Watch out:** Without In confirmation, Ben would get a reminder minutes after his confirmation (investigation 3).
- **Modify it:** CC the organiser on confirmations (exercise 5).

## Guided build

1. **Look at the event** — Open Event, Participants and Event Templates. Expected: How many days until the workshop? Checkpoint: Event and participants are loaded
2. **Decide the next message** — Write decide(). Click Check Step (it runs previewEventDrafts). Expected: Reminder, Confirmation, Invitation, then nothing for four, then Invitation. Checkpoint: Decisions are right
3. **Fill the templates** — Write fillTemplate() and whenText(). Click Check Step. Expected: Subjects with the event name, the date and in 2 days. Checkpoint: Subjects are filled
4. **Prepare the drafts** — Write prepareEventDrafts(). Click Check Step. Expected: Four drafts, IDs in the rows, a note for Luis. Checkpoint: Drafts are prepared and recorded
5. **Run it every morning** — Click Check Step: it prepares twice. Expected: Still 4 drafts. Checkpoint: Repeated runs prepare nothing new

## Reflection

- Which events do you organise by email today?
- What should a reminder say that an invitation does not?
- When is a reminder too late to help?
- Who updates the Status column in your team?
- What would you do with Declined replies?

