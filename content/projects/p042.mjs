// Project 42 — Form Response Processing Application. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-042-form-response-processing/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-042-form-response-processing/solution/Code.gs", import.meta.url), "utf8");
const S_VALID = "  // Step 3: list every rule the response breaks (name, email, domain, type, quantity, Needed By).\n  return [];";
const S_SUBMIT = "  // Step 5: build the record from e.namedValues and append one result row, unless its key is already there.";
const STAGE2 = stubFunctions(SRC, { validateResponse: S_VALID, handleFormSubmit: S_SUBMIT });
const STAGE3 = stubFunctions(SRC, { handleFormSubmit: S_SUBMIT });

// Times are Toronto local times (UTC−4 after 8 March 2026).
const at = (day, hh, mm) => ({ __date: "2026-03-" + day + "T" + String(hh + 4).padStart(2, "0") + ":" + mm + ":00Z" });
const RH = ["Timestamp", "Email Address", "Full Name", "Team", "Request Type", "Quantity", "Needed By"];
const R = [RH,
  [at(12, 10, "15"), "ana.silva@example.com", "Ana Silva", "Sales", "Laptop", 1, "2026-03-20"],
  [at(12, 16, "40"), "ben.okafor@example.com", "Ben Okafor", "Support", "Headset", 4, "2026-03-14"],
  [at(13, 9, "05"), "farah@cedar.example", "Farah Haddad", "Finance", "Monitor", 2, "2026-03-27"],
  [at(13, 11, "30"), "george.li@example.com", "George Li", "Operations", "Tablet", 1, "2026-03-30"],
  [at(14, 8, "20"), "keiko.sato@example.com", "Keiko Sato", "Marketing", "Software licence", 12, "2026-03-31"],
  [at(15, 19, "45"), "luis.ortega@example.com", "Luis Ortega", "Sales", "Monitor", 2, "2026-03-24"],
  [at(16, 8, "10"), "maya.chen@example.com", "Maya Chen", "Support", "Headset", 3, "2026-03-19"]];
const RULES = [["Setting", "Value"], ["Request Types", "Laptop; Monitor; Headset; Software licence"], ["Max Quantity", 10], ["Lead Days", 3], ["Email Domain", "example.com"]];
const RES_H = ["Response Key", "Received", "Name", "Email", "Team", "Request", "Quantity", "Needed By", "Result", "Problems", "Reference"];
const RES = [RES_H, ["2026-03-12T10:15:00|ana.silva@example.com", at(12, 10, "15"), "Ana Silva", "ana.silva@example.com", "Sales", "Laptop", 1, "2026-03-20", "Accepted", "", "REQ-0001"]];
const MORE = R.concat([
  ["", "", "", "", "", "", ""],
  [at(16, 8, "45"), "  PRIYA.NAIR@EXAMPLE.COM ", "  Priya   Nair ", "Finance", "laptop", "3 ", "2026-03-25"],
  ["", "omar@example.com", "Omar Haddad", "Sales", "Monitor", 1, "2026-03-25"],
]);
const BAD = [RH.map(h => h === "Request Type" ? "Request" : h)].concat(R.slice(1));
const ds = (label, sheets) => ({ label, sheets });
const BASE = { "Form Responses 1": R, "Processing Rules": RULES, "Processing Results": RES };
const RESULT_COL = [["Result", "Problems", "Reference"], ["Accepted", "", "REQ-0001"], ["Needs review", "Needed By is less than 3 days after the request", "REQ-0002"], ["Needs review", "Email must end with @example.com", "REQ-0003"], ["Needs review", "Unknown request type \"Tablet\"", "REQ-0004"], ["Needs review", "Quantity must be a whole number from 1 to 10", "REQ-0005"], ["Accepted", "", "REQ-0006"], ["Accepted", "", "REQ-0007"]];
const ALL_OK = [["Result"], ["Accepted"], ["Accepted"], ["Accepted"], ["Accepted"], ["Accepted"], ["Accepted"], ["Accepted"]];
const PROCESS_LOG = "Processed 6 new response(s): 2 accepted, 4 need review. 1 already processed.";
const AGAIN_LOG = "Processed 0 new response(s): 0 accepted, 0 need review. 7 already processed.";
const MENU = ["Process new responses→processNewResponses"];
const SUBMIT = { namedValues: { "Timestamp": ["3/16/2026 10:30:00"], "Email Address": ["omar.haddad@example.com"], "Full Name": ["Omar Haddad"], "Team": ["Sales"], "Request Type": ["monitor"], "Quantity": ["1"], "Needed By": ["3/25/2026"] } };
const rule = (a1, value) => ({ op: "setCell", sheet: "Processing Rules", a1, value });
const RES_CELL = (a1, value) => ({ type: "cell", sheet: "Processing Results", a1, value });
const REVIEW_FN = `/** Logs the people whose requests need review, in the order they arrived. */
function reviewList() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(RESP_CONFIG.resultsSheet).getDataRange().getValues().slice(1);
  const names = rows.filter(r => r[8] === "Needs review").map(r => r[2]);
  console.log(names.length + " need review: " + names.join(", "));
  return names.length;
}`;
const TRACE_R = JSON.stringify(R.slice(2).map((r, i) => [r[2], r[4] + " × " + r[5], RESULT_COL[i + 2][0], RESULT_COL[i + 2][1] || "All rules pass"]));

