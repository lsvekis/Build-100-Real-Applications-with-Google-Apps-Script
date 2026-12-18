# Project 49 — Reminder and Deadline Management Application

A deadline manager for a shared sheet: it finds overdue and upcoming deadlines, prepares one Gmail reminder draft per owner (at most once a day), and keeps an all-day Google Calendar marker for every open deadline, created once, moved when the due date changes and marked [Done] when the work is finished. A daily trigger can run both steps every morning. Nothing is sent and nothing is deleted.

## Architecture

- **Check rows** — Problems go to Notes. (input: Deadlines; output: { id, item, owner, due, done } or a problem)
- **Days until due** — Time of day ignored. (input: Today, due; output: -3, 0, 2 …)
- **Reminder per owner** — Once a day. (input: Grouped items; output: Gmail drafts)
- **Calendar markers** — Create, move, done. (input: Open deadlines; output: All-day events)
- **Every morning** — Optional, real editor. (input: Clock; output: dailyDeadlineRun)

## Code walkthrough

### 1. Check each row (Code.gs lines 110–116)

```javascript
function checkRow(r) {
  const id = String(r[DC.id]).trim(), item = String(r[DC.item]).trim();
  if (!id || !item) return { problem: "Error: ID and Item are required" };
  const owner = String(r[DC.owner]).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(owner)) return { problem: "Error: invalid owner email" };
  if (!(r[DC.due] instanceof Date)) return { problem: "No due date" };
  return { id: id, item: item, owner: owner, due: r[DC.due], done: /^done$/i.test(String(r[DC.status]).trim()) };
```

A row needs an ID and an item, a valid owner address (trimmed and lower-cased) and a real due date. Anything else becomes a problem that prepareReminders() writes into Notes. Status counts as done only when it says Done.

- **Why:** Bad rows are explained where people look, and never produce a broken email or event.
- **Input:** D-106, keiko(at)sato.example
- **Output:** { problem: "Error: invalid owner email" }
- **Watch out:** Status words other than Done count as open (investigation 1).
- **Modify it:** Accept Complete and Finished as done too.

### 2. Whole days between dates (Code.gs lines 120–122)

```javascript
function daysBetween(a, b) {
  const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((day(b) - day(a)) / 86400000);
```

Each date is turned into a day number from its year, month and day in the script's time zone, ignoring the time. The difference in days is then exact: 13 March is -3 days from 16 March whatever time either date has.

- **Why:** "Due today" must mean today, not "less than 24 hours from now".
- **Input:** 16 Mar 09:00 → 13 Mar
- **Output:** -3
- **Watch out:** Subtracting raw times would make a deadline due today at midnight look like yesterday.
- **Modify it:** Skip weekends when counting.

### 3. One reminder per owner (Code.gs lines 58–68)

```javascript
function reminderFor(owner, items) {
  const tz = Session.getScriptTimeZone();
  const late = items.filter(x => x.days < 0), soon = items.filter(x => x.days >= 0);
  const when = (x) => x.days === 0 ? "due today" : x.days === 1 ? "due tomorrow" : x.days > 0 ? "due " + Utilities.formatDate(x.due, tz, DL_CONFIG.dateFormat) + ", in " + x.days + " days" : "due " + Utilities.formatDate(x.due, tz, DL_CONFIG.dateFormat) + ", " + (-x.days) + " day" + (x.days === -1 ? "" : "s") + " ago";
  const parts = [];
  if (late.length) parts.push("Overdue:\n" + late.map(x => "- " + x.item + " (" + when(x) + ")").join("\n"));
  if (soon.length) parts.push("Due soon:\n" + soon.map(x => "- " + x.item + " (" + when(x) + ")").join("\n"));
  const first = owner.split("@")[0].split(/[._-]/)[0];
  const name = first.charAt(0).toUpperCase() + first.slice(1);
  const subject = "Deadlines: " + [late.length ? late.length + " overdue" : "", soon.length ? soon.length + " due soon" : ""].filter(Boolean).join(", ");
  return { subject: subject, body: "Hi " + name + ",\n\n" + parts.join("\n\n") + "\n\nThis reminder was prepared from the Deadlines sheet." };
```

An owner's items are split into overdue and due soon, each line saying how late or how close it is. The subject counts both. The greeting uses the first part of the email address.

- **Why:** One readable message beats five separate nudges.
- **Input:** Dana: expenses -3, website 0
- **Output:** Deadlines: 1 overdue, 1 due soon
- **Watch out:** Listing done items would teach people to ignore the reminder.
- **Modify it:** Add a link to the sheet in the body.

### 4. Create, move or mark done (Code.gs lines 103–106)

```javascript
function markerAction(d, ev, today) {
  if (d.done) return ev && ev.getTitle().indexOf(DL_CONFIG.donePrefix) !== 0 ? "done" : "none";
  if (!ev) return d.due >= today ? "create" : "none";
  return ev.getAllDayStartDate().getTime() !== d.due.getTime() ? "move" : "none";
```

A finished deadline's marker is renamed once. An open deadline without a marker gets one if it is due today or later. A marker on the wrong day is moved. Everything else is left alone.

- **Why:** The calendar follows the sheet without ever creating duplicates or deleting history.
- **Input:** Book venue: marker 19 Mar, due 20 Mar
- **Output:** move
- **Watch out:** Creating markers for overdue items fills past days with noise (investigation 3).
- **Modify it:** Colour markers red when the deadline is within two days.

### 5. Every morning (Triggers.gs lines 6–12)

```javascript
function installDailyDeadlineTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "dailyDeadlineRun");
  if (exists) {
    console.log("The daily trigger already exists.");
    return;
  }
  ScriptApp.newTrigger("dailyDeadlineRun").timeBased().everyDays(1).atHour(8).create();
```

The trigger is installed once, after checking that it does not exist yet. It runs dailyDeadlineRun(), which prepares reminders and updates markers, every day between 8 and 9 in the script's time zone.

- **Why:** Reminders only help if they arrive before people start their day.
- **Input:** No trigger
- **Output:** A daily trigger
- **Watch out:** Installing twice would run everything twice each morning; Last Reminder would still stop double drafts.
- **Modify it:** Run only on weekdays.

## Guided build

1. **Look at the deadlines** — Open Deadlines and the Calendar tab. Expected: Which deadline is overdue? Checkpoint: Deadlines and markers are loaded
2. **Days until due** — Write daysBetween(). Click Check Step: it runs prepareReminders (messages come next). Expected: Three drafts, the right rows reminded, problems in Notes. Checkpoint: The right deadlines are picked
3. **Write the reminders** — Write reminderFor(). Click Check Step. Expected: Dana's draft lists one overdue and one due today. Checkpoint: Drafts are right
4. **Calendar markers** — Write markerAction(). Click Check Step: it updates the markers. Expected: Three created, one moved, one marked done. Checkpoint: Markers are right
5. **The daily run, twice** — Click Check Step: it runs dailyDeadlineRun twice. Expected: Still three drafts and six events. Checkpoint: Repeated runs change nothing

## Reflection

- Which deadlines does your team miss most often?
- How many days of warning do people need?
- Should overdue items go to a manager too?
- Where do people look first: inbox or calendar?
- What makes a reminder feel helpful rather than nagging?

