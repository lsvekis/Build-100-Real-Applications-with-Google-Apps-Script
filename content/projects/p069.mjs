// Project 69 — Scheduled Data Synchronization Application. Authored lesson content.
// Source code lives in collections/07-external-apis/project-069-scheduled-data-synchronization/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { JP, TODOS } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-069-scheduled-data-synchronization/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s69.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { fetchWithRetry_: S.fetchWithRetry_, installHourlySync: S.installHourlySync });
const STAGE3 = stubFunctions(SRC, { installHourlySync: S.installHourlySync });

const TODOS_URL = JP + "/todos";
// Today's version of the list: todo 4 is now done, todo 7 is gone, todos 9 and 10 are new (sample values).
const CURRENT = TODOS.filter(t => t.id !== 7).map(t => (t.id === 4 ? Object.assign({}, t, { completed: true }) : t))
  .concat([{ userId: 5, id: 9, title: "Order new badges", completed: false }, { userId: 1, id: 10, title: "Renew the domain name", completed: false }]);
const HEAD = ["id", "userId", "title", "completed", "Status", "Last changed"];
const OLD = "'2026-03-15 09:00", NOW = "'2026-03-16 09:00";
const sheetRow = (t, status, when) => [t.id, t.userId, t.title, t.completed, status, when];
const EXISTING = [HEAD].concat(TODOS.map(t => sheetRow(t, "Active", OLD)));
const AFTER = [HEAD].concat(TODOS.map(t => (t.id === 4 ? sheetRow(Object.assign({}, t, { completed: true }), "Active", NOW) : t.id === 7 ? sheetRow(t, "Removed", NOW) : sheetRow(t, "Active", OLD))))
  .concat(CURRENT.slice(-2).map(t => sheetRow(t, "Active", NOW)));
const ok = (body) => ({ url: TODOS_URL, body, note: "JSONPlaceholder /todos (sample values: today's version)" });
const ds = (label, sheets, http) => ({ label, sheets, http });
const LOG1 = "Sync: 2 new, 1 updated, 6 unchanged, 1 removed (attempts: 1).";
const LOG2 = "Sync: 0 new, 0 updated, 9 unchanged, 0 removed (attempts: 1).";
const T_CHECK = { type: "sheetValues", sheet: "Todos", values: AFTER };
const T = (a1, value) => ({ type: "cell", sheet: "Todos", a1, value });
const setT = (a1, value) => ({ op: "setCell", sheet: "Todos", a1, value });
const seq = (list) => ({ op: "setFixture", url: TODOS_URL, set: { sequence: list } });
const E503 = { status: 503, body: "Service Unavailable", contentType: "text/plain" };
const MENU = ["Sync now→syncNow", "Install hourly sync→installHourlySync", "Remove hourly sync→removeSyncTriggers"];
const SUMMARY_FN = `/** Logs how many rows are Active and how many are Removed. */
function syncSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SYNC.sheet).getDataRange().getValues().slice(1);
  const active = rows.filter(r => r[SYNC.columns.length] === "Active").length;
  const text = "Active: " + active + ", Removed: " + (rows.length - active);
  console.log(text);
  return text;
}`;
const RESTORE_PATCH = [
  { file: "Code.gs", find: "  const counts = { added: 0, updated: 0, unchanged: 0, removed: 0 };", replace: "  const counts = { added: 0, updated: 0, unchanged: 0, removed: 0, restored: 0 };" },
  { file: "Code.gs", find: "    rows[byId[k]] = fresh.concat([\"Active\", now]);\n    counts.updated++;", replace: "    if (row[SYNC.columns.length] === \"Removed\") counts.restored++;\n    else counts.updated++;\n    rows[byId[k]] = fresh.concat([\"Active\", now]);" },
  { file: "Code.gs", find: "c.removed + \" removed (attempts: \"", replace: "c.removed + \" removed, \" + c.restored + \" restored (attempts: \"" },
];
const TRACE = JSON.stringify([
  ["LockService.getScriptLock().tryLock", "5000 ms", "acquired: no other sync is running"],
  ["fetchWithRetry_", "GET /todos", "200 on attempt 1 (503 or 429 would be retried)"],
  ["checkRecords", "9 records", "ids are numbers and unique"],
  ["planSync", "match by id", "2 new, 1 updated, 6 unchanged, 1 removed"],
  ["Todos", "one setValues for the whole table", "todo 7 marked Removed, never deleted"],
  ["Sync Log + Script Properties", "lastSync", "2026-03-16 09:00"],
]);

