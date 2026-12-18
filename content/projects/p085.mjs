// Project 85 — Project Management and Status Reporting System. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-085-project-status-reporting-system/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-085-project-status-reporting-system/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s85.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { weeklyReport: S.weeklyReport, installWeeklyTrigger: S.installWeeklyTrigger });
const STAGE3 = stubFunctions(SRC, { installWeeklyTrigger: S.installWeeklyTrigger });

const D = (iso) => ({ __date: iso });
const NOON = (md) => D("2026-" + md + "T16:00:00.000Z");
const P_HEAD = ["ID", "Project", "Owner", "Due", "Status", "Done %", "Next Milestone", "Next Due", "Overdue", "Health"];
const PRJ = {
  p1: ["P-1", "Website redesign", "Maya Chen", NOON("04-30"), "Active", "", "", "", "", ""],
  p2: ["P-2", "Office move", "Omar Haddad", NOON("03-13"), "Active", "", "", "", "", ""],
  p3: ["P-3", "Payroll system upgrade", "Lena Park", NOON("05-15"), "Active", "", "", "", "", ""],
  p4: ["P-4", "Annual report", "Maya Chen", NOON("03-31"), "Active", "", "", "", "", ""],
  p5: ["P-5", "Partner portal", "Omar Haddad", NOON("06-30"), "On hold", "", "", "", "", ""],
  p6: ["P-6", "Customer survey", "Ana Silva", "", "Active", "", "", "", "", ""],
  p7: ["P-7", "Warehouse audit", "Raj Patel", NOON("04-10"), "Active", "", "", "", "", ""],
};
const M_HEAD = ["Project ID", "Milestone", "Due", "Completed", "Owner"];
const MIL = [
  ["P-1", "Wireframes", NOON("03-06"), NOON("03-05"), "Maya Chen"],
  ["P-1", "Launch", NOON("04-30"), "", "Maya Chen"],
  ["P-1", "Visual design", NOON("03-20"), "", "Ana Silva"],
  ["P-1", "Content ready", NOON("03-27"), "", "Ben Okafor"],
  ["P-1", "Build pages", NOON("04-17"), "", "Ben Okafor"],
  ["P-2", "Sign lease", NOON("02-27"), NOON("02-26"), "Omar Haddad"],
  ["P-2", "Book movers", NOON("03-06"), NOON("03-09"), "Omar Haddad"],
  ["P-2", "Move day", NOON("03-13"), "", "Omar Haddad"],
  ["P-3", "Choose vendor", NOON("03-02"), NOON("03-02"), "Lena Park"],
  ["P-3", "Data migration", NOON("03-11"), "", "Raj Patel"],
  ["P-3", "Testing", NOON("04-15"), "", "Lena Park"],
  ["P-3", "Go-live", NOON("05-15"), "", "Lena Park"],
  ["P-4", "Draft", NOON("03-06"), NOON("03-04"), "Maya Chen"],
  ["P-4", "Review", NOON("03-13"), NOON("03-12"), "Ana Silva"],
  ["P-4", "Print", NOON("03-27"), NOON("03-13"), "Maya Chen"],
  ["P-5", "Requirements", NOON("03-10"), "", "Omar Haddad"],
];
const MIL_MORE = [["P-6", "Questions agreed", NOON("03-18"), "", "Ana Silva"], ["P-9", "Kick-off", NOON("03-17"), "", "Raj Patel"]];
const LOG_HEAD = ["Week", "Document ID", "Created"];
const RLOG = [LOG_HEAD, ["2026-03-09", "doc-report-0309", NOON("03-09")]];
const SET = [["Setting", "Value"], ["Reports Folder ID", "folder-reports"]];
const DRIVE = {
  folders: [{ id: "folder-reports", name: "Status reports" }, { id: "folder-shared", name: "Shared with clients" }],
  files: [{ id: "doc-report-0309", name: "Status report 2026-03-09", parent: "folder-reports", doc: "Status report 2026-03-09\n5 project(s): 2 on track, 1 at risk, 0 overdue, 1 complete, 1 on hold, 0 to check." }],
};
const ds = (label, projects, milestones, settings) => ({ label, sheets: { Settings: settings || SET, Projects: [P_HEAD].concat(projects), Milestones: [M_HEAD].concat(milestones), "Report Log": RLOG }, drive: DRIVE });
const SAMPLE = ["p1", "p2", "p3", "p4", "p5"].map(k => PRJ[k]);
const LARGER = SAMPLE.concat([PRJ.p6, PRJ.p7]);
const BAD_SET = [["Setting", "Value"], ["Reports Folder ID", "folder-old-reports"]];


const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const upd = (k, vals) => PRJ[k].slice(0, 5).concat(vals);
const P_UPD = [P_HEAD,
  upd("p1", [20, "Visual design", NOON("03-20"), 0, "On track"]),
  upd("p2", [67, "Move day", NOON("03-13"), 1, "Overdue"]),
  upd("p3", [25, "Data migration", NOON("03-11"), 1, "At risk"]),
  upd("p4", [100, "", "", 0, "Complete"]),
  upd("p5", [0, "Requirements", NOON("03-10"), 1, "On hold"])];
