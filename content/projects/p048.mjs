// Project 48 — Training Attendance and Completion Tracker. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-048-training-attendance-tracker/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-048-training-attendance-tracker/solution/Code.gs", import.meta.url), "utf8");
const S_CLASS = "  // Step 2: Not on roster, Unknown session, Duplicate (email|code already in seen) or Recorded (add the key to seen).\n  return \"\";";
const S_STATUS = "  // Step 3: required sessions attended, optional sessions, assignments passed, average score, status (Complete, At risk, Not started, In progress) and notes.\n  return { required: \"\", optional: 0, passed: \"\", average: \"\", status: \"\", notes: \"\" };";
const STAGE2 = stubFunctions(SRC, { learnerStatus: S_STATUS });

const at = (day, hh, mm) => "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + (day > 8 ? 4 : 5)).padStart(2, "0") + ":" + String(mm || 0).padStart(2, "0") + ":00Z";
const D = (day, hh, mm) => ({ __date: new Date(at(day, hh, mm)).toISOString() });
const FORM_ID = "form-training-signin";
const TITLES = { S1: "Kick-off", S2: "Formulas lab", S3: "Office hours", S4: "Q&A" };
const ITEMS = [{ type: "TEXT", title: "Email", required: true }, { type: "MULTIPLE_CHOICE", title: "Session", choices: Object.values(TITLES), required: true }];
const resp = (n, day, hh, mm, email, code) => ({ id: "resp-" + String(n).padStart(4, "0"), timestamp: at(day, hh, mm), answers: { Email: email, Session: TITLES[code] } });
const RESPONSES = [
  resp(1, 9, 9, 2, "ana.silva@example.com", "S1"),
  resp(2, 9, 9, 4, "ben@lakeside.example", "S1"),
  resp(3, 9, 9, 5, "keiko@sato.example", "S1"),
  resp(4, 9, 9, 7, "maya.chen@example.com", "S1"),
  resp(5, 11, 13, 1, "ana.silva@example.com", "S2"),
  resp(6, 11, 13, 3, "keiko@sato.example", "S2"),
  resp(7, 11, 13, 20, "keiko@sato.example", "S2"),
  resp(8, 11, 13, 22, "omar@cedar.example", "S2"),
  resp(9, 13, 15, 0, "ana.silva@example.com", "S3"),
  resp(10, 11, 13, 30, " MAYA.CHEN@Example.com ", "S2"),
];
const FORM = (responses) => [{ id: FORM_ID, title: "Training sign-in", accepting: true, items: ITEMS, responses }];
const SET = [["Setting", "Value"], ["Pass Score", 70], ["Form ID", FORM_ID]];
const ROSTER = [["Email", "Name", "Team"], ["ana.silva@example.com", "Ana Silva", "Sales"], ["ben@lakeside.example", "Ben Okafor", "Support"], ["keiko@sato.example", "Keiko Sato", "Sales"], ["luis.ortega@example.org", "Luis Ortega", "Finance"], ["maya.chen@example.com", "Maya Chen", "Support"]];
const SESSIONS = [["Code", "Title", "Date", "Required"], ["S1", "Kick-off", "2026-03-09", "Yes"], ["S2", "Formulas lab", "2026-03-11", "Yes"], ["S3", "Office hours", "2026-03-13", "No"], ["S4", "Q&A", "2026-03-18", "No"]];
const ASSIGN = [["Assignment", "Due"], ["Quiz 1", "2026-03-12"], ["Project", "2026-03-20"]];
const SCORES = [["Email", "Assignment", "Score", "Submitted"], ["ana.silva@example.com", "Quiz 1", 92, "2026-03-12"], ["ana.silva@example.com", "Project", 85, "2026-03-15"], ["ben@lakeside.example", "Quiz 1", 64, "2026-03-12"], ["keiko@sato.example", "Quiz 1", 88, "2026-03-11"], ["keiko@sato.example", "Project", 74, "2026-03-16"], ["maya.chen@example.com", "Quiz 1", 78, "2026-03-12"]];
const LH = ["Response ID", "Signed In", "Email", "Session", "Result"];
const LOG0 = [LH].concat(RESPONSES.slice(0, 4).map(r => [r.id, { __date: new Date(r.timestamp).toISOString() }, r.answers.Email, Object.keys(TITLES).find(k => TITLES[k] === r.answers.Session), "Recorded"]));
const ds = (label, sheets, forms) => ({ label, sheets, forms });
const BASE = { "Training Settings": SET, "Roster": ROSTER, "Sessions": SESSIONS, "Assignments": ASSIGN, "Scores": SCORES, "Attendance Log": LOG0 };
const NEWLOG = [["ana.silva@example.com", "S2", "Recorded"], ["keiko@sato.example", "S2", "Recorded"], ["keiko@sato.example", "S2", "Duplicate"], ["omar@cedar.example", "S2", "Not on roster"], ["ana.silva@example.com", "S3", "Recorded"], ["maya.chen@example.com", "S2", "Recorded"]];
const LOG_CHECK = { type: "sheetValues", sheet: "Attendance Log", range: "C6:E11", values: NEWLOG };
const IMPORT_LOG = "Imported 6 sign-in(s): 4 recorded, 1 duplicate, 1 not on roster, 0 unknown session.";
const REPORT = [["Name", "Email", "Team", "Required Sessions", "Optional Sessions", "Assignments Passed", "Average Score", "Status", "Notes"],
  ["Ana Silva", "ana.silva@example.com", "Sales", "2 of 2", 1, "2 of 2", 88.5, "Complete", ""],
  ["Ben Okafor", "ben@lakeside.example", "Support", "1 of 2", 0, "0 of 2", 64, "At risk", "Missed Formulas lab; Quiz 1 score 64 is below 70; Project due 20 Mar"],
  ["Keiko Sato", "keiko@sato.example", "Sales", "2 of 2", 0, "2 of 2", 81, "Complete", ""],
  ["Luis Ortega", "luis.ortega@example.org", "Finance", "0 of 2", 0, "0 of 2", "", "At risk", "Missed Kick-off, Formulas lab; Quiz 1 overdue; Project due 20 Mar"],
  ["Maya Chen", "maya.chen@example.com", "Support", "2 of 2", 0, "1 of 2", 78, "In progress", "Project due 20 Mar"]];
