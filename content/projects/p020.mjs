// Project 20 — Complete Document Production Workflow. Authored lesson content.
// Source code lives in collections/02-document-automation/project-020-document-production-workflow/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-020-document-production-workflow/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p020 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE = between(SRC, "  if (rows.length) {\n", "setValues(audit);\n  }\n");
const STAGE4 = swap(SRC, WRITE, "");
const MAIN = between(SRC, "function runWorkflow() {", "\n}\n");
const READ = between(SRC, "  const sheet = ss.getSheetByName(FLOW_CONFIG.requestsSheet);\n", "  const templates = readTemplates(readTable_(ss, FLOW_CONFIG.templatesSheet));\n");
const STAGE2 = swap(SRC, MAIN, `function runWorkflow() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
${READ}  const byStatus = new Map();
  values.slice(1).forEach(r => { const s = String(r[cols.Status]).trim() || "New"; byStatus.set(s, (byStatus.get(s) || 0) + 1); });
  console.log((values.length - 1) + " requests · templates: " + Array.from(templates.keys()).join(", ") + " · " + Array.from(byStatus, ([s, n]) => s + " " + n).join(", "));
}
`);
const STAGE3 = swap(SRC, MAIN, `function runWorkflow() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
${READ}  const today = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
  values.slice(1).forEach(row => {
    const status = String(row[cols.Status]).trim() || "New";
    if (status !== "New" && status !== FLOW_CONFIG.status.invalid) return;
    const problem = validateRequest(row, cols, templates, today, tz);
    console.log(row[cols["Request ID"]] + ": " + (problem || "valid"));
  });
}
`);

const H = ["Request ID", "Type", "Client", "Email", "Amount", "Due Date", "Status", "Reviewer", "Version", "Document URL", "PDF URL", "Notes"];
const REQ = [H,
  ["R-101", "Quote", "Northwind Traders", "ana@example.com", 5445, "2026-03-31", "", "", "", "", "", ""],
  ["R-102", "Letter", "Blue Harbor Clinic", "ben.example.com", 800, "2026-03-27", "", "", "", "", "", ""],
  ["R-103", "Quote", "Lakeside Bakery", "cara@example.com", 1950, "2026-03-27", "Approved", "Maya Chen", 1, "virtual://docs/virtual-draft-lakeside", "", ""],
  ["R-104", "Quote", "Summit Legal", "dev@example.com", 1250, "2026-03-20", "Approved", "", 1, "virtual://docs/virtual-draft-summit", "", ""],
  ["R-105", "Letter", "Granite Gym", "gus@example.com", 300, "2026-03-25", "Changes requested", "Omar Haddad", 1, "virtual://docs/virtual-draft-granite", "", "Please add the payment terms"],
  ["R-100", "Quote", "Maple Dental", "fay@example.com", 2200, "2026-03-13", "Exported", "Maya Chen", 1, "virtual://docs/earlier-maple", "virtual://drive/earlier-maple-pdf", "Approved by Maya Chen"]];
const LARGER = REQ.concat([
  ["", "", "", "", "", "", "", "", "", "", "", ""],
  ["R-106", "Invoice", "Harbor Freight Co", "eve@example.com", 700, "2026-03-30", "", "", "", "", "", ""],
  ["R-107", "Quote", "Maple Dental", "fay@example.com", "TBD", "2026-03-30", "", "", "", "", "", ""],
  ["R-108", "Letter", "Ridgeway School", "hana@example.com", 450, "2026-03-10", "", "", "", "", "", ""],
  ["R-109", "Letter", "Blue Harbor Clinic", "ben@example.com", 800, "2026-03-27", "Invalid", "", "", "", "", "email address is not valid"],
  ["R-110", "Quote", "Granite Gym", "gus@example.com", 900, "2026-03-28", "In review", "", 1, "virtual://docs/virtual-draft-granite", "", ""]]);
const TEMPLATES = [["Type", "Template ID"], ["Quote", "virtual-template-quote"], ["Letter", "virtual-template-letter"]];
const AUDIT0 = [["Timestamp", "Request ID", "Action", "From", "To", "Details"], ["2026-03-12 14:05", "R-100", "Exported", "Approved", "Exported", "Quote R-100 - Maple Dental v1.pdf (approved by Maya Chen)"]];
const D = "virtual-folder-drafts", X = "virtual-folder-exports";
const DRIVE = { folders: [{ id: D, name: "Drafts" }, { id: X, name: "Exports" }], files: [
  { id: "virtual-template-quote", name: "Quote Template", doc: "! Quote {{Request ID}} for {{Client}}\nVersion {{Version}}\nTotal: {{Amount}}\nThis quote is valid until {{Due Date}}." },
  { id: "virtual-template-letter", name: "Letter Template", doc: "! Letter for {{Client}}\nReference {{Request ID}} · version {{Version}}\nAmount due: {{Amount}} by {{Due Date}}." },
  { id: "virtual-draft-lakeside", name: "Quote R-103 - Lakeside Bakery v1", parent: D, doc: "! Quote R-103 for Lakeside Bakery\nVersion 1\nTotal: $1,950.00\nThis quote is valid until March 27, 2026." },
  { id: "virtual-draft-summit", name: "Quote R-104 - Summit Legal v1", parent: D, doc: "! Quote R-104 for Summit Legal\nVersion 1\nTotal: $1,250.00\nThis quote is valid until March 20, 2026." },
  { id: "virtual-draft-granite", name: "Letter R-105 - Granite Gym v1", parent: D, doc: "! Letter for Granite Gym\nReference R-105 · version 1\nAmount due: $300.00 by March 25, 2026." }] };