export default {
  number: 42,
  difficulty: "Intermediate",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 21,
  description: "A request desk behind a Google Form: every answer in the linked responses sheet is checked against rules you keep in a sheet (allowed request types, a quantity limit, an email domain and a minimum lead time), and each response gets exactly one result row with a reference number, Accepted or Needs review, and the reasons. A form-submit handler does the same for each new response as it arrives.",
  problem: "Form responses pile up in a sheet and someone reads each one, guessing whether it is complete and allowed. Requests with impossible dates or unknown items slip through, and nobody can say which responses were already handled.",
  audience: "IT, facilities and operations teams, office managers, anyone who collects requests with Google Forms.",
  value: "Every response is checked the same way within seconds, gets a reference people can quote, and is processed once, whether the script runs on a menu click or on every submission.",
  preview: "With the sample data seven equipment requests are in Form Responses 1 and Ana's was processed last week. Processing the rest gives Luis and Maya a reference and Accepted, and flags four for review: Ben needs his headsets in two days, Farah wrote from an outside address, George asked for a tablet, which is not on the list, and Keiko asked for twelve licences when the limit is ten. Running it again adds nothing.",
  prerequisites: ["Project 05 (validation rules).", "Project 41 (forms from a sheet)."],
  services: ["SpreadsheetApp", "Utilities", "Session", "ScriptApp (optional trigger)"],
  learningObjectives: [
    "Read form responses from the linked sheet by column name, not position.",
    "Check each response against rules kept in a sheet and list every problem.",
    "Give each response a stable key from its timestamp and email, so it is processed once.",
    "Number results with references that continue from the highest existing one.",
    "Process one submission from the form-submit event object e.namedValues.",
    "Count calendar days in the script's time zone for lead-time rules.",
  ],
  concepts: {
    js: [
      { name: "Set", text: "The keys already processed; has() is a quick lookup." },
      { name: "Array.prototype.reduce()", text: "Finds the highest reference number." },
      { name: "Regular expressions", text: "Whole-number quantities, email shapes and M/D/YYYY dates." },
      { name: "String.prototype.padStart()", text: "REQ-0007 rather than REQ-7." },
      { name: "Lists of problems", text: "validateResponse() returns every reason, not just the first." },
    ],
    services: [
      { name: "Form-submit trigger event", text: "e.namedValues maps each question title to a list of answers as text." },
      { name: "Utilities.formatDate()", text: "Builds the response key and compares calendar days." },
      { name: "Session.getScriptTimeZone()", text: "The time zone of the project." },
      { name: "ScriptApp.newTrigger()", text: "Installs the optional form-submit trigger (Triggers.gs)." },
    ],
    classes: [
      { name: "Response", text: "received, email, name, team, request, quantity, neededBy." },
      { name: "Result row", text: "Response Key, Received, Name, Email, Team, Request, Quantity, Needed By, Result, Problems, Reference." },
    ],
    methods: [
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes all new result rows at once.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "yyyy-MM-dd'T'HH:mm:ss for the key.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "One result for one submission.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "ScriptApp.newTrigger(functionName)", returns: "TriggerBuilder", params: "String", text: ".forSpreadsheet(ss).onFormSubmit().create() runs the handler after each submission.", context: "Editor or a function you run", doc: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
    ],
    mistakes: [
      "Reading columns by position, so a new question in the form shifts every value.",
      "Keying responses by row number, which changes when someone sorts the sheet.",
      "Counting days with milliseconds, so a 9 a.m. request is one day short.",
      "Stopping at the first problem, so people fix one thing and hit the next.",
      "Processing everything on every run and adding duplicates.",
    ],
    limitations: [
      "Results are written to a separate sheet; the responses sheet is never changed.",
      "Two responses from the same person in the same second share a key.",
      "M/D/YYYY text dates assume a US-style spreadsheet locale.",
      "The trigger is installed in the real editor; the simulator does not run triggers.",
    ],
  },
  requirements: [
    "Form Responses 1: Timestamp, Email Address, Full Name, Team, Request Type, Quantity, Needed By (found by name).",
    "Processing Rules: Request Types (separated by ;), Max Quantity, Lead Days, Email Domain (blank allows any).",
    "processNewResponses(): skip rows without a timestamp and responses whose key is already in Processing Results; write one row per new response with Result, Problems and the next reference.",
    "handleFormSubmit(e): the same checks for e.namedValues, appending one row unless the key exists.",
    "Never change Form Responses 1.",
  ],
  entry: "processNewResponses",
  functions: [
    { name: "processNewResponses", label: "Process the new responses", file: "Code.gs" },
    { name: "testFormSubmit", label: "Process a practice submission (calls handleFormSubmit)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Requests menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupRequests", label: "Create practice rules and responses", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Rules, checks, keys and results" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for checks, types, references and dates" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Optional: installs the form-submit trigger (real Apps Script only)", runnable: false },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates practice rules and two responses" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Form Responses 1",
  outputSheet: "Processing Results",
  datasets: {
    sample: ds("Sample (7 equipment requests, 1 already processed)", BASE),
    larger: ds("Larger (a blank row, extra spaces, capitals, a lower-case type, a row without a timestamp)", Object.assign({}, BASE, { "Form Responses 1": MORE })),
    invalid: ds("Invalid (the Request Type question was renamed Request)", Object.assign({}, BASE, { "Form Responses 1": BAD })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Processing Results after processNewResponses (Result, Problems, Reference)", dataset: "sample", run: "processNewResponses", table: RESULT_COL, expect: [{ type: "sheetValues", sheet: "Processing Results", range: "I1:K8", values: RESULT_COL }] },
    { label: "Execution log of processNewResponses", dataset: "sample", run: "processNewResponses", text: PROCESS_LOG, expect: [{ type: "log", equals: PROCESS_LOG }] },
  ],
  config: {
    sheets: ["Form Responses 1 (written by Google Forms; never changed by the script)", "Processing Rules (Request Types, Max Quantity, Lead Days, Email Domain)", "Processing Results (one row per response, written by the script)"],
    values: [{ key: "Request Types", value: "Laptop; Monitor; Headset; Software licence", note: "matched without regard to case" }, { key: "Max Quantity", value: "10", note: "whole numbers from 1 to this" }, { key: "Lead Days", value: "3", note: "calendar days between the response and Needed By" }, { key: "Email Domain", value: "example.com", note: "blank allows any address" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. SpreadsheetApp, Utilities and Session are built-in services; ScriptApp is only used by the optional trigger.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Responses by name", kind: "data", highlight: "h1", input: "Form Responses 1", output: "Response objects", methods: ["Sheet.getDataRange()"], text: "Columns found by header.", errors: "Missing column Request Type." },
      { id: "key", label: "Already processed?", kind: "process", highlight: "h2", input: "Timestamp, email", output: "A key in a Set", methods: ["Utilities.formatDate()"], text: "One result per response.", errors: "" },
      { id: "check", label: "Check the rules", kind: "process", highlight: "h3", input: "Response, rules", output: "List of problems", methods: [], text: "Every reason.", errors: "Unknown request type \"Tablet\"" },
      { id: "write", label: "Number and write", kind: "output", highlight: "h4", input: "New results", output: "Rows with REQ- references", methods: ["Range.setValues()"], text: "References continue.", errors: "" },
      { id: "submit", label: "One submission", kind: "process", highlight: "h5", input: "e.namedValues", output: "One result row", methods: ["Sheet.appendRow()"], text: "Same checks, live.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Columns by name", file: "Code.gs", start: "function fromRow(head, r) {", end: "    neededBy: parseFormDate(get(\"Needed By\")),",
      explain: "get(name) finds a value by its header, so adding or moving a question in the form does not break the script. Text is trimmed, the email lower-cased, inner spaces in names collapsed, and both dates go through parseFormDate(). A row without a timestamp returns null and is skipped.",
      why: "Forms adds a column for every new question; positions are not stable, names are.",
      input: "[Timestamp, \"  PRIYA.NAIR@EXAMPLE.COM \", \"  Priya   Nair \", …]", output: "{ email: \"priya.nair@example.com\", name: \"Priya Nair\", … }",
      methods: ["Array.prototype.indexOf()", "String.prototype.trim()"], concepts: ["headers as keys", "cleaning input"],
      risks: "Using r[4] for the request type breaks as soon as the form gains a question before it.",
      modify: "Read an optional Notes column." },
    { id: "h2", title: "Each response once", file: "Code.gs", start: "  const done = new Set(results.slice(1).map(r => String(r[0])));", end: "    done.add(key);",
      explain: "Every result row keeps the response key: the timestamp to the second and the email. Keys already in Processing Results go into a Set; a response whose key is there is counted as already processed and skipped. Adding the key straight away also skips a response that appears twice in one run.",
      why: "A key from the data survives sorting and filtering the sheet; a row number does not.",
      input: "2026-03-12T10:15:00|ana.silva@example.com", output: "skipped (already processed)",
      methods: ["Set.prototype.has()", "Set.prototype.add()"], concepts: ["idempotency", "natural keys"],
      risks: "Reading keys from the wrong column makes every run process everything again (investigation 2).",
      modify: "Also skip responses older than 90 days." },
    { id: "h3", title: "Every rule, every reason", file: "Code.gs", start: "function validateResponse(rec, rules) {", end: "  else if (daysBetween(rec.received, rec.neededBy) < rules.leadDays) problems.push(\"Needed By is less than \" + rules.leadDays + \" days after the request\");",
      explain: "Each rule adds a sentence to the list: name, email shape, email domain, request type, a whole-number quantity within the limit, a real Needed By date and the lead time in calendar days. An empty list means Accepted.",
      why: "The person reviewing sees every reason at once, and the rules live in a sheet, not in the code.",
      input: "Keiko: Software licence × 12", output: "[\"Quantity must be a whole number from 1 to 10\"]",
      methods: ["RegExp.prototype.test()", "String.prototype.endsWith()"], concepts: ["validation", "rules as data"],
      risks: "Number(\"2.5\") passes a simple range check; the regular expression insists on whole numbers.",
      modify: "Add a rule: Team must be on a list." },
    { id: "h4", title: "References continue", file: "Code.gs", start: "function nextReferenceNumber(refs) {", end: "  return refs.reduce((max, ref) => { const m = /(\\d+)$/.exec(String(ref)); return m ? Math.max(max, Number(m[1])) : max; }, 0) + 1;",
      explain: "The highest number at the end of any existing reference, plus one. REQ-0001 exists, so the next result is REQ-0002, whatever order the rows are in and even if a row was deleted.",
      why: "People quote references in emails; they must never repeat.",
      input: "[\"REQ-0001\", \"REQ-0009\", \"\"]", output: "10",
      methods: ["Array.prototype.reduce()", "Math.max()"], concepts: ["sequences"],
      risks: "Counting rows instead would reuse a number after a row is deleted.",
      modify: "Change the prefix to IT- (exercise 2)." },
    { id: "h5", title: "One submission at a time", file: "Code.gs", start: "function handleFormSubmit(e) {", end: "  out.appendRow(row);",
      explain: "When the form-submit trigger is installed, Apps Script calls handleFormSubmit(e) after each submission. e.namedValues maps each question title to a list of answers as text, so the code takes the first item of each and builds the same record with fromRow(). Dates arrive as text such as 3/16/2026 10:30:00, which parseFormDate() reads. The same key check prevents a second result if the menu runs later.",
      why: "Requesters get a reference within seconds, and the menu can still catch up if the trigger was off.",
      input: "e.namedValues[\"Request Type\"] = [\"monitor\"]", output: "REQ-0002 Omar Haddad: Accepted",
      methods: ["Sheet.appendRow()"], concepts: ["event objects", "triggers"],
      risks: "Reading e.values by position has the same problem as reading columns by position.",
      modify: "Also create a Gmail draft to the requester (Collection 4)." },
  ],
  buildSteps: [
    { title: "Look at the responses", action: "Open Form Responses 1, Processing Rules and Processing Results.", control: "Data tab", data: "Seven responses, four rules, one result.", expected: "Whose response was already processed?", explain: "Ana's: her key is in Processing Results.", checkpoint: { label: "Responses and rules are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Form Responses 1", rows: 8 }, { type: "rowCount", sheet: "Processing Results", rows: 2 }] } },
    { title: "Read and record", action: "Write fromRow() and processNewResponses(). Click Check Step: every new response is recorded (rules come next).", control: "Check Step", code: STAGE2, expected: "Six new rows, all Accepted for now, REQ-0002 to REQ-0007.", explain: "Keys and references first.", checkpoint: { label: "New responses are recorded once", cases: [{ dataset: "sample", run: "processNewResponses", expect: [{ type: "rowCount", sheet: "Processing Results", rows: 8 }, { type: "sheetValues", sheet: "Processing Results", range: "I1:I8", values: ALL_OK }, RES_CELL("K8", "REQ-0007"), RES_CELL("A8", "2026-03-16T08:10:00|maya.chen@example.com")] }] } },
    { title: "Check the rules", action: "Write validateResponse(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Four need review, each with its reason.", explain: "Every rule, every reason.", checkpoint: { label: "Results and reasons are right", cases: [{ dataset: "sample", run: "processNewResponses", expect: [{ type: "sheetValues", sheet: "Processing Results", range: "I1:K8", values: RESULT_COL }, { type: "log", equals: PROCESS_LOG }] }] } },
    { title: "One submission", action: "Write handleFormSubmit(e). Click Check Step: it passes a sample event object.", control: "Check Step", code: "@solution", expected: "REQ-0002 Omar Haddad: Accepted", explain: "Same checks, one row.", checkpoint: { label: "A submission is processed", cases: [{ dataset: "sample", run: "handleFormSubmit", args: [SUBMIT], expect: [{ type: "log", equals: "REQ-0002 Omar Haddad: Accepted" }, RES_CELL("F3", "Monitor"), { type: "rowCount", sheet: "Processing Results", rows: 3 }] }] } },
    { title: "Run it again", action: "Click Check Step: it processes twice.", control: "Check Step", code: "@solution", expected: "Still eight rows.", explain: "The keys remember.", checkpoint: { label: "Nothing is processed twice", cases: [{ dataset: "sample", runs: ["processNewResponses", "processNewResponses"], expect: [{ type: "rowCount", sheet: "Processing Results", rows: 8 }, { type: "log", equals: AGAIN_LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_R};
  return rows.map(r => ({ label: r[0] + ": " + r[1], detail: r[3], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A higher limit", start: "sample", predict: { question: "Raise Max Quantity to 12. What is Keiko's result?", choices: ["Accepted", "Needs review", "Not processed"], answer: "Accepted" }, change: "Set Processing Rules!B3 to 12.", ops: [rule("B3", 12)], run: "processNewResponses", expected: "Keiko is accepted.", expect: [RES_CELL("I6", "Accepted")], explain: "The rule is data." },
    { id: "e2", title: "Tablets are allowed", start: "sample", predict: { question: "Add Tablet to Request Types. What is George's result?", choices: ["Accepted", "Needs review"], answer: "Accepted" }, change: "Set Processing Rules!B2 to Laptop; Monitor; Headset; Software licence; Tablet.", ops: [rule("B2", "Laptop; Monitor; Headset; Software licence; Tablet")], run: "processNewResponses", expected: "George is accepted.", expect: [RES_CELL("I5", "Accepted")], explain: "A new item is a new word in a cell." },
    { id: "e3", title: "Shorter lead time", start: "sample", predict: { question: "Set Lead Days to 1. What is Ben's result?", choices: ["Accepted", "Needs review"], answer: "Accepted" }, change: "Set Processing Rules!B4 to 1.", ops: [rule("B4", 1)], run: "processNewResponses", expected: "Ben is accepted: 12 to 14 March is 2 days.", expect: [RES_CELL("I3", "Accepted")], explain: "Calendar days, not hours." },
    { id: "e4", title: "A new response arrives", start: "sample", predict: { question: "One more response arrives before the run. How many rows does Processing Results have afterwards (with the header)?", choices: ["9", "8", "2"], answer: "9" }, change: "Append a response from Priya Nair.", ops: [{ op: "appendRow", sheet: "Form Responses 1", row: [at(16, 8, "45"), "priya.nair@example.com", "Priya Nair", "Finance", "Laptop", 1, "2026-03-25"] }], run: "processNewResponses", expected: "Seven new results, Priya's is REQ-0008.", expect: [{ type: "rowCount", sheet: "Processing Results", rows: 9 }, RES_CELL("K9", "REQ-0008")], explain: "Only unseen keys are processed." },
    { id: "e5", title: "Any email address", start: "sample", predict: { question: "Clear Email Domain. What is Farah's result?", choices: ["Accepted", "Needs review"], answer: "Accepted" }, change: "Clear Processing Rules!B5.", ops: [rule("B5", "")], run: "processNewResponses", expected: "Farah is accepted.", expect: [RES_CELL("I4", "Accepted")], explain: "A blank rule allows everything." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the results", objective: "Follow responses through the rules and keys.", instructions: "Use the trace, the results and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Process the new responses.", "Look at Luis's row.", "Which column holds the key?"], verify: { answers: [{ q: "What reference does Luis Ortega get?", accept: ["REQ-0006", "req-0006"] }, { q: "Why does Ben need review? (the rule)", accept: ["lead days", "Needed By is less than 3 days after the request", "needed too soon", "less than 3 days", "lead time"] }, { q: "Which column of Processing Results is used to skip responses already processed?", accept: ["Response Key", "response key", "A", "the key", "column A"] }] }, solution: { text: "REQ-0006; his Needed By is only 2 days after the request (Lead Days is 3); Response Key." }, explanation: "References, reasons and keys." },
    { id: "x2", kind: "modify", title: "IT references", objective: "Change the reference prefix in the configuration.", instructions: "New references should start with IT- instead of REQ-. Change RESP_CONFIG only; numbering continues from the existing REQ-0001.", starter: { dataset: "sample", code: "solution" }, expected: "Luis gets IT-0006.", hints: ["Look at the top of Code.gs.", "referencePrefix.", "nextReferenceNumber() only reads the digits."], verify: { cases: [{ dataset: "sample", run: "processNewResponses", expect: [RES_CELL("K7", "IT-0006"), RES_CELL("K2", "REQ-0001")] }] }, solution: { patches: [{ file: "Code.gs", find: "  referencePrefix: \"REQ-\",", replace: "  referencePrefix: \"IT-\"," }] }, explanation: "The number continues because only the digits are compared." },
    { id: "x3", kind: "build", title: "Review list", objective: "Write a report from Processing Results.", instructions: "Add reviewList(). It logs the names of requests that need review, in order: 4 need review: Ben Okafor, Farah Haddad, George Li, Keiko Sato.", starter: { dataset: "sample", code: "solution" }, expected: "4 need review: Ben Okafor, Farah Haddad, George Li, Keiko Sato", hints: ["Process first, then read Processing Results.", "Result is column I (index 8); Name is index 2.", "Join the names with \", \"."], verify: { cases: [{ dataset: "sample", runs: ["processNewResponses", "reviewList"], expect: [{ type: "log", equals: "4 need review: Ben Okafor, Farah Haddad, George Li, Keiko Sato" }] }, { dataset: "sample", ops: [rule("B3", 12)], runs: ["processNewResponses", "reviewList"], expect: [{ type: "log", equals: "3 need review: Ben Okafor, Farah Haddad, George Li" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function resultsSheet_(ss) {", replace: REVIEW_FN + "\n\nfunction resultsSheet_(ss) {" }] }, explanation: "The results sheet is the work list." },
    { id: "x4", kind: "test", title: "Test US-style dates", objective: "Protect parseFormDate() with a test.", instructions: "Form events send dates as text such as 3/20/2026. Add a test that parseFormDate(\"3/20/2026\") is 20 March 2026. Verify runs your tests on the real code and on a version that swaps day and month.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Compare getTime() values.", "new Date(2026, 2, 20) is 20 March.", "assertEqual_(parseFormDate(\"3/20/2026\").getTime(), new Date(2026, 2, 20).getTime())."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (m) return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));", replace: "  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the swapped day and month" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"dates written as text are read\"", replace: "    test_(\"US-style dates from a form event are read\", () => {\n      assertEqual_(parseFormDate(\"3/20/2026\").getTime(), new Date(2026, 2, 20).getTime());\n    }),\n    test_(\"dates written as text are read\"" }] }, explanation: "20/3 and 3/20 are both plausible; a test pins down which one the code expects." },
    { id: "x5", kind: "extend", title: "Urgent requests", objective: "Add a column computed from the dates.", instructions: "Add an Urgent column after Reference. Accepted requests needed within 7 calendar days of the response say Yes; every other row says No.", starter: { dataset: "sample", code: "solution" }, expected: "Maya's request (16 → 19 March) is urgent; Luis's (15 → 24 March) is not.", hints: ["Add \"Urgent\" to resultHeaders.", "Use daysBetween(rec.received, rec.neededBy).", "Only Accepted rows can be urgent."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Processing Results", a1: "L1", value: "Urgent" }], run: "processNewResponses", expect: [RES_CELL("L8", "Yes"), RES_CELL("L7", "No"), RES_CELL("L3", "No")] }] }, solution: { patches: [{ file: "Code.gs", find: "  resultHeaders: [\"Response Key\", \"Received\", \"Name\", \"Email\", \"Team\", \"Request\", \"Quantity\", \"Needed By\", \"Result\", \"Problems\", \"Reference\"],", replace: "  resultHeaders: [\"Response Key\", \"Received\", \"Name\", \"Email\", \"Team\", \"Request\", \"Quantity\", \"Needed By\", \"Result\", \"Problems\", \"Reference\", \"Urgent\"]," }, { file: "Code.gs", find: "    /^\\d+$/.test(rec.quantity) ? Number(rec.quantity) : rec.quantity, rec.neededBy || \"\", problems.length ? \"Needs review\" : \"Accepted\", problems.join(\"; \"), reference];", replace: "    /^\\d+$/.test(rec.quantity) ? Number(rec.quantity) : rec.quantity, rec.neededBy || \"\", problems.length ? \"Needs review\" : \"Accepted\", problems.join(\"; \"), reference,\n    !problems.length && daysBetween(rec.received, rec.neededBy) <= 7 ? \"Yes\" : \"No\"];" }] }, explanation: "Derived columns help people sort the work." },
  ],
  investigations: [
    { id: "d1", title: "The processor stops", scenario: "Someone renamed a question in the form, and Process new responses now stops with an error.", start: "sample", ops: [{ op: "setCell", sheet: "Form Responses 1", a1: "G1", value: "Needed by" }], expected: PROCESS_LOG, actual: "Error: Form Responses 1: missing column Needed By.", symptoms: ["No result rows are added", "The error names a column", "The responses are all there"], objective: "Find and fix the header the script cannot find.", hints: ["Read the error.", "Compare G1 with RESP_CONFIG.columns.", "Look at the capital letters."], cause: { question: "What is the cause?", options: ["The question was renamed Needed by, and the script looks for Needed By", "Ana's response is already processed", "Max Quantity is too small", "The results sheet is missing"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Form Responses 1", a1: "G1", value: "Needed By" }] }, verify: { cases: [{ useCurrentState: true, run: "processNewResponses", expect: [{ type: "log", equals: PROCESS_LOG }] }] }, explanation: "Columns are found by exact name, so renaming a question in the form renames the column the script reads.", prevention: "Keep question titles stable, or update RESP_CONFIG.columns when you rename one." },
    { id: "d2", title: "Duplicates on every run", scenario: "After a small change, each run of Process new responses adds all seven responses again.", start: "sample", patches: [{ file: "Code.gs", find: "  const done = new Set(results.slice(1).map(r => String(r[0])));", replace: "  const done = new Set(results.slice(1).map(r => String(r[1])));" }], expected: "Eight rows after two runs.", actual: "Ran without an error, but after two runs Processing Results has fifteen rows and Ana appears three times.", symptoms: ["Every run adds the same responses", "Ana's earlier result is ignored", "References keep growing"], objective: "Find why processed responses are not recognised.", hints: ["Which column holds the key?", "What does results.slice(1).map(…) collect now?", "Compare r[0] and r[1]."], cause: { question: "What is the cause?", options: ["The Set is filled from column B (Received), so no key ever matches", "responseKey() changes every run", "The form sends duplicates", "nextReferenceNumber() is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["processNewResponses", "processNewResponses"], expect: [{ type: "rowCount", sheet: "Processing Results", rows: 8 }] }] }, explanation: "The memory only works when the code reads the column it wrote the key to.", prevention: "Find the key column by header name too." },
    { id: "d3", title: "Maya needs review?", scenario: "After someone simplified daysBetween(), Maya's request from Monday 8:10 a.m. for Thursday is flagged as too soon. Thursday is three days after Monday.", start: "sample", patches: [{ file: "Code.gs", find: "  return Math.round((day(b) - day(a)) / 86400000);", replace: "  return Math.floor((b - a) / 86400000);" }], expected: "Maya: Accepted", actual: "Ran without an error, but Maya's result is Needs review: Needed By is less than 3 days after the request.", symptoms: ["Only requests made during the day", "One day short", "Ben's result does not change"], objective: "Find why a three-day request counts as two.", hints: ["How many hours are there from Monday 8:10 to Thursday 00:00?", "What does Math.floor() do with 2.66?", "Compare calendar days."], cause: { question: "What is the cause?", options: ["The new version divides milliseconds, so the time of day makes 3 calendar days 2.66, rounded down to 2", "Lead Days is wrong", "The time zone of the sheet", "Maya's email"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "processNewResponses", expect: [RES_CELL("I8", "Accepted")] }] }, explanation: "People count calendar days; the code must too.", prevention: "Keep the lead-days test in Tests.gs." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does each result row keep the response key?", options: ["So later runs can skip responses that already have a result", "Forms needs it", "To sort the sheet", "It is the reference"], answer: 0, explain: "State in the sheet.", misconception: "The reference is for people; the key is for the script.", codeRef: "h2", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why are columns found by header name?", options: ["Adding or moving a form question does not shift the values the script reads", "It is faster", "getValues() needs names", "To check spelling"], answer: 0, explain: "Positions change, names stay.", misconception: "Renaming a question still matters (investigation 1).", codeRef: "h1", concept: "Robust reading" },
    { id: "q3", category: "method", type: "mc", q: "In a form-submit trigger, what is e.namedValues[\"Team\"]?", options: ["A list with the answer as text, such as [\"Sales\"]", "The string \"Sales\"", "A Range", "A FormResponse"], answer: 0, explain: "Each title maps to a list.", misconception: "Take the first item.", codeRef: "h5", concept: "Event objects" },
    { id: "q4", category: "method", type: "mc", q: "Which builder installs the trigger for this script?", options: ["ScriptApp.newTrigger(\"handleFormSubmit\").forSpreadsheet(ss).onFormSubmit().create()", "FormApp.onSubmit(handleFormSubmit)", "ScriptApp.newTrigger(\"handleFormSubmit\").timeBased().create()", "SpreadsheetApp.onFormSubmit()"], answer: 0, explain: "Triggers.gs.", misconception: "A simple onFormSubmit function needs no install only in a form-bound script.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "What does nextReferenceNumber([\"REQ-0003\", \"REQ-0012\"]) return?", answer: "13", accept: ["13"], explain: "Highest plus one.", misconception: "Not the number of rows.", codeRef: "h4", concept: "Sequences" },
    { id: "q6", category: "prediction", type: "predict", q: "Quantity is \"2.5\" and Max Quantity is 10. Is the response accepted?", answer: "No", accept: ["no", "No", "needs review", "Needs review"], explain: "Whole numbers only.", misconception: "2.5 is within the range but not whole.", codeRef: "h3", concept: "Validation" },
    { id: "q7", category: "debugging", type: "error", q: "Every run adds the same responses again. Where do you look first?", options: ["Where the Set of done keys is filled from Processing Results", "validateResponse()", "The form", "nextReferenceNumber()"], answer: 0, explain: "Investigation 2.", misconception: "Duplicates come from the key check, not the rules.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why do processNewResponses() and handleFormSubmit() share fromRow(), validateResponse() and resultRow()?", options: ["A response gets the same result whichever way it is processed", "Triggers require it", "It is faster", "To save quota"], answer: 0, explain: "One set of rules.", misconception: "Two copies would drift apart.", codeRef: "h5", concept: "Reuse" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the quantity check: if (!/^\\d+$/.test(rec.quantity) || q < 1 || q ____ rules.maxQuantity)", answer: ">", accept: [">"], explain: "Above the limit is a problem; equal is fine.", misconception: ">= would refuse exactly 10.", codeRef: "h3", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "Which other form in your work could be processed like this?", answer: "Leave requests, room bookings, purchase requests, support tickets, event sign-ups, expense claims.", rubric: ["Names the form", "Names two rules", "Says who reviews the flagged ones"], explain: "Rules plus a result row.", misconception: "It is not only for equipment.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "form response processor", focus: "how responses are checked against the rules sheet and recorded once with a reference",
    planVars: { WORK: "room booking requests" },
    planTask: "I want a Google Apps Script that checks {{WORK}} from a Google Form's response sheet against rules in another sheet, writes one result row per response with a reference, and never processes a response twice.",
    modifyVars: { FEATURES: "A rule that blocks weekends for Needed By; an Urgent column; a draft email to the requester (never sent)" },
    modifyTask: "Add these features: {{FEATURES}}. Keep reading columns by name and keep the response key.",
    modifyTitle: "Grow the request desk", modifyWhen: "When the form gets new questions or rules.",
    symptom: "The same responses are added again on every run",
    constraints: "Columns by header name; rules from a sheet; every problem listed; one result per response key; never change the responses sheet",
  }),
  tests: [
    { id: "t1", name: "New responses get results and references", kind: "local", dataset: "sample", run: "processNewResponses", expect: [{ type: "sheetValues", sheet: "Processing Results", range: "I1:K8", values: RESULT_COL }, { type: "log", equals: PROCESS_LOG }], explain: "Rules and references." },
    { id: "t2", name: "Processing twice adds nothing", kind: "local", dataset: "sample", runs: ["processNewResponses", "processNewResponses"], expect: [{ type: "rowCount", sheet: "Processing Results", rows: 8 }, { type: "log", equals: AGAIN_LOG }], explain: "Idempotent." },
    { id: "t3", name: "The responses sheet is never changed", kind: "local", dataset: "sample", run: "processNewResponses", expect: [{ type: "unchanged", sheet: "Form Responses 1" }], explain: "Read only." },
    { id: "t4", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "processNewResponses", expect: [{ type: "throws", message: "Form Responses 1: missing column Request Type." }, { type: "rowCount", sheet: "Processing Results", rows: 2 }], explain: "Fail fast." },
    { id: "t5", name: "A submission event is processed once", kind: "local", dataset: "sample", runs: ["handleFormSubmit", "handleFormSubmit"], args: [SUBMIT], expect: [{ type: "rowCount", sheet: "Processing Results", rows: 3 }, RES_CELL("K3", "REQ-0002"), { type: "log", equals: "Already processed: 2026-03-16T10:30:00|omar.haddad@example.com" }], explain: "The event path uses the same key." },
    { id: "t6", name: "Larger data: spaces, capitals, blank rows", kind: "local", dataset: "larger", run: "processNewResponses", expect: [RES_CELL("C9", "Priya Nair"), RES_CELL("D9", "priya.nair@example.com"), RES_CELL("F9", "Laptop"), RES_CELL("I9", "Accepted"), { type: "rowCount", sheet: "Processing Results", rows: 9 }], explain: "Messy input still works; rows without a timestamp are skipped." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupRequests", "setupRequests", "onOpen", "processNewResponses"], expect: [{ type: "menu", name: "Requests", items: MENU }, { type: "rowCount", sheet: "Processing Results", rows: 3 }], explain: "Practice data is processed." },
    { id: "t9", name: "Real Google Forms: submit and process", kind: "manual", manual: "Create a form with the seven questions, link it to the spreadsheet (Responses → Link to Sheets), install the script, fill Processing Rules and submit two answers. Run processNewResponses and check the results. Then run installSubmitTrigger, submit once more and check that a result appears within a minute. Remove the trigger and the practice form afterwards.", explain: "Checked with real submissions and a real trigger." },
  ],
  extension: {
    title: "Tell the requester",
    brief: "After processing, prepare a Gmail draft to each requester with their reference and result; accepted requests get a confirmation, flagged ones the list of problems. Never send.",
    requirements: ["A Draft column in Processing Results.", "One draft per result, recorded so it is not repeated.", "Wording from a template sheet.", "No draft for invalid emails."],
    acceptance: ["Six drafts after the first run; none after the second.", "Keiko's draft lists the quantity rule.", "All existing tests pass."],
    hints: ["Reuse the draft pattern from Project 31.", "Write the draft ID into the new column.", "Skip rows whose Draft cell is filled."],
  },
  reflection: ["Which requests reach you through forms today?", "Which rules do you check by eye?", "Who should see the Needs review rows first?", "What happens to a request that is never reviewed?", "Would you rather process on a trigger or on a menu click? Why?"],
  reliability: {
    runTwice: "Response keys in Processing Results mean a second run, or a trigger after a manual run, adds nothing.",
    missingData: "Missing sheets, renamed columns, empty or invalid rules stop the run with a message; rows without a timestamp are skipped; bad answers become Needs review with reasons.",
    serviceFails: "All new rows are written at once at the end of processNewResponses; if it fails part-way nothing is written and the next run starts again.",
    permissions: "The current spreadsheet; https://www.googleapis.com/auth/script.scriptapp only if you install the trigger.",
    resources: "Writes Processing Results only. Never changes Form Responses 1 or the form.",
    recovery: "Delete a wrong result row and run again: the response is processed again with the next reference number.",
  },
  install: workInstall({
    triggers: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "Triggers.gs (optional)"],
    data: "Link your form to this spreadsheet (in the form: Responses → Link to Sheets) so that Form Responses 1 exists, then run setupRequests() for the rules. Without a form, setupRequests() also creates two practice responses.",
    run: "processNewResponses (or Requests → Process new responses after reloading). For live processing, run installSubmitTrigger once.",
    verify: "Processing Results has one row per response, with Accepted or Needs review and a reference.",
    troubleshoot: [
      { problem: "Form Responses 1: missing column …", fix: "A question was renamed or the form has different titles. Match RESP_CONFIG.columns to your question titles." },
      { problem: "Nothing happens after a submission", fix: "Check that installSubmitTrigger ran and that Triggers in the editor lists handleFormSubmit with the event On form submit." },
    ],
    reset: "Delete the Processing Results sheet; the next run processes every response again from REQ-0001.",
  }),
  recording: {
    hook: "In this lesson we'll turn Google Form responses into checked, numbered results with Apps Script, every response exactly once, on a menu click or on every submission.",
    objectives: ["Read responses by column name", "Check rules from a sheet", "Process each response once", "Handle a form-submit event"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Responses read by hand.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The responses", show: "Form Responses 1.", click: "Run tab → Form Responses 1", type: "", highlight: "", explain: "Seven requests.", expected: "The sheet Forms writes.", action: { tab: "run", sheet: "Form Responses 1" } },
      { title: "Columns by name", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Headers, not positions.", expected: "fromRow highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The rules", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Every reason.", expected: "validateResponse highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Process", show: "Run tab.", click: "Function menu → Process the new responses → Run", type: "", highlight: "h2", explain: "Six new, one skipped.", expected: "Processing Results.", action: { tab: "run", run: "processNewResponses", sheet: "Processing Results" } },
      { title: "Once only", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Keys in a Set.", expected: "The done set highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "One submission", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "e.namedValues.", expected: "handleFormSubmit highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Tablets are allowed", show: "Experiment 2.", click: "Experiments → Tablets are allowed", type: "", highlight: "h3", explain: "Rules are data.", expected: "George accepted.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Duplicates on every run", type: "", highlight: "h2", explain: "Read the column you wrote.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the request desk", type: "", highlight: "", explain: "More rules.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a request desk behind a form. Next, we'll manage event registrations with capacity, a waiting list and confirmations.",
    optional: "Show the larger dataset: a lower-case request type and a row without a timestamp.",
    real: ["Create a form with the seven questions and link it to a Google Sheet.", "Open Extensions → Apps Script in the sheet.", "Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.", "Run setupRequests and complete the authorization.", "Submit two answers and run processNewResponses.", "Run installSubmitTrigger and submit again.", "Check Processing Results.", "Remove the trigger and the practice form."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Validate and Process Google Form Responses",
    alt: "Check Google Form Responses Against Rules with Apps Script",
    thumbnail: "A form response sheet with green Accepted and orange Needs review tags and REQ numbers, text \"Every response, once\".",
    chapters: ["Responses read by hand", "Columns by name", "Rules in a sheet", "Every reason", "Keys and references", "The form-submit event", "Run it again", "Debug the duplicates", "Extend with AI"],
  },
  officialReferences: [
    { label: "Event objects: form submit (Sheets)", url: "https://developers.google.com/apps-script/guides/triggers/events#form-submit" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
  ],
  glossary: [
    ["Linked sheet", "The spreadsheet tab where Google Forms writes each response as a row."],
    ["Response key", "A value built from a response's own data that identifies it, here the timestamp and email."],
    ["Reference", "The number people quote, such as REQ-0007."],
    ["Lead time", "How many days in advance a request must be made."],
    ["Event object", "The e parameter Apps Script passes to a trigger function."],
    ["Installable trigger", "A trigger created with ScriptApp that runs a function on an event, such as a form submission."],
  ],
};
