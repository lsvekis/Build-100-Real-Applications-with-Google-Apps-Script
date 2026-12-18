import fs from "node:fs";
import { prompts, stubFunctions, workInstall } from "../kit/common.mjs";

const DIR = "../../collections/10-professional-capstones/project-094-corporate-training-management-platform/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s94.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { status_: S.status_, issueCertificates: S.issueCertificates });
const STAGE3 = stubFunctions(SRC, { issueCertificates: S.issueCertificates });

const D = (iso) => ({ __date: iso });
const NOW = D("2026-03-16T13:00:00.000Z");
const CAL_ID = "training@riverside.example";
const SET = [["Setting", "Value"], ["Calendar ID", CAL_ID], ["Assessment Form ID", "form-assessment"], ["Certificate Template ID", "virtual-template-cert"], ["Certificates Folder ID", "virtual-folder-certs"]];
const COURSES = [["Course ID", "Title", "Sessions required", "Pass mark (%)"], ["SEC", "Security basics", 2, 80], ["SHE", "Sheets for analysts", 1, 70]];
const SE_HEAD = ["Session ID", "Course ID", "Title", "Start", "End", "Room", "Event ID"];
const SESSIONS = [SE_HEAD,
  ["S-1", "SEC", "Security basics, part 1", D("2026-03-10T14:00:00.000Z"), D("2026-03-10T16:00:00.000Z"), "Room A", "ev-s1@virtual.calendar"],
  ["S-2", "SEC", "Security basics, part 2", D("2026-03-12T14:00:00.000Z"), D("2026-03-12T16:00:00.000Z"), "Room A", "ev-s2@virtual.calendar"],
  ["S-3", "SHE", "Sheets for analysts", D("2026-03-09T13:00:00.000Z"), D("2026-03-09T16:00:00.000Z"), "Online", "ev-s3@virtual.calendar"],
  ["S-4", "SHE", "Sheets for analysts (repeat)", D("2026-03-18T13:00:00.000Z"), D("2026-03-18T16:00:00.000Z"), "Online", ""],
  ["S-5", "SEC", "Security basics, part 1 (repeat)", D("2026-03-25T16:00:00.000Z"), D("2026-03-25T14:00:00.000Z"), "Room B", ""]];
const ATT = [["Session ID", "Email", "Present"], ["S-1", "ana.silva@riverside.example", true], ["S-1", "ben.okafor@riverside.example", true], ["S-1", "keiko.sato@riverside.example", true], ["S-2", "ana.silva@riverside.example", true], ["S-2", "ben.okafor@riverside.example", false], ["S-2", "keiko.sato@riverside.example", true], ["S-3", "luis.ortega@riverside.example", true], ["S-3", "maya.chen@riverside.example", true]];
const E_HEAD = ["Course ID", "Name", "Email", "Sessions attended", "Best score", "Status", "Certificate ID"];
const E = (c, name, email) => [c, name, email, "", "", "", ""];
const ENROL = [E_HEAD, E("SEC", "Ana Silva", "ana.silva@riverside.example"), E("SEC", "Ben Okafor", "ben.okafor@riverside.example"), E("SEC", "Keiko Sato", "keiko.sato@riverside.example"), E("SEC", "Dev Patel", "dev.patel@riverside.example"), E("SHE", "Luis Ortega", "luis.ortega@riverside.example"), E("SHE", "Maya Chen", "maya.chen@riverside.example")];
const Q = { s1: "What should you do with a suspicious email?", s2: "How long must a password be?", s3: "When do you lock your screen?", s4: "Who may know your password?", h1: "Which function adds up a range?", h2: "Where do you freeze the header row?", h3: "Does a filter view change what others see?" };
const KEY = [["Course ID", "Question", "Correct answer"], ["SEC", Q.s1, "Report it"], ["SEC", Q.s2, "At least 12 characters"], ["SEC", Q.s3, "Every time I leave my desk"], ["SEC", Q.s4, "Nobody"], ["SHE", Q.h1, "SUM"], ["SHE", Q.h2, "View, Freeze"], ["SHE", Q.h3, "No"]];
const CH = { s1: ["Report it", "Delete it", "Reply to ask"], s2: ["At least 8 characters", "At least 12 characters"], s3: ["Every time I leave my desk", "At the end of the day"], s4: ["Nobody", "My manager", "IT"], h1: ["SUM", "COUNT", "ADD"], h2: ["View, Freeze", "Format, Freeze"], h3: ["No", "Yes"] };
const ITEMS = [{ type: "TEXT", title: "Email", required: true }, { type: "TEXT", title: "Course ID", required: true }].concat(Object.keys(Q).map(k => ({ type: "MULTIPLE_CHOICE", title: Q[k], choices: CH[k] })));
const resp = (id, ts, email, course, answers) => ({ id, timestamp: ts, answers: Object.assign({ "Email": email, "Course ID": course }, answers) });
const SEC_ALL = { [Q.s1]: "Report it", [Q.s2]: "At least 12 characters", [Q.s3]: "Every time I leave my desk", [Q.s4]: "Nobody" };
const RESPONSES = [
  resp("resp-0001", "2026-03-12T17:00:00Z", "keiko.sato@riverside.example", "SEC", { [Q.s1]: "Report it", [Q.s2]: "At least 8 characters", [Q.s3]: "Every time I leave my desk", [Q.s4]: "My manager" }),
  resp("resp-0002", "2026-03-13T15:00:00Z", "Ana.Silva@riverside.example", "SEC", SEC_ALL),
  resp("resp-0003", "2026-03-14T10:00:00Z", "keiko.sato@riverside.example", "SEC", Object.assign({}, SEC_ALL, { [Q.s2]: "At least 8 characters" })),
  resp("resp-0004", "2026-03-14T11:00:00Z", "luis.ortega@riverside.example", "SHE", { [Q.h1]: "SUM", [Q.h2]: "Format, Freeze", [Q.h3]: "No" }),
  resp("resp-0005", "2026-03-15T09:00:00Z", "maya.chen@riverside.example", "SHE", { [Q.h1]: "SUM", [Q.h2]: "View, Freeze", [Q.h3]: "No" }),
  resp("resp-0006", "2026-03-15T12:00:00Z", "dev.patel@riverside.example", "SECURITY", SEC_ALL),
];
const SC_HEAD = ["Response ID", "Submitted", "Email", "Course ID", "Score", "Result"];
const SCORES = [SC_HEAD, ["resp-0001", D("2026-03-12T17:00:00.000Z"), "keiko.sato@riverside.example", "SEC", 50, "Fail"]];
const TEMPLATE = "! Certificate of completion\n{{Name}}\nhas completed {{Course}}\nwith a score of {{Score}}%\n{{Date}}";
const DRIVE = { folders: [{ id: "virtual-folder-certs", name: "Certificates" }, { id: "virtual-folder-templates", name: "Templates" }], files: [{ id: "virtual-template-cert", name: "Certificate template", parent: "virtual-folder-templates", doc: TEMPLATE }] };
const EVENTS = [
  { id: "ev-s1@virtual.calendar", title: "Security basics, part 1 (SEC)", start: "2026-03-10 10:00", end: "2026-03-10 12:00", location: "Room A" },
  { id: "ev-s2@virtual.calendar", title: "Security basics, part 2 (SEC)", start: "2026-03-12 10:00", end: "2026-03-12 12:00", location: "Room A" },
  { id: "ev-s3@virtual.calendar", title: "Sheets for analysts (SHE)", start: "2026-03-09 09:00", end: "2026-03-09 12:00", location: "Online" },
];
const CAL = { calendars: [{ id: CAL_ID, name: "Training", owned: true, events: EVENTS }] };
const FORMS = (responses) => [{ id: "form-assessment", title: "Training assessment", accepting: true, items: ITEMS, responses }];
const SHEETS = { Settings: SET, Courses: COURSES, Sessions: SESSIONS, Attendance: ATT, Enrolments: ENROL, "Answer Key": KEY, Scores: SCORES };
const ds = (label, sheets, responses, drive) => ({ label, sheets: Object.assign({}, SHEETS, sheets || {}), forms: FORMS(responses || RESPONSES), calendar: CAL, drive: drive || DRIVE });

