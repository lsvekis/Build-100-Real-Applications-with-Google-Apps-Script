# Project 43 — Event Registration Management System

A registration desk for an event with sessions: registrations come in through a Google Form, seats are given in the order people registered, the next people go on a waiting list, and the form closes itself when every place is taken. When you mark someone Cancelled, the first person on the waiting list moves up. Confirmation and waiting-list emails are prepared as Gmail drafts, once each.

## Architecture

- **New responses** — Keyed by response ID. (input: The form; output: New Participants rows)
- **Answers by title** — Titles, not positions. (input: FormResponse; output: { name, email, session, dietary })
- **Seats and waiting list** — Registration order. (input: Rows, sessions; output: Status and position)
- **Close when full** — Only when everything is taken. (input: Counts; output: Form closed)
- **Drafts once** — Never sent. (input: Statuses; output: Drafts, IDs in rows)

## Code walkthrough

### 1. Only new responses (Code.gs lines 33–41)

```javascript
  const known = new Set(rows.map(r => String(r[0])));
  let added = 0;
  form.getResponses().forEach(resp => {
    if (known.has(resp.getId())) return;
    const a = answers(resp);
    rows.push([resp.getId(), resp.getTimestamp(), a.name, a.email, a.session, a.dietary, "", "", "", ""]);
    added++;
  });
  rows.sort((x, y) => x[1] - y[1]);
```

Response IDs already in Participants go into a Set. Each response from the form whose ID is not there becomes a new row. Then all rows are sorted by registration time, so seats are given in the order people registered, even if someone sorted the sheet by name.

- **Why:** The response ID never changes; the sheet's order can.
- **Input:** 10 responses, 4 known
- **Output:** 6 new rows
- **Watch out:** Allocating in sheet order would give Farah's seat to whoever sorts first alphabetically.
- **Modify it:** Ignore responses received after the event date.

### 2. Answers by question title (Code.gs lines 112–120)

```javascript
function answers(resp) {
  const byTitle = {};
  resp.getItemResponses().forEach(ir => { byTitle[ir.getItem().getTitle()] = ir.getResponse(); });
  const q = REG_CONFIG.questions;
  return {
    name: String(byTitle[q.name] || "").trim().replace(/\s+/g, " "),
    email: String(byTitle[q.email] || resp.getRespondentEmail() || "").trim().toLowerCase(),
    session: String(byTitle[q.session] || "").trim(),
    dietary: String(byTitle[q.dietary] || "").trim(),
```

Each ItemResponse knows its item, so the answers are collected into an object keyed by question title. The titles live in REG_CONFIG.questions. If the form collects email addresses instead of asking for one, getRespondentEmail() fills the gap.

- **Why:** Adding or reordering questions in the form does not break the script.
- **Input:** Full name: "  Dana   Kim "
- **Output:** name: "Dana Kim"
- **Watch out:** Renaming a question in the form empties that field; investigation 1 shows the session case.
- **Modify it:** Read a T-shirt size question.

### 3. Seats, then the waiting list (Code.gs lines 77–92)

```javascript
function allocate(regs, sessions) {
  const seats = {}, waits = {}, seen = {};
  sessions.forEach(s => { seats[s.name] = 0; waits[s.name] = 0; });
  const place = r => {
    if (String(r.status).trim().toLowerCase() === "cancelled") return { status: "Cancelled" };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(r.email).trim())) return { status: "Invalid email" };
    const s = sessions.find(x => x.name === r.session);
    if (!s) return { status: "Unknown session" };
    const key = String(r.email).trim().toLowerCase() + "|" + s.name;
    if (seen[key]) return { status: "Duplicate" };
    seen[key] = true;
    if (seats[s.name] < s.capacity) { seats[s.name]++; return { status: "Confirmed" }; }
    if (waits[s.name] < s.waitlist) { waits[s.name]++; return { status: "Waitlisted", position: waits[s.name] }; }
    return { status: "Full" };
  };
  return regs.map(r => Object.assign({ session: String(r.session).trim() }, place(r)));
```

Rows are placed in order. Cancelled stays and takes no seat. Invalid emails, unknown sessions and second registrations of the same email for the same session get no seat. The rest are Confirmed until the session's capacity is reached, then Waitlisted with a position, then Full.