const REPORT_CHECK = { type: "sheetValues", sheet: "Completion Report", range: "A1:I6", values: REPORT };
const REPORT_LOG = "5 learners: 2 complete, 1 in progress, 2 at risk, 0 not started.";
const MENU = ["Import sign-ins→importSignIns", "Build completion report→buildCompletionReport"];
const setCell = (sheet, a1, value) => ({ op: "setCell", sheet, a1, value });
const R_CELL = (a1, value) => ({ type: "cell", sheet: "Completion Report", a1, value });
const TEAM_FN = `/** Logs the share of each team that is Complete. */
function teamCompletion() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TRAIN_CONFIG.reportSheet).getDataRange().getValues().slice(1);
  const teams = [];
  rows.forEach(r => { if (teams.indexOf(r[2]) < 0) teams.push(r[2]); });
  const text = teams.map(t => { const mine = rows.filter(r => r[2] === t); return t + " " + mine.filter(r => r[7] === "Complete").length + "/" + mine.length; }).join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify(REPORT.slice(1).map(r => [r[0], "required " + r[3] + ", assignments " + r[5], r[7] + (r[8] ? ": " + r[8] : "")]));

export default {
  number: 48,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A training tracker that imports sign-ins from a Google Form into an attendance log, each response once, and builds a completion report for every learner on the roster: required sessions attended, optional sessions, assignments passed, average score, and a status of Complete, In progress, At risk or Not started with the reasons spelled out.",
  problem: "Attendance is a paper list or a form nobody reads, scores sit in another sheet, and finding out who has finished the programme means cross-checking three places by hand. People who fall behind are noticed only at the end.",
  audience: "Trainers, HR and learning teams, teachers and onboarding coordinators.",
  value: "One report shows who is done, who is on track and who needs a nudge, and the Notes column says exactly what is missing.",
  preview: "With the sample data the programme has two required sessions, two optional ones and two assignments. Four sign-ins were imported last week; six more arrived since. Importing records four, flags Keiko's second sign-in as a duplicate and Omar as not on the roster, and matches Maya's address typed in capitals. The report shows Ana and Keiko Complete, Maya In progress with the project due on 20 March, and Ben and Luis At risk with the reasons listed.",
  prerequisites: ["Project 42 or 43 (reading form responses).", "Project 17 or any project that combines several sheets."],
  services: ["FormApp", "SpreadsheetApp", "Utilities", "Session"],
  learningObjectives: [
    "Import form responses into a log once each, keyed by response ID.",
    "Classify each sign-in: recorded, duplicate, not on the roster or unknown session.",
    "Combine a roster, sessions, a log and scores into one row per learner.",
    "Apply completion rules: required sessions, pass marks and due dates.",
    "Explain each status with readable notes.",
    "Rebuild a derived report safely while keeping the log as the record.",
  ],
  concepts: {
    js: [
      { name: "Set", text: "attended codes per learner and the seen email|session keys." },
      { name: "Objects as maps", text: "roster[email] and scores[email][assignment]." },
      { name: "(x = x || {})[k] = v", text: "Create a nested map entry on first use." },
      { name: "Rule order", text: "Complete is checked before At risk, which is checked before Not started." },
      { name: "Rounding to one decimal", text: "Math.round(10 * x) / 10." },
    ],
    services: [
      { name: "FormApp.openById() and Form.getResponses()", text: "Every sign-in." },
      { name: "FormResponse.getId()", text: "The key that keeps imports unique." },
      { name: "Range.setValues() after getLastRow()", text: "Appends many log rows in one call." },
      { name: "Utilities.formatDate()", text: "Readable due dates in the notes." },
    ],
    classes: [
      { name: "Attendance Log row", text: "Response ID, Signed In, Email, Session code, Result." },
      { name: "Completion Report row", text: "Name, Email, Team, Required Sessions, Optional Sessions, Assignments Passed, Average Score, Status, Notes." },
    ],
    methods: [
      { name: "Form.getResponses()", returns: "FormResponse[]", params: "", text: "All sign-ins, oldest first.", context: "Any (needs Forms authorization)", doc: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
      { name: "FormResponse.getId()", returns: "String", params: "", text: "Unique per submission.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form-response#getId()" },
      { name: "Sheet.getLastRow()", returns: "Integer", params: "", text: "Where to append.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "All new log rows at once.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "20 Mar in the notes.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Importing the same responses again on every run.",
      "Counting two sign-ins to the same session as two sessions.",
      "Treating an assignment that is not due yet as failed.",
      "Matching emails without trimming and lower-casing them.",
      "Rebuilding the attendance log from the form, losing manual corrections.",
    ],
    limitations: [
      "Sessions are matched by their exact title in the form.",
      "Sign-ins are not checked against the session date; a late sign-in counts.",
      "Each assignment counts once; resubmissions replace nothing (the last score row wins).",
      "One programme per spreadsheet.",
    ],
  },
  requirements: [
    "Training Settings: Pass Score, Form ID. Roster, Sessions (Code, Title, Date, Required), Assignments (Assignment, Due) and Scores (Email, Assignment, Score, Submitted).",
    "importSignIns(): append new responses to the Attendance Log with Recorded, Duplicate, Not on roster or Unknown session.",
    "buildCompletionReport(): import new sign-ins first, then one row per roster learner with the counts, average, status and notes; rebuilt each run.",
    "Never change the form or the roster.",
  ],
  entry: "importSignIns",
  functions: [
    { name: "importSignIns", label: "Import sign-ins", file: "Code.gs" },
    { name: "buildCompletionReport", label: "Build the completion report", file: "Code.gs" },
    { name: "onOpen", label: "Add the Training menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTraining", label: "Create the sheets and a practice sign-in form", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Import, classification and the completion report" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for sign-ins and status rules" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and a practice sign-in form" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Attendance Log",
  outputSheet: "Completion Report",
  datasets: {
    sample: ds("Sample (5 learners, 4 sessions, 2 assignments, 6 new sign-ins)", BASE, FORM(RESPONSES)),
    larger: ds("Larger (a session renamed in the form, a learner who has not started)", Object.assign({}, BASE, { "Roster": ROSTER.concat([["dana.kim@example.com", "Dana Kim", "Finance"]]), "Sessions": SESSIONS.map(r => r[0] === "S4" ? ["S4", "Q&A", "2026-03-18", "No"] : r) }), FORM(RESPONSES.concat([{ id: "resp-0011", timestamp: at(13, 15, 5), answers: { Email: "luis.ortega@example.org", Session: "Office hour" } }]))),
    invalid: ds("Invalid (Pass Score is missing)", Object.assign({}, BASE, { "Training Settings": [["Setting", "Value"], ["Pass Score", ""], ["Form ID", FORM_ID]] }), FORM(RESPONSES)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "New Attendance Log rows after importSignIns (Email, Session, Result)", dataset: "sample", run: "importSignIns", table: [["Email", "Session", "Result"]].concat(NEWLOG), expect: [LOG_CHECK] },
    { label: "Execution log of importSignIns", dataset: "sample", run: "importSignIns", text: IMPORT_LOG, expect: [{ type: "log", equals: IMPORT_LOG }] },
  ],
  config: {
    sheets: ["Training Settings (Pass Score, Form ID)", "Roster, Sessions, Assignments and Scores (typed by you)", "Attendance Log (appended by importSignIns)", "Completion Report (rebuilt by buildCompletionReport)"],
    values: [{ key: "Pass Score", value: "70", note: "a score below it puts the learner at risk" }, { key: "Required", value: "Yes / No", note: "Sessions sheet; only required sessions count for completion" }, { key: "Question titles", value: "Email, Session", note: "TRAIN_CONFIG.questions; must match the form" }],
    scriptProperties: [],
    folderIds: [{ key: "Form ID", note: "Training Settings; the part of the form's edit URL after /d/" }],
    api: "None. FormApp, SpreadsheetApp and Utilities are built-in services.",
  },
  architecture: {
    stages: [
      { id: "import", label: "New sign-ins", kind: "data", highlight: "h1", input: "The form", output: "Log rows", methods: ["Form.getResponses()", "FormResponse.getId()"], text: "Each response once.", errors: "No item with the given ID could be found …" },
      { id: "classify", label: "Classify", kind: "process", highlight: "h2", input: "Email, session", output: "Recorded, Duplicate, Not on roster, Unknown session", methods: ["Set.prototype.has()"], text: "Roster and sessions decide.", errors: "" },
      { id: "combine", label: "Combine sheets", kind: "process", highlight: "h3", input: "Log, scores", output: "attended and scores per learner", methods: ["Range.getValues()"], text: "Recorded rows only.", errors: "Sessions row 3 needs a date." },
      { id: "status", label: "Status rules", kind: "process", highlight: "h4", input: "One learner", output: "Status and notes", methods: ["Utilities.formatDate()"], text: "Complete, At risk, Not started, In progress.", errors: "" },
      { id: "report", label: "Completion Report", kind: "output", highlight: "h5", input: "Rows", output: "Report sheet", methods: ["Sheet.clearContents()", "Range.setValues()"], text: "Rebuilt each run.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Each response once", file: "Code.gs", start: "  const known = new Set(existing.map(r => String(r[0])));", end: "  if (added.length) log.getRange(log.getLastRow() + 1, 1, added.length, TRAIN_CONFIG.logHeaders.length).setValues(added);",
      explain: "Response IDs already in the log are skipped. Each new response's answers are read by title, the email is trimmed and lower-cased, and the session title is matched to a session code. All new rows are appended in one setValues() call below the last row.",
      why: "The log is the record of who came; it must never get the same sign-in twice.",
      input: "10 responses, 4 in the log", output: "6 new log rows",
      methods: ["Form.getResponses()", "FormResponse.getId()", "Sheet.getLastRow()", "Range.setValues()"], concepts: ["append-only logs", "natural keys"],
      risks: "Rebuilding the log from the form each time would lose any correction typed into it.",
      modify: "Ignore sign-ins more than a day after the session date." },
    { id: "h2", title: "Classify a sign-in", file: "Code.gs", start: "function classifySignIn(email, session, roster, seen) {", end: "  return \"Recorded\";",
      explain: "A sign-in from someone not on the roster, or for a session title the sheet does not know, is logged but not counted. The first sign-in per person and session is Recorded; any later one is a Duplicate. seen starts with the Recorded rows already in the log.",
      why: "Every response is kept, but only real attendance counts.",
      input: "keiko, Formulas lab (second time)", output: "Duplicate",
      methods: ["Set.prototype.has()", "Set.prototype.add()"], concepts: ["classification", "deduplication"],
      risks: "Checking duplicates before the roster would hide that Omar is not enrolled.",
      modify: "Add a Wrong day result." },
    { id: "h3", title: "Combine the sheets per learner", file: "Code.gs", start: "  const attended = {}, scores = {};", end: "    if (email && r[2] !== \"\") (scores[email] = scores[email] || {})[String(r[1]).trim()] = Number(r[2]);",
      explain: "Recorded log rows become a Set of session codes per email. Score rows become a map of assignment to score per email. Blank scores are not scores.",
      why: "Each learner's evidence is gathered once, then judged by learnerStatus().",
      input: "Log and Scores", output: "attended[\"ana…\"] = {S1, S2, S3}; scores[\"ana…\"] = { Quiz 1: 92, Project: 85 }",
      methods: ["Range.getValues()", "Set.prototype.add()"], concepts: ["joining data", "nested maps"],
      risks: "Counting Duplicate rows would let one person attend twice.",
      modify: "Keep the best score when an assignment is submitted twice." },
    { id: "h4", title: "The status rules", file: "Code.gs", start: "function learnerStatus(attended, scores, sessions, assignments, passScore, today) {", end: "  return { required: reqCount + \" of \" + required.length, optional: optional, passed: passed + \" of \" + assignments.length, average: average, status: status, notes: status === \"Complete\" ? \"\" : notes.join(\"; \") };",
      explain: "Required sessions in the past that were not attended are missed. Each assignment is passed, below the pass mark, overdue (no score and due before today) or simply due later. Complete needs every required session and every assignment passed; any missed session, low score or overdue assignment is At risk; no activity at all is Not started; anything else is In progress.",
      why: "The order matters: a learner can be both active and at risk, and the report should say at risk.",
      input: "Ben: Kick-off only, Quiz 1 64", output: "At risk: Missed Formulas lab; Quiz 1 score 64 is below 70; Project due 20 Mar",
      methods: ["Utilities.formatDate()", "Array.prototype.filter()"], concepts: ["business rules", "explanations"],
      risks: "Treating a future assignment as missing would put everyone at risk.",
      modify: "Add a Needs review status for scores within 5 points of the pass mark." },
    { id: "h5", title: "Rebuild the report", file: "Code.gs", start: "  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);", end: "  sh.setFrozenRows(1);",
      explain: "The report is cleared and written again with headers and one row per learner, in roster order.",
      why: "The report is derived from the log and scores; the log is the record.",
      input: "5 rows", output: "Completion Report",
      methods: ["Sheet.clearContents()", "Range.setValues()", "Sheet.setFrozenRows()"], concepts: ["derived data"],
      risks: "Notes typed into the report are lost on the next run.",
      modify: "Sort the report with At risk first." },
  ],
  buildSteps: [
    { title: "Look at the programme", action: "Open Roster, Sessions, Assignments, Scores, Attendance Log and the Forms tab.", control: "Data tab", data: "Five learners, four sessions, two assignments, ten sign-ins.", expected: "Which sessions are required?", explain: "Kick-off and Formulas lab.", checkpoint: { label: "The programme is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Roster", rows: 6 }, { type: "rowCount", sheet: "Attendance Log", rows: 5 }] } },
    { title: "Classify sign-ins", action: "Write classifySignIn(). Click Check Step: it runs importSignIns.", control: "Check Step", code: STAGE2, expected: "Four recorded, one duplicate, one not on roster.", explain: "Roster, sessions, duplicates.", checkpoint: { label: "Sign-ins are imported and classified", cases: [{ dataset: "sample", run: "importSignIns", expect: [LOG_CHECK, { type: "log", equals: IMPORT_LOG }] }] } },
    { title: "Status rules", action: "Write learnerStatus(). Click Check Step: it builds the report, which imports first.", control: "Check Step", code: "@solution", expected: "Two Complete, one In progress, two At risk.", explain: "Rules in order.", checkpoint: { label: "The report is right", cases: [{ dataset: "sample", run: "buildCompletionReport", expect: [REPORT_CHECK, { type: "log", includes: REPORT_LOG }] }] } },
    { title: "Run everything again", action: "Click Check Step: it imports and then builds the report twice.", control: "Check Step", code: "@solution", expected: "No new log rows; the same report.", explain: "Response IDs remember.", checkpoint: { label: "Repeated runs change nothing", cases: [{ dataset: "sample", runs: ["importSignIns", "buildCompletionReport", "buildCompletionReport"], expect: [{ type: "rowCount", sheet: "Attendance Log", rows: 11 }, REPORT_CHECK, { type: "formsUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A lower pass mark", start: "sample", predict: { question: "Pass Score becomes 60. What is Ben's status?", choices: ["At risk", "In progress", "Complete"], answer: "At risk" }, change: "Set Training Settings!B2 to 60.", ops: [setCell("Training Settings", "B2", 60)], run: "buildCompletionReport", expected: "Ben passes Quiz 1 but still missed the Formulas lab.", expect: [R_CELL("H3", "At risk"), R_CELL("I3", "Missed Formulas lab; Project due 20 Mar")], explain: "Several rules can apply; the notes list what is left." },
    { id: "e2", title: "The lab becomes optional", start: "sample", predict: { question: "Formulas lab is no longer required. What is Ben's Required Sessions?", choices: ["1 of 1", "1 of 2", "0 of 1"], answer: "1 of 1" }, change: "Set Sessions!D3 to No.", ops: [setCell("Sessions", "D3", "No")], run: "buildCompletionReport", expected: "Ben: 1 of 1; the lab now counts as optional for those who came.", expect: [R_CELL("D3", "1 of 1"), R_CELL("E2", 2)], explain: "Required is data." },
    { id: "e3", title: "Maya hands in the project", start: "sample", predict: { question: "Maya scores 81 on the project. What is her status?", choices: ["Complete", "In progress"], answer: "Complete" }, change: "Add Maya's project score.", ops: [{ op: "appendRow", sheet: "Scores", row: ["maya.chen@example.com", "Project", 81, "2026-03-16"] }], run: "buildCompletionReport", expected: "Maya is Complete with an average of 79.5.", expect: [R_CELL("H6", "Complete"), R_CELL("G6", 79.5)], explain: "Scores are evidence." },
    { id: "e4", title: "Omar joins the roster", start: "sample", predict: { question: "Omar is added to the roster before importing. What is his sign-in's result?", choices: ["Recorded", "Not on roster", "Duplicate"], answer: "Recorded" }, change: "Add Omar to the Roster.", ops: [{ op: "appendRow", sheet: "Roster", row: ["omar@cedar.example", "Omar Haddad", "Sales"] }], run: "importSignIns", expected: "His Formulas lab sign-in is recorded.", expect: [{ type: "cell", sheet: "Attendance Log", a1: "E9", value: "Recorded" }], explain: "Enrol first, then import." },
    { id: "e5", title: "Later in the week", start: "sample", predict: { question: "Ana has a Project score already. If Keiko's project row is removed, what does her note say?", choices: ["Project due 20 Mar", "Project overdue"], answer: "Project due 20 Mar" }, change: "Clear Keiko's project score.", ops: [setCell("Scores", "C6", "")], run: "buildCompletionReport", expected: "Keiko is In progress; the project is not due yet.", expect: [R_CELL("H4", "In progress"), R_CELL("I4", "Project due 20 Mar")], explain: "Not yet due is not failing." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the report", objective: "Follow a learner through the rules.", instructions: "Use the trace, the report and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Import and build the report.", "Read Luis's notes.", "Which result does Omar's sign-in get?"], verify: { answers: [{ q: "Which required sessions did Luis miss?", accept: ["Kick-off, Formulas lab", "both", "all", "Kick-off and Formulas lab", "both required sessions"] }, { q: "What result does Omar's sign-in get?", accept: ["Not on roster", "not on roster"] }, { q: "Why is Maya In progress, not Complete? (a few words)", accept: ["project not handed in", "project due 20 Mar", "project not submitted", "the project is not due yet", "no project score"] }] }, solution: { text: "Kick-off and Formulas lab; Not on roster; her project is not handed in yet (due 20 Mar)." }, explanation: "Notes explain every status." },
    { id: "x2", kind: "modify", title: "Another date style", objective: "Change the configuration.", instructions: "Show due dates as 20/03 in the notes by changing TRAIN_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Maya's note says Project due 20/03.", hints: ["Look at the top of Code.gs.", "dateFormat.", "dd/MM."], verify: { cases: [{ dataset: "sample", run: "buildCompletionReport", expect: [R_CELL("I6", "Project due 20/03")] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"d MMM\",", replace: "  dateFormat: \"dd/MM\"," }] }, explanation: "Formats belong in configuration." },
    { id: "x3", kind: "build", title: "Completion by team", objective: "Summarise the report.", instructions: "Add teamCompletion(). After the report it logs: Sales 2/2, Support 0/2, Finance 0/1", starter: { dataset: "sample", code: "solution" }, expected: "Sales 2/2, Support 0/2, Finance 0/1", hints: ["Read Completion Report.", "Keep teams in first-seen order.", "Count Complete per team."], verify: { cases: [{ dataset: "sample", runs: ["buildCompletionReport", "teamCompletion"], expect: [{ type: "log", equals: "Sales 2/2, Support 0/2, Finance 0/1" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function readSettings(values) {", replace: TEAM_FN + "\n\nfunction readSettings(values) {" }] }, explanation: "Managers ask per team." },
    { id: "x4", kind: "test", title: "Test the overdue rule", objective: "Protect learnerStatus() with a test.", instructions: "Add a test: with no scores, Quiz 1 (due 12 March) is overdue on 16 March and the learner is At risk. Verify runs your tests on the real code and on a version that never marks anything overdue.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["status([\"S1\", \"S2\"], {}).", "Expect status At risk.", "And notes starting with Quiz 1 overdue."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "      if (a.due < today) notes.push(a.name + \" overdue\");", replace: "      if (false) notes.push(a.name + \" overdue\");" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a missing overdue rule" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the average has one decimal\"", replace: "    test_(\"an assignment past its due date without a score is overdue\", () => {\n      const s = status([\"S1\", \"S2\"], {});\n      assertEqual_([s.status, s.notes], [\"At risk\", \"Quiz 1 overdue; Project due 20 Mar\"]);\n    }),\n    test_(\"the average has one decimal\"" }] }, explanation: "Dates make rules easy to get wrong; tests fix the day." },
    { id: "x5", kind: "extend", title: "At risk first", objective: "Sort the report.", instructions: "Write the report with At risk learners first, then In progress, Not started, Complete; keep roster order within a status.", starter: { dataset: "sample", code: "solution" }, expected: "Ben and Luis first, Ana and Keiko last.", hints: ["Sort rows before writing.", "Rank: { \"At risk\": 0, \"In progress\": 1, \"Not started\": 2, \"Complete\": 3 }.", "Array sort is stable."], verify: { cases: [{ dataset: "sample", run: "buildCompletionReport", expect: [{ type: "sheetValues", sheet: "Completion Report", range: "A2:A6", values: [["Ben Okafor"], ["Luis Ortega"], ["Maya Chen"], ["Ana Silva"], ["Keiko Sato"]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);", replace: "  const rank = { \"At risk\": 0, \"In progress\": 1, \"Not started\": 2, \"Complete\": 3 };\n  rows.sort((a, b) => rank[a[7]] - rank[b[7]]);\n  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);" }] }, explanation: "Put the people who need attention at the top." },
  ],
  investigations: [
    { id: "d1", title: "Nobody attended the office hours", scenario: "Someone retyped the Sessions sheet and the third title is now Office hour. Ana signed in to the office hours, but the log says Unknown session.", start: "sample", ops: [setCell("Sessions", "B4", "Office hour")], run: "importSignIns", expected: IMPORT_LOG, actual: "Ran without an error, but Ana's office hours sign-in says Unknown session and the import counts 3 recorded, 1 unknown session.", symptoms: ["Unknown session in the log", "Only one session is affected", "Other sign-ins are fine"], objective: "Find why the session is not recognised.", hints: ["Compare the answer in the Forms tab with the Sessions sheet.", "How is a session found?", "Exact title, letter by letter."], cause: { question: "What is the cause?", options: ["The Sessions title is Office hour but the form's choice is Office hours, and titles must match exactly", "Ana is not on the roster", "The session is optional", "The form is closed"], answer: 0 }, fix: { solution: false, ops: [setCell("Sessions", "B4", "Office hours")] }, verify: { cases: [{ useCurrentState: true, run: "importSignIns", expect: [{ type: "log", equals: IMPORT_LOG }] }] }, explanation: "The session title links the form to the sheet. Correct the sheet, then import again; if a row was already logged as Unknown session, correct it by hand, because the log keeps what happened.", prevention: "Build the form's choices from the Sessions sheet, for example with the Project 41 form builder." },
    { id: "d2", title: "Keiko attended three sessions", scenario: "After a refactor of classifySignIn(), Keiko's second sign-in to the lab is Recorded and her Optional Sessions count looks wrong.", start: "sample", patches: [{ file: "Code.gs", find: "  if (seen.has(key)) return \"Duplicate\";\n", replace: "" }], expected: "Keiko's second lab sign-in: Duplicate", actual: "Ran without an error, but both of Keiko's lab sign-ins say Recorded and the log counts 5 recorded, 0 duplicate.", symptoms: ["Two Recorded rows for the same person and session", "The import log shows 0 duplicates", "The report still looks right"], objective: "Find why duplicates are recorded.", hints: ["What does seen contain?", "Is it ever checked now?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The duplicate check was removed, so seen is filled but never consulted", "Keiko used two emails", "The form allows multiple responses", "The roster is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "importSignIns", expect: [LOG_CHECK] }] }, explanation: "The report hides this bug because attendance is a Set, but the log is the record and must be right. Bugs that hide are the reason for log tests.", prevention: "Keep the duplicate test in Tests.gs." },
    { id: "d3", title: "Everyone is at risk", scenario: "After a change to learnerStatus(), Maya is At risk with the note Project overdue, although the project is due on 20 March.", start: "sample", patches: [{ file: "Code.gs", find: "      if (a.due < today) notes.push(a.name + \" overdue\");", replace: "      if (a.due > today) notes.push(a.name + \" overdue\");" }], expected: "Maya: In progress", actual: "Ran without an error, but Maya and Ben are At risk with Project overdue, and Luis's Quiz 1 says due 12 Mar.", symptoms: ["Future assignments are overdue", "Past ones are due", "Statuses look upside down"], objective: "Find why the overdue test is reversed.", hints: ["Compare a.due with today for Quiz 1 and Project.", "Which one is in the past?", "Read the comparison."], cause: { question: "What is the cause?", options: ["The comparison was flipped to a.due > today, so future assignments count as overdue", "today is wrong", "The scores are text", "Pass Score is 70"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildCompletionReport", expect: [R_CELL("H6", "In progress")] }] }, explanation: "Overdue means the due date is before today.", prevention: "Keep the overdue test, which fixes today's date." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the Attendance Log appended to instead of rebuilt?", options: ["It is the record of who came, including corrections; rebuilding from the form would lose them", "Appending is required", "The form deletes responses", "It is faster"], answer: 0, explain: "Logs are records.", misconception: "The report is the rebuilt part.", codeRef: "h1", concept: "Append-only logs" },
    { id: "q2", category: "concept", type: "mc", q: "Why are sign-ins from people not on the roster logged at all?", options: ["So the trainer can see them and decide, without counting them as attendance", "To send them email", "Forms requires it", "By mistake"], answer: 0, explain: "Keep evidence, count carefully.", misconception: "Not on roster is not an error.", codeRef: "h2", concept: "Classification" },
    { id: "q3", category: "method", type: "mc", q: "Which value keeps each response from being imported twice?", options: ["response.getId()", "response.getTimestamp()", "The email", "The row number"], answer: 0, explain: "Unique per submission.", misconception: "Two people can sign in at the same minute.", codeRef: "h1", concept: "Natural keys" },
    { id: "q4", category: "method", type: "mc", q: "How are all new log rows written?", options: ["One setValues() call starting at getLastRow() + 1", "appendRow() for each row", "setValue() per cell", "insertRows()"], answer: 0, explain: "One call is fast.", misconception: "appendRow() in a loop is slower.", codeRef: "h1", concept: "Batch writes" },
    { id: "q5", category: "prediction", type: "predict", q: "Today is 16 March. An assignment is due 20 March and has no score. Is the learner at risk because of it? (yes or no)", answer: "no", accept: ["no", "No"], explain: "Not due yet.", misconception: "Due later is not overdue.", codeRef: "h4", concept: "Due dates" },
    { id: "q6", category: "prediction", type: "predict", q: "Scores 92 and 85. What is the average shown?", answer: "88.5", accept: ["88.5"], explain: "One decimal.", misconception: "Not 88.", codeRef: "h4", concept: "Rounding" },
    { id: "q7", category: "debugging", type: "mc", q: "A sign-in says Unknown session. What do you check first?", options: ["Whether the form's choice matches a title in the Sessions sheet exactly", "The pass score", "The roster", "Gmail"], answer: 0, explain: "Titles link them.", misconception: "Spaces and plurals count.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is learnerStatus() a separate function with plain inputs?", options: ["The rules can be tested with made-up learners without any sheets or forms", "Apps Script requires it", "To make it slower", "To hide it"], answer: 0, explain: "Pure rules are testable.", misconception: "Tests.gs uses it directly.", codeRef: "h4", concept: "Testable design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the duplicate key: const key = email + \"|\" + ____;", answer: "session.code", accept: ["session.code"], explain: "Person and session.", misconception: "Email alone would block other sessions.", codeRef: "h2", concept: "Composite keys" },
    { id: "q10", category: "transfer", type: "short", q: "What else could you track like this?", answer: "Compliance training, volunteer hours, course modules, certifications, safety briefings.", rubric: ["Names the evidence (sign-ins, scores)", "Names the completion rule", "Says who acts on At risk"], explain: "Evidence plus rules.", misconception: "It is not only for training.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "training attendance and completion tracker", focus: "how sign-ins are imported once and classified, and how the status rules decide Complete, At risk, Not started and In progress",
    planVars: { PROGRAMME: "a six-week onboarding programme" },
    planTask: "I want a Google Apps Script that imports sign-ins for {{PROGRAMME}} from a Google Form into an attendance log and builds a completion report from a roster, sessions and assignment scores, with a status and reasons per learner.",
    modifyVars: { FEATURES: "A per-team summary; sorting At risk first; a reminder draft for learners at risk" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the log append-only, import each response once and never send email.",
    modifyTitle: "Grow the training tracker", modifyWhen: "When the programme runs for more groups.",
    symptom: "A learner is marked at risk for an assignment that is not due yet",
    constraints: "Responses imported once by ID; Recorded/Duplicate/Not on roster/Unknown session; required sessions and pass score from sheets; report rebuilt, log kept",
  }),
  tests: [
    { id: "t1", name: "Sign-ins are imported and classified", kind: "local", dataset: "sample", run: "importSignIns", expect: [LOG_CHECK, { type: "log", equals: IMPORT_LOG }], explain: "Recorded, duplicate, not on roster." },
    { id: "t2", name: "The completion report is right", kind: "local", dataset: "sample", run: "buildCompletionReport", expect: [REPORT_CHECK, { type: "log", includes: REPORT_LOG }], explain: "Counts, average, status, notes." },
    { id: "t3", name: "Importing twice adds nothing", kind: "local", dataset: "sample", runs: ["importSignIns", "importSignIns"], expect: [{ type: "rowCount", sheet: "Attendance Log", rows: 11 }, { type: "log", equals: "Imported 0 sign-in(s): 0 recorded, 0 duplicate, 0 not on roster, 0 unknown session." }, { type: "formsUnchanged" }], explain: "Response IDs remember." },
    { id: "t4", name: "A missing pass score stops the run", kind: "local", dataset: "invalid", run: "buildCompletionReport", expect: [{ type: "throws", message: "Pass Score must be a number from 1 to 100." }, { type: "sheetExists", sheet: "Completion Report", not: true }], explain: "Fail before writing." },
    { id: "t5", name: "Building the report imports new sign-ins first", kind: "local", dataset: "sample", run: "buildCompletionReport", expect: [{ type: "log", includes: IMPORT_LOG }, { type: "rowCount", sheet: "Attendance Log", rows: 11 }, REPORT_CHECK], explain: "One click is enough." },
    { id: "t6", name: "Larger data: a renamed session and a learner who has not started", kind: "local", dataset: "larger", run: "buildCompletionReport", expect: [{ type: "cell", sheet: "Attendance Log", a1: "E12", value: "Unknown session" }, R_CELL("A7", "Dana Kim"), R_CELL("H7", "At risk")], explain: "Unknown titles are logged; Dana missed the required sessions." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupTraining", "setupTraining", "onOpen"], expect: [{ type: "menu", name: "Training", items: MENU }, { type: "formCount", count: 1 }, { type: "rowCount", sheet: "Sessions", rows: 4 }], explain: "Idempotent setup creates one form." },
    { id: "t9", name: "Real Google Forms: sign yourself in", kind: "manual", manual: "Install the script, run setupTraining, open the form's link from the log and sign in to two sessions, one of them twice. Run importSignIns and buildCompletionReport. Add a score for Quiz 1 and build the report again. Delete the practice form afterwards.", explain: "Checked with a real form." },
  ],
  extension: {
    title: "A nudge for learners at risk",
    brief: "Add prepareNudges(): a Gmail draft for each At risk learner listing their notes, at most one per learner per week, never sent.",
    requirements: ["Drafts only.", "Remember the week in a Nudged column of the report or in Script Properties.", "Use the notes as the body."],
    acceptance: ["Ben and Luis get one draft each.", "A second run in the same week prepares none.", "All existing tests pass."],
    hints: ["Read Completion Report.", "GmailApp.createDraft(email, subject, body).", "Add the Gmail scope to the manifest."],
  },
  reflection: ["How do you track attendance today?", "What should count as complete in your programme?", "Who acts when someone is at risk?", "Should late sign-ins count?", "What would learners like to see about their own progress?"],
  reliability: {
    runTwice: "Response IDs keep imports unique and the report is rebuilt from the same data, so repeated runs give the same result.",
    missingData: "A missing Form ID, Pass Score or session date stops the run; unknown people and sessions are logged with a result instead of counted; blank scores are ignored.",
    serviceFails: "New log rows are written in one call after all responses are read, so a failure leaves the log as it was.",
    permissions: "The current spreadsheet and Google Forms (read responses).",
    resources: "Appends to Attendance Log and rewrites Completion Report. Never changes the form, the roster or the scores.",
    recovery: "Correct a log row by hand (the next import keeps it), fix titles in Sessions, and build the report again.",
  },
  install: workInstall({
    forms: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupTraining() once: it creates Training Settings, Roster, Sessions, Assignments and Scores and a practice sign-in form, and writes the form's ID.",
    run: "importSignIns after each session, then buildCompletionReport (or the Training menu after reloading).",
    verify: "Attendance Log has one row per response with a result; Completion Report has one row per learner with a status and notes.",
    troubleshoot: [
      { problem: "Every sign-in says Unknown session", fix: "The Session choices in the form differ from the Titles in the Sessions sheet." },
      { problem: "Someone you enrolled says Not on roster", fix: "Their email in the Roster differs from the one they typed; check spelling." },
    ],
    reset: "Clear the Attendance Log rows below the header and delete Completion Report.",
  }),
  recording: {
    hook: "In this lesson we'll track training attendance and completion with Google Forms and Apps Script: sign-ins imported once, a completion report per learner, and the reasons behind every status.",
    objectives: ["Import sign-ins once", "Classify them", "Combine the evidence", "Explain each status"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Three places to check.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sign-in form", show: "Forms tab.", click: "Run tab → Forms", type: "", highlight: "", explain: "Ten sign-ins.", expected: "The simulated form.", action: { tab: "run", sheet: "@forms" } },
      { title: "Each response once", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Response IDs.", expected: "The import highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Import", show: "Run tab.", click: "Function menu → Import sign-ins → Run", type: "", highlight: "h2", explain: "Recorded, duplicate, not on roster.", expected: "Attendance Log.", action: { tab: "run", run: "importSignIns", sheet: "Attendance Log" } },
      { title: "Status rules", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Rules in order.", expected: "learnerStatus highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Report", show: "Run tab.", click: "Function menu → Build the completion report → Run", type: "", highlight: "h5", explain: "One row per learner.", expected: "Completion Report.", action: { tab: "run", run: "buildCompletionReport", sheet: "Completion Report" } },
      { title: "Maya hands in", show: "Experiment 3.", click: "Experiments → Maya hands in the project", type: "", highlight: "h4", explain: "Evidence changes status.", expected: "Maya Complete.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Everyone is at risk", type: "", highlight: "h4", explain: "A flipped comparison.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Tests", show: "Tests tab.", click: "Tests tab → Run all", type: "", highlight: "", explain: "Rules with fixed dates.", expected: "All passing.", action: { tab: "tests" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the training tracker", type: "", highlight: "", explain: "Nudges for at-risk learners.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a training tracker. Next, we'll find upcoming deadlines and prepare reminders and calendar markers for them.",
    optional: "Show the larger dataset: a session renamed in the form becomes Unknown session.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupTraining and complete the authorization.", "Sign in with the form link.", "Run importSignIns and buildCompletionReport.", "Add a score and rebuild the report.", "Delete the practice form."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Training Attendance and Completion Tracker",
    alt: "Track Training Attendance from Google Forms with Apps Script",
    thumbnail: "A sign-in form beside a report with Complete, In progress and At risk tags, text \"Who has finished?\".",
    chapters: ["Attendance in three places", "Importing sign-ins once", "Classifying sign-ins", "Combining the evidence", "Status rules", "The completion report", "Debug the reversed rule", "Extend with AI"],
  },
  officialReferences: [
    { label: "Form.getResponses()", url: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
    { label: "FormResponse class", url: "https://developers.google.com/apps-script/reference/forms/form-response" },
    { label: "Sheet.getLastRow()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
  ],
  glossary: [
    ["Roster", "The list of people enrolled in a programme."],
    ["Sign-in", "A form response saying someone attended a session."],
    ["Attendance log", "An append-only record of every sign-in and its result."],
    ["Required session", "A session every learner must attend to complete."],
    ["Pass score", "The lowest score that counts as passing an assignment."],
    ["At risk", "A learner who missed a required session, failed or is overdue."],
  ],
};
