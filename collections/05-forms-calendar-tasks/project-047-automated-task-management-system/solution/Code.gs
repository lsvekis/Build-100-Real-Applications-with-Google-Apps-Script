/**
 * Project 47 — Automated Task Management System
 * Keeps a Google Tasks list in step with a Task Sheet using the Tasks advanced
 * service: new rows become tasks, changed rows update their task, and a task
 * completed on either side is completed on both. A summary sheet shows open,
 * overdue and soon-due tasks per owner. Tasks are never deleted.
 * Requires: Services → Google Tasks API (identifier Tasks).
 */
const TASK_CONFIG = {
  settingsSheet: "Task Settings",
  taskSheet: "Task Sheet",
  summarySheet: "Task Summary",
  soonDays: 7,
};
// Columns of the Task Sheet (0-based).
const TC = { key: 0, title: 1, owner: 2, due: 3, notes: 4, done: 5, taskId: 6, status: 7, synced: 8 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Tasks")
    .addItem("Sync with Google Tasks", "syncTasks")
    .addItem("Summarize by owner", "summarizeTasks")
    .addToUi();
}

/** Creates and updates tasks from the sheet, and pulls completions back. */
function syncTasks() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, TASK_CONFIG.settingsSheet).getDataRange().getValues());
  const list = taskList_(settings);
  const byId = fetchTasks(list.id);
  const sh = sheet_(ss, TASK_CONFIG.taskSheet);
  const rows = sh.getDataRange().getValues().slice(1);
  const n = { created: 0, updated: 0, pulled: 0, unchanged: 0, errors: 0 };
  rows.forEach((r, i) => {
    if (!String(r[TC.key]).trim()) return;
    const want = rowToTask(r);
    let done = r[TC.done], taskId = String(r[TC.taskId]).trim(), status, synced = r[TC.synced];
    if (want.error) {
      status = "Error: " + want.error; n.errors++;
    } else if (!taskId) {
      const created = Tasks.Tasks.insert(want, list.id);
      taskId = created.id; status = "Created"; synced = new Date(); n.created++;
    } else if (!byId[taskId]) {
      status = "Missing in Google Tasks: clear Task ID to create it again"; n.errors++;
    } else {
      const task = byId[taskId];
      const pulled = task.status === "completed" && want.status !== "completed";
      if (pulled) { want.status = "completed"; done = "Yes"; n.pulled++; }
      const ch = changesFor(task, want);
      if (ch.names.length) Tasks.Tasks.patch(ch.patch, list.id, taskId);
      if (pulled) status = "Completed in Tasks" + (ch.names.length ? "; updated: " + ch.names.join(", ") : "");
      else if (ch.names.length) { status = "Updated: " + ch.names.join(", "); n.updated++; }
      else { status = "Unchanged"; n.unchanged++; }
      if (pulled || ch.names.length) synced = new Date();
    }
    sh.getRange(i + 2, TC.done + 1, 1, 4).setValues([[done, taskId, status, synced]]);
  });
  console.log("Synced " + list.title + ": " + n.created + " created, " + n.updated + " updated, " + n.pulled + " completed in Tasks, " + n.unchanged + " unchanged, " + n.errors + " error(s). Nothing was deleted.");
  return n;
}

/** Writes open, overdue, soon-due and completed counts per owner to Task Summary. */
function summarizeTasks() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = sheet_(ss, TASK_CONFIG.taskSheet).getDataRange().getValues().slice(1);
  const now = new Date();
  const summary = ownerSummary(rows, new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  let sh = ss.getSheetByName(TASK_CONFIG.summarySheet);
  if (!sh) sh = ss.insertSheet(TASK_CONFIG.summarySheet);
  sh.clearContents();
  const table = [["Owner", "Open", "Overdue", "Due in " + TASK_CONFIG.soonDays + " Days", "Completed"]].concat(summary.map(s => [s.owner, s.open, s.overdue, s.soon, s.completed]));
  sh.getRange(1, 1, table.length, 5).setValues(table);
  const t = summary.reduce((a, s) => ({ open: a.open + s.open, overdue: a.overdue + s.overdue, soon: a.soon + s.soon, completed: a.completed + s.completed }), { open: 0, overdue: 0, soon: 0, completed: 0 });
  console.log((t.open + t.completed) + " tasks: " + t.open + " open (" + t.overdue + " overdue, " + t.soon + " due in " + TASK_CONFIG.soonDays + " days), " + t.completed + " completed.");
  return summary;
}

/** A row as a Tasks API resource { title, notes, due, status }, or { error }. */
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
  return task;
}

/** The patch that brings the task in line with the row, and the names of what changes. Never reopens a task. */
function changesFor(task, want) {
  const patch = {}, names = [];
  if (task.title !== want.title) { patch.title = want.title; names.push("title"); }
  if ((task.notes || "") !== want.notes) { patch.notes = want.notes; names.push("notes"); }
  const haveDue = task.due ? task.due.slice(0, 10) : "", wantDue = want.due ? want.due.slice(0, 10) : "";
  if (haveDue !== wantDue) { patch.due = want.due || null; names.push("due"); }
  if (want.status === "completed" && task.status !== "completed") { patch.status = "completed"; names.push("completed"); }
  return { patch: patch, names: names };
}

/** Counts per owner, in sheet order. Only rows that are synced (have a Task ID) are counted. */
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
}

/** Every task in the list by ID, following nextPageToken. Completed and hidden tasks included. */
function fetchTasks(listId) {
  const byId = {};
  let pageToken;
  do {
    const page = Tasks.Tasks.list(listId, { showCompleted: true, showHidden: true, maxResults: 100, pageToken: pageToken });
    (page.items || []).forEach(t => { byId[t.id] = t; });
    pageToken = page.nextPageToken;
  } while (pageToken);
  return byId;
}

function taskList_(settings) {
  const lists = Tasks.Tasklists.list().items || [];
  const found = lists.find(l => l.title === settings.listTitle);
  if (found) return found;
  if (!settings.createList) throw new Error("Task list not found: " + settings.listTitle + ". Create it in Google Tasks or set Create List If Missing to Yes.");
  return Tasks.Tasklists.insert({ title: settings.listTitle });
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const listTitle = String(map["Task List"] || "").trim();
  if (!listTitle) throw new Error("Task Settings needs a Task List name.");
  return { listTitle: listTitle, createList: /^(yes|y|true)$/i.test(String(map["Create List If Missing"]).trim()) };
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupTaskSheets() first.");
  return sh;
}