- **Why:** Recomputing everything on each run means a cancellation automatically moves the waiting list up.
- **Input:** Morning: Ana, Farah (Cancelled), Keiko, Maya, Ana again
- **Output:** Confirmed, Cancelled, Confirmed, Confirmed, Duplicate
- **Watch out:** Storing Confirmed permanently would leave the freed seat empty.
- **Modify it:** Give a priority group seats first.

### 4. Close the form when everything is taken (Code.gs lines 45–47)

```javascript
  const full = sessions.every(s => count(placed, s.name, "Confirmed") >= s.capacity && count(placed, s.name, "Waitlisted") >= s.waitlist);
  let closing = "Registration stays open.";
  if (full && settings.closeWhenFull && form.isAcceptingResponses()) { form.setAcceptingResponses(false); closing = "Every place is taken: the form is now closed."; }
```

When every session has all its seats and all its waiting-list places filled, and Close When Full is Yes, the form stops accepting responses. Checking isAcceptingResponses() first means it is closed once, not on every run.

- **Why:** People should not register for a place that does not exist.
- **Input:** Morning 3/3 + 2/2, Afternoon 2/2 + 1/1
- **Output:** Form closed
- **Watch out:** Closing when only the seats are full would cut off the waiting list.
- **Modify it:** Reopen the form when a cancellation frees a place.

### 5. The right draft, once (Code.gs lines 96–108)

```javascript
function draftFor(r, settings) {
  const first = String(r[2]).trim().split(/\s+/)[0];
  const status = r[6], when = Utilities.formatDate(settings.eventDate, Session.getScriptTimeZone(), REG_CONFIG.dateFormat);
  if (status === "Confirmed" && !r[8]) {
    const diet = String(r[5]).trim() ? "\n\nDietary needs noted: " + String(r[5]).trim() : "";
    return { type: "confirmation", subject: "You're registered: " + settings.eventName + " (" + r[4] + ")",
      body: "Hi " + first + ",\n\nYour seat is confirmed for the " + r[4] + " of " + settings.eventName + " on " + when + "." + diet + "\n\nSee you there,\n" + settings.organizer };
  }
  if (status === "Waitlisted" && !r[9] && !r[8]) {
    return { type: "waitlist", subject: "Waiting list: " + settings.eventName + " (" + r[4] + ")",
      body: "Hi " + first + ",\n\nThe " + r[4] + " is full, so you are number " + r[7] + " on the waiting list. We'll write again if a seat opens up.\n\n" + settings.organizer };
  }
  return null;
```

A Confirmed row without a confirmation draft gets one, mentioning dietary needs when given. A Waitlisted row with neither draft gets its position on the waiting list. Every other row, and every row that already has its draft, gets nothing.

- **Why:** The draft columns are the memory: a second run prepares nothing new.
- **Input:** Priya: Waitlisted #1
- **Output:** Waiting list: Spring Product Workshop (Afternoon workshop)
- **Watch out:** Checking only the status would send Keiko a confirmation on every run.
- **Modify it:** Add a draft for Full rows.

## Guided build

1. **Look at the event** — Open Registration Settings, Sessions, Participants and the Forms tab. Expected: How many places are there in total? Checkpoint: Settings, sessions and participants are loaded
2. **Read the new responses** — Write answers(). Click Check Step (it runs syncRegistrations; seats come next). Expected: Ten rows with names, emails and sessions. Checkpoint: New responses become rows
3. **Seats and waiting list** — Write allocate(). Click Check Step. Expected: Confirmed, Cancelled, Duplicate, Waitlisted 1, Full … Checkpoint: Statuses are right
4. **Prepare the drafts** — Write draftFor() and prepareRegistrationDrafts(). Click Check Step: it updates and then prepares. Expected: Two confirmations and one waiting-list draft. Checkpoint: Drafts are prepared and recorded
5. **Run everything again** — Click Check Step: it updates and prepares twice. Expected: Still ten rows and three drafts. Checkpoint: Repeated runs change nothing

## Reflection

- Which events do you run with limited places?
- Who decides that someone is cancelled?
- Should the waiting list move up automatically or after a check?
- What should a waiting-list email promise?
- When would you rather keep the form open?

