# Project 84 — Customer Relationship Management System

A small but complete CRM in Google Sheets. Contacts move through Lead, Qualified, Proposal, Won and Lost. Emails with each contact are found in Gmail and logged once in an Interactions sheet by message ID, so Last Contact stays current without copying anything twice. Open contacts get a follow-up date and, when it is near, exactly one follow-up task in Google Tasks; completing that task schedules the next follow-up. A pipeline summary counts contacts by stage and follow-ups due. Gmail is only read.

## Architecture

- **Search Gmail per contact** — Both directions, 30 days. (input: Contact email; output: Messages from or to them)
- **Log new messages once** — Keyed by message ID. (input: Messages; output: Interactions rows, Last Contact)
- **Follow-up state** — Closed, open task, completed, scheduled. (input: Stage, dates, task; output: Next date, task, status)
- **One task when near** — Within the horizon only. (input: Next follow-up; output: Google Tasks task)
- **Pipeline summary** — Per stage, due follow-ups. (input: Contacts; output: Pipeline sheet)

## Code walkthrough

### 1. Both directions in one search (Code.gs lines 64–71)

```javascript
function messagesWith_(email) {
  const out = [];
  GmailApp.search("{from:" + email + " to:" + email + "} newer_than:" + CRM.searchDays + "d").forEach(t => {
    t.getMessages().forEach(m => {
      const from = m.getFrom().toLowerCase();
      const to = m.getTo().toLowerCase();
      if (from.indexOf(email) < 0 && to.indexOf(email) < 0) return;
      out.push({ id: m.getId(), date: m.getDate(), direction: from.indexOf(email) >= 0 ? "In" : "Out", subject: m.getSubject() });
```

The query {from:x to:x} newer_than:30d finds threads where the contact sent or received mail in the last 30 days. Inside each thread only messages that involve the address are kept, marked In when the contact sent them and Out otherwise.

- **Why:** A contact history without your own replies would make every contact look ignored.
- **Input:** ben@lakeside.example
- **Output:** msg-b1 In, msg-b2 Out, msg-b3 In
- **Watch out:** Without the per-message check, a thread with several people would log messages that never involved the contact.
- **Modify it:** Search 90 days (Experiment 4).

### 2. An append-only log keyed by message ID (Code.gs lines 47–54)

```javascript
    const found = messagesWith_(email).filter(m => !known[m.id]);
    if (!found.length) continue;
    found.sort((a, b) => a.date - b.date).forEach(m => {
      log.appendRow([m.id, m.date, r[CC.id], m.direction, m.subject]);
      known[m.id] = true;
    });
    const latest = found[found.length - 1].date;
    if (!(r[CC.last] instanceof Date) || latest > r[CC.last]) sh.getRange(i + 1, CC.last + 1).setValue(latest);
```

Messages whose ID is already in Interactions are dropped, the rest are appended in date order, and Last Contact moves forward only when a newer message was found.

- **Why:** Running the log every hour must not repeat history; the message ID is the natural key.
- **Input:** msg-a1 already logged, msg-a2 new
- **Output:** one row for msg-a2
- **Watch out:** Dropping the filter doubles the log on every run (Investigation 2).
- **Modify it:** Bring the follow-up forward when a contact writes (Exercise 5).

### 3. The follow-up state (Code.gs lines 103–114)

```javascript
function followUp_(r, settings, today, horizon, n) {
  let next = r[CC.next], taskId = String(r[CC.taskId]).trim();
  if (CRM.open.indexOf(r[CC.stage]) < 0) return { next: next, taskId: taskId, status: "Closed (" + r[CC.stage] + ")" };
  if (taskId) {
    const task = Tasks.Tasks.get(settings.taskListId, taskId);
    if (task.status !== "completed") return { next: next, taskId: taskId, status: "Task due " + dayKey_(next) };
    next = addDays_(new Date(task.completed), settings.followUpDays);
    taskId = "";
    n.rescheduled++;
  }
  if (!(next instanceof Date)) {
    next = addDays_(r[CC.last] instanceof Date ? r[CC.last] : today, settings.followUpDays);
```

Closed stages are reported and left alone. An existing task is read: still open means nothing to do; completed means the next follow-up is followUpDays after it was completed. A contact without a date gets one counted from Last Contact, or from today.

- **Why:** The task in Google Tasks is where people work; the sheet follows what happened there.
- **Input:** task-c105 completed 12 March
- **Output:** next follow-up 19 March
- **Watch out:** Rescheduling from the old due date creates an overdue task at once (Investigation 3).
- **Modify it:** Use 14 follow-up days (Experiment 2).

### 4. One task, only when it is near (Code.gs lines 117–118)

```javascript
  if (dayKey_(next) > horizon) return { next: next, taskId: "", status: "Scheduled " + dayKey_(next) };
  const task = Tasks.Tasks.insert({ title: "Follow up: " + r[CC.name] + " (" + r[CC.company] + ")", notes: "CRM " + r[CC.id] + " · owner " + r[CC.owner], due: dayKey_(next) + "T00:00:00.000Z" }, settings.taskListId);
```

Follow-ups more than horizonDays away are only scheduled. Nearer ones get one task, with the contact ID and owner in its notes and the due date as a day.

- **Why:** A task list full of reminders for next month is ignored; one task per contact, when it matters, is acted on.
- **Input:** C-101 next 16 March, horizon 23 March
- **Output:** Follow up: Ana Silva (Birch Ltd), due 16 March
- **Watch out:** Not storing the task ID creates a new task every run.
- **Modify it:** Shorten the horizon (Exercise 2).

### 5. The pipeline at a glance (Code.gs lines 124–131)

```javascript
function pipelineSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(CRM.contactSheet).getDataRange().getValues().slice(1).filter(r => String(r[CC.id]).trim());
  const today = dayKey_(new Date());
  const table = [["Stage", "Contacts", "Follow-ups due"]].concat(CRM.stages.map(s => {
    const inStage = rows.filter(r => r[CC.stage] === s);
    const due = CRM.open.indexOf(s) >= 0 ? inStage.filter(r => r[CC.next] instanceof Date && dayKey_(r[CC.next]) <= today).length : 0;
    return [s, inStage.length, due];
```

For each stage in order, the summary counts contacts and, for open stages, follow-ups dated today or earlier. The Pipeline sheet is rewritten each time.

- **Why:** A weekly sales meeting starts with this table.
- **Input:** 6 contacts
- **Output:** Pipeline: Lead 2 · Qualified 1 · Proposal 2 · Won 1 · Lost 0; 2 follow-up(s) due today or overdue.
- **Watch out:** Counting Won and Lost follow-ups would inflate the due list.
- **Modify it:** List stale contacts (Exercise 3).

## Guided build

1. **Look at the CRM** — Open Contacts, Interactions and the Gmail tab. Expected: Which contact is Won? Checkpoint: The sheets are loaded
2. **Log emails** — Write messagesWith_(). Click Check Step. Expected: Logged 4 new email(s) for 3 contact(s). Gmail was only read. Checkpoint: Emails are logged once
3. **Schedule follow-ups** — Write followUp_(). Click Check Step. Expected: Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent. Checkpoint: Follow-ups are scheduled
4. **Summarize the pipeline** — Write pipelineSummary(). Click Check Step. Expected: Pipeline: Lead 2 · Qualified 1 · Proposal 2 · Won 1 · Lost 0; 2 follow-up(s) due today or overdue. Checkpoint: The pipeline is summarized

## Reflection

- Where does your team keep contact history today?
- Which follow-ups are forgotten most often?
- Who owns each contact?
- Which emails should never be logged?
- What would you add before sharing this CRM?