const LOG_H = "Health updated for 5 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 0 to check.";
const LOG_HL = "Health updated for 7 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 2 to check. 1 milestone row(s) name an unknown project: P-9.";
const LOG_R = "Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent.";
const LOG_R2 = "Status report 2026-03-16 already exists (virtual-doc-0001); nothing was created.";
const ERR_FOLDER = "Reports folder not found: check Reports Folder ID on the Settings sheet. Nothing was created.";
const REPORT = "Status report 2026-03-16";
const DOC_LINES = ["5 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 0 to check.", "Payroll system upgrade\tLena Park\tAt risk\t25%\tData migration (2026-03-11)", "Office move: Move day (due 2026-03-13, Omar Haddad)", "Website redesign: Visual design (due 2026-03-20, Ana Silva)"];
const MENU = ["Update health→updateHealth", "Create weekly report→weeklyReport", "Install weekly trigger→installWeeklyTrigger"];
const ATTN = "Needs attention: P-2 Office move (Overdue, Omar Haddad), P-3 Payroll system upgrade (At risk, Lena Park)";
const ATTN_FN = `/** Logs the projects that are overdue or at risk, with their owners. */
function attentionList() {
  const projects = readProjects_(SpreadsheetApp.getActiveSpreadsheet(), new Date()).projects;
  const list = projects.filter(p => p.health === "Overdue" || p.health === "At risk").map(p => p.id + " " + p.name + " (" + p.health + ", " + p.owner + ")");
  const text = "Needs attention: " + (list.length ? list.join(", ") : "none");
  console.log(text);
  return text;
}`;
const RECENT_FIX = `  const since = dayKey_(addDays_(today, -7));
  const recent = [];
  projects.forEach(p => p.milestones.forEach(m => {
    if (m.completed instanceof Date && dayKey_(m.completed) >= since) recent.push(p.name + ": " + m.name + " (" + dayKey_(m.completed) + ")");
  }));
  section_(body, "Completed in the last 7 days", recent);
  doc.saveAndClose();`;
const TRACE = JSON.stringify([
  ["readProjects_", "5 projects, 16 milestones", "milestones grouped by Project ID"],
  ["P-1 Website redesign", "1 of 5 done; open sorted by due", "20%, next Visual design 20 March"],
  ["P-2 Office move", "project due 13 March < today", "Overdue"],
  ["P-3 Payroll", "Data migration due 11 March, open", "At risk"],
  ["weeklyReport", "week of 2026-03-16 not in Report Log", "folder checked first"],
  ["DocumentApp.create", "summary, table, two lists", "moved to Status reports"],
  ["Report Log", "2026-03-16 → document ID", "a second run creates nothing"],
]);

