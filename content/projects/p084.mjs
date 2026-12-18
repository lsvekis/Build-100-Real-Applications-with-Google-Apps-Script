// Project 84 — Customer Relationship Management System. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-084-customer-relationship-management/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-084-customer-relationship-management/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s84.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { followUp_: S.followUp_, pipelineSummary: S.pipelineSummary });
const STAGE3 = stubFunctions(SRC, { pipelineSummary: S.pipelineSummary });

const D = (iso) => ({ __date: iso });
const NOON = (md) => D("2026-" + md + "T16:00:00.000Z");
const C_HEAD = ["ID", "Name", "Company", "Email", "Stage", "Owner", "Last Contact", "Next Follow-up", "Task ID", "Follow-up Status"];
const CON = {
  c1: ["C-101", "Ana Silva", "Birch Ltd", "ana.silva@example.com", "Proposal", "Maya Chen", NOON("03-02"), NOON("03-16"), "", ""],
  c2: ["C-102", "Ben Okafor", "Lakeside Studio", "ben@lakeside.example", "Qualified", "Maya Chen", NOON("03-09"), "", "", ""],
  c3: ["C-103", "Keiko Sato", "Sato Design", "keiko@sato.example", "Lead", "Omar Haddad", "", NOON("03-30"), "", ""],
  c4: ["C-104", "Luis Ortega", "Ortega Build", "luis@ortega.example", "Won", "Omar Haddad", NOON("02-20"), "", "", ""],
  c5: ["C-105", "Farah Haddad", "Cedar Co", "farah@cedar.example", "Proposal", "Maya Chen", NOON("03-05"), NOON("03-10"), "task-c105", "Task due 2026-03-10"],
  c6: ["C-106", "George Li", "Li Logistics", "george.li@lilogistics.example", "Lead", "Omar Haddad", NOON("03-12"), NOON("03-18"), "task-c106", "Task due 2026-03-18"],
  c7: ["C-107", "Dev Patel", "Patel Foods", "dev.patel(at)example.com", "Lead", "Maya Chen", "", "", "", ""],
  c8: ["C-108", "Nora Diaz", "Diaz Travel", "nora@diaz.example", "Lost", "Omar Haddad", NOON("02-10"), NOON("03-01"), "", ""],
  c9: ["C-109", "Ivy Chan", "Chan Media", "ivy@chan.example", "Qualified", "Maya Chen", "", "", "", ""],
};
const I_HEAD = ["Message ID", "Date", "Contact ID", "Direction", "Subject"];
const INTER = [I_HEAD, ["msg-a1", NOON("03-02"), "C-101", "In", "Proposal questions"], ["msg-b1", NOON("03-09"), "C-102", "In", "Pricing for 20 seats"]];
const ME = "Maya Chen <maya@northwind.example>";
const m = (id, from, to, subject, date, body) => ({ id, from, to, subject, date, body: body || "…" });
const TH = [
  { id: "thread-birch", labels: [], messages: [m("msg-a1", "Ana Silva <ana.silva@example.com>", "maya@northwind.example", "Proposal questions", "2026-03-02T16:00:00Z"), m("msg-a2", ME, "ana.silva@example.com", "Re: Proposal questions", "2026-03-03T15:00:00Z")] },
  { id: "thread-lakeside", labels: [], messages: [m("msg-b1", "Ben Okafor <ben@lakeside.example>", "sales@northwind.example", "Pricing for 20 seats", "2026-03-09T16:00:00Z"), m("msg-b2", ME, "ben@lakeside.example", "Re: Pricing for 20 seats", "2026-03-13T14:00:00Z"), m("msg-b3", "Ben Okafor <ben@lakeside.example>", "maya@northwind.example", "Re: Pricing for 20 seats", "2026-03-14T15:30:00Z")] },
  { id: "thread-cedar", labels: [], messages: [m("msg-f1", "Farah Haddad <farah@cedar.example>", "maya@northwind.example", "Contract draft", "2026-03-11T18:00:00Z")] },
  { id: "thread-news", labels: [], messages: [m("msg-n1", "News <news@tools.example>", "maya@northwind.example", "March product news", "2026-03-12T12:00:00Z")] },
  { id: "thread-ortega", labels: [], messages: [m("msg-l1", "Luis Ortega <luis@ortega.example>", "maya@northwind.example", "Thanks for the project", "2026-01-10T16:00:00Z")] },
  { id: "thread-diaz", labels: [], messages: [m("msg-d1", "Nora Diaz <nora@diaz.example>", "maya@northwind.example", "We chose another supplier", "2026-03-10T16:00:00Z")] },
];
const SET = [["Setting", "Value"], ["Task List ID", "list-crm"], ["Follow-up days", 7]];
const TASKS = { lists: [{ id: "list-crm", title: "CRM follow-ups", tasks: [
  { id: "task-c105", title: "Follow up: Farah Haddad (Cedar Co)", notes: "CRM C-105 · owner Maya Chen", due: "2026-03-10", status: "completed", completed: "2026-03-12T15:00:00.000Z" },
  { id: "task-c106", title: "Follow up: George Li (Li Logistics)", notes: "CRM C-106 · owner Omar Haddad", due: "2026-03-18", status: "needsAction" },
] }] };
const ds = (label, contacts, settings) => ({ label, sheets: { Settings: settings || SET, Contacts: [C_HEAD].concat(contacts), Interactions: INTER }, gmail: { labels: [], threads: TH }, tasks: TASKS });
const SAMPLE = ["c1", "c2", "c3", "c4", "c5", "c6"].map(k => CON[k]);
const LARGER = SAMPLE.concat(["c7", "c8", "c9"].map(k => CON[k]));
const BAD_SET = SET.map(r => r[0] === "Task List ID" ? ["Task List ID", "list-old"] : r);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const upd = (k, cols) => CON[k].map((v, j) => (j in cols ? cols[j] : v));
const INTER_AFTER = INTER.concat([["msg-a2", D("2026-03-03T15:00:00.000Z"), "C-101", "Out", "Re: Proposal questions"], ["msg-b2", D("2026-03-13T14:00:00.000Z"), "C-102", "Out", "Re: Pricing for 20 seats"], ["msg-b3", D("2026-03-14T15:30:00.000Z"), "C-102", "In", "Re: Pricing for 20 seats"], ["msg-f1", D("2026-03-11T18:00:00.000Z"), "C-105", "In", "Contract draft"]]);
const C_LOGGED = [C_HEAD, upd("c1", { 6: D("2026-03-03T15:00:00.000Z") }), upd("c2", { 6: D("2026-03-14T15:30:00.000Z") }), CON.c3, CON.c4, upd("c5", { 6: D("2026-03-11T18:00:00.000Z") }), CON.c6];
const C_SCHED = [C_HEAD, upd("c1", { 8: "virtual-task-0001", 9: "Task due 2026-03-16" }), upd("c2", { 7: NOON("03-16"), 8: "virtual-task-0002", 9: "Task due 2026-03-16" }), upd("c3", { 9: "Scheduled 2026-03-30" }), upd("c4", { 9: "Closed (Won)" }), upd("c5", { 7: D("2026-03-19T15:00:00.000Z"), 8: "virtual-task-0003", 9: "Task due 2026-03-19" }), CON.c6];
const PIPE = [["Stage", "Contacts", "Follow-ups due"], ["Lead", 2, 0], ["Qualified", 1, 0], ["Proposal", 2, 2], ["Won", 1, 0], ["Lost", 0, 0]];
const LOG_L = "Logged 4 new email(s) for 3 contact(s). Gmail was only read.";
const LOG_L2 = "Logged 0 new email(s) for 0 contact(s). Gmail was only read.";
const LOG_S = "Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent.";
const LOG_S2 = "Follow-ups: 0 task(s) created, 0 completed and rescheduled, 0 date(s) set, 0 error(s). Nothing was sent.";
const LOG_P = "Pipeline: Lead 2 · Qualified 1 · Proposal 2 · Won 1 · Lost 0; 2 follow-up(s) due today or overdue.";
const LIST_ERR = "Error: API call to tasks.tasks.list failed with error: Not Found (task list list-old)";
const MENU = ["Log emails→logEmails", "Schedule follow-ups→scheduleFollowUps", "Pipeline summary→pipelineSummary"];
const STALE_FN = `/** Logs open contacts with no email in the last 10 days. */
function staleContacts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CRM.contactSheet).getDataRange().getValues().slice(1);
  const limit = addDays_(new Date(), -10);
  const stale = rows.filter(r => CRM.open.indexOf(r[CC.stage]) >= 0 && (!(r[CC.last] instanceof Date) || r[CC.last] < limit)).map(r => r[CC.id] + " " + r[CC.name]);
  const text = "Stale: " + (stale.length ? stale.join(", ") : "none");
  console.log(text);
  return text;
}`;
const REPLY_FIX = "    const newest = found[found.length - 1];\n    if (newest.direction === \"In\") {\n      const reply = addDays_(newest.date, 1);\n      if (!(r[CC.next] instanceof Date) || reply < r[CC.next]) sh.getRange(i + 1, CC.next + 1).setValue(reply);\n    }\n";
const TRACE = JSON.stringify([
  ["C-101 Ana", "search {from:ana… to:ana…} newer_than:30d", "msg-a2 new (msg-a1 already logged)"],
  ["C-102 Ben", "two new messages", "Last Contact 14 March"],
  ["C-104 Luis", "January email", "outside 30 days"],
  ["scheduleFollowUps C-101", "next 16 March ≤ 23 March", "task created"],
  ["C-105 Farah", "task completed 12 March", "next 19 March, new task"],
  ["C-106 George", "task still open", "unchanged"],
  ["pipelineSummary", "5 stages", "2 follow-ups due"],
]);

