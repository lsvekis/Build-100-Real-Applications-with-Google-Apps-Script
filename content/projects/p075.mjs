// Project 75 — AI File Information Extractor. Authored lesson content.
// Source code lives in collections/08-gemini-ai/project-075-ai-file-information-extractor/.
import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/08-gemini-ai/project-075-ai-file-information-extractor/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s75.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkValues: S.checkValues, fieldSchema: S.fieldSchema });
const STAGE3 = stubFunctions(SRC, { fieldSchema: S.fieldSchema });

const D = (iso) => ({ __date: iso });
const FOLDER = "virtual-folder-contracts";
const FIELDS = [["Field", "Type", "Required", "Description"],
  ["Vendor", "text", true, "Company that provides the service, as written in the file"],
  ["Contract value", "number", true, "Total value in dollars, digits only"],
  ["Start date", "date", true, "Date the service starts, yyyy-mm-dd"],
  ["End date", "date", false, "Date the service ends, yyyy-mm-dd; leave out if there is none"],
  ["Notice period (days)", "number", false, "Days of notice needed to cancel"]];
const HEAD = ["File ID", "File name", "Last updated", "Vendor", "Contract value", "Start date", "End date", "Notice period (days)", "Status"];
const doc = (id, name, updated, lines) => ({ id, name, parent: FOLDER, updated, doc: lines.join("\n") });
const NORTH = doc("virtual-doc-northwind", "Northwind cleaning contract", "2026-03-10T15:00:00Z", [
  "Service agreement",
  "This agreement is between Riverside Events and Northwind Cleaning Ltd.",
  "Northwind Cleaning Ltd. will clean the main office twice a week.",
  "Total contract value: 18,000 dollars, invoiced monthly.",
  "The agreement starts on 2026-04-01 and ends on 2027-03-31.",
  "Either party may end the agreement with 60 days of written notice.",
]);
const CONTOSO_TEXT = ["IT support order form", "Supplier: Contoso IT Services", "Customer: Riverside Events", "Annual fee: 42,500 dollars", "Start date: 2026-05-01", "The service renews every year until cancelled. Cancellation needs 30 days of notice."].join("\n");
const CONTOSO = { id: "virtual-file-contoso", name: "Contoso IT support.txt", parent: FOLDER, updated: "2026-03-11T16:30:00Z", text: CONTOSO_TEXT };
const FAB = doc("virtual-doc-fabrikam", "Fabrikam catering quote", "2026-03-12T09:15:00Z", [
  "Catering quote",
  "From: Fabrikam Catering",
  "Spring conference lunch for 120 people: 9,600 dollars including staff.",
  "Valid for events between 2026-04-15 and 2026-06-30.",
  "Please confirm by 2026-03-31.",
]);
const LEASE = { id: "virtual-file-lease", name: "Scanned lease.pdf", parent: FOLDER, updated: "2026-03-09T12:00:00Z", mimeType: "application/pdf", text: "(scanned pages)" };
const PRINTER = doc("virtual-doc-printer", "Printer lease", "2026-03-13T11:00:00Z", ["Printer lease", "Lessor: Adatum Office Equipment", "Monthly rent 95 dollars; total 3,420 dollars over 36 months.", "Lease begins on the last day of February 2026."]);
const EMPTY = doc("virtual-doc-empty", "Empty draft", "2026-03-13T08:00:00Z", [""]);
const DOCX = { id: "virtual-file-window", name: "Window cleaning order.docx", parent: FOLDER, updated: "2026-03-12T14:00:00Z", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", text: "(Word file)" };
const CONTOSO2 = Object.assign({}, CONTOSO, { updated: "2026-03-13T10:00:00Z" });

const A_NORTH = { "Vendor": "Northwind Cleaning Ltd.", "Contract value": 18000, "Start date": "2026-04-01", "End date": "2027-03-31", "Notice period (days)": 60 };
const A_CONTOSO = { "Vendor": "Contoso IT Services", "Contract value": 42500, "Start date": "2026-05-01", "Notice period (days)": 30 };
const A_FAB = { "Vendor": "Fabrikam Foods Inc.", "Contract value": 9600, "Start date": "2026-04-15", "End date": "2026-06-30" };
const A_PRINTER = { "Vendor": "Adatum Office Equipment", "Contract value": 3420, "Start date": "2026-02-30" };
const M = { north: ["Northwind Cleaning Ltd. will clean"], contoso: ["Supplier: Contoso IT Services"], fab: ["From: Fabrikam Catering"], printer: ["Lessor: Adatum Office Equipment"] };
const fxN = ai(M.north, A_NORTH, { input: 330 }), fxC = ai(M.contoso, A_CONTOSO, { input: 310 }), fxF = ai(M.fab, A_FAB, { input: 300 }), fxP = ai(M.printer, A_PRINTER, { input: 290 });
const FIX = [fxN, fxC, fxF, fxP];
const tok = (...fs) => fs.reduce((n, f) => n + f.body.usage.total_tokens, 0);
const UNSUP_PDF = "Skipped: application/pdf is not read (save it as a Google Doc first)";
const UNSUP_DOCX = "Skipped: " + DOCX.mimeType + " is not read (save it as a Google Doc first)";
const CHECK_FAB = "Check: Vendor is not in the file";
const ROW_C = [CONTOSO.id, CONTOSO.name, D(CONTOSO.updated), "Contoso IT Services", 42500, "'2026-05-01", "", 30, "Extracted"];
const ROW_F = [FAB.id, FAB.name, D(FAB.updated), "", 9600, "'2026-04-15", "'2026-06-30", "", CHECK_FAB];
const ROW_N = [NORTH.id, NORTH.name, D(NORTH.updated), "Northwind Cleaning Ltd.", 18000, "'2026-04-01", "'2027-03-31", 60, "Extracted"];
const ROW_L = [LEASE.id, LEASE.name, D(LEASE.updated), "", "", "", "", "", UNSUP_PDF];
const AFTER = [HEAD, ROW_C, ROW_F, ROW_N, ROW_L];
const LOG1 = "Read 4 file(s): 2 extracted, 1 to check, 1 unsupported, 0 unchanged, 0 failed (" + tok(fxC, fxF, fxN) + " tokens).";
const LOG2 = "Read 4 file(s): 0 extracted, 0 to check, 0 unsupported, 4 unchanged, 0 failed (0 tokens).";
const SCHEMA_ERR = "The answer for Northwind cleaning contract does not follow the schema: answer.Vendor is missing.";
const BAD_N = Object.assign({}, A_NORTH); delete BAD_N.Vendor; BAD_N.Supplier = "Northwind Cleaning Ltd.";
const FILES = [NORTH, CONTOSO, FAB, LEASE];
const LARGER_OUT = [HEAD, ROW_N, [CONTOSO.id, CONTOSO.name, D(CONTOSO.updated), "Contoso IT Services", 40000, "'2026-05-01", "", 30, "Extracted"]];
const PROPS = Object.assign({ EXTRACT_FOLDER_ID: FOLDER }, AI_PROPS);
const ds = (label, sheets, files, http) => ({ label, sheets, http, drive: { folders: [{ id: FOLDER, name: "Contracts" }], files }, props: { script: PROPS } });
const C = (a1, value) => ({ type: "cell", sheet: "Extracted", a1, value });
const X_CHECK = { type: "sheetValues", sheet: "Extracted", values: AFTER };
const setF = (a1, value) => ({ op: "setCell", sheet: "Fields", a1, value });
const MENU = ["Extract new and changed files→extractFiles"];
const TOTAL_FN = `/** Logs the total value of the extracted contracts. */
function totalValue() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EXTRACT.outputSheet).getDataRange().getValues();
  const col = rows[0].indexOf("Contract value");
  const total = rows.slice(1).filter(r => typeof r[col] === "number").reduce((n, r) => n + r[col], 0);
  const text = "Total contract value: " + total;
  console.log(text);
  return total;
}`;
const TRACE = JSON.stringify([
  ["Fields", "5 fields", "prompt lines and schema"],
  ["DriveApp.getFolderById", "Script Property EXTRACT_FOLDER_ID", "4 files, sorted by name"],
  ["Contoso IT support.txt", "text/plain", "Blob.getDataAsString()"],
  ["askGemini_", "one request per file", "values by field name"],
  ["checkValues", "Fabrikam Foods Inc. is not in the file", "Vendor left empty, Check:"],
  ["Scanned lease.pdf", "application/pdf", "Skipped, never sent"],
  ["Extracted", "one row per file ID", "Last updated stored"],
]);

export default {
  number: 75,
  difficulty: "Advanced",
  learningMinutes: 75,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "An extractor that reads the Google Docs and text files in one Drive folder and pulls the fields listed in a Fields sheet (vendor, value, dates, notice period, or anything you add) into a table, one row per file. The JSON schema and the prompt are built from the Fields sheet, so new fields need no code. Every value is checked: dates must be real dates, and text and numbers must appear in the file. Unchanged files are skipped, unsupported types are listed but never sent, and the files are only read.",
  problem: "Contracts, quotes and order forms arrive as documents, but renewals and budgets need their key details in a table. Copying them by hand is slow and error-prone.",
  audience: "Operations, finance and office teams who keep agreements and quotes in a shared Drive folder.",
  value: "A table of key details that keeps itself up to date, with the fields chosen by the team and every value checked against its source file.",
  preview: "With the sample data the folder holds four files. Two are extracted. For the Fabrikam quote the model wrote Fabrikam Foods Inc., but the file says Fabrikam Catering, so the vendor is left empty and the Status says Check. The scanned PDF is listed as not read and is never sent. A second run sends nothing.",
  prerequisites: ["Project 71 (Gemini.gs and schemas).", "Project 73 (reading Docs), helpful."],
  services: ["Gemini API", "DriveApp", "DocumentApp", "UrlFetchApp", "SpreadsheetApp"],
  learningObjectives: [
    "Build a JSON schema and a prompt from a configuration sheet.",
    "Read Google Docs and plain text files from a Drive folder and skip other types.",
    "Check extracted values by type and against the source text.",
    "Use Drive's last-updated time so unchanged files are never sent twice.",
    "Keep least-privilege scopes: read-only Drive access.",
    "Explain why extraction should leave a field empty rather than guess.",
  ],
  concepts: {
    js: [
      { name: "Building objects in a loop", text: "fieldSchema() adds one property per field." },
      { name: "Lookup objects", text: "rowOf maps a file ID to its row and stored time." },
      { name: "Date round trip", text: "realDate_() rebuilds the date and compares the text, so 2026-02-30 is refused." },
      { name: "Array.prototype.sort() with a compare function", text: "Files are handled in name order, the same on every run." },
      { name: "Comparing times to the second", text: "Sheets keeps whole seconds, so sameSecond_() drops milliseconds." },
    ],
    services: [
      { name: "DriveApp.getFolderById(id).getFiles()", text: "An iterator over the files in the folder." },
      { name: "File.getMimeType() and getLastUpdated()", text: "The type decides how to read; the time decides whether to read." },
      { name: "Blob.getDataAsString()", text: "The text of a plain text file." },
      { name: "Gemini Interactions API", text: "One request per file with a schema built from Fields." },
    ],
    classes: [
      { name: "Fields row", text: "Field | Type (text, number or date) | Required | Description." },
      { name: "Extracted row", text: "File ID | File name | Last updated | one column per field | Status." },
    ],
    methods: [
      { name: "DriveApp.getFolderById(id)", returns: "Folder", params: "String", text: "Read-only access is enough.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFolderById(String)" },
      { name: "Folder.getFiles()", returns: "FileIterator", params: "", text: "hasNext() and next().", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFiles()" },
      { name: "File.getMimeType()", returns: "String", params: "", text: "Compared with MimeType.GOOGLE_DOCS and MimeType.PLAIN_TEXT.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#getMimeType()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "", text: "Stored in column C.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
      { name: "Blob.getDataAsString()", returns: "String", params: "", text: "Text files only; binary files would become unreadable text.", context: "Base", doc: "https://developers.google.com/apps-script/reference/base/blob#getDataAsString()" },
    ],
    mistakes: [
      "Hard-coding the fields in the prompt so every change needs a developer.",
      "Accepting a value because it looks right, without checking it is in the file.",
      "Sending PDFs or Word files as text: getDataAsString() on a binary file gives unreadable characters.",
      "Re-reading every file on every run.",
      "Asking for full Drive access when read-only is enough.",
    ],
    limitations: [
      "Only Google Docs and plain text files are read; PDFs, images and Office files are listed as not read. Gemini can read PDFs and images through file uploads, which this project does not build.",
      "The in-file check matches text and digits (commas ignored); a value written differently in the file, such as 18 thousand, is reported for a check.",
      "Dates must be written as yyyy-mm-dd in the answer; the check does not prove that the right date was chosen.",
      "Only the first 8000 characters of a file are sent.",
      "In the lesson every answer is prepared in the documented response format; no model runs.",
    ],
  },
  requirements: [
    "extractFiles(): read Fields, the folder ID from Script Properties and every file in the folder in name order; write one Extracted row per file.",
    "Files whose last-updated time matches the stored one are skipped; changed files update their row.",
    "Types other than Google Docs and plain text are listed with Skipped: and never read or sent.",
    "The prompt lists each field with its type and description; the schema has one property per field and lists the required ones.",
    "A missing required value, an impossible date or a value not in the file leaves the cell empty and sets Status to Check: with the reasons.",
  ],
  entry: "extractFiles",
  functions: [
    { name: "extractFiles", label: "Extract new and changed files", file: "Code.gs" },
    { name: "onOpen", label: "Add the AI Extractor menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupExtractor", label: "Create Fields and a practice Doc", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Fields, files, schema, checks and the table" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Project 71)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests, no files)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Fields and one practice Doc" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: read-only Drive scope and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Fields",
  outputSheet: "Extracted",
  datasets: {
    sample: ds("Sample (a Doc, a text file, a quote with a wrong vendor and a PDF)", { Fields: FIELDS }, FILES, FIX),
    larger: ds("Larger (one unchanged, one changed, an empty Doc, an impossible date, a Word file)", { Fields: FIELDS, Extracted: LARGER_OUT }, [NORTH, CONTOSO2, FAB, LEASE, PRINTER, EMPTY, DOCX], FIX),
    invalid: ds("Invalid (the answer for the Northwind contract uses Supplier instead of Vendor)", { Fields: FIELDS }, FILES, [ai(M.north, BAD_N, { input: 330, note: "Prepared Gemini answer with a wrong key (written for the lesson)" }), fxC, fxF]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Extracted after extractFiles", dataset: "sample", run: "extractFiles", table: AFTER, expect: [X_CHECK] },
    { label: "Execution log of extractFiles", dataset: "sample", run: "extractFiles", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Fields (Field | Type | Required | Description)", "Extracted (made by the script: File ID | File name | Last updated | one column per field | Status)"],
    values: [{ key: "maxChars", value: "8000", note: "EXTRACT: characters sent per file" }, { key: "types", value: "text, number, date", note: "EXTRACT: allowed field types" }, { key: "instructions", value: "1 line + one line per field", note: "EXTRACT: the editable prompt" }],
    scriptProperties: [{ key: "EXTRACT_FOLDER_ID", value: "the folder's ID", note: "The folder to read (from its address)" }, { key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [{ key: "EXTRACT_FOLDER_ID", note: "Script Property: the ID of a test folder with the files to read (from the folder's address). Setup never creates folders." }],
    api: "Gemini Interactions API with a schema built from the Fields sheet; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "fields", label: "Read Fields", kind: "data", highlight: "h1", input: "Fields sheet", output: "Field list", methods: ["Range.getValues()"], text: "A wrong type stops the run with the row number.", errors: "type must be text, number or date" },
      { id: "files", label: "List the folder", kind: "data", highlight: "h5", input: "EXTRACT_FOLDER_ID", output: "New or changed files", methods: ["Folder.getFiles()", "File.getLastUpdated()"], text: "Unchanged files are skipped.", errors: "Add EXTRACT_FOLDER_ID" },
      { id: "read", label: "Read the text", kind: "process", highlight: "h2", input: "A file", output: "Text or Skipped", methods: ["DocumentApp.openById()", "Blob.getDataAsString()"], text: "Only Docs and text files.", errors: "is not read" },
      { id: "ask", label: "Extract", kind: "process", highlight: "h1", input: "Text and field list", output: "Values by field", methods: ["UrlFetchApp.fetch()"], text: "Schema from Fields.", errors: "is missing" },
      { id: "check", label: "Check values", kind: "process", highlight: "h3", input: "Values", output: "Cells and issues", methods: ["String.prototype.indexOf()"], text: "Type and presence in the file.", errors: "" },
      { id: "write", label: "Write the row", kind: "output", highlight: "h5", input: "Row", output: "Extracted", methods: ["Range.setValues()"], text: "Same row for the same file.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The schema comes from a sheet", file: "Code.gs", start: "function fieldSchema(fields) {", end: "  return { type: \"object\", required: fields.filter(f => f.required).map(f => f.name), properties: properties };",
      explain: "Each row of Fields becomes one property: numbers stay numbers, text and dates are strings, and the description goes along. Required fields are listed in required. describe_() turns the same rows into prompt lines, so the prompt and the schema always agree.",
      why: "The people who know which details matter can change them in a sheet. No code change, no developer.",
      input: "5 Fields rows", output: "{ type: object, required: [Vendor, Contract value, Start date], properties: … }",
      methods: ["Array.prototype.forEach()", "Array.prototype.filter()"], concepts: ["configuration", "structured output"],
      risks: "A field added to the schema but not to the prompt (or the reverse) confuses the model; building both from one list prevents it.",
      modify: "Add a Payment terms text field in the sheet (Experiment 1)." },
    { id: "h2", title: "Read only what can be read", file: "Code.gs", start: "function extractFile_(file, fields) {", end: "    if (!text.trim()) return { count: \"failed\", values: blank, status: \"Failed: the file is empty\" };",
      explain: "Google Docs are read with DocumentApp and plain text files with getBlob().getDataAsString(). Every other type is listed with Skipped: and its type, and is never read or sent.",
      why: "getDataAsString() on a PDF or Word file returns unreadable characters. Sending them would cost tokens and invite invented answers.",
      input: "Scanned lease.pdf", output: UNSUP_PDF,
      methods: ["File.getMimeType()", "Blob.getDataAsString()"], concepts: ["input validation"],
      risks: "Accepting every type sends garbage to the model (Investigation 2).",
      modify: "Also read CSV files as text." },
    { id: "h3", title: "Every value must be in the file", file: "Code.gs", start: "function checkValues(fields, data, text) {", end: "      issues.push(f.name + \" is not in the file\");",
      explain: "A missing value is fine for an optional field and an issue for a required one. A date must be a real yyyy-mm-dd date. Any other value must appear in the file, ignoring letter case and thousands separators. A value that fails is left empty and the reason goes into Status.",
      why: "An empty cell with a reason is safe; a confident wrong vendor in a finance table is not.",
      input: "Vendor: Fabrikam Foods Inc.", output: CHECK_FAB,
      methods: ["String.prototype.toLowerCase()", "String.prototype.replace()"], concepts: ["grounding", "verification"],
      risks: "Skipping the presence check lets invented values into the table.",
      modify: "Also check that End date is after Start date." },
    { id: "h4", title: "Impossible dates are refused", file: "Code.gs", start: "function realDate_(v) {", end: "  return !isNaN(d) && d.toISOString().slice(0, 10) === v;",
      explain: "The text must look like yyyy-mm-dd, and turning it into a date and back must give the same text. 2026-02-30 becomes 2026-03-02, so it is refused.",
      why: "A model asked for a date may produce one that has the right shape but does not exist.",
      input: "2026-02-30", output: "false",
      methods: ["RegExp.prototype.test()", "Date.prototype.toISOString()"], concepts: ["validation"],
      risks: "A format-only check lets impossible dates through.",
      modify: "Refuse dates before 2000." },
    { id: "h5", title: "Unchanged files cost nothing", file: "Code.gs", start: "    const known = rowOf[file.getId()];", end: "    out.getRange(known ? known.row : next++, 1, 1, header.length).setValues([row]);",
      explain: "Each file's row is found by its ID. When the stored Last updated matches the file's time (to the second), the file is skipped. A changed file is read again and its row is updated in place; a new file gets the next empty row.",
      why: "Contract folders change slowly. Reading only new and changed files keeps cost and data sharing to a minimum.",
      input: "Northwind unchanged, Contoso updated", output: "1 unchanged, Contoso row 3 updated",
      methods: ["File.getLastUpdated()", "Range.setValues()"], concepts: ["idempotency", "incremental processing"],
      risks: "Comparing milliseconds would never match after Sheets rounds to the second (Investigation 3).",
      modify: "Add a menu item that clears column C to extract everything again." },
  ],
  buildSteps: [
    { title: "Look at the fields", action: "Open Fields, then the Drive tab.", control: "Data tab", data: "Five fields and four files.", expected: "Which file can the script not read?", explain: "Scanned lease.pdf", checkpoint: { label: "Fields are loaded", noCode: true, expect: [{ type: "cell", sheet: "Fields", a1: "A2", value: "Vendor" }] } },
    { title: "Extract one file", action: "Write extractFile_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Three files sent, the PDF skipped.", explain: "Type, text, prompt, answer.", checkpoint: { label: "Supported files are extracted", cases: [{ dataset: "sample", run: "extractFiles", expect: [C("D2", "Contoso IT Services"), C("I5", UNSUP_PDF), { type: "requestCount", count: 3 }] }] } },
    { title: "Check the values", action: "Write checkValues(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Fabrikam needs a check.", explain: "Only what the file says.", checkpoint: { label: "Values are checked against the file", cases: [{ dataset: "sample", run: "extractFiles", expect: [X_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Describe the answer", action: "Write fieldSchema(). Click Check Step: one answer uses Supplier instead of Vendor.", control: "Check Step", code: "@solution", expected: "The Northwind row fails; the others are extracted.", explain: "The schema comes from Fields.", checkpoint: { label: "Answers must use the field names", cases: [{ dataset: "invalid", run: "extractFiles", expect: [C("I4", "Failed: " + SCHEMA_ERR), C("D2", "Contoso IT Services")] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Change a field's type", start: "sample", predict: { question: "Notice period (days) becomes a date field. What happens to Northwind's 60?", choices: ["It is refused as not a real date", "It is written", "The run stops"], answer: "It is refused as not a real date" }, change: "Change the Type of Notice period (days) (B6) to date.", ops: [setF("B6", "date")], run: "extractFiles", expected: "The request schema says string; the answers still hold numbers, which fail the schema.", expect: [{ type: "request", payloadIncludes: "\"Notice period (days)\":{\"type\":\"string\"" }, C("I4", "Failed: The answer for Northwind cleaning contract does not follow the schema: answer.Notice period (days) should be string but is number.")], explain: "The schema follows the sheet at once: no code changed. (A real model would now answer with text.)" },
    { id: "e2", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. How many rows does Extracted get besides the header?", choices: ["1 (the PDF)", "4", "0"], answer: "1 (the PDF)" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "extractFiles", expected: "Three prompts wait in AI Exchange; only the skipped PDF has a row.", expect: [{ type: "rowCount", sheet: "AI Exchange", rows: 4 }, { type: "rowCount", sheet: "Extracted", rows: 2 }, { type: "log", includes: "3 waiting for a pasted answer" }], explain: "Waiting files get no row, so the next run picks them up." },
    { id: "e3", title: "A bad field type", start: "sample", predict: { question: "A field's type is money. What happens?", choices: ["The run stops before any request with the row number", "That field is skipped", "Gemini decides"], answer: "The run stops before any request with the row number" }, change: "Change the Type of Contract value (B3) to money.", ops: [setF("B3", "money")], run: "extractFiles", expected: "Fields row 3: type must be text, number or date.", expect: [{ type: "throws", includes: "Fields row 3: type must be text, number or date" }, { type: "requestCount", count: 0 }], explain: "Configuration errors stop early, before anything is sent." },
    { id: "e4", title: "One file fails", start: "sample", predict: { question: "Gemini answers 429 for the Contoso file every time. What happens to the others?", choices: ["They are extracted", "They fail too", "The run stops"], answer: "They are extracted" }, change: "Add a prepared 429 answer for the Contoso file.", ops: [{ op: "addFixture", fixture: aiError(M.contoso, 429) }], run: "extractFiles", expected: "Contoso: Failed after one retry; the others as before.", expect: [C("I2", "Failed: Gemini answered 429 for Contoso IT support.txt: Resource has been exhausted (e.g. check quota)."), C("D4", "Northwind Cleaning Ltd."), { type: "requestCount", count: 4 }], explain: "Failed rows have no stored time to match, so the next run tries them again." },
    { id: "e5", title: "Read a file again", start: "larger", predict: { question: "Northwind's stored Last updated is cleared. How many files are sent now?", choices: ["4", "3", "7"], answer: "4" }, change: "Clear Northwind's Last updated cell (Extracted C2).", ops: [{ op: "setCell", sheet: "Extracted", a1: "C2", value: "" }], run: "extractFiles", expected: "Northwind is read again with Contoso, Fabrikam and the printer lease; 0 unchanged.", expect: [{ type: "requestCount", count: 4 }, { type: "log", includes: "0 unchanged" }], explain: "Clearing the stored time is how you ask for one file to be extracted again. The empty Doc fails before a request." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain what happened.", instructions: "Run Extract new and changed files, read Extracted and the Requests tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Which vendor is empty?", "Which file was never read?"], verify: { answers: [{ q: "How many files were sent to Gemini?", accept: ["3", "three"] }, { q: "Which vendor did the model write that is not in the file?", accept: ["Fabrikam Foods Inc.", "Fabrikam Foods Inc", "fabrikam foods inc.", "Fabrikam Foods"] }, { q: "Which file was not read?", accept: ["Scanned lease.pdf", "the scanned lease", "scanned lease", "Scanned lease"] }] }, solution: { text: "3; Fabrikam Foods Inc.; Scanned lease.pdf." }, explanation: "Checks and skips in action." },
    { id: "x2", kind: "modify", title: "Names exactly as written", objective: "Edit the prompt.", instructions: "Add the sentence Write company names exactly as in the file. to the end of EXTRACT.instructions.", starter: { dataset: "sample", code: "solution" }, expected: "Every request contains the new sentence.", hints: ["EXTRACT.instructions is one string.", "Add it before the closing quote.", "Keep the full stop."], verify: { cases: [{ dataset: "sample", run: "extractFiles", expect: [{ type: "request", payloadIncludes: "never guess or calculate a value. Write company names exactly as in the file." }, X_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "never guess or calculate a value.\",", replace: "never guess or calculate a value. Write company names exactly as in the file.\"," }] }, explanation: "The prepared answers do not change, but with a real model a clearer instruction reduces Check: rows. The check stays either way." },
    { id: "x3", kind: "build", title: "Total value", objective: "Use the table.", instructions: "Add totalValue(): after the sample run it logs Total contract value: 70100.", starter: { dataset: "sample", code: "solution" }, expected: "Total contract value: 70100", hints: ["Find the column by its header.", "Only numbers count.", "reduce()."], verify: { cases: [{ dataset: "sample", runs: ["extractFiles", "totalValue"], expect: [{ type: "log", equals: "Total contract value: 70100" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** True for a yyyy-mm-dd text", replace: TOTAL_FN + "\n\n/** True for a yyyy-mm-dd text" }] }, explanation: "The extracted table feeds budgets and reports." },
    { id: "x4", kind: "test", title: "Test impossible dates", objective: "Protect the date check.", instructions: "Add a test: 2026-04-31 is not a real date. Verify runs your tests on the real code and on a version that only checks the format.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["realDate_(\"2026-04-31\").", "April has 30 days.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return !isNaN(d) && d.toISOString().slice(0, 10) === v;", replace: "  return !isNaN(d);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch impossible dates" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the schema follows the Fields sheet\"", replace: "    test_(\"30 April is the last day of April\", () => {\n      assertEqual_(realDate_(\"2026-04-31\"), false);\n    }),\n    test_(\"the schema follows the Fields sheet\"" }] }, explanation: "The existing test already uses 2026-02-30; one more month makes the rule clear." },
    { id: "x5", kind: "extend", title: "End after start", objective: "Check values against each other.", instructions: "When both Start date and End date are kept and End date is before Start date, add the issue End date is before Start date.", starter: { dataset: "sample", code: "solution" }, expected: "A contract ending before it starts needs a check.", hints: ["Check after the map.", "Find the two fields by name.", "yyyy-mm-dd texts compare correctly as strings."], verify: { cases: [{ dataset: "sample", run: "extractFiles", ops: [{ op: "addFixture", fixture: ai(M.north, Object.assign({}, A_NORTH, { "Start date": "2027-03-31", "End date": "2026-04-01" }), { input: 330 }) }], expect: [C("I4", "Check: End date is before Start date")] }, { dataset: "sample", run: "extractFiles", expect: [X_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "  return { values: values, issues: issues };\n}", replace: "  const s = fields.findIndex(f => f.name === \"Start date\"), e = fields.findIndex(f => f.name === \"End date\");\n  if (s >= 0 && e >= 0 && values[s] && values[e] && values[e] < values[s]) issues.push(\"End date is before Start date\");\n  return { values: values, issues: issues };\n}" }] }, explanation: "Cross-field checks catch swapped values." },
  ],
  investigations: [
    { id: "d1", title: "Supplier instead of Vendor", scenario: "The Northwind contract shows Failed this morning, while the other files were extracted.", start: "invalid", expected: "Northwind: Extracted", actual: "Failed: " + SCHEMA_ERR, symptoms: ["The Requests tab shows a 200 answer", "The answer has a Supplier key", "Only one row failed"], objective: "Decide what to do with an answer that uses the wrong key.", hints: ["Compare the answer's keys with Fields.", "Which key is required?", "Is the code wrong, or the answer?"], cause: { question: "What is the cause?", options: ["The model used Supplier instead of the required Vendor key; the schema refused it", "The file is a PDF", "The folder ID is wrong", "Fields has a bad type"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: "https://generativelanguage.googleapis.com/v1beta/interactions", method: "POST", payloadIncludes: M.north, set: { body: fxN.body } }] }, verify: { cases: [{ useCurrentState: true, run: "extractFiles", expect: [{ type: "log", equals: LOG1 }, C("I4", "Extracted")] }] }, explanation: "Model answers vary: run again (here the prepared answer now fits). A failed row has no stored time, so it is read again.", prevention: "Keep \"Use exactly these keys\" in the instructions." },
    { id: "d2", title: "Strange characters sent", scenario: "After a change, the Requests tab shows a request full of unreadable characters for the scanned lease.", start: "sample", patches: [{ file: "Code.gs", find: "  if (SUPPORTED.indexOf(file.getMimeType()) < 0) return", replace: "  if (false) return" }], expected: UNSUP_PDF, actual: "Failed: … (the PDF's bytes were sent as text)", symptoms: ["Four requests instead of three", "The PDF row is not Skipped", "Tokens went up"], objective: "Restore the type check.", hints: ["Which types can be read as text?", "Look at the first line of extractFile_().", "What does getDataAsString() do with a PDF?"], cause: { question: "What is the cause?", options: ["The type check was disabled, so the PDF's binary content was read as text and sent", "The PDF is empty", "Gemini cannot read", "The folder is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "extractFiles", expect: [C("I5", UNSUP_PDF), { type: "requestCount", count: 3 }] }] }, explanation: "Decide by type what can be read; list the rest for a person.", prevention: "Keep a list of supported types and test a PDF." },
    { id: "d3", title: "Everything read again", scenario: "Every run sends every file again, although nothing in the folder changed.", start: "sample", patches: [{ file: "Code.gs", find: "  return a instanceof Date && Math.floor(a.getTime() / 1000) === Math.floor(b.getTime() / 1000);", replace: "  return a instanceof Date && a.getTime() === b.getTime() + 1;" }], expected: "4 unchanged", actual: "0 unchanged", symptoms: ["The second run sends 3 requests", "Last updated looks the same", "Tokens double every day"], objective: "Find why stored times never match.", hints: ["Run twice.", "Look at sameSecond_().", "What does + 1 do?"], cause: { question: "What is the cause?", options: ["The comparison adds a millisecond, so the stored time never equals the file's time", "The files changed", "Sheets lost the column", "The cache expired"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["extractFiles", "extractFiles"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 3 }] }] }, explanation: "A comparison that is never true turns a cache into a cost. In real Sheets an exact millisecond comparison fails the same way, because Sheets keeps whole seconds.", prevention: "Test the second run, not only the first." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are the fields in a sheet instead of in the code?", options: ["The team can change what is extracted without changing code", "Gemini reads sheets", "Code cannot hold lists", "It is faster"], answer: 0, explain: "Configuration.", misconception: "The prompt and schema are both built from it.", codeRef: "h1", concept: "Configuration" },
    { id: "q2", category: "concept", type: "mc", q: "Why leave a value empty instead of keeping the model's guess?", options: ["An empty cell with a reason is safe; a wrong value looks trustworthy", "Sheets refuses guesses", "It saves tokens", "Gemini asks for it"], answer: 0, explain: "Safe failure.", misconception: "A plausible value is not a correct value.", codeRef: "h3", concept: "Grounding" },
    { id: "q3", category: "method", type: "mc", q: "How do you go through the files of a folder?", options: ["const it = folder.getFiles(); while (it.hasNext()) { const f = it.next(); … }", "folder.getFiles().forEach(…)", "folder.files[i]", "DriveApp.list(folder)"], answer: 0, explain: "A FileIterator.", misconception: "It is not an array.", codeRef: "h5", concept: "DriveApp" },
    { id: "q4", category: "method", type: "mc", q: "Why are PDFs not read with getBlob().getDataAsString()?", options: ["A PDF is binary, so the result is unreadable text", "It throws", "It is too slow", "PDFs are always empty"], answer: 0, explain: "Binary data.", misconception: "Every blob is not text.", codeRef: "h2", concept: "Blobs" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample runs twice. How many requests does the second run send?", answer: "0", accept: ["0", "none", "zero"], explain: "All four files are unchanged.", misconception: "The PDF row is stored too.", codeRef: "h5", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "The answer gives End date 2026-06-31. What is written in the End date cell?", answer: "nothing", accept: ["nothing", "empty", "an empty cell", "\"\""], explain: "June has 30 days.", misconception: "The format is right, the date is not.", codeRef: "h4", concept: "Validation" },
    { id: "q7", category: "debugging", type: "mc", q: "The run stops with Fields row 4: type must be text, number or date. What do you fix?", options: ["The Type in row 4 of Fields", "The key", "The folder", "Gemini.gs"], answer: 0, explain: "Configuration error.", misconception: "Nothing was sent.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the manifest ask for drive.readonly instead of drive?", options: ["The project only reads files; least privilege limits the damage of a mistake", "drive is deprecated", "It is faster", "Gemini needs it"], answer: 0, explain: "Least privilege.", misconception: "Ask only for what the code does.", codeRef: "h2", concept: "Permissions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the supported types: const SUPPORTED = [MimeType.GOOGLE_DOCS, MimeType.____];", answer: "PLAIN_TEXT", accept: ["PLAIN_TEXT"], explain: "Plain text files.", misconception: "Not PDF.", codeRef: "h2", concept: "MimeType" },
    { id: "q10", category: "transfer", type: "short", q: "Which documents would you extract from, which fields would you list, and which would be required?", answer: "For example job applications: name, role, start date and notice period; name and role required.", rubric: ["Names documents", "Lists fields", "Names required fields"], explain: "Same pattern.", misconception: "Only require what every file has.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI file information extractor", focus: "how the Fields sheet drives the schema and how values are checked",
    planVars: { FILES: "supplier contracts in a Drive folder" },
    planTask: "I want a Google Apps Script that extracts fields listed in a sheet from {{FILES}} with the Gemini API, checks every value against the file and skips unchanged files.",
    modifyVars: { FEATURES: "A cross-field check that End date is after Start date; CSV files; a renewal reminder list" },
    modifyTask: "Add these features: {{FEATURES}}. Keep read-only Drive access, the schema built from Fields and the in-file checks.",
    modifyTitle: "Grow the extractor", modifyWhen: "When the table is used for renewals.",
    symptom: "Every file is sent again on every run",
    constraints: "Read-only Drive; schema from the Fields sheet; values must appear in the file; unsupported types skipped; key in Script Properties",
  }),
  tests: [
    { id: "t1", name: "The sample is extracted and checked", kind: "local", dataset: "sample", run: "extractFiles", expect: [X_CHECK, { type: "requestCount", count: 3 }, { type: "log", equals: LOG1 }], explain: "Two extracted, one check, one skipped." },
    { id: "t2", name: "A second run sends nothing", kind: "local", dataset: "sample", runs: ["extractFiles", "extractFiles"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 3 }], explain: "Last updated." },
    { id: "t3", name: "The key is a header; fields are described", kind: "local", dataset: "sample", run: "extractFiles", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "- Vendor (text, required): Company that provides the service" }, { type: "log", notIncludes: KEY }], explain: "Secrets and the generated prompt." },
    { id: "t4", name: "One bad answer fails one row", kind: "local", dataset: "invalid", run: "extractFiles", expect: [C("I4", "Failed: " + SCHEMA_ERR), C("D2", "Contoso IT Services"), { type: "log", includes: "1 failed" }], explain: "Isolation." },
    { id: "t5", name: "Larger: changed, empty, impossible date and Word file", kind: "local", dataset: "larger", run: "extractFiles", expect: [{ type: "log", includes: "Read 7 file(s): 1 extracted, 2 to check, 2 unsupported, 1 unchanged, 1 failed" }, C("E3", 42500), C("I4", "Failed: the file is empty"), C("I6", "Check: Start date is not a real yyyy-mm-dd date"), C("I8", UNSUP_DOCX)], explain: "Each file on its own." },
    { id: "t6", name: "A missing folder ID stops early", kind: "local", dataset: "sample", run: "extractFiles", ops: [{ op: "setProp", key: "EXTRACT_FOLDER_ID", value: "" }], expect: [{ type: "throws", includes: "Add EXTRACT_FOLDER_ID in Script Properties" }, { type: "requestCount", count: 0 }], explain: "Configuration first." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupExtractor", "onOpen"], expect: [{ type: "menu", name: "AI Extractor", items: MENU }, { type: "cell", sheet: "Fields", a1: "A2", value: "Vendor" }], explain: "Setup never stores a key." },
    { id: "t9", name: "Real files", kind: "manual", manual: "In a test spreadsheet run setupExtractor and allow access. Make a folder, move the practice Doc into it and save its ID as EXTRACT_FOLDER_ID. Without a key, run extractFiles and use AI Exchange; with your own key and a current GEMINI_MODEL, run it again on a copy. Add a PDF to the folder: it is listed as not read. Only use files you are allowed to send to an AI service.", explain: "Checked with real Drive files." },
  ],
  extension: {
    title: "Renewal reminders",
    brief: "From the extracted End date and Notice period, list contracts whose notice deadline falls in the next 30 days in a Renewals sheet.",
    requirements: ["Notice deadline = End date minus Notice period days.", "Only Extracted rows (not Check:) are used.", "Running twice does not duplicate rows."],
    acceptance: ["With the clock moved to 2027-01-15, Northwind appears (deadline 2027-01-30).", "Rows without End date are left out.", "All existing tests pass."],
    hints: ["new Date(end + \"T00:00:00\").", "Subtract days in milliseconds.", "Key rows by File ID."],
  },
  reflection: ["Which documents do you copy details out of by hand?", "Which fields are safe to extract automatically?", "Which must a person confirm?", "Which files may not be sent to an AI service?", "How would you handle scanned PDFs?"],
  reliability: {
    runTwice: "Each file's Last updated time is stored; unchanged files are skipped, so a second run sends nothing. Changed files update their own row.",
    missingData: "A missing folder ID or a bad field type stops the run before any request. Empty files fail; unsupported types are listed as Skipped; missing optional values stay empty; missing required values set Check:.",
    serviceFails: "Each file is handled separately: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that row Failed: with empty values. Failed rows have no matching time, so they are read again on the next run.",
    permissions: "The current spreadsheet, read-only Drive access (drive.readonly), Google Docs (to read the text of Docs) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Creates and writes the Extracted sheet and AI Exchange in paste mode. Never changes, moves or shares files. Sends the text of supported files in the folder to the AI service you use.",
    recovery: "Fix Fields, the folder ID or the key and run again. To extract a file again, clear its Last updated cell. Delete Extracted to rebuild the table after changing Fields.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupExtractor() for Fields and a practice Doc, move the Doc into a folder and save the folder ID as EXTRACT_FOLDER_ID in Script Properties. Edit Fields to choose what to extract.",
    run: "extractFiles (or AI Extractor → Extract new and changed files after reloading).",
    verify: "Extracted has one row per file; values that are not in the file are empty with a Check: status; a second run reports every file unchanged.",
    reset: "Delete the Extracted and AI Exchange sheets, the practice Doc and folder, and remove your key from Script Properties when done.",
    resourceIds: "EXTRACT_FOLDER_ID in Script Properties (the folder's ID from its address).",
    permissions: ["See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly), to list and read the folder. The project never changes files.", "See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this project only reads (Setup creates one practice Doc)."],
  }),
  recording: {
    hook: "In this lesson we'll pull the key details out of contracts in a Drive folder with Gemini, with the fields chosen in a sheet and every value checked against its file.",
    objectives: ["Schema from a sheet", "Reading Docs and text files", "Checking values", "Skipping unchanged files"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Details locked in documents.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The fields", show: "Fields.", click: "Run tab → Fields", type: "", highlight: "h1", explain: "The team decides.", expected: "The sheet.", action: { tab: "run", sheet: "Fields" } },
      { title: "Extract", show: "Run tab.", click: "Function menu → Extract new and changed files → Run", type: "", highlight: "h3", explain: "Fabrikam needs a check.", expected: "Extracted.", action: { tab: "run", run: "extractFiles", sheet: "Extracted" } },
      { title: "The schema", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Built from the sheet.", expected: "fieldSchema highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The checks", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Only what the file says.", expected: "checkValues highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Change a type", show: "Experiment 1.", click: "Experiments → Change a field's type", type: "", highlight: "h1", explain: "No code change.", expected: "The schema changes.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Everything read again", type: "", highlight: "h5", explain: "A comparison that never matches.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the extractor", type: "", highlight: "", explain: "Renewal reminders.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our table is built by the AI but trusted because of the checks. Next, we'll analyze customer feedback, including feedback that tries to give the AI orders.",
    optional: "Show the larger dataset: an unchanged file, an updated one, an empty Doc, an impossible date and a Word file.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupExtractor, move the Doc into a folder and save its ID.", "Run extractFiles and read Extracted."],
  },
  publication: {
    title: "Google Apps Script + Gemini Tutorial — Extract Contract Details From Drive Files Into Sheets (Checked)",
    alt: "AI Document Data Extraction in Google Sheets: Fields You Choose, Values You Can Trust",
    thumbnail: "A Fields sheet beside an Extracted table with one empty vendor marked Check, text \"Only what the file says\".",
    chapters: ["Details locked in documents", "Fields in a sheet", "Schema from the sheet", "Reading Docs and text files", "Checking values", "Impossible dates", "Unchanged files", "Debug a cache that never hits", "Extend with AI"],
  },
  officialReferences: [
    { label: "DriveApp", url: "https://developers.google.com/apps-script/reference/drive/drive-app" },
    { label: "File", url: "https://developers.google.com/apps-script/reference/drive/file" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Extraction", "Turning free text into named fields."],
    ["MIME type", "A label for a file's format, such as application/pdf."],
    ["Least privilege", "Asking for the smallest permissions the code needs."],
    ["Incremental processing", "Handling only what is new or changed since the last run."],
    ["Grounding check", "Checking an extracted value against the source text."],
    ["Configuration sheet", "A sheet that controls what the code does, so people can change it without code."],
  ],
};
