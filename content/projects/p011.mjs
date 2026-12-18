// Project 11 — Personalized Document Generator. Authored lesson content.
// Source code lives in collections/02-document-automation/project-011-personalized-document-generator/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-011-personalized-document-generator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p011 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (results.length) {\n", "  }\n");
const CREATE = "    const doc = createDocument_(template, folder, fields);\n    counts.created++;\n    results.push([doc.status, doc.url]);\n";
// Step 4: create the documents, but do not write Status and Document URL yet
const STAGE4 = swap(SRC, WRITE_BACK, "");
// Step 3: decide which rows are ready, without creating anything
const STAGE3 = swap(swap(STAGE4, CREATE, "    counts.created++;\n    console.log(\"Ready: \" + fillText(DOC_CONFIG.namePattern, fields));\n"), "console.log(\"Created \" + counts.created", "console.log(\"Ready \" + counts.created");
// Step 2: read the sheet, the template and the folder
const MAIN = between(SRC, "function generateDocuments() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function generateDocuments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(DOC_CONFIG.sheet);
  if (!sheet) {
    throw new Error(DOC_CONFIG.sheet + " sheet not found.");
  }
  const values = sheet.getDataRange().getValues();
  findColumns(values[0], DOC_CONFIG.required);
  const template = getTemplate_();
  const folder = getFolder_();
  console.log((values.length - 1) + " rows · template " + template.getName() + " · folder " + folder.getName());
}
`);

const TEMPLATE = "! Welcome to Northwind Learning\nDate: {{Today}}\nDear {{Name}},\nThank you for choosing the {{Plan}} plan for {{Company}}. Your access starts on {{Start Date}}.\n## Your next steps\n- Sign in with {{Email}}\n- Book your onboarding call\nKind regards,\nThe Northwind team";
const HEAD = ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"];
const RECIPIENTS = [HEAD,
  ["Ana Silva", "ana@example.com", "Silva Design", "Team", "2026-03-23", "", ""],
  ["Ben Okafor", "ben@example.com", "Okafor Logistics", "Starter", "2026-04-01", "", ""],
  ["Cara Nguyen", "cara@example", "Nguyen Bakery", "Pro", "2026-03-30", "", ""],
  ["Dev Patel", "dev@example.com", "Patel Clinic", "Pro", "2026-03-18", "Created", "virtual://docs/earlier-dev-patel"],
  ["Eve Martin", "eve@example.com", "Martin & Co", "Team", "2026-04-06", "", ""]];
const LARGER = RECIPIENTS.concat([
  ["", "", "", "", "", "", ""],
  [" Fay Ortiz ", " fay@example.com ", "Ortiz Studio", "Starter", "2026-04-13", "", ""],
  ["", "gus@example.com", "Gus Garage", "Team", "2026-04-02", "", ""],
  ["Hana Kim", "hana@example.com", "Kim Tutoring", "Pro", "2026-04-20", "", ""]]);
const PROPS = { TEMPLATE_ID: "virtual-template-welcome", OUTPUT_FOLDER_ID: "virtual-folder-letters" };
const DRIVE = { folders: [{ id: "virtual-folder-letters", name: "Generated Letters" }], files: [{ id: "virtual-template-welcome", name: "Welcome Letter Template", doc: TEMPLATE }] };
const ds = (label, sheets, extra = {}) => Object.assign({ label, sheets, props: PROPS, drive: DRIVE }, extra);
const ANA = "Welcome to Northwind Learning\nDate: March 16, 2026\nDear Ana Silva,\nThank you for choosing the Team plan for Silva Design. Your access starts on March 23, 2026.\nYour next steps\nSign in with ana@example.com\nBook your onboarding call\nKind regards,\nThe Northwind team";
const STATUS = [["Status", "Document URL"], ["Created", "virtual://docs/virtual-doc-0001"], ["Created", "virtual://docs/virtual-doc-0002"], ["Skipped: invalid email", ""], ["Created", "virtual://docs/earlier-dev-patel"], ["Created", "virtual://docs/virtual-doc-0003"]];
const LOG = "Created 3, skipped 1, already created 1";
const FOLDER = "Generated Letters";
const LIST_FIELDS_FN = `/** Lists the template's placeholders and whether Recipients has a matching column. */
function listTemplateFields() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const headers = ss.getSheetByName(DOC_CONFIG.sheet).getDataRange().getValues()[0].map(h => String(h).trim());
  const text = DocumentApp.openById(getTemplate_().getId()).getBody().getText();
  const rows = findPlaceholders(text).map(p => {
    const key = p.slice(2, -2);
    return [p, key === "Today" ? "built-in" : headers.includes(key) ? "column" : "missing"];
  });
  let sheet = ss.getSheetByName("Template Fields");
  if (!sheet) sheet = ss.insertSheet("Template Fields");
  sheet.clearContents();
  const out = [["Placeholder", "Status"]].concat(rows);
  sheet.getRange(1, 1, out.length, 2).setValues(out);
}`;
const EMAIL_LINE = String.raw`  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.Email)) return "invalid email";`;

export default {
  number: 11,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Copy a Google Docs template once per spreadsheet row, replace {{placeholders}} such as {{Name}} and {{Start Date}} with that row's values, save each letter in an output folder and record the status and document link back in the sheet, so a second run never creates duplicates.",
  problem: "Welcome letters, confirmations and personalized notes are written by copying a document and retyping names, dates and plans. It is slow, mistakes slip in (the wrong name, an old date), and nobody can tell which people already received their letter.",
  audience: "Office administrators, trainers, HR and customer success staff who send the same document to many people with small personal changes.",
  value: "One click produces a correct, consistently formatted document for every new row. Invalid rows are skipped with a reason, finished rows are never repeated, and the template stays untouched for next time.",
  preview: "With the sample data, three letters appear in the Generated Letters folder (Ana Silva, Ben Okafor, Eve Martin). Cara Nguyen is skipped because her email is invalid, Dev Patel was already created, and the Status and Document URL columns show what happened to every row.",
  prerequisites: ["Collection 1, especially Projects 04 (validation) and 09 (settings and header lookup).", "No Google Docs experience is needed."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Copy a template file into a folder with File.makeCopy(name, folder).",
    "Open the copy with DocumentApp.openById() and fill {{placeholders}} with Body.replaceText().",
    "Build a field object from any header row, formatting dates for people to read.",
    "Validate rows and skip the ones that cannot produce a correct document.",
    "Record status and links in the sheet so reruns are safe (idempotency).",
    "Keep resource IDs in Script Properties instead of the code.",
  ],
  concepts: {
    js: [
      { name: "Object as a lookup", text: "fields[\"Start Date\"] holds the text that replaces {{Start Date}}; Object.keys(fields) drives the replacements." },
      { name: "Regular expressions", text: "/\\{\\{[^}]+\\}\\}/g finds every placeholder; escapeRegex_() makes a header safe to use inside a pattern." },
      { name: "continue", text: "Skips the rest of the loop for a blank, finished or invalid row." },
      { name: "Array.every()", text: "row.every(v => v === \"\") recognizes a completely blank row." },
      { name: "Set", text: "new Set(found) removes repeated placeholder names." },
      { name: "try…catch", text: "Turns Drive's long \"No item with the given ID\" error into a message that names the Script Property to fix." },
    ],
    services: [
      { name: "DriveApp", text: "getFileById() opens the template file, getFolderById() the output folder; makeCopy() creates each letter." },
      { name: "DocumentApp", text: "openById() opens the copy; getBody().replaceText() fills it; saveAndClose() saves it." },
      { name: "PropertiesService", text: "Script Properties TEMPLATE_ID and OUTPUT_FOLDER_ID tell the code which files to use." },
      { name: "Utilities", text: "formatDate() writes dates as March 23, 2026 in the spreadsheet's time zone." },
    ],
    classes: [
      { name: "File", text: "A Drive file; makeCopy(name, folder) returns the new File." },
      { name: "Body", text: "The main section of a document: paragraphs, lists and tables." },
    ],
    methods: [
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "Copies the template into the output folder with a new name.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "DocumentApp.openById(id)", returns: "Document", params: "String", text: "Opens the copy so its contents can be changed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document-app#openById(String)" },
      { name: "Body.replaceText(searchPattern, replacement)", returns: "Element", params: "regular expression String, String", text: "Replaces every match of the pattern in the body. The pattern is a regular expression, so { and } are escaped.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
      { name: "Document.saveAndClose()", returns: "void", params: "none", text: "Saves the changes; the document cannot be edited through this object afterwards.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document#saveAndClose()" },
      { name: "DriveApp.getFolderById(id)", returns: "Folder", params: "String", text: "Opens the output folder from its ID.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFolderById(String)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Formats Start Date and today's date for the letter.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Opening and filling the template itself instead of the copy: the template is ruined after the first row.",
      "Calling makeCopy(name) without a folder: every letter lands in the root of My Drive.",
      "Spelling a placeholder differently in the template ({{Start date}}) than in the header (Start Date).",
      "Not recording which rows are done, so every run creates another copy for everyone.",
      "Pasting template and folder IDs into the code, so the script breaks when it is copied to another account.",
    ],
    limitations: [
      "replaceText() keeps the formatting of the placeholder but cannot add new paragraphs or tables; Project 12 builds tables.",
      "Placeholders must be typed in one go in the template. If the editor splits a placeholder across differently formatted text, retype it.",
      "In the simulator documents are previews in a virtual Drive; real files appear only when you install the script in Google Workspace.",
      "Real Apps Script limits how many documents one run can create in six minutes; very long lists need batches (see the extension).",
    ],
  },
  requirements: [
    "Read Recipients (Name, Email, Company, Plan, Start Date, Status, Document URL); any extra column becomes a placeholder automatically.",
    "Template and output folder IDs come from Script Properties TEMPLATE_ID and OUTPUT_FOLDER_ID, with clear messages when missing or wrong.",
    "Skip blank rows; skip rows with Status Created; skip rows with no name or an invalid email and write the reason in Status.",
    "For every other row, copy the template into the folder as \"Welcome Letter - {{Name}}\", replace every {{Header}} and {{Today}}, and save it.",
    "If a placeholder is left unfilled, set Status to \"Review: {{…}} not filled\" instead of Created.",
    "Write Status and Document URL back with one setValues() each, log the counts, and never change the template.",
  ],
  entry: "generateDocuments",
  functions: [
    { name: "generateDocuments", label: "Create a letter for every new row", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupDocumentGenerator", label: "Create the template, folder and sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Reads Recipients, copies and fills the template, records status" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for fields, validation and placeholders" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the template document, output folder, sheet and Script Properties" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Recipients",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (5 recipients, template and folder)", { Recipients: RECIPIENTS }),
    larger: ds("Larger list (9 rows, blanks and extra spaces)", { Recipients: LARGER }),
    invalid: ds("Invalid sheet (Email column missing)", { Recipients: RECIPIENTS.map(r => r.filter((v, i) => i !== 1)) }),
    noTemplate: ds("Template ID points to a missing file", { Recipients: RECIPIENTS }, { hidden: true, props: { TEMPLATE_ID: "virtual-template-deleted", OUTPUT_FOLDER_ID: "virtual-folder-letters" } }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Letter for Ana Silva", dataset: "sample", run: "generateDocuments", doc: "Welcome Letter - Ana Silva", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", equals: ANA }] },
    { label: "Recipients after the run", dataset: "sample", run: "generateDocuments", table: STATUS, expect: [{ type: "sheetValues", sheet: "Recipients", range: "F1:G6", values: STATUS }] },
    { label: "Execution log", dataset: "sample", run: "generateDocuments", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Recipients (input and status)"],
    values: [{ key: "DOC_CONFIG.namePattern", value: "Welcome Letter - {{Name}}", note: "name of each new document" }, { key: "DOC_CONFIG.dateFormat", value: "MMMM d, yyyy", note: "how dates appear in letters" }, { key: "DOC_CONFIG.doneStatus", value: "Created", note: "rows with this status are skipped" }],
    scriptProperties: [{ key: "TEMPLATE_ID", value: "ID of the template document", note: "set by setupDocumentGenerator()" }, { key: "OUTPUT_FOLDER_ID", value: "ID of the Generated Letters folder", note: "set by setupDocumentGenerator()" }],
    templateIds: [{ key: "TEMPLATE_ID", note: "Script Property; the template's URL contains it between /d/ and /edit" }],
    folderIds: [{ key: "OUTPUT_FOLDER_ID", note: "Script Property; the folder's URL ends with it" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read rows and IDs", kind: "data", highlight: "h1", input: "Recipients sheet, Script Properties", output: "Column map, template File, output Folder", methods: ["getValues()", "getProperty()", "DriveApp.getFileById()"], text: "Find the columns by name and open the template and folder from their saved IDs.", errors: "Missing column in Recipients: Email · Template not found" },
      { id: "fields", label: "Row to fields", kind: "process", highlight: "h2", input: "Header row + one data row", output: "{ Name, Email, Start Date, Today, … }", methods: ["forEach()", "Utilities.formatDate()"], text: "Every header becomes a placeholder; dates are formatted for people.", errors: "Dates shown in the wrong time zone" },
      { id: "validate", label: "Skip or continue", kind: "validate", highlight: "h3", input: "Fields and Status", output: "Ready, skipped or already created", methods: ["every()", "RegExp.test()"], text: "Blank, finished and invalid rows never produce a document.", errors: "Duplicates when Status is not checked" },
      { id: "create", label: "Copy and fill", kind: "process", highlight: "h4", input: "Template, folder, fields", output: "A filled document", methods: ["makeCopy()", "openById()", "replaceText()"], text: "Copy first, then fill the copy, never the template.", errors: "Template overwritten; unfilled placeholders" },
      { id: "record", label: "Record results", kind: "output", highlight: "h5", input: "Status and URL per row", output: "Updated Status and Document URL columns", methods: ["setValues()", "console.log()"], text: "The sheet shows what happened to each row.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Find columns by name", file: "Code.gs", start: "function findColumns(headers, names) {", end: "  return cols;",
      explain: "The header row is trimmed and searched for each required name, so the columns can be in any order. The result is a map such as { Name: 0, Email: 1, …, \"Document URL\": 6 }. If a column is missing, the run stops before any document is created, with a message that names the sheet and the column.",
      why: "People rearrange and rename columns. Looking them up by name keeps the script working, and stopping early avoids half-finished runs.",
      input: "[\"Name\", \"Email\", \"Company\", \"Plan\", \"Start Date\", \"Status\", \"Document URL\"]", output: "{ Name: 0, Email: 1, Company: 2, Plan: 3, \"Start Date\": 4, Status: 5, \"Document URL\": 6 }",
      methods: ["Array.prototype.indexOf()", "String.prototype.trim()"], concepts: ["header lookup", "fail fast"],
      risks: "A header typed as \"E-mail\" is not found; the message tells the user exactly which name is expected.",
      modify: "Accept alternative names by mapping \"E-mail\" to Email before the lookup." },
    { id: "h2", title: "One row becomes the fields", file: "Code.gs", start: "function buildFields(headers, row, tz, today) {", end: "  return fields;",
      explain: "fields starts with Today. Then every non-empty header becomes a key, and the row's value becomes text: dates through Utilities.formatDate() in the spreadsheet's time zone (\"March 23, 2026\"), everything else through String(value).trim(). Because the keys come from the headers, adding a Department column makes {{Department}} work without changing code.",
      why: "The template and the sheet meet in this object. Keeping it generic means the code does not need to know which letter it is producing.",
      input: "[\"Ana Silva\", \"ana@example.com\", \"Silva Design\", \"Team\", 2026-03-23, \"\", \"\"]", output: "{ Today: \"March 16, 2026\", Name: \"Ana Silva\", …, \"Start Date\": \"March 23, 2026\" }",
      methods: ["Array.prototype.forEach()", "Utilities.formatDate()", "instanceof Date"], concepts: ["dynamic keys", "formatting for people"],
      risks: "Writing String(date) gives \"Mon Mar 23 2026 00:00:00 GMT-0400\" in the letter. Format dates on purpose.",
      modify: "Add a computed field such as First Name (exercise 3)." },
    { id: "h3", title: "Skip finished and invalid rows", file: "Code.gs", start: "    if (row[cols.Status] === DOC_CONFIG.doneStatus) {", end: "      results.push([\"Skipped: \" + problem, \"\"]);",
      explain: "A row whose Status is already Created is counted and left alone; its existing Status and URL are kept. Otherwise the row is turned into fields and validateFields() returns a reason (\"missing name\", \"invalid email\") or an empty string. A reason means the row is skipped and the reason is written to Status, so the person who owns the sheet can fix it and run again.",
      why: "This is what makes the generator safe to run again and again: it only ever works on new, valid rows.",
      input: "Dev Patel row with Status \"Created\"; Cara Nguyen with email cara@example", output: "Dev: already created · Cara: \"Skipped: invalid email\"",
      methods: ["RegExp.prototype.test()", "continue"], concepts: ["idempotency", "validation", "status columns"],
      risks: "Removing the Status check creates a second letter for everyone on every run.",
      modify: "Also skip rows whose Plan is not Starter, Team or Pro." },
    { id: "h4", title: "Copy the template, then fill the copy", file: "Code.gs", start: "function createDocument_(template, folder, fields) {", end: "  return { url: doc.getUrl()",
      explain: "makeCopy(name, folder) creates a new Google Doc in the output folder and returns it as a File. DocumentApp.openById(copy.getId()) opens that copy, never the template. For every field, replaceText() replaces {{Key}}; the key is escaped because replaceText() takes a regular expression and { } have special meaning. Afterwards findPlaceholders() looks for anything still in braces, and saveAndClose() saves the document.",
      why: "The copy-then-fill pattern keeps the template reusable, and the leftover check catches typos in the template before the letter is sent.",
      input: "Template \"Welcome Letter Template\", fields for Ana Silva", output: "Document \"Welcome Letter - Ana Silva\" in Generated Letters, status Created",
      methods: ["File.makeCopy()", "DocumentApp.openById()", "Body.replaceText()", "Document.saveAndClose()"], concepts: ["templates", "regular expressions", "copy then modify"],
      risks: "Opening template.getId() instead of copy.getId() fills the template itself (investigation 3).",
      modify: "Change the document name pattern (exercise 2)." },
    { id: "h5", title: "Write status and links back", file: "Code.gs", start: "  if (results.length) {", end: "  console.log(\"Created \" + counts.created",
      explain: "results holds one [Status, URL] pair per data row, in row order, including rows that were skipped or already done. Two setValues() calls write the Status and Document URL columns in one go each, using the column positions found earlier. The log line summarizes the run.",
      why: "The sheet becomes the record of what was produced. Writing whole columns at once is much faster than one cell at a time.",
      input: "[[\"Created\", \"virtual://docs/…0001\"], …, [\"Skipped: invalid email\", \"\"], …]", output: "Status and Document URL filled for rows 2–6; log \"Created 3, skipped 1, already created 1\"",
      methods: ["Range.setValues()", "Array.prototype.map()"], concepts: ["batch writes", "audit trail"],
      risks: "Writing results without the rows that were skipped would shift every status up one row.",
      modify: "Add a Created On column with the date each document was made." },
    { id: "h6", title: "IDs from Script Properties", file: "Code.gs", start: "function getTemplate_() {", end: "    throw new Error(\"Template not found.",
      explain: "The template ID is read from Script Properties. A missing property stops the run and says which setup function to run. If the ID exists but Drive cannot find the file, the try…catch replaces Drive's generic error with a message naming the property and the ID, which is what the user needs to fix it.",
      why: "IDs differ in every account. Keeping them out of the code means the same code works for every user, and good errors make setup problems quick to solve.",
      input: "TEMPLATE_ID = virtual-template-deleted", output: "Exception: Template not found. Check Script Property TEMPLATE_ID (virtual-template-deleted).",
      methods: ["PropertiesService.getScriptProperties()", "DriveApp.getFileById()", "try…catch"], concepts: ["configuration", "friendly errors"],
      risks: "Hard-coding the ID works on your account only, and silently breaks for anyone else who installs the script.",
      modify: "Check that the template is a Google Doc with getMimeType() before using it." },
  ],
  buildSteps: [
    { title: "Load the recipients and template", action: "Open the Data tab and click Load Sample Data. Then open the Run tab and look at the Drive and Docs tab of the virtual workspace.", control: "Load Sample Data", data: "Five recipients, a template document and an empty Generated Letters folder.", expected: "Recipients sheet with 5 rows; Welcome Letter Template in the virtual Drive.", explain: "Read the template: which placeholders does it use?", checkpoint: { label: "Recipients and template are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Recipients", rows: 6 }, { type: "docText", doc: "Welcome Letter Template", includes: "Dear {{Name}}," }] } },
    { title: "Read the sheet and open the files", action: "Find the columns with findColumns() and open the template and folder from Script Properties. Click Check Step.", control: "Check Step", code: STAGE2, expected: "5 rows · template Welcome Letter Template · folder Generated Letters.", explain: "Missing columns and IDs stop the run with clear messages.", checkpoint: { label: "Columns, template and folder are found", cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "log", equals: "5 rows · template Welcome Letter Template · folder Generated Letters" }] }, { dataset: "invalid", run: "generateDocuments", expect: [{ type: "throws", message: "Missing column in Recipients: Email" }] }] } },
    { title: "Decide which rows are ready", action: "Write buildFields() and validateFields(), and skip finished and invalid rows. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Ready 3, skipped 1, already created 1; no documents yet.", explain: "Decide before you create anything.", checkpoint: { label: "Rows are classified", cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "log", includes: "Ready: Welcome Letter - Ana Silva" }, { type: "log", includes: "Ready 3, skipped 1, already created 1" }, { type: "fileCount", folder: FOLDER, count: 0 }] }] } },
    { title: "Copy and fill the template", action: "Add createDocument_(): makeCopy() into the folder, openById() the copy, replaceText() every field. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Three letters in Generated Letters; Ana's letter is fully filled; the template is unchanged.", explain: "Copy first, fill the copy.", checkpoint: { label: "Letters are created and filled", cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "fileCount", folder: FOLDER, count: 3 }, { type: "docText", doc: "Welcome Letter - Ana Silva", equals: ANA }, { type: "docUnchanged", doc: "Welcome Letter Template" }] }] } },
    { title: "Record the results", action: "Write Status and Document URL back to the sheet. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Status and links filled; the second run creates nothing new.", explain: "The sheet is the record of what was made.", checkpoint: { label: "Status recorded and reruns are safe", cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "sheetValues", sheet: "Recipients", range: "F1:G6", values: STATUS }] }, { dataset: "sample", runs: ["generateDocuments", "generateDocuments"], expect: [{ type: "fileCount", folder: FOLDER, count: 3 }, { type: "log", equals: "Created 0, skipped 1, already created 4" }] }] } },
  ],
  trace: `function trace(sheets) {
  const R = sheets.Recipients || [];
  const head = (R[0] || []).map(h => String(h).trim());
  const col = name => head.indexOf(name);
  const steps = [{ label: "Columns", detail: head.join(" | "), state: "template: Welcome Letter Template" }];
  let made = 0;
  R.slice(1).forEach((r, i) => {
    let why = "";
    if (r.every(v => v === "")) why = "blank row";
    else if (r[col("Status")] === "Created") why = "already created";
    else if (!String(r[col("Name")]).trim()) why = "skipped: missing name";
    else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(r[col("Email")]).trim())) why = "skipped: invalid email";
    if (!why) made++;
    steps.push({ label: "Row " + (i + 2) + ": " + (String(r[col("Name")]).trim() || "(no name)"), detail: why ? "✗ " + why : "✓ copy → Welcome Letter - " + String(r[col("Name")]).trim(), state: made + " created" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Change a plan in the sheet", start: "sample", predict: { question: "Change Ben Okafor's Plan to Pro. What does his letter say?", choices: ["the Pro plan", "the Starter plan", "{{Plan}}"], answer: "the Pro plan" }, change: "Set Recipients!D3 to Pro.", ops: [{ op: "setCell", sheet: "Recipients", a1: "D3", value: "Pro" }], run: "generateDocuments", expected: "Ben's letter: \"the Pro plan for Okafor Logistics\".", expect: [{ type: "docText", doc: "Welcome Letter - Ben Okafor", includes: "the Pro plan for Okafor Logistics" }], explain: "The letter is built from the sheet at the moment it runs. Edit the data, not the documents." },
    { id: "e2", title: "Create a letter again", start: "sample", predict: { question: "Clear Dev Patel's Status. How many letters are in the folder after the run?", choices: ["3", "4", "5"], answer: "4" }, change: "Clear Recipients!F5.", ops: [{ op: "setCell", sheet: "Recipients", a1: "F5", value: "" }], run: "generateDocuments", expected: "4 letters; Dev's row gets a new link.", expect: [{ type: "fileCount", folder: FOLDER, count: 4 }], explain: "Status is the switch: clearing it asks for a new document." },
    { id: "e3", title: "Edit the template", start: "sample", predict: { question: "Change \"Kind regards,\" to \"Best wishes,\" in the template. Do you need to change the code?", choices: ["No", "Yes"], answer: "No" }, change: "Edit Welcome Letter Template: Kind regards, → Best wishes,", ops: [{ op: "editDoc", doc: "Welcome Letter Template", find: "Kind regards,", replace: "Best wishes," }], run: "generateDocuments", expected: "Every new letter ends with Best wishes,", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", includes: "Best wishes," }], explain: "Wording lives in the template; people who never open the script can change it." },
    { id: "e4", title: "Fix an invalid email", start: "sample", predict: { question: "Correct Cara's email to cara@example.com. Is a letter created for her?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Recipients!B4 to cara@example.com.", ops: [{ op: "setCell", sheet: "Recipients", a1: "B4", value: "cara@example.com" }], run: "generateDocuments", expected: "Welcome Letter - Cara Nguyen appears; her Status becomes Created.", expect: [{ type: "docExists", doc: "Welcome Letter - Cara Nguyen", folder: FOLDER }], explain: "Skipped rows are retried on the next run once the data is fixed." },
    { id: "e5", title: "A different date format", start: "sample", predict: { question: "Change dateFormat to \"yyyy-MM-dd\". What does Ana's letter say?", choices: ["starts on 2026-03-23", "starts on March 23, 2026", "starts on 23/03/2026"], answer: "starts on 2026-03-23" }, change: "Set DOC_CONFIG.dateFormat to \"yyyy-MM-dd\".", patches: [{ file: "Code.gs", find: "  dateFormat: \"MMMM d, yyyy\",", replace: "  dateFormat: \"yyyy-MM-dd\"," }], run: "generateDocuments", expected: "\"Your access starts on 2026-03-23.\"", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", includes: "starts on 2026-03-23" }], explain: "One configuration value controls how every date appears." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the generator", objective: "Follow one run with the sample data.", instructions: "Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the ✓ rows in the trace.", "Look at Dev Patel's Status before the run.", "Which File method creates the new document?"], verify: { answers: [{ q: "How many letters are created with the sample data?", accept: ["3", "three"] }, { q: "Why is no letter created for Dev Patel?", accept: ["already created", "status is created", "created", "status created", "his status is created", "it was already created"] }, { q: "Which method copies the template?", accept: ["makeCopy", "makeCopy()", "file.makeCopy", "File.makeCopy()", "makecopy"] }] }, solution: { text: "3; his Status is already Created; File.makeCopy()." }, explanation: "The trace shows the decision for each row before any document exists." },
    { id: "x2", kind: "modify", title: "Name documents by company", objective: "Change how new documents are named.", instructions: "Name each document \"Welcome - {{Company}} - {{Name}}\", for example Welcome - Silva Design - Ana Silva.", starter: { dataset: "sample", code: "solution" }, expected: "Welcome - Silva Design - Ana Silva in Generated Letters.", hints: ["The name comes from DOC_CONFIG.namePattern.", "fillText() fills placeholders in the pattern too.", "Only the configuration line changes."], verify: { cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "docExists", doc: "Welcome - Silva Design - Ana Silva", folder: FOLDER }, { type: "fileCount", folder: FOLDER, count: 3 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  namePattern: \"Welcome Letter - {{Name}}\",", replace: "  namePattern: \"Welcome - {{Company}} - {{Name}}\"," }] }, explanation: "Names that sort by company make the folder easier to browse. Configuration changed; logic did not." },
    { id: "x3", kind: "build", title: "Add a {{First Name}} field", objective: "Create a computed placeholder.", instructions: "Make {{First Name}} available: the first word of Name. Verify changes the template's greeting to \"Hi {{First Name}},\" and checks Ana's letter and status.", starter: { dataset: "sample", code: "solution" }, expected: "\"Hi Ana,\" and Status Created.", hints: ["Fields are built in buildFields().", "Add the new key just before return fields;", "String(fields.Name).split(\" \")[0] is the first word."], verify: { cases: [{ dataset: "sample", ops: [{ op: "editDoc", doc: "Welcome Letter Template", find: "Dear {{Name}},", replace: "Hi {{First Name}}," }], run: "generateDocuments", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", includes: "Hi Ana," }, { type: "cell", sheet: "Recipients", a1: "F2", value: "Created" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();\n  });\n  return fields;", replace: "    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();\n  });\n  fields[\"First Name\"] = String(fields.Name || \"\").split(\" \")[0];\n  return fields;" }] }, explanation: "Computed fields let templates say exactly what people expect without extra columns." },
    { id: "x4", kind: "test", title: "Test the email rule", objective: "Protect validation with a unit test.", instructions: "Add a test: an email with no dot after the @ (cara@example) is reported as \"invalid email\". Verify runs your tests on the real code and on a version that only checks for an @.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the weak version fails.", hints: ["Copy the \"a missing name is reported\" test.", "Call validateFields({ Name: \"Cara\", Email: \"cara@example\" }).", "Expect \"invalid email\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: EMAIL_LINE, replace: "  if (!String(fields.Email).includes(\"@\")) return \"invalid email\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the weaker email check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the document name is filled from the fields\"", replace: "    test_(\"an email without a dot in the domain is invalid\", () => {\n      assertEqual_(validateFields({ Name: \"Cara\", Email: \"cara@example\" }), \"invalid email\");\n    }),\n    test_(\"the document name is filled from the fields\"" }] }, explanation: "A test pins down the rule, so a later \"simplification\" cannot quietly let bad addresses through." },
    { id: "x5", kind: "extend", title: "Check the template's fields", objective: "Catch template problems before generating.", instructions: "Add listTemplateFields(): write every placeholder found in the template to a Template Fields sheet with Status built-in (Today), column (a Recipients header exists) or missing.", starter: { dataset: "sample", code: "solution" }, expected: "{{Today}} built-in; the five others column; an unknown {{Sender}} is missing.", hints: ["Open the template with DocumentApp.openById(getTemplate_().getId()).", "findPlaceholders(body.getText()) lists them.", "p.slice(2, -2) removes the braces."], verify: { cases: [
      { dataset: "sample", run: "listTemplateFields", expect: [{ type: "sheetValues", sheet: "Template Fields", values: [["Placeholder", "Status"], ["{{Today}}", "built-in"], ["{{Name}}", "column"], ["{{Plan}}", "column"], ["{{Company}}", "column"], ["{{Start Date}}", "column"], ["{{Email}}", "column"]] }] },
      { dataset: "sample", ops: [{ op: "editDoc", doc: "Welcome Letter Template", find: "Kind regards,", replace: "Kind regards, {{Sender}}" }], run: "listTemplateFields", expect: [{ type: "cell", sheet: "Template Fields", a1: "A8", value: "{{Sender}}" }, { type: "cell", sheet: "Template Fields", a1: "B8", value: "missing" }] },
    ] }, solution: { patches: [{ file: "Code.gs", append: LIST_FIELDS_FN }] }, explanation: "Checking the template against the sheet finds typos before anyone receives a letter with {{Sender}} in it." },
  ],
  investigations: [
    { id: "d1", title: "Letters still show {{Start date}}", scenario: "A colleague tidied the template. Now new letters say \"Your access starts on {{Start date}}.\" and Status says Review.", start: "sample", ops: [{ op: "editDoc", doc: "Welcome Letter Template", find: "{{Start Date}}", replace: "{{Start date}}" }], expected: "\"Your access starts on March 23, 2026.\" and Status Created.", actual: "Ran without an error, but Status says \"Review: {{Start date}} not filled\" and the letters show {{Start date}}.", symptoms: ["Only the start date is not filled", "The Start Date column has values", "Status starts with Review"], objective: "Find why one placeholder is no longer filled when the column still has values, and make the letters complete again.", hints: ["Compare the placeholder with the column header letter by letter.", "Placeholders are matched exactly, including capital letters.", "Fix the template, not the code."], cause: { question: "What is the cause?", options: ["The template's placeholder is spelled {{Start date}}, but the column is Start Date", "Dates cannot be used in templates", "replaceText() cannot handle spaces", "The Start Date column is empty"], answer: 0 }, fix: { ops: [{ op: "editDoc", doc: "Welcome Letter Template", find: "{{Start date}}", replace: "{{Start Date}}" }] }, verify: { cases: [{ useCurrentState: true, run: "generateDocuments", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", notIncludes: "{{" }, { type: "cell", sheet: "Recipients", a1: "F2", value: "Created" }] }] }, explanation: "Placeholders and headers must match exactly. The Review status exists for exactly this kind of mistake.", prevention: "Run the template check from exercise 5 after editing a template." },
    { id: "d2", title: "The folder stays empty", scenario: "Status says Created for three rows, but the Generated Letters folder is empty.", start: "sample", patches: [{ file: "Code.gs", find: "  const copy = template.makeCopy(name, folder);", replace: "  const copy = template.makeCopy(name);" }], expected: "Three letters inside Generated Letters.", actual: "Ran without an error, but the letters are in the root of My Drive, not in Generated Letters.", symptoms: ["Status and links look correct", "The links open the right letters", "Drive shows the letters next to the template"], objective: "Find where the new documents are created and why they are not in the Generated Letters folder.", hints: ["Look at the Drive tree: where are the new files?", "Read the makeCopy() call.", "makeCopy(name) copies into the same folder as the original."], cause: { question: "What is the cause?", options: ["makeCopy() is called without the destination folder", "The folder ID is wrong", "saveAndClose() moves files", "The template is in the wrong folder"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "fileCount", folder: FOLDER, count: 3 }] }] }, explanation: "makeCopy(name) keeps the copy next to the original. makeCopy(name, folder) puts it where you want it.", prevention: "Add a test that counts the files in the output folder after a run (test t3)." },
    { id: "d3", title: "Everyone is called Ana", scenario: "Ben's and Eve's letters both start \"Dear Ana Silva,\", and the template now shows Ana's details.", start: "sample", patches: [{ file: "Code.gs", find: "  const doc = DocumentApp.openById(copy.getId());", replace: "  const doc = DocumentApp.openById(template.getId());" }], expected: "Each letter names its own recipient; the template still has {{placeholders}}.", actual: "Ran without an error, but the template was filled with Ana's data and every later letter is a copy of Ana's letter.", symptoms: ["The first letter still has {{Name}}", "Later letters all show Ana", "The template has no placeholders left"], objective: "Find why every letter after the first repeats the first recipient's details.", hints: ["Open the template in the Drive and Docs tab.", "Which document does openById() open?", "The copy's ID and the template's ID are different."], cause: { question: "What is the cause?", options: ["The code opens and fills the template instead of the copy", "replaceText() replaces in every document", "The sheet has Ana in every row", "makeCopy() returns the original"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateDocuments", expect: [{ type: "docUnchanged", doc: "Welcome Letter Template" }, { type: "docText", doc: "Welcome Letter - Ben Okafor", includes: "Dear Ben Okafor," }] }] }, explanation: "Copy first, then open the copy. Filling the template destroys it for every later row.", prevention: "Keep a test that checks the template is unchanged after a run (test t7)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the generator copy the template instead of editing it?", options: ["So the template keeps its placeholders for the next row and the next run", "Because Docs cannot be edited by scripts", "Copies are faster to edit", "To share the template"], answer: 0, explain: "Each letter is a filled copy; the template is the master.", misconception: "Editing the template works for one letter, then every later letter is wrong.", codeRef: "h4", concept: "Copy then fill" },
    { id: "q2", category: "concept", type: "mc", q: "What makes it safe to run generateDocuments() twice?", options: ["Rows with Status Created are skipped", "makeCopy() refuses to create duplicates", "Drive deletes duplicate names", "The template is locked"], answer: 0, explain: "Status is written after each run and checked before each row.", misconception: "Drive allows many files with the same name; it never prevents duplicates.", codeRef: "h3", concept: "Idempotency" },
    { id: "q3", category: "method", type: "mc", q: "Why is the key escaped in body.replaceText(\"\\\\{\\\\{\" + escapeRegex_(key) + \"\\\\}\\\\}\", value)?", options: ["replaceText() treats its first argument as a regular expression", "replaceText() only accepts escaped text", "To make the text bold", "Docs stores braces escaped"], answer: 0, explain: "{ } and characters such as . or ( have special meanings in patterns.", misconception: "replaceText() is not a plain find-and-replace.", codeRef: "h4", concept: "Regular expressions" },
    { id: "q4", category: "method", type: "mc", q: "What does template.makeCopy(name, folder) return?", options: ["The new File", "The template File", "A Document", "The folder"], answer: 0, explain: "The returned File's getId() is the ID to open with DocumentApp.", misconception: "makeCopy() returns a File, not a Document; you still need DocumentApp.openById().", codeRef: "h4", concept: "File and Document" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample data, how many rows get a new Document URL?", answer: "3", accept: ["3", "three"], explain: "Ana, Ben and Eve. Cara is skipped and Dev keeps the link he already had.", misconception: "Dev's URL is unchanged, not new.", codeRef: "h3", concept: "Skipping rows" },
    { id: "q6", category: "prediction", type: "predict", q: "If the Recipients sheet has a new column Department, which placeholder can the template use without changing code?", answer: "{{Department}}", accept: ["{{department}}", "department", "{{ department }}"], explain: "buildFields() turns every header into a key.", misconception: "The code does not list the placeholders; the headers do.", codeRef: "h2", concept: "Dynamic keys" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with \"Template not found. Check Script Property TEMPLATE_ID (…).\" What do you do?", options: ["Correct TEMPLATE_ID in Script Properties or run the setup again", "Rename the template", "Delete the output folder", "Change the Recipients sheet"], answer: 0, explain: "The message names the property and the ID that failed.", misconception: "The template's name does not matter; its ID does.", codeRef: "h6", concept: "Configuration errors" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are buildFields() and validateFields() separate from createDocument_()?", options: ["They are pure functions that can be unit tested without Drive", "Apps Script requires it", "They run faster", "Docs functions must be private"], answer: 0, explain: "Tests.gs checks them with plain arrays and objects.", misconception: "Most of the logic can be tested without creating a single document.", codeRef: "h2", concept: "Testable design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that copies the template into the folder: const copy = template.____(name, folder);", answer: "makeCopy", accept: ["makecopy", "makeCopy"], explain: "File.makeCopy(name, destination).", misconception: "copy() and duplicate() do not exist.", codeRef: "h4", concept: "Drive methods" },
    { id: "q10", category: "transfer", type: "short", q: "Which documents in your own work could be generated from a sheet and a template?", answer: "Offer letters, appointment confirmations, course completion letters, membership cards, policy acknowledgements, rental agreements, event invitations.", rubric: ["Names a document sent to many people", "Lists the columns it would need", "Says what must never change (the template, the sent documents)"], explain: "Any repeated document with a few personal details fits this pattern.", misconception: "Templates are not only for letters; reports and forms work too.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Document generator", focus: "how a row becomes placeholder values and why the copy, not the template, is filled",
    planVars: { DOCUMENT: "a welcome letter for each new customer" },
    planTask: "I want a Google Apps Script that creates {{DOCUMENT}} from a Google Docs template with {{placeholders}}, using one row of a sheet per document, and records the status and link in the sheet.",
    modifyVars: { FEATURES: "A Department column used in the template; a Created On date column; skipping rows whose Plan is not Starter, Team or Pro" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More fields and rules", modifyWhen: "When the letter needs more personal details or stricter rules.",
    symptom: "Every generated letter shows the first person's name",
    constraints: "Never change the template; never create a second document for a row with Status Created; keep IDs in Script Properties",
  }),
  tests: [
    { id: "t1", name: "Ana's letter is fully and correctly filled", kind: "local", dataset: "sample", run: "generateDocuments", expect: [{ type: "docText", doc: "Welcome Letter - Ana Silva", equals: ANA }], explain: "Every placeholder, the date format and Today." },
    { id: "t2", name: "Status and Document URL are recorded for every row", kind: "local", dataset: "sample", run: "generateDocuments", expect: [{ type: "sheetValues", sheet: "Recipients", range: "F1:G6", values: STATUS }, { type: "log", equals: LOG }], explain: "Created, skipped and already created rows." },
    { id: "t3", name: "Letters are saved in the output folder", kind: "local", dataset: "sample", run: "generateDocuments", expect: [{ type: "fileCount", folder: FOLDER, count: 3 }, { type: "docExists", doc: "Welcome Letter - Eve Martin", folder: FOLDER, mime: "doc" }], explain: "makeCopy(name, folder)." },
    { id: "t4", name: "A missing column stops the run before any document is made", kind: "local", dataset: "invalid", run: "generateDocuments", expect: [{ type: "throws", message: "Missing column in Recipients: Email" }, { type: "fileCount", folder: FOLDER, count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "A wrong template ID gives a clear message", kind: "local", dataset: "noTemplate", run: "generateDocuments", expect: [{ type: "throws", message: "Template not found. Check Script Property TEMPLATE_ID (virtual-template-deleted)." }], explain: "Configuration error." },
    { id: "t6", name: "Running twice creates no duplicates", kind: "local", dataset: "sample", runs: ["generateDocuments", "generateDocuments"], expect: [{ type: "fileCount", folder: FOLDER, count: 3 }, { type: "log", equals: "Created 0, skipped 1, already created 4" }], explain: "Idempotency through the Status column." },
    { id: "t7", name: "The template is never modified", kind: "local", dataset: "sample", run: "generateDocuments", expect: [{ type: "docUnchanged", doc: "Welcome Letter Template" }], explain: "Copy then fill." },
    { id: "t8", name: "Larger list: blanks, spaces and a missing name", kind: "local", dataset: "larger", run: "generateDocuments", expect: [{ type: "log", equals: "Created 5, skipped 2, already created 1" }, { type: "docExists", doc: "Welcome Letter - Fay Ortiz", folder: FOLDER }, { type: "cell", sheet: "Recipients", a1: "F9", value: "Skipped: missing name" }], explain: "Trimming and validation." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup does nothing when everything exists", kind: "local", dataset: "sample", run: "setupDocumentGenerator", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Recipients" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Setup creates the template, folder and properties in a new spreadsheet", kind: "local", dataset: "empty", run: "setupDocumentGenerator", expect: [{ type: "return", value: "created" }, { type: "docText", doc: "Welcome Letter Template", includes: ["Dear {{Name}},", "{{Start Date}}"] }, { type: "js", expr: "!!state.props.script.TEMPLATE_ID && !!state.props.script.OUTPUT_FOLDER_ID", label: "Script Properties saved" }, { type: "rowCount", sheet: "Recipients", rows: 5 }], explain: "DocumentApp.create() and DriveApp.createFolder()." },
    { id: "t12", name: "Real Docs: formatting and authorization", kind: "manual", manual: "Install the script in a real spreadsheet, run setupDocumentGenerator, then generateDocuments. Open Generated Letters in Drive and confirm three letters, with the title style kept from the template and the right names and dates. Confirm the template still shows {{placeholders}}.", explain: "Formatting and authorization can only be checked in real Google Docs." },
  ],
  extension: {
    title: "Batches and a generation log",
    brief: "Process at most a set number of rows per run, so very long lists finish within Apps Script's time limit, and append each run's counts to a Generation Log sheet.",
    requirements: ["A BATCH_SIZE setting limits how many documents one run creates.", "Rows beyond the limit stay unprocessed and are picked up by the next run.", "Each run appends date, created, skipped and remaining counts to Generation Log.", "The log is never cleared by the generator."],
    acceptance: ["With BATCH_SIZE 2 the sample data needs two runs to create three letters.", "Generation Log has one row per run.", "All existing tests still pass."],
    hints: ["Stop the loop when counts.created reaches the limit, but keep pushing existing statuses for the remaining rows.", "appendRow() adds the log row.", "Count remaining rows as those with no Status."],
  },
  reflection: ["Which document do you write repeatedly with small changes?", "Which columns would your template need?", "Who should be allowed to edit the template?", "What should happen when a person's details change after their letter was created?", "How would you prove which letters were produced last month?"],
  reliability: {
    runTwice: "Rows with Status Created are skipped, so a second run creates nothing new (test t6).",
    missingData: "Missing columns, missing Script Properties and wrong IDs stop the run before any document is created. Blank rows are ignored; rows with no name or an invalid email are skipped with a reason.",
    serviceFails: "If Drive or Docs fails in the middle of a run, the documents already created exist but their status is not written yet; the next run would create them again. The extension's batch size keeps runs short; for strict guarantees write each row's status immediately (see Project 20).",
    permissions: "Spreadsheets, Google Docs and Google Drive access (it copies files). It never deletes or shares files.",
    resources: "Creates one Google Doc per valid new row in the output folder and writes Status and Document URL. Never modifies the template or other columns.",
    recovery: "Fix the data or template named in Status and run again. To recreate a document, clear that row's Status.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupDocumentGenerator() once: it creates the Recipients sheet with sample rows, a Welcome Letter Template document and a Generated Letters folder, and saves their IDs in Script Properties. To use your own template, put its ID in TEMPLATE_ID.",
    run: "generateDocuments",
    verify: "Three letters appear in the Generated Letters folder in Drive; Status shows Created, Skipped: invalid email and Created for Dev's earlier row; each Document URL opens the right letter.",
    troubleshoot: [
      { problem: "Exception: Script Property TEMPLATE_ID is missing.", fix: "Run setupDocumentGenerator() first, or add the property in Project Settings → Script Properties." },
      { problem: "Status says Review: {{…}} not filled", fix: "The template uses a placeholder with no matching column. Fix the spelling in the template or add the column." },
      { problem: "Letters appear in My Drive instead of the folder", fix: "Check OUTPUT_FOLDER_ID and that makeCopy() receives the folder." },
    ],
    reset: "Clear the Status and Document URL cells to generate again. Generated documents are never deleted by the script; remove them in Drive if you no longer need them.",
  }),
  recording: {
    hook: "In this lesson we'll build a document generator in Google Apps Script that turns every new row of a sheet into a personalized Google Doc from a template, and keeps track of what it has already made.",
    objectives: ["Copy a template into a folder", "Fill {{placeholders}} with replaceText()", "Skip invalid and finished rows", "Record status and links in the sheet"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Retyping the same letter for every customer.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the data", show: "Recipients.", click: "Data tab → Recipients", type: "", highlight: "", explain: "One row per letter, plus Status and Document URL.", expected: "Five recipients.", action: { tab: "data", sheet: "Recipients" } },
      { title: "Show the template", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Placeholders in double braces match the column names.", expected: "Welcome Letter Template.", action: { tab: "run", sheet: "@drive" } },
      { title: "IDs and columns", show: "Card 1 and card 6.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Columns by name, IDs from Script Properties.", expected: "findColumns highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Row to fields", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Every header becomes a placeholder.", expected: "buildFields highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: how many letters will be made? (3)", expected: "✓ and ✗ rows.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Copy, then fill", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "makeCopy() into the folder, openById() the copy, replaceText().", expected: "createDocument_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Three letters appear; open Ana's.", expected: "Generated Letters with 3 letters.", action: { tab: "run", run: "generateDocuments", sheet: "@drive" } },
      { title: "Status column", show: "Recipients after the run.", click: "Recipients tab", type: "", highlight: "h5", explain: "Run again: nothing is duplicated.", expected: "Created, Skipped: invalid email.", action: { tab: "run", sheet: "Recipients" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More fields and rules", type: "", highlight: "", explain: "Ask for a new field, then verify with the tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a generator that copies a template, fills it from a sheet, skips rows it should not touch and records what it made. Swap in your own template and columns and it works the same way.",
    optional: "Show investigation 3: filling the template instead of the copy, and why every later letter is wrong.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs if you want the unit tests).", "Save the project.", "Run setupDocumentGenerator and complete the authorization (Sheets, Docs and Drive).", "Open the Welcome Letter Template it created and show the placeholders.", "Run generateDocuments.", "Open the Generated Letters folder in Drive and open Ana Silva's letter.", "Return to the sheet and show Status and Document URL.", "Run generateDocuments again and show that nothing new is created."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Generate Personalized Google Docs from a Sheet and a Template",
    alt: "Mail Merge to Google Docs with Apps Script, Safely Rerunnable",
    thumbnail: "A sheet of names with arrows to three personalized letters, text \"One template, many documents\".",
    chapters: ["Retyping letters", "Recipients and template", "Columns and IDs", "Row to fields", "Skip invalid and finished rows", "Copy then fill", "Record status", "Run it twice", "Debug the template", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.makeCopy()", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
    { label: "Body.replaceText()", url: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
    { label: "DocumentApp", url: "https://developers.google.com/apps-script/reference/document/document-app" },
    { label: "Properties Service guide", url: "https://developers.google.com/apps-script/guides/properties" },
  ],
  glossary: [
    ["Template", "A document with placeholders that is copied, never edited, to make new documents."],
    ["Placeholder", "Text such as {{Name}} that is replaced with a value from the sheet."],
    ["Mail merge", "Producing many personalized documents from one template and a list."],
    ["Idempotent", "Safe to run again: a second run does not repeat work already done."],
    ["Status column", "A column where the script records what happened to each row."],
    ["File ID", "The unique identifier of a Drive file, found in its URL between /d/ and /edit."],
    ["Script Properties", "Key–value settings stored with the script project, such as file IDs."],
    ["Regular expression", "A search pattern; replaceText() uses one, so special characters are escaped."],
  ],
};
