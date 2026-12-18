// Project 14 — Employee Onboarding Document Generator. Authored lesson content.
// Source code lives in collections/02-document-automation/project-014-employee-onboarding-document-generator/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-014-employee-onboarding-document-generator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p014 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (out.length) {\n", "  }\n");
const SHAPE = between(SRC, "  insertChecklist_(body, checklist.length", "    removeSection_(body, ONB_CONFIG.remoteSection);\n  }\n");
const STAGE4 = swap(SRC, WRITE_BACK, "");
const STAGE3 = swap(STAGE4, SHAPE, "");
const MAIN = between(SRC, "function generateOnboardingDocs() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function generateOnboardingDocs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, ONB_CONFIG.employeesSheet);
  findColumns(people[0], ONB_CONFIG.employeeColumns, ONB_CONFIG.employeesSheet);
  const departments = readDepartments(readTable_(ss, ONB_CONFIG.departmentsSheet));
  console.log((people.length - 1) + " employees · departments: " + Array.from(departments.keys()).join(", "));
}
`);

const TEMPLATE = "! Welcome to the team, {{First Name}}\n# Your first day\nStart date: {{Start Date}}\nRole: {{Role}} in {{Department}}\nManager: {{Manager}}\nBuddy: {{Buddy}}\n# Your first-week checklist\n{{CHECKLIST}}\n# Remote setup\nYour laptop will be shipped to your home address by {{Ship By}}.\nJoin the team video call at 9:30 on your first day.\n# Questions\nContact {{Manager}} or the People team at any time.";
const HEAD = ["Name", "Email", "Department", "Role", "Manager", "Start Date", "Location", "Status", "Document URL"];
const EMP = [HEAD,
  ["Ana Silva", "ana@example.com", "Engineering", "Developer", "Priya Shah", "2026-03-23", "Remote", "", ""],
  ["Ben Okafor", "ben@example.com", "Sales", "Account Executive", "Tom Reyes", "2026-03-23", "Toronto Office", "", ""],
  ["Cara Nguyen", "cara@example.com", "Engineering", "QA Analyst", "Priya Shah", "2026-03-30", "Toronto Office", "", ""],
  ["Dev Patel", "dev@example.com", "Sales", "Sales Coordinator", "Tom Reyes", "2026-03-16", "Remote", "Created", "virtual://docs/earlier-dev-patel"],
  ["Eve Martin", "eve@example.com", "Finance", "Analyst", "Rosa Diaz", "2026-04-06", "Remote", "", ""]];
const SALES = "Complete CRM training; Shadow two client calls; Review the price list";
const DEPTS = [["Department", "Buddy", "Checklist"],
  ["Engineering", "Lena Fischer", "Set up your laptop; Request code repository access; Read the engineering handbook; Pair with your buddy on a small fix"],
  ["Sales", "Omar Haddad", SALES]];
const LARGER = EMP.concat([
  ["", "", "", "", "", "", "", "", ""],
  ["Gus Lee", "gus@example.com", "Engineering", "Developer", "Priya Shah", "2026-04-06", " remote ", "", ""],
  ["", "hana@example.com", "Sales", "Account Executive", "Tom Reyes", "2026-04-06", "Toronto Office", "", ""],
  ["Ivan Ross", "ivan@example.com", "Sales", "Account Executive", "Tom Reyes", "TBD", "Toronto Office", "", ""],
  ["Jo Park", "jo@example.com", "Design", "Designer", "Kim Lee", "2026-04-13", "Toronto Office", "", ""]]);
const PROPS = { TEMPLATE_ID: "virtual-template-onboarding", ONBOARDING_FOLDER_ID: "virtual-folder-onboarding" };
const DRIVE = { folders: [{ id: "virtual-folder-onboarding", name: "Onboarding Packs" }], files: [{ id: "virtual-template-onboarding", name: "Onboarding Template", doc: TEMPLATE }] };
const ds = (label, s, extra = {}) => Object.assign({ label, sheets: s, props: PROPS, drive: DRIVE }, extra);
const ANA_DOC = "Onboarding - Ana Silva", BEN_DOC = "Onboarding - Ben Okafor";
const ANA = "Welcome to the team, Ana\nYour first day\nStart date: Monday, March 23, 2026\nRole: Developer in Engineering\nManager: Priya Shah\nBuddy: Lena Fischer\nYour first-week checklist\nSet up your laptop\nRequest code repository access\nRead the engineering handbook\nPair with your buddy on a small fix\nRemote setup\nYour laptop will be shipped to your home address by Monday, March 16, 2026.\nJoin the team video call at 9:30 on your first day.\nQuestions\nContact Priya Shah or the People team at any time.";
const BEN = "Welcome to the team, Ben\nYour first day\nStart date: Monday, March 23, 2026\nRole: Account Executive in Sales\nManager: Tom Reyes\nBuddy: Omar Haddad\nYour first-week checklist\nComplete CRM training\nShadow two client calls\nReview the price list\nQuestions\nContact Tom Reyes or the People team at any time.";
const STATUS = [["Status", "Document URL"], ["Created", "virtual://docs/virtual-doc-0001"], ["Created", "virtual://docs/virtual-doc-0002"], ["Created", "virtual://docs/virtual-doc-0003"], ["Created", "virtual://docs/earlier-dev-patel"], ["Skipped: unknown department", ""]];
const LOG = "Created 3, skipped 1, already created 1";
const listCount = (doc, n) => `(() => { const d = state.drive.items.filter(i => i.name === ${JSON.stringify(doc)}).pop(); return !!d && d.doc.body.filter(e => e.t === "li" && e.glyph === "NUMBER").length === ${n}; })()`;
const SCHEDULE_FN = `/** Lists every employee whose pack is Created, by start date, in a Start Schedule sheet. */
function writeStartSchedule() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, ONB_CONFIG.employeesSheet);
  const cols = findColumns(people[0], ONB_CONFIG.employeeColumns, ONB_CONFIG.employeesSheet);
  const departments = readDepartments(readTable_(ss, ONB_CONFIG.departmentsSheet));
  const rows = people.slice(1)
    .filter(r => r[cols.Status] === ONB_CONFIG.doneStatus && r[cols["Start Date"]] instanceof Date)
    .map(r => {
      const dept = departments.get(String(r[cols.Department]).trim());
      return [r[cols["Start Date"]], String(r[cols.Name]).trim(), String(r[cols.Department]).trim(), dept ? dept.buddy : "", String(r[cols.Location]).trim()];
    })
    .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
  let sheet = ss.getSheetByName("Start Schedule");
  if (!sheet) sheet = ss.insertSheet("Start Schedule");
  sheet.clearContents();
  const out = [["Start Date", "Name", "Department", "Buddy", "Location"]].concat(rows);
  sheet.getRange(1, 1, out.length, 5).setValues(out);
}`;

export default {
  number: 14,
  difficulty: "Beginner",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Create a welcome pack for every new employee from one Google Docs template: fill in role, manager and start date, insert the department's first-week checklist as a numbered list, remove the remote-work section for office staff and record each document link in the sheet.",
  problem: "HR copies last month's welcome document for every new starter, edits names and dates by hand, pastes the right department checklist and deletes paragraphs that do not apply. Wrong buddies, old dates and remote instructions sent to office staff are common.",
  audience: "HR teams, people operations, team leads and office managers.",
  value: "Every new employee receives an accurate, department-specific pack on time, and the template stays the single place where wording is changed.",
  preview: "With the sample data, three onboarding documents are created in Onboarding Packs. Ana (remote) keeps the Remote setup section with a laptop shipping date a week before her start; Ben and Cara (Toronto Office) do not get it. Each pack lists the department checklist as numbered items. Eve's department is unknown, so she is skipped; Dev's pack was created earlier.",
  prerequisites: ["Project 11 (copy a template and replace placeholders)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Join employee data with department data through a lookup Map.",
    "Turn a delimited cell into a list of items and insert them as a numbered list.",
    "Find a placeholder paragraph and replace it with several elements at the same position.",
    "Remove an optional document section from its heading to the next heading.",
    "Calculate a date a number of days before another date in the script's time zone.",
    "Make a rerun safe with a Status column.",
  ],
  concepts: {
    js: [
      { name: "split() with a regular expression", text: "/[;\\n]/ splits on semicolons or line breaks in one call." },
      { name: "filter(Boolean)", text: "Removes empty strings left by trailing separators." },
      { name: "findIndex()", text: "Finds the position of the section heading among the body's children." },
      { name: "Destructuring", text: "const [y, m, d] = … unpacks the formatted date parts." },
      { name: "Normalizing text", text: "trim().toLowerCase() lets \" remote \" and \"Remote\" match." },
    ],
    services: [
      { name: "DocumentApp", text: "Body.insertListItem(), ListItem.setGlyphType(), Body.getChild(), Element.removeFromParent()." },
      { name: "DriveApp", text: "File.makeCopy(name, folder) creates each pack inside Onboarding Packs." },
      { name: "Utilities", text: "formatDate() with EEEE prints the weekday name." },
    ],
    classes: [
      { name: "ListItem", text: "A list paragraph; its glyph type decides bullets or numbers." },
      { name: "Element", text: "Any child of the body; getType() says what it is and as…() converts it." },
    ],
    methods: [
      { name: "Body.insertListItem(childIndex, text)", returns: "ListItem", params: "Integer, String", text: "Inserts a list item at a position in the body.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#insertListItem(Integer,String)" },
      { name: "ListItem.setGlyphType(glyphType)", returns: "ListItem", params: "DocumentApp.GlyphType", text: "Makes the item numbered (NUMBER) or bulleted (BULLET).", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/list-item#setGlyphType(GlyphType)" },
      { name: "Body.getChild(childIndex)", returns: "Element", params: "Integer", text: "Reads one element of the body by position.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#getChild(Integer)" },
      { name: "Body.getNumChildren()", returns: "Integer", params: "none", text: "How many elements the body has.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#getNumChildren()" },
      { name: "Paragraph.getHeading()", returns: "ParagraphHeading", params: "none", text: "NORMAL for body text, HEADING1 and so on for headings.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/paragraph#getHeading()" },
      { name: "Paragraph.removeFromParent()", returns: "Paragraph", params: "none", text: "Removes the element from the document.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/paragraph#removeFromParent()" },
    ],
    mistakes: [
      "Inserting every list item at the same index, which reverses their order.",
      "Removing elements while looping forwards over live child indexes, which skips elements.",
      "Comparing Location with === \"Remote\" so \" remote \" is treated as office work.",
      "Subtracting 7 × 24 hours, which is wrong across a daylight-saving change.",
      "Writing a checklist with commas when the code splits on semicolons.",
    ],
    limitations: [
      "Sections are found by heading text, so renaming the heading in the template must be matched in ONB_CONFIG.",
      "Google Docs does not allow the last paragraph of a document to be removed; keep a closing section after any optional one.",
      "The pack is a Google Doc; sharing it with the employee is left to HR on purpose.",
      "In the simulator, list numbering is shown as stored; real numbering styles come from Google Docs.",
    ],
  },
  requirements: [
    "Read Employees (Name, Email, Department, Role, Manager, Start Date, Location, Status, Document URL) and Departments (Department, Buddy, Checklist).",
    "Skip blank rows and rows already Created; skip rows with no name, an unknown department or an invalid start date, with the reason in Status.",
    "Fill First Name, Name, Role, Department, Manager, Buddy, Start Date and Ship By (start date minus 7 days) in a copy of the Onboarding Template inside Onboarding Packs.",
    "Replace {{CHECKLIST}} with the department's checklist as numbered list items in their original order; use a default item when the checklist is empty.",
    "Remove the Remote setup section (heading to next heading) unless Location is Remote, ignoring case and spaces.",
    "Write Status and Document URL in one setValues() and never change the template.",
  ],
  entry: "generateOnboardingDocs",
  functions: [
    { name: "generateOnboardingDocs", label: "Create onboarding packs for new employees", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupOnboarding", label: "Create the template, folder and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Department lookup, checklist list items, optional section, onboarding packs" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for checklists, names, dates and departments" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Onboarding Template, Onboarding Packs folder, sheets and Script Properties" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Employees",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (5 employees, 2 departments)", { Employees: EMP, Departments: DEPTS }),
    larger: ds("Larger (10 rows: blank, \" remote \", missing name, TBD date, empty checklist)", { Employees: LARGER, Departments: DEPTS.concat([["Design", "Rae Kim", ""]]) }),
    invalid: ds("Invalid Departments sheet (Checklist column missing)", { Employees: EMP, Departments: DEPTS.map(r => r.slice(0, 2)) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Onboarding pack for Ana Silva (remote, simulated Google Doc)", dataset: "sample", run: "generateOnboardingDocs", doc: ANA_DOC, expect: [{ type: "docText", doc: ANA_DOC, equals: ANA }] },
    { label: "Onboarding pack for Ben Okafor (office, no remote section)", dataset: "sample", run: "generateOnboardingDocs", doc: BEN_DOC, expect: [{ type: "docText", doc: BEN_DOC, equals: BEN }] },
    { label: "Employees after the run", dataset: "sample", run: "generateOnboardingDocs", table: STATUS, expect: [{ type: "sheetValues", sheet: "Employees", range: "H1:I6", values: STATUS }] },
    { label: "Execution log", dataset: "sample", run: "generateOnboardingDocs", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Employees (input and status)", "Departments (buddy and checklist)"],
    values: [{ key: "ONB_CONFIG.remoteSection", value: "Remote setup", note: "heading text of the optional section" }, { key: "ONB_CONFIG.shipDaysBefore", value: "7", note: "days before the start date" }, { key: "ONB_CONFIG.doneStatus", value: "Created", note: "rows with this status are skipped" }],
    scriptProperties: [{ key: "TEMPLATE_ID", value: "ID of the Onboarding Template", note: "set by setupOnboarding()" }, { key: "ONBOARDING_FOLDER_ID", value: "ID of the Onboarding Packs folder", note: "packs are created here" }],
    templateIds: [{ key: "TEMPLATE_ID", note: "Script Property" }],
    folderIds: [{ key: "ONBOARDING_FOLDER_ID", note: "Script Property" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Employees and departments", kind: "data", highlight: "h1", input: "Employees, Departments", output: "Rows and a Map of departments", methods: ["getValues()", "Map"], text: "Department details are typed once.", errors: "Missing column in Departments: Checklist" },
      { id: "fields", label: "Fields and dates", kind: "process", highlight: "h2", input: "One employee row", output: "Fields with Start Date and Ship By", methods: ["Utilities.formatDate()", "split()"], text: "Ship By is 7 days before the start.", errors: "Skipped: invalid start date" },
      { id: "copy", label: "Copy and fill", kind: "process", highlight: "h3", input: "Template, fields", output: "A filled copy in Onboarding Packs", methods: ["makeCopy()", "replaceText()"], text: "The template is never edited.", errors: "" },
      { id: "list", label: "Checklist", kind: "process", highlight: "h4", input: "Checklist items", output: "Numbered list items", methods: ["findText()", "insertListItem()", "setGlyphType()"], text: "One placeholder becomes many elements.", errors: "Items in reverse order" },
      { id: "section", label: "Optional section", kind: "output", highlight: "h5", input: "Location", output: "Remote setup kept or removed", methods: ["getChild()", "getHeading()", "removeFromParent()"], text: "Heading to next heading.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Departments as a lookup", file: "Code.gs", start: "function readDepartments(values) {", end: "  return String(text).split(",
      explain: "Each Departments row becomes a Map entry: the buddy and the checklist. checklistItems() splits the Checklist cell on semicolons or line breaks, trims each part and drops empty ones, so \"A; B;\" gives two items. The employee loop then looks the department up by name.",
      why: "A department's checklist changes in one cell and every new pack picks it up.",
      input: "[\"Sales\", \"Omar Haddad\", \"Complete CRM training; Shadow two client calls; Review the price list\"]", output: "Map { \"Sales\" → { buddy: \"Omar Haddad\", checklist: [3 items] } }",
      methods: ["String.prototype.split()", "Array.prototype.filter()", "Map.prototype.set()"], concepts: ["lookup tables", "delimited lists"],
      risks: "Commas inside one item are allowed; a checklist written with commas instead of semicolons becomes a single item (investigation 1).",
      modify: "Add a Documents column with links new starters must read." },
    { id: "h2", title: "Fields and the shipping date", file: "Code.gs", start: "    const fields = {", end: "    const remote = ",
      explain: "fields maps each placeholder name to its text. First Name is the first word of Name. Start Date is formatted with the weekday (EEEE). Ship By is calculated by addDays_(), which reads the year, month and day in the spreadsheet's time zone and builds a new date with day − 7; JavaScript rolls March 16 − 7 into the previous month correctly. remote is true only when Location, trimmed and lower-cased, is \"remote\".",
      why: "Calendar arithmetic by day number is safe across month ends and daylight-saving changes.",
      input: "Start Date Monday, March 23, 2026", output: "Ship By Monday, March 16, 2026",
      methods: ["Utilities.formatDate()", "String.prototype.toLowerCase()"], concepts: ["date arithmetic", "normalizing text"],
      risks: "start − 7 × 86400000 ms is one hour off when the clocks change, which can move the date.",
      modify: "Ship 10 business days before the start (skip weekends)." },
    { id: "h3", title: "Copy, fill, shape", file: "Code.gs", start: "function createOnboardingDoc_(template, folder, fields, checklist, remote) {", end: "  return doc;",
      explain: "The template is copied into Onboarding Packs as \"Onboarding - <Name>\" and opened. Every key of fields replaces its {{placeholder}}. Then the checklist is inserted (or a default item if the department has none) and, for office staff, the Remote setup section is removed. saveAndClose() writes the changes.",
      why: "Filling first and shaping second keeps each step simple and testable.",
      input: "Template, fields for Ben, checklist of 3, remote false", output: "Onboarding - Ben Okafor without Remote setup",
      methods: ["File.makeCopy()", "Body.replaceText()", "Document.saveAndClose()"], concepts: ["copy then fill", "conditional content"],
      risks: "Editing the template instead of the copy would break every later pack.",
      modify: "Add the employee's email to the document name." },
    { id: "h4", title: "One placeholder, many list items", file: "Code.gs", start: "function insertChecklist_(body, items) {", end: "  return items.length;",
      explain: "findText() locates {{CHECKLIST}} (the braces are escaped for the regular expression). getElement().getParent() is the paragraph holding it, and getChildIndex() is its position. Each item is inserted at index + n, so the first item takes the placeholder's place and the rest follow in order, and setGlyphType(NUMBER) numbers them. Finally the placeholder paragraph, now after the list, is removed.",
      why: "replaceText() can only replace text inside a paragraph; a list needs new elements.",
      input: "[\"Complete CRM training\", \"Shadow two client calls\", \"Review the price list\"]", output: "Three numbered list items where {{CHECKLIST}} was",
      methods: ["Body.findText()", "Body.getChildIndex()", "Body.insertListItem()", "ListItem.setGlyphType()", "Paragraph.removeFromParent()"], concepts: ["element positions", "inserting elements"],
      risks: "Inserting every item at index (not index + n) reverses the list (investigation 3).",
      modify: "Use bullets instead of numbers for the Sales department." },
    { id: "h5", title: "Remove an optional section", file: "Code.gs", start: "function removeSection_(body, title) {", end: "  return end - start;",
      explain: "The body's children are copied into an array first, so removing elements does not shift the positions being read. findIndex() finds the heading whose text is the section title. end moves forward until the next heading (any paragraph whose heading is not NORMAL). Every element from the heading up to, but not including, the next heading is removed.",
      why: "Templates can contain sections for special cases; code decides who keeps them.",
      input: "Ben's document, \"Remote setup\"", output: "3 elements removed; Questions kept",
      methods: ["Body.getNumChildren()", "Body.getChild()", "Paragraph.getHeading()", "Element.removeFromParent()"], concepts: ["document structure", "sections"],
      risks: "Forgetting the heading test in the while loop removes everything to the end of the document (investigation 2).",
      modify: "Add a \"Parking\" section kept only for Toronto Office." },
    { id: "h6", title: "Skip, then create", file: "Code.gs", start: "    const name = String(row[cols.Name]).trim();", end: "out.push([\"Skipped: \"",
      explain: "Before any file is made, the row needs a name, a known department and a real start date. The first problem found becomes the Status, such as \"Skipped: unknown department\". Rows already Created were handled just before, so reruns never duplicate packs.",
      why: "A pack with \"Invalid Date\" or a missing buddy is worse than no pack.",
      input: "Eve Martin, Finance", output: "Skipped: unknown department",
      methods: ["Map.prototype.get()", "instanceof Date"], concepts: ["validation", "status messages"],
      risks: "Checking the date after creating the copy would leave half-filled documents in Drive.",
      modify: "Skip rows whose start date is in the past." },
    { id: "h7", title: "Record status and link", file: "Code.gs", start: "  if (out.length) {", end: "  console.log(\"Created \"",
      explain: "Status and Document URL sit side by side, so one setValues() writes both for every row. Earlier packs keep their links; skipped rows get the reason and no link.",
      why: "HR can open any pack from the sheet and see at a glance who still needs one.",
      input: "out: 5 rows × 2 values", output: "Employees H2:I6 updated",
      methods: ["Range.setValues()"], concepts: ["batch writes", "idempotency"],
      risks: "Writing one cell per row inside the loop is slow with many employees.",
      modify: "Add a Created On column." },
  ],
  buildSteps: [
    { title: "Load employees and departments", action: "Open the Data tab and click Load Sample Data. Look at the Onboarding Template in the Drive and Docs tab.", control: "Load Sample Data", data: "5 employees, 2 departments, a template and an Onboarding Packs folder.", expected: "Employees and Departments sheets.", explain: "Which sections should Ben's pack have?", checkpoint: { label: "Data and template are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Employees", rows: 6 }, { type: "docText", doc: "Onboarding Template", includes: "{{CHECKLIST}}" }] } },
    { title: "Read employees and departments", action: "Read both sheets and build the departments Map. Click Check Step.", control: "Check Step", code: STAGE2, expected: "5 employees · departments: Engineering, Sales.", explain: "Departments become a lookup.", checkpoint: { label: "Sheets are read", cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "log", equals: "5 employees · departments: Engineering, Sales" }] }, { dataset: "invalid", run: "generateOnboardingDocs", expect: [{ type: "throws", message: "Missing column in Departments: Checklist" }] }] } },
    { title: "Copy and fill the template", action: "Build the fields, including Ship By, and copy the template for each employee. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Three filled packs; {{CHECKLIST}} is still there.", explain: "Fill first, shape next.", checkpoint: { label: "Packs are filled", cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "fileCount", folder: "Onboarding Packs", mime: "doc", count: 3 }, { type: "docText", doc: ANA_DOC, includes: ["Start date: Monday, March 23, 2026", "by Monday, March 16, 2026", "Buddy: Lena Fischer"] }] }] } },
    { title: "Insert the checklist and remove the remote section", action: "Write insertChecklist_() and removeSection_() and call them. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Numbered checklists; no Remote setup for Ben and Cara.", explain: "One placeholder becomes a list; one section is optional.", checkpoint: { label: "Packs are shaped", cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docText", doc: ANA_DOC, equals: ANA }, { type: "docText", doc: BEN_DOC, equals: BEN }, { type: "js", expr: listCount(BEN_DOC, 3), label: "Ben has 3 numbered items" }] }] } },
    { title: "Record status and links", action: "Write Status and Document URL. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Created rows have links; the second run creates nothing.", explain: "The sheet tracks every pack.", checkpoint: { label: "Status written and reruns are safe", cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "sheetValues", sheet: "Employees", range: "H1:I6", values: STATUS }] }, { dataset: "sample", runs: ["generateOnboardingDocs", "generateOnboardingDocs"], expect: [{ type: "fileCount", folder: "Onboarding Packs", mime: "doc", count: 3 }, { type: "log", equals: "Created 0, skipped 1, already created 4" }] }] } },
  ],
  trace: `function trace(sheets) {
  const E = sheets.Employees || [], D = sheets.Departments || [];
  const depts = {};
  D.slice(1).forEach(r => { const n = String(r[0]).trim(); if (n) depts[n] = String(r[2]).split(/[;\\n]/).map(s => s.trim()).filter(Boolean); });
  const steps = [{ label: "Departments", detail: Object.keys(depts).map(k => k + " (" + depts[k].length + " items)").join(", "), state: "" }];
  let created = 0;
  E.slice(1).forEach(r => {
    const name = String(r[0]).trim() || "(no name)";
    let detail;
    if (r.every(v => v === "")) return;
    if (r[7] === "Created") detail = "already created";
    else if (!depts[String(r[2]).trim()]) detail = "✗ unknown department " + r[2];
    else { created++; const remote = String(r[6]).trim().toLowerCase() === "remote"; detail = "✓ " + depts[String(r[2]).trim()].length + " checklist items · " + (remote ? "keeps Remote setup" : "Remote setup removed"); }
    steps.push({ label: name + " · " + r[2], detail, state: created + " created" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Ana moves to the office", start: "sample", predict: { question: "Change Ana's Location to Toronto Office. Does her pack still have Remote setup?", choices: ["Yes", "No"], answer: "No" }, change: "Set Employees!G2 to Toronto Office.", ops: [{ op: "setCell", sheet: "Employees", a1: "G2", value: "Toronto Office" }], run: "generateOnboardingDocs", expected: "Ana's pack has no Remote setup section.", expect: [{ type: "docText", doc: ANA_DOC, notIncludes: "Remote setup" }], explain: "The section depends only on Location." },
    { id: "e2", title: "Add a checklist item", start: "sample", predict: { question: "Add \"Meet the support team\" to the Sales checklist. How many numbered items does Ben's pack have?", choices: ["3", "4", "1"], answer: "4" }, change: "Append \"; Meet the support team\" to Departments!C3.", ops: [{ op: "setCell", sheet: "Departments", a1: "C3", value: SALES + "; Meet the support team" }], run: "generateOnboardingDocs", expected: "Four numbered items, the new one last.", expect: [{ type: "js", expr: listCount(BEN_DOC, 4), label: "Ben has 4 numbered items" }, { type: "docText", doc: BEN_DOC, includes: "Review the price list\nMeet the support team" }], explain: "The checklist lives in the sheet; the code inserts whatever is there." },
    { id: "e3", title: "Ship earlier", start: "sample", predict: { question: "Set shipDaysBefore to 10. Which date appears in Ana's pack?", choices: ["Friday, March 13, 2026", "Monday, March 16, 2026", "Monday, March 13, 2026"], answer: "Friday, March 13, 2026" }, change: "Set ONB_CONFIG.shipDaysBefore to 10.", patches: [{ file: "Code.gs", find: "  shipDaysBefore: 7,", replace: "  shipDaysBefore: 10," }], run: "generateOnboardingDocs", expected: "by Friday, March 13, 2026.", expect: [{ type: "docText", doc: ANA_DOC, includes: "by Friday, March 13, 2026." }], explain: "March 23 − 10 days is Friday, March 13." },
    { id: "e4", title: "Rename the section heading", start: "sample", predict: { question: "Rename the template heading to \"Working from home\" but leave ONB_CONFIG alone. What does Ben's pack contain?", choices: ["The Working from home section", "No remote section", "An error"], answer: "The Working from home section" }, change: "Change the template heading Remote setup to Working from home.", ops: [{ op: "editDoc", doc: "Onboarding Template", find: "Remote setup", replace: "Working from home" }], run: "generateOnboardingDocs", expected: "Ben's pack keeps the section, because no heading called Remote setup is found.", expect: [{ type: "docText", doc: BEN_DOC, includes: "Working from home" }], explain: "Code and template share the heading text. Change both together." },
    { id: "e5", title: "Add the Finance department", start: "sample", predict: { question: "Add Finance to Departments. What happens to Eve?", choices: ["Her pack is created", "She is still skipped", "The run stops"], answer: "Her pack is created" }, change: "Append Finance | Noor Ali | Meet the controller; Read the expense policy.", ops: [{ op: "appendRow", sheet: "Departments", row: ["Finance", "Noor Ali", "Meet the controller; Read the expense policy"] }], run: "generateOnboardingDocs", expected: "Onboarding - Eve Martin with two numbered items and Remote setup.", expect: [{ type: "docExists", doc: "Onboarding - Eve Martin", folder: "Onboarding Packs" }, { type: "js", expr: listCount("Onboarding - Eve Martin", 2), label: "Eve has 2 numbered items" }], explain: "A new department is one row of data, no code change." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the onboarding generator", objective: "Follow the generator for the sample data.", instructions: "Use the trace, the Drive tree and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the ✓ rows in the trace.", "Look at ONB_CONFIG.remoteSection.", "Which Body method adds list items?"], verify: { answers: [{ q: "How many onboarding packs does one run create with the sample data?", accept: ["3", "three"] }, { q: "Which section is removed for office staff?", accept: ["remote setup", "Remote setup", "the remote setup section"] }, { q: "Which Body method inserts the checklist items?", accept: ["insertListItem", "insertListItem()", "body.insertListItem"] }] }, solution: { text: "3; Remote setup; Body.insertListItem()." }, explanation: "The trace mirrors the department lookup and the location rule." },
    { id: "x2", kind: "modify", title: "Name packs with the department", objective: "Change the document name.", instructions: "Name each pack \"Onboarding - <Name> (<Department>)\".", starter: { dataset: "sample", code: "solution" }, expected: "Onboarding - Ben Okafor (Sales).", hints: ["The name is set in createOnboardingDoc_().", "fields.Department holds the department.", "\" (\" + fields.Department + \")\""], verify: { cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docExists", doc: "Onboarding - Ben Okafor (Sales)", folder: "Onboarding Packs" }] }] }, solution: { patches: [{ file: "Code.gs", find: "template.makeCopy(\"Onboarding - \" + fields.Name, folder)", replace: "template.makeCopy(\"Onboarding - \" + fields.Name + \" (\" + fields.Department + \")\", folder)" }] }, explanation: "Names that include the department sort and search better in Drive." },
    { id: "x3", kind: "build", title: "Add the work location", objective: "Add a field.", instructions: "Provide {{Location}} with the employee's Location. Verify adds \"Location: {{Location}}\" to the template and checks Ben's pack.", starter: { dataset: "sample", code: "solution" }, expected: "Location: Toronto Office.", hints: ["fields is built in generateOnboardingDocs().", "Add Location after Buddy.", "String(row[cols.Location]).trim()"], verify: { cases: [{ dataset: "sample", ops: [{ op: "editDoc", doc: "Onboarding Template", find: "Buddy: {{Buddy}}", replace: "Buddy: {{Buddy}}\nLocation: {{Location}}" }], run: "generateOnboardingDocs", expect: [{ type: "docText", doc: BEN_DOC, includes: "Location: Toronto Office" }, { type: "docText", doc: ANA_DOC, notIncludes: "{{" }] }] }, solution: { patches: [{ file: "Code.gs", find: "Buddy: dept.buddy,\n", replace: "Buddy: dept.buddy, Location: String(row[cols.Location]).trim(),\n" }] }, explanation: "Any column can become a field." },
    { id: "x4", kind: "test", title: "Test checklists on separate lines", objective: "Protect the line-break separator with a unit test.", instructions: "Add a test: checklistItems(\"Laptop\\nBadge; Handbook\") returns [\"Laptop\", \"Badge\", \"Handbook\"]. Verify runs your tests on the real code and on a version that only splits on semicolons.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the semicolon-only version fails.", hints: ["Copy the first test.", "Use \\n inside the string for a line break.", "Expect three items."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "split(/[;\\n]/)", replace: "split(\";\")" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing line-break separator" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an empty checklist gives no items\"", replace: "    test_(\"checklist items can be on separate lines\", () => {\n      assertEqual_(checklistItems(\"Laptop\\nBadge; Handbook\"), [\"Laptop\", \"Badge\", \"Handbook\"]);\n    }),\n    test_(\"an empty checklist gives no items\"" }] }, explanation: "People press Enter inside a cell as often as they type semicolons." },
    { id: "x5", kind: "extend", title: "Start schedule", objective: "Summarize who starts when.", instructions: "Add writeStartSchedule(): a Start Schedule sheet with Start Date, Name, Department, Buddy and Location for every Created row, sorted by start date then name.", starter: { dataset: "sample", code: "solution" }, expected: "After generateOnboardingDocs: Dev (Mar 16), Ana and Ben (Mar 23), Cara (Mar 30).", hints: ["Filter rows whose Status is Created.", "Look up the buddy in readDepartments().", "Sort by a[0] - b[0], then by name."], verify: { cases: [{ dataset: "sample", runs: ["generateOnboardingDocs", "writeStartSchedule"], expect: [{ type: "sheetValues", sheet: "Start Schedule", values: [["Start Date", "Name", "Department", "Buddy", "Location"], ["2026-03-16", "Dev Patel", "Sales", "Omar Haddad", "Remote"], ["2026-03-23", "Ana Silva", "Engineering", "Lena Fischer", "Remote"], ["2026-03-23", "Ben Okafor", "Sales", "Omar Haddad", "Toronto Office"], ["2026-03-30", "Cara Nguyen", "Engineering", "Lena Fischer", "Toronto Office"]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SCHEDULE_FN }] }, explanation: "Dates subtract as numbers, so a[0] - b[0] sorts them; || breaks ties by name." },
  ],
  investigations: [
    { id: "d1", title: "Ben's checklist is one long line", scenario: "Sales updated their checklist. Ben's new pack shows a single numbered item containing all three tasks.", start: "sample", ops: [{ op: "setCell", sheet: "Departments", a1: "C3", value: "Complete CRM training, Shadow two client calls, Review the price list" }], expected: "Three numbered items.", actual: "Ran without an error, but Ben's checklist has one item: \"Complete CRM training, Shadow two client calls, Review the price list\".", symptoms: ["Only Sales packs are affected", "Engineering packs look right", "The text is all there, in one item"], objective: "Find why the checklist is written as one paragraph instead of separate list items.", hints: ["Compare Departments!C2 and C3.", "What does checklistItems() split on?", "Use semicolons."], cause: { question: "What is the cause?", options: ["The Sales checklist uses commas, but items must be separated by semicolons or line breaks", "insertListItem() joins items", "The template has the wrong placeholder", "Ben's department is unknown"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Departments", a1: "C3", value: SALES }, { op: "setCell", sheet: "Employees", a1: "H3", value: "" }] }, verify: { cases: [{ useCurrentState: true, run: "generateOnboardingDocs", expect: [{ type: "js", expr: listCount(BEN_DOC, 3), label: "Ben's newest pack has 3 numbered items" }] }] }, explanation: "Commas are allowed inside an item, so they cannot also separate items. Clearing Status lets the pack be created again.", prevention: "Add a note on the Checklist header, or a data validation that warns when a checklist has commas but no semicolons." },
    { id: "d2", title: "Office packs end early", scenario: "Office staff say their pack stops after the checklist: there is no Questions section with their manager's name.", start: "sample", patches: [{ file: "Code.gs", find: "  while (end < children.length && !isHeading_(children[end])) {", replace: "  while (end < children.length) {" }], expected: "Only Remote setup is removed.", actual: "Ran without an error, but Ben's and Cara's packs end after the checklist.", symptoms: ["Remote packs are complete", "Office packs lose Remote setup and Questions", "The template is fine"], objective: "Find why removing the Remote setup section also removes everything after the checklist.", hints: ["Open Ben's pack in the Drive and Docs tab.", "Read the while loop in removeSection_().", "Where should removal stop?"], cause: { question: "What is the cause?", options: ["The loop does not stop at the next heading, so it removes everything to the end", "replaceText() deletes the Questions heading", "Ben's manager is missing", "The checklist is too long"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docText", doc: BEN_DOC, includes: "Questions\nContact Tom Reyes" }] }] }, explanation: "A section ends where the next heading starts. The loop must test for it.", prevention: "Compare the whole document text in a test (t2), not just one line." },
    { id: "d3", title: "The checklist is upside down", scenario: "Engineers complain that their first task is \"Pair with your buddy\" and the last one is \"Set up your laptop\".", start: "sample", patches: [{ file: "Code.gs", find: "    body.insertListItem(index + n, item)", replace: "    body.insertListItem(index, item)" }], expected: "Items in the order of the sheet.", actual: "Ran without an error, but every checklist is in reverse order.", symptoms: ["All departments are affected", "Every item is there", "Numbering starts at the last item"], objective: "Find why the checklist items are inserted in reverse order.", hints: ["Compare the pack with Departments!C2.", "Where is each item inserted?", "Each new item should go after the previous one."], cause: { question: "What is the cause?", options: ["Every item is inserted at the same index, so each pushes the previous ones down", "split() reverses the text", "The glyph type is wrong", "The sheet is sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docText", doc: ANA_DOC, includes: "Your first-week checklist\nSet up your laptop\nRequest code repository access" }] }] }, explanation: "Inserting at a fixed index places each new element before the earlier ones. index + n keeps the order.", prevention: "Test the order of the list, not just its length (test t3)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the checklist kept in the Departments sheet instead of the template?", options: ["Each department has its own list, and HR can change it without touching the template", "Templates cannot contain lists", "Docs cannot read sheets", "It is faster to run"], answer: 0, explain: "One template, many department checklists.", misconception: "A template per department would multiply the files to maintain.", codeRef: "h1", concept: "Data versus template" },
    { id: "q2", category: "concept", type: "mc", q: "Why does removeSection_() copy the children into an array before removing any?", options: ["Removing elements shifts the positions of the ones after them", "Arrays are faster than the body", "getChild() can only be called once", "To keep a backup of the document"], answer: 0, explain: "A fixed list of element references avoids index shifts.", misconception: "Live indexes change while you remove.", codeRef: "h5", concept: "Mutating while iterating" },
    { id: "q3", category: "method", type: "mc", q: "What does body.insertListItem(5, \"Read the handbook\") do?", options: ["Inserts a list item as the body's child at position 5", "Appends a list item at the end", "Replaces the fifth list item", "Adds text to the fifth paragraph"], answer: 0, explain: "The index is a child position in the body.", misconception: "Positions count all elements, not only list items.", codeRef: "h4", concept: "Element positions" },
    { id: "q4", category: "method", type: "mc", q: "Which call makes list items numbered?", options: ["item.setGlyphType(DocumentApp.GlyphType.NUMBER)", "item.setHeading(NUMBER)", "body.setNumbered(true)", "item.setNestingLevel(1)"], answer: 0, explain: "Glyph type decides the marker.", misconception: "Nesting level changes indentation, not the marker.", codeRef: "h4", concept: "List formatting" },
    { id: "q5", category: "prediction", type: "predict", q: "Gus's Location is \" remote \" (spaces, lower case). Does his pack keep Remote setup?", answer: "Yes", accept: ["yes", "it keeps it", "kept"], explain: "trim().toLowerCase() turns it into \"remote\".", misconception: "Normalizing text first prevents surprises.", codeRef: "h2", concept: "Normalizing text" },
    { id: "q6", category: "prediction", type: "predict", q: "The Design department's Checklist is empty. How many numbered items does Jo's pack have?", answer: "1", accept: ["1", "one"], explain: "The default item is inserted.", misconception: "An empty list would leave an empty section.", codeRef: "h3", concept: "Defaults" },
    { id: "q7", category: "debugging", type: "error", q: "Every pack still shows Remote setup, even for office staff, after someone edited the template. What do you check first?", options: ["That the template heading text still matches ONB_CONFIG.remoteSection", "The Location column", "The folder ID", "The glyph type"], answer: 0, explain: "removeSection_() finds the section by its heading text (experiment 4).", misconception: "Code and template are coupled through that text.", codeRef: "h5", concept: "Coupling" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the pack created by copying the template rather than by building every paragraph in code?", options: ["HR can change wording and layout in Docs without editing code", "Code cannot create headings", "Copies are smaller", "Copying is required by Drive"], answer: 0, explain: "Code adds data and structure; the template owns wording.", misconception: "Building documents fully in code makes every wording change a code change.", codeRef: "h3", concept: "Separation of concerns" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that finds the section heading's level: el.asParagraph().____()", answer: "getHeading", accept: ["getheading", "getHeading"], explain: "Paragraph.getHeading() returns NORMAL or a heading level.", misconception: "getType() says PARAGRAPH for headings too.", codeRef: "h5", concept: "Headings" },
    { id: "q10", category: "transfer", type: "short", q: "Which other document has sections that apply only to some people?", answer: "Contracts with optional clauses, event packs with travel sections, school letters with transport information, policies by country.", rubric: ["Names a document", "Names the optional section", "Names the column that decides it"], explain: "Optional sections driven by data are a common pattern.", misconception: "A separate template per case is harder to keep consistent.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Onboarding pack generator", focus: "how the checklist is inserted and how the remote section is removed",
    planVars: { DOCUMENT: "onboarding packs for new employees" },
    planTask: "I want a Google Apps Script that creates {{DOCUMENT}} from a template, with a department checklist as a numbered list and a section that is only kept for remote workers.",
    modifyVars: { FEATURES: "A Parking section only for Toronto Office; business-day shipping dates; a Created On column" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More onboarding rules", modifyWhen: "When packs need more conditional sections or dates.",
    symptom: "Office employees' packs are missing the Questions section at the end",
    constraints: "Never change the template; keep checklist order; never share or email documents",
  }),
  tests: [
    { id: "t1", name: "Ana's remote pack has the exact expected text", kind: "local", dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docText", doc: ANA_DOC, equals: ANA }], explain: "Fields, dates, checklist and remote section." },
    { id: "t2", name: "Ben's office pack has no Remote setup but keeps Questions", kind: "local", dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docText", doc: BEN_DOC, equals: BEN }], explain: "Section removal stops at the next heading." },
    { id: "t3", name: "Checklist items are numbered and in order", kind: "local", dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "js", expr: listCount(ANA_DOC, 4), label: "Ana has 4 numbered items" }, { type: "docText", doc: ANA_DOC, includes: "Set up your laptop\nRequest code repository access\nRead the engineering handbook\nPair with your buddy on a small fix" }], explain: "insertListItem at index + n." },
    { id: "t4", name: "Status and links are recorded", kind: "local", dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "sheetValues", sheet: "Employees", range: "H1:I6", values: STATUS }, { type: "log", equals: LOG }], explain: "Created, skipped and already created." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "generateOnboardingDocs", expect: [{ type: "throws", message: "Missing column in Departments: Checklist" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice creates nothing new", kind: "local", dataset: "sample", runs: ["generateOnboardingDocs", "generateOnboardingDocs"], expect: [{ type: "fileCount", folder: "Onboarding Packs", mime: "doc", count: 3 }, { type: "log", equals: "Created 0, skipped 1, already created 4" }], explain: "Idempotency." },
    { id: "t7", name: "The template is never modified", kind: "local", dataset: "sample", run: "generateOnboardingDocs", expect: [{ type: "docUnchanged", doc: "Onboarding Template" }], explain: "Copy then fill." },
    { id: "t8", name: "Larger data: \" remote \", missing name, TBD date and empty checklist", kind: "local", dataset: "larger", run: "generateOnboardingDocs", expect: [{ type: "log", equals: "Created 5, skipped 3, already created 1" }, { type: "docText", doc: "Onboarding - Gus Lee", includes: "Remote setup" }, { type: "cell", sheet: "Employees", a1: "H10", value: "Skipped: invalid start date" }, { type: "docText", doc: "Onboarding - Jo Park", includes: "Your first-week checklist\nYour manager will share your checklist on your first day." }], explain: "Normalized location, validation order and the default checklist." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupOnboarding", "setupOnboarding"], expect: [{ type: "return", value: "skipped" }, { type: "docText", doc: "Onboarding Template", includes: ["{{CHECKLIST}}", "Remote setup", "{{Ship By}}"] }, { type: "rowCount", sheet: "Employees", rows: 4 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Docs: numbered list and headings", kind: "manual", manual: "Install the script, run setupOnboarding and generateOnboardingDocs, then open Onboarding Packs in Drive. Confirm Ana's pack has a numbered checklist and Remote setup, and Ben's pack has no Remote setup but ends with Questions.", explain: "List numbering and heading styles can only be checked in real Google Docs." },
  ],
  extension: {
    title: "Manager briefing",
    brief: "Create one \"Manager briefing - <Manager>\" document per manager listing their new starters with start date, role, buddy and location, as a table.",
    requirements: ["One document per manager with at least one Created employee.", "A table with Name, Role, Start Date, Buddy and Location.", "Rows sorted by start date.", "Running twice does not create duplicate briefings."],
    acceptance: ["The sample data gives two briefings: Priya Shah (Ana, Cara) and Tom Reyes (Dev, Ben).", "Tables use the same date format as the packs.", "All existing tests still pass."],
    hints: ["Group rows in a Map by manager.", "body.appendTable(rows) builds the table.", "Look for an existing briefing with getFilesByName() first."],
  },
  reflection: ["Which parts of your own onboarding differ by department or location?", "Who should own the checklist text?", "What information should a new starter receive before day one?", "What personal data should not appear in a welcome pack?", "How would you handle a start date that changes after the pack was created?"],
  reliability: {
    runTwice: "Created rows are skipped (test t6).",
    missingData: "Missing sheets, columns or Script Properties stop the run. Rows with no name, an unknown department or an invalid start date are skipped with the reason in Status. An empty checklist uses a default item.",
    serviceFails: "If a run stops part-way, packs already created exist in Drive but Status is not written yet; the next run would create them again. Check Onboarding Packs before rerunning.",
    permissions: "Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.",
    resources: "Creates one Google Doc per new employee in Onboarding Packs and writes Status and Document URL.",
    recovery: "Fix the data named in Status and run again. To recreate a pack, clear its Status; the old document stays in Drive until you remove it yourself.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupOnboarding() once: it creates the Employees and Departments sheets with sample data, an Onboarding Template document and an Onboarding Packs folder, and saves their IDs in Script Properties.",
    run: "generateOnboardingDocs",
    verify: "Onboarding Packs holds three packs; Ana's has Remote setup, Ben's and Cara's do not; Employees shows Created and links.",
    troubleshoot: [
      { problem: "The checklist is a single item", fix: "Separate checklist items with semicolons or line breaks, not commas." },
      { problem: "Office packs still contain Remote setup", fix: "The heading text in the template must match ONB_CONFIG.remoteSection exactly." },
      { problem: "Status says Skipped: unknown department", fix: "The Department must match a row in Departments (spaces at the ends are ignored)." },
    ],
    reset: "Clear Status and Document URL to recreate packs. The script never deletes documents; remove old ones in Drive yourself if needed.",
  }),
  recording: {
    hook: "In this lesson we'll build an onboarding pack generator in Google Apps Script that inserts each department's checklist and removes sections that don't apply.",
    objectives: ["Join employee and department data", "Insert a numbered list at a placeholder", "Remove an optional section", "Calculate a date before the start date"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copy-paste welcome documents.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the data", show: "Employees and Departments.", click: "Data tab → Departments", type: "", highlight: "", explain: "Checklists separated by semicolons.", expected: "Two departments.", action: { tab: "data", sheet: "Departments" } },
      { title: "The template", show: "Drive and Docs tab.", click: "Onboarding Template", type: "", highlight: "", explain: "{{CHECKLIST}} and the Remote setup heading.", expected: "Template preview.", action: { tab: "run", sheet: "@drive" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h1", explain: "Ask: who keeps Remote setup? (Ana)", expected: "✓ rows with section notes.", action: { tab: "code", highlight: "h1", trace: true } },
      { title: "The checklist", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "One placeholder becomes many list items.", expected: "insertChecklist_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "The optional section", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "Heading to next heading.", expected: "removeSection_ highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open Ana's and Ben's packs.", expected: "Three packs in Onboarding Packs.", action: { tab: "run", run: "generateOnboardingDocs", sheet: "@drive" } },
      { title: "The status", show: "Employees.", click: "Employees tab", type: "", highlight: "h7", explain: "Created, skipped and links.", expected: "Eve skipped.", action: { tab: "run", sheet: "Employees" } },
      { title: "Change the data", show: "Experiment 5.", click: "Experiments → Add the Finance department", type: "", highlight: "", explain: "No code change needed.", expected: "Eve's pack appears.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More onboarding rules", type: "", highlight: "", explain: "Add sections, verified by tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an onboarding generator that adapts each pack to the person's department and location while keeping one template. Adapt the sections and checklists to your own organization.",
    optional: "Show investigation 3: why inserting list items at a fixed index reverses them.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupOnboarding and complete the authorization (Sheets, Docs and Drive).", "Show the Onboarding Template.", "Run generateOnboardingDocs.", "Open Onboarding Packs in Drive.", "Compare Ana's and Ben's packs.", "Return to Employees and show the links."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build Onboarding Documents with Checklists and Optional Sections",
    alt: "Automated Employee Onboarding Packs from Google Sheets with Apps Script",
    thumbnail: "Two onboarding documents side by side, one with a Remote setup section, text \"One template, every new hire\".",
    chapters: ["Welcome packs by hand", "Employees and departments", "The template", "Fields and dates", "Inserting a checklist", "Removing a section", "Run and review", "Status and reruns", "Debug a reversed list", "Extend with AI"],
  },
  officialReferences: [
    { label: "Body.insertListItem()", url: "https://developers.google.com/apps-script/reference/document/body#insertListItem(Integer,String)" },
    { label: "ListItem class", url: "https://developers.google.com/apps-script/reference/document/list-item" },
    { label: "Body.getChild()", url: "https://developers.google.com/apps-script/reference/document/body#getChild(Integer)" },
    { label: "Paragraph.getHeading()", url: "https://developers.google.com/apps-script/reference/document/paragraph#getHeading()" },
  ],
  glossary: [
    ["Onboarding pack", "The document a new employee receives before their first day."],
    ["Lookup", "Finding related data, such as a department's buddy, by a key."],
    ["List item", "A paragraph that belongs to a bulleted or numbered list."],
    ["Glyph", "The marker in front of a list item: a bullet or a number."],
    ["Child index", "The position of an element inside its parent, counted from 0."],
    ["Section", "A heading and everything after it up to the next heading."],
    ["Delimiter", "A character that separates items in text, such as a semicolon."],
    ["Normalize", "Convert values to one form before comparing them, such as trimming and lower-casing."],
  ],
};