export default {
  number: 85,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "A project tracker with weekly status reports. Projects and milestones live in two sheets. One function works out each project's progress, next milestone, overdue milestones and a health word (On track, At risk, Overdue, Complete, On hold or Check). Another writes one status report document per week into a Drive folder and records it in a Report Log, so running it again the same week creates nothing. A weekly trigger can do both under a lock. Nothing is shared or sent.",
  problem: "Every Monday someone copies dates from a spreadsheet into a status document, guesses which projects are in trouble and forgets one. The report is late, inconsistent and nobody trusts the colours.",
  audience: "Project managers, team leads and operations staff who report on several projects each week.",
  value: "Health rules everyone can read, the same report every week, and a log that proves which report was produced when.",
  preview: "With the sample data, updating health marks Website redesign On track (20%, next Visual design on 20 March), Office move Overdue, Payroll system upgrade At risk because Data migration slipped, Annual report Complete and Partner portal On hold. The weekly report creates Status report 2026-03-16 in the Status reports folder with a summary, a table, two overdue milestones and one due this week; a second run says the report already exists.",
  prerequisites: ["Project 50 or 83 (Docs reports in Drive).", "Project 69 (triggers and locks).", "Project 10 (summary sheets)."],
  services: ["SpreadsheetApp", "DocumentApp", "DriveApp", "LockService", "ScriptApp (triggers)"],
  learningObjectives: [
    "Join two sheets (projects and milestones) by an ID.",
    "Write health rules whose order is explicit and tested.",
    "Find the next and the overdue milestones by calendar day.",
    "Produce one report per week, keyed by the week's Monday in a log sheet.",
    "Check a resource before creating anything, so a failure leaves nothing half-done.",
    "Run a weekly job from a trigger under a script lock.",
  ],
  concepts: {
    js: [
      { name: "Lookup by ID", text: "byId[id] = project lets each milestone row find its project in one step." },
      { name: "Ordered rules", text: "health_() returns at the first rule that matches, so the order is the policy." },
      { name: "Sorting by day key", text: "open.sort(…) by yyyy-MM-dd puts the next milestone first, whatever the sheet order." },
      { name: "Week keys", text: "mondayKey_() turns any day into the Monday of its week: one key per report." },
      { name: "try … finally", text: "The lock is released even when the report fails." },
    ],
    services: [
      { name: "DocumentApp.create()", text: "A new document with a heading, a table and lists." },
      { name: "File.moveTo()", text: "Puts the report in the Reports folder." },
      { name: "LockService.getScriptLock()", text: "One weekly run at a time." },
      { name: "ScriptApp.newTrigger()", text: "onWeekDay(MONDAY).atHour(7)." },
    ],
    classes: [
      { name: "Projects row", text: "ID | Project | Owner | Due | Status | Done % | Next Milestone | Next Due | Overdue | Health." },
      { name: "Milestones row", text: "Project ID | Milestone | Due | Completed | Owner." },
      { name: "Report Log row", text: "Week | Document ID | Created." },
    ],
    methods: [
      { name: "DocumentApp.create(name)", returns: "Document", params: "String", text: "Creates the report in My Drive.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document-app#create(String)" },
      { name: "Body.appendTable(cells)", returns: "Table", params: "String[][]", text: "The project table.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#appendTable(String[][])" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Files the report.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "tryLock(30000) waits up to 30 seconds.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "ClockTriggerBuilder.onWeekDay(day)", returns: "ClockTriggerBuilder", params: "Weekday", text: "A weekly trigger.", context: "ScriptApp", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday)" },
    ],
    mistakes: [
      "Taking the first open milestone in sheet order instead of the earliest due date.",
      "Checking Overdue before Complete, so finished projects look late.",
      "Creating the document before checking the folder, leaving stray reports in My Drive.",
      "Keying the log by the typed text, which Sheets may turn into a date.",
      "Installing a new trigger every time the menu item is clicked.",
    ],
    limitations: [
      "The report is a snapshot; it does not change when the sheet changes later.",
      "Health rules are simple and date-based; they do not know about effort or budget.",
      "Time-driven triggers run within about an hour of the chosen time.",
      "In the lesson Drive, Docs, locks and triggers are simulated; the lock is always free and the trigger is recorded, not run.",
    ],
  },
  requirements: [
    "updateHealth(): for every project, Done % (rounded), Next Milestone and Next Due (earliest open milestone), Overdue (open milestones due before today) and Health.",
    "Health in this order: On hold; Check: due date missing; Check: no milestones; Complete; Overdue (project due date passed); At risk (any overdue milestone); On track.",
    "weeklyReport(): one document \"Status report <Monday>\" per week in the Reports folder, with a summary, a project table, overdue milestones and milestones due in the next 7 days; recorded in Report Log; a second run that week creates nothing.",
    "The Reports folder is checked before anything is created; a missing folder stops the run with a clear message.",
    "weeklyRun() updates health and creates the report under a script lock; installWeeklyTrigger() installs one Monday trigger. Nothing is shared or sent.",
  ],
  entry: "updateHealth",
  functions: [
    { name: "updateHealth", label: "Update health", file: "Code.gs" },
    { name: "weeklyReport", label: "Create weekly report", file: "Code.gs" },
    { name: "weeklyRun", label: "Weekly run (what the trigger calls)", file: "Code.gs" },
    { name: "installWeeklyTrigger", label: "Install weekly trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Projects menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupProjects", label: "Create the practice folder and sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Health rules, weekly report, lock and trigger" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no documents, no triggers)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: practice folder and sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: Docs, Drive and triggers", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Projects",
  outputSheet: "Projects",
  datasets: {
    sample: ds("Sample (five projects, sixteen milestones, last week's report)", SAMPLE, MIL),
    larger: ds("Larger (adds a project with no due date, one with no milestones and a milestone for an unknown project)", LARGER, MIL.concat(MIL_MORE)),
    invalid: ds("Invalid (Settings points to a reports folder that no longer exists)", SAMPLE, MIL, BAD_SET),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Projects after updateHealth", dataset: "sample", run: "updateHealth", table: P_UPD, expect: [{ type: "sheetValues", sheet: "Projects", values: P_UPD }] },
    { label: "Execution log of weeklyReport", dataset: "sample", run: "weeklyReport", text: LOG_R, expect: [{ type: "log", equals: LOG_R }] },
    { label: "The new report (simulated document)", dataset: "sample", run: "weeklyReport", text: DOC_LINES.join("\n"), expect: [{ type: "docText", doc: REPORT, includes: DOC_LINES }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Projects (ID | Project | Owner | Due | Status | Done % | Next Milestone | Next Due | Overdue | Health)", "Milestones (Project ID | Milestone | Due | Completed | Owner)", "Report Log (Week | Document ID | Created)"],
    values: [{ key: "horizonDays", value: "7", note: "PM: milestones due this soon are listed in the report" }, { key: "reportDay", value: "MONDAY", note: "PM: weekday of the trigger" }, { key: "reportHour", value: "7", note: "PM: hour of the trigger" }],
    scriptProperties: [],
    folderIds: [{ key: "Reports Folder ID", note: "Settings sheet: where weekly reports are filed (setupProjects creates a practice folder)" }],
    api: "None. DocumentApp, DriveApp, LockService and a time-driven trigger.",
  },
  architecture: {
    stages: [
      { id: "join", label: "Join projects and milestones", kind: "data", highlight: "h1", input: "Two sheets", output: "Projects with milestones", methods: ["Range.getValues()"], text: "By Project ID; unknown IDs are reported.", errors: "unknown project" },
      { id: "stats", label: "Progress and dates", kind: "process", highlight: "h2", input: "Milestones", output: "Done %, next, overdue, soon", methods: ["Array.sort()"], text: "By calendar day.", errors: "" },
      { id: "health", label: "Health rules", kind: "process", highlight: "h3", input: "Project and stats", output: "One health word", methods: [], text: "First matching rule wins.", errors: "Check: …" },
      { id: "report", label: "One report per week", kind: "output", highlight: "h4", input: "Week key", output: "Status report document", methods: ["DocumentApp.create()", "File.moveTo()"], text: "Log first, folder checked first.", errors: "Reports folder not found" },
      { id: "run", label: "Weekly run", kind: "control", highlight: "h5", input: "Trigger", output: "Health and report", methods: ["LockService.getScriptLock()", "ScriptApp.newTrigger()"], text: "One run at a time.", errors: "skipped when locked" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Join two sheets by ID", file: "Code.gs", start: "function readProjects_(ss, today) {", end: "    byId[id].milestones.push({ name: r[MC.name], due: r[MC.due], completed: r[MC.completed], owner: r[MC.owner] });",
      explain: "Projects are read first and indexed by ID. Each milestone row then finds its project with byId[id]. A milestone that names an unknown project is collected and reported instead of silently dropped.",
      why: "Two simple sheets are easier to edit than one sheet with milestones squeezed into cells.",
      input: "Milestone P-9 Kick-off", output: "reported: 1 milestone row names an unknown project",
      methods: ["Range.getValues()"], concepts: ["lookup tables", "joins"],
      risks: "A typo in Project ID would otherwise make a milestone vanish from every report.",
      modify: "List projects that need attention (Exercise 3)." },
    { id: "h2", title: "Next, overdue and soon by calendar day", file: "Code.gs", start: "function stats_(milestones, today) {", end: "    soon: open.filter(m => dayKey_(m.due) >= todayKey && dayKey_(m.due) <= soonKey),",
      explain: "Open milestones are those without a completed date. They are sorted by due day so the first is the next milestone. Overdue means due before today; soon means due today up to horizonDays ahead.",
      why: "Status reports are about days, not hours; day keys make the comparison exact in the script's time zone.",
      input: "P-1: Launch listed before Visual design", output: "next Visual design (20 March)",
      methods: ["Array.sort()", "Array.filter()"], concepts: ["day keys", "derived data"],
      risks: "Without the sort the next milestone depends on row order (Investigation 3).",
      modify: "Look 14 days ahead (Experiment 4)." },
    { id: "h3", title: "Health rules in a fixed order", file: "Code.gs", start: "function health_(p, s, today) {", end: "  return \"On track\";",
      explain: "Each line is one rule and the first that matches wins: On hold, missing data, Complete, Overdue, At risk, On track. Reading the function top to bottom is reading the policy.",
      why: "When health is a rule list instead of a colour someone picked, everyone agrees on what At risk means.",
      input: "P-3 due 15 May, Data migration overdue", output: "At risk",
      methods: ["Utilities.formatDate()"], concepts: ["rule order", "explicit policy"],
      risks: "Moving Overdue above Complete makes finished projects look late (Exercise 4).",
      modify: "Resume an on-hold project (Experiment 3)." },
    { id: "h4", title: "One report per week, folder checked first", file: "Code.gs", start: "  const week = mondayKey_(today);", end: "  const folder = reportsFolder_(ss);",
      explain: "The week's Monday is the report's key. If Report Log already has it, nothing is created. Otherwise the Reports folder is opened before the document exists, so a bad folder ID stops the run cleanly.",
      why: "A trigger may run twice, and people click menus twice. The log makes the second run harmless; the early folder check makes a failure leave nothing behind.",
      input: "Week 2026-03-16 not in the log", output: "one Status report 2026-03-16",
      methods: ["Range.getValues()", "DriveApp.getFolderById()"], concepts: ["idempotency key", "check before create"],
      risks: "Without the log check every run adds another report (Investigation 2).",
      modify: "Add a Completed section (Exercise 5)." },
    { id: "h5", title: "A weekly run under a lock", file: "Code.gs", start: "function weeklyRun() {", end: "    lock.releaseLock();",
      explain: "The trigger calls weeklyRun(). It takes the script lock, updates health, creates the report and always releases the lock in finally. If another run holds the lock for 30 seconds, this run is skipped and says so.",
      why: "A manual click while the trigger is running must not produce two reports or half-written health columns.",
      input: "Monday 07:00 trigger", output: "health updated, one report",
      methods: ["LockService.getScriptLock()", "Lock.tryLock()", "Lock.releaseLock()"], concepts: ["concurrency", "try … finally"],
      risks: "Forgetting releaseLock() blocks later runs until the script ends.",
      modify: "Report on Fridays (Exercise 2)." },
  ],
  buildSteps: [
    { title: "Look at the projects", action: "Open Projects, Milestones and Report Log.", control: "Data tab", data: "Five projects, sixteen milestones.", expected: "Which project is On hold?", explain: "P-5 Partner portal.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Projects", "E6", "On hold")] } },
    { title: "Progress and health", action: "Write stats_() and health_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: LOG_H, explain: "Rules in order.", checkpoint: { label: "Health is worked out", cases: [{ dataset: "sample", run: "updateHealth", expect: [{ type: "sheetValues", sheet: "Projects", values: P_UPD }, { type: "log", equals: LOG_H }] }] } },
    { title: "The weekly report", action: "Write weeklyReport(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG_R, explain: "One per week.", checkpoint: { label: "One report per week", cases: [{ dataset: "sample", run: "weeklyReport", expect: [{ type: "log", equals: LOG_R }, { type: "docText", doc: REPORT, includes: DOC_LINES }] }, { dataset: "sample", runs: ["weeklyReport", "weeklyReport"], expect: [{ type: "fileCount", folder: "Status reports", count: 2 }] }] } },
    { title: "Run it every week", action: "Write installWeeklyTrigger(); weeklyRun() is given. Click Check Step.", control: "Check Step", code: "@solution", expected: "One Monday trigger.", explain: "Locked and scheduled.", checkpoint: { label: "One weekly trigger", cases: [{ dataset: "sample", runs: ["installWeeklyTrigger", "installWeeklyTrigger"], expect: [{ type: "triggerCount", fn: "weeklyRun", count: 1 }, { type: "trigger", fn: "weeklyRun", everyIncludes: "MONDAY" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "The migration is done", start: "sample", predict: { question: "Data migration is completed on 13 March. What is Payroll system upgrade's health?", choices: ["On track", "At risk", "Complete"], answer: "On track" }, change: "Set Milestones D11 to 2026-03-13.", ops: [{ op: "setCell", sheet: "Milestones", a1: "D11", value: "2026-03-13" }], run: "updateHealth", expected: "P-3 On track, 50%.", expect: [C("Projects", "J4", "On track"), C("Projects", "F4", 50)], explain: "No overdue milestone is left." },
    { id: "e2", title: "A new move date", start: "sample", predict: { question: "Office move's due date moves to 27 March. What is its health?", choices: ["At risk", "On track", "Overdue"], answer: "At risk" }, change: "Set Projects D3 to 2026-03-27.", ops: [{ op: "setCell", sheet: "Projects", a1: "D3", value: "2026-03-27" }], run: "updateHealth", expected: "P-2 At risk: Move day is still overdue.", expect: [C("Projects", "J3", "At risk")], explain: "Moving the project date does not move its milestones." },
    { id: "e3", title: "Back from hold", start: "sample", predict: { question: "Partner portal becomes Active again. What is its health?", choices: ["At risk", "On track", "On hold"], answer: "At risk" }, change: "Set Projects E6 to Active.", ops: [{ op: "setCell", sheet: "Projects", a1: "E6", value: "Active" }], run: "updateHealth", expected: "P-5 At risk: Requirements was due 10 March.", expect: [C("Projects", "J6", "At risk")], explain: "On hold hides problems; resuming shows them." },
    { id: "e4", title: "Look two weeks ahead", start: "sample", predict: { question: "horizonDays becomes 14. How many milestones are due in the report's window?", choices: ["2", "1", "4"], answer: "2" }, change: "Set horizonDays to 14.", patches: [{ file: "Code.gs", find: "  horizonDays: 7,", replace: "  horizonDays: 14," }], run: "weeklyReport", expected: "Visual design and Content ready.", expect: [{ type: "log", includes: "2 due in the next 14 days" }], explain: "One number sets how far the report looks." },
    { id: "e5", title: "This week is already logged", start: "sample", predict: { question: "Someone typed 2026-03-16 over last week's Report Log row. What does the report do?", choices: ["Creates nothing", "Creates a report", "Fails"], answer: "Creates nothing" }, change: "Set Report Log A2 to 2026-03-16.", ops: [{ op: "setCell", sheet: "Report Log", a1: "A2", value: "2026-03-16" }], run: "weeklyReport", expected: "Status report 2026-03-16 already exists (doc-report-0309).", expect: [{ type: "log", includes: "already exists (doc-report-0309)" }], explain: "The log is the key, even when Sheets turned the typed week into a date." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the health", objective: "Explain one run.", instructions: "Run Update health, read the Projects sheet, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at column J.", "Column G is the next milestone.", "Count At risk."], verify: { answers: [{ q: "Which project is Overdue?", accept: ["P-2", "Office move"] }, { q: "What is Website redesign's next milestone?", accept: ["Visual design"] }, { q: "How many projects are At risk?", accept: ["1", "one"] }] }, solution: { text: "P-2 Office move; Visual design; 1." }, explanation: "The rules, not a person, decide the colour." },
    { id: "x2", kind: "modify", title: "Report on Fridays", objective: "Change the schedule.", instructions: "Make the weekly trigger run on Friday instead of Monday, then run Install weekly trigger.", starter: { dataset: "sample", code: "solution" }, expected: "A weeklyRun trigger on FRIDAY.", hints: ["PM.reportDay.", "ScriptApp.WeekDay.FRIDAY.", "Only one trigger is installed."], verify: { cases: [{ dataset: "sample", run: "installWeeklyTrigger", expect: [{ type: "trigger", fn: "weeklyRun", everyIncludes: "FRIDAY" }, { type: "triggerCount", fn: "weeklyRun", count: 1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  reportDay: \"MONDAY\",", replace: "  reportDay: \"FRIDAY\"," }] }, explanation: "Settings belong in one place." },
    { id: "x3", kind: "build", title: "Needs attention", objective: "Answer a manager's question.", instructions: "Add attentionList(): it logs the projects that are Overdue or At risk with their owners: " + ATTN, starter: { dataset: "sample", code: "solution" }, expected: ATTN, hints: ["readProjects_(ss, new Date()).projects.", "Filter on p.health.", "p.id + \" \" + p.name + \" (\" + p.health + \", \" + p.owner + \")\"."], verify: { cases: [{ dataset: "sample", run: "attentionList", expect: [{ type: "log", equals: ATTN }] }] }, solution: { patches: [{ file: "Code.gs", find: "function countHealth_(projects) {", replace: ATTN_FN + "\n\nfunction countHealth_(projects) {" }] }, explanation: "The same data answers a new question." },
    { id: "x4", kind: "test", title: "Complete beats late", objective: "Protect the rule order.", instructions: "Add a test: a project whose due date has passed but whose milestones are all completed is Complete. Verify runs your tests on the real code and on a version that checks Overdue before Complete.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["stats_([ms(\"A\", day(2), day(2))], today) is 100%.", "project(\"Active\", day(10)) is past due.", "Expect \"Complete\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (s.percent === 100) return \"Complete\";\n  if (dayKey_(p.due) < dayKey_(today)) return \"Overdue\";", replace: "  if (dayKey_(p.due) < dayKey_(today)) return \"Overdue\";\n  if (s.percent === 100) return \"Complete\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch the wrong rule order" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"on hold wins over everything\"", replace: "    test_(\"complete beats a passed due date\", () => {\n      assertEqual_(health_(project(\"Active\", day(10)), stats_([ms(\"A\", day(2), day(2))], today), today), \"Complete\");\n    }),\n    test_(\"on hold wins over everything\"" }] }, explanation: "When order is the policy, test the order." },
    { id: "x5", kind: "extend", title: "What got done", objective: "Report progress, not only problems.", instructions: "Add a \"Completed in the last 7 days\" section to the weekly report, after the two lists, with one line per milestone completed since a week ago: <Project>: <Milestone> (<completed day>).", starter: { dataset: "sample", code: "solution" }, expected: "Office move: Book movers (2026-03-09), Annual report: Review (2026-03-12), Annual report: Print (2026-03-13).", hints: ["dayKey_(addDays_(today, -7)).", "p.milestones has completed dates.", "Reuse section_()."], verify: { cases: [{ dataset: "sample", run: "weeklyReport", expect: [{ type: "docText", doc: REPORT, includes: ["Completed in the last 7 days", "Office move: Book movers (2026-03-09)", "Annual report: Print (2026-03-13)"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  doc.saveAndClose();\n  DriveApp.getFileById(doc.getId()).moveTo(folder);", replace: RECENT_FIX + "\n  DriveApp.getFileById(doc.getId()).moveTo(folder);" }] }, explanation: "A report that only lists problems is read less." },
  ],
  investigations: [
    { id: "d1", title: "No report this Monday", scenario: "The weekly run failed this morning with \"Reports folder not found\". Someone reorganized Drive last week.", start: "invalid", expected: LOG_R, actual: ERR_FOLDER, symptoms: ["Health was updated", "No new document anywhere in Drive", "Report Log has no row for this week"], objective: "Find the cause and recover.", hints: ["Read Settings.", "Which folders does the Drive tab show?", "Was anything half-created?"], cause: { question: "What is the cause?", options: ["Reports Folder ID points to a folder that no longer exists", "The trigger is missing", "Docs is down", "The week was already logged"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: "folder-reports" }] }, verify: { cases: [{ useCurrentState: true, run: "weeklyReport", expect: [{ type: "log", equals: LOG_R }] }] }, explanation: "Because the folder is checked first, the failed run left nothing behind and the next run simply works.", prevention: "Check every resource before creating anything." },
    { id: "d2", title: "Three reports for one week", scenario: "The Status reports folder has three copies of this week's report.", start: "sample", patches: [{ file: "Code.gs", find: "  if (done.length) {", replace: "  if (false) {" }], expected: "One report per week", actual: "A new report on every run", symptoms: ["The copies are identical", "Report Log has a row per copy", "Someone clicked the menu after the trigger ran"], objective: "Find why a second run creates another report.", hints: ["Run weeklyReport twice.", "What is the log for?", "Read the line after the filter."], cause: { question: "What is the cause?", options: ["The check on Report Log was disabled, so every run creates a report", "Drive copies files", "The trigger runs three times", "The week key is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["weeklyReport", "weeklyReport"], expect: [{ type: "fileCount", folder: "Status reports", count: 2 }, { type: "log", equals: LOG_R2 }] }] }, explanation: "An idempotency key is only useful if it is checked.", prevention: "Test two runs in a row." },
    { id: "d3", title: "Launch is next?", scenario: "The report says Website redesign's next milestone is Launch on 30 April, but Visual design is due this Friday.", start: "sample", patches: [{ file: "Code.gs", find: "  open.sort((a, b) => dayKey_(a.due) < dayKey_(b.due) ? -1 : 1);\n", replace: "" }], expected: "Visual design (2026-03-20)", actual: "Launch (2026-04-30)", symptoms: ["Launch is listed above Visual design in Milestones", "Other projects look right", "The due dates are correct"], objective: "Find why the next milestone is wrong.", hints: ["Look at the order of P-1's rows.", "How is the next milestone chosen?", "Read stats_()."], cause: { question: "What is the cause?", options: ["Open milestones are not sorted by due day, so the first row wins", "Launch has the wrong date", "The horizon is too short", "Visual design is completed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "updateHealth", expect: [C("Projects", "G2", "Visual design")] }] }, explanation: "Never rely on row order for meaning.", prevention: "Put rows out of order in test data." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is each weekly report recorded in Report Log by its Monday?", options: ["So a second run in the same week creates nothing", "Docs needs it", "To sort the reports", "To share them"], answer: 0, explain: "An idempotency key.", misconception: "Checking by document name alone breaks when someone renames it.", codeRef: "h4", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the folder checked before DocumentApp.create()?", options: ["So a bad folder ID stops the run before anything is created", "It is faster", "Docs requires a folder", "To share the folder"], answer: 0, explain: "Check before create.", misconception: "Failures in the middle leave stray files.", codeRef: "h4", concept: "Failure recovery" },
    { id: "q3", category: "method", type: "mc", q: "Which call installs the Monday trigger?", options: ["ScriptApp.newTrigger(\"weeklyRun\").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create()", "ScriptApp.weekly(\"weeklyRun\")", "Utilities.sleep(604800000)", "LockService.schedule(\"MONDAY\")"], answer: 0, explain: "A time-driven trigger.", misconception: "Scripts do not keep running.", codeRef: "h5", concept: "Triggers" },
    { id: "q4", category: "method", type: "mc", q: "What does lock.tryLock(30000) return when another run holds the lock for 30 seconds?", options: ["false", "It throws at once", "true", "null"], answer: 0, explain: "tryLock returns false; waitLock throws.", misconception: "The run must check the result.", codeRef: "h5", concept: "Locks" },
    { id: "q5", category: "prediction", type: "predict", q: "weeklyReport runs twice on the sample. How many documents are in Status reports?", answer: "2", accept: ["2", "two"], explain: "Last week's and this week's.", misconception: "Not 3.", codeRef: "h4", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "What is Office move's Done %?", answer: "67", accept: ["67", "67%"], explain: "2 of 3, rounded.", misconception: "Not 66.", codeRef: "h2", concept: "Progress" },
    { id: "q7", category: "debugging", type: "mc", q: "A finished project shows Overdue. What is the likely cause?", options: ["Overdue is checked before Complete", "The milestones are wrong", "The lock is busy", "The report already exists"], answer: 0, explain: "Rule order.", misconception: "Order is policy.", codeRef: "h3", concept: "Rules" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does weeklyRun() release the lock in finally?", options: ["So the lock is released even when the report fails", "finally is faster", "Locks need it to start", "To retry the report"], answer: 0, explain: "try … finally.", misconception: "An error would otherwise keep the lock until the script ends.", codeRef: "h5", concept: "Concurrency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete so the report looks two weeks ahead: horizonDays: __,", answer: "14", accept: ["14"], explain: "One setting.", misconception: "Not in weeklyReport.", codeRef: "h2", concept: "Configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another weekly report in your work that could follow this pattern.", answer: "For example a support backlog: tickets and SLAs in two sheets, a health rule per queue, and one Monday document logged by week.", rubric: ["Two related sheets", "Ordered rules", "One report per period, logged", "Check resources first"], explain: "The same reporting pattern.", misconception: "Reports need keys too.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "project status tracker", focus: "how the health rules, the weekly report and the lock fit together",
    planVars: { PROJECTS: "client projects with milestones" },
    planTask: "I want a Google Apps Script tool for {{PROJECTS}}: work out progress, next milestone and health with ordered rules, and create one status report document per week, logged by week, from a locked weekly trigger.",
    modifyVars: { FEATURES: "A Completed section; a needs-attention list; a draft email to owners of at-risk projects" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the rule order, the Report Log key, the folder check before creating, the lock and nothing sent.",
    modifyTitle: "Grow the status report", modifyWhen: "When the team reads it every week.",
    symptom: "The weekly report was created twice",
    constraints: "Ordered health rules; day keys; one report per week keyed in Report Log; folder checked first; LockService; one trigger; nothing shared or sent",
  }),
  tests: [
    { id: "t1", name: "Health is updated", kind: "local", dataset: "sample", run: "updateHealth", expect: [{ type: "sheetValues", sheet: "Projects", values: P_UPD }, { type: "log", equals: LOG_H }], explain: "Five projects, five health words." },
    { id: "t2", name: "A second update changes nothing", kind: "local", dataset: "sample", runs: ["updateHealth", "updateHealth"], expect: [{ type: "sheetValues", sheet: "Projects", values: P_UPD }], explain: "Derived columns are recomputed." },
    { id: "t3", name: "The weekly report", kind: "local", dataset: "sample", run: "weeklyReport", expect: [{ type: "log", equals: LOG_R }, { type: "docText", doc: REPORT, includes: DOC_LINES }, { type: "fileCount", folder: "Status reports", count: 2 }, { type: "rowCount", sheet: "Report Log", rows: 3 }], explain: "Filed and logged." },
    { id: "t4", name: "A second report run creates nothing", kind: "local", dataset: "sample", runs: ["weeklyReport", "weeklyReport"], expect: [{ type: "log", equals: LOG_R2 }, { type: "fileCount", folder: "Status reports", count: 2 }, { type: "rowCount", sheet: "Report Log", rows: 3 }], explain: "Keyed by week." },
    { id: "t5", name: "Larger: missing data and an unknown project", kind: "local", dataset: "larger", run: "updateHealth", expect: [{ type: "log", equals: LOG_HL }, C("Projects", "J7", "Check: due date missing"), C("Projects", "J8", "Check: no milestones")], explain: "Problems are reported, not hidden." },
    { id: "t6", name: "Invalid: a missing folder creates nothing", kind: "local", dataset: "invalid", run: "weeklyReport", expect: [{ type: "throws", message: ERR_FOLDER }, { type: "driveUnchanged" }, { type: "rowCount", sheet: "Report Log", rows: 2 }], explain: "Checked before creating." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without documents." },
    { id: "t8", name: "Setup, menu and one trigger", kind: "local", dataset: "empty", runs: ["setupProjects", "onOpen", "installWeeklyTrigger", "installWeeklyTrigger", "weeklyRun"], expect: [{ type: "menu", name: "Projects", items: MENU }, C("Projects", "A2", "P-1"), { type: "triggerCount", fn: "weeklyRun", count: 1 }, { type: "fileCount", folder: "Status reports (practice)", count: 1 }], explain: "A practice folder gets one report." },
    { id: "t9", name: "The real tracker", kind: "manual", manual: "In a test spreadsheet run setupProjects. Update health: the practice project is At risk (its first milestone was due two days ago). Create the weekly report: one document appears in Status reports (practice); run again: the log says it already exists. Install the weekly trigger twice and check Triggers in the editor: one weeklyRun trigger on Monday.", explain: "Checked with real Docs, Drive and triggers." },
  ],
  extension: {
    title: "Owner reminders as drafts",
    brief: "After the weekly report, prepare one Gmail draft per owner of an at-risk or overdue project, listing their overdue milestones and linking the report.",
    requirements: ["One draft per owner per week; a second run creates nothing.", "The draft is never sent.", "Owners without problems get no draft."],
    acceptance: ["Two drafts with the sample data (Omar Haddad and Raj Patel or Lena Park, depending on your rule).", "Running twice creates two drafts in total.", "All existing tests pass."],
    hints: ["Key the drafts by week and owner in Script Properties.", "Reuse readProjects_().", "GmailApp.createDraft needs the Gmail scope."],
  },
  reflection: ["What does At risk mean in your team today?", "Which projects would your rules mark wrongly?", "Who reads the weekly report, and what do they skip?", "Where should the reports be filed?", "What happens if the report is late one week?"],
  reliability: {
    runTwice: "updateHealth recomputes the same columns; weeklyReport checks Report Log by week and creates nothing the second time; installWeeklyTrigger installs one trigger.",
    missingData: "A missing due date or no milestones gives Check: …; milestones for unknown projects are listed in the log; empty rows are skipped.",
    serviceFails: "The Reports folder is opened before the document is created, so a bad ID stops the run with nothing created. If Docs fails after creation, the log row is not written and the next run creates a fresh report; delete the stray one. Nothing is retried automatically.",
    permissions: "The current spreadsheet, Google Docs (https://www.googleapis.com/auth/documents), Google Drive (https://www.googleapis.com/auth/drive, to open the folder and move the report) and triggers (https://www.googleapis.com/auth/script.scriptapp).",
    resources: "Writes Projects F–J and Report Log, creates one document per week in the Reports folder and installs one weekly trigger when you ask. Nothing is shared or sent.",
    recovery: "Fix the setting or data and run again. To redo a week's report, delete the document and its Report Log row. Delete extra triggers in the editor's Triggers page.",
  },
  install: workInstall({
    drive: true, docs: true, triggers: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupProjects(): it creates a Status reports (practice) folder and the Settings, Projects, Milestones and Report Log sheets with one practice project.",
    run: "updateHealth, weeklyReport and installWeeklyTrigger (or the Projects menu after reloading).",
    verify: "Health shows At risk for the practice project; one report appears in Status reports (practice); one weeklyRun trigger appears under Triggers.",
    troubleshoot: [{ problem: "Reports folder not found", fix: "Copy the folder ID (the part after /folders/ in its address) into Reports Folder ID on the Settings sheet." }, { problem: "… already exists; nothing was created.", fix: "That week's report is done. Delete the document and its Report Log row to create it again." }],
    reset: "Delete the practice folder, the weekly trigger and the Settings, Projects, Milestones and Report Log sheets.",
    resourceIds: "Reports Folder ID on the Settings sheet (setupProjects fills it).",
  }),
  recording: {
    hook: "In this lesson we'll turn a project sheet into a weekly status report that writes itself: clear health rules, one report per week, and a trigger that can't run twice at once.",
    objectives: ["Join two sheets", "Ordered health rules", "One report per week", "Lock and trigger"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Monday copy and paste.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Milestones.", click: "Run tab → Milestones", type: "", highlight: "h1", explain: "Two sheets joined by ID.", expected: "The sheet.", action: { tab: "run", sheet: "Milestones" } },
      { title: "Update health", show: "Run tab.", click: "Function menu → Update health → Run", type: "", highlight: "h3", explain: "Five health words.", expected: "Projects.", action: { tab: "run", run: "updateHealth", sheet: "Projects" } },
      { title: "The rules", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "First rule wins.", expected: "health_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Weekly report", show: "Run tab.", click: "Function menu → Create weekly report → Run", type: "", highlight: "h4", explain: "One per week.", expected: "Drive tab.", action: { tab: "run", run: "weeklyReport", sheet: "Report Log" } },
      { title: "Lock and trigger", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "One run at a time.", expected: "weeklyRun highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Three reports for one week", type: "", highlight: "h4", explain: "The disabled key check.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the status report", type: "", highlight: "", explain: "Owner drafts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Rules everyone can read, one report a week, and a log that proves it.",
    optional: "Show the larger dataset: a missing due date, a project with no milestones and a milestone for an unknown project.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupProjects, then the three menu items.", "Open the practice folder in Drive.", "Open Triggers in the editor."],
  },
  publication: {
    title: "Google Apps Script Project Tracker — Health Rules, Weekly Status Reports in Google Docs and a Locked Weekly Trigger",
    alt: "Automate Weekly Project Status Reports With Apps Script, Sheets and Docs",
    thumbnail: "A Projects sheet with On track / At risk / Overdue words and a Docs report; text \"Status report, every Monday\".",
    chapters: ["Monday copy and paste", "Projects and milestones", "Next and overdue by day", "Health rules in order", "One report per week", "Check the folder first", "Lock and trigger", "Debug duplicate reports", "Extend with AI"],
  },
  officialReferences: [
    { label: "DocumentApp", url: "https://developers.google.com/apps-script/reference/document/document-app" },
    { label: "File.moveTo", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
  ],
  glossary: [
    ["Milestone", "A dated checkpoint in a project."],
    ["Health", "One word that says how a project is doing, from rules everyone can read."],
    ["Week key", "The Monday of a week, used to name and log that week's report."],
    ["Idempotency key", "A value that identifies one piece of work, so doing it again is recognized and skipped."],
    ["Script lock", "A lock shared by every run of the script, so only one holds it at a time."],
    ["Horizon", "How far ahead the report looks for milestones due soon."],
  ],
};