export default {
  number: 84,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "A small but complete CRM in Google Sheets. Contacts move through Lead, Qualified, Proposal, Won and Lost. Emails with each contact are found in Gmail and logged once in an Interactions sheet by message ID, so Last Contact stays current without copying anything twice. Open contacts get a follow-up date and, when it is near, exactly one follow-up task in Google Tasks; completing that task schedules the next follow-up. A pipeline summary counts contacts by stage and follow-ups due. Gmail is only read.",
  problem: "Small teams keep contacts in a spreadsheet, but the sheet never knows when someone last wrote, and follow-ups live in people's heads. Deals go quiet because nobody remembered to call back.",
  audience: "Small businesses, freelancers and sales or partnership teams.",
  value: "An up-to-date contact history from Gmail, follow-ups that cannot be forgotten, and a pipeline view, all in a sheet the team already uses.",
  preview: "With the sample data, logging emails adds four new messages (two were already logged) and updates three Last Contact dates; Luis's January email is outside the 30-day search. Scheduling follow-ups creates tasks for Ana and Ben (due today), notices that Farah's task was completed on 12 March and creates her next one for 19 March, leaves George's open task alone, only schedules Keiko for 30 March and closes Luis (Won). The pipeline shows two follow-ups due.",
  prerequisites: ["Project 33 or 35 (Gmail search).", "Project 47 (Google Tasks).", "Project 10 (summary sheets)."],
  services: ["SpreadsheetApp", "GmailApp (read only)", "Tasks (advanced service)"],
  learningObjectives: [
    "Build an append-only interaction log keyed by Gmail message ID.",
    "Search Gmail per contact with operators and a time window.",
    "Model a pipeline with open and closed stages.",
    "Keep exactly one open follow-up task per contact and react when it is completed.",
    "Compare dates by calendar day in the script's time zone.",
    "Summarize a pipeline for the team.",
  ],
  concepts: {
    js: [
      { name: "A set as an object", text: "known[messageId] = true makes \"seen before?\" a single lookup." },
      { name: "Sorting by date", text: "found.sort((a, b) => a.date - b.date) logs messages in order." },
      { name: "Day keys", text: "yyyy-MM-dd strings compare correctly as text and ignore the time." },
      { name: "Returning a state object", text: "followUp_() returns { next, taskId, status } written in one setValues." },
      { name: "try … catch per row", text: "One contact's error never stops the others." },
    ],
    services: [
      { name: "GmailApp.search()", text: "{from:x to:x} newer_than:30d finds both directions." },
      { name: "GmailMessage.getId()", text: "A stable ID for the log." },
      { name: "Tasks.Tasks.get()", text: "Is the follow-up done?" },
      { name: "Tasks.Tasks.insert()", text: "One follow-up task with a due date." },
    ],
    classes: [
      { name: "Contacts row", text: "ID | Name | Company | Email | Stage | Owner | Last Contact | Next Follow-up | Task ID | Follow-up Status." },
      { name: "Interactions row", text: "Message ID | Date | Contact ID | Direction | Subject." },
      { name: "Pipeline row", text: "Stage | Contacts | Follow-ups due." },
    ],
    methods: [
      { name: "GmailApp.search(query)", returns: "GmailThread[]", params: "String", text: "Gmail search operators.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String)" },
      { name: "GmailMessage.getId()", returns: "String", params: "", text: "The message's ID.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getId()" },
      { name: "GmailMessage.getFrom()", returns: "String", params: "", text: "Sender, to tell In from Out.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getFrom()" },
      { name: "Tasks.Tasks.get(tasklist, task)", returns: "Task", params: "String, String", text: "Reads status and completed.", context: "Tasks", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/get" },
      { name: "Tasks.Tasks.insert(resource, tasklist)", returns: "Task", params: "Object, String", text: "Creates the follow-up.", context: "Tasks", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/insert" },
    ],
    mistakes: [
      "Appending every message on every run instead of checking the message ID.",
      "Searching only from: and missing your own replies.",
      "Creating a new task every run instead of keeping one per contact.",
      "Rescheduling from the old due date instead of the completion date.",
      "Comparing date-times when the question is about days.",
    ],
    limitations: [
      "Only the account running the script is searched; a shared CRM needs each person to log their own mail or a shared mailbox.",
      "Messages are matched by address; a contact who writes from another address is missed.",
      "Gmail search returns up to 500 threads per call; very busy contacts need paging or a shorter window.",
      "In the lesson Gmail and Tasks are simulated; the mailbox is fictional.",
    ],
  },
  requirements: [
    "logEmails(): for every contact that is not Lost and has a valid email, messages from or to them in the last 30 days are appended to Interactions once (by message ID) with In or Out, and Last Contact is updated.",
    "scheduleFollowUps(): Won and Lost are Closed; an open task is kept; a completed task schedules the next follow-up from its completion date; a missing date counts from Last Contact (or today).",
    "A follow-up within 7 days gets exactly one task in the CRM list, with the contact ID in its notes; later ones are only Scheduled.",
    "pipelineSummary(): writes contacts per stage and follow-ups due to the Pipeline sheet.",
    "Gmail is only read; nothing is sent, labelled or deleted; errors are written per contact.",
  ],
  entry: "logEmails",
  functions: [
    { name: "logEmails", label: "Log emails", file: "Code.gs" },
    { name: "scheduleFollowUps", label: "Schedule follow-ups", file: "Code.gs" },
    { name: "pipelineSummary", label: "Pipeline summary", file: "Code.gs" },
    { name: "onOpen", label: "Add the CRM menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupCrm", label: "Create the practice task list and sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Email log, follow-ups and pipeline" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Gmail search, no tasks)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: practice task list and sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: read-only Gmail, Tasks and the Tasks service", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Contacts",
  outputSheet: "Contacts",
  datasets: {
    sample: ds("Sample (six contacts, six email threads, two follow-up tasks)", SAMPLE),
    larger: ds("Larger (adds a contact with a typo in the email, a lost contact and one with no history)", LARGER),
    invalid: ds("Invalid (Settings points to a task list that no longer exists)", SAMPLE, BAD_SET),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Interactions after logEmails", dataset: "sample", run: "logEmails", table: INTER_AFTER, expect: [{ type: "sheetValues", sheet: "Interactions", values: INTER_AFTER }] },
    { label: "Contacts after scheduleFollowUps", dataset: "sample", run: "scheduleFollowUps", table: C_SCHED, expect: [{ type: "sheetValues", sheet: "Contacts", values: C_SCHED }] },
    { label: "Execution log of scheduleFollowUps", dataset: "sample", run: "scheduleFollowUps", text: LOG_S, expect: [{ type: "log", equals: LOG_S }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Contacts (ID | Name | Company | Email | Stage | Owner | Last Contact | Next Follow-up | Task ID | Follow-up Status)", "Interactions (Message ID | Date | Contact ID | Direction | Subject)", "Pipeline (written by pipelineSummary)"],
    values: [{ key: "Follow-up days", value: "7", note: "Settings: days between follow-ups" }, { key: "searchDays", value: "30", note: "CRM: how far back Gmail is searched" }, { key: "horizonDays", value: "7", note: "CRM: follow-ups this close get a task" }],
    scriptProperties: [],
    folderIds: [],
    api: "Google Tasks API (advanced service, v1); GmailApp read only.",
  },
  architecture: {
    stages: [
      { id: "search", label: "Search Gmail per contact", kind: "data", highlight: "h1", input: "Contact email", output: "Messages from or to them", methods: ["GmailApp.search()"], text: "Both directions, 30 days.", errors: "" },
      { id: "log", label: "Log new messages once", kind: "output", highlight: "h2", input: "Messages", output: "Interactions rows, Last Contact", methods: ["Sheet.appendRow()"], text: "Keyed by message ID.", errors: "" },
      { id: "follow", label: "Follow-up state", kind: "process", highlight: "h3", input: "Stage, dates, task", output: "Next date, task, status", methods: ["Tasks.Tasks.get()"], text: "Closed, open task, completed, scheduled.", errors: "Error: …" },
      { id: "task", label: "One task when near", kind: "output", highlight: "h4", input: "Next follow-up", output: "Google Tasks task", methods: ["Tasks.Tasks.insert()"], text: "Within the horizon only.", errors: "" },
      { id: "pipe", label: "Pipeline summary", kind: "output", highlight: "h5", input: "Contacts", output: "Pipeline sheet", methods: ["Range.setValues()"], text: "Per stage, due follow-ups.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Both directions in one search", file: "Code.gs", start: "function messagesWith_(email) {", end: "out.push({ id: m.getId(), date: m.getDate(),",
      explain: "The query {from:x to:x} newer_than:30d finds threads where the contact sent or received mail in the last 30 days. Inside each thread only messages that involve the address are kept, marked In when the contact sent them and Out otherwise.",
      why: "A contact history without your own replies would make every contact look ignored.",
      input: "ben@lakeside.example", output: "msg-b1 In, msg-b2 Out, msg-b3 In",
      methods: ["GmailApp.search()", "GmailMessage.getFrom()", "GmailMessage.getTo()"], concepts: ["search operators"],
      risks: "Without the per-message check, a thread with several people would log messages that never involved the contact.",
      modify: "Search 90 days (Experiment 4)." },
    { id: "h2", title: "An append-only log keyed by message ID", file: "Code.gs", start: "    const found = messagesWith_(email).filter(m => !known[m.id]);", end: "    if (!(r[CC.last] instanceof Date) || latest > r[CC.last]) sh.getRange(i + 1, CC.last + 1).setValue(latest);",
      explain: "Messages whose ID is already in Interactions are dropped, the rest are appended in date order, and Last Contact moves forward only when a newer message was found.",
      why: "Running the log every hour must not repeat history; the message ID is the natural key.",
      input: "msg-a1 already logged, msg-a2 new", output: "one row for msg-a2",
      methods: ["Sheet.appendRow()"], concepts: ["idempotency", "append-only log"],
      risks: "Dropping the filter doubles the log on every run (Investigation 2).",
      modify: "Bring the follow-up forward when a contact writes (Exercise 5)." },
    { id: "h3", title: "The follow-up state", file: "Code.gs", start: "function followUp_(r, settings, today, horizon, n) {", end: "    next = addDays_(r[CC.last] instanceof Date ? r[CC.last] : today, settings.followUpDays);",
      explain: "Closed stages are reported and left alone. An existing task is read: still open means nothing to do; completed means the next follow-up is followUpDays after it was completed. A contact without a date gets one counted from Last Contact, or from today.",
      why: "The task in Google Tasks is where people work; the sheet follows what happened there.",
      input: "task-c105 completed 12 March", output: "next follow-up 19 March",
      methods: ["Tasks.Tasks.get()"], concepts: ["state machine", "external source of truth"],
      risks: "Rescheduling from the old due date creates an overdue task at once (Investigation 3).",
      modify: "Use 14 follow-up days (Experiment 2)." },
    { id: "h4", title: "One task, only when it is near", file: "Code.gs", start: "  if (dayKey_(next) > horizon) return { next: next, taskId: \"\", status: \"Scheduled \" + dayKey_(next) };", end: "  const task = Tasks.Tasks.insert({ title: \"Follow up: \" + r[CC.name]",
      explain: "Follow-ups more than horizonDays away are only scheduled. Nearer ones get one task, with the contact ID and owner in its notes and the due date as a day.",
      why: "A task list full of reminders for next month is ignored; one task per contact, when it matters, is acted on.",
      input: "C-101 next 16 March, horizon 23 March", output: "Follow up: Ana Silva (Birch Ltd), due 16 March",
      methods: ["Tasks.Tasks.insert()"], concepts: ["horizon", "one open item per record"],
      risks: "Not storing the task ID creates a new task every run.",
      modify: "Shorten the horizon (Exercise 2)." },
    { id: "h5", title: "The pipeline at a glance", file: "Code.gs", start: "function pipelineSummary() {", end: "    return [s, inStage.length, due];",
      explain: "For each stage in order, the summary counts contacts and, for open stages, follow-ups dated today or earlier. The Pipeline sheet is rewritten each time.",
      why: "A weekly sales meeting starts with this table.",
      input: "6 contacts", output: LOG_P,
      methods: ["Array.filter()"], concepts: ["reporting"],
      risks: "Counting Won and Lost follow-ups would inflate the due list.",
      modify: "List stale contacts (Exercise 3)." },
  ],
  buildSteps: [
    { title: "Look at the CRM", action: "Open Contacts, Interactions and the Gmail tab.", control: "Data tab", data: "Six contacts, two logged messages.", expected: "Which contact is Won?", explain: "C-104 Luis Ortega.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Contacts", "E5", "Won")] } },
    { title: "Log emails", action: "Write messagesWith_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: LOG_L, explain: "Each message once.", checkpoint: { label: "Emails are logged once", cases: [{ dataset: "sample", run: "logEmails", expect: [{ type: "sheetValues", sheet: "Interactions", values: INTER_AFTER }, { type: "log", equals: LOG_L }] }, { dataset: "sample", runs: ["logEmails", "logEmails"], expect: [{ type: "rowCount", sheet: "Interactions", rows: 7 }] }] } },
    { title: "Schedule follow-ups", action: "Write followUp_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG_S, explain: "One task per near follow-up.", checkpoint: { label: "Follow-ups are scheduled", cases: [{ dataset: "sample", run: "scheduleFollowUps", expect: [{ type: "sheetValues", sheet: "Contacts", values: C_SCHED }, { type: "log", equals: LOG_S }] }] } },
    { title: "Summarize the pipeline", action: "Write pipelineSummary(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_P, explain: "Per stage.", checkpoint: { label: "The pipeline is summarized", cases: [{ dataset: "sample", run: "pipelineSummary", expect: [{ type: "sheetValues", sheet: "Pipeline", values: PIPE }, { type: "log", equals: LOG_P }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Ana says yes", start: "sample", predict: { question: "Ana's stage becomes Won. Is a follow-up task created for her?", choices: ["No", "Yes", "Only if it is overdue"], answer: "No" }, change: "Set Contacts E2 to Won.", ops: [{ op: "setCell", sheet: "Contacts", a1: "E2", value: "Won" }], run: "scheduleFollowUps", expected: "C-101 Closed (Won); two tasks created.", expect: [C("Contacts", "J2", "Closed (Won)"), { type: "log", includes: "2 task(s) created" }], explain: "Closed stages need no follow-up." },
    { id: "e2", title: "Every two weeks", start: "sample", predict: { question: "Follow-up days becomes 14. What happens to Farah after her completed task?", choices: ["Scheduled 2026-03-26", "Task due 2026-03-19", "Closed"], answer: "Scheduled 2026-03-26" }, change: "Set Settings B3 to 14.", ops: [{ op: "setCell", sheet: "Settings", a1: "B3", value: 14 }], run: "scheduleFollowUps", expected: "Farah is scheduled for 26 March; Ben's task is due 23 March.", expect: [C("Contacts", "J6", "Scheduled 2026-03-26"), C("Contacts", "J3", "Task due 2026-03-23")], explain: "12 + 14 = 26 is beyond the 7-day horizon; 9 + 14 = 23 is just inside." },
    { id: "e3", title: "George's task is done", start: "sample", predict: { question: "George's task is completed on 15 March. When is his next follow-up?", choices: ["22 March", "18 March", "25 March"], answer: "22 March" }, change: "Mark task-c106 as completed on 15 March.", ops: [{ op: "patchTask", id: "task-c106", set: { status: "completed", completed: "2026-03-15T15:00:00.000Z" } }], run: "scheduleFollowUps", expected: "C-106: Task due 2026-03-22.", expect: [C("Contacts", "J7", "Task due 2026-03-22"), { type: "log", includes: "2 completed and rescheduled" }], explain: "Completion in Tasks drives the next step." },
    { id: "e4", title: "Search three months", start: "sample", predict: { question: "searchDays becomes 90. How many new emails are logged?", choices: ["5", "4", "6"], answer: "5" }, change: "Set searchDays to 90.", patches: [{ file: "Code.gs", find: "  searchDays: 30,", replace: "  searchDays: 90," }], run: "logEmails", expected: "Luis's January email is logged too.", expect: [{ type: "log", equals: "Logged 5 new email(s) for 4 contact(s). Gmail was only read." }], explain: "A longer window costs more search time; 30 days is enough when the log runs regularly." },
    { id: "e5", title: "Farah is lost", start: "sample", predict: { question: "Farah's stage becomes Lost. Is her contract email logged?", choices: ["No", "Yes"], answer: "No" }, change: "Set Contacts E6 to Lost.", ops: [{ op: "setCell", sheet: "Contacts", a1: "E6", value: "Lost" }], run: "logEmails", expected: "3 new emails for 2 contacts.", expect: [{ type: "log", equals: "Logged 3 new email(s) for 2 contact(s). Gmail was only read." }], explain: "Lost contacts are not tracked any more." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the log", objective: "Explain one run.", instructions: "Run Log emails, read Interactions and Contacts, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the new rows.", "Look at Last Contact.", "Look at the Gmail tab's Sent."], verify: { answers: [{ q: "How many emails were logged?", accept: ["4", "four"] }, { q: "Whose Last Contact became 14 March?", accept: ["C-102", "Ben", "Ben Okafor"] }, { q: "How many emails were sent?", accept: ["0", "none", "zero"] }] }, solution: { text: "4; C-102 (Ben Okafor); 0." }, explanation: "Gmail is read, never changed." },
    { id: "x2", kind: "modify", title: "A shorter horizon", objective: "Change when tasks appear.", instructions: "Set horizonDays to 2, so only follow-ups in the next two days get a task.", starter: { dataset: "sample", code: "solution" }, expected: "Farah: Scheduled 2026-03-19; Ana still gets a task.", hints: ["CRM.horizonDays.", "16 + 2 = 18.", "19 March is beyond it."], verify: { cases: [{ dataset: "sample", run: "scheduleFollowUps", expect: [C("Contacts", "J6", "Scheduled 2026-03-19"), C("Contacts", "J2", "Task due 2026-03-16")] }] }, solution: { patches: [{ file: "Code.gs", find: "  horizonDays: 7,", replace: "  horizonDays: 2," }] }, explanation: "One number controls how early tasks appear." },
    { id: "x3", kind: "build", title: "Stale contacts", objective: "Find quiet deals.", instructions: "Add staleContacts(): it logs open contacts with no email in the last 10 days: Stale: C-101 Ana Silva, C-103 Keiko Sato, C-105 Farah Haddad", starter: { dataset: "sample", code: "solution" }, expected: "Stale: C-101 Ana Silva, C-103 Keiko Sato, C-105 Farah Haddad", hints: ["CRM.open.", "addDays_(new Date(), -10).", "No Last Contact counts as stale."], verify: { cases: [{ dataset: "sample", run: "staleContacts", expect: [{ type: "log", equals: "Stale: C-101 Ana Silva, C-103 Keiko Sato, C-105 Farah Haddad" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function addDays_(d, days) {", replace: STALE_FN + "\n\nfunction addDays_(d, days) {" }] }, explanation: "The same data, a different question." },
    { id: "x4", kind: "test", title: "Test the Proposal stage", objective: "Protect the open stages.", instructions: "Add a test: a Proposal contact with a follow-up on 30 March is Scheduled 2026-03-30. Verify runs your tests on the real code and on a version where Proposal is not an open stage.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["followUp_(contact(\"Proposal\", \"\", new Date(2026, 2, 30)), settings, today, horizon, counts()).status.", "Compare with \"Scheduled 2026-03-30\".", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  open: [\"Lead\", \"Qualified\", \"Proposal\"],", replace: "  open: [\"Lead\", \"Qualified\"]," }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a missing open stage" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a missing date counts from the last contact\"", replace: "    test_(\"a proposal is still open\", () => {\n      assertEqual_(followUp_(contact(\"Proposal\", \"\", new Date(2026, 2, 30)), settings, today, horizon, counts()).status, \"Scheduled 2026-03-30\");\n    }),\n    test_(\"a missing date counts from the last contact\"" }] }, explanation: "Every stage has a test." },
    { id: "x5", kind: "extend", title: "Reply the next day", objective: "React when a contact writes.", instructions: "In logEmails(), when the newest new message is In, set Next Follow-up to the day after it, unless the current follow-up is already earlier.", starter: { dataset: "sample", code: "solution" }, expected: "Ben (wrote 14 March): Next Follow-up 15 March. Farah keeps 10 March.", hints: ["found[found.length - 1].", "addDays_(newest.date, 1).", "Only move it earlier."], verify: { cases: [{ dataset: "sample", run: "logEmails", expect: [C("Contacts", "H3", D("2026-03-15T15:30:00.000Z")), C("Contacts", "H6", NOON("03-10"))] }] }, solution: { patches: [{ file: "Code.gs", find: "    added += found.length;\n", replace: REPLY_FIX + "    added += found.length;\n" }] }, explanation: "A customer who writes deserves a quick answer." },
  ],
  investigations: [
    { id: "d1", title: "Every follow-up failed", scenario: "Schedule follow-ups shows Error on four contacts this morning.", start: "invalid", expected: LOG_S, actual: "Follow-ups: 0 task(s) created, 0 completed and rescheduled, 1 date(s) set, 4 error(s). Nothing was sent.", symptoms: ["Closed and far-away contacts are fine", "Every contact that needs Tasks failed", "The message says Not Found (task list list-old)"], objective: "Find the cause.", hints: ["Read Settings.", "Which list does the Tasks tab show?", "Which contacts did not need Tasks?"], cause: { question: "What is the cause?", options: ["Task List ID in Settings points to a list that no longer exists", "Gmail is not connected", "The contacts are invalid", "The horizon is too short"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: "list-crm" }] }, verify: { cases: [{ useCurrentState: true, run: "scheduleFollowUps", expect: [{ type: "log", equals: LOG_S }] }] }, explanation: "Errors are written per contact, so the cause is visible and the next run recovers.", prevention: "Check settings at the start of a run." },
    { id: "d2", title: "A log that keeps growing", scenario: "Interactions has every message two or three times, and grows on every run.", start: "sample", patches: [{ file: "Code.gs", find: "    const found = messagesWith_(email).filter(m => !known[m.id]);", replace: "    const found = messagesWith_(email);" }], expected: "7 rows after any number of runs", actual: "9 rows after one run, 15 after two", symptoms: ["Old messages appear again", "No new mail arrived", "Last Contact is correct"], objective: "Find why known messages are logged again.", hints: ["Run logEmails twice.", "What is known used for?", "Which line drops known messages?"], cause: { question: "What is the cause?", options: ["The filter on known message IDs was removed, so every message found is appended again", "Gmail duplicated the messages", "The search window is too long", "Two contacts share an address"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["logEmails", "logEmails"], expect: [{ type: "rowCount", sheet: "Interactions", rows: 7 }, { type: "log", equals: LOG_L2 }] }] }, explanation: "A log needs a key, checked before every append.", prevention: "Test two runs in a row." },
    { id: "d3", title: "Farah's follow-up is already overdue", scenario: "Farah completed her follow-up on 12 March, but the new task is due 10 March.", start: "sample", patches: [{ file: "Code.gs", find: "    next = addDays_(new Date(task.completed), settings.followUpDays);\n", replace: "" }], expected: "Task due 2026-03-19", actual: "Task due 2026-03-10", symptoms: ["The old task is completed", "A new task was created", "Its due date is in the past"], objective: "Find why the date did not move.", hints: ["Read followUp_() for completed tasks.", "Where does next come from?", "What should it be based on?"], cause: { question: "What is the cause?", options: ["The next date is no longer recalculated from the completion date, so the old date is reused", "Tasks stores the wrong date", "Follow-up days is 0", "The task list is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "scheduleFollowUps", expect: [C("Contacts", "J6", "Task due 2026-03-19")] }] }, explanation: "The next step starts when the last one finished.", prevention: "Test a completed task." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is each logged email keyed by its message ID?", options: ["So running the log again never adds the same message twice", "Gmail requires it", "To sort the log", "To find attachments"], answer: 0, explain: "Idempotent logging.", misconception: "Dates and subjects are not unique.", codeRef: "h2", concept: "Keys" },
    { id: "q2", category: "concept", type: "mc", q: "Why is Gmail only read?", options: ["A CRM log should never change, send or delete mail", "Writing is not possible", "To save quota", "Because of the horizon"], answer: 0, explain: "Least privilege.", misconception: "The manifest asks only for gmail.readonly.", codeRef: "h1", concept: "Permissions" },
    { id: "q3", category: "method", type: "mc", q: "Which query finds mail from or to ben@lakeside.example in the last 30 days?", options: ["{from:ben@lakeside.example to:ben@lakeside.example} newer_than:30d", "from:ben@lakeside.example AND to:ben@lakeside.example", "ben@lakeside.example last:30", "in:ben newer:30"], answer: 0, explain: "Braces mean OR.", misconception: "Space alone means AND.", codeRef: "h1", concept: "Gmail search" },
    { id: "q4", category: "method", type: "mc", q: "How does the script know a follow-up task was completed?", options: ["Tasks.Tasks.get() returns status completed and a completed time", "The sheet says so", "Gmail sends a notice", "The due date passed"], answer: 0, explain: "Read the source of truth.", misconception: "The sheet follows Tasks.", codeRef: "h3", concept: "Tasks" },
    { id: "q5", category: "prediction", type: "predict", q: "logEmails runs twice on the sample. How many rows does Interactions have, header included?", answer: "7", accept: ["7", "seven"], explain: "2 + 4 + header.", misconception: "Not 11.", codeRef: "h2", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "scheduleFollowUps runs twice. How many tasks are in the CRM list?", answer: "5", accept: ["5", "five"], explain: "Two existing plus three; open tasks are kept.", misconception: "Not 8.", codeRef: "h4", concept: "One open item" },
    { id: "q7", category: "debugging", type: "mc", q: "A new follow-up task is due in the past. What is the likely cause?", options: ["It was scheduled from the old due date instead of the completion date", "The horizon is too long", "Gmail was searched too far back", "The stage is Won"], answer: 0, explain: "Base the next step on completion.", misconception: "Old dates linger.", codeRef: "h3", concept: "Scheduling" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are tasks only created for follow-ups within 7 days?", options: ["A short task list is acted on; far dates stay as Scheduled in the sheet", "Tasks cannot hold far dates", "To save quota", "Gmail limits it"], answer: 0, explain: "The horizon.", misconception: "More reminders are not better.", codeRef: "h4", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete: if (dayKey_(next) > __) return { … \"Scheduled \" … };", answer: "horizon", accept: ["horizon"], explain: "Today + horizonDays as a day key.", misconception: "Compare days, not times.", codeRef: "h4", concept: "Day keys" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another list in your work that could log Gmail history and create one follow-up task per record.", answer: "For example suppliers: log emails per supplier, set a review date and create one task when a contract review is near; completion schedules the next review.", rubric: ["History by message ID", "Stages or states", "One task per record", "Completion drives the next date"], explain: "The same CRM pattern.", misconception: "Reminders need state.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "spreadsheet CRM", focus: "how the email log, follow-up state and pipeline fit together",
    planVars: { CONTACTS: "customers and partners in a Contacts sheet" },
    planTask: "I want a Google Apps Script CRM for {{CONTACTS}}: log Gmail history per contact once by message ID, keep one Google Tasks follow-up per open contact, reschedule when a task is completed and summarize the pipeline.",
    modifyVars: { FEATURES: "Stale contacts; a faster follow-up when a contact writes; a weekly pipeline email draft" },
    modifyTask: "Add these features: {{FEATURES}}. Keep Gmail read only, the message-ID log, one task per contact and errors per row.",
    modifyTitle: "Grow the CRM", modifyWhen: "When the team uses it every week.",
    symptom: "The interaction log has duplicates",
    constraints: "Gmail read only; Interactions keyed by message ID; one open task per contact; reschedule from completion; closed stages untouched; errors per row",
  }),
  tests: [
    { id: "t1", name: "Emails are logged", kind: "local", dataset: "sample", run: "logEmails", expect: [{ type: "sheetValues", sheet: "Interactions", values: INTER_AFTER }, { type: "sheetValues", sheet: "Contacts", values: C_LOGGED }, { type: "log", equals: LOG_L }, { type: "gmailUnchanged" }], explain: "Gmail is only read." },
    { id: "t2", name: "A second log adds nothing", kind: "local", dataset: "sample", runs: ["logEmails", "logEmails"], expect: [{ type: "log", equals: LOG_L2 }, { type: "rowCount", sheet: "Interactions", rows: 7 }], explain: "Keyed by message ID." },
    { id: "t3", name: "Follow-ups are scheduled", kind: "local", dataset: "sample", run: "scheduleFollowUps", expect: [{ type: "sheetValues", sheet: "Contacts", values: C_SCHED }, { type: "log", equals: LOG_S }, { type: "taskCount", list: "CRM follow-ups", count: 5 }, { type: "task", id: "virtual-task-0003", status: "needsAction", due: "2026-03-19" }], explain: "Three created, one rescheduled." },
    { id: "t4", name: "A second scheduling run creates nothing", kind: "local", dataset: "sample", runs: ["scheduleFollowUps", "scheduleFollowUps"], expect: [{ type: "log", equals: LOG_S2 }, { type: "taskCount", list: "CRM follow-ups", count: 5 }], explain: "One open task per contact." },
    { id: "t5", name: "The pipeline summary", kind: "local", dataset: "sample", run: "pipelineSummary", expect: [{ type: "sheetValues", sheet: "Pipeline", values: PIPE }, { type: "log", equals: LOG_P }], explain: "Counts per stage." },
    { id: "t6", name: "Larger: typo, lost and new contacts", kind: "local", dataset: "larger", runs: ["logEmails", "scheduleFollowUps", "pipelineSummary"], expect: [{ type: "log", equals: "Pipeline: Lead 3 · Qualified 2 · Proposal 2 · Won 1 · Lost 1; 1 follow-up(s) due today or overdue." }, C("Contacts", "J9", "Closed (Lost)"), C("Contacts", "J10", "Task due 2026-03-23"), { type: "rowCount", sheet: "Interactions", rows: 7 }], explain: "Nora's email is not logged; Ivy starts from today." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without Gmail or Tasks." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupCrm", "onOpen"], expect: [{ type: "menu", name: "CRM", items: MENU }, C("Contacts", "A2", "C-1"), { type: "sheetExists", sheet: "Interactions" }, { type: "taskCount", list: "CRM follow-ups (practice)", count: 0 }], explain: "A practice list, no tasks yet." },
    { id: "t9", name: "The real CRM", kind: "manual", manual: "In a test spreadsheet add the Tasks service and run setupCrm (the practice contact is you). Send yourself an email, run Log emails: it appears once in Interactions; run again: nothing new. Run Schedule follow-ups: one task in CRM follow-ups (practice). Complete it in Google Tasks and run again: the next follow-up is 7 days later.", explain: "Checked with real Gmail and Tasks." },
  ],
  extension: {
    title: "A weekly pipeline email draft",
    brief: "Every Monday, prepare one Gmail draft to the team with the pipeline table, the follow-ups due this week and the stale contacts.",
    requirements: ["One draft per week; a second run the same week creates nothing.", "Counts come from the sheet.", "The draft is never sent."],
    acceptance: ["The draft lists 2 follow-ups due with the sample data.", "Running twice creates one draft.", "All existing tests pass."],
    hints: ["Store the ISO week in Script Properties.", "Reuse pipelineSummary() and staleContacts().", "GmailApp.createDraft needs the Gmail scope."],
  },
  reflection: ["Where does your team keep contact history today?", "Which follow-ups are forgotten most often?", "Who owns each contact?", "Which emails should never be logged?", "What would you add before sharing this CRM?"],
  reliability: {
    runTwice: "logEmails skips message IDs already in Interactions; scheduleFollowUps keeps open tasks and only creates a task when none is stored; the pipeline is recomputed.",
    missingData: "Rows without an ID are skipped; invalid emails are not searched; a missing follow-up date counts from Last Contact or today; Won and Lost are closed.",
    serviceFails: "A Tasks error is written to that contact's Follow-up Status and the others continue; nothing is retried automatically and the next run recovers. A Gmail error stops logEmails; rows logged so far are kept and skipped next time.",
    permissions: "The current spreadsheet, read-only Gmail (https://www.googleapis.com/auth/gmail.readonly) and Google Tasks (the advanced service).",
    resources: "Appends to Interactions, writes Contacts G–J and the Pipeline sheet, and creates follow-up tasks in the CRM list. Gmail is never changed.",
    recovery: "Fix the setting or data and run again. Delete wrong tasks in Google Tasks and clear their Task ID. Delete duplicate log rows by Message ID.",
  },
  install: workInstall({
    tasks: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Add the Google Tasks API service, then run setupCrm(): it creates a practice task list and the Settings, Contacts and Interactions sheets with one practice contact using your own address.",
    run: "logEmails, scheduleFollowUps and pipelineSummary (or the CRM menu after reloading).",
    verify: "Interactions lists your recent emails with the practice contact once; one follow-up task appears; the Pipeline sheet counts one Lead.",
    troubleshoot: [{ problem: "Error: API call to tasks… Not Found", fix: "Check Task List ID on the Settings sheet; setupCrm writes the practice list's ID." }],
    reset: "Delete the practice task list and the Settings, Contacts, Interactions and Pipeline sheets.",
    resourceIds: "Task List ID on the Settings sheet (setupCrm fills it).",
  }),
  recording: {
    hook: "In this lesson we'll turn a contact sheet into a CRM: Gmail history logged once, follow-ups in Google Tasks that never get lost, and a pipeline at a glance.",
    objectives: ["Email log by message ID", "Follow-up state", "One task per contact", "Pipeline"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Forgotten follow-ups.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The contacts", show: "Contacts.", click: "Run tab → Contacts", type: "", highlight: "h3", explain: "Stages and dates.", expected: "The sheet.", action: { tab: "run", sheet: "Contacts" } },
      { title: "Log emails", show: "Run tab.", click: "Function menu → Log emails → Run", type: "", highlight: "h2", explain: "Four new messages.", expected: "Interactions.", action: { tab: "run", run: "logEmails", sheet: "Interactions" } },
      { title: "The search", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Both directions.", expected: "messagesWith_ highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Follow-ups", show: "Run tab.", click: "Function menu → Schedule follow-ups → Run", type: "", highlight: "h3", explain: "Created, rescheduled, kept.", expected: "Tasks tab.", action: { tab: "run", run: "scheduleFollowUps", sheet: "Contacts" } },
      { title: "Pipeline", show: "Run tab.", click: "Function menu → Pipeline summary → Run", type: "", highlight: "h5", explain: "Per stage.", expected: "Pipeline sheet.", action: { tab: "run", run: "pipelineSummary", sheet: "Pipeline" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → A log that keeps growing", type: "", highlight: "h2", explain: "The missing key check.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the CRM", type: "", highlight: "", explain: "A weekly draft.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Logged once, followed up once, and visible to the whole team.",
    optional: "Show the larger dataset: an email typo, a lost contact and a new contact with no history.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add the Google Tasks API service.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupCrm, then the three menu items.", "Open Google Tasks."],
  },
  publication: {
    title: "Google Apps Script CRM — Log Gmail History, Schedule Follow-ups in Google Tasks and Track a Sales Pipeline in Sheets",
    alt: "Build a Spreadsheet CRM With Apps Script: Gmail Log, Google Tasks Follow-ups and a Pipeline",
    thumbnail: "A Contacts sheet with stages, a Gmail envelope and a Google Tasks check mark; text \"Never forget a follow-up\".",
    chapters: ["Forgotten follow-ups", "Contacts and stages", "Search both directions", "Log once by message ID", "Follow-up state", "One task per contact", "Pipeline summary", "Debug a growing log", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.search", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String)" },
    { label: "Gmail search operators", url: "https://support.google.com/mail/answer/7190" },
    { label: "Tasks advanced service", url: "https://developers.google.com/apps-script/advanced/tasks" },
    { label: "GmailMessage", url: "https://developers.google.com/apps-script/reference/gmail/gmail-message" },
  ],
  glossary: [
    ["CRM", "Customer relationship management: keeping track of contacts, conversations and next steps."],
    ["Pipeline", "Contacts grouped by how far along they are, from lead to won or lost."],
    ["Interaction log", "An append-only list of conversations with each contact."],
    ["Follow-up", "The next scheduled contact with someone."],
    ["Horizon", "How far ahead the script looks before creating a task."],
    ["Source of truth", "The one place whose data wins when two places disagree."],
  ],
};
