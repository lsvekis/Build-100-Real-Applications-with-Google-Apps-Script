// Project 47 — Automated Task Management System. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-047-automated-task-management-system/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-047-automated-task-management-system/solution/Code.gs", import.meta.url), "utf8");
const S_ROW = "  // Step 2: turn the row into { title, notes (with an Owner/Key line), status, due as yyyy-MM-ddT00:00:00.000Z }, or { error }.\n  return { error: \"rowToTask is not written yet\" };";
const S_CH = "  // Step 3: build a patch with only the fields that differ (title, notes, due, completed). Never reopen a completed task.\n  return { patch: {}, names: [] };";
const S_SUM = "  // Step 4: per owner (sheet order, synced rows only): open, overdue (due before today), due within soonDays, completed.\n  return [];";
const STAGE2 = stubFunctions(SRC, { changesFor: S_CH, ownerSummary: S_SUM });
const STAGE3 = stubFunctions(SRC, { ownerSummary: S_SUM });

const T = (day, hh, mm) => ({ __date: "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + 4).padStart(2, "0") + ":" + String(mm || 0).padStart(2, "0") + ":00.000Z" });
const NOW = T(16, 9, 0);
const SET = [["Setting", "Value"], ["Task List", "Team Actions"], ["Create List If Missing", "No"]];
const H = ["Task Key", "Title", "Owner", "Due", "Notes", "Done", "Task ID", "Sync Status", "Last Synced"];
const ROWS = [H,
  ["T-101", "Book venue for offsite", "Sam Rivera", "2026-03-13", "", "", "task-t101", "Created", T(9, 10, 0)],
  ["T-102", "Send agenda", "Dana Kim", "2026-03-18", "", "", "task-t102", "Created", T(9, 10, 0)],
  ["T-103", "Order name badges", "Keiko Sato", "2026-03-20", "", "", "task-t103", "Created", T(9, 10, 0)],
  ["T-104", "Prepare slides", "Dana Kim", "2026-03-17", "Use the new template", "", "", "", ""],
  ["T-105", "Collect feedback", "Priya Nair", "2026-03-23", "", "", "", "", ""],
  ["T-106", "Update budget sheet", "Sam Rivera", "2026-03-12", "", "Yes", "", "", ""],
  ["T-107", "", "Omar Haddad", "2026-03-20", "", "", "", "", ""],
  ["T-108", "Call caterer", "Omar Haddad", "next week", "", "", "", "", ""]];
const note = (owner, key) => "Owner: " + owner + " · Key: " + key;
const TASKS = (extra) => ({ lists: [
  { id: "list-team", title: "Team Actions", tasks: [
    { id: "task-t101", title: "Book venue for offsite", notes: note("Sam Rivera", "T-101"), due: "2026-03-13", status: "needsAction" },
    { id: "task-t102", title: "Send agenda", notes: note("Dana Kim", "T-102"), due: "2026-03-18", status: "completed", completed: "2026-03-15T15:00:00.000Z" },
    { id: "task-t103", title: "Order name badges", notes: note("Keiko Sato", "T-103"), due: "2026-03-19", status: "needsAction" },
  ].concat(extra || []) },
  { id: "list-mine", title: "My Tasks", tasks: [{ id: "task-m1", title: "Renew parking pass", status: "needsAction" }] },
] });
const ds = (label, sheets, tasks) => ({ label, sheets, tasks });
const BASE = { "Task Settings": SET, "Task Sheet": ROWS };
const SYNCED = [["Done", "Task ID", "Sync Status", "Last Synced"],
  ["", "task-t101", "Unchanged", T(9, 10, 0)],
  ["Yes", "task-t102", "Completed in Tasks", NOW],
  ["", "task-t103", "Updated: due", NOW],
  ["", "virtual-task-0001", "Created", NOW],
  ["", "virtual-task-0002", "Created", NOW],
  ["Yes", "virtual-task-0003", "Created", NOW],
  ["", "", "Error: Title is empty", ""],
  ["", "", "Error: Due must be a date or empty", ""]];
const SYNC_LOG = "Synced Team Actions: 3 created, 1 updated, 1 completed in Tasks, 1 unchanged, 2 error(s). Nothing was deleted.";
const SYNC_AGAIN = "Synced Team Actions: 0 created, 0 updated, 0 completed in Tasks, 6 unchanged, 2 error(s). Nothing was deleted.";
const SUMMARY = [["Owner", "Open", "Overdue", "Due in 7 Days", "Completed"], ["Sam Rivera", 1, 1, 0, 1], ["Dana Kim", 1, 0, 1, 1], ["Keiko Sato", 1, 0, 1, 0], ["Priya Nair", 1, 0, 0, 0]];
const SUM_LOG = "6 tasks: 4 open (1 overdue, 2 due in 7 days), 2 completed.";
const MENU = ["Sync with Google Tasks→syncTasks", "Summarize by owner→summarizeTasks"];
const setCell = (a1, value) => ({ op: "setCell", sheet: "Task Sheet", a1, value });
const S_CELL = (a1, value) => ({ type: "cell", sheet: "Task Sheet", a1, value });
const SYNC_CHECK = { type: "sheetValues", sheet: "Task Sheet", range: "F1:I9", values: SYNCED };
const SUM_CHECK = { type: "sheetValues", sheet: "Task Summary", range: "A1:E5", values: SUMMARY };
const OVERDUE_FN = `/** Logs the open tasks in Google Tasks whose due date has passed. */
function listOverdue() {
  const settings = readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TASK_CONFIG.settingsSheet).getDataRange().getValues());
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const byId = fetchTasks(taskList_(settings).id);
  const late = Object.keys(byId).map(id => byId[id]).filter(t => t.status !== "completed" && t.due && t.due.slice(0, 10) < today).map(t => t.title);
  console.log("Overdue: " + (late.join(", ") || "none"));
  return late;
}`;
const TRACE = JSON.stringify([
  ["T-101 Book venue", "task matches the row", "Unchanged (and overdue)"],
  ["T-102 Send agenda", "completed in Google Tasks", "Done = Yes in the sheet"],
  ["T-103 Order name badges", "due 19 in Tasks, 20 in the sheet", "Updated: due"],
  ["T-104 to T-106", "no Task ID yet", "Created (T-106 already completed)"],
  ["T-107 and T-108", "no title / due typed as text", "Error, nothing created"],
]);

export default {
  number: 47,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A task system that keeps a Google Tasks list in step with a team's Task Sheet through the Tasks advanced service: new rows become tasks, edited rows update their task, and a task ticked off on either side is completed on both. A summary sheet counts open, overdue and soon-due tasks for each owner. Tasks are never deleted.",
  problem: "Action items live in a spreadsheet, but people tick them off in Google Tasks on their phone. The two drift apart, due dates change in one place only, and nobody can say how many tasks each person has open or overdue.",
  audience: "Team leads, project coordinators, teachers and anyone who assigns follow-up actions from a sheet.",
  value: "One sync keeps both sides honest, and the summary answers \"who is overloaded and what is late?\" without opening anyone's task list.",
  preview: "With the sample data the Team Actions list in Google Tasks has three tasks created last week. Since then Dana ticked off Send agenda in Google Tasks, the name badges moved to the 20th in the sheet, and five rows were added. Syncing pulls Dana's completion into the sheet, updates the badges' due date, creates three tasks (one already done) and explains two broken rows. The summary shows Sam with one overdue task and Dana and Keiko with tasks due this week.",
  prerequisites: ["Project 46 (preview-then-apply and stored IDs).", "Enabling an advanced service (Project 28 used Drive)."],
  services: ["Tasks (advanced service)", "SpreadsheetApp", "Utilities", "Session"],
  learningObjectives: [
    "Enable and call the Google Tasks advanced service from Apps Script.",
    "Create tasks with Tasks.Tasks.insert() and update them with Tasks.Tasks.patch().",
    "Read every task of a list, following nextPageToken.",
    "Format due dates the way the Tasks API stores them (date only, RFC 3339).",
    "Synchronise completion in both directions without ever reopening or deleting a task.",
    "Summarise tasks per owner: open, overdue, soon due and completed.",
  ],
  concepts: {
    js: [
      { name: "Objects as lookups", text: "byId[taskId] finds a task without searching the list each time." },
      { name: "do … while", text: "Keeps fetching pages while there is a nextPageToken." },
      { name: "Partial objects", text: "A patch contains only the fields that change." },
      { name: "Date strings", text: "\"2026-03-20\" < \"2026-03-21\" compares correctly as text." },
      { name: "reduce() for totals", text: "Adds up the per-owner counts for the log." },
    ],
    services: [
      { name: "Tasks.Tasklists.list() and insert()", text: "Find the team's list by title, or create it." },
      { name: "Tasks.Tasks.list(listId, options)", text: "showCompleted and showHidden include ticked-off tasks." },
      { name: "Tasks.Tasks.insert(resource, listId)", text: "A new task; the response has its id." },
      { name: "Tasks.Tasks.patch(resource, listId, taskId)", text: "Changes only the fields in the resource." },
    ],
    classes: [
      { name: "Task Sheet row", text: "Task Key, Title, Owner, Due, Notes, Done, Task ID, Sync Status, Last Synced." },
      { name: "Task resource", text: "{ id, title, notes, due: \"yyyy-MM-ddT00:00:00.000Z\", status: needsAction | completed }." },
    ],
    methods: [
      { name: "Tasks.Tasklists.list()", returns: "TaskLists", params: "", text: "items is missing when there are no lists.", context: "Any (advanced service enabled)", doc: "https://developers.google.com/tasks/reference/rest/v1/tasklists/list" },
      { name: "Tasks.Tasks.list(tasklist, optionalArgs)", returns: "Tasks", params: "String, Object", text: "Up to maxResults tasks and a nextPageToken.", context: "Any", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/list" },
      { name: "Tasks.Tasks.insert(resource, tasklist)", returns: "Task", params: "Object, String", text: "Creates a task at the top of the list.", context: "Any", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/insert" },
      { name: "Tasks.Tasks.patch(resource, tasklist, task)", returns: "Task", params: "Object, String, String", text: "Updates the given fields.", context: "Any", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/patch" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "yyyy-MM-dd in the script's zone for the due date.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Sending the sheet's Date straight to due, shifting it by a day in some time zones.",
      "Reading only the first page of tasks.",
      "Forgetting showCompleted, so completed tasks look missing.",
      "Reopening a task someone completed because the sheet still says not done.",
      "Deleting tasks that were removed from the sheet.",
    ],
    limitations: [
      "One task list per spreadsheet; subtasks and task order are not managed.",
      "Due times are not supported by the Tasks API; only the date is kept.",
      "A task reopened in Google Tasks is not reopened in the sheet; untick Done by hand.",
      "The advanced service must be enabled in the real editor; the simulator provides it.",
    ],
  },
  requirements: [
    "Task Settings: Task List (title), Create List If Missing (Yes/No).",
    "Task Sheet: one row per task; Done is Yes or empty; Task ID, Sync Status and Last Synced are written by the script.",
    "syncTasks(): create tasks for new rows, patch only changed fields, complete on both sides, report errors and missing tasks; never delete or reopen.",
    "summarizeTasks(): Task Summary with Open, Overdue, Due in 7 Days and Completed per owner.",
  ],
  entry: "syncTasks",
  functions: [
    { name: "syncTasks", label: "Sync with Google Tasks", file: "Code.gs" },
    { name: "summarizeTasks", label: "Summarize by owner", file: "Code.gs" },
    { name: "onOpen", label: "Add the Tasks menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTaskSheets", label: "Create the sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Sync, patches and the owner summary" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for rows, patches and the summary" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with two practice rows" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: the Tasks advanced service and the tasks scope", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Task Sheet",
  outputSheet: "Task Sheet",
  datasets: {
    sample: ds("Sample (8 rows, 3 tasks already in Google Tasks, 1 completed there)", BASE, TASKS()),
    larger: ds("Larger (extra spaces in owners, Done typed as done, a task created by hand)", Object.assign({}, BASE, { "Task Sheet": ROWS.concat([["T-109", "Print handouts", "  Dana   Kim ", "2026-03-19", "", "done", "", "", ""], ["T-110", "Check AV", "Keiko Sato", "", "", "", "", "", ""]]) }), TASKS([{ id: "task-extra", title: "Added by hand in Google Tasks", status: "needsAction" }])),
    invalid: ds("Invalid (the task list does not exist and may not be created)", Object.assign({}, BASE, { "Task Settings": [["Setting", "Value"], ["Task List", "Ops Board"], ["Create List If Missing", "No"]] }), TASKS()),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Done, Task ID, Sync Status and Last Synced after syncTasks", dataset: "sample", run: "syncTasks", table: SYNCED.map(r => r.map(v => v && v.__date ? v.__date.slice(5, 16).replace("T", " ") + "Z" : v)), expect: [SYNC_CHECK] },
    { label: "Execution log of syncTasks", dataset: "sample", run: "syncTasks", text: SYNC_LOG, expect: [{ type: "log", equals: SYNC_LOG }] },
  ],
  config: {
    sheets: ["Task Settings (Task List, Create List If Missing)", "Task Sheet (one row per task)", "Task Summary (rebuilt by summarizeTasks)"],
    values: [{ key: "soonDays", value: "7", note: "TASK_CONFIG: the Due in 7 Days window" }, { key: "Create List If Missing", value: "No", note: "Yes lets syncTasks create the list" }, { key: "Owner/Key line", value: "Owner: … · Key: …", note: "added to every task's notes" }],
    scriptProperties: [],
    folderIds: [{ key: "Task List", note: "Task Settings; the list's title as shown in Google Tasks (IDs are looked up)" }],
    api: "Google Tasks API through the Tasks advanced service: enable it under Services (+) in the editor. No API key is needed.",
  },
  architecture: {
    stages: [
      { id: "list", label: "Find the list", kind: "data", highlight: "h5", input: "Task Settings", output: "Task list", methods: ["Tasks.Tasklists.list()"], text: "By title, created only if allowed.", errors: "Task list not found …" },
      { id: "fetch", label: "Every task", kind: "data", highlight: "h4", input: "Task list", output: "byId", methods: ["Tasks.Tasks.list()"], text: "All pages, completed included.", errors: "" },
      { id: "rows", label: "Rows to tasks", kind: "process", highlight: "h1", input: "Task Sheet", output: "Task resources or errors", methods: ["Utilities.formatDate()"], text: "Date-only due.", errors: "Error: Due must be a date or empty" },
      { id: "sync", label: "Create, patch, pull", kind: "output", highlight: "h2", input: "Rows and tasks", output: "Tasks and sheet updated", methods: ["Tasks.Tasks.insert()", "Tasks.Tasks.patch()"], text: "Never delete or reopen.", errors: "" },
      { id: "summary", label: "Owner summary", kind: "output", highlight: "h3", input: "Task Sheet", output: "Task Summary", methods: ["Range.setValues()"], text: "Open, overdue, soon, completed.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A row becomes a task resource", file: "Code.gs", start: "function rowToTask(r) {", end: "  if (due instanceof Date) task.due = Utilities.formatDate(due, Session.getScriptTimeZone(), \"yyyy-MM-dd\") + \"T00:00:00.000Z\";",
      explain: "A row needs a title and an owner; Due must be a real date or empty. The owner and the row's key are added to the notes so anyone opening the task knows where it came from. The Tasks API stores only the date of due, written as midnight UTC, so the date is formatted in the script's time zone first.",
      why: "Sending the Date object directly would turn 20 March at midnight in Toronto into 20 March 04:00 UTC, and in other zones into the wrong day.",
      input: "Prepare slides, Dana Kim, 17 Mar", output: "{ title, notes: \"Use the new template\\nOwner: Dana Kim · Key: T-104\", due: \"2026-03-17T00:00:00.000Z\" }",
      methods: ["Utilities.formatDate()", "Session.getScriptTimeZone()"], concepts: ["API resources", "date-only values"],
      risks: "A due date typed as text (\"next week\") must not become a task with no date.",
      modify: "Add a Priority column to the notes." },
    { id: "h2", title: "Pull completions, patch only changes", file: "Code.gs", start: "      const pulled = task.status === \"completed\" && want.status !== \"completed\";", end: "      if (ch.names.length) Tasks.Tasks.patch(ch.patch, list.id, taskId);",
      explain: "If a task was completed in Google Tasks but the row is not done, the completion is pulled into the sheet (Done = Yes). Then changesFor() builds a patch with only the fields that differ, and patch() sends just those. A completed task is never reopened.",
      why: "People tick tasks off on their phones; the sheet should learn that instead of undoing it.",
      input: "Send agenda: completed in Tasks, empty Done", output: "Done = Yes, Completed in Tasks",
      methods: ["Tasks.Tasks.patch()"], concepts: ["two-way sync", "partial updates"],
      risks: "Pushing the sheet's needsAction would silently reopen Dana's task.",
      modify: "Pull title changes made in Google Tasks too." },
    { id: "h3", title: "Counts per owner", file: "Code.gs", start: "function ownerSummary(rows, today) {", end: "  return order.map(o => by[o]);",
      explain: "Only rows with a Task ID are counted, so broken rows do not appear. Each owner gets Completed or Open; open tasks are Overdue when due before today, or Due in 7 Days when due before today + soonDays.",
      why: "Managers ask who is overloaded and what is late; one table answers both.",
      input: "Sam: venue due 13 Mar (open), budget done", output: "Sam Rivera: 1 open, 1 overdue, 0 soon, 1 completed",
      methods: ["Array.prototype.forEach()", "Array.prototype.map()"], concepts: ["grouping", "date windows"],
      risks: "Counting an overdue task as soon too would double-count it.",
      modify: "Add a Next Due column." },
    { id: "h4", title: "Every page of tasks", file: "Code.gs", start: "function fetchTasks(listId) {", end: "  } while (pageToken);",
      explain: "Tasks.list returns at most maxResults tasks per call and a nextPageToken when there are more. The loop keeps asking until there is no token. showCompleted and showHidden include tasks that were ticked off or cleared.",
      why: "Lists grow; code that reads only the first page fails months later.",
      input: "Team Actions (3 tasks)", output: "{ task-t101, task-t102, task-t103 }",
      methods: ["Tasks.Tasks.list()"], concepts: ["pagination"],
      risks: "Without showCompleted the completed agenda task would look missing.",
      modify: "Count the pages and log them." },
    { id: "h5", title: "Find or create the list", file: "Code.gs", start: "function taskList_(settings) {", end: "  return Tasks.Tasklists.insert({ title: settings.listTitle });",
      explain: "Lists are found by title. If the list is missing, the script creates it only when Create List If Missing is Yes; otherwise it stops with a clear message.",
      why: "A typo in the list name should not create an empty list silently.",
      input: "Team Actions", output: "{ id: \"list-team\", title: \"Team Actions\" }",
      methods: ["Tasks.Tasklists.list()", "Tasks.Tasklists.insert()"], concepts: ["safe defaults"],
      risks: "Task IDs belong to one list; switching lists makes every stored ID missing (experiment 3).",
      modify: "Store the list ID in Task Settings after the first run." },
  ],
  buildSteps: [
    { title: "Look at both sides", action: "Open Task Sheet and the Tasks tab.", control: "Data tab", data: "Eight rows, three tasks in Team Actions.", expected: "Which task was completed in Google Tasks?", explain: "Send agenda.", checkpoint: { label: "Rows and tasks are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Task Sheet", rows: 9 }, { type: "taskCount", list: "Team Actions", count: 3 }] } },
    { title: "Rows to tasks", action: "Write rowToTask(). Click Check Step: it runs syncTasks.", control: "Check Step", code: STAGE2, expected: "Three tasks created, two errors.", explain: "Validated rows with date-only due dates.", checkpoint: { label: "New rows become tasks", cases: [{ dataset: "sample", run: "syncTasks", expect: [{ type: "task", title: "Prepare slides", due: "2026-03-17", notesIncludes: "Owner: Dana Kim · Key: T-104" }, { type: "task", title: "Update budget sheet", status: "completed" }, S_CELL("H8", "Error: Title is empty")] }] } },
    { title: "Patch changes and pull completions", action: "Write changesFor(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Badges updated; the agenda done in the sheet.", explain: "Only what changed.", checkpoint: { label: "The sync is right", cases: [{ dataset: "sample", run: "syncTasks", expect: [SYNC_CHECK, { type: "log", equals: SYNC_LOG }, { type: "task", title: "Order name badges", due: "2026-03-20" }] }] } },
    { title: "Summarize by owner", action: "Write ownerSummary(). Click Check Step: it syncs and summarizes.", control: "Check Step", code: "@solution", expected: "Sam has one overdue task.", explain: "Open, overdue, soon, completed.", checkpoint: { label: "The summary is right", cases: [{ dataset: "sample", runs: ["syncTasks", "summarizeTasks"], expect: [SUM_CHECK, { type: "log", equals: SUM_LOG }] }] } },
    { title: "Sync again", action: "Click Check Step: it syncs twice.", control: "Check Step", code: "@solution", expected: "Nothing is created twice.", explain: "Task IDs remember.", checkpoint: { label: "Repeated syncs change nothing", cases: [{ dataset: "sample", runs: ["syncTasks", "syncTasks"], expect: [{ type: "taskCount", list: "Team Actions", count: 6 }, { type: "log", equals: SYNC_AGAIN }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Tick it off in the sheet", start: "sample", predict: { question: "Done becomes Yes for Prepare slides before the sync. What happens in Google Tasks?", choices: ["The new task is created already completed", "It is created open", "Nothing"], answer: "The new task is created already completed" }, change: "Set Task Sheet!F5 to Yes.", ops: [setCell("F5", "Yes")], run: "syncTasks", expected: "Prepare slides is created with status completed.", expect: [{ type: "task", title: "Prepare slides", status: "completed" }], explain: "Done maps to status." },
    { id: "e2", title: "No due date", start: "sample", predict: { question: "The badges' Due is cleared in the sheet. What does Sync Status say?", choices: ["Updated: due", "Unchanged", "Error"], answer: "Updated: due" }, change: "Clear Task Sheet!D4.", ops: [setCell("D4", "")], run: "syncTasks", expected: "The task loses its due date.", expect: [S_CELL("H4", "Updated: due"), { type: "js", expr: "!state.tasks.lists[0].tasks.find(t => t.id === 'task-t103').due", label: "The badges task has no due date" }], explain: "Empty due is a change too." },
    { id: "e3", title: "A different list", start: "sample", predict: { question: "Task List becomes Sprint 12 (created if missing). What happens to rows that already have a Task ID?", choices: ["They are reported missing", "They move to Sprint 12", "They are deleted"], answer: "They are reported missing" }, change: "Set Task Settings!B2 to Sprint 12 and B3 to Yes.", ops: [{ op: "setCell", sheet: "Task Settings", a1: "B2", value: "Sprint 12" }, { op: "setCell", sheet: "Task Settings", a1: "B3", value: "Yes" }], run: "syncTasks", expected: "Sprint 12 is created with the three new tasks; the three old rows say Missing in Google Tasks.", expect: [S_CELL("H2", "Missing in Google Tasks: clear Task ID to create it again"), { type: "taskCount", list: "Sprint 12", count: 3 }], explain: "Task IDs belong to one list." },
    { id: "e4", title: "Sam finishes on his phone", start: "sample", predict: { question: "Sam completes Book venue in Google Tasks. What is Done in the sheet after the sync?", choices: ["Yes", "Empty"], answer: "Yes" }, change: "Complete task-t101 in Google Tasks.", ops: [{ op: "patchTask", id: "task-t101", set: { status: "completed", completed: "2026-03-16T12:00:00.000Z" } }], run: "syncTasks", expected: "Done = Yes and Completed in Tasks.", expect: [S_CELL("F2", "Yes"), S_CELL("H2", "Completed in Tasks")], explain: "Completion flows both ways." },
    { id: "e5", title: "A new owner", start: "sample", predict: { question: "The badges move from Keiko to Priya. Which field of the task changes?", choices: ["notes", "title", "nothing"], answer: "notes" }, change: "Set Task Sheet!C4 to Priya Nair.", ops: [setCell("C4", "Priya Nair")], run: "syncTasks", expected: "Updated: notes, due; the notes name Priya.", expect: [S_CELL("H4", "Updated: notes, due"), { type: "task", title: "Order name badges", notesIncludes: "Owner: Priya Nair" }], explain: "Google Tasks has no owner field; the owner lives in the notes." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the sync", objective: "Follow each row through syncTasks().", instructions: "Use the trace, the Tasks tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Sync with Google Tasks.", "Compare the badges' due dates.", "What does the Tasks API keep of a due date?"], verify: { answers: [{ q: "Which task's completion is pulled into the sheet?", accept: ["Send agenda", "send agenda", "T-102"] }, { q: "What changes on the name badges task?", accept: ["due", "the due date", "due date"] }, { q: "Does Google Tasks keep the time of a due date? (yes or no)", accept: ["no", "No"] }] }, solution: { text: "Send agenda; its due date; no, only the date." }, explanation: "Two-way completion, one-way edits, date-only due." },
    { id: "x2", kind: "modify", title: "A two-week window", objective: "Change the configuration.", instructions: "Count tasks due within 14 days instead of 7 by changing TASK_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Priya's feedback task counts as soon; the header says Due in 14 Days.", hints: ["Look at the top of Code.gs.", "soonDays.", "14."], verify: { cases: [{ dataset: "sample", runs: ["syncTasks", "summarizeTasks"], expect: [{ type: "cell", sheet: "Task Summary", a1: "D1", value: "Due in 14 Days" }, { type: "cell", sheet: "Task Summary", a1: "D5", value: 1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  soonDays: 7,", replace: "  soonDays: 14," }] }, explanation: "The window is a team decision." },
    { id: "x3", kind: "build", title: "What is overdue in Google Tasks?", objective: "Read the tasks directly.", instructions: "Add listOverdue(). It logs the open tasks in the list whose due date is before today: Overdue: Book venue for offsite", starter: { dataset: "sample", code: "solution" }, expected: "Overdue: Book venue for offsite", hints: ["Reuse readSettings(), taskList_() and fetchTasks().", "Compare t.due.slice(0, 10) with today as yyyy-MM-dd.", "Skip completed tasks."], verify: { cases: [{ dataset: "sample", run: "listOverdue", expect: [{ type: "log", equals: "Overdue: Book venue for offsite" }] }, { dataset: "sample", ops: [{ op: "patchTask", id: "task-t101", set: { status: "completed" } }], run: "listOverdue", expect: [{ type: "log", equals: "Overdue: none" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function taskList_(settings) {", replace: OVERDUE_FN + "\n\nfunction taskList_(settings) {" }] }, explanation: "Date strings in yyyy-MM-dd form compare correctly as text." },
    { id: "x4", kind: "test", title: "Test that nothing is reopened", objective: "Protect changesFor() with a test.", instructions: "Add a test: a completed task and a row that is not done give no status in the patch. Verify runs your tests on the real code and on a version that pushes the sheet's status.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use task({ status: \"completed\" }) and rowToTask(row()).", "Look at ch.patch.status.", "Expect undefined, or check \"status\" in ch.patch is false."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (want.status === \"completed\" && task.status !== \"completed\") { patch.status = \"completed\"; names.push(\"completed\"); }", replace: "  if (want.status !== task.status) { patch.status = want.status; names.push(\"status\"); }" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a reopened task" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"owners get open, overdue, soon and completed counts\"", replace: "    test_(\"the patch never sets a completed task back to needsAction\", () => {\n      assertEqual_(\"status\" in changesFor(task({ status: \"completed\" }), rowToTask(row())).patch, false);\n    }),\n    test_(\"owners get open, overdue, soon and completed counts\"" }] }, explanation: "Reopening someone's finished work is the kind of bug that destroys trust in a sync." },
    { id: "x5", kind: "extend", title: "Total row", objective: "Add a totals row to the summary.", instructions: "Below the owners, add a row Total with the sums of each column.", starter: { dataset: "sample", code: "solution" }, expected: "Total, 4, 1, 2, 2", hints: ["The totals are already computed for the log (t).", "Push [\"Total\", t.open, t.overdue, t.soon, t.completed] onto the table.", "Compute t before writing."], verify: { cases: [{ dataset: "sample", runs: ["syncTasks", "summarizeTasks"], expect: [{ type: "sheetValues", sheet: "Task Summary", range: "A6:E6", values: [["Total", 4, 1, 2, 2]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  sh.getRange(1, 1, table.length, 5).setValues(table);\n  const t = summary.reduce((a, s) => ({ open: a.open + s.open, overdue: a.overdue + s.overdue, soon: a.soon + s.soon, completed: a.completed + s.completed }), { open: 0, overdue: 0, soon: 0, completed: 0 });", replace: "  const t = summary.reduce((a, s) => ({ open: a.open + s.open, overdue: a.overdue + s.overdue, soon: a.soon + s.soon, completed: a.completed + s.completed }), { open: 0, overdue: 0, soon: 0, completed: 0 });\n  table.push([\"Total\", t.open, t.overdue, t.soon, t.completed]);\n  sh.getRange(1, 1, table.length, 5).setValues(table);" }] }, explanation: "Totals make the table complete." },
  ],
  investigations: [
    { id: "d1", title: "The script stops: list not found", scenario: "Someone renamed the list in Google Tasks to Team actions (small a). The next sync stops before doing anything.", start: "sample", ops: [{ op: "setCell", sheet: "Task Settings", a1: "B2", value: "Team actions" }], expected: SYNC_LOG, actual: "Error: Task list not found: Team actions. Create it in Google Tasks or set Create List If Missing to Yes.", symptoms: ["The sync stops at once", "Nothing is created", "The Tasks tab shows Team Actions"], objective: "Find why the list is not found.", hints: ["Read the error.", "Compare Task Settings with the list title in the Tasks tab.", "Titles are matched exactly."], cause: { question: "What is the cause?", options: ["The Task List setting no longer matches the list's exact title", "The Tasks service is off", "Create List If Missing is Yes", "The rows have errors"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Task Settings", a1: "B2", value: "Team Actions" }] }, verify: { cases: [{ useCurrentState: true, run: "syncTasks", expect: [{ type: "log", equals: SYNC_LOG }] }] }, explanation: "Lists are found by exact title. Stopping is better than creating a second, empty list.", prevention: "Store the list ID after the first run, or keep Create List If Missing at No." },
    { id: "d2", title: "Dana's task was reopened", scenario: "After a refactor of changesFor(), Send agenda is open again in Google Tasks after every sync, although Dana completed it.", start: "sample", patches: [{ file: "Code.gs", find: "      const pulled = task.status === \"completed\" && want.status !== \"completed\";", replace: "      const pulled = false;" }, { file: "Code.gs", find: "  if (want.status === \"completed\" && task.status !== \"completed\") { patch.status = \"completed\"; names.push(\"completed\"); }", replace: "  if (want.status !== task.status) { patch.status = want.status; names.push(\"status\"); }" }], expected: "Send agenda: completed; Done = Yes", actual: "Ran without an error, but Send agenda is needsAction again and the row says Updated: status.", symptoms: ["Completed tasks reopen", "Done stays empty", "Sync Status says Updated: status"], objective: "Find why completions are pushed back.", hints: ["Which side wins for status now?", "Look at pulled and at the status line in changesFor().", "Compare with the original."], cause: { question: "What is the cause?", options: ["Completions are no longer pulled, and the patch now copies the sheet's status, reopening the task", "Dana reopened it", "The due date changed", "showCompleted is false"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "syncTasks", expect: [{ type: "task", title: "Send agenda", status: "completed" }, S_CELL("F3", "Yes")] }] }, explanation: "Completion is a one-way door in this design: either side can complete, nobody reopens automatically.", prevention: "Keep the never-reopen test in Tests.gs." },
    { id: "d3", title: "An owner with no tasks", scenario: "After a change to ownerSummary(), Omar Haddad appears in Task Summary with two open tasks, but he has nothing in Google Tasks.", start: "sample", patches: [{ file: "Code.gs", find: "    if (!String(r[TC.taskId]).trim()) return;\n    const owner", replace: "    const owner" }], expected: "Four owners: Sam, Dana, Keiko, Priya", actual: "Ran without an error, but Task Summary has a fifth row, Omar Haddad, with 2 open tasks, and the log counts 8 tasks.", symptoms: ["An extra owner in the summary", "The totals are higher than Google Tasks", "Only rows with errors are affected"], objective: "Find why rows that were never synced are counted.", hints: ["Which rows have no Task ID?", "What did ownerSummary() skip before?", "Compare the first line of the loop with the original."], cause: { question: "What is the cause?", options: ["The check that skips rows without a Task ID was removed, so the two error rows are counted", "Omar has tasks in My Tasks", "The due dates are text", "soonDays is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["syncTasks", "summarizeTasks"], expect: [SUM_CHECK, { type: "log", equals: SUM_LOG }] }] }, explanation: "The summary should describe what exists in Google Tasks; rows with errors exist only in the sheet.", prevention: "Keep the summary test, which includes a row without a Task ID." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a task completed in Google Tasks pulled into the sheet instead of reopened?", options: ["The person really finished it; undoing that would destroy trust in the sync", "The API cannot reopen tasks", "Sheets are read-only", "It is faster"], answer: 0, explain: "Completion wins.", misconception: "Reopening is a human decision.", codeRef: "h2", concept: "Two-way sync" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the owner go into the task's notes?", options: ["Google Tasks has no owner field, and the notes show anyone where the task came from", "Notes are required", "To hide it", "For sorting"], answer: 0, explain: "Context travels with the task.", misconception: "Tasks are personal lists.", codeRef: "h1", concept: "Mapping fields" },
    { id: "q3", category: "method", type: "mc", q: "Which call changes only the due date of an existing task?", options: ["Tasks.Tasks.patch({ due: … }, listId, taskId)", "Tasks.Tasks.insert({ due: … }, listId)", "Tasks.Tasks.update(listId)", "TasksApp.setDue()"], answer: 0, explain: "patch sends only the given fields.", misconception: "TasksApp does not exist.", codeRef: "h2", concept: "Partial updates" },
    { id: "q4", category: "method", type: "mc", q: "Which options make Tasks.list include ticked-off tasks?", options: ["showCompleted: true and showHidden: true", "all: true", "status: \"any\"", "includeDone: true"], answer: 0, explain: "Documented list parameters.", misconception: "Cleared tasks are hidden.", codeRef: "h4", concept: "List options" },
    { id: "q5", category: "prediction", type: "predict", q: "Today is 16 March and soonDays is 7. Is a task due 23 March counted as Due in 7 Days? (yes or no)", answer: "no", accept: ["no", "No"], explain: "The window ends before 23 March.", misconception: "16 + 7 is excluded.", codeRef: "h3", concept: "Date windows" },
    { id: "q6", category: "prediction", type: "predict", q: "Sync runs twice on the sample. How many tasks are created on the second run?", answer: "0", accept: ["0", "none", "zero"], explain: "Task IDs are stored.", misconception: "Not 3.", codeRef: "h2", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "Every sync says Updated: due for the same rows. What do you suspect first?", options: ["The due date sent differs from what the API stores (a time or time-zone problem)", "Gmail", "The menu", "The owner"], answer: 0, explain: "Date-only values.", misconception: "Sync twice when testing.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why read all tasks once into byId instead of calling Tasks.get for each row?", options: ["One paged list call is far fewer API calls than one per row", "get() does not exist", "byId sorts the tasks", "To avoid authorization"], answer: 0, explain: "Batch reads.", misconception: "Quotas count calls.", codeRef: "h4", concept: "API efficiency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the loop condition: } while (____);", answer: "pageToken", accept: ["pageToken", "page.nextPageToken"], explain: "Stop when there is no next page.", misconception: "Not items.length.", codeRef: "h4", concept: "Pagination" },
    { id: "q10", category: "transfer", type: "short", q: "What else could you keep in step with a sheet using an advanced service?", answer: "Contacts (People API), YouTube playlists, Classroom coursework, Drive labels, Calendar resources.", rubric: ["Names the service", "Names the ID that links rows", "Says which side wins for which field"], explain: "Same sync pattern.", misconception: "It is not only for tasks.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "task management sync", focus: "how rows become task resources, how only changed fields are patched and how completions flow both ways",
    planVars: { TEAM: "a project team" },
    planTask: "I want a Google Apps Script that keeps a Google Tasks list for {{TEAM}} in step with a sheet using the Tasks advanced service, pulls completions back into the sheet and summarises open and overdue tasks per owner, without deleting anything.",
    modifyVars: { FEATURES: "A totals row; pulling title changes from Google Tasks; a weekly summary email draft" },
    modifyTask: "Add these features: {{FEATURES}}. Keep date-only due dates, never reopen or delete tasks, and patch only what changed.",
    modifyTitle: "Grow the task system", modifyWhen: "When the team relies on it every week.",
    symptom: "A completed task keeps reopening",
    constraints: "Tasks advanced service; date-only due; patch only changed fields; completion both ways, never reopen; never delete; Task IDs stored in the sheet",
  }),
  tests: [
    { id: "t1", name: "The sync is right", kind: "local", dataset: "sample", run: "syncTasks", expect: [SYNC_CHECK, { type: "log", equals: SYNC_LOG }], explain: "Create, patch, pull, errors." },
    { id: "t2", name: "Google Tasks ends up right", kind: "local", dataset: "sample", run: "syncTasks", expect: [{ type: "taskCount", list: "Team Actions", count: 6 }, { type: "task", title: "Order name badges", due: "2026-03-20" }, { type: "task", title: "Send agenda", status: "completed" }, { type: "taskCount", list: "My Tasks", count: 1 }], explain: "Other lists are untouched." },
    { id: "t3", name: "Syncing twice changes nothing", kind: "local", dataset: "sample", runs: ["syncTasks", "syncTasks"], expect: [{ type: "taskCount", list: "Team Actions", count: 6 }, { type: "log", equals: SYNC_AGAIN }], explain: "IDs remember." },
    { id: "t4", name: "A missing list stops the run", kind: "local", dataset: "invalid", run: "syncTasks", expect: [{ type: "throws", message: "Task list not found: Ops Board" }, { type: "tasksUnchanged" }], explain: "No silent new list." },
    { id: "t5", name: "The owner summary is right", kind: "local", dataset: "sample", runs: ["syncTasks", "summarizeTasks"], expect: [SUM_CHECK, { type: "log", equals: SUM_LOG }], explain: "Open, overdue, soon, completed." },
    { id: "t6", name: "Larger data: spaces, done typed in lower case, a hand-made task", kind: "local", dataset: "larger", run: "syncTasks", expect: [{ type: "task", title: "Print handouts", status: "completed", notesIncludes: "Owner: Dana Kim" }, { type: "task", title: "Added by hand in Google Tasks", status: "needsAction" }, S_CELL("H11", "Created")], explain: "Messy rows work; other tasks are left alone." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupTaskSheets", "setupTaskSheets", "onOpen"], expect: [{ type: "menu", name: "Tasks", items: MENU }, { type: "rowCount", sheet: "Task Sheet", rows: 3 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Google Tasks: a practice list", kind: "manual", manual: "Enable the Tasks service (Services → Google Tasks API), run setupTaskSheets and syncTasks. Open Google Tasks: a Practice Task Sheet list has two tasks. Complete one on your phone or in Gmail's side panel and sync again: Done becomes Yes. Delete the practice list yourself afterwards.", explain: "Checked with real Google Tasks." },
  ],
  extension: {
    title: "A weekly summary draft",
    brief: "Add draftWeeklySummary(): a Gmail draft to the team lead with the owner table and the overdue tasks' titles, prepared once per week.",
    requirements: ["Never send.", "One draft per ISO week, remembered in Script Properties.", "Use the same counts as summarizeTasks()."],
    acceptance: ["The draft lists Sam's overdue venue booking.", "A second run in the same week prepares nothing.", "All existing tests pass."],
    hints: ["Utilities.formatDate(new Date(), tz, \"YYYY-'W'ww\") gives the week.", "Reuse ownerSummary().", "GmailApp.createDraft() needs the Gmail scope."],
  },
  reflection: ["Where do your team's tasks live today?", "Which side should win when a title changes in both places?", "Should a task removed from the sheet be completed, kept or flagged?", "Who reads the owner summary?", "What would make you trust a sync?"],
  reliability: {
    runTwice: "Task IDs are stored in the rows and only changed fields are patched, so a second sync reports Unchanged and creates nothing.",
    missingData: "A missing list stops the run (unless creating it is allowed); rows without a title or owner, or with a due date typed as text, get an Error status; a stored ID whose task is gone is reported, not recreated.",
    serviceFails: "Each row is written right after its task call, so if the API fails part-way the rows done so far keep their IDs and the next sync continues.",
    permissions: "The current spreadsheet and Google Tasks (the tasks scope) through the Tasks advanced service.",
    resources: "Creates tasks and patches title, notes, due and completion in one list. Never deletes or reopens tasks; other lists are not touched.",
    recovery: "Fix a row and sync again; clear a Task ID to create the task again; reopen a task by hand in Google Tasks and untick Done.",
  },
  install: workInstall({
    tasks: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Enable the Tasks service in the editor (Services → Google Tasks API → Add). Run setupTaskSheets() once: it creates Task Settings and a Task Sheet with two practice rows; the list is created by the first sync because Create List If Missing is Yes.",
    run: "syncTasks, then summarizeTasks (or the Tasks menu after reloading).",
    verify: "Google Tasks has the practice list with two tasks; the Task Sheet shows their IDs; Task Summary counts them.",
    troubleshoot: [
      { problem: "ReferenceError: Tasks is not defined", fix: "The advanced service is not enabled: Services (+) → Google Tasks API → Add, identifier Tasks." },
      { problem: "Task list not found", fix: "Type the list's exact title in Task Settings, or set Create List If Missing to Yes." },
    ],
    reset: "Delete the practice list in Google Tasks and clear Task ID, Sync Status and Last Synced in the sheet.",
  }),
  recording: {
    hook: "In this lesson we'll keep Google Tasks and a team's task sheet in step with Apps Script and the Tasks advanced service: create, update, complete on both sides, and a summary per owner.",
    objectives: ["Enable the Tasks service", "Create and patch tasks", "Pull completions", "Summarise per owner"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Two places, one truth.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Google Tasks", show: "Tasks tab.", click: "Run tab → Tasks", type: "", highlight: "", explain: "Three tasks, one completed.", expected: "The simulated task lists.", action: { tab: "run", sheet: "@tasks" } },
      { title: "Rows to tasks", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Date-only due.", expected: "rowToTask highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Sync", show: "Run tab.", click: "Function menu → Sync with Google Tasks → Run", type: "", highlight: "h2", explain: "Created, updated, pulled.", expected: "Task Sheet.", action: { tab: "run", run: "syncTasks", sheet: "Task Sheet" } },
      { title: "Pull completions", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Never reopen.", expected: "The pull highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Every page", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "nextPageToken.", expected: "fetchTasks highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Summary", show: "Run tab.", click: "Function menu → Summarize by owner → Run", type: "", highlight: "h3", explain: "Who is overloaded.", expected: "Task Summary.", action: { tab: "run", run: "summarizeTasks", sheet: "Task Summary" } },
      { title: "Sam finishes", show: "Experiment 4.", click: "Experiments → Sam finishes on his phone", type: "", highlight: "h2", explain: "Both ways.", expected: "Done = Yes.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → An owner with no tasks", type: "", highlight: "h3", explain: "Only synced rows.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the task system", type: "", highlight: "", explain: "Weekly drafts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a task sync with Google Tasks. Next, we'll track training attendance and completion across sessions and assignments.",
    optional: "Show the larger dataset: a task created by hand in Google Tasks is left alone.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add the Google Tasks API under Services.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupTaskSheets and syncTasks.", "Complete a task in Google Tasks and sync again.", "Run summarizeTasks.", "Delete the practice list."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Sync a Sheet with Google Tasks",
    alt: "Create, Update and Summarise Google Tasks from a Sheet with Apps Script",
    thumbnail: "A sheet of team actions beside a phone showing Google Tasks with ticks, text \"Both sides in step\".",
    chapters: ["Two places for tasks", "The Tasks advanced service", "Rows to tasks", "Date-only due dates", "Patching changes", "Pulling completions", "Every page", "The owner summary", "Debug the extra owner", "Extend with AI"],
  },
  officialReferences: [
    { label: "Tasks service (advanced)", url: "https://developers.google.com/apps-script/advanced/tasks" },
    { label: "tasks.list", url: "https://developers.google.com/tasks/reference/rest/v1/tasks/list" },
    { label: "tasks.patch", url: "https://developers.google.com/tasks/reference/rest/v1/tasks/patch" },
    { label: "Task resource", url: "https://developers.google.com/tasks/reference/rest/v1/tasks" },
  ],
  glossary: [
    ["Advanced service", "A Google API exposed in Apps Script after you enable it under Services."],
    ["Task list", "A named list of tasks in Google Tasks."],
    ["Patch", "An update that sends only the fields that change."],
    ["nextPageToken", "The value to ask for the next page of a long result."],
    ["Date-only value", "A date without a time; the Tasks API stores due as midnight UTC."],
    ["Two-way sync", "Changes on either side are reflected on the other, by rules for each field."],
  ],
};