const PROPS = { DRAFTS_FOLDER_ID: D, EXPORTS_FOLDER_ID: X };
const ds = (label, s) => ({ label, sheets: s, props: PROPS, drive: DRIVE });
const AFTER = [H,
  ["R-101", "Quote", "Northwind Traders", "ana@example.com", 5445, "2026-03-31", "In review", "", 1, "virtual://docs/virtual-doc-0001", "", ""],
  ["R-102", "Letter", "Blue Harbor Clinic", "ben.example.com", 800, "2026-03-27", "Invalid", "", "", "", "", "email address is not valid"],
  ["R-103", "Quote", "Lakeside Bakery", "cara@example.com", 1950, "2026-03-27", "Exported", "Maya Chen", 1, "virtual://docs/virtual-draft-lakeside", "virtual://drive/virtual-pdf-0002", "Approved by Maya Chen"],
  ["R-104", "Quote", "Summit Legal", "dev@example.com", 1250, "2026-03-20", "In review", "", 1, "virtual://docs/virtual-draft-summit", "", "Approval needs a reviewer name"],
  ["R-105", "Letter", "Granite Gym", "gus@example.com", 300, "2026-03-25", "In review", "Omar Haddad", 2, "virtual://docs/virtual-doc-0003", "", "Version 2 created after changes were requested"],
  REQ[6]];
const AUDIT = AUDIT0.concat([
  ["2026-03-16 09:00", "R-101", "Draft created", "New", "In review", "Quote R-101 - Northwind Traders v1"],
  ["2026-03-16 09:00", "R-102", "Validation failed", "New", "Invalid", "email address is not valid"],
  ["2026-03-16 09:00", "R-103", "Exported", "Approved", "Exported", "Quote R-103 - Lakeside Bakery v1.pdf (approved by Maya Chen)"],
  ["2026-03-16 09:00", "R-104", "Approval returned", "Approved", "In review", "reviewer name is required"],
  ["2026-03-16 09:00", "R-105", "New version", "Changes requested", "In review", "Letter R-105 - Granite Gym v2"]]);
const LOG = "Drafted 2, invalid 1, exported 1, returned 1, unchanged 1";
const NW = "Quote R-101 - Northwind Traders v1";
const NW_TEXT = "Quote R-101 for Northwind Traders\nVersion 1\nTotal: $5,445.00\nThis quote is valid until March 31, 2026.";
const SUMMARY_FN = `/** Number of requests per status, in a Status Summary sheet. */
function writeStatusSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, FLOW_CONFIG.requestsSheet);
  const cols = findColumns(values[0], FLOW_CONFIG.columns, FLOW_CONFIG.requestsSheet);
  const counts = new Map();
  values.slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const status = String(r[cols.Status]).trim() || "New";
    counts.set(status, (counts.get(status) || 0) + 1);
  });
  const out = [["Status", "Requests"]].concat(Array.from(counts).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Status Summary");
  if (!sheet) sheet = ss.insertSheet("Status Summary");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 2).setValues(out);
}`;

