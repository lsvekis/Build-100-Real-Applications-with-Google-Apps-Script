# Project 34 — Email Follow-Up Tracking System

A follow-up tracker that keeps itself up to date: conversations you label Follow-up in Gmail appear in a sheet, each sync reads who wrote last and when, works out the due date from a per-row number of days, and marks rows Overdue, Due today, Waiting or Replied. For overdue rows it prepares a polite follow-up draft once. Gmail is only read, apart from the drafts.

## Architecture

- **Labelled threads** — The label is the to-do list. (input: Gmail label, Follow-Ups; output: Rows, new ones added)
- **Who wrote last** — The newest message decides. (input: Thread; output: Last Contact, Last From)
- **Due date** — Calendar days in the sheet's time zone. (input: Last Contact, days; output: Due)
- **Status** — Manual Done is kept. (input: Due, today, Last From; output: Overdue / Due today / Waiting / Replied / Done)
- **Follow-up draft** — Once per row. (input: Overdue rows; output: One draft each)

## Code walkthrough

### 1. The label is the list (Code.gs lines 40–43)

```javascript
  GmailApp.search("label:\"" + settings.label + "\"").forEach(thread => {
    if (known[thread.getId()]) return;
    rows.push(newRow(thread, me, settings.defaultDays));
    added++;
```

Every thread with the follow-up label is checked against the Thread IDs already in the sheet; only unknown threads become new rows. The label name is quoted in the search so names with spaces or dashes work.

- **Why:** Labelling a conversation in Gmail is the natural moment to decide it needs a follow-up; the sheet picks it up on the next sync.
- **Input:** 6 labelled threads, 5 already in the sheet
- **Output:** 1 new row: Lena Berg · Partnership idea
- **Watch out:** Without the known lookup every sync would add the same threads again (investigation 3).
- **Modify it:** Also stop tracking rows whose label was removed.

### 2. Who wrote last (Code.gs lines 92–95)

```javascript
function lastContact(thread, me) {
  const msgs = thread.getMessages();
  const last = msgs[msgs.length - 1];
  return { date: last.getDate(), fromMe: emailOf(last.getFrom()) === me };
```

getMessages() lists messages oldest first, so the last element is the newest. Its date is the last contact, and comparing its sender's address with your own address (from Session.getEffectiveUser()) says whether you are waiting for them or they are waiting for you.

- **Why:** A follow-up is only needed when the ball is in the other person's court.
- **Input:** thread-contract (you on 10 March, Ben on 12 March)
- **Output:** { date: 12 March 16:00 UTC, fromMe: false } → Replied
- **Watch out:** Using the first message would make every answered thread look unanswered (investigation 2).
- **Modify it:** Treat messages from colleagues at your domain as yours.

### 3. Due dates in the sheet's time zone (Code.gs lines 99–101)

```javascript
function dueDate(lastDate, days, tz) {
  const parts = Utilities.formatDate(lastDate, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2] + days);
```

The last contact is first turned into a calendar day in the spreadsheet's time zone (year-month-day), then days are added with the Date constructor, which rolls into the next month when needed. The result is midnight of the due day.

- **Why:** A message sent at 11 p.m. belongs to that day for the person who sent it, not to tomorrow in UTC.
- **Input:** 9 March 11:00 Toronto, 3 days
- **Output:** 12 March 2026
- **Watch out:** Adding 3 × 24 hours to a UTC timestamp shifts late-evening contacts by a day.
- **Modify it:** Count weekdays only (exercise 5).

### 4. Status from data, Done from people (Code.gs lines 105–110)

```javascript
function followUpStatus(current, fromMe, due, today) {
  if (current === "Done") return "Done";
  if (!fromMe) return "Replied";
  if (due < today) return "Overdue";
  if (due === today) return "Due today";
  return "Waiting";
```

Done is a decision a person made and is never overwritten. If the newest message is from the contact the row is Replied. Otherwise the due day decides: before today is Overdue, today is Due today, later is Waiting. Dates are compared as yyyy-MM-dd strings, which sort like dates.

- **Why:** Statuses that compute themselves stay correct; the one status a person sets is respected.
- **Input:** fromMe, due 2026-03-12, today 2026-03-16
- **Output:** Overdue
- **Watch out:** Recomputing Done would reopen finished work every sync.
- **Modify it:** Add Snoozed until a date in Notes.

### 5. One draft per overdue row (Code.gs lines 78–84)

```javascript
    if (r[8] !== "Overdue" || r[9]) return [r[9]];
    const thread = GmailApp.getThreadById(String(r[3]));
    const subject = thread ? thread.getFirstMessageSubject() : r[2];
    const body = followUpText(settings.message, r);
    const draft = GmailApp.createDraft(String(r[1]), /^re:/i.test(subject) ? subject : "Re: " + subject, body);
    created++;
    return ["Draft " + draft.getId()];
```

Only Overdue rows without a Follow-Up Draft get one. The subject reuses the thread's subject with Re: and the text fills {{First Name}} and {{Topic}} from the row. The draft ID is written to the row so the next run skips it.

- **Why:** The follow-up is ready when you open Gmail, but you still decide whether to send it.
- **Input:** Ana Silva, Overdue, no draft
- **Output:** Draft r-0101 to ana.silva@example.com: Re: Proposal for Q2
- **Watch out:** Without the r[9] check every run adds another draft.
- **Modify it:** Use a second, firmer message after two follow-ups.

## Guided build

1. **Look at the tracker** — Open Follow-Ups and Follow-Up Settings, then the Gmail tab. Expected: Which labelled thread is not in the sheet yet? Checkpoint: Tracker and mailbox are loaded
2. **Who wrote last** — Write lastContact(). Click Check Step (it runs syncFollowUps). Expected: Last Contact and Last From for every row, Lena added. Checkpoint: Last contact is read
3. **Due dates and statuses** — Write dueDate() and followUpStatus(). Click Check Step. Expected: 1 overdue, 2 due today, 1 waiting, 1 replied, 1 done. Checkpoint: Due and Status are right
4. **Follow-up drafts** — Write createFollowUpDrafts(). Click Check Step (it syncs, then creates drafts). Expected: One draft for Ana, recorded in the row. Checkpoint: Overdue rows get a draft
5. **Run it every morning** — Click Check Step: it syncs and drafts twice. Expected: Still 6 rows and 1 draft. Checkpoint: Repeated runs add nothing

## Reflection

- Which conversations do you currently forget to chase?
- How many days feel polite in your work before following up?
- When would you mark a row Done by hand?
- What should a second follow-up say?
- Who else on your team could use the same label?