export default {
  number: 69,
  difficulty: "Advanced",
  learningMinutes: 65,
  quickVideoMinutes: 10,
  completeVideoMinutes: 26,
  description: "A synchronization that is safe to run every hour from a trigger. It fetches a list from an API and brings the Todos sheet up to date by id: new records are added, changed records are updated in place, and records that disappeared are marked Removed instead of being deleted. A script lock prevents overlapping runs, 429 and 5xx answers are retried with growing pauses (or the server's Retry-After), and every run is recorded in a Sync Log. One menu item installs exactly one hourly trigger.",
  problem: "A team pastes an export from an online tool into a sheet every morning. Old rows are duplicated or lost, nobody knows what changed, and a failed export leaves a half-empty sheet.",
  audience: "Developers who keep a sheet in step with a system of record on a schedule.",
  value: "The sheet always reflects the source, changes are visible, history is kept, and a failing source never damages the data.",
  preview: "With the sample data the sheet holds yesterday's eight todos. Sync now finds two new todos, one that is now done and one that disappeared: it adds two rows, updates one, marks one Removed and leaves six alone. Running it again changes nothing. When the API first answers 503 and then 200, the log says attempts: 2.",
  prerequisites: ["Projects 61 and 64 (UrlFetchApp, duplicate keys, triggers).", "Project 67 (validating responses), helpful."],
  services: ["UrlFetchApp", "ScriptApp (triggers)", "LockService", "PropertiesService", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Synchronize by a stable id: insert, update, mark removed, leave unchanged.",
    "Make a scheduled job idempotent so repeated runs change nothing.",
    "Retry only temporary failures (429, 5xx) with exponential backoff and Retry-After.",
    "Prevent overlapping runs with LockService.",
    "Validate the whole response before changing anything.",
    "Install exactly one time-based trigger and record each run.",
  ],
  concepts: {
    js: [
      { name: "Index by id", text: "byId[String(id)] = row index makes matching fast and exact." },
      { name: "Plan, then apply", text: "planSync() builds the whole new table in memory; one setValues() writes it." },
      { name: "for loop with early return", text: "Retries stop on success or on a code that will not improve." },
      { name: "Math.pow(2, n)", text: "Exponential backoff: 1 s, 2 s, 4 s." },
      { name: "try … finally", text: "The lock is released even when the sync fails." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "tryLock(5000) waits up to 5 s; if another run holds the lock, this one skips." },
      { name: "ScriptApp.newTrigger().timeBased().everyHours(1)", text: "Runs syncNow every hour." },
      { name: "PropertiesService.getScriptProperties()", text: "Remembers lastSync." },
      { name: "Utilities.sleep(ms)", text: "Pauses between retries." },
    ],
    classes: [
      { name: "Sync row", text: "id | userId | title | completed | Status | Last changed." },
      { name: "Counts", text: "{ added, updated, unchanged, removed }." },
    ],
    methods: [
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "A lock shared by all runs of the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Lock.tryLock(timeoutInMillis)", returns: "Boolean", params: "Integer", text: "true when the lock was acquired.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock#tryLock(Integer)" },
      { name: "ClockTriggerBuilder.everyHours(n)", returns: "ClockTriggerBuilder", params: "Integer", text: "n must be 1, 2, 4, 6, 8 or 12.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyHours(Integer)" },
      { name: "Utilities.sleep(milliseconds)", returns: "void", params: "Integer", text: "Pauses before a retry.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer)" },
      { name: "HTTPResponse.getHeaders()", returns: "Object", params: "", text: "Retry-After, when the server sends it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getHeaders()" },
    ],
    mistakes: [
      "Clearing the sheet and pasting the new list, which loses history and breaks on failures.",
      "Appending every record every run (duplicates).",
      "Deleting rows that disappeared from the source instead of marking them.",
      "Retrying 404 or 400 answers, which can never succeed.",
      "Installing a new trigger every time someone clicks the menu.",
    ],
    limitations: [
      "Fetches the whole list each run; very large sources need paging or a modified-since filter.",
      "Edits people make in synced columns are overwritten by the source (the source is the system of record).",
      "Apps Script runs are limited in time; long retries count against it.",
      "The simulator records triggers but never runs them, and its lock is always free.",
      "In the lesson the API answers from prepared responses; JSONPlaceholder's real list has 200 todos.",
    ],
  },
  requirements: [
    "syncNow(): lock, fetch with retries, validate, plan by id, write the whole table once, log, remember lastSync, release the lock.",
    "New → Active row; changed → updated in place; missing → Status Removed (once); unchanged rows keep their Last changed.",
    "Retry 429 and 5xx up to 3 attempts (1 s, 2 s, 4 s, or Retry-After, at most 30 s); never retry other codes.",
    "Refuse a response that is not a list, has a record without a numeric id, or repeats an id: nothing is changed.",
    "installHourlySync() creates one hourly trigger; removeSyncTriggers() removes it.",
  ],
  entry: "syncNow",
  functions: [
    { name: "syncNow", label: "Sync now", file: "Code.gs" },
    { name: "installHourlySync", label: "Install hourly sync", file: "Code.gs" },
    { name: "removeSyncTriggers", label: "Remove hourly sync", file: "Code.gs" },
    { name: "onOpen", label: "Add the Sync menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSync", label: "Explain the first steps", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Lock, retries, validation, plan by id, log and trigger" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: explains the first run" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (including triggers) and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Todos",
  outputSheet: "Todos",
  datasets: {
    sample: ds("Sample (yesterday's 8 todos; today 2 new, 1 changed, 1 gone)", { Todos: EXISTING }, [ok(CURRENT)]),
    larger: ds("Larger (first sync into an empty spreadsheet; the API answers 503 once, then 200)", { Sheet1: [] }, [{ url: TODOS_URL, sequence: [Object.assign({ headers: { "Retry-After": "2" } }, E503), { body: CURRENT }], note: "JSONPlaceholder /todos: busy once, then OK (sample)" }]),
    invalid: ds("Invalid (the API sends todo 3 twice)", { Todos: EXISTING }, [ok(CURRENT.concat([{ userId: 2, id: 3, title: "Send the March invoice (copy)", completed: false }]))]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Todos after syncNow", dataset: "sample", run: "syncNow", table: AFTER, expect: [T_CHECK] },
    { label: "Execution log of syncNow", dataset: "sample", run: "syncNow", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Todos (id | userId | title | completed | Status | Last changed)", "Sync Log (one row per sync)"],
    values: [{ key: "maxAttempts", value: "3", note: "SYNC: tries per run" }, { key: "baseDelayMs", value: "1000", note: "SYNC: first pause; doubles each retry" }, { key: "maxDelayMs", value: "30000", note: "SYNC: longest pause" }, { key: "triggerHours", value: "1", note: "SYNC: 1, 2, 4, 6, 8 or 12" }],
    scriptProperties: [{ key: "lastSync", value: "set by the script", note: "Written by every successful sync (not secret)" }],
    folderIds: [],
    api: "JSONPlaceholder /todos (https://jsonplaceholder.typicode.com/guide): free practice API, no key, fictional data.",
  },
  architecture: {
    stages: [
      { id: "lock", label: "Lock and fetch", kind: "data", highlight: "h4", input: "Trigger or menu", output: "Response", methods: ["LockService.getScriptLock()", "UrlFetchApp.fetch()"], text: "One run at a time; retries for temporary failures.", errors: "The source answered 404 after 1 attempt(s)" },
      { id: "check", label: "Validate the list", kind: "process", highlight: "h1", input: "Records", output: "Checked records", methods: ["JSON.parse()"], text: "Ids are numbers and unique.", errors: "The source sent id 3 twice" },
      { id: "plan", label: "Plan by id", kind: "process", highlight: "h2", input: "Sheet + records", output: "New table, counts", methods: ["Range.getValues()"], text: "Insert, update, mark removed.", errors: "" },
      { id: "apply", label: "Apply, log, schedule", kind: "output", highlight: "h5", input: "Plan", output: "Todos, Sync Log, trigger", methods: ["Range.setValues()", "ScriptApp.newTrigger()"], text: "One write; one trigger.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Validate everything first", file: "Code.gs", start: "function checkRecords(data) {", end: "    seen[rec.id] = true;",
      explain: "The response must be a list, every record must have a numeric id, and no id may appear twice. Any problem stops the sync before the sheet is touched.",
      why: "A sync matches by id. A missing or repeated id would make it update the wrong row or add duplicates.",
      input: "Todo 3 twice", output: "The source sent id 3 twice. Nothing was changed.",
      methods: ["Array.prototype.forEach()"], concepts: ["preconditions"],
      risks: "Silently skipping bad records hides a problem at the source.",
      modify: "Report bad records in the Sync Log instead of stopping." },
    { id: "h2", title: "Plan by id", file: "Code.gs", start: "function planSync(values, records, now) {", end: "  return { table: [header].concat(rows), counts };",
      explain: "Existing rows are indexed by id. Each record is new (append), unchanged (leave alone, keep Last changed) or changed (replace the row, set Last changed). Rows whose id is no longer in the source are marked Removed once. The whole new table and the counts are returned without writing anything.",
      why: "Planning in memory and writing once is fast, easy to test and leaves no half-written sheet.",
      input: "8 rows, 9 records", output: "2 new, 1 updated, 6 unchanged, 1 removed",
      methods: ["Array.prototype.map()", "Array.prototype.forEach()"], concepts: ["upsert", "soft delete", "idempotency"],
      risks: "Updating Last changed for unchanged rows would hide when things really changed (Investigation 3).",
      modify: "Restore Removed rows that come back (Exercise 5)." },
    { id: "h3", title: "Retry only what can succeed", file: "Code.gs", start: "function fetchWithRetry_(url) {", end: "    Utilities.sleep(retryDelay(attempt, retryAfterSeconds(res)));",
      explain: "Each attempt checks the code. 200 returns the data and the attempt number. 429 (too many requests) and 5xx (server problems) are retried after a pause: the server's Retry-After seconds when given, otherwise 1 s, 2 s, 4 s, never more than 30 s. Any other code, or the last attempt, stops the sync with a clear message.",
      why: "Temporary failures are normal for scheduled jobs; retrying them politely turns most failures into successes.",
      input: "503, then 200", output: "data, attempts: 2",
      methods: ["UrlFetchApp.fetch()", "Utilities.sleep()", "HTTPResponse.getHeaders()"], concepts: ["retry", "exponential backoff"],
      risks: "Retrying a 404 wastes time and requests (Investigation 2).",
      modify: "Add a little random jitter to the pause." },
    { id: "h4", title: "One sync at a time", file: "Code.gs", start: "function syncNow() {", end: "    const fetched = fetchWithRetry_(SYNC.sourceUrl);",
      explain: "getScriptLock() is shared by every run of the script. tryLock(5000) waits up to five seconds; if a menu run and a trigger run overlap, the second one skips instead of writing at the same time. finally releases the lock even when the sync fails.",
      why: "Two overlapping syncs could both add the same new record.",
      input: "A trigger run while a menu run is still writing", output: "Another sync is running; this one was skipped.",
      methods: ["LockService.getScriptLock()", "Lock.tryLock()", "Lock.releaseLock()"], concepts: ["concurrency"],
      risks: "Forgetting releaseLock() keeps others waiting until the run ends.",
      modify: "Log skipped runs in the Sync Log." },
    { id: "h5", title: "Write once, log, remember", file: "Code.gs", start: "    const plan = planSync(sh.getDataRange().getValues(), records, now);", end: "    PropertiesService.getScriptProperties().setProperty(\"lastSync\", now);",
      explain: "The table from planSync() is written with one setValues(). The Sync Log gets the counts and the attempts, and Script Properties remember when the last successful sync happened.",
      why: "The log shows the history of a job that nobody watches; lastSync lets other scripts check freshness.",
      input: "counts", output: "Sync Log row and lastSync",
      methods: ["Range.setValues()", "Sheet.appendRow()", "PropertiesService.getScriptProperties()"], concepts: ["observability"],
      risks: "Writing row by row is slow and leaves a partial sheet if the run is stopped.",
      modify: "Add a Sync Summary function (Exercise 3)." },
  ],
  buildSteps: [
    { title: "Look at yesterday's sheet", action: "Open Todos and the Requests tab.", control: "Data tab", data: "Eight todos from yesterday; today's prepared list.", expected: "Which todo is gone from today's list?", explain: "Todo 7 (Plan the team lunch)", checkpoint: { label: "Todos are loaded", noCode: true, expect: [T("C8", "Plan the team lunch")] } },
    { title: "Plan by id", action: "Write planSync(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "2 new, 1 updated, 6 unchanged, 1 removed.", explain: "Upsert and soft delete.", checkpoint: { label: "The sheet is in step", cases: [{ dataset: "sample", run: "syncNow", expect: [T_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Retry politely", action: "Finish fetchWithRetry_(). Click Check Step: the API answers 503 once.", control: "Check Step", code: STAGE3, expected: "attempts: 2, after a 2-second pause.", explain: "Retry-After and backoff.", checkpoint: { label: "Temporary failures are retried", cases: [{ dataset: "larger", run: "syncNow", expect: [{ type: "log", equals: "Sync: 9 new, 0 updated, 0 unchanged, 0 removed (attempts: 2)." }, { type: "traceIncludes", text: "2000 ms" }] }] } },
    { title: "One hourly trigger", action: "Write installHourlySync(). Click Check Step: it installs twice.", control: "Check Step", code: "@solution", expected: "One trigger every hour.", explain: "Check before creating.", checkpoint: { label: "Exactly one trigger", cases: [{ dataset: "sample", runs: ["installHourlySync", "installHourlySync"], expect: [{ type: "triggerCount", count: 1, fn: "syncNow" }, { type: "trigger", fn: "syncNow", everyIncludes: "every 1 hour" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A busy server", start: "sample", predict: { question: "The API answers 503 once, then 200. What does the log say?", choices: ["… (attempts: 2).", "Error: 503", "… (attempts: 1)."], answer: "… (attempts: 2)." }, change: "Make the prepared response answer 503 the first time.", ops: [seq([E503, { body: CURRENT }])], run: "syncNow", expected: "Sync: 2 new, 1 updated, 6 unchanged, 1 removed (attempts: 2).", expect: [{ type: "log", includes: "(attempts: 2)" }, T_CHECK], explain: "Same result, one retry." },
    { id: "e2", title: "Still down", start: "sample", predict: { question: "The API answers 503 three times. What happens to Todos?", choices: ["Nothing changes", "It is cleared", "Half is updated"], answer: "Nothing changes" }, change: "Make the prepared response answer 503 every time.", ops: [seq([E503])], run: "syncNow", expected: "Error: The source answered 503 after 3 attempt(s). Nothing was changed.", expect: [{ type: "throws", message: "after 3 attempt(s)" }, { type: "sheetValues", sheet: "Todos", values: EXISTING }, { type: "requestCount", count: 3 }], explain: "Give up cleanly and try again next hour." },
    { id: "e3", title: "The server says wait", start: "sample", predict: { question: "The API answers 429 with Retry-After: 5. How long does the script pause?", choices: ["5000 ms", "1000 ms", "No pause"], answer: "5000 ms" }, change: "Make the first answer 429 with a Retry-After header of 5 seconds.", ops: [seq([{ status: 429, body: "Too Many Requests", contentType: "text/plain", headers: { "Retry-After": "5" } }, { body: CURRENT }])], run: "syncNow", expected: "Utilities.sleep 5000 ms, then success.", expect: [{ type: "traceIncludes", text: "5000 ms" }, { type: "log", includes: "(attempts: 2)" }], explain: "Do what the server asks." },
    { id: "e4", title: "Every six hours", start: "sample", predict: { question: "triggerHours becomes 6. What does the trigger say?", choices: ["every 6 hours", "at 6:00", "every 6 minutes"], answer: "every 6 hours" }, change: "Change SYNC.triggerHours to 6 and install the trigger.", patches: [{ file: "Code.gs", find: "  triggerHours: 1,", replace: "  triggerHours: 6," }], run: "installHourlySync", expected: "A trigger every 6 hours.", expect: [{ type: "trigger", fn: "syncNow", everyIncludes: "every 6 hours" }], explain: "everyHours accepts 1, 2, 4, 6, 8 or 12." },
    { id: "e5", title: "Someone edited a title", start: "sample", predict: { question: "Someone typed over todo 1's title in the sheet. What does the sync do?", choices: ["Puts the source's title back and counts it as updated", "Keeps the edit", "Adds a second todo 1"], answer: "Puts the source's title back and counts it as updated" }, change: "Change Todos!C2 to Order paper (edited).", ops: [setT("C2", "Order paper (edited)")], run: "syncNow", expected: "C2 is Order printer paper again; 2 updated.", expect: [T("C2", "Order printer paper"), { type: "log", includes: "2 updated" }], explain: "The API is the system of record; edit it there, or add your own columns after the synced ones." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the sync", objective: "Explain what changed and how it is protected.", instructions: "Run Sync now, look at Todos, the Sync Log, the Requests tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the log line.", "Which service stops two syncs at once?", "Where is lastSync kept?"], verify: { answers: [{ q: "How many rows were updated?", accept: ["1", "one"] }, { q: "Which service prevents two syncs from running at the same time?", accept: ["LockService", "lock service", "the script lock"] }, { q: "Where is the time of the last sync stored?", accept: ["Script Properties", "script properties", "PropertiesService"] }] }, solution: { text: "1; LockService; Script Properties." }, explanation: "Changes, locks and memory." },
    { id: "x2", kind: "modify", title: "Slower backoff", objective: "Change retry timing.", instructions: "Make the first pause two seconds.", starter: { dataset: "sample", code: "solution" }, expected: "Utilities.sleep 2000 ms after one 503.", hints: ["SYNC.baseDelayMs.", "Milliseconds.", "2000."], verify: { cases: [{ dataset: "sample", ops: [seq([E503, { body: CURRENT }])], run: "syncNow", expect: [{ type: "traceIncludes", text: "2000 ms" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  baseDelayMs: 1000,", replace: "  baseDelayMs: 2000," }] }, explanation: "Gentler on a struggling server." },
    { id: "x3", kind: "build", title: "A sync summary", objective: "Read the synced sheet.", instructions: "Add syncSummary(): it logs Active: 9, Removed: 1 after the sample sync.", starter: { dataset: "sample", code: "solution" }, expected: "Active: 9, Removed: 1", hints: ["Status is column E (index 4).", "filter() for Active.", "The rest are Removed."], verify: { cases: [{ dataset: "sample", runs: ["syncNow", "syncSummary"], expect: [{ type: "log", equals: "Active: 9, Removed: 1" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function syncSheet_(ss) {", replace: SUMMARY_FN + "\n\nfunction syncSheet_(ss) {" }] }, explanation: "Soft-deleted rows are still data." },
    { id: "x4", kind: "test", title: "Test 'unchanged'", objective: "Protect the comparison.", instructions: "Add a test: syncing the same record twice gives unchanged: 1 the second time. Verify runs your tests on the real code and on a version where sameRow() always says different.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use planSync() twice: feed the first table into the second.", "Check counts.unchanged.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return a.length === b.length && a.every((v, i) => String(v).toLowerCase() === String(b[i]).toLowerCase());", replace: "  return false;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a sync that never sees 'unchanged'" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"duplicate ids are refused\"", replace: "    test_(\"a second identical sync changes nothing\", () => {\n      const rec = [{ id: 1, userId: 1, title: \"A\", completed: false }];\n      const first = planSync([header], rec, now);\n      assertEqual_(planSync(first.table, rec, \"later\").counts.unchanged, 1);\n    }),\n    test_(\"duplicate ids are refused\"" }] }, explanation: "Idempotency is the property a scheduled job needs most." },
    { id: "x5", kind: "extend", title: "Restore what comes back", objective: "Handle a record that returns.", instructions: "When a Removed row's id is back in the source, mark it Active again and count it as restored (not updated). Add \", N restored\" after removed in the log.", starter: { dataset: "sample", code: "solution" }, expected: "With todo 1 marked Removed: E2 is Active and the log says 1 restored.", hints: ["Add restored to counts.", "Check the old Status before replacing the row.", "Change the message."], verify: { cases: [{ dataset: "sample", ops: [setT("E2", "Removed")], run: "syncNow", expect: [T("E2", "Active"), { type: "log", includes: "1 removed, 1 restored" }] }, { dataset: "sample", run: "syncNow", expect: [T_CHECK] }] }, solution: { patches: RESTORE_PATCH }, explanation: "Soft deletes make restores possible." },
  ],
  investigations: [
    { id: "d1", title: "Todo 3 twice", scenario: "This morning the sync stopped with an error, and the sheet still shows yesterday's data.", start: "invalid", expected: "Sync: 2 new, 1 updated, 6 unchanged, 1 removed", actual: "Error: The source sent id 3 twice. Nothing was changed.", symptoms: ["The Requests tab shows a 200", "Todos still has yesterday's values", "The message names id 3"], objective: "Decide whether the script or the source is wrong.", hints: ["Look at the response in the Requests tab.", "Count the records with id 3.", "What would an upsert do with two id 3s?"], cause: { question: "What is the cause?", options: ["The source sent a duplicate record; refusing it protects the sheet until the source is fixed", "planSync() has a bug", "The lock failed", "The trigger ran twice"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: TODOS_URL, set: { body: CURRENT } }] }, verify: { cases: [{ useCurrentState: true, run: "syncNow", expect: [{ type: "log", equals: LOG1 }] }] }, explanation: "A sync that stops on bad input is working as designed; report the problem to the source's owner.", prevention: "Alert someone when the sync fails (Project 70)." },
    { id: "d2", title: "A typo takes three tries", scenario: "Someone mistyped the source address. Every hourly run now takes several seconds and sends three requests before failing.", start: "sample", ops: [{ op: "setFixture", url: TODOS_URL, set: { status: 404, body: {} } }], patches: [{ file: "Code.gs", find: "  return code === 429 || code >= 500;", replace: "  return code >= 400;" }], expected: "One request, then: The source answered 404 after 1 attempt(s).", actual: "Error: The source answered 404 after 3 attempt(s). Nothing was changed.", symptoms: ["Three requests in the Requests tab", "Pauses of 1 s and 2 s", "The code never changes"], objective: "Find why a 404 is retried.", hints: ["Which codes can succeed later?", "Look at isRetryable().", "4xx means the request is wrong."], cause: { question: "What is the cause?", options: ["isRetryable() now retries every 4xx, including 404, which will never succeed", "The server is slow", "maxAttempts is too high", "The lock is held"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [{ op: "setFixture", url: TODOS_URL, set: { status: 404, body: {} } }], run: "syncNow", expect: [{ type: "throws", message: "after 1 attempt(s)" }, { type: "requestCount", count: 1 }] }] }, explanation: "Retry only failures that are temporary.", prevention: "Keep the isRetryable test." },
    { id: "d3", title: "Everything changed at 09:00", scenario: "After a refactor, every row's Last changed is today's time, although only four rows really changed.", start: "sample", patches: [{ file: "Code.gs", find: "    if (sameRow(row.slice(0, SYNC.columns.length), fresh) && row[SYNC.columns.length] === \"Active\") {\n      counts.unchanged++;\n      return;\n    }", replace: "    if (sameRow(row.slice(0, SYNC.columns.length), fresh) && row[SYNC.columns.length] === \"Active\") {\n      counts.unchanged++;\n      rows[byId[k]] = fresh.concat([\"Active\", now]);\n      return;\n    }" }], expected: "F2 keeps 2026-03-15 09:00", actual: "F2 is 2026-03-16 09:00", symptoms: ["The counts are right", "Last changed is the same for all rows", "Nobody can tell what really changed"], objective: "Find why unchanged rows get a new time.", hints: ["Compare Last changed for unchanged rows.", "Look at the unchanged branch of planSync().", "Should that branch write anything?"], cause: { question: "What is the cause?", options: ["The unchanged branch rewrites the row with the new time", "The source changed every todo", "The clock is wrong", "sameRow() is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "syncNow", expect: [T("F2", OLD)] }] }, explanation: "Only real changes should touch a row; otherwise history is lost.", prevention: "Keep the full-table check of the sample sync." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are disappeared records marked Removed instead of deleted?", options: ["History is kept and a mistaken removal at the source can be undone", "Deleting is slower", "Sheets cannot delete rows", "Triggers cannot delete"], answer: 0, explain: "Soft delete.", misconception: "Deleting loses information you may need.", codeRef: "h2", concept: "Soft delete" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the sync retry 503 but not 404?", options: ["503 is usually temporary; 404 means the request itself is wrong", "404 is faster", "503 is rarer", "UrlFetchApp requires it"], answer: 0, explain: "Retry what can succeed.", misconception: "More retries are not always better.", codeRef: "h3", concept: "Retry" },
    { id: "q3", category: "method", type: "mc", q: "Which call stops two runs of the script from syncing at the same time?", options: ["LockService.getScriptLock().tryLock(5000)", "ScriptApp.lock()", "CacheService.lock()", "PropertiesService.lock()"], answer: 0, explain: "A script lock.", misconception: "Caches and properties do not lock.", codeRef: "h4", concept: "Concurrency" },
    { id: "q4", category: "method", type: "mc", q: "Which values does everyHours() accept?", options: ["1, 2, 4, 6, 8 or 12", "Any number", "1 to 24", "Only 1"], answer: 0, explain: "Documented values.", misconception: "everyHours(3) is invalid.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "retryDelay(3, 0) returns what?", answer: "4000", accept: ["4000", "4000 ms"], explain: "1000 × 2².", misconception: "Not 3000.", codeRef: "h3", concept: "Backoff" },
    { id: "q6", category: "prediction", type: "predict", q: "The sample sync runs twice. How many rows does the second run update?", answer: "0", accept: ["0", "none"], explain: "Idempotent.", misconception: "A trigger does not change data by itself.", codeRef: "h2", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "Duplicate rows appear after a sync. What do you check first?", options: ["How rows are matched (the id and how it is compared)", "The trigger time", "The Sync Log", "Retry-After"], answer: 0, explain: "Matching is the heart of a sync.", misconception: "Duplicates come from matching, not from the API alone.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why plan the whole table in memory before writing?", options: ["One write is fast and a failure leaves the sheet untouched", "Memory is cheaper", "Sheets requires it", "Locks need it"], answer: 0, explain: "Plan, then apply.", misconception: "Row-by-row writes leave partial results.", codeRef: "h2", concept: "Atomic-ish writes" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the retry check: return code === ____ || code >= 500;", answer: "429", accept: ["429"], explain: "Too Many Requests.", misconception: "Not 404.", codeRef: "h3", concept: "Retry" },
    { id: "q10", category: "transfer", type: "short", q: "Which list would you keep in step with a sheet, what is its id, and how often should it run?", answer: "For example tickets (ticket id, hourly), products (SKU, daily), course enrolments (student id, every 6 hours).", rubric: ["Names a source", "Names a stable id", "Chooses and justifies a schedule"], explain: "Same pattern.", misconception: "Names are not stable ids.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "scheduled data sync", focus: "how records are matched by id, how retries work and how overlapping runs are prevented",
    planVars: { API: "a documented JSON API with stable ids" },
    planTask: "I want a Google Apps Script that keeps a sheet in step with {{API}} every hour: match by id, add new, update changed, mark removed, retry temporary failures and never run twice at once.",
    modifyVars: { FEATURES: "Restoring removed rows; a sync summary; an email draft when the sync fails twice in a row" },
    modifyTask: "Add these features: {{FEATURES}}. Keep validation before writing, one write per run, the lock, the retry rules and one trigger.",
    modifyTitle: "Grow the sync", modifyWhen: "When the sync runs unattended for weeks.",
    symptom: "Duplicate rows appear after the hourly sync",
    constraints: "Match by id; soft delete; validate before writing; LockService; retry only 429 and 5xx with backoff and Retry-After; one hourly trigger; no keys in code; urlFetchWhitelist",
  }),
  tests: [
    { id: "t1", name: "The sample sync is right", kind: "local", dataset: "sample", run: "syncNow", expect: [T_CHECK, { type: "log", equals: LOG1 }], explain: "Insert, update, remove, leave alone." },
    { id: "t2", name: "A second sync changes nothing", kind: "local", dataset: "sample", runs: ["syncNow", "syncNow"], expect: [T_CHECK, { type: "log", equals: LOG2 }], explain: "Idempotent." },
    { id: "t3", name: "The run is logged and remembered", kind: "local", dataset: "sample", run: "syncNow", expect: [{ type: "sheetValues", sheet: "Sync Log", range: "B1:F2", values: [["New", "Updated", "Unchanged", "Removed", "Attempts"], [2, 1, 6, 1, 1]] }, { type: "prop", key: "lastSync", value: "2026-03-16 09:00" }], explain: "Observability." },
    { id: "t4", name: "Duplicate ids change nothing", kind: "local", dataset: "invalid", run: "syncNow", expect: [{ type: "throws", message: "sent id 3 twice" }, { type: "sheetValues", sheet: "Todos", values: EXISTING }], explain: "Validate first." },
    { id: "t5", name: "Larger: first sync after one 503", kind: "local", dataset: "larger", run: "syncNow", expect: [{ type: "rowCount", sheet: "Todos", rows: 10 }, { type: "requestCount", count: 2 }, { type: "log", includes: "(attempts: 2)" }], explain: "Retry-After respected." },
    { id: "t6", name: "One trigger, removed again", kind: "local", dataset: "sample", runs: ["installHourlySync", "installHourlySync", "removeSyncTriggers"], expect: [{ type: "triggerCount", count: 0 }, { type: "log", equals: "Removed 1 trigger(s)." }], explain: "Install once, remove cleanly." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupSync", "onOpen"], expect: [{ type: "menu", name: "Sync", items: MENU }, { type: "sheetExists", sheet: "Todos", not: true }], explain: "Setup changes nothing." },
    { id: "t9", name: "Real API and a real trigger", kind: "manual", manual: "In a test spreadsheet run syncNow twice and allow access: Todos has 200 rows and the second run says 0 new. Run installHourlySync, check Triggers (the clock icon) shows one hourly trigger and, after an hour, a second Sync Log row. Remove the trigger when you are done.", explain: "Checked with the real API and trigger." },
  ],
  extension: {
    title: "Only what changed since",
    brief: "Many APIs accept a 'modified since' parameter. Use lastSync to ask only for records changed since the last successful sync (with a fictional or your own API that documents such a parameter), and merge them with the same planSync().",
    requirements: ["Read lastSync from Script Properties.", "Fall back to a full sync once a day.", "Removed records can only be detected by the full sync; say so in the log."],
    acceptance: ["A run with no changes sends one small request.", "The daily full sync still marks removed rows.", "All existing tests pass."],
    hints: ["Keep the full and partial paths in separate functions.", "planSync() needs a flag to skip removals for partial lists.", "Check the API documentation for the parameter's name and format."],
  },
  reflection: ["Which list do you copy by hand today?", "What is its stable id?", "What should happen to rows that disappear?", "How fresh must the sheet be?", "Who should know when the sync fails?"],
  reliability: {
    runTwice: "Records are matched by id: a second run with the same source changes nothing and logs 0 new, 0 updated, 0 removed; installHourlySync never adds a second trigger.",
    missingData: "A response that is not a list, a record without a numeric id or a repeated id stops the sync before any change.",
    serviceFails: "429 and 5xx are retried up to three times; after that, or on any other code, the sync stops and the sheet keeps its last good state.",
    permissions: "The current spreadsheet, external requests (limited to https://jsonplaceholder.typicode.com/) and managing this script's triggers.",
    resources: "Rewrites Todos (same rows, updated values), appends to Sync Log, sets the lastSync Script Property, and creates at most one trigger. Sends only GET requests.",
    recovery: "Fix the source or the address and run Sync now; remove the trigger with Remove hourly sync.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "None: the first syncNow() creates Todos.",
    run: "syncNow twice (or Sync → Sync now after reloading). Run installHourlySync only if you want it every hour.",
    verify: "Todos has 200 rows; the second run says 0 new, 0 updated.",
    troubleshoot: [{ problem: "Another sync is running; this one was skipped.", fix: "Wait for the other run (a trigger or another person) to finish, then try again." }],
    reset: "Run removeSyncTriggers, delete the Todos and Sync Log sheets, and delete lastSync in Project Settings → Script Properties.",
    apis: [{ name: "JSONPlaceholder", docs: "https://jsonplaceholder.typicode.com/guide", endpoint: TODOS_URL, terms: "A free fake REST API for testing and learning; data is fictional and never changes, so real runs show 0 changes after the first." }],
    triggers: true,
    scriptProperties: "lastSync is written by the script (the time of the last successful sync; not secret).",
  }),
  recording: {
    hook: "In this lesson we'll keep a Google Sheet in step with an API every hour, without duplicates, without losing history, and without breaking when the API has a bad moment.",
    objectives: ["Match by id", "Retries and backoff", "Locks", "One trigger"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Daily copy and paste.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Yesterday", show: "Todos.", click: "Run tab → Todos", type: "", highlight: "", explain: "Eight rows.", expected: "The sheet.", action: { tab: "run", sheet: "Todos" } },
      { title: "Sync", show: "Run tab.", click: "Function menu → Sync now → Run", type: "", highlight: "h2", explain: "2 new, 1 updated, 1 removed.", expected: "Todos.", action: { tab: "run", run: "syncNow", sheet: "Todos" } },
      { title: "Plan by id", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Upsert and soft delete.", expected: "planSync highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Again", show: "Run tab.", click: "Run again", type: "", highlight: "h2", explain: "Nothing changes.", expected: "0 new.", action: { tab: "run", run: "syncNow", sheet: "Sync Log" } },
      { title: "Retries", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "429 and 5xx only.", expected: "fetchWithRetry_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "A busy server", show: "Experiment 1.", click: "Experiments → A busy server", type: "", highlight: "h3", explain: "attempts: 2.", expected: "Same result.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Everything changed at 09:00", type: "", highlight: "h2", explain: "History lost.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the sync", type: "", highlight: "", explain: "Restores and alerts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our sync runs safely on a schedule. Next, we'll bring everything together into one integration platform.",
    optional: "Show the larger dataset: a first sync after a 503 with Retry-After.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Tests.gs.", "Paste the manifest.", "Run syncNow twice and allow access.", "Install the hourly trigger, check the Triggers page, then remove it."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Scheduled API Sync to Google Sheets (No Duplicates, Retries, Locks)",
    alt: "Keep a Sheet in Sync with an API Every Hour: Upsert by ID, Backoff and LockService",
    thumbnail: "A sheet with new, updated and removed rows highlighted, a clock icon, text \"Hourly sync\".",
    chapters: ["Copy and paste every day", "Match by id", "New, changed, removed", "Plan then write", "Retry what can succeed", "Retry-After", "One run at a time", "One trigger", "Debug lost history", "Extend with AI"],
  },
  officialReferences: [
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "ClockTriggerBuilder", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "JSONPlaceholder guide", url: "https://jsonplaceholder.typicode.com/guide" },
  ],
  glossary: [
    ["Synchronization", "Keeping a copy of data in step with its source."],
    ["Upsert", "Insert a record if it is new, update it if it exists."],
    ["Soft delete", "Marking a record as removed instead of deleting it."],
    ["Exponential backoff", "Waiting longer after each failed attempt: 1 s, 2 s, 4 s."],
    ["Retry-After", "A response header that says how long to wait before trying again."],
    ["Lock", "A way to make sure only one run does something at a time."],
  ],
};