export default {
  number: 20,
  difficulty: "Intermediate",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 24,
  description: "Bring the whole collection together: requests in a sheet are validated, drafted from the right template, reviewed by people, versioned when changes are requested and exported to PDF only after a named reviewer approves. Every change of status is recorded in an audit log.",
  problem: "Documents go out without anyone checking them, nobody knows which version was approved, PDFs are exported from drafts that still had mistakes and, when a client asks who approved a quote, nobody can say.",
  audience: "Teams that produce quotes, letters, contracts or reports that must be reviewed before they leave the organization.",
  value: "Every document follows the same path, a person always approves before anything is exported, versions are counted and the audit log answers who did what and when.",
  preview: "With the sample data one run moves five requests: R-101 is valid and gets a draft (In review); R-102's email is invalid; R-103 was approved by Maya Chen and is exported to PDF; R-104 was marked Approved without a reviewer and goes back to review; R-105 had changes requested, so version 2 of its draft is created. Five rows are added to the Audit Log. R-100 was exported earlier and is left alone.",
  prerequisites: ["Projects 11–19, especially 12 (PDF export), 16 (templates chosen per row) and 15 (appending to a log)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Model a workflow as statuses and allowed transitions.",
    "Keep people in control: the script prepares and exports, people approve.",
    "Validate every field and retry requests whose data has been fixed.",
    "Version documents when changes are requested.",
    "Export a PDF only from an approved draft with a named reviewer.",
    "Record every status change in an append-only audit log.",
  ],
  concepts: {
    js: [
      { name: "State machine", text: "Each status decides what happens next: New, Invalid, Changes requested, Approved, In review, Exported." },
      { name: "Closures", text: "log() remembers the row's ID and starting status." },
      { name: "Copying rows", text: "r.slice() lets the code change rows safely before writing them back in one call." },
      { name: "Regular expressions", text: "A simple email check: something@something.something without spaces." },
      { name: "String dates", text: "\"yyyy-MM-dd\" keys compare due dates with today as text." },
    ],
    services: [
      { name: "DocumentApp", text: "openByUrl() opens the approved draft; getAs(MimeType.PDF) converts it." },
      { name: "DriveApp", text: "makeCopy() creates drafts in Drafts; createFile() saves PDFs in Exports." },
      { name: "SpreadsheetApp", text: "One setValues() for Requests and one for the new Audit Log rows." },
    ],
    classes: [
      { name: "Blob", text: "The PDF returned by getAs(); createFile() stores it." },
      { name: "Document", text: "Opened by URL because the sheet stores links." },
    ],
    methods: [
      { name: "DocumentApp.openByUrl(url)", returns: "Document", params: "String", text: "Opens the draft from its link in the sheet.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document-app#openByUrl(String)" },
      { name: "Document.getAs(contentType)", returns: "Blob", params: "String", text: "Converts the document, here to PDF.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document#getAs(String)" },
      { name: "Folder.createFile(blob)", returns: "File", params: "BlobSource", text: "Saves the PDF in Exports.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "Creates each draft version from the template.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes all requests and appends audit rows.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Timestamps and date comparisons in the spreadsheet's time zone.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Letting the script approve documents, which removes the human check the workflow exists for.",
      "Typing a status by hand with a different spelling (approved), so the script ignores it.",
      "Overwriting the draft when changes are requested, losing what the reviewer saw.",
      "Never re-checking Invalid requests, so fixed data never moves on.",
      "Logging only some changes, so the audit trail has gaps.",
    ],
    limitations: [
      "Approval is a cell edit; anyone with edit access to the sheet can approve. Protect the Status and Reviewer columns for real use.",
      "Documents are not sent; sending is a separate, deliberate step (Collection 4 covers email drafts).",
      "Audit timestamps are written as text in the simulator; in Google Sheets they are recognized as date-times.",
      "Older draft versions stay in Drafts; clean-up is left to people.",
    ],
  },
  requirements: [
    "Read Requests (Request ID, Type, Client, Email, Amount, Due Date, Status, Reviewer, Version, Document URL, PDF URL, Notes) and Templates (Type, Template ID).",
    "New (empty) and Invalid requests are validated: ID, known type, client, email, amount above 0 and a due date not in the past. Invalid ones get Status Invalid and the reason in Notes; valid ones get a version 1 draft and Status In review.",
    "Changes requested creates the next version of the draft (v2, v3 …) and returns the request to In review.",
    "Approved with a Reviewer exports the draft to a PDF in Exports and sets Exported; Approved without a Reviewer goes back to In review with a note.",
    "In review and Exported requests are left unchanged; the script never sets Approved itself.",
    "Write all requests in one call and append one Audit Log row (Timestamp, Request ID, Action, From, To, Details) per status change; an Invalid request with the same reason is not logged again.",
  ],
  entry: "runWorkflow",
  functions: [
    { name: "runWorkflow", label: "Move requests through the workflow", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupWorkflow", label: "Create folders, templates and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Validation, drafts, versions, PDF export and the audit log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for validation and formatting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Drafts and Exports folders, two templates and the sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Requests",
  datasets: {
    sample: ds("Sample (6 requests in every status)", { Requests: REQ, Templates: TEMPLATES, "Audit Log": AUDIT0 }),
    larger: ds("Larger (unknown type, text amount, past date, a fixed Invalid row, a blank row)", { Requests: LARGER, Templates: TEMPLATES, "Audit Log": AUDIT0 }),
    invalid: ds("Invalid Requests sheet (Notes column missing)", { Requests: REQ.map(r => r.slice(0, 11)), Templates: TEMPLATES, "Audit Log": AUDIT0 }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Requests after one run", dataset: "sample", run: "runWorkflow", table: AFTER, expect: [{ type: "sheetValues", sheet: "Requests", values: AFTER }] },
    { label: "Audit Log after one run", dataset: "sample", run: "runWorkflow", table: AUDIT, expect: [{ type: "sheetValues", sheet: "Audit Log", values: AUDIT }] },
    { label: "Draft for R-101 (simulated Google Doc)", dataset: "sample", run: "runWorkflow", doc: NW, expect: [{ type: "docText", doc: NW, equals: NW_TEXT }] },
    { label: "Execution log", dataset: "sample", run: "runWorkflow", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Requests (workflow; people edit Status and Reviewer)", "Templates (type → template ID)", "Audit Log (append-only)"],
    values: [{ key: "FLOW_CONFIG.status", value: "In review, Invalid, Approved, Changes requested, Exported", note: "exact spelling matters" }, { key: "FLOW_CONFIG.dateFormat", value: "MMMM d, yyyy", note: "due date in documents" }, { key: "FLOW_CONFIG.currency", value: "$", note: "amounts in documents" }],
    scriptProperties: [{ key: "DRAFTS_FOLDER_ID", value: "ID of the Drafts folder", note: "set by setupWorkflow()" }, { key: "EXPORTS_FOLDER_ID", value: "ID of the Exports folder", note: "PDFs are saved here" }],
    templateIds: [{ key: "Templates sheet, Template ID column", note: "one row per document type" }],
    folderIds: [{ key: "DRAFTS_FOLDER_ID", note: "Script Property" }, { key: "EXPORTS_FOLDER_ID", note: "Script Property" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Requests and templates", kind: "data", highlight: "h1", input: "Requests, Templates", output: "Rows and a template Map", methods: ["getValues()", "Map"], text: "The sheet holds the workflow.", errors: "Missing column in Requests: Notes" },
      { id: "validate", label: "Validate", kind: "validate", highlight: "h2", input: "New and Invalid rows", output: "\"\" or a reason", methods: ["RegExp.test()", "instanceof Date"], text: "Fixed data is retried.", errors: "email address is not valid" },
      { id: "draft", label: "Draft and version", kind: "process", highlight: "h3", input: "Valid or Changes requested", output: "A new draft version", methods: ["makeCopy()", "replaceText()"], text: "Never overwrite what a reviewer saw.", errors: "" },
      { id: "export", label: "Export", kind: "output", highlight: "h4", input: "Approved with reviewer", output: "A PDF in Exports", methods: ["openByUrl()", "getAs()", "createFile()"], text: "Only after a named approval.", errors: "Approval needs a reviewer name" },
      { id: "audit", label: "Audit", kind: "output", highlight: "h5", input: "Status changes", output: "Rows appended to Audit Log", methods: ["getLastRow()", "setValues()"], text: "Who, what, when.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The workflow as statuses", file: "Code.gs", start: "  rows.forEach(row => {", end: "      counts.unchanged++;",
      explain: "Each row's status decides the branch. New (empty) and Invalid rows are validated and drafted; Changes requested gets a new version; Approved is exported if a reviewer is named, otherwise returned; anything else (In review, Exported) is unchanged. The script never sets Approved: only people do.",
      why: "A clear map of statuses and transitions is what makes a workflow predictable and auditable.",
      input: "6 rows in 5 statuses", output: "Drafted 2, invalid 1, exported 1, returned 1, unchanged 1",
      methods: ["Array.prototype.forEach()"], concepts: ["state machines", "human in the loop"],
      risks: "A status typed with different spelling matches no branch and silently stays put (investigation 1).",
      modify: "Add a Cancelled status that is never touched." },
    { id: "h2", title: "Validation with one reason", file: "Code.gs", start: "function validateRequest(row, cols, templates, today, tz) {", end: "  return \"\";",
      explain: "Checks run in order and the first problem is returned: ID, a type that has a template, client, an email of the form name@domain.tld without spaces, an amount above 0 and a due date that is a real date and not before today (compared as yyyy-MM-dd text). Invalid rows are validated again on every run, so fixing the data is enough to move on.",
      why: "Drafts are only made from data that can produce a correct document.",
      input: "R-102, email ben.example.com", output: "\"email address is not valid\"",
      methods: ["RegExp.prototype.test()", "typeof", "instanceof Date"], concepts: ["validation", "retry"],
      risks: "The email pattern is a sanity check, not proof that the address exists.",
      modify: "Require a reviewer for amounts above 10,000 before export." },
    { id: "h3", title: "Drafts are versioned", file: "Code.gs", start: "function createDraft_(row, cols, templates, folder, version, tz) {", end: "  return doc;",
      explain: "The template for the request's type is copied into Drafts with the version in its name (\"Letter R-105 - Granite Gym v2\") and filled. When changes are requested, the version is increased and a new copy is made; the previous draft stays as it was.",
      why: "The reviewer's comments refer to a specific version; overwriting it would lose that history.",
      input: "R-105, version 2", output: "Letter R-105 - Granite Gym v2",
      methods: ["File.makeCopy()", "Body.replaceText()"], concepts: ["versioning", "copy then fill"],
      risks: "Forgetting to increase the version creates a second \"v1\" (investigation 2).",
      modify: "Add the reviewer's Notes to the top of the new version." },
    { id: "h4", title: "Export only after approval", file: "Code.gs", start: "    } else if (from === S.approved) {", end: "      log(\"Exported\", S.exported,",
      explain: "Approved alone is not enough: the Reviewer cell must name a person. Without one, the request goes back to In review with a note. With one, the draft is opened from its link, converted with getAs(MimeType.PDF) and saved in Exports; the PDF link and \"Approved by …\" are recorded.",
      why: "An approval without a name cannot be traced; the audit log needs a person.",
      input: "R-103, Approved, Maya Chen", output: "Quote R-103 - Lakeside Bakery v1.pdf in Exports",
      methods: ["DocumentApp.openByUrl()", "Document.getAs()", "Folder.createFile()"], concepts: ["approval gates", "PDF export"],
      risks: "Exporting from the template instead of the draft would produce an empty document.",
      modify: "Record the approval date in a new column." },
    { id: "h5", title: "An append-only audit log", file: "Code.gs", start: "  if (audit.length) {", end: "setValues(audit);",
      explain: "Every transition called log() with an action, the new status and details; log() added the timestamp, Request ID and the starting status. All new entries are written below the existing ones in one call. Earlier entries are never changed.",
      why: "When someone asks who approved a quote and when, the answer is one filter away.",
      input: "5 transitions", output: "Audit Log rows 3–7",
      methods: ["Sheet.getLastRow()", "Range.setValues()"], concepts: ["audit trails", "append-only"],
      risks: "Logging an Invalid row on every run would flood the log; it is logged only when the reason changes.",
      modify: "Log the user who ran the workflow with Session.getActiveUser() (real Apps Script)." },
    { id: "h6", title: "Write everything once", file: "Code.gs", start: "  if (rows.length) {", end: "sheet.getRange(2, 1, rows.length, values[0].length).setValues(rows);",
      explain: "Rows were copied with slice() and changed in memory. After the loop, one setValues() writes every column of every request back. Columns the script does not change keep their values because the whole row was copied.",
      why: "One write is fast and leaves the sheet in a consistent state.",
      input: "6 changed rows", output: "Requests A2:L7 updated",
      methods: ["Array.prototype.slice()", "Range.setValues()"], concepts: ["batch writes", "copy before change"],
      risks: "If someone edits the sheet while the script runs, their edit can be overwritten; run it when nobody is editing, or on a trigger at night.",
      modify: "Only write rows that changed." },
  ],
  buildSteps: [
    { title: "Load the requests", action: "Open the Data tab and click Load Sample Data. Look at the Drafts and Exports folders in the Drive and Docs tab.", control: "Load Sample Data", data: "6 requests in every status, 2 templates and 3 earlier drafts.", expected: "Requests, Templates and Audit Log sheets.", explain: "What should happen to each status?", checkpoint: { label: "Requests and drafts are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Requests", rows: 7 }, { type: "fileCount", folder: "Drafts", count: 3 }] } },
    { title: "Read the workflow", action: "Read Requests and Templates and count the statuses. Click Check Step.", control: "Check Step", code: STAGE2, expected: "6 requests · templates: Quote, Letter · New 2, Approved 2, Changes requested 1, Exported 1.", explain: "The sheet is the workflow.", checkpoint: { label: "Requests are read", cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "log", equals: "6 requests · templates: Quote, Letter · New 2, Approved 2, Changes requested 1, Exported 1" }] }, { dataset: "invalid", run: "runWorkflow", expect: [{ type: "throws", message: "Missing column in Requests: Notes" }] }] } },
    { title: "Validate requests", action: "Write validateRequest(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "R-101: valid; R-102: email address is not valid.", explain: "One clear reason per request.", checkpoint: { label: "Requests are validated", cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "log", equals: "R-101: valid\nR-102: email address is not valid" }] }, { dataset: "larger", run: "runWorkflow", expect: [{ type: "log", includes: ["R-106: unknown document type Invoice", "R-107: amount must be a number above 0", "R-108: due date is in the past", "R-109: valid"] }] }] } },
    { title: "Draft, version and export", action: "Write createDraft_() and the branches for each status. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Two drafts (one is v2) and one PDF.", explain: "People approve; the script prepares and exports.", checkpoint: { label: "Documents are produced", cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "log", equals: LOG }, { type: "docText", doc: NW, equals: NW_TEXT }, { type: "docExists", doc: "Letter R-105 - Granite Gym v2", folder: "Drafts" }, { type: "fileCount", folder: "Exports", mime: "pdf", count: 1 }] }] } },
    { title: "Record and audit", action: "Write the requests back and append the audit rows. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Requests updated, five audit rows; the second run changes nothing.", explain: "Who, what, when.", checkpoint: { label: "Requests and audit are written", cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "sheetValues", sheet: "Requests", values: AFTER }, { type: "sheetValues", sheet: "Audit Log", values: AUDIT }] }, { dataset: "sample", runs: ["runWorkflow", "runWorkflow"], expect: [{ type: "log", equals: "Drafted 0, invalid 1, exported 0, returned 0, unchanged 5" }, { type: "rowCount", sheet: "Audit Log", rows: 7 }] }] } },
  ],
  trace: `function trace(sheets) {
  const R = sheets.Requests || [];
  const next = { "": "validate → draft v1 → In review (or Invalid)", "Invalid": "validate again → draft v1 → In review (or stays Invalid)", "Changes requested": "draft next version → In review", "Approved": "reviewer named? → PDF → Exported, otherwise back to In review", "In review": "waits for a person", "Exported": "done" };
  return R.slice(1).filter(r => !r.every(v => v === "")).map(r => {
    const s = String(r[6]).trim();
    return { label: r[0] + " · " + (s || "New"), detail: next[s] || "unknown status: left unchanged", state: s === "Approved" ? "reviewer: " + (String(r[7]).trim() || "(none)") : "" };
  });
}`,
  experiments: [
    { id: "e1", title: "Name a reviewer", start: "sample", predict: { question: "Type Omar Haddad as R-104's reviewer. What is its Status after the run?", choices: ["Exported", "In review", "Approved"], answer: "Exported" }, change: "Set Requests!H5 to Omar Haddad.", ops: [{ op: "setCell", sheet: "Requests", a1: "H5", value: "Omar Haddad" }], run: "runWorkflow", expected: "R-104 is exported to PDF.", expect: [{ type: "cell", sheet: "Requests", a1: "G5", value: "Exported" }, { type: "fileCount", folder: "Exports", mime: "pdf", count: 2 }], explain: "A named reviewer completes the approval." },
    { id: "e2", title: "Fix the email", start: "sample", predict: { question: "Correct R-102's email to ben@example.com. What happens?", choices: ["A draft is created and it goes to In review", "It stays Invalid", "It is exported"], answer: "A draft is created and it goes to In review" }, change: "Set Requests!D3 to ben@example.com.", ops: [{ op: "setCell", sheet: "Requests", a1: "D3", value: "ben@example.com" }], run: "runWorkflow", expected: "Letter R-102 - Blue Harbor Clinic v1.", expect: [{ type: "cell", sheet: "Requests", a1: "G3", value: "In review" }, { type: "docExists", doc: "Letter R-102 - Blue Harbor Clinic v1", folder: "Drafts" }], explain: "New rows are validated on every run, so fixed data moves on." },
    { id: "e3", title: "Request changes instead", start: "sample", predict: { question: "Change R-103 from Approved to Changes requested. What is its Version after the run?", choices: ["2", "1", "It is exported"], answer: "2" }, change: "Set Requests!G4 to Changes requested.", ops: [{ op: "setCell", sheet: "Requests", a1: "G4", value: "Changes requested" }], run: "runWorkflow", expected: "Quote R-103 - Lakeside Bakery v2, In review, no PDF.", expect: [{ type: "cell", sheet: "Requests", a1: "I4", value: 2 }, { type: "fileCount", folder: "Exports", count: 0 }], explain: "The reviewer decides; the script follows." },
    { id: "e4", title: "A due date in the past", start: "sample", predict: { question: "Set R-101's due date to 2026-03-13. What does Notes say?", choices: ["due date is in the past", "Draft created", "amount must be a number above 0"], answer: "due date is in the past" }, change: "Set Requests!F2 to 2026-03-13.", ops: [{ op: "setCell", sheet: "Requests", a1: "F2", value: "2026-03-13" }], run: "runWorkflow", expected: "R-101 is Invalid.", expect: [{ type: "cell", sheet: "Requests", a1: "L2", value: "due date is in the past" }], explain: "Today is March 16 in the simulator." },
    { id: "e5", title: "Amounts in euros", start: "sample", predict: { question: "Set currency to €. What does R-101's draft say?", choices: ["Total: €5,445.00", "Total: $5,445.00", "Total: 5445"], answer: "Total: €5,445.00" }, change: "Set FLOW_CONFIG.currency to €.", patches: [{ file: "Code.gs", find: "  currency: \"$\",", replace: "  currency: \"€\"," }], run: "runWorkflow", expected: "Total: €5,445.00.", expect: [{ type: "docText", doc: NW, includes: "Total: €5,445.00" }], explain: "One setting for every document." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the workflow", objective: "Follow one run for the sample data.", instructions: "Use the trace, the folders and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the PDFs in Exports after a run.", "Compare R-103 and R-104.", "Which Document method converts to PDF?"], verify: { answers: [{ q: "How many PDFs does one run export?", accept: ["1", "one"] }, { q: "What is missing for R-104 to be exported?", accept: ["reviewer", "a reviewer", "the reviewer", "reviewer name", "a reviewer name"] }, { q: "Which Document method converts the draft to PDF?", accept: ["getAs", "getAs()", "doc.getAs"] }] }, solution: { text: "1; a reviewer name; Document.getAs()." }, explanation: "Approved needs a named reviewer before export." },
    { id: "x2", kind: "modify", title: "Day-first due dates", objective: "Change how dates appear in documents.", instructions: "Show due dates as \"31 March 2026\".", starter: { dataset: "sample", code: "solution" }, expected: "This quote is valid until 31 March 2026.", hints: ["Look in FLOW_CONFIG.", "dateFormat controls it.", "\"d MMMM yyyy\"."], verify: { cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "docText", doc: NW, includes: "valid until 31 March 2026." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"MMMM d, yyyy\"", replace: "  dateFormat: \"d MMMM yyyy\"" }] }, explanation: "One pattern for every document." },
    { id: "x3", kind: "build", title: "Record the approval date", objective: "Add information to the note.", instructions: "When a request is exported, write \"Approved by <reviewer> on <yyyy-MM-dd>\" in Notes.", starter: { dataset: "sample", code: "solution" }, expected: "Approved by Maya Chen on 2026-03-16.", hints: ["today already holds yyyy-MM-dd.", "Find where Notes is set in the Approved branch.", "Add \" on \" + today."], verify: { cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "cell", sheet: "Requests", a1: "L4", value: "Approved by Maya Chen on 2026-03-16" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      row[cols.Notes] = \"Approved by \" + reviewer;", replace: "      row[cols.Notes] = \"Approved by \" + reviewer + \" on \" + today;" }] }, explanation: "The audit log has the full history; Notes shows the latest fact at a glance." },
    { id: "x4", kind: "test", title: "Test an email with a space", objective: "Protect the email check with a unit test.", instructions: "Add a test: an email of \"ana @example.com\" gives \"email address is not valid\". Verify runs your tests on the real code and on a version whose pattern allows spaces.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version that allows spaces fails.", hints: ["Copy the \"email without @\" test.", "Put a space before the @.", "Expect the same message."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/", replace: "/^[^@]+@[^@]+\\.[^@]+$/" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches addresses with spaces" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a zero amount is refused\"", replace: "    test_(\"an email with a space is not valid\", () => {\n      assertEqual_(check(request({ Email: \"ana @example.com\" })), \"email address is not valid\");\n    }),\n    test_(\"a zero amount is refused\"" }] }, explanation: "\\s in the pattern is what refuses spaces; only a test with a space proves it." },
    { id: "x5", kind: "extend", title: "Status summary", objective: "See the workflow at a glance.", instructions: "Add writeStatusSummary(): a Status Summary sheet with Status and Requests (count), sorted by status, treating empty as New.", starter: { dataset: "sample", code: "solution" }, expected: "After runWorkflow: Exported 2, In review 3, Invalid 1.", hints: ["Count with a Map.", "Skip blank rows.", "Sort by the status text."], verify: { cases: [{ dataset: "sample", runs: ["runWorkflow", "writeStatusSummary"], expect: [{ type: "sheetValues", sheet: "Status Summary", values: [["Status", "Requests"], ["Exported", 2], ["In review", 3], ["Invalid", 1]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "A count per status shows where work is waiting." },
  ],
  investigations: [
    { id: "d1", title: "An approval is ignored", scenario: "Maya approved R-103 this morning, but after the run it is still not exported and nothing appears in the Audit Log for it.", start: "sample", ops: [{ op: "setCell", sheet: "Requests", a1: "G4", value: "approved" }], expected: "R-103 Exported.", actual: "Ran without an error, but R-103's Status is still \"approved\" and no PDF was created.", symptoms: ["Other requests move on", "The reviewer is filled in", "The status looks right at a glance"], objective: "Find why a status typed as \"approved\" is not recognised, so the request is never exported.", hints: ["Look closely at Requests!G4.", "Which exact text does the Approved branch compare with?", "Capital letters matter."], cause: { question: "What is the cause?", options: ["The status was typed as \"approved\" in lower case, which matches no branch", "Maya is not a reviewer", "The draft is missing", "Exports is full"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Requests", a1: "G4", value: "Approved" }] }, verify: { cases: [{ useCurrentState: true, run: "runWorkflow", expect: [{ type: "cell", sheet: "Requests", a1: "G4", value: "Exported" }] }] }, explanation: "Statuses are compared exactly. Unknown statuses are left alone on purpose, so the script never guesses.", prevention: "Use a dropdown (data validation) on the Status column with the five allowed values." },
    { id: "d2", title: "Version 2 is called v1", scenario: "Omar requested changes to R-105. Drafts now has two files called \"Letter R-105 - Granite Gym v1\" and the Version column still says 1.", start: "sample", patches: [{ file: "Code.gs", find: "const version = (Number(row[cols.Version]) || 1) + 1;", replace: "const version = Number(row[cols.Version]) || 1;" }], expected: "Letter R-105 - Granite Gym v2 and Version 2.", actual: "Ran without an error, but the new draft is named v1 and Version is 1.", symptoms: ["Two drafts with the same name", "Only Changes requested rows are affected", "The Audit Log says New version"], objective: "Find why the second draft keeps the first version's number.", hints: ["Look at Requests!I6.", "Read the Changes requested branch.", "What should the next version be?"], cause: { question: "What is the cause?", options: ["The version is read but not increased before the new draft is made", "makeCopy() renames files", "The template has v1 in it", "Drive merges files with the same name"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runWorkflow", expect: [{ type: "cell", sheet: "Requests", a1: "I6", value: 2 }, { type: "docExists", doc: "Letter R-105 - Granite Gym v2", folder: "Drafts" }] }] }, explanation: "Each round of changes must produce a new, numbered version.", prevention: "Test that the version increases (test t1 checks I6)." },
    { id: "d3", title: "Fixed requests never move on", scenario: "R-109 was Invalid because of a typo in the email. The email was fixed yesterday, but the request is still Invalid.", start: "larger", patches: [{ file: "Code.gs", find: "    if (from === \"New\" || from === S.invalid) {", replace: "    if (from === \"New\") {" }], expected: "R-109 is drafted and In review.", actual: "Ran without an error, but R-109 is still Invalid with the old note.", symptoms: ["New requests are validated", "Invalid requests are counted as unchanged", "The data is now correct"], objective: "Find why a request that was invalid stays Invalid after its data is fixed.", hints: ["Look at the log's unchanged count.", "Which statuses are validated?", "Invalid should be retried."], cause: { question: "What is the cause?", options: ["Only New requests are validated, so Invalid requests are never checked again", "The email is still wrong", "The note blocks it", "R-109 is a Letter"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "runWorkflow", expect: [{ type: "cell", sheet: "Requests", a1: "G12", value: "In review" }] }] }, explanation: "Invalid is a temporary state: fix the data and the next run moves it on.", prevention: "Keep an already-Invalid but now-correct row in your test data (larger dataset)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script never set Status to Approved?", options: ["Approval is a human decision; the workflow exists so a person checks documents before they leave", "Apps Script cannot write that word", "Approved is set by Drive", "To keep the log short"], answer: 0, explain: "The script prepares and exports; people approve.", misconception: "Automating the check removes the check.", codeRef: "h1", concept: "Human in the loop" },
    { id: "q2", category: "concept", type: "mc", q: "Why is a new draft version created instead of updating the old draft?", options: ["The reviewer's comments refer to the version they saw, which must stay unchanged", "Drafts cannot be edited", "It is faster", "Drive limits edits"], answer: 0, explain: "Versions are history.", misconception: "Overwriting loses context.", codeRef: "h3", concept: "Versioning" },
    { id: "q3", category: "method", type: "mc", q: "What does exports.createFile(doc.getAs(MimeType.PDF)) do?", options: ["Saves a PDF copy of the document in the Exports folder", "Converts the draft in place", "Emails a PDF", "Shares the document"], answer: 0, explain: "getAs() makes a Blob; createFile() stores it.", misconception: "The draft itself is unchanged.", codeRef: "h4", concept: "PDF export" },
    { id: "q4", category: "method", type: "mc", q: "Why is the draft opened with DocumentApp.openByUrl()?", options: ["The sheet stores the draft's link, not its ID", "openById() cannot open drafts", "URLs are faster", "It creates a copy"], answer: 0, explain: "openByUrl() reads the ID from the link.", misconception: "Both work; use what you stored.", codeRef: "h4", concept: "Opening documents" },
    { id: "q5", category: "prediction", type: "predict", q: "R-104 is Approved but Reviewer is empty. What is its Status after the run?", answer: "In review", accept: ["in review", "In review"], explain: "Returned with a note.", misconception: "Approved needs a name.", codeRef: "h4", concept: "Approval gates" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows are in Audit Log (including the header) after two runs on the sample data?", answer: "7", accept: ["7", "seven"], explain: "1 header + 1 earlier + 5 new; the second run changes nothing (R-102's reason is the same).", misconception: "Unchanged Invalid rows are not logged again.", codeRef: "h5", concept: "Audit trails" },
    { id: "q7", category: "debugging", type: "error", q: "A request you approved is not exported and not in the Audit Log. What do you check first?", options: ["That Status is spelled exactly Approved", "The template", "The Exports folder", "The amount"], answer: 0, explain: "Investigation 1.", misconception: "Unknown statuses are ignored on purpose.", codeRef: "h1", concept: "Exact values" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does every status change go to an append-only Audit Log?", options: ["So anyone can see who approved what and when, and history cannot be edited by the script", "The Requests sheet is too small", "Logs are required by Drive", "To make the script slower"], answer: 0, explain: "The log answers accountability questions.", misconception: "Current status is not history.", codeRef: "h5", concept: "Accountability" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the regular expression test that checks an email: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.____(email)", answer: "test", accept: ["test", "test()"], explain: "RegExp.prototype.test() returns true or false.", misconception: "match() returns an array, not a boolean.", codeRef: "h2", concept: "Regular expressions" },
    { id: "q10", category: "transfer", type: "short", q: "Which other process in your organization needs validate → draft → review → export → audit?", answer: "Contracts, purchase orders, offer letters, grant applications, press releases, policy updates.", rubric: ["Names a document", "Names who reviews it", "Says what must be audited"], explain: "This is the shape of most document approval processes.", misconception: "The template and the reviewers change; the workflow stays.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Document production workflow", focus: "how each status moves and why export needs a named reviewer",
    planVars: { DOCUMENT: "quotes and letters that need approval" },
    planTask: "I want a Google Apps Script workflow for {{DOCUMENT}}: validate requests, create drafts from templates, let people approve or request changes, version drafts, export approved ones to PDF and keep an audit log.",
    modifyVars: { FEATURES: "A Cancelled status; reviewer required above 10,000; the approval date in Notes" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More workflow rules", modifyWhen: "When your approval process has more steps.",
    symptom: "An approved request is not exported and nothing is logged for it",
    constraints: "The script must never approve, send or share documents; never overwrite a draft version; never change audit rows",
  }),
  tests: [
    { id: "t1", name: "Requests after one run", kind: "local", dataset: "sample", run: "runWorkflow", expect: [{ type: "sheetValues", sheet: "Requests", values: AFTER }], explain: "Every transition." },
    { id: "t2", name: "Audit Log rows", kind: "local", dataset: "sample", run: "runWorkflow", expect: [{ type: "sheetValues", sheet: "Audit Log", values: AUDIT }], explain: "Who, what, when." },
    { id: "t3", name: "Draft text for R-101", kind: "local", dataset: "sample", run: "runWorkflow", expect: [{ type: "docText", doc: NW, equals: NW_TEXT }, { type: "docText", doc: "Letter R-105 - Granite Gym v2", includes: "version 2" }], explain: "Fields and versions." },
    { id: "t4", name: "Only the approved, reviewed request is exported", kind: "local", dataset: "sample", run: "runWorkflow", expect: [{ type: "fileCount", folder: "Exports", mime: "pdf", count: 1 }, { type: "docExists", doc: "Quote R-103 - Lakeside Bakery v1.pdf", folder: "Exports" }, { type: "log", equals: LOG }], explain: "Approval gate." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "runWorkflow", expect: [{ type: "throws", message: "Missing column in Requests: Notes" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice changes nothing", kind: "local", dataset: "sample", runs: ["runWorkflow", "runWorkflow"], expect: [{ type: "log", equals: "Drafted 0, invalid 1, exported 0, returned 0, unchanged 5" }, { type: "rowCount", sheet: "Audit Log", rows: 7 }, { type: "fileCount", folder: "Drafts", count: 5 }], explain: "Idempotency." },
    { id: "t7", name: "Templates are never modified", kind: "local", dataset: "sample", run: "runWorkflow", expect: [{ type: "docUnchanged", doc: "Quote Template" }, { type: "docUnchanged", doc: "Letter Template" }, { type: "docUnchanged", doc: "Letter R-105 - Granite Gym v1" }], explain: "Copy then fill; old versions stay." },
    { id: "t8", name: "Larger data: every validation rule and a retried Invalid row", kind: "local", dataset: "larger", run: "runWorkflow", expect: [{ type: "log", equals: "Drafted 3, invalid 4, exported 1, returned 1, unchanged 2" }, { type: "cell", sheet: "Requests", a1: "L9", value: "unknown document type Invoice" }, { type: "cell", sheet: "Requests", a1: "L11", value: "due date is in the past" }, { type: "cell", sheet: "Requests", a1: "G12", value: "In review" }], explain: "Validation order and retries." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once and the workflow runs on it", kind: "local", dataset: "empty", runs: ["setupWorkflow", "setupWorkflow", "runWorkflow"], expect: [{ type: "fileCount", folder: "Drafts", mime: "doc", count: 2 }, { type: "rowCount", sheet: "Audit Log", rows: 3 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Docs and Drive: the full cycle", kind: "manual", manual: "Install the script and run setupWorkflow and runWorkflow. Open a draft, set its Status to Changes requested, run again and confirm v2. Then set Approved with your name as Reviewer, run again and open the PDF in Exports. Check every step in Audit Log.", explain: "The full cycle with real files and a real reviewer." },
  ],
  extension: {
    title: "Review reminders",
    brief: "Add a Review Since column and list, in a Waiting sheet, every request that has been In review for more than 2 days, oldest first.",
    requirements: ["Review Since is set whenever a request enters In review.", "Waiting lists Request ID, Client, Version and days waiting.", "Exported and Invalid requests are not listed.", "No email is sent; the sheet is the reminder."],
    acceptance: ["A request that entered review on March 12 shows 4 days waiting on March 16.", "Requesting changes resets Review Since.", "All existing tests still pass."],
    hints: ["Set it in setDraft_() and in the returned-approval branch.", "Days = Math.floor((now − since) / 86400000).", "Rebuild Waiting on every run."],
  },
  reflection: ["Who should be allowed to approve documents in your organization?", "Which checks must happen before a draft is even created?", "How long should old draft versions be kept?", "What questions should your audit log be able to answer?", "What should never be automated in this workflow?"],
  reliability: {
    runTwice: "Requests in review or exported are untouched and unchanged Invalid rows are not logged again (test t6).",
    missingData: "Missing sheets, columns or folder properties stop the run before any change. Bad request data makes the row Invalid with a reason; Approved without a reviewer goes back to review.",
    serviceFails: "Rows are written once at the end; if the run stops part-way, files already created exist but the sheet and Audit Log are not updated, and the next run would create them again. Check Drafts and Exports before rerunning.",
    permissions: "Spreadsheets, Google Docs and Google Drive access. It never approves, shares, sends or deletes anything.",
    resources: "Creates draft documents in Drafts, PDFs in Exports, updates Requests and appends to Audit Log.",
    recovery: "Fix the data named in Notes and run again. To redo an export, set Status back to Approved; a new PDF is created and logged.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupWorkflow() once: it creates Drafts and Exports folders, a Quote and a Letter template, and the Requests, Templates and Audit Log sheets with two sample requests.",
    run: "runWorkflow",
    verify: "Two drafts appear in Drafts and both requests are In review; Audit Log has two Draft created rows. Set one to Approved with your name as Reviewer and run again to get a PDF in Exports.",
    troubleshoot: [
      { problem: "An approved request is not exported", fix: "Status must be exactly Approved and Reviewer must contain a name." },
      { problem: "A request stays Invalid", fix: "Read Notes, fix that field and run again." },
      { problem: "Two drafts with the same version", fix: "Only set Changes requested once per review round; each run creates the next version." },
    ],
    reset: "Clear Status, Version, Document URL, PDF URL and Notes to start a request again. Audit Log rows and files are never deleted by the script.",
    resourceIds: "setupWorkflow() creates the folders and templates; folder IDs go in Script Properties and template IDs in the Templates sheet.",
  }),
  recording: {
    hook: "In this final lesson of Collection 2 we'll combine everything into a document workflow in Google Apps Script: validation, drafts, review, versions, PDF export and an audit log.",
    objectives: ["Model a workflow with statuses", "Keep people in charge of approval", "Version drafts", "Audit every change"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Unchecked documents and unknown approvals.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the requests", show: "Requests sheet.", click: "Data tab → Requests", type: "", highlight: "", explain: "Every status in one sheet.", expected: "Six requests.", action: { tab: "data", sheet: "Requests" } },
      { title: "The workflow", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "One branch per status.", expected: "The loop highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h1", explain: "Ask: which request gets a PDF?", expected: "Each request and its next step.", action: { tab: "code", highlight: "h1", trace: true } },
      { title: "The approval gate", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Approved plus a reviewer name.", expected: "The export branch highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Read Status and Notes.", expected: "In review, Invalid, Exported.", action: { tab: "run", run: "runWorkflow", sheet: "Requests" } },
      { title: "The files", show: "Drive and Docs tab.", click: "Drafts and Exports", type: "", highlight: "h3", explain: "v2 next to v1; one PDF.", expected: "Folder tree.", action: { tab: "run", sheet: "@drive" } },
      { title: "The audit log", show: "Audit Log.", click: "Audit Log tab", type: "", highlight: "h5", explain: "Who, what, when.", expected: "Five new rows.", action: { tab: "run", sheet: "Audit Log" } },
      { title: "Approve with a name", show: "Experiment 1.", click: "Experiments → Name a reviewer", type: "", highlight: "", explain: "The gate opens.", expected: "R-104 exported.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More workflow rules", type: "", highlight: "", explain: "Add rules, keep people in charge.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a complete document workflow where the script does the repetitive work and people make the decisions, with every step on record. That completes Collection 2.",
    optional: "Show investigation 3: why Invalid requests must be validated again.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupWorkflow and complete the authorization (Sheets, Docs and Drive).", "Run runWorkflow and open a draft from Document URL.", "Set Status to Changes requested and run again; show v2.", "Set Status to Approved and type your name in Reviewer.", "Run again and open the PDF in Exports.", "Show the Audit Log."],
  },
  publication: {
    title: "Google Apps Script Tutorial — A Complete Document Approval Workflow with PDF Export and Audit Log",
    alt: "Build a Review and Approval Workflow for Google Docs with Apps Script",
    thumbnail: "A status flow New → In review → Approved → Exported with a PDF and an audit log, text \"People approve. Scripts do the rest.\"",
    chapters: ["Documents without checks", "Requests and statuses", "Validation and retries", "Drafts from templates", "Versions", "The approval gate", "PDF export", "The audit log", "Debug an ignored approval", "Extend with AI"],
  },
  officialReferences: [
    { label: "DocumentApp.openByUrl()", url: "https://developers.google.com/apps-script/reference/document/document-app#openByUrl(String)" },
    { label: "Document.getAs()", url: "https://developers.google.com/apps-script/reference/document/document#getAs(String)" },
    { label: "Folder.createFile(blob)", url: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
    { label: "File.makeCopy()", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
  ],
  glossary: [
    ["Workflow", "The fixed path a request follows from creation to completion."],
    ["Status", "Where a request is in the workflow, such as In review."],
    ["Transition", "A change from one status to another."],
    ["Approval gate", "A step that only a named person can pass."],
    ["Version", "A numbered draft; each round of changes creates the next one."],
    ["Audit log", "An append-only record of who changed what and when."],
    ["Human in the loop", "A design where people make the decisions and automation does the rest."],
    ["Retry", "Checking an Invalid request again after its data was fixed."],
  ],
};
