// Project 81 — Employee Onboarding Automation System. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-081-employee-onboarding-automation/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-081-employee-onboarding-automation/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s81.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { onboardOne_: S.onboardOne_, addTasks_: S.addTasks_ });
const STAGE3 = stubFunctions(SRC, { addTasks_: S.addTasks_ });

const D = (iso) => ({ __date: iso });
const NOW = D("2026-03-16T13:00:00.000Z");
const START = (day, month) => D("2026-" + (month || "03") + "-" + day + "T04:00:00.000Z");
const SET = [["Setting", "Value"], ["Company", "Northwind Trading"], ["HR Contact", "Priya Nair, People Team"], ["Parent Folder ID", "virtual-folder-onboarding"], ["Welcome Template ID", "virtual-template-welcome"], ["Task List ID", "list-onboarding"]];
const E_HEAD = ["ID", "Name", "Email", "Role", "Manager", "Start Date", "Approved", "Status", "Folder ID", "Doc ID", "Tasks", "Draft ID"];
const STOPPED_105 = "Stopped at tasks: API call to tasks.tasks.list failed with error: Not Found (task list list-old). Fix it and run again; finished steps are kept.";
const EMP = {
  e101: ["E-101", "Ana Silva", "ana.silva@example.com", "Data Analyst", "Sam Rivera", START("23"), true, "", "", "", "", ""],
  e102: ["E-102", "Ben Okafor", "ben.okafor@example.com", "Support Specialist", "Dana Kim", START("30"), false, "", "", "", "", ""],
  e103: ["E-103", "Keiko Sato", "keiko.sato(at)example.com", "Designer", "Sam Rivera", START("23"), true, "", "", "", "", ""],
  e104: ["E-104", "Luis Ortega", "luis.ortega@example.com", "Developer", "Dana Kim", START("09"), true, "Complete", "virtual-folder-e104", "virtual-doc-e104", "4 tasks", "r-0031"],
  e105: ["E-105", "Maya Chen", "maya.chen@example.com", "Product Manager", "Omar Haddad", START("06", "04"), true, STOPPED_105, "virtual-folder-e105", "virtual-doc-e105", "", ""],
  e106: ["E-106", "Dev Patel", "dev.patel@example.com", "Sales Associate", "", START("23"), true, "", "", "", "", ""],
  e107: ["E-107", "Lena Fischer", "lena.fischer@example.com", "", "Dana Kim", START("23"), true, "", "", "", "", ""],
  e108: ["E-108", "Tom Reid", "tom.reid@example.com", "Accountant", "Sam Rivera", "next Monday", true, "", "", "", "", ""],
};
const CHECK = [["Task", "Days from start"], ["Prepare laptop and accounts", -3], ["Welcome meeting with manager", 0], ["Complete security training", 2], ["30-day check-in", 30]];
const A_HEAD = ["Time", "Employee ID", "Event", "Detail"];
const TEMPLATE = "! Welcome pack\n# Welcome to {{Company}}, {{Name}}!\nRole: {{Role}}\nManager: {{Manager}}\nFirst day: {{Start Date}}\nQuestions? Contact {{HR Contact}}.";
const pack = (name, role, manager, start) => "! Welcome pack\n# Welcome to Northwind Trading, " + name + "!\nRole: " + role + "\nManager: " + manager + "\nFirst day: " + start + "\nQuestions? Contact Priya Nair, People Team.";
const DRIVE = {
  folders: [{ id: "virtual-folder-onboarding", name: "Onboarding" }, { id: "virtual-folder-e104", name: "E-104 Luis Ortega", parent: "virtual-folder-onboarding" }, { id: "virtual-folder-e105", name: "E-105 Maya Chen", parent: "virtual-folder-onboarding" }],
  files: [
    { id: "virtual-template-welcome", name: "Welcome pack template", parent: "virtual-folder-onboarding", doc: TEMPLATE },
    { id: "virtual-doc-e104", name: "Welcome pack - Luis Ortega", parent: "virtual-folder-e104", doc: pack("Luis Ortega", "Developer", "Dana Kim", "Monday 9 March 2026") },
    { id: "virtual-doc-e105", name: "Welcome pack - Maya Chen", parent: "virtual-folder-e105", doc: pack("Maya Chen", "Product Manager", "Omar Haddad", "Monday 6 April 2026") },
  ],
};
const tk = (id, emp, name, task, due, status) => ({ id, title: task + " (" + name + ")", notes: "Onboarding " + emp + ": " + task, due, status: status || "needsAction" });
const TASKS = { lists: [{ id: "list-onboarding", title: "Onboarding", tasks: [
  tk("task-104a", "E-104", "Luis Ortega", "Prepare laptop and accounts", "2026-03-06", "completed"),
  tk("task-104b", "E-104", "Luis Ortega", "Welcome meeting with manager", "2026-03-09", "completed"),
  tk("task-104c", "E-104", "Luis Ortega", "Complete security training", "2026-03-11"),
  tk("task-104d", "E-104", "Luis Ortega", "30-day check-in", "2026-04-08"),
  tk("task-105a", "E-105", "Maya Chen", "Prepare laptop and accounts", "2026-04-03"),
] }] };
const GMAIL = { drafts: [{ id: "r-0031", to: "luis.ortega@example.com", subject: "Welcome to Northwind Trading, Luis!", body: "Hi Luis,\n\nWelcome to Northwind Trading!", date: "2026-03-02T15:00:00Z" }] };
const ds = (label, employees, settings) => ({ label, sheets: { Settings: settings || SET, Employees: [E_HEAD].concat(employees), Checklist: CHECK, "Audit Log": [A_HEAD] }, drive: DRIVE, tasks: TASKS, gmail: GMAIL });
const SAMPLE = ["e101", "e102", "e103", "e104", "e105"].map(k => EMP[k]);
const LARGER = SAMPLE.concat(["e106", "e107", "e108"].map(k => EMP[k]));
const BAD_SET = SET.map(r => r[0] === "Task List ID" ? ["Task List ID", "list-old"] : r);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const done = (k, folder, doc, draft) => EMP[k].slice(0, 7).concat(["Complete", folder, doc, "4 tasks", draft]);
const withStatus = (k, s) => EMP[k].slice(0, 7).concat([s]).concat(EMP[k].slice(8));
const E_AFTER = [E_HEAD, done("e101", "virtual-folder-0001", "virtual-doc-0002", "r-0101"), withStatus("e102", "Waiting for approval"), withStatus("e103", "Fix: invalid email"), EMP.e104, done("e105", "virtual-folder-e105", "virtual-doc-e105", "r-0102")];
const A = (id, event, detail) => [NOW, id, event, detail];
const A_AFTER = [A_HEAD, A("E-101", "Folder created", "E-101 Ana Silva"), A("E-101", "Document created", "Welcome pack - Ana Silva"), A("E-101", "Tasks added", "4 new of 4"), A("E-101", "Draft created", "to ana.silva@example.com (not sent)"), A("E-101", "Complete", ""), A("E-105", "Tasks added", "3 new of 4"), A("E-105", "Draft created", "to maya.chen@example.com (not sent)"), A("E-105", "Complete", "")];
const LOG1 = "Onboarded 2 employee(s); 0 stopped, 1 waiting for approval, 1 to fix. Welcome emails are drafts; nothing was sent.";
const LOG2 = "Onboarded 0 employee(s); 0 stopped, 1 waiting for approval, 1 to fix. Welcome emails are drafts; nothing was sent.";
const CHECK_LOG = "Checked: 2 ready, 1 waiting for approval, 1 to fix. Nothing was created.";
const STOP_TEXT = "Stopped at tasks: API call to tasks.tasks.list failed with error: Not Found (task list list-old). Fix it and run again; finished steps are kept.";
const E_CHECK = { type: "sheetValues", sheet: "Employees", values: E_AFTER };
const A_CHECK = { type: "sheetValues", sheet: "Audit Log", values: A_AFTER };
const ANA_BODY = "Hi Ana,\n\nWelcome to Northwind Trading! Your first day is Monday 23 March 2026. You will join as Data Analyst and work with Sam Rivera.";
const MENU = ["Check new hires→checkEmployees", "Onboard approved employees→onboardApproved"];
const OPEN_FN = `/** Logs the employees who still need something from a person. */
function openItems() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONBOARD.employeeSheet).getDataRange().getValues().slice(1);
  const open = rows.filter(r => String(r[EC.id]).trim() && r[EC.status] !== "Complete").map(r => r[EC.id] + " " + r[EC.status]);
  const text = "Open: " + open.join("; ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["Settings", "Parent Folder ID, Welcome Template ID, Task List ID", "all present"],
  ["E-101 Ana Silva", "Approved, valid", "folder → document → tasks → draft"],
  ["E-102 Ben Okafor", "Approved is FALSE", "Waiting for approval"],
  ["E-103 Keiko Sato", "keiko.sato(at)example.com", "Fix: invalid email"],
  ["E-104 Luis Ortega", "Status Complete", "skipped"],
  ["E-105 Maya Chen", "folder and document already done", "resumes at tasks: 3 new of 4, then the draft"],
  ["Gmail", "two drafts", "nothing sent"],
]);

export default {
  number: 81,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "The first professional workflow: approved rows in an Employees sheet become a personal Drive folder, a welcome pack copied from a template, onboarding tasks in Google Tasks with due dates counted from the start date, and a welcome email draft. Each step writes its result to its own column before the next one starts, so a run that stops halfway resumes where it stopped and never creates anything twice. Rows that are not approved or have bad data are marked, not touched, and every step is recorded in an Audit Log.",
  problem: "Every new hire needs the same folder, welcome pack, checklist and welcome email. Done by hand it takes an hour and something is always forgotten; done by a careless script, a failure halfway leaves half-created folders and duplicate tasks.",
  audience: "HR coordinators, office managers and team leads who onboard new people regularly.",
  value: "Consistent onboarding in seconds, only for approved hires, with a clear record of what was created and a safe way to finish after a failure.",
  preview: "With the sample data, Ana Silva is approved and gets a folder, a welcome pack, four tasks and a welcome draft. Ben is waiting for approval and Keiko's email has a typo, so both are only marked. Luis was onboarded last week and is skipped. Maya's last run stopped at the tasks step: this run keeps her folder and document, adds only the three tasks she is missing and creates her draft. Nothing is sent.",
  prerequisites: ["Project 26 or 30 (folders and template copies).", "Project 47 (Google Tasks).", "Project 34 or 40 (Gmail drafts)."],
  services: ["DriveApp", "DocumentApp", "Tasks (advanced service)", "GmailApp", "SpreadsheetApp"],
  learningObjectives: [
    "Turn an approval column into the only trigger for side effects.",
    "Validate a record before creating anything for it.",
    "Split a workflow into steps whose results are stored, so a stopped run can resume.",
    "Prevent duplicate tasks with a stable key stored in each task.",
    "Create documents from a template and email drafts without sending anything.",
    "Record every step in an audit log.",
  ],
  concepts: {
    js: [
      { name: "Step variables", text: "step names the current step, so an error message says where the run stopped." },
      { name: "try … catch per row", text: "One employee's failure never stops the others." },
      { name: "Array.indexOf() on keys", text: "Finds a task that already exists before inserting another." },
      { name: "Date arithmetic", text: "setDate(getDate() + days) moves a date by whole days, including across months." },
      { name: "Object as settings", text: "Settings rows become an object read by name." },
    ],
    services: [
      { name: "Folder.createFolder()", text: "One folder per employee." },
      { name: "File.makeCopy(name, folder)", text: "The welcome pack from the template." },
      { name: "Tasks.Tasks.insert()", text: "One task per checklist item." },
      { name: "GmailApp.createDraft()", text: "A welcome email that a person sends." },
    ],
    classes: [
      { name: "Employees row", text: "ID | Name | Email | Role | Manager | Start Date | Approved | Status | Folder ID | Doc ID | Tasks | Draft ID." },
      { name: "Checklist row", text: "Task | Days from start (negative means before the first day)." },
      { name: "Audit Log row", text: "Time | Employee ID | Event | Detail." },
    ],
    methods: [
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "The employee's folder.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "Copies the template into the folder.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "Body.replaceText(searchPattern, replacement)", returns: "Element", params: "String, String", text: "Fills {{placeholders}}.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
      { name: "Tasks.Tasks.insert(resource, tasklist)", returns: "Task", params: "Object, String", text: "Adds one task with a due date.", context: "Tasks", doc: "https://developers.google.com/tasks/reference/rest/v1/tasks/insert" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "The welcome email, as a draft.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    ],
    mistakes: [
      "Creating resources for rows nobody approved.",
      "Writing all results at the end, so a failure halfway loses track of what was created.",
      "Inserting tasks without checking for existing ones, so a retry duplicates them.",
      "Sending the welcome email automatically instead of creating a draft.",
      "Typing Yes in the Approved column instead of TRUE or a ticked checkbox.",
    ],
    limitations: [
      "The script does not share the folder with the new hire: sharing is left to a person, because it changes who can see the files.",
      "Tasks go into one shared task list; assigning them to different people needs their own lists or another tool.",
      "If the draft step fails after Gmail created the draft, the next run cannot know; check Gmail Drafts before running again.",
      "In the lesson Drive, Docs, Tasks and Gmail are simulated; nothing is created in your account.",
    ],
  },
  requirements: [
    "checkEmployees(): writes Ready to onboard, Waiting for approval or Fix: <problem> for every row that is not complete, and creates nothing.",
    "onboardApproved(): only rows whose Approved cell is TRUE and whose data is valid are onboarded; Complete rows are skipped.",
    "Each step (folder, welcome document, tasks, welcome email draft) runs only when its column is empty and writes its result before the next step.",
    "Tasks carry the key Onboarding <ID>: <task> in their notes and are never added twice; due dates count from the start date.",
    "A failure writes Stopped at <step>: <message> and keeps the finished steps; every step is added to the Audit Log; nothing is sent.",
  ],
  entry: "onboardApproved",
  functions: [
    { name: "onboardApproved", label: "Onboard approved employees", file: "Code.gs" },
    { name: "checkEmployees", label: "Check new hires (creates nothing)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Onboarding menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupOnboarding", label: "Create the practice folder, template, task list and sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Checks, the four onboarding steps, tasks and audit" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (nothing is created)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: practice folder, template, task list and sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and the Tasks advanced service", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Employees",
  outputSheet: "Employees",
  datasets: {
    sample: ds("Sample (five employees: approved, waiting, a typo, complete and one stopped at tasks)", SAMPLE),
    larger: ds("Larger (adds a hire without a manager, one without a role and a start date typed as text)", LARGER),
    invalid: ds("Invalid (Settings points to a task list that no longer exists)", SAMPLE, BAD_SET),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Employees after onboardApproved", dataset: "sample", run: "onboardApproved", table: E_AFTER, expect: [E_CHECK] },
    { label: "Audit Log after onboardApproved", dataset: "sample", run: "onboardApproved", table: A_AFTER, expect: [A_CHECK] },
    { label: "Execution log of onboardApproved", dataset: "sample", run: "onboardApproved", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Employees (ID | Name | Email | Role | Manager | Start Date | Approved | Status | Folder ID | Doc ID | Tasks | Draft ID)", "Checklist (Task | Days from start)", "Audit Log (Time | Employee ID | Event | Detail)"],
    values: [{ key: "Company", value: "Northwind Trading", note: "Settings: used in the document and the email" }, { key: "HR Contact", value: "Priya Nair, People Team", note: "Settings: signs the welcome email" }, { key: "Task List ID", value: "list-onboarding", note: "Settings: the Google Tasks list for onboarding tasks" }],
    scriptProperties: [],
    folderIds: [{ key: "Parent Folder ID", note: "Settings: the folder that holds one folder per employee (from the folder's address)." }],
    templateIds: [{ key: "Welcome Template ID", note: "Settings: a Google Doc with {{Name}}, {{Role}}, {{Manager}}, {{Start Date}}, {{Company}} and {{HR Contact}}." }],
    api: "Google Tasks API (advanced service, v1) for tasks; DriveApp, DocumentApp and GmailApp drafts.",
  },
  architecture: {
    stages: [
      { id: "check", label: "Check the row", kind: "process", highlight: "h1", input: "Employees row", output: "Problem or \"\"", methods: ["RegExp.test()"], text: "Approval and data first.", errors: "Fix: invalid email" },
      { id: "folder", label: "Folder and document", kind: "output", highlight: "h2", input: "Approved, valid row", output: "Folder ID, Doc ID", methods: ["Folder.createFolder()", "File.makeCopy()"], text: "Each result is written at once.", errors: "Stopped at folder" },
      { id: "fill", label: "Fill the welcome pack", kind: "process", highlight: "h5", input: "Copied document", output: "Personal welcome pack", methods: ["Body.replaceText()"], text: "{{placeholders}} from the row.", errors: "" },
      { id: "tasks", label: "Add missing tasks", kind: "output", highlight: "h3", input: "Checklist + existing tasks", output: "New tasks", methods: ["Tasks.Tasks.list()", "Tasks.Tasks.insert()"], text: "A key per task prevents duplicates.", errors: "Stopped at tasks" },
      { id: "draft", label: "Welcome draft and status", kind: "output", highlight: "h4", input: "Finished steps", output: "Draft ID, Complete", methods: ["GmailApp.createDraft()"], text: "Never sent.", errors: "Stopped at welcome email draft" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Check before creating anything", file: "Code.gs", start: "function checkEmployee_(r) {", end: "return \"start date is not a date\";",
      explain: "The first problem found is returned as a short phrase: a missing name, an email that does not look like one, a missing role or a start date that is not a real date. An empty string means the row is ready.",
      why: "Every resource created for a bad row has to be found and cleaned up later. Checking first is cheaper than undoing.",
      input: "keiko.sato(at)example.com", output: "\"invalid email\" → Status Fix: invalid email",
      methods: ["RegExp.prototype.test()"], concepts: ["validation", "fail early"],
      risks: "A check that only looks for @ would accept addresses with spaces.",
      modify: "Require a manager (Exercise 2)." },
    { id: "h2", title: "Steps that remember what they did", file: "Code.gs", start: "function onboardOne_(ss, sh, row, r, settings, checklist) {", end: "audit_(ss, id, \"Document created\", copy.getName());",
      explain: "Each step first looks at its own column. Only an empty column means the step still has to run; its result (a folder ID, a document ID) is written to the sheet immediately, before the next step starts.",
      why: "When a later step fails, the sheet already says which steps are finished, so the next run continues from there instead of creating a second folder.",
      input: "E-105: Folder ID and Doc ID filled", output: "Folder and document reused; the run continues at tasks",
      methods: ["Folder.createFolder()", "File.makeCopy()", "Range.setValue()"], concepts: ["resumable workflow", "idempotency"],
      risks: "Writing all IDs at the end loses them when a later step fails.",
      modify: "Name folders by start date first (for sorting)." },
    { id: "h3", title: "A key in every task", file: "Code.gs", start: "function addTasks_(listId, id, r, checklist) {", end: "Tasks.Tasks.insert({ title: c.task",
      explain: "The script reads the list's tasks once, then builds a key such as Onboarding E-105: Prepare laptop and accounts for each checklist item. Items whose key is already in a task's notes are skipped; the rest are inserted with that key and a due date.",
      why: "A task created just before a failure would otherwise be created again on the next run. The key makes the step safe to repeat.",
      input: "E-105 already has Prepare laptop and accounts", output: "3 new of 4",
      methods: ["Tasks.Tasks.list()", "Tasks.Tasks.insert()"], concepts: ["deduplication key", "idempotency"],
      risks: "Using the title as the key breaks when someone renames a task (Investigation 2 removes the check).",
      modify: "Add a checklist row (Experiment 3)." },
    { id: "h4", title: "A draft, then Complete — or a clear stop", file: "Code.gs", start: "    step = \"welcome email draft\";", end: ".setValue(\"Stopped at \" + step",
      explain: "The last step creates the welcome email as a draft and stores its ID. Only then is the row marked Complete. Any error writes Stopped at <step> with the message and keeps everything finished so far.",
      why: "The status tells a person exactly what happened and what to do: fix the cause and run again.",
      input: "Task list not found", output: "Stopped at tasks: … Fix it and run again; finished steps are kept.",
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()"], concepts: ["error reporting", "no automatic retry"],
      risks: "Marking Complete before the draft is created would hide a failed draft.",
      modify: "List the open items (Exercise 3)." },
    { id: "h5", title: "Fill the welcome pack", file: "Code.gs", start: "function fillWelcome_(doc, r, settings) {", end: "forEach(k => body.replaceText(",
      explain: "Each {{placeholder}} in the copied document is replaced with the employee's value. A missing manager becomes \"your manager\" so the pack never shows an empty line.",
      why: "The template stays editable by HR without touching code.",
      input: "{{Name}}, {{Start Date}}", output: "Ana Silva, Monday 23 March 2026",
      methods: ["Body.replaceText()"], concepts: ["templates"],
      risks: "replaceText() takes a regular expression, so the braces must be escaped.",
      modify: "Remove the manager (Experiment 5)." },
  ],
  buildSteps: [
    { title: "Look at the data", action: "Open Settings, Employees and Checklist.", control: "Data tab", data: "Five employees, four checklist items.", expected: "Who is approved?", explain: "E-101, E-103, E-104 and E-105.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Employees", "G2", true)] } },
    { title: "Check the rows", action: "Write checkEmployee_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: CHECK_LOG, explain: "Nothing is created yet.", checkpoint: { label: "Rows are checked without creating anything", cases: [{ dataset: "sample", run: "checkEmployees", expect: [C("Employees", "H2", "Ready to onboard"), C("Employees", "H4", "Fix: invalid email"), { type: "log", equals: CHECK_LOG }] }] } },
    { title: "Run the steps", action: "Write onboardOne_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Ana has a folder, a welcome pack and a draft.", explain: "Each result is written before the next step.", checkpoint: { label: "Folder, document and draft are created once", cases: [{ dataset: "sample", run: "onboardApproved", expect: [C("Employees", "H2", "Complete"), { type: "folderExists", folder: "E-101 Ana Silva", parent: "Onboarding" }, { type: "docText", doc: "Welcome pack - Ana Silva", includes: "Welcome to Northwind Trading, Ana Silva!" }, { type: "draft", to: "ana.silva@example.com", includes: "Monday 23 March 2026" }] }] } },
    { title: "Add tasks once", action: "Write addTasks_(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Four tasks for Ana, three more for Maya.", explain: "The key prevents duplicates.", checkpoint: { label: "Tasks are added without duplicates", cases: [{ dataset: "sample", run: "onboardApproved", expect: [{ type: "taskCount", titleIncludes: "(Ana Silva)", count: 4 }, { type: "task", title: "30-day check-in (Ana Silva)", due: "2026-04-22" }, { type: "taskCount", titleIncludes: "(Maya Chen)", count: 4 }, A_CHECK] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Approve Ben", start: "sample", predict: { question: "Ben's Approved cell is set to TRUE. How many employees are onboarded?", choices: ["2", "3", "4"], answer: "3" }, change: "Set E-102's Approved (Employees G3) to TRUE.", ops: [{ op: "setCell", sheet: "Employees", a1: "G3", value: true }], run: "onboardApproved", expected: "Ben is Complete and has a welcome draft.", expect: [C("Employees", "H3", "Complete"), { type: "draftCount", to: "ben.okafor@example.com", count: 1 }, { type: "log", includes: "Onboarded 3 employee(s)" }], explain: "Approval is the only switch that creates anything." },
    { id: "e2", title: "Fix Keiko's email", start: "sample", predict: { question: "Keiko's email is corrected. What is her status after the run?", choices: ["Complete", "Fix: invalid email", "Waiting for approval"], answer: "Complete" }, change: "Set Employees C4 to keiko.sato@example.com.", ops: [{ op: "setCell", sheet: "Employees", a1: "C4", value: "keiko.sato@example.com" }], run: "onboardApproved", expected: "Keiko is onboarded.", expect: [C("Employees", "H4", "Complete"), { type: "draftCount", to: "keiko.sato@example.com", count: 1 }], explain: "Fixing the data is all it takes; the next run picks the row up." },
    { id: "e3", title: "A new checklist item", start: "sample", predict: { question: "Meet your buddy (1 day after the start) is added to the Checklist. When is Ana's task due?", choices: ["2026-03-24", "2026-03-23", "2026-03-17"], answer: "2026-03-24" }, change: "Add Meet your buddy | 1 to the Checklist.", ops: [{ op: "appendRow", sheet: "Checklist", row: ["Meet your buddy", 1] }], run: "onboardApproved", expected: "Ana gets five tasks; Maya gets four new.", expect: [{ type: "task", title: "Meet your buddy (Ana Silva)", due: "2026-03-24" }, C("Employees", "K2", "5 tasks"), { type: "taskCount", titleIncludes: "(Maya Chen)", count: 5 }], explain: "The checklist is data, so HR changes it without touching code." },
    { id: "e4", title: "A wrong task list", start: "sample", predict: { question: "Task List ID points to a list that does not exist. What happens to Ana?", choices: ["Folder and document are kept; she stops at tasks", "Nothing is created", "Everything is created except tasks, and she is Complete"], answer: "Folder and document are kept; she stops at tasks" }, change: "Set Settings B6 to list-old.", ops: [{ op: "setCell", sheet: "Settings", a1: "B6", value: "list-old" }], run: "onboardApproved", expected: "Both approved employees stop at tasks; no new drafts.", expect: [C("Employees", "H2", STOP_TEXT), { type: "log", includes: "2 stopped" }, { type: "draftCount", count: 1 }], explain: "Fix the setting and run again: Ana continues at tasks with her folder and pack kept." },
    { id: "e5", title: "No manager yet", start: "sample", predict: { question: "Ana's Manager is cleared. What does her welcome pack say?", choices: ["Manager: your manager", "Manager: ", "Manager: {{Manager}}"], answer: "Manager: your manager" }, change: "Clear Employees E2.", ops: [{ op: "setCell", sheet: "Employees", a1: "E2", value: "" }], run: "onboardApproved", expected: "The pack says your manager; the email leaves the manager out.", expect: [{ type: "docText", doc: "Welcome pack - Ana Silva", includes: "Manager: your manager" }, { type: "draft", to: "ana.silva@example.com", includes: "You will join as Data Analyst.\n" }], explain: "Optional fields need a sensible default in every output." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain what the workflow did.", instructions: "Run Onboard approved employees, read Employees, the Audit Log and the Tasks tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count Complete rows that changed.", "Read the Status column.", "Read the Audit Log detail for E-105."], verify: { answers: [{ q: "How many employees were onboarded in this run?", accept: ["2", "two"] }, { q: "Which employee must fix their data?", accept: ["E-103", "e-103", "Keiko", "Keiko Sato"] }, { q: "How many tasks were added for Maya?", accept: ["3", "three"] }] }, solution: { text: "2; E-103 (Keiko Sato); 3." }, explanation: "The sheet and the log tell the whole story." },
    { id: "x2", kind: "modify", title: "A manager is required", objective: "Add a validation rule.", instructions: "In checkEmployee_(), after the role check, return \"missing manager\" when Manager is empty.", starter: { dataset: "larger", code: "solution" }, expected: "E-106 Fix: missing manager; Ana is still onboarded.", hints: ["EC.manager is the column.", "String(...).trim().", "Keep the order: name, email, role, manager, date."], verify: { cases: [{ dataset: "larger", run: "onboardApproved", expect: [C("Employees", "H7", "Fix: missing manager"), C("Employees", "H2", "Complete")] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!String(r[EC.role]).trim()) return \"missing role\";\n", replace: "  if (!String(r[EC.role]).trim()) return \"missing role\";\n  if (!String(r[EC.manager]).trim()) return \"missing manager\";\n" }] }, explanation: "Rules live in one function, so adding one is one line." },
    { id: "x3", kind: "build", title: "Open items", objective: "Help HR see what is left.", instructions: "Add openItems(): after the sample onboarding it logs Open: E-102 Waiting for approval; E-103 Fix: invalid email", starter: { dataset: "sample", code: "solution" }, expected: "Open: E-102 Waiting for approval; E-103 Fix: invalid email", hints: ["Skip rows without an ID and Complete rows.", "ID + \" \" + Status.", "join(\"; \")."], verify: { cases: [{ dataset: "sample", runs: ["onboardApproved", "openItems"], expect: [{ type: "log", equals: "Open: E-102 Waiting for approval; E-103 Fix: invalid email" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Appends one line to the Audit Log. */", replace: OPEN_FN + "\n\n/** Appends one line to the Audit Log. */" }] }, explanation: "A to-do list for people, built from the same sheet." },
    { id: "x4", kind: "test", title: "Test the role rule", objective: "Protect a validation rule.", instructions: "Add a test: a row without a role gives \"missing role\". Verify runs your tests on the real code and on a version without the role check.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["checkEmployee_(row(\"Lena Fischer\", \"lena@example.com\", \"\", start)).", "Compare with \"missing role\".", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (!String(r[EC.role]).trim()) return \"missing role\";\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a missing role check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"due dates count from the start date\"", replace: "    test_(\"a missing role is reported\", () => {\n      assertEqual_(checkEmployee_(row(\"Lena Fischer\", \"lena@example.com\", \"\", start)), \"missing role\");\n    }),\n    test_(\"due dates count from the start date\"" }] }, explanation: "Each rule gets a test, so nobody removes it by accident." },
    { id: "x5", kind: "extend", title: "Start dates in the past", objective: "Refuse late onboarding.", instructions: "In checkEmployee_(), return \"start date has passed\" when the start date is before today (midnight).", starter: { dataset: "sample", code: "solution" }, expected: "A start date of 10 March 2026 gives Fix: start date has passed.", hints: ["const today = new Date(); today.setHours(0, 0, 0, 0);", "Compare after the date-type check.", "Complete rows are skipped anyway."], verify: { cases: [{ dataset: "sample", run: "onboardApproved", ops: [{ op: "setCell", sheet: "Employees", a1: "F2", value: "2026-03-10" }], expect: [C("Employees", "H2", "Fix: start date has passed"), { type: "draftCount", to: "ana.silva@example.com", count: 0 }] }, { dataset: "sample", run: "onboardApproved", expect: [{ type: "log", equals: LOG1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return \"start date is not a date\";\n", replace: "  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return \"start date is not a date\";\n  const today = new Date();\n  today.setHours(0, 0, 0, 0);\n  if (r[EC.start] < today) return \"start date has passed\";\n" }] }, explanation: "A business rule written as code is checked every time." },
  ],
  investigations: [
    { id: "d1", title: "Stuck at tasks", scenario: "Ana and Maya both show Stopped at tasks this morning, although their folders and welcome packs exist.", start: "invalid", expected: "Complete", actual: STOP_TEXT, symptoms: ["The folder and document steps worked", "Both stopped at the same step", "The message says Not Found (task list list-old)"], objective: "Find the cause and finish onboarding without duplicates.", hints: ["Read Settings.", "Which list does the Tasks tab show?", "What does the next run do with finished steps?"], cause: { question: "What is the cause?", options: ["Task List ID in Settings points to a list that no longer exists", "The Tasks service is turned off", "Maya's data is invalid", "The template is missing"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B6", value: "list-onboarding" }] }, verify: { cases: [{ useCurrentState: true, run: "onboardApproved", expect: [{ type: "log", equals: LOG1 }, { type: "taskCount", titleIncludes: "(Maya Chen)", count: 4 }] }] }, explanation: "Correct the setting and run again: the stored IDs mean the folder and pack are reused and only the missing steps run.", prevention: "Check settings at the start of a run, or keep the list ID in a dropdown." },
    { id: "d2", title: "Two laptop tasks for Maya", scenario: "Maya's task list shows Prepare laptop and accounts twice after her onboarding finished.", start: "sample", patches: [{ file: "Code.gs", find: "    if (existing.indexOf(key) >= 0) return;\n", replace: "" }], expected: "3 new of 4", actual: "4 new of 4", symptoms: ["Her first run stopped after creating one task", "The rerun created all four", "Ana is fine"], objective: "Find why an existing task was not recognized.", hints: ["Read addTasks_().", "What is existing used for?", "Look at the notes of Maya's tasks."], cause: { question: "What is the cause?", options: ["The check for an existing key was removed, so every checklist item is inserted again", "Tasks duplicates tasks", "The checklist has the item twice", "Maya was approved twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "onboardApproved", expect: [{ type: "taskCount", titleIncludes: "(Maya Chen)", count: 4 }, { type: "log", equals: LOG1 }] }] }, explanation: "A key stored in each task turns a retry into a no-op for what already exists.", prevention: "Test a rerun after a partial failure." },
    { id: "d3", title: "Approved, but still waiting", scenario: "HR approved Ben this morning, but his status still says Waiting for approval.", start: "sample", ops: [{ op: "setCell", sheet: "Employees", a1: "G3", value: "Yes" }], expected: "Complete", actual: "Waiting for approval", symptoms: ["G3 shows Yes", "Other approved rows show TRUE", "No error"], objective: "Find why the approval is not recognized.", hints: ["Compare G3 with G2.", "What does the code compare Approved with?", "Is Yes the same as TRUE?"], cause: { question: "What is the cause?", options: ["Approved holds the text Yes, and only TRUE (a ticked checkbox) counts as approved", "Ben's email is invalid", "Ben's start date is wrong", "The menu was not used"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Employees", a1: "G3", value: true }] }, verify: { cases: [{ useCurrentState: true, run: "onboardApproved", expect: [C("Employees", "H3", "Complete")] }] }, explanation: "A strict check (=== true) is safer than guessing what Yes, Y or OK mean; a checkbox makes the right value easy to enter.", prevention: "Use Insert → Checkbox for the Approved column." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is every result written to the sheet as soon as its step finishes?", options: ["So a run that stops later can resume without creating anything twice", "Sheets is faster that way", "Apps Script requires it", "To save quota"], answer: 0, explain: "Resumable steps.", misconception: "Writing at the end loses track after a failure.", codeRef: "h2", concept: "Resumable workflow" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the welcome email a draft?", options: ["A person reviews and sends it; the script never sends email", "Drafts are faster", "createDraft is the only Gmail method", "To avoid the Gmail scope"], answer: 0, explain: "Human approval for outgoing messages.", misconception: "Automation can prepare; people send.", codeRef: "h4", concept: "Human in the loop" },
    { id: "q3", category: "method", type: "mc", q: "Which call copies the template into the employee's folder?", options: ["template.makeCopy(name, folder)", "folder.addFile(template)", "DocumentApp.copy(template)", "template.moveTo(folder)"], answer: 0, explain: "makeCopy(name, destination).", misconception: "moveTo would move the template itself.", codeRef: "h2", concept: "Drive" },
    { id: "q4", category: "method", type: "mc", q: "What due value does the script send for a start of 23 March and -3 days?", options: ["2026-03-20T00:00:00.000Z", "2026-03-20", "20/03/2026", "a Date object"], answer: 0, explain: "The Tasks API stores the date part of an RFC 3339 timestamp.", misconception: "The time part is ignored by Tasks.", codeRef: "h3", concept: "Tasks due dates" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample is onboarded twice. How many drafts exist after the second run?", answer: "3", accept: ["3", "three"], explain: "r-0031 plus Ana's and Maya's; Complete rows are skipped.", misconception: "Not 5.", codeRef: "h4", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "Maya already has 1 of the 4 checklist tasks. How many are added?", answer: "3", accept: ["3", "three"], explain: "Her key is found for the first item.", misconception: "Not 4.", codeRef: "h3", concept: "Deduplication" },
    { id: "q7", category: "debugging", type: "mc", q: "Status says Stopped at welcome email draft: … What should HR check before running again?", options: ["Gmail Drafts: the draft may exist even though an error came back", "Nothing; just run again", "Delete the folder", "Untick Approved"], answer: 0, explain: "An error does not prove nothing happened.", misconception: "Blind retries duplicate side effects.", codeRef: "h4", concept: "Retries" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does checkEmployees() exist next to onboardApproved()?", options: ["To preview problems without creating anything", "To send emails", "Because menus need two items", "To create tasks faster"], answer: 0, explain: "Preview before acting.", misconception: "A dry run builds trust.", codeRef: "h1", concept: "Preview" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the task key: const key = \"Onboarding \" + id + \": \" + __;", answer: "c.task", accept: ["c.task"], explain: "Employee ID plus checklist item.", misconception: "The title alone could change.", codeRef: "h3", concept: "Keys" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another process in your work that could use approval, resumable steps and an audit log.", answer: "For example offboarding: when HR approves a leaving date, create a handover document, tasks for IT and the manager, and a farewell email draft, each step stored so a failure can resume.", rubric: ["Approval switch", "Steps with stored results", "Duplicate prevention", "Audit log"], explain: "The same pattern fits many processes.", misconception: "One big function is hard to resume.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "employee onboarding workflow", focus: "how approval, validation, resumable steps and task keys fit together",
    planVars: { PROCESS: "onboarding new employees from an HR sheet" },
    planTask: "I want a Google Apps Script for {{PROCESS}}: for approved rows create a Drive folder, a welcome document from a template, Google Tasks with due dates and a welcome email draft, safely resumable after a failure.",
    modifyVars: { FEATURES: "A required manager; a buddy assignment task; an open-items report" },
    modifyTask: "Add these features: {{FEATURES}}. Keep approval as the only trigger, one column per step, task keys, drafts only and the audit log.",
    modifyTitle: "Grow the onboarding workflow", modifyWhen: "When HR asks for more steps.",
    symptom: "A new hire got two folders after a failed run",
    constraints: "Only Approved = TRUE rows; validate first; write each step's result at once; task keys in notes; drafts only, never send; audit log; no sharing changes",
  }),
  tests: [
    { id: "t1", name: "The sample is onboarded", kind: "local", dataset: "sample", run: "onboardApproved", expect: [E_CHECK, A_CHECK, { type: "log", equals: LOG1 }, { type: "draftCount", count: 3 }, { type: "noSend" }], explain: "Two complete, two only marked, one skipped." },
    { id: "t2", name: "A second run creates nothing", kind: "local", dataset: "sample", runs: ["onboardApproved", "onboardApproved"], expect: [{ type: "log", equals: LOG2 }, { type: "draftCount", count: 3 }, { type: "taskCount", list: "Onboarding", count: 12 }, { type: "folderCount", parent: "Onboarding", count: 3 }], explain: "Complete rows are skipped." },
    { id: "t3", name: "Checking creates nothing", kind: "local", dataset: "sample", run: "checkEmployees", expect: [{ type: "log", equals: CHECK_LOG }, { type: "driveUnchanged" }, { type: "tasksUnchanged" }, { type: "draftCount", count: 1 }, C("Employees", "H6", STOPPED_105)], explain: "A preview; a Stopped status is kept." },
    { id: "t4", name: "A missing task list stops at tasks and keeps earlier steps", kind: "local", dataset: "invalid", run: "onboardApproved", expect: [C("Employees", "H2", STOP_TEXT), C("Employees", "I2", "virtual-folder-0001"), C("Employees", "J2", "virtual-doc-0002"), { type: "draftCount", count: 1 }], explain: "No draft before tasks succeed." },
    { id: "t5", name: "Larger: three different problems", kind: "local", dataset: "larger", run: "onboardApproved", expect: [{ type: "log", includes: "Onboarded 3 employee(s); 0 stopped, 1 waiting for approval, 3 to fix" }, C("Employees", "H8", "Fix: missing role"), C("Employees", "H9", "Fix: start date is not a date"), { type: "docText", doc: "Welcome pack - Dev Patel", includes: "Manager: your manager" }], explain: "Each problem is named." },
    { id: "t6", name: "Tasks are due relative to the start date", kind: "local", dataset: "sample", run: "onboardApproved", expect: [{ type: "task", title: "Prepare laptop and accounts (Ana Silva)", due: "2026-03-20", notesIncludes: "Onboarding E-101: Prepare laptop and accounts" }, { type: "task", title: "30-day check-in (Maya Chen)", due: "2026-05-06" }], explain: "Due dates and keys." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without side effects." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupOnboarding", "onOpen"], expect: [{ type: "menu", name: "Onboarding", items: MENU }, C("Employees", "A2", "E-1"), { type: "sheetExists", sheet: "Audit Log" }, { type: "folderExists", folder: "Onboarding (practice)" }], explain: "Setup creates practice resources only." },
    { id: "t9", name: "The real workflow", kind: "manual", manual: "In a test spreadsheet add the Tasks service and run setupOnboarding. Set E-1's Approved to TRUE and run onboardApproved: a folder with a welcome pack appears in Onboarding (practice), three tasks in the practice task list and a draft to yourself in Gmail Drafts; nothing in Sent. Run it again: nothing new is created.", explain: "Checked with real Drive, Tasks and Gmail." },
  ],
  extension: {
    title: "Offboarding",
    brief: "Add an Offboarding sheet: when a leaving date is approved, create a handover document in the employee's folder, offboarding tasks and a farewell email draft to the team, with the same resumable steps.",
    requirements: ["Reuse the employee's Folder ID.", "Separate task keys (Offboarding <ID>: <task>).", "Nothing is deleted or unshared automatically."],
    acceptance: ["A second run creates nothing new.", "A failure stops at the right step and resumes.", "All existing tests pass."],
    hints: ["Copy onboardOne_() and change the steps.", "Keep a separate checklist sheet.", "Log every step."],
  },
  reflection: ["Which steps in your onboarding are still manual?", "Who should approve a new hire in your organization?", "What would you check before creating anything?", "Who reads the Audit Log?", "Which steps must never be automated?"],
  reliability: {
    runTwice: "Complete rows are skipped and each step runs only when its column is empty; tasks are matched by key, so a second run creates nothing.",
    missingData: "Rows without an ID are ignored; a missing name, invalid email, missing role or a start date that is not a date gives Fix: …; a missing manager becomes \"your manager\"; missing settings stop the run with Missing setting: ….",
    serviceFails: "Any failure in a step writes Stopped at <step>: <message> and keeps the finished steps; other employees continue. Nothing is retried automatically; the next run resumes. If the draft step fails, check Gmail Drafts first.",
    permissions: "The current spreadsheet, Google Drive (folders and copies), Google Docs (filling the copy), Google Tasks (the advanced service) and Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts).",
    resources: "Creates one folder and one document per employee inside the parent folder, tasks in the onboarding list and one Gmail draft each; writes Employees H–L and appends to the Audit Log. It never shares, moves or deletes files and never sends email.",
    recovery: "Fix the cause shown in Status and run again. To redo a step, clear its column (and remove what it created). Delete unwanted drafts in Gmail and tasks in Google Tasks by hand.",
  },
  install: workInstall({
    tasks: true, gmail: true, drive: true, docs: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Add the Google Tasks API service, then run setupOnboarding(): it creates a practice folder, a welcome template, a practice task list and the four sheets with one practice employee using your own address. Make the Approved column checkboxes (Insert → Checkbox).",
    run: "onboardApproved (or Onboarding → Onboard approved employees after reloading). Use checkEmployees first to preview.",
    verify: "The practice employee is Complete; the folder holds a filled welcome pack; the task list has three tasks; Gmail Drafts has one welcome draft and Sent is empty; a second run creates nothing.",
    troubleshoot: [{ problem: "Missing setting: Task List ID", fix: "Fill in the Settings sheet; setupOnboarding writes the practice IDs for you." }, { problem: "Stopped at …", fix: "Read the message, fix the cause and run again; finished steps are kept." }],
    reset: "Delete the practice folder, the practice task list and the practice draft, then delete the four sheets.",
    resourceIds: "Parent Folder ID, Welcome Template ID and Task List ID on the Settings sheet (setupOnboarding fills them).",
  }),
  recording: {
    hook: "In this lesson we'll onboard new employees from a sheet: folder, welcome pack, tasks and a welcome email draft, only for approved hires, and safe to run again after a failure.",
    objectives: ["Approval first", "Resumable steps", "Task keys", "Drafts and audit"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "The same hour of work for every hire.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The employees", show: "Employees.", click: "Run tab → Employees", type: "", highlight: "h1", explain: "Approved, waiting, a typo, complete, stopped.", expected: "The sheet.", action: { tab: "run", sheet: "Employees" } },
      { title: "Onboard", show: "Run tab.", click: "Function menu → Onboard approved employees → Run", type: "", highlight: "h2", explain: "Ana is created; Maya resumes.", expected: "Statuses and IDs.", action: { tab: "run", run: "onboardApproved", sheet: "Employees" } },
      { title: "Resumable steps", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Each result is written at once.", expected: "onboardOne_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Task keys", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "3 new of 4 for Maya.", expected: "addTasks_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "A failure", show: "Experiment 4.", click: "Experiments → A wrong task list", type: "", highlight: "h4", explain: "Stopped at tasks, steps kept.", expected: "The status.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Two laptop tasks for Maya", type: "", highlight: "h3", explain: "The missing key check.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the onboarding workflow", type: "", highlight: "", explain: "More steps, same pattern.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Approval decides, each step remembers what it did, and a failure is a pause, not a mess.",
    optional: "Show the larger dataset: a hire without a manager and two rows with data problems.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add the Google Tasks API service.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupOnboarding, tick Approved for E-1, then onboardApproved.", "Open the folder, Google Tasks and Gmail Drafts."],
  },
  publication: {
    title: "Google Apps Script Employee Onboarding Automation — Folders, Welcome Docs, Google Tasks and Gmail Drafts From a Sheet",
    alt: "Automate Employee Onboarding With Apps Script: Approval, Resumable Steps and an Audit Log",
    thumbnail: "An Employees sheet with arrows to a Drive folder, a welcome doc, a task list and a Gmail draft; text \"Approved → onboarded, once\".",
    chapters: ["Onboarding by hand", "The sheets", "Check before creating", "Resumable steps", "Task keys", "Welcome draft", "A failure and a rerun", "Debug duplicate tasks", "Extend with AI"],
  },
  officialReferences: [
    { label: "Folder.createFolder", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    { label: "File.makeCopy", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
    { label: "Tasks advanced service", url: "https://developers.google.com/apps-script/advanced/tasks" },
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
  ],
  glossary: [
    ["Onboarding", "Everything a new employee needs before and during their first weeks."],
    ["Approval gate", "A field that must be set by a person before automation acts on a record."],
    ["Resumable workflow", "A process that records each finished step, so a rerun continues where it stopped."],
    ["Deduplication key", "A stable value stored with a created item so it can be recognized later."],
    ["Template", "A document with placeholders that is copied and filled for each case."],
    ["Audit log", "A record of what happened, when and to what."],
  ],
};
