# Project 47 — Automated Task Management System

A task system that keeps a Google Tasks list in step with a team's Task Sheet through the Tasks advanced service: new rows become tasks, edited rows update their task, and a task ticked off on either side is completed on both. A summary sheet counts open, overdue and soon-due tasks for each owner. Tasks are never deleted.

## Architecture

- **Find the list** — By title, created only if allowed. (input: Task Settings; output: Task list)
- **Every task** — All pages, completed included. (input: Task list; output: byId)
- **Rows to tasks** — Date-only due. (input: Task Sheet; output: Task resources or errors)
- **Create, patch, pull** — Never delete or reopen. (input: Rows and tasks; output: Tasks and sheet updated)
- **Owner summary** — Open, overdue, soon, completed. (input: Task Sheet; output: Task Summary)

## Code walkthrough

### 1. A row becomes a task resource (Code.gs lines 79–92)

```javascript
function rowToTask(r) {
  const title = String(r[TC.title]).trim();
  if (!title) return { error: "Title is empty" };
  const owner = String(r[TC.owner]).trim().replace(/\s+/g, " ");
  if (!owner) return { error: "Owner is empty" };
  const due = r[TC.due];
  if (due !== "" && !(due instanceof Date)) return { error: "Due must be a date or empty" };
  const notes = String(r[TC.notes]).trim();
  const task = {
    title: title,
    notes: (notes ? notes + "\n" : "") + "Owner: " + owner + " · Key: " + String(r[TC.key]).trim(),
    status: /^(yes|y|true|done)$/i.test(String(r[TC.done]).trim()) ? "completed" : "needsAction",
  };
  if (due instanceof Date) task.due = Utilities.formatDate(due, Session.getScriptTimeZone(), "yyyy-MM-dd") + "T00:00:00.000Z";
```

A row needs a title and an owner; Due must be a real date or empty. The owner and the row's key are added to the notes so anyone opening the task knows where it came from. The Tasks API stores only the date of due, written as midnight UTC, so the date is formatted in the script's time zone first.

- **Why:** Sending the Date object directly would turn 20 March at midnight in Toronto into 20 March 04:00 UTC, and in other zones into the wrong day.
- **Input:** Prepare slides, Dana Kim, 17 Mar
- **Output:** { title, notes: "Use the new template\nOwner: Dana Kim · Key: T-104", due: "2026-03-17T00:00:00.000Z" }
- **Watch out:** A due date typed as text ("next week") must not become a task with no date.
- **Modify it:** Add a Priority column to the notes.

### 2. Pull completions, patch only changes (Code.gs lines 47–50)

```javascript
      const pulled = task.status === "completed" && want.status !== "completed";
      if (pulled) { want.status = "completed"; done = "Yes"; n.pulled++; }
      const ch = changesFor(task, want);
      if (ch.names.length) Tasks.Tasks.patch(ch.patch, list.id, taskId);
```

If a task was completed in Google Tasks but the row is not done, the completion is pulled into the sheet (Done = Yes). Then changesFor() builds a patch with only the fields that differ, and patch() sends just those. A completed task is never reopened.

- **Why:** People tick tasks off on their phones; the sheet should learn that instead of undoing it.
- **Input:** Send agenda: completed in Tasks, empty Done
- **Output:** Done = Yes, Completed in Tasks
- **Watch out:** Pushing the sheet's needsAction would silently reopen Dana's task.
- **Modify it:** Pull title changes made in Google Tasks too.

### 3. Counts per owner (Code.gs lines 108–122)

```javascript
function ownerSummary(rows, today) {
  const soonEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + TASK_CONFIG.soonDays);
  const order = [], by = {};
  rows.forEach(r => {
    if (!String(r[TC.taskId]).trim()) return;
    const owner = String(r[TC.owner]).trim().replace(/\s+/g, " ");
    if (!by[owner]) { by[owner] = { owner: owner, open: 0, overdue: 0, soon: 0, completed: 0 }; order.push(owner); }
    const s = by[owner];
    if (/^(yes|y|true|done)$/i.test(String(r[TC.done]).trim())) { s.completed++; return; }
    s.open++;
    const due = r[TC.due];
    if (due instanceof Date && due < today) s.overdue++;
    else if (due instanceof Date && due < soonEnd) s.soon++;
  });
  return order.map(o => by[o]);
```

Only rows with a Task ID are counted, so broken rows do not appear. Each owner gets Completed or Open; open tasks are Overdue when due before today, or Due in 7 Days when due before today + soonDays.

- **Why:** Managers ask who is overloaded and what is late; one table answers both.
- **Input:** Sam: venue due 13 Mar (open), budget done
- **Output:** Sam Rivera: 1 open, 1 overdue, 0 soon, 1 completed
- **Watch out:** Counting an overdue task as soon too would double-count it.
- **Modify it:** Add a Next Due column.

### 4. Every page of tasks (Code.gs lines 126–133)

```javascript
function fetchTasks(listId) {
  const byId = {};
  let pageToken;
  do {
    const page = Tasks.Tasks.list(listId, { showCompleted: true, showHidden: true, maxResults: 100, pageToken: pageToken });
    (page.items || []).forEach(t => { byId[t.id] = t; });
    pageToken = page.nextPageToken;
  } while (pageToken);
```

Tasks.list returns at most maxResults tasks per call and a nextPageToken when there are more. The loop keeps asking until there is no token. showCompleted and showHidden include tasks that were ticked off or cleared.

- **Why:** Lists grow; code that reads only the first page fails months later.
- **Input:** Team Actions (3 tasks)
- **Output:** { task-t101, task-t102, task-t103 }
- **Watch out:** Without showCompleted the completed agenda task would look missing.
- **Modify it:** Count the pages and log them.

### 5. Find or create the list (Code.gs lines 137–142)

```javascript
function taskList_(settings) {
  const lists = Tasks.Tasklists.list().items || [];
  const found = lists.find(l => l.title === settings.listTitle);
  if (found) return found;
  if (!settings.createList) throw new Error("Task list not found: " + settings.listTitle + ". Create it in Google Tasks or set Create List If Missing to Yes.");
  return Tasks.Tasklists.insert({ title: settings.listTitle });
```

Lists are found by title. If the list is missing, the script creates it only when Create List If Missing is Yes; otherwise it stops with a clear message.

- **Why:** A typo in the list name should not create an empty list silently.
- **Input:** Team Actions
- **Output:** { id: "list-team", title: "Team Actions" }
- **Watch out:** Task IDs belong to one list; switching lists makes every stored ID missing (experiment 3).
- **Modify it:** Store the list ID in Task Settings after the first run.

## Guided build

1. **Look at both sides** — Open Task Sheet and the Tasks tab. Expected: Which task was completed in Google Tasks? Checkpoint: Rows and tasks are loaded
2. **Rows to tasks** — Write rowToTask(). Click Check Step: it runs syncTasks. Expected: Three tasks created, two errors. Checkpoint: New rows become tasks
3. **Patch changes and pull completions** — Write changesFor(). Click Check Step. Expected: Badges updated; the agenda done in the sheet. Checkpoint: The sync is right
4. **Summarize by owner** — Write ownerSummary(). Click Check Step: it syncs and summarizes. Expected: Sam has one overdue task. Checkpoint: The summary is right
5. **Sync again** — Click Check Step: it syncs twice. Expected: Nothing is created twice. Checkpoint: Repeated syncs change nothing

## Reflection

- Where do your team's tasks live today?
- Which side should win when a title changes in both places?
- Should a task removed from the sheet be completed, kept or flagged?
- Who reads the owner summary?
- What would make you trust a sync?