const RUNS = (names, extra) => Object.assign({ runs: names }, extra || {});
const GLOG = "Assessments: 4 graded, 1 already graded, 1 to check.";
const SLOG = "Sessions: 1 scheduled, 3 already scheduled, 1 to check. No invitations were sent.";
const ULOG = "Enrolments: 2 Complete, 2 In progress, 2 Not passed.";
const CLOG = "Certificates: 2 issued. Nothing was emailed or shared.";
const MENU = ["Schedule sessions→scheduleSessions", "Grade assessments→gradeAssessments", "Update completion→updateCompletion", "Issue certificates→issueCertificates", "Completion report→completionReport", "Install the nightly trigger→installNightlyTrigger"];
const ST = { ana: "Complete", ben: "In progress: 1 of 2 sessions", keiko: "Not passed: best score 75%, pass mark 80%", dev: "In progress: 0 of 2 sessions", luis: "Not passed: best score 67%, pass mark 70%", maya: "Complete" };
const PASSMARK_ERR = "Courses: SEC has the pass mark 80%. Use a number from 1 to 100.";
const AT_RISK_FN = `/** Logs the enrolments that are still in progress. */
function atRisk() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TRAIN.enrolSheet).getDataRange().getValues().slice(1);
  const names = rows.filter(r => String(r[EN.status]).indexOf("In progress") === 0).map(r => r[EN.name] + " (" + r[EN.course] + ")");
  const text = "At risk: " + (names.length ? names.join(", ") : "nobody");
  console.log(text);
  return names.length;
}`;
// Larger: statuses already worked out, Ana's certificate issued, and a copy of Maya's left by a run that stopped halfway.
const ENROL_L = [E_HEAD,
  ["SEC", "Ana Silva", "ana.silva@riverside.example", 2, 100, "Complete", "virtual-cert-ana"],
  ["SEC", "Ben Okafor", "ben.okafor@riverside.example", 1, "", ST.ben, ""],
  ["SEC", "Keiko Sato", "keiko.sato@riverside.example", 2, 75, ST.keiko, ""],
  ["SEC", "Dev Patel", "dev.patel@riverside.example", 0, "", ST.dev, ""],
  ["SHE", "Luis Ortega", "luis.ortega@riverside.example", 1, 67, ST.luis, ""],
  ["SHE", "Maya Chen", "maya.chen@riverside.example", 1, 100, "Complete", ""],
  ["SHE", "Omar Haddad", "omar.haddad@riverside.example", 0, "", "In progress: 0 of 1 sessions", ""],
  ["SHE", "Priya Nair", "priya.nair@riverside.example", 0, "", "In progress: 0 of 1 sessions", ""],
  ["SEC", "Sam Lee", "sam.lee@riverside.example", 0, "", ST.dev, ""]];
const DRIVE_L = { folders: DRIVE.folders, files: DRIVE.files.concat([
  { id: "virtual-cert-ana", name: "Certificate SEC Ana Silva", parent: "virtual-folder-certs", doc: "! Certificate of completion\nAna Silva\nhas completed Security basics\nwith a score of 100%\n15 March 2026" },
  { id: "virtual-cert-maya", name: "Certificate SHE Maya Chen", parent: "virtual-folder-certs", doc: TEMPLATE },
]) };
const COURSES_BAD = [COURSES[0], ["SEC", "Security basics", 2, "80%"], COURSES[2]];
const TRACE = JSON.stringify([
  ["Sessions", "S-4 has no event, S-5 ends before it starts", "S-4 scheduled, S-5 to check"],
  ["Form responses", "6 responses, resp-0001 already graded", "5 new"],
  ["score_", "answers compared with the Answer Key", "Ana 100, Keiko 75, Luis 67, Maya 100"],
  ["Scores", "SECURITY is not a course", "Check: unknown course SECURITY"],
  ["status_", "attendance first, then the best score", "2 Complete, 2 In progress, 2 Not passed"],
  ["issueCertificates", "Complete without a Certificate ID", "2 Docs from the template"],
  ["completionReport", "per course", "SEC average 88, SHE 84"],
]);

export default {
  number: 94,
  difficulty: "Advanced",
  learningMinutes: 100,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "A training management platform built from one spreadsheet. Courses, sessions, enrolments and attendance live in sheets. The platform schedules each session once in Google Calendar without inviting anyone, grades assessment form responses against an Answer Key once per response, works out every enrolment's status from attendance and the best score, issues one certificate Doc per completed enrolment from a template, and writes a completion report. A nightly trigger grades and updates under a lock. Nothing is emailed, shared or deleted.",
  problem: "Training coordinators copy session dates into calendars by hand, mark quizzes one by one, chase who has finished, and make certificates in a word processor. Mistakes creep in, people get two certificates or none, and nobody can say quickly how a course is doing.",
  audience: "HR, learning and development, and team leads who run internal courses with Google Workspace.",
  value: "Sessions scheduled and quizzes graded in one click, statuses that explain what is missing, certificates that are never duplicated, and a course report that is always up to date.",
  preview: "With the sample data, Schedule sessions creates one event for S-4, keeps the three that already have events and marks S-5, whose end is before its start. Grade assessments grades four new responses, skips the one already graded and marks a response for an unknown course. Update completion gives Ana and Maya Complete, Ben and Dev In progress with the sessions they still need, and Keiko and Luis Not passed with their best score and the pass mark. Issue certificates makes two certificate Docs; running it again makes none.",
  prerequisites: ["Projects 31–40 (Forms and Calendar).", "Project 89 (idempotent steps and LockService)."],
  services: ["SpreadsheetApp", "FormApp", "CalendarApp", "DriveApp", "DocumentApp", "LockService", "ScriptApp"],
  learningObjectives: [
    "Keep courses, sessions, enrolments and attendance as configuration and data in sheets.",
    "Create Calendar events once per session, without guests, and record their IDs.",
    "Grade Form responses against an answer key exactly once per response ID.",
    "Work out a status that explains what is missing, in a pure, tested function.",
    "Issue certificates from a Docs template without duplicates, even after a failed run.",
    "Run grading and updates nightly under a lock with one installed trigger.",
  ],
  concepts: {
    js: [
      { name: "Lookup objects", text: "courseOf, attended and best are objects keyed by session or by course|email." },
      { name: "Pure functions", text: "score_ and status_ take plain values, so Tests.gs can check them." },
      { name: "Math.max with a default", text: "The best score starts at -1 for a person with no score yet." },
      { name: "Early returns", text: "status_ checks attendance first, then the score." },
      { name: "try … finally", text: "The lock is always released." },
    ],
    services: [
      { name: "FormApp responses", text: "FormResponse.getId() is the key that stops double grading." },
      { name: "CalendarApp.createEvent()", text: "Without a guests option nobody is invited." },
      { name: "File.makeCopy()", text: "Copies the certificate template into the folder." },
      { name: "LockService", text: "One run at a time for certificates and the nightly job." },
    ],
    classes: [
      { name: "Sessions row", text: "Session ID | Course ID | Title | Start | End | Room | Event ID." },
      { name: "Enrolments row", text: "Course ID | Name | Email | Sessions attended | Best score | Status | Certificate ID." },
      { name: "Scores row", text: "Response ID | Submitted | Email | Course ID | Score | Result." },
    ],
    methods: [
      { name: "Form.getResponses()", returns: "FormResponse[]", params: "", text: "Every submitted response.", context: "Forms", doc: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
      { name: "FormResponse.getId()", returns: "String", params: "", text: "Recorded in Scores so a response is graded once.", context: "Forms", doc: "https://developers.google.com/apps-script/reference/forms/form-response#getId()" },
      { name: "Calendar.createEvent(title, startTime, endTime, options)", returns: "CalendarEvent", params: "String, Date, Date, Object", text: "One event per session; no guests.", context: "Calendar", doc: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "A certificate from the template.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "Body.replaceText(searchPattern, replacement)", returns: "Element", params: "String, String", text: "Fills {{Name}}, {{Course}}, {{Score}} and {{Date}}.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "Stops two runs from issuing the same certificate.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
    ],
    mistakes: [
      "Grading every response on every run, which doubles the Scores rows.",
      "Creating a new event each time Schedule sessions runs.",
      "Adding participants as guests, which sends invitations.",
      "Copying the template again after a run stopped halfway, which makes a second certificate.",
      "Comparing emails without lower-casing them, so a capital letter loses a score.",
    ],
    limitations: [
      "Grading compares exact answers; open-text questions need a person.",
      "Attendance is entered in the sheet; the platform does not read meeting reports.",
      "Certificates are Docs in a folder: share or export them yourself when you decide to.",
      "In the lesson Forms, Calendar, Drive and Docs are simulated; nothing runs against a real account.",
    ],
  },
  requirements: [
    "scheduleSessions(): one event per session without an Event ID, no guests; End must be after Start; the event ID is written back.",
    "gradeAssessments(): only responses whose ID is not in Scores; score = % of Answer Key questions answered exactly; Pass at or above the course's pass mark; unknown courses are marked for checking.",
    "updateCompletion(): attendance from Present = TRUE, best score per course and email (lower case); status Complete, In progress (with what is missing) or Not passed (with the score and pass mark).",
    "issueCertificates(): under a lock, one Doc per Complete enrolment without a Certificate ID; an existing file with the certificate's name is reused; nothing is emailed or shared.",
    "completionReport() writes one row per course; nightly() grades and updates under a lock; installNightlyTrigger() keeps exactly one daily trigger.",
  ],
  entry: "gradeAssessments",
  functions: [
    { name: "scheduleSessions", label: "Schedule sessions", file: "Code.gs" },
    { name: "gradeAssessments", label: "Grade assessments", file: "Code.gs" },
    { name: "updateCompletion", label: "Update completion", file: "Code.gs" },
    { name: "issueCertificates", label: "Issue certificates", file: "Code.gs" },
    { name: "completionReport", label: "Completion report", file: "Code.gs" },
    { name: "nightly", label: "Nightly job (grade and update)", file: "Code.gs" },
    { name: "installNightlyTrigger", label: "Install the nightly trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Training menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTraining", label: "Create the training sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Scheduling, grading, status, certificates, report and the nightly job" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for score_ and status_" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and a certificate template" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Enrolments",
  outputSheet: "Scores",
  datasets: {
    sample: ds("Sample (two courses, five sessions, six responses)"),
    larger: ds("Larger (nine enrolments, statuses worked out, a certificate left halfway by a stopped run)", { Enrolments: ENROL_L }, null, DRIVE_L),
    invalid: ds("Invalid (the SEC pass mark is typed as 80%)", { Courses: COURSES_BAD }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Execution log of gradeAssessments", dataset: "sample", run: "gradeAssessments", text: GLOG, expect: [{ type: "log", equals: GLOG }] },
    { label: "Execution log of scheduleSessions", dataset: "sample", run: "scheduleSessions", text: SLOG, expect: [{ type: "log", equals: SLOG }, { type: "noInvites" }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Courses (Course ID | Title | Sessions required | Pass mark (%))", "Sessions (Session ID | Course ID | Title | Start | End | Room | Event ID)", "Attendance (Session ID | Email | Present)", "Enrolments (Course ID | Name | Email | Sessions attended | Best score | Status | Certificate ID)", "Answer Key (Course ID | Question | Correct answer)", "Scores (Response ID | Submitted | Email | Course ID | Score | Result)", "Report (written by completionReport)"],
    values: [{ key: "Pass mark (%)", value: "1 to 100", note: "Courses: a number, not text like 80%" }, { key: "Certificate name", value: "Certificate <Course ID> <Name>", note: "Used to find a copy left by a stopped run" }, { key: "Nightly hour", value: "6", note: "installNightlyTrigger: about 06:00" }],
    scriptProperties: [],
    folderIds: [{ key: "Certificates Folder ID", note: "In the Settings sheet" }, { key: "Certificate Template ID", note: "In the Settings sheet" }, { key: "Assessment Form ID", note: "In the Settings sheet" }, { key: "Calendar ID", note: "In the Settings sheet" }],
    api: "None. Forms, Calendar, Drive and Docs through Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Courses and settings", kind: "data", highlight: "h1", input: "Settings, Courses, Answer Key", output: "Checked configuration", methods: ["Range.getValues()"], text: "A bad pass mark stops the run.", errors: "Use a number from 1 to 100." },
      { id: "schedule", label: "Schedule sessions", kind: "process", highlight: "h1", input: "Sessions", output: "Calendar events", methods: ["Calendar.createEvent()"], text: "Once per session, no guests.", errors: "End must be after Start" },
      { id: "grade", label: "Grade responses", kind: "process", highlight: "h2", input: "Form responses", output: "Scores rows", methods: ["Form.getResponses()", "FormResponse.getId()"], text: "Once per response ID.", errors: "unknown course" },
      { id: "status", label: "Work out statuses", kind: "process", highlight: "h3", input: "Attendance, Scores", output: "Enrolments", methods: ["Range.setValues()"], text: "What is missing, in words.", errors: "" },
      { id: "certify", label: "Issue certificates", kind: "output", highlight: "h4", input: "Complete enrolments", output: "Certificate Docs", methods: ["File.makeCopy()", "Body.replaceText()"], text: "Reused, never duplicated.", errors: "" },
      { id: "nightly", label: "Nightly and report", kind: "output", highlight: "h5", input: "Trigger", output: "Updated statuses, Report", methods: ["LockService.getScriptLock()", "ScriptApp.newTrigger()"], text: "One run at a time.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Each session is scheduled once", file: "Code.gs", start: "function scheduleSessions() {", end: "    sh.getRange(i + 1, 7).setValue(event.getId());",
      explain: "Rows with an Event ID are kept. A row whose End is not after its Start is marked. Otherwise one event is created with the room as its location and no guests, and its ID is written to the row.",
      why: "The Event ID is the record that the step is done, so running the menu again never doubles events. Without guests, nobody receives an invitation until the coordinator decides to add them in Calendar.",
      input: "S-4 without an event, S-5 ending before it starts", output: SLOG,
      methods: ["Calendar.createEvent()", "CalendarEvent.getId()"], concepts: ["idempotent step", "no side effects on people"],
      risks: "Adding a guests option would email every participant.",
      modify: "Fix S-5's times (Experiment 4)." },
    { id: "h2", title: "Each response is graded once", file: "Code.gs", start: "function gradeAssessments() {", end: "    scores.appendRow([resp.getId(), resp.getTimestamp(), email, course].concat(result));",
      explain: "The response IDs already in Scores are read first. Each new response's answers are collected by question title; the email is lower-cased; an unknown course is marked for checking; otherwise the score and Pass or Fail are recorded with the response ID.",
      why: "The response ID is the key: a second run skips every response it has already graded, so Scores never doubles.",
      input: "6 responses, resp-0001 already graded", output: GLOG,
      methods: ["Form.getResponses()", "FormResponse.getId()", "ItemResponse.getResponse()"], concepts: ["idempotency key", "normalising data"],
      risks: "Without lower-casing, Ana.Silva@… and ana.silva@… are different people (Investigation 2).",
      modify: "Change an answer in the Answer Key (Experiment 3)." },
    { id: "h3", title: "A status that says what is missing", file: "Code.gs", start: "function status_(attended, required, best, pass) {", end: "  return \"Complete\";",
      explain: "Attendance is checked first, then whether an assessment was taken, then the best score against the pass mark. Only someone who meets all three is Complete.",
      why: "In progress: 1 of 2 sessions tells the person and the coordinator exactly what to do next, and the pure function is easy to test.",
      input: "Keiko: 2 of 2 sessions, best 75, pass mark 80", output: ST.keiko,
      methods: ["Comparison operators"], concepts: ["pure function", "explainable status"],
      risks: "Using <= instead of < would fail someone who scored exactly the pass mark (Exercise 4).",
      modify: "Lower the SEC pass mark (Experiment 1)." },
    { id: "h4", title: "Certificates without duplicates", file: "Code.gs", start: "function issueCertificates() {", end: "      sh.getRange(i + 1, EN.certificate + 1).setValue(file.getId());",
      explain: "Under a script lock, each Complete enrolment without a Certificate ID gets a certificate: a file with the certificate's name in the folder is reused, otherwise the template is copied. The placeholders are filled and the file ID is written back.",
      why: "If a run stops after copying but before writing the ID, the next run finds the copy by name instead of making a second one. The lock stops two people issuing at once.",
      input: "Ana and Maya Complete", output: CLOG,
      methods: ["Folder.getFilesByName()", "File.makeCopy()", "Body.replaceText()"], concepts: ["recovery after a partial run", "locking"],
      risks: "Always copying the template leaves two certificates for the same person (Investigation 3).",
      modify: "Change the certificate date format (Exercise 2)." },
    { id: "h5", title: "The nightly job", file: "Code.gs", start: "function nightly() {", end: "  console.log(\"nightly() will run every day at about 06:00.\");",
      explain: "nightly() grades new responses and updates every status while holding the script lock; a run that cannot get the lock skips. installNightlyTrigger() removes any old nightly triggers and creates exactly one daily trigger.",
      why: "Statuses stay current without anyone clicking, and overlapping runs cannot interleave.",
      input: "06:00 every day", output: "Scores and Enrolments up to date",
      methods: ["LockService.getScriptLock()", "ScriptApp.newTrigger()"], concepts: ["scheduled automation", "one trigger"],
      risks: "Installing a trigger without removing old ones runs the job several times a night.",
      modify: "Add attendance to the report (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the training data", action: "Open Courses, Sessions, Enrolments and Scores.", control: "Data tab", data: "Two courses, five sessions, one response graded.", expected: "Which session has no event yet?", explain: "S-4 (S-5 has its times the wrong way round).", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Scores", a1: "A2", value: "resp-0001" }] } },
    { title: "Score the responses", action: "Write score_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Four responses graded; Ana scores 100.", explain: "Exact answers, a whole percentage.", checkpoint: { label: "Responses are graded once", cases: [{ dataset: "sample", run: "gradeAssessments", expect: [{ type: "log", equals: GLOG }, { type: "cell", sheet: "Scores", a1: "E3", value: 100 }] }] } },
    { title: "Work out the statuses", action: "Write status_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Keiko is Not passed, Ben In progress.", explain: "Attendance first, then the score.", checkpoint: { label: "Statuses explain what is missing", cases: [{ dataset: "sample", run: "nightly", expect: [{ type: "cell", sheet: "Enrolments", a1: "F4", value: ST.keiko }, { type: "cell", sheet: "Enrolments", a1: "F3", value: ST.ben }] }] } },
    { title: "Issue certificates", action: "Write issueCertificates(). Click Check Step, then run it twice.", control: "Check Step", code: "@solution", expected: "Two certificates; the second run issues none.", explain: "Reuse by name, write the ID.", checkpoint: { label: "Certificates are issued once", cases: [RUNS(["nightly", "issueCertificates"], { dataset: "sample", expect: [{ type: "log", equals: CLOG }, { type: "fileCount", folder: "virtual-folder-certs", count: 2 }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A lower pass mark", start: "sample", predict: { question: "The SEC pass mark becomes 75. What is Keiko's status after the nightly job?", choices: ["Complete", "Not passed", "In progress"], answer: "Complete" }, change: "Set Courses D2 to 75.", ops: [{ op: "setCell", sheet: "Courses", a1: "D2", value: 75 }], run: "nightly", expected: "Keiko's best score of 75 now passes.", expect: [{ type: "cell", sheet: "Enrolments", a1: "F4", value: "Complete" }], explain: "Policy lives in the sheet; the code reads it every run." },
    { id: "e2", title: "Ben attends part 2", start: "sample", predict: { question: "Ben is marked present at S-2. What does his status say?", choices: ["In progress: assessment not taken", "Complete", "In progress: 2 of 2 sessions"], answer: "In progress: assessment not taken" }, change: "Set Attendance C6 to TRUE.", ops: [{ op: "setCell", sheet: "Attendance", a1: "C6", value: true }], run: "nightly", expected: "Ben has every session but no score.", expect: [{ type: "cell", sheet: "Enrolments", a1: "F3", value: "In progress: assessment not taken" }], explain: "The status names the next missing piece." },
    { id: "e3", title: "The answer key changes", start: "sample", predict: { question: "The password answer becomes At least 8 characters. What happens to Ana?", choices: ["Not passed with 75%", "Still Complete", "Check"], answer: "Not passed with 75%" }, change: "Set Answer Key C3 to At least 8 characters.", ops: [{ op: "setCell", sheet: "Answer Key", a1: "C3", value: "At least 8 characters" }], run: "nightly", expected: "Ana now has 3 of 4 right.", expect: [{ type: "cell", sheet: "Enrolments", a1: "F2", value: "Not passed: best score 75%, pass mark 80%" }], explain: "New responses are graded with the key as it is now; responses already in Scores are not graded again." },
    { id: "e4", title: "Fix S-5's times", start: "sample", predict: { question: "S-5 ends at 14:00 instead of 10:00. Which Event ID does it get?", choices: ["ev0002@virtual.calendar", "ev0001@virtual.calendar", "None"], answer: "ev0002@virtual.calendar" }, change: "Set Sessions E6 to 2026-03-25 14:00.", ops: [{ op: "setCell", sheet: "Sessions", a1: "E6", value: D("2026-03-25T18:00:00.000Z") }], run: "scheduleSessions", expected: "S-4 and S-5 are scheduled, nobody is invited.", expect: [{ type: "cell", sheet: "Sessions", a1: "G6", value: "ev0002@virtual.calendar" }, { type: "noInvites" }], explain: "Fixing the data is enough; the next run picks the row up." },
    { id: "e5", title: "Dev attends part 1", start: "sample", predict: { question: "Dev is added as present at S-1. What does his status say?", choices: ["In progress: 1 of 2 sessions", "In progress: 0 of 2 sessions", "Complete"], answer: "In progress: 1 of 2 sessions" }, change: "Add an Attendance row: S-1, dev.patel@riverside.example, TRUE.", ops: [{ op: "appendRow", sheet: "Attendance", row: ["S-1", "dev.patel@riverside.example", true] }], run: "nightly", expected: "Dev has one of two sessions.", expect: [{ type: "cell", sheet: "Enrolments", a1: "F5", value: "In progress: 1 of 2 sessions" }], explain: "Attendance is counted per course and email." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run", objective: "Explain what each step did.", instructions: "Run gradeAssessments, nightly and scheduleSessions, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the execution log.", "Read the Status column.", "Read the Event ID column."], verify: { answers: [{ q: "How many responses does gradeAssessments grade on the sample?", accept: ["4", "four"] }, { q: "Which session gets a new event?", accept: ["S-4", "s-4"] }, { q: "What is Keiko's best score?", accept: ["75", "75%"] }] }, solution: { text: "4; S-4; 75." }, explanation: "Each step records what it did, so the next run knows." },
    { id: "x2", kind: "modify", title: "An ISO date on certificates", objective: "Change the certificate.", instructions: "Change the date on certificates to the yyyy-MM-dd format (2026-03-16).", starter: { dataset: "sample", code: "solution" }, expected: "Ana's certificate says 2026-03-16.", hints: ["Find {{Date}}.", "Utilities.formatDate's last argument.", "yyyy-MM-dd."], verify: { cases: [RUNS(["nightly", "issueCertificates"], { dataset: "sample", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: "2026-03-16" }] })] }, solution: { patches: [{ file: "Code.gs", find: "Session.getScriptTimeZone(), \"d MMMM yyyy\")", replace: "Session.getScriptTimeZone(), \"yyyy-MM-dd\")" }] }, explanation: "One format string controls the date." },
    { id: "x3", kind: "build", title: "Who is at risk?", objective: "Use the statuses.", instructions: "Add atRisk(): after the nightly job it logs At risk: Ben Okafor (SEC), Dev Patel (SEC)", starter: { dataset: "sample", code: "solution" }, expected: "At risk: Ben Okafor (SEC), Dev Patel (SEC)", hints: ["Read Enrolments.", "Status starts with In progress.", "Join name (course)."], verify: { cases: [RUNS(["nightly", "atRisk"], { dataset: "sample", expect: [{ type: "log", equals: "At risk: Ben Okafor (SEC), Dev Patel (SEC)" }] })] }, solution: { patches: [{ file: "Code.gs", find: "function onOpen() {", replace: AT_RISK_FN + "\n\nfunction onOpen() {" }] }, explanation: "A short list for the coordinator's weekly check." },
    { id: "x4", kind: "test", title: "Test the exact pass mark", objective: "Protect the boundary.", instructions: "Add a test: status_(2, 2, 80, 80) is Complete. Verify runs your tests on the real code and on a version that uses <= instead of <.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["Copy a status_ test.", "Score equal to the pass mark.", "Expect Complete."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (best < pass) return", replace: "  if (best <= pass) return" }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch a wrong boundary" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"all sessions and a high score are Complete\"", replace: "    test_(\"exactly the pass mark is Complete\", () => {\n      assertEqual_(status_(2, 2, 80, 80), \"Complete\");\n    }),\n    test_(\"all sessions and a high score are Complete\"" }] }, explanation: "Boundaries are where off-by-one mistakes hide." },
    { id: "x5", kind: "extend", title: "Attendance in the report", objective: "Add a measure.", instructions: "Add an Attendance % column to the Report: the sessions attended by the course's enrolments as a percentage of the sessions they need, rounded. SEC is 63.", starter: { dataset: "sample", code: "solution" }, expected: "Report H1 Attendance %, H2 63, H3 100.", hints: ["Add the header.", "Sum EN.attended for the course.", "Divide by enrolments × sessions required."], verify: { cases: [RUNS(["nightly", "completionReport"], { dataset: "sample", expect: [{ type: "cell", sheet: "Report", a1: "H1", value: "Attendance %" }, { type: "cell", sheet: "Report", a1: "H2", value: 63 }, { type: "cell", sheet: "Report", a1: "H3", value: 100 }] })] }, solution: { patches: [{ file: "Code.gs", find: "\"Not passed\", \"Average best score\"]];", replace: "\"Not passed\", \"Average best score\", \"Attendance %\"]];" }, { file: "Code.gs", find: "    out.push([id, courses[id].title, mine.length, count(\"Complete\"), count(\"In progress\"), count(\"Not passed\"), avg]);", replace: "    const need = mine.length * courses[id].sessions;\n    const att = need ? Math.round(mine.reduce((s, r) => s + (Number(r[EN.attended]) || 0), 0) / need * 100) : \"\";\n    out.push([id, courses[id].title, mine.length, count(\"Complete\"), count(\"In progress\"), count(\"Not passed\"), avg, att]);" }] }, explanation: "The report grows with one column and one calculation." },
  ],
  investigations: [
    { id: "d1", title: "80% is not a number", scenario: "Grade assessments stopped with an error after someone edited the Courses sheet.", start: "invalid", run: "gradeAssessments", expected: GLOG, actual: PASSMARK_ERR, symptoms: ["Nothing was added to Scores", "Courses D2 shows 80%", "The message names SEC"], objective: "Find why the run stops before grading.", hints: ["Read the message.", "Look at Courses D2.", "What does Number(\"80%\") give?"], cause: { question: "What is the cause?", options: ["The pass mark was typed as text with a % sign, so it is not a number from 1 to 100", "The form is closed", "The Answer Key is empty", "The calendar is missing"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Courses", a1: "D2", value: 80 }] }, verify: { cases: [{ useCurrentState: true, run: "gradeAssessments", expect: [{ type: "log", equals: GLOG }] }] }, explanation: "Type 80 in a cell formatted as a number. The check stops the run before any response is graded with a wrong pass mark.", prevention: "Check configuration first and stop with a message that names the cell." },
    { id: "d2", title: "Ana is still waiting", scenario: "Ana passed with 100% yesterday, but her status says In progress: assessment not taken.", start: "sample", patches: [{ file: "Code.gs", find: "  const email = String(answers[\"Email\"] || \"\").trim().toLowerCase();", replace: "  const email = String(answers[\"Email\"] || \"\").trim();" }], run: "nightly", expected: "Ana: Complete", actual: "Ana: In progress: assessment not taken", symptoms: ["Scores has Ana's row with 100", "The email there is Ana.Silva@riverside.example", "Maya, who typed in lower case, is Complete"], objective: "Find why a recorded score is not counted.", hints: ["Compare the emails in Scores and Enrolments.", "How is the key built?", "Which side is lower-cased?"], cause: { question: "What is the cause?", options: ["The form email is no longer lower-cased, so Ana.Silva@… does not match ana.silva@…", "Ana missed a session", "The pass mark is too high", "The response was graded twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "nightly", expect: [{ type: "cell", sheet: "Enrolments", a1: "F2", value: "Complete" }] }] }, explanation: "People type emails in any case. Normalise before you compare or store.", prevention: "Lower-case and trim every email in one place, and test a capitalised one." },
    { id: "d3", title: "Two certificates for Maya", scenario: "Yesterday's certificate run stopped halfway. After running it again, Maya has two certificate files.", start: "larger", patches: [{ file: "Code.gs", find: "      const file = existing.hasNext() ? existing.next() : template.makeCopy(name, folder);", replace: "      const file = template.makeCopy(name, folder);" }], run: "issueCertificates", expected: "One Certificate SHE Maya Chen", actual: "Two files named Certificate SHE Maya Chen", symptoms: ["One copy still shows {{Name}}", "Maya's Certificate ID is the newer file", "Ana is not touched"], objective: "Find why a stopped run leads to a duplicate.", hints: ["What did the stopped run leave behind?", "What does the code do before copying?", "Which call finds a file by name?"], cause: { question: "What is the cause?", options: ["The code always copies the template instead of reusing the copy the stopped run left", "Maya is enrolled twice", "The lock was not released", "The folder ID is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "issueCertificates", expect: [{ type: "fileCount", folder: "virtual-folder-certs", nameIncludes: "Maya", count: 1 }, { type: "cell", sheet: "Enrolments", a1: "G7", value: "virtual-cert-maya" }] }] }, explanation: "Between copying and writing the ID there is a gap. Looking for the file by name closes it. Delete the extra file yourself after checking it.", prevention: "Make every step that creates something find its earlier result first." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does a second Grade assessments run add no rows?", options: ["Response IDs already in Scores are skipped", "The form stops accepting responses", "The trigger is removed", "Scores is cleared first"], answer: 0, explain: "The response ID is the idempotency key.", misconception: "Running twice must be safe.", codeRef: "h2", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why are sessions scheduled without guests?", options: ["So nobody is invited until the coordinator decides", "Guests are not supported", "To save quota", "Events with guests cannot have a room"], answer: 0, explain: "Invitations are emails to people.", misconception: "Automation should not message people on its own.", codeRef: "h1", concept: "Safe side effects" },
    { id: "q3", category: "method", type: "mc", q: "Which call gives the key that stops double grading?", options: ["FormResponse.getId()", "FormResponse.getTimestamp()", "Form.getTitle()", "ItemResponse.getItem()"], answer: 0, explain: "Each response has a stable ID.", misconception: "Timestamps can repeat.", codeRef: "h2", concept: "Forms" },
    { id: "q4", category: "method", type: "mc", q: "Which call finds a certificate left by a stopped run?", options: ["Folder.getFilesByName()", "DriveApp.getRootFolder()", "File.makeCopy()", "DocumentApp.create()"], answer: 0, explain: "The certificate's name is predictable.", misconception: "Recovery needs a way to find earlier work.", codeRef: "h4", concept: "Recovery" },
    { id: "q5", category: "prediction", type: "predict", q: "How many Enrolments are Complete after the nightly job on the sample?", answer: "2", accept: ["2", "two"], explain: "Ana and Maya.", misconception: "Keiko needs 80.", codeRef: "h3", concept: "Status" },
    { id: "q6", category: "prediction", type: "predict", q: "Luis scored 67 with a pass mark of 70 and attended his one session. What is the first word of his status?", answer: "Not", accept: ["Not", "Not passed", "not passed"], explain: "Not passed: best score 67%, pass mark 70%.", misconception: "Attendance alone is not enough.", codeRef: "h3", concept: "Status" },
    { id: "q7", category: "debugging", type: "mc", q: "A person's score is in Scores but their status says assessment not taken. What do you check first?", options: ["Whether the emails match exactly after lower-casing", "The calendar", "The certificate template", "The trigger"], answer: 0, explain: "The key is course|email.", misconception: "Same person, different spelling.", codeRef: "h2", concept: "Normalising" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are score_ and status_ separate from the functions that read sheets?", options: ["They are pure, so Tests.gs can check them without any service", "Apps Script requires it", "They run faster", "To use fewer scopes"], answer: 0, explain: "Pure rules are easy to test.", misconception: "Testing needs separation.", codeRef: "h3", concept: "Testable design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that releases the lock even after an error: } __ { lock.releaseLock(); }", answer: "finally", accept: ["finally"], explain: "try … finally.", misconception: "catch alone does not run on success.", codeRef: "h5", concept: "Locking" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another programme you could run this way: what is scheduled, what is graded, what makes someone complete, and what is issued.", answer: "For example a safety induction: site walk-throughs scheduled in Calendar, a 10-question quiz graded from a form, complete with the walk-through and 90%, and a signed-off Doc issued to the supervisor's folder.", rubric: ["Scheduled sessions", "Graded assessment", "Completion rule", "Issued document"], explain: "The same five steps.", misconception: "The platform is a pattern, not a single course.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "training management platform", focus: "how scheduling, grading, statuses, certificates and the nightly job record their own progress",
    planVars: { COURSES: "our onboarding and security courses" },
    planTask: "I want a Google Apps Script platform in a Google Sheet that schedules sessions for {{COURSES}} in Calendar without invitations, grades a Google Form quiz once per response, works out each person's status and makes certificate Docs from a template without duplicates.",
    modifyVars: { FEATURES: "A waiting list per session; a reminder draft for people at risk; a certificate PDF beside each Doc" },
    modifyTask: "Add these features: {{FEATURES}}. Keep one event per session without guests, grading once per response ID, the status wording, certificate reuse by name, drafts only, and the lock around the nightly job.",
    modifyTitle: "Grow the platform", modifyWhen: "When more courses and coordinators join.",
    symptom: "Someone has two certificates for the same course",
    constraints: "Config in sheets; events without guests, IDs written back; grading once per response ID; emails lower-cased; status_ pure; certificates reused by name under a lock; nothing emailed, shared or deleted; one nightly trigger",
  }),
  tests: [
    { id: "t1", name: "New responses are graded once", kind: "local", dataset: "sample", run: "gradeAssessments", expect: [{ type: "log", equals: GLOG }, { type: "rowCount", sheet: "Scores", rows: 7 }, { type: "cell", sheet: "Scores", a1: "F7", value: "Check: unknown course SECURITY" }], explain: "resp-0001 is skipped." },
    { id: "t2", name: "Grading twice adds nothing", kind: "local", ...RUNS(["gradeAssessments", "gradeAssessments"], { dataset: "sample" }), expect: [{ type: "log", equals: "Assessments: 0 graded, 6 already graded, 0 to check." }, { type: "rowCount", sheet: "Scores", rows: 7 }], explain: "The response ID is the key." },
    { id: "t3", name: "Sessions are scheduled once, without invitations", kind: "local", dataset: "sample", run: "scheduleSessions", expect: [{ type: "log", equals: SLOG }, { type: "cell", sheet: "Sessions", a1: "G5", value: "ev0001@virtual.calendar" }, { type: "cell", sheet: "Sessions", a1: "G6", value: "Check: End must be after Start" }, { type: "eventCount", count: 4 }, { type: "noInvites" }], explain: "One new event, no guests." },
    { id: "t4", name: "The nightly job explains every status", kind: "local", dataset: "sample", run: "nightly", expect: [{ type: "cell", sheet: "Enrolments", a1: "F2", value: ST.ana }, { type: "cell", sheet: "Enrolments", a1: "F3", value: ST.ben }, { type: "cell", sheet: "Enrolments", a1: "F4", value: ST.keiko }, { type: "cell", sheet: "Enrolments", a1: "F5", value: ST.dev }, { type: "cell", sheet: "Enrolments", a1: "F6", value: ST.luis }, { type: "cell", sheet: "Enrolments", a1: "F7", value: ST.maya }], explain: "Grade, then update." },
    { id: "t5", name: "Certificates are issued once and never sent", kind: "local", ...RUNS(["nightly", "issueCertificates", "issueCertificates"], { dataset: "sample" }), expect: [{ type: "log", equals: "Certificates: 0 issued. Nothing was emailed or shared." }, { type: "fileCount", folder: "virtual-folder-certs", count: 2 }, { type: "docText", doc: "virtual-doc-0001", includes: ["Ana Silva", "Security basics", "100%"] }, { type: "noSend" }], explain: "The second run finds every Certificate ID." },
    { id: "t6", name: "A copy left by a stopped run is reused", kind: "local", dataset: "larger", run: "issueCertificates", expect: [{ type: "log", equals: "Certificates: 1 issued. Nothing was emailed or shared." }, { type: "fileCount", folder: "virtual-folder-certs", count: 2 }, { type: "docText", doc: "virtual-cert-maya", includes: "Maya Chen" }], explain: "Found by name, filled in." },
    { id: "t7", name: "The completion report", kind: "local", ...RUNS(["nightly", "completionReport"], { dataset: "sample" }), expect: [{ type: "cell", sheet: "Report", a1: "C2", value: 4 }, { type: "cell", sheet: "Report", a1: "G2", value: 88 }, { type: "cell", sheet: "Report", a1: "G3", value: 84 }], explain: "One row per course." },
    { id: "t8", name: "A text pass mark stops the run", kind: "local", dataset: "invalid", run: "gradeAssessments", expect: [{ type: "throws", message: PASSMARK_ERR }, { type: "rowCount", sheet: "Scores", rows: 2 }], explain: "Configuration is checked first." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Pure rules tested." },
    { id: "t10", name: "Setup and menu work on a new spreadsheet", kind: "local", ...RUNS(["setupTraining", "onOpen"], { dataset: "empty" }), expect: [{ type: "menu", name: "Training", items: MENU }, { type: "cell", sheet: "Courses", a1: "A2", value: "PRA" }, { type: "sheetExists", sheet: "Scores" }], explain: "One practice course with you as the only participant." },
    { id: "t11", name: "The real platform", kind: "manual", manual: "In a test spreadsheet run setupTraining. Create a form with Email, Course ID and one question, a Certificates folder, and paste their IDs into Settings (the Calendar ID is your own calendar). Add a session tomorrow, run Schedule sessions and check the event has no guests. Answer the form yourself, run Grade assessments twice, mark yourself present, run Update completion and Issue certificates twice. Install the nightly trigger and check Triggers shows one.", explain: "Checked with real Forms, Calendar, Drive and Docs." },
  ],
  extension: {
    title: "Reminder drafts",
    brief: "Add remindAtRisk(): one Gmail draft per enrolment that is In progress, naming what is missing, for the coordinator to review and send.",
    requirements: ["Drafts only, never sent.", "One draft per person per week (record the date in a new column).", "Existing tests pass."],
    acceptance: ["Ben and Dev get drafts on the sample.", "A second run the same week makes none.", "All tests pass."],
    hints: ["GmailApp.createDraft(to, subject, body).", "Write the date in column H.", "Use the status text in the body."],
  },
  reflection: ["Which courses in your organisation could run this way?", "What should count as complete?", "Who decides when a certificate is shared?", "What would you do with a response for an unknown course?", "Which step would you schedule, and which keep as a menu?"],
  reliability: {
    runTwice: "Every step records its result: Event IDs in Sessions, response IDs in Scores and Certificate IDs in Enrolments, so running any menu again changes nothing that is already done. updateCompletion and completionReport recalculate from the data each time.",
    missingData: "Missing settings or a pass mark outside 1 to 100 stop the run with a message. Sessions whose End is not after Start, responses for unknown courses and enrolments for unknown courses are marked for checking.",
    serviceFails: "If a run stops halfway, run it again: grading skips graded responses, scheduling skips rows with an Event ID, and certificates reuse a copy found by name. The nightly job skips if the previous run still holds the lock.",
    permissions: "The current spreadsheet, Forms (read responses), Calendar (create events), Drive (copy the template), Docs (fill it in) and triggers.",
    resources: "Creates Calendar events without guests and certificate Docs in your folder. Writes Scores, Enrolments and Report. Nothing is emailed, shared or deleted.",
    recovery: "Delete an event or a certificate yourself and clear its ID in the sheet to have it made again. Delete a Scores row to grade that response again.",
  },
  install: workInstall({
    forms: true, calendar: true, drive: true, docs: true, triggers: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupTraining(). It creates the sheets, one practice course with you as the only participant and a certificate template Doc. Create a form (Email, Course ID and your questions) and a Certificates folder, and paste their IDs into Settings.",
    run: "scheduleSessions, gradeAssessments, updateCompletion, issueCertificates and completionReport (or the Training menu after reloading); installNightlyTrigger when it works.",
    verify: "Events appear in your calendar without guests, Scores gets one row per response, statuses explain what is missing, and one certificate Doc appears per completed enrolment.",
    troubleshoot: [{ problem: "Settings: add Assessment Form ID.", fix: "Paste the ID from the form's edit URL (between /d/ and /edit) into Settings." }, { problem: "Courses: … has the pass mark 80%. Use a number from 1 to 100.", fix: "Type 80 without the % sign." }, { problem: "Settings: no calendar with the ID …", fix: "Use your email address for your main calendar, or the Calendar ID from the calendar's settings." }],
    reset: "Remove the nightly trigger, delete the events and certificate Docs you made, and delete the training sheets.",
  }),
  recording: {
    hook: "In this capstone we'll build a training platform that schedules sessions, grades quizzes, explains every status and issues certificates, without ever doing the same thing twice.",
    objectives: ["Configuration in sheets", "Grading once", "Statuses that explain", "Certificates without duplicates"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Calendars, quizzes and certificates by hand.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Enrolments.", click: "Run tab → Enrolments", type: "", highlight: "", explain: "Courses, sessions and people.", expected: "The sheet.", action: { tab: "run", sheet: "Enrolments" } },
      { title: "Schedule", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Once per session, no guests.", expected: "scheduleSessions highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Grade", show: "Run gradeAssessments.", click: "Run → gradeAssessments", type: "", highlight: "h2", explain: "Four graded, one skipped.", expected: GLOG, action: { tab: "run", run: "gradeAssessments" } },
      { title: "Statuses", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "What is missing, in words.", expected: "status_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "A lower pass mark", show: "Experiment 1.", click: "Experiments → A lower pass mark", type: "", highlight: "h3", explain: "Policy in the sheet.", expected: "The experiment.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Two certificates for Maya", type: "", highlight: "h4", explain: "Reuse what a stopped run left.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the platform", type: "", highlight: "", explain: "Waiting lists and reminders.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Every step records what it did, so the platform can run every night and never repeat itself.",
    optional: "Show the larger dataset: a certificate left by a stopped run is filled in, not duplicated.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupTraining, create the form and folder, fill in Settings.", "Run each menu item, then install the nightly trigger."],
  },
  publication: {
    title: "Google Apps Script Capstone — A Training Management Platform With Forms, Calendar and Certificates",
    alt: "Schedule Sessions, Grade Quizzes and Issue Certificates From One Google Sheet With Apps Script",
    thumbnail: "A spreadsheet of enrolments with statuses beside a certificate Doc, text \"Graded once, issued once\".",
    chapters: ["Training by hand", "The configuration", "Schedule each session once", "Grade each response once", "Statuses that explain", "Certificates without duplicates", "The nightly job", "Debug a duplicate", "Extend with AI"],
  },
  officialReferences: [
    { label: "Form.getResponses", url: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
    { label: "Calendar.createEvent", url: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
    { label: "File.makeCopy", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
  ],
  glossary: [
    ["Enrolment", "One person on one course."],
    ["Answer key", "The correct answer to each assessment question."],
    ["Pass mark", "The lowest score that passes, as a percentage."],
    ["Idempotency key", "A recorded ID that shows a step is already done."],
    ["Certificate template", "A Doc with {{placeholders}} that is copied for each person."],
    ["Nightly job", "A function a time-driven trigger runs every day."],
  ],
};
