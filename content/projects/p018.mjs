// Project 18 — Document Content Extraction Application. Authored lesson content.
// Source code lives in collections/02-document-automation/project-018-document-content-extraction/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-018-document-content-extraction/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p018 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE = between(SRC, "  let sheet = ss.getSheetByName(EXT_CONFIG.outputSheet);\n", "setValues([header].concat(rows));\n");
const STAGE4 = swap(SRC, WRITE, "");
const MAIN = between(SRC, "function extractDocuments() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function extractDocuments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const fields = readFields(readTable_(ss, EXT_CONFIG.fieldsSheet));
  const previous = readPrevious_(ss);
  console.log(fields.length + " fields: " + fields.map(f => f.field + " (" + f.type + ")").join(", ") + " · " + previous.size + " earlier rows");
}
`);
const STAGE3 = swap(SRC, MAIN, `function extractDocuments() {
  const folder = DriveApp.getFolderById(requireProperty_(EXT_CONFIG.folderProperty));
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (file.getMimeType() !== MimeType.GOOGLE_DOCS) {
      console.log(file.getName() + ": not a Google Doc");
      continue;
    }
    const elements = readBody_(DocumentApp.openById(file.getId()).getBody());
    const n = type => elements.filter(e => e.type === type).length;
    console.log(file.getName() + ": " + n("PARAGRAPH") + " paragraphs, " + n("LIST_ITEM") + " list items, " + n("TABLE") + " tables");
  }
}
`);

const F = "virtual-folder-contracts";
const FIELDS = [["Field", "Label", "Type"], ["Client", "Client", "text"], ["Contract Value", "Contract value", "number"], ["Start Date", "Start date", "date"], ["Account Owner", "Account owner", "text"]];
const H = ["Document", "Document ID", "Last Updated", "Title", "Words", "Tables", "Client", "Contract Value", "Start Date", "Account Owner", "Status"];
const PREV = [H,
  ["Contract - Lakeside Bakery", "virtual-doc-lakeside", "2026-03-02", "Supply Agreement", 31, 0, "Lakeside Bakery", 2400, "2026-03-15", "Cara Nguyen", "Extracted"],
  ["Contract - Old Client", "virtual-doc-old", "2025-12-01", "Service Agreement", 40, 1, "Old Client Ltd", 9000, "2026-01-01", "Ana Silva", "Extracted"]];
const NORTHWIND = { id: "virtual-doc-northwind", name: "Contract - Northwind Traders", parent: F, updated: "2026-03-10T04:00:00Z", doc: "! Service Agreement\nClient: Northwind Traders\nAccount owner: Ana Silva\n# Terms\nStart date: 2026-04-01\n| Item | Amount |\n| Contract value | $12,000.00 |\n| Payment | Monthly |\n- Includes onboarding for two teams" };
const BLUE = { id: "virtual-doc-blueharbor", name: "Contract - Blue Harbor Clinic", parent: F, updated: "2026-03-12T04:00:00Z", doc: "! Maintenance Agreement\nCLIENT:   Blue Harbor Clinic\nContract value: 4,800\nStart date: April 15 2026\nAccount owner: Ben Okafor" };
const LAKESIDE = { id: "virtual-doc-lakeside", name: "Contract - Lakeside Bakery", parent: F, updated: "2026-03-02T05:00:00Z", doc: "! Supply Agreement\nClient: Lakeside Bakery" };
const SCAN = { id: "virtual-file-scan", name: "Scanned contract.pdf", parent: F, mimeType: "application/pdf", updated: "2026-03-11T04:00:00Z", text: "%PDF" };
const FILES = [NORTHWIND, BLUE, LAKESIDE, SCAN];
const LARGER_FILES = [NORTHWIND, BLUE,
  { id: "virtual-doc-lakeside", name: "Contract - Lakeside Bakery", parent: F, updated: "2026-03-14T04:00:00Z", doc: "! Supply Agreement\nClient: Lakeside Bakery\nContract value: 2,650\nStart date: 2026-03-15\nAccount owner: Cara Nguyen" },
  SCAN,
  { id: "virtual-doc-granite", name: "Contract - Granite Gym", parent: F, updated: "2026-03-13T04:00:00Z", doc: "! Membership Agreement\n- Client: Granite Gym\n- Contract value: 1,200.50\n- Start date: 2026-05-01\n- Account owner: Gus Lee" },
  { id: "virtual-doc-notes", name: "Renewal notes", parent: F, updated: "2026-03-13T04:00:00Z", doc: "Meeting notes\nWe discussed renewals for next year." }];
const PROPS = { SOURCE_FOLDER_ID: F };
const ds = (label, s, files = FILES) => ({ label, sheets: s, props: PROPS, drive: { folders: [{ id: F, name: "Signed Contracts" }], files } });
const AFTER = [H,
  ["Contract - Blue Harbor Clinic", "virtual-doc-blueharbor", "2026-03-12", "Maintenance Agreement", 18, 0, "Blue Harbor Clinic", 4800, "", "Ben Okafor", "Extracted with issues: Start Date is not a date (yyyy-mm-dd)"],
  ["Contract - Lakeside Bakery", "virtual-doc-lakeside", "2026-03-02", "Supply Agreement", 31, 0, "Lakeside Bakery", 2400, "2026-03-15", "Cara Nguyen", "Unchanged"],
  ["Contract - Northwind Traders", "virtual-doc-northwind", "2026-03-10", "Service Agreement", 25, 1, "Northwind Traders", 12000, "2026-04-01", "Ana Silva", "Extracted"],
  ["Contract - Old Client", "virtual-doc-old", "2025-12-01", "Service Agreement", 40, 1, "Old Client Ltd", 9000, "2026-01-01", "Ana Silva", "Removed from folder"],
  ["Scanned contract.pdf", "virtual-file-scan", "2026-03-11", "", "", "", "", "", "", "", "Skipped: not a Google Doc"]];
const LOG = "Extracted 2, unchanged 1, removed 1, skipped 1";
const OWNER_FN = `/** Contracts and total value per account owner, for rows still in the folder, in an Owner Totals sheet. */
function writeOwnerTotals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, EXT_CONFIG.outputSheet);
  const cols = findColumns(values[0], ["Account Owner", "Contract Value", "Status"], EXT_CONFIG.outputSheet);
  const owners = new Map();
  values.slice(1).forEach(r => {
    const status = String(r[cols.Status]);
    if (status.indexOf("Extracted") !== 0 && status !== EXT_CONFIG.unchanged) return;
    const owner = String(r[cols["Account Owner"]]).trim();
    if (!owner) return;
    const o = owners.get(owner) || [0, 0];
    o[0]++;
    if (typeof r[cols["Contract Value"]] === "number") o[1] += r[cols["Contract Value"]];
    owners.set(owner, o);
  });
  const out = [["Account Owner", "Contracts", "Total Value"]].concat(Array.from(owners, ([k, o]) => [k].concat(o)).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Owner Totals");
  if (!sheet) sheet = ss.insertSheet("Owner Totals");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 18,
  difficulty: "Intermediate",
  learningMinutes: 70,
  quickVideoMinutes: 9,
  completeVideoMinutes: 20,
  description: "Read every Google Doc in a folder and turn it into one row of a sheet: document metadata (last updated, title, words, tables) plus the fields you list, found in \"Label: value\" lines or two-column tables. Unchanged documents are not read again, removed ones are flagged, and documents are never modified.",
  problem: "Signed contracts, reports and forms arrive as Google Docs. Someone copies the client, value and dates into a tracking sheet by hand, misses documents, mistypes numbers and never notices when a document is updated or removed.",
  audience: "Operations, finance and admin staff who track information that lives inside documents.",
  value: "The sheet reflects the folder: every document is listed, values are typed consistently, problems are named per document and only changed documents are read.",
  preview: "With the sample data, two contracts are read. Northwind Traders' value comes from a table row ($12,000.00 → 12000) and every field is found. Blue Harbor Clinic's start date is written \"April 15 2026\", so it is left empty with an issue. Lakeside Bakery has not changed since the last run and keeps its row; Old Client is no longer in the folder; the scanned PDF is skipped because only Google Docs can be read.",
  prerequisites: ["Project 17 (scanning documents and folders) and Project 15 (tables in Docs)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService"],
  learningObjectives: [
    "Walk a document's body element by element and read paragraphs, list items and tables.",
    "Extract labelled values from text and from table rows with one set of rules.",
    "Convert extracted text to numbers and dates, and report values that cannot be converted.",
    "Use a file's last-updated time to skip documents that have not changed.",
    "Reconcile a sheet with a folder: new, unchanged, removed and unsupported files.",
    "Write a sheet whose columns come from configuration.",
  ],
  concepts: {
    js: [
      { name: "Plain records", text: "readBody_() turns elements into simple objects so the rest of the code can be tested without Docs." },
      { name: "indexOf(\":\")", text: "Splits a line at the first colon only, so values may contain colons." },
      { name: "Object.assign()", text: "Combines metadata, field values and status into one record." },
      { name: "Comparing dates", text: "Two Date objects are compared with getTime(), not ===." },
      { name: "Dynamic columns", text: "The header is built from the Fields sheet; rowFor_() places values by header name." },
    ],
    services: [
      { name: "DocumentApp", text: "getChild(), getType(), asParagraph(), asListItem(), asTable() and getText()." },
      { name: "DriveApp", text: "Folder.getFiles(), File.getMimeType() and File.getLastUpdated()." },
      { name: "SpreadsheetApp", text: "clearContents() and one setValues() rewrite the Extracted sheet." },
    ],
    classes: [
      { name: "Element", text: "Any child of the body; getType() tells you which as…() method to call." },
      { name: "Table, TableRow, TableCell", text: "Read with getNumRows(), getRow(), getNumCells(), getCell() and getText()." },
    ],
    methods: [
      { name: "Element.getType()", returns: "ElementType", params: "none", text: "PARAGRAPH, LIST_ITEM, TABLE and so on.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/element#getType()" },
      { name: "Element.asTable()", returns: "Table", params: "none", text: "Treats the element as a table.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/element#asTable()" },
      { name: "Table.getNumRows()", returns: "Integer", params: "none", text: "Number of rows in the table.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/table#getNumRows()" },
      { name: "TableCell.getText()", returns: "String", params: "none", text: "The text of one cell.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/table-cell#getText()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "none", text: "When the file was last changed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
      { name: "Folder.getFiles()", returns: "FileIterator", params: "none", text: "Every file directly in the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFiles()" },
    ],
    mistakes: [
      "Comparing two Date objects with ===, which is only true for the same object.",
      "Ignoring tables, where many documents keep their numbers.",
      "Splitting \"Signed at: 10:30\" on every colon.",
      "Typing a label with a colon in the Fields sheet (\"Contract value:\").",
      "Opening PDFs or other files with DocumentApp, which only reads Google Docs.",
    ],
    limitations: [
      "Only Google Docs are read; PDFs, Word files and images are listed as skipped (no text recognition).",
      "Only the body is read; headers, footers, footnotes and comments are not.",
      "Nested tables and text inside drawings are not extracted.",
      "Changing the Fields sheet does not re-read unchanged documents; clear their Last Updated cell to force it.",
    ],
  },
  requirements: [
    "Read Fields (Field, Label, Type) where Type is text, number or date (text when empty).",
    "List every file directly in the source folder; files that are not Google Docs get Status \"Skipped: not a Google Doc\".",
    "Keep the previous row of a document whose Last Updated has not changed, with Status Unchanged.",
    "For other documents, write Document, Document ID, Last Updated, Title, Words, Tables and each field, found in \"Label: value\" paragraphs or list items or in table rows whose first cell is the label (case-insensitive, first match wins).",
    "Numbers lose currency signs, spaces and commas; dates must be yyyy-mm-dd. Fields not found or not convertible are left empty and listed in Status (\"Extracted with issues: …\").",
    "Keep rows for documents no longer in the folder with Status \"Removed from folder\", sort rows by Document and rewrite the sheet; never change a document.",
  ],
  entry: "extractDocuments",
  functions: [
    { name: "extractDocuments", label: "Extract content from the folder's documents", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupExtraction", label: "Create the folder, two contracts and the Fields sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Body reader, summary, field extraction, reconciliation" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for extraction and conversion" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Signed Contracts folder, two contracts and the Fields sheet" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Fields",
  outputSheet: "Extracted",
  datasets: {
    sample: ds("Sample (3 Google Docs and a PDF, 2 earlier rows)", { Fields: FIELDS, Extracted: PREV }),
    larger: ds("Larger (6 files: a changed document, fields in a list, a document with no fields)", { Fields: FIELDS, Extracted: PREV }, LARGER_FILES),
    invalid: ds("Invalid Fields sheet (Type column missing)", { Fields: FIELDS.map(r => r.slice(0, 2)), Extracted: PREV }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Extracted sheet after the run", dataset: "sample", run: "extractDocuments", table: AFTER, expect: [{ type: "sheetValues", sheet: "Extracted", values: AFTER }] },
    { label: "Execution log", dataset: "sample", run: "extractDocuments", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Fields (what to extract)", "Extracted (output, rewritten each run)"],
    values: [{ key: "EXT_CONFIG.unchanged", value: "Unchanged", note: "status of documents not read again" }, { key: "EXT_CONFIG.removed", value: "Removed from folder", note: "status of documents no longer in the folder" }],
    scriptProperties: [{ key: "SOURCE_FOLDER_ID", value: "ID of the folder to read", note: "set by setupExtraction()" }],
    folderIds: [{ key: "SOURCE_FOLDER_ID", note: "Script Property; only files directly in it are read" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Fields and history", kind: "data", highlight: "h1", input: "Fields, Extracted", output: "Field list and previous rows by ID", methods: ["getValues()", "Map"], text: "What to look for and what is already known.", errors: "Missing column in Fields: Type" },
      { id: "body", label: "Read the body", kind: "process", highlight: "h2", input: "Document body", output: "Plain records", methods: ["getChild()", "getType()", "asTable()"], text: "Paragraphs, list items and tables.", errors: "" },
      { id: "fields", label: "Extract fields", kind: "process", highlight: "h3", input: "Records, fields", output: "Values and issues", methods: ["indexOf()", "find()"], text: "Label: value or a table row.", errors: "Start Date is not a date" },
      { id: "convert", label: "Convert", kind: "validate", highlight: "h4", input: "\"$12,000.00\"", output: "12000", methods: ["replace()", "Number()"], text: "Typed values or a clear issue.", errors: "" },
      { id: "reconcile", label: "Reconcile", kind: "output", highlight: "h5", input: "Folder files, previous rows", output: "Extracted, Unchanged, Removed, Skipped", methods: ["getLastUpdated()", "getTime()"], text: "Read only what changed.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Previous rows by document ID", file: "Code.gs", start: "function readPrevious_(ss) {", end: "  return map;",
      explain: "The Extracted sheet from the last run is read into a Map keyed by Document ID. Each row becomes an object keyed by the header names, so it can be reused even if the field columns have changed since.",
      why: "The sheet itself is the memory between runs; no extra storage is needed.",
      input: "2 earlier rows", output: "Map { \"virtual-doc-lakeside\" → { Document, …, Status }, \"virtual-doc-old\" → … }",
      methods: ["Sheet.getDataRange()", "Map.prototype.set()"], concepts: ["state between runs", "records by header"],
      risks: "Keying by name instead of ID would treat a renamed document as new.",
      modify: "Also remember when each row was last extracted." },
    { id: "h2", title: "The body as plain records", file: "Code.gs", start: "function readBody_(body) {", end: "  return out;",
      explain: "Every child of the body is checked with getType(). Paragraphs and list items keep their text (paragraphs also their heading). Tables become an array of rows of cell text, read with getNumRows(), getRow(), getNumCells() and getCell(). Anything else (page breaks, rules) is ignored.",
      why: "After this step, extraction is ordinary JavaScript on arrays and objects that unit tests can build by hand.",
      input: "Northwind's body", output: "[{ PARAGRAPH TITLE \"Service Agreement\" }, …, { TABLE rows: 3 }, { LIST_ITEM … }]",
      methods: ["Body.getChild()", "Element.getType()", "Element.asTable()", "TableRow.getCell()"], concepts: ["adapters", "testability"],
      risks: "Calling asParagraph() on a table throws; check the type first.",
      modify: "Also read the document's header and footer." },
    { id: "h3", title: "Labels in text and in tables", file: "Code.gs", start: "function extractFields(elements, fields) {", end: "  return { values, issues };",
      explain: "First every possible label/value pair is collected: from text, the part before the first colon and the part after it; from tables, the first two cells of each row. Then, for each field, the first pair whose label matches (trimmed, lower case) is used and converted by type. A field with no pair, or a value that cannot be converted, is left empty and described in issues.",
      why: "People write \"Client: …\" in a paragraph, a list or a table; all three work the same way.",
      input: "Northwind records, 4 fields", output: "{ Client: \"Northwind Traders\", Contract Value: 12000, Start Date: Date, Account Owner: \"Ana Silva\" }",
      methods: ["String.prototype.indexOf()", "Array.prototype.find()", "String.prototype.toLowerCase()"], concepts: ["extraction", "first match wins"],
      risks: "Requiring more than two cells (r.length > 2) would ignore every two-column table (investigation 3).",
      modify: "Use the last match instead of the first." },
    { id: "h4", title: "Convert or report", file: "Code.gs", start: "function convertValue(text, type) {", end: "  return text;",
      explain: "Numbers: currency signs, spaces and commas are removed, and the rest must be a number; an empty string is not. Dates: only yyyy-mm-dd is accepted and becomes a Date at midnight in the script time zone. null means \"could not convert\", which the caller turns into an issue.",
      why: "A typed sheet can be summed and sorted; a clear issue is better than a wrong guess such as reading 04/05 as April or May.",
      input: "\"April 15 2026\", \"date\"", output: "null → \"Start Date is not a date (yyyy-mm-dd)\"",
      methods: ["String.prototype.replace()", "Number()", "RegExp.prototype.exec()"], concepts: ["type conversion", "strict formats"],
      risks: "Number(\"\") is 0, so without the empty check a blank value would become 0.",
      modify: "Accept \"April 15, 2026\" with a month-name pattern." },
    { id: "h5", title: "Skip what has not changed", file: "Code.gs", start: "    const before = previous.get(id);", end: "Status: EXT_CONFIG.unchanged })));",
      explain: "If the document had a row last time and its stored Last Updated is the same moment as getLastUpdated() now (compared with getTime()), the old row is reused with Status Unchanged and the document is not opened.",
      why: "Opening documents is the slow part; most documents in a folder do not change between runs.",
      input: "Lakeside, stored 2026-03-02, file 2026-03-02", output: "Previous row, Status Unchanged",
      methods: ["File.getLastUpdated()", "Date.prototype.getTime()"], concepts: ["incremental processing", "comparing dates"],
      risks: "a === b on two Date objects is false even when they hold the same time (investigation 2).",
      modify: "Re-read every document once a week regardless." },
    { id: "h6", title: "Reconcile and rewrite", file: "Code.gs", start: "  previous.forEach((record, id) => {", end: "  rows.sort(",
      explain: "IDs seen in the folder were added to a Set. Any previous row whose ID was not seen belongs to a document that was moved or deleted; it is kept with Status \"Removed from folder\" so the history is not lost. All rows are then sorted by Document and the sheet is cleared and rewritten in one call.",
      why: "The sheet always matches the folder, and nothing disappears without a trace.",
      input: "Previous: Lakeside, Old Client; seen: Northwind, Blue Harbor, Lakeside, scan", output: "Old Client · Removed from folder",
      methods: ["Set.prototype.has()", "Sheet.clearContents()", "Range.setValues()"], concepts: ["reconciliation", "rewrite versus append"],
      risks: "Dropping unseen rows would lose the record of contracts that were moved by mistake.",
      modify: "Remove rows that have been Removed for more than 90 days." },
  ],
  buildSteps: [
    { title: "Load the fields and folder", action: "Open the Data tab and click Load Sample Data. Look at the Signed Contracts folder in the Drive and Docs tab.", control: "Load Sample Data", data: "4 fields, 2 earlier rows and a folder with 3 Google Docs and a PDF.", expected: "Fields and Extracted sheets.", explain: "Where does Northwind's contract value appear?", checkpoint: { label: "Fields and folder are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Fields", rows: 5 }, { type: "fileCount", folder: "Signed Contracts", count: 4 }] } },
    { title: "Read the fields and history", action: "Read the Fields sheet and the previous Extracted rows. Click Check Step.", control: "Check Step", code: STAGE2, expected: "4 fields … · 2 earlier rows.", explain: "Configuration and memory.", checkpoint: { label: "Fields and history are read", cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "log", equals: "4 fields: Client (text), Contract Value (number), Start Date (date), Account Owner (text) · 2 earlier rows" }] }, { dataset: "invalid", run: "extractDocuments", expect: [{ type: "throws", message: "Missing column in Fields: Type" }] }] } },
    { title: "Read each document's body", action: "Write readBody_() and list what each document contains. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Northwind: 5 paragraphs, 1 list item, 1 table; the PDF is not a Google Doc.", explain: "Elements become plain records.", checkpoint: { label: "Bodies are read", cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "log", includes: ["Contract - Northwind Traders: 5 paragraphs, 1 list items, 1 tables", "Contract - Blue Harbor Clinic: 5 paragraphs, 0 list items, 0 tables", "Scanned contract.pdf: not a Google Doc"] }] }] } },
    { title: "Extract, convert and reconcile", action: "Write summarize(), extractFields() and convertValue(), and handle unchanged and removed documents. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Extracted 2, unchanged 1, removed 1, skipped 1.", explain: "Values, issues and history.", checkpoint: { label: "Documents are reconciled", cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "log", equals: LOG }, { type: "rowCount", sheet: "Extracted", rows: 3 }] }] } },
    { title: "Write the Extracted sheet", action: "Rewrite the sheet with the header and sorted rows. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Five rows; on the second run every Google Doc is Unchanged.", explain: "The sheet matches the folder.", checkpoint: { label: "Sheet written and reruns are cheap", cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "sheetValues", sheet: "Extracted", values: AFTER }] }, { dataset: "sample", runs: ["extractDocuments", "extractDocuments"], expect: [{ type: "log", equals: "Extracted 0, unchanged 3, removed 1, skipped 1" }] }] } },
  ],
  trace: `function trace(sheets) {
  const Fd = sheets.Fields || [], X = sheets.Extracted || [];
  const steps = [{ label: "Fields", detail: Fd.slice(1).map(r => r[0] + " ← \\"" + r[1] + ":\\" (" + (r[2] || "text") + ")").join(", "), state: "" }];
  steps.push({ label: "Earlier rows", detail: X.slice(1).map(r => r[0] + " (updated " + r[2] + ")").join(", ") || "none", state: (X.length ? X.length - 1 : 0) + " remembered" });
  steps.push({ label: "Each file in the folder", detail: "not a Google Doc → Skipped · same Last Updated → Unchanged · otherwise read and extract", state: "" });
  steps.push({ label: "Remembered but not in the folder", detail: "kept with Status Removed from folder", state: "" });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Extract one more field", start: "sample", predict: { question: "Add a Payment field (label Payment, text). Which rows get a value?", choices: ["Only Northwind (Monthly); Lakeside is unchanged and not re-read", "Every row", "None"], answer: "Only Northwind (Monthly); Lakeside is unchanged and not re-read" }, change: "Append Payment | Payment | text to Fields.", ops: [{ op: "appendRow", sheet: "Fields", row: ["Payment", "Payment", "text"] }], run: "extractDocuments", expected: "A Payment column; Northwind says Monthly.", expect: [{ type: "cell", sheet: "Extracted", a1: "K1", value: "Payment" }, { type: "cell", sheet: "Extracted", a1: "K4", value: "Monthly" }, { type: "cell", sheet: "Extracted", a1: "K3", value: "" }], explain: "Columns come from Fields; unchanged documents keep their old values." },
    { id: "e2", title: "Fix Blue Harbor's date", start: "sample", predict: { question: "Change the contract to \"Start date: 2026-04-15\". What is its Status?", choices: ["Extracted", "Extracted with issues", "Unchanged"], answer: "Extracted" }, change: "Edit the Blue Harbor contract.", ops: [{ op: "editDoc", doc: "Contract - Blue Harbor Clinic", find: "April 15 2026", replace: "2026-04-15" }], run: "extractDocuments", expected: "Start Date 2026-04-15, Status Extracted.", expect: [{ type: "cell", sheet: "Extracted", a1: "I2", value: "2026-04-15" }, { type: "cell", sheet: "Extracted", a1: "K2", value: "Extracted" }], explain: "Strict formats make problems visible and easy to fix." },
    { id: "e3", title: "Force a re-read", start: "sample", predict: { question: "Change Lakeside's stored Last Updated to 2026-03-01. What happens to its row?", choices: ["It is re-read; its document only has Client, so three fields are reported missing", "It stays Unchanged", "It is removed"], answer: "It is re-read; its document only has Client, so three fields are reported missing" }, change: "Set Extracted!C2 to 2026-03-01.", ops: [{ op: "setCell", sheet: "Extracted", a1: "C2", value: "2026-03-01" }], run: "extractDocuments", expected: "Lakeside · Extracted with issues: Contract Value not found; Start Date not found; Account Owner not found.", expect: [{ type: "cell", sheet: "Extracted", a1: "K3", value: "Extracted with issues: Contract Value not found; Start Date not found; Account Owner not found" }], explain: "The earlier row was richer than the current document; re-reading shows what the document really says." },
    { id: "e4", title: "Keep the value as text", start: "sample", predict: { question: "Change Contract Value's type to text. What is Northwind's value?", choices: ["$12,000.00", "12000", "Empty"], answer: "$12,000.00" }, change: "Set Fields!C3 to text.", ops: [{ op: "setCell", sheet: "Fields", a1: "C3", value: "text" }], run: "extractDocuments", expected: "$12,000.00 as written.", expect: [{ type: "cell", sheet: "Extracted", a1: "H4", value: "$12,000.00" }], explain: "Type decides conversion; text is kept as written." },
    { id: "e5", title: "Rename a label", start: "sample", predict: { question: "Change the Account Owner label to \"Owner\". What does Northwind's Status say?", choices: ["Extracted with issues: Account Owner not found", "Extracted", "Unchanged"], answer: "Extracted with issues: Account Owner not found" }, change: "Set Fields!B5 to Owner.", ops: [{ op: "setCell", sheet: "Fields", a1: "B5", value: "Owner" }], run: "extractDocuments", expected: "Account Owner is empty with an issue.", expect: [{ type: "cell", sheet: "Extracted", a1: "K4", value: "Extracted with issues: Account Owner not found" }], explain: "Labels must match the documents exactly (apart from case and spaces)." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the extractor", objective: "Follow the run for the sample data.", instructions: "Use the trace, the folder and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the log: Extracted 2…", "Read Blue Harbor's Status.", "Which Folder method lists every file?"], verify: { answers: [{ q: "How many documents are opened and read in the sample run?", accept: ["2", "two"] }, { q: "Which field of Blue Harbor could not be converted?", accept: ["Start Date", "start date", "the start date"] }, { q: "Which Folder method lists the files to read?", accept: ["getFiles", "getFiles()", "folder.getFiles"] }] }, solution: { text: "2; Start Date; Folder.getFiles()." }, explanation: "Lakeside is unchanged and the PDF is skipped, so only two documents are opened." },
    { id: "x2", kind: "modify", title: "A friendlier status", objective: "Change a configuration value.", instructions: "Show \"Up to date\" instead of Unchanged.", starter: { dataset: "sample", code: "solution" }, expected: "Lakeside · Up to date.", hints: ["Look in EXT_CONFIG.", "unchanged holds the text.", "Change it in one place."], verify: { cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "K3", value: "Up to date" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  unchanged: \"Unchanged\",", replace: "  unchanged: \"Up to date\"," }] }, explanation: "Status texts are configuration." },
    { id: "x3", kind: "build", title: "Count headings", objective: "Add a metadata column.", instructions: "Add a Headings column after Tables: the number of HEADING1–HEADING6 paragraphs (not the TITLE).", starter: { dataset: "sample", code: "solution" }, expected: "Northwind has 1 heading (Terms).", hints: ["Add \"Headings\" to EXT_CONFIG.fixedColumns after Tables.", "Count elements whose heading starts with HEADING.", "Add Headings to the record built in extractDocuments()."], verify: { cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "G1", value: "Headings" }, { type: "cell", sheet: "Extracted", a1: "G4", value: 1 }, { type: "cell", sheet: "Extracted", a1: "G2", value: 0 }] }] }, solution: { patches: [{ file: "Code.gs", find: "\"Words\", \"Tables\"],", replace: "\"Words\", \"Tables\", \"Headings\"]," }, { file: "Code.gs", find: "      Title: summary.title, Words: summary.words, Tables: summary.tables,\n", replace: "      Title: summary.title, Words: summary.words, Tables: summary.tables,\n      Headings: elements.filter(e => String(e.heading || \"\").indexOf(\"HEADING\") === 0).length,\n" }] }, explanation: "Because rows are built by header name, a new column needs only a header and a value." },
    { id: "x4", kind: "test", title: "Test an empty number", objective: "Protect the empty-value check with a unit test.", instructions: "Add a test: convertValue(\"\", \"number\") returns null. Verify runs your tests on the real code and on a version without the empty check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without the check fails.", hints: ["Copy the dates test.", "Pass an empty string.", "Expect null, not 0."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "return clean !== \"\" && !isNaN(Number(clean))", replace: "return !isNaN(Number(clean))" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches blank values becoming 0" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"dates must be written yyyy-mm-dd\"", replace: "    test_(\"an empty number is not zero\", () => {\n      assertEqual_(convertValue(\"\", \"number\"), null);\n    }),\n    test_(\"dates must be written yyyy-mm-dd\"" }] }, explanation: "\"Contract value:\" with nothing after it must be reported, not recorded as 0." },
    { id: "x5", kind: "extend", title: "Totals per account owner", objective: "Summarize extracted values.", instructions: "Add writeOwnerTotals(): an Owner Totals sheet with Account Owner, Contracts and Total Value for rows whose Status starts with Extracted or is Unchanged, sorted by owner.", starter: { dataset: "sample", code: "solution" }, expected: "After extractDocuments: Ana Silva 1 12000, Ben Okafor 1 4800, Cara Nguyen 1 2400 (Old Client is removed, so it is not counted).", hints: ["Use findColumns() on the Extracted header.", "Skip Removed and Skipped rows.", "Only add numbers to the total."], verify: { cases: [{ dataset: "sample", runs: ["extractDocuments", "writeOwnerTotals"], expect: [{ type: "sheetValues", sheet: "Owner Totals", values: [["Account Owner", "Contracts", "Total Value"], ["Ana Silva", 1, 12000], ["Ben Okafor", 1, 4800], ["Cara Nguyen", 1, 2400]] }] }] }, solution: { patches: [{ file: "Code.gs", append: OWNER_FN }] }, explanation: "Typed values make totals possible; text like \"$12,000.00\" could not be added." },
  ],
  investigations: [
    { id: "d1", title: "Contract values are never found", scenario: "Someone tidied the Fields sheet. Now every new contract says \"Contract Value not found\", even Northwind, which clearly has one.", start: "sample", ops: [{ op: "setCell", sheet: "Fields", a1: "B3", value: "Contract value:" }], expected: "Northwind · Contract Value 12000.", actual: "Ran without an error, but Status says \"Extracted with issues: Contract Value not found\".", symptoms: ["Only Contract Value is affected", "The label looks right", "Other fields are found"], objective: "Find why labelled contract values are never read from the documents.", hints: ["Look closely at Fields!B3.", "What does the extractor compare the label with?", "The colon is not part of the label."], cause: { question: "What is the cause?", options: ["The label was typed with a colon, but the text before the colon is \"Contract value\" without one", "The contract has no value", "Numbers cannot be extracted from tables", "The type is wrong"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Fields", a1: "B3", value: "Contract value" }, { op: "setCell", sheet: "Extracted", a1: "C4", value: "" }] }, verify: { cases: [{ useCurrentState: true, run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "H4", value: 12000 }] }] }, explanation: "Labels are compared without the colon. Clearing Northwind's Last Updated (C4) forces it to be read again, because an unchanged document is not re-read when Fields changes.", prevention: "Add a note to the Label header, or strip a trailing colon in readFields()." },
    { id: "d2", title: "Lakeside lost its values", scenario: "Nobody touched the Lakeside contract, but after the run its row shows issues and empty values instead of the figures from last time.", start: "sample", patches: [{ file: "Code.gs", find: "before[\"Last Updated\"].getTime() === file.getLastUpdated().getTime()", replace: "before[\"Last Updated\"] === file.getLastUpdated()" }], expected: "Lakeside · Unchanged.", actual: "Ran without an error, but Lakeside is re-read and says \"Extracted with issues: …\".", symptoms: ["Every Google Doc is re-read every run", "The log never shows unchanged", "Dates look identical in the sheet"], objective: "Find why a document that has not changed since the last run is read again instead of skipped.", hints: ["Compare C3 with the file's last updated date.", "What does === compare for objects?", "Compare the numbers inside the dates."], cause: { question: "What is the cause?", options: ["Two Date objects are compared with ===, which is only true for the same object, so no document is ever unchanged", "Lakeside was edited", "Last Updated is stored as text", "The ID changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "K3", value: "Unchanged" }] }] }, explanation: "Compare dates with getTime(): equal moments give equal numbers.", prevention: "Run twice in a test and expect unchanged documents (test t6)." },
    { id: "d3", title: "Values in tables are ignored", scenario: "Northwind's contract value is in a table. The run says it was not found.", start: "sample", patches: [{ file: "Code.gs", find: "if (r.length >= 2) pairs.push([r[0], r[1]]);", replace: "if (r.length > 2) pairs.push([r[0], r[1]]);" }], expected: "Contract Value 12000.", actual: "Ran without an error, but Status says \"Extracted with issues: Contract Value not found\".", symptoms: ["Values in paragraphs are found", "Values in two-column tables are not", "Blue Harbor (no table) is unaffected"], objective: "Find why values written in document tables are not extracted.", hints: ["Where is Northwind's value?", "How many cells does each table row have?", "Read the table part of extractFields()."], cause: { question: "What is the cause?", options: ["Rows must have more than two cells, so every two-column row is skipped", "Tables cannot be read", "The table has a header", "Currency signs break numbers"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "H4", value: 12000 }] }] }, explanation: "A label and a value need at least two cells: >= 2.", prevention: "Keep a two-column table in the test data (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does readBody_() turn elements into plain records first?", options: ["So extraction can be tested with hand-made records, without opening documents", "Docs elements cannot be read twice", "Records use less memory", "Apps Script requires it"], answer: 0, explain: "The unit tests build records directly.", misconception: "Separating reading from logic makes both simpler.", codeRef: "h2", concept: "Testability" },
    { id: "q2", category: "concept", type: "mc", q: "Why are rows for removed documents kept instead of deleted?", options: ["So the history of a contract is not lost when its file is moved or deleted", "Sheets cannot delete rows", "To make the sheet longer", "Drive requires it"], answer: 0, explain: "Removed from folder is a status, not a deletion.", misconception: "Reconciliation reports differences; it does not erase them.", codeRef: "h6", concept: "Reconciliation" },
    { id: "q3", category: "method", type: "mc", q: "What should you call before el.asTable()?", options: ["el.getType(), to be sure it is a TABLE", "el.getText()", "el.getParent()", "Nothing; asTable() works on any element"], answer: 0, explain: "as…() on the wrong type throws.", misconception: "Check, then convert.", codeRef: "h2", concept: "Element types" },
    { id: "q4", category: "method", type: "mc", q: "What does file.getLastUpdated() return?", options: ["A Date with the time the file was last changed", "A string", "The number of edits", "The editor's email"], answer: 0, explain: "Compare it with getTime().", misconception: "It is a Date object.", codeRef: "h5", concept: "Metadata" },
    { id: "q5", category: "prediction", type: "predict", q: "What does convertValue(\"€ 4,800.50\", \"number\") return?", answer: "4800.5", accept: ["4800.5", "4800.50"], explain: "Symbols, spaces and commas are removed.", misconception: "Formatting characters are not part of the number.", codeRef: "h4", concept: "Conversion" },
    { id: "q6", category: "prediction", type: "predict", q: "On the second run of the sample data, how many documents are opened?", answer: "0", accept: ["0", "zero", "none"], explain: "All three Google Docs are unchanged.", misconception: "Incremental runs only read changes.", codeRef: "h5", concept: "Incremental processing" },
    { id: "q7", category: "debugging", type: "error", q: "Every run re-reads every document. What do you check first?", options: ["How the stored and current Last Updated dates are compared", "The Fields sheet", "The folder ID", "The title"], answer: 0, explain: "=== on Date objects is always false (investigation 2).", misconception: "Equal-looking dates are different objects.", codeRef: "h5", concept: "Comparing dates" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the Extracted sheet rewritten in full rather than appended to?", options: ["Columns come from Fields and rows must match the current folder, so a full rewrite is simplest and consistent", "Appending is not possible", "It is faster to append", "To delete history"], answer: 0, explain: "Previous rows are carried into the rewrite.", misconception: "Rewrite does not mean losing data here.", codeRef: "h6", concept: "Rewrite versus append" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that reads a table cell's text: row.getCell(c).____()", answer: "getText", accept: ["gettext", "getText"], explain: "TableCell.getText().", misconception: "getValue() is a Sheets method.", codeRef: "h2", concept: "Tables" },
    { id: "q10", category: "transfer", type: "short", q: "Which other documents could be turned into rows the same way?", answer: "Job applications, inspection reports, purchase requests, lesson plans, incident forms, supplier questionnaires.", rubric: ["Names a document type", "Names the fields", "Names what the sheet is used for"], explain: "Labelled documents are data waiting to be extracted.", misconception: "Consistent labels in a template make extraction reliable.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Document extractor", focus: "how fields are found in text and tables and how unchanged documents are skipped",
    planVars: { DOCUMENT: "signed contracts in a Drive folder" },
    planTask: "I want a Google Apps Script that reads {{DOCUMENT}} and writes one row per document with metadata and labelled fields, skipping documents that have not changed.",
    modifyVars: { FEATURES: "Read headers and footers; accept month-name dates; strip a trailing colon from labels" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A smarter extractor", modifyWhen: "When documents vary more than the sample.",
    symptom: "Every run re-reads every document and unchanged rows lose their values",
    constraints: "Never change, move or share a document; keep rows for removed documents; only Google Docs are read",
  }),
  tests: [
    { id: "t1", name: "Extracted sheet after the run", kind: "local", dataset: "sample", run: "extractDocuments", expect: [{ type: "sheetValues", sheet: "Extracted", values: AFTER }], explain: "Metadata, fields, statuses and sort order." },
    { id: "t2", name: "A value in a table is found and converted", kind: "local", dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "H4", value: 12000 }, { type: "cell", sheet: "Extracted", a1: "F4", value: 1 }], explain: "Two-column table rows." },
    { id: "t3", name: "A value that cannot be converted is reported", kind: "local", dataset: "sample", run: "extractDocuments", expect: [{ type: "cell", sheet: "Extracted", a1: "I2", value: "" }, { type: "cell", sheet: "Extracted", a1: "K2", value: "Extracted with issues: Start Date is not a date (yyyy-mm-dd)" }], explain: "Strict dates." },
    { id: "t4", name: "Log counts", kind: "local", dataset: "sample", run: "extractDocuments", expect: [{ type: "log", equals: LOG }], explain: "Extracted, unchanged, removed, skipped." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "extractDocuments", expect: [{ type: "throws", message: "Missing column in Fields: Type" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice reads nothing new", kind: "local", dataset: "sample", runs: ["extractDocuments", "extractDocuments"], expect: [{ type: "log", equals: "Extracted 0, unchanged 3, removed 1, skipped 1" }, { type: "cell", sheet: "Extracted", a1: "H4", value: 12000 }], explain: "Incremental and stable." },
    { id: "t7", name: "No document is modified", kind: "local", dataset: "sample", run: "extractDocuments", expect: [{ type: "docUnchanged", doc: "Contract - Northwind Traders" }, { type: "docUnchanged", doc: "Contract - Blue Harbor Clinic" }, { type: "fileCount", folder: "Signed Contracts", count: 4 }], explain: "Read-only." },
    { id: "t8", name: "Larger data: a changed document, fields in a list, a document with no fields", kind: "local", dataset: "larger", run: "extractDocuments", expect: [{ type: "log", equals: "Extracted 5, unchanged 0, removed 1, skipped 1" }, { type: "cell", sheet: "Extracted", a1: "H3", value: 1200.5 }, { type: "cell", sheet: "Extracted", a1: "H4", value: 2650 }, { type: "cell", sheet: "Extracted", a1: "K7", value: "Extracted with issues: Client not found; Contract Value not found; Start Date not found; Account Owner not found" }], explain: "Updated documents are re-read; list items work like paragraphs." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupExtraction", "setupExtraction"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Signed Contracts", mime: "doc", count: 2 }, { type: "rowCount", sheet: "Fields", rows: 5 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Drive: edit a document and rerun", kind: "manual", manual: "Install the script, run setupExtraction and extractDocuments, then edit the Blue Harbor contract (change the value) and run extractDocuments again. Confirm only Blue Harbor is re-read and its new value appears.", explain: "Real last-updated times can only be checked in Drive." },
  ],
  extension: {
    title: "Renewal reminders sheet",
    brief: "Add an End Date field and build a Renewals sheet listing contracts that end within 60 days, with days remaining.",
    requirements: ["End Date is extracted like Start Date.", "Renewals lists Document, Client, End Date and Days Left for contracts ending in the next 60 days.", "Rows are sorted by End Date.", "Removed and skipped documents are not listed."],
    acceptance: ["With the simulated clock (March 16, 2026), a contract ending 2026-04-30 shows 45 days left.", "A contract ending in 2027 is not listed.", "All existing tests still pass."],
    hints: ["Add a row to Fields.", "Days left = Math.round((end − today) / 86400000).", "Build the sheet after extractDocuments()."],
  },
  reflection: ["Which information in your documents is copied into sheets by hand today?", "What labels would make your documents easier to extract?", "How should unreadable values be handled in your process?", "Who should be told when a document disappears from the folder?", "What should never be extracted into a shared sheet?"],
  reliability: {
    runTwice: "Unchanged documents are not read again and their rows are kept (test t6).",
    missingData: "Missing Fields columns or the folder property stop the run. Missing or unconvertible values are left empty and listed in Status; files that are not Google Docs are skipped.",
    serviceFails: "If a document cannot be opened, the run stops with Apps Script's error; fix the access or move the file out of the folder, then run again (earlier rows are still in the sheet).",
    permissions: "Spreadsheets, Google Docs and Google Drive access, used read-only for documents. It never changes, moves, shares or deletes a document.",
    resources: "Rewrites the Extracted sheet. Creates nothing in Drive.",
    recovery: "Fix the document or the Fields sheet; to force a re-read of a document, clear its Last Updated cell.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupExtraction() once: it creates a Signed Contracts folder with two sample contracts and the Fields sheet. The folder ID is saved in Script Properties.",
    run: "extractDocuments",
    verify: "An Extracted sheet appears with one row per contract, typed values and Status Extracted.",
    troubleshoot: [
      { problem: "A field is never found", fix: "The Label must match the text before the colon in the documents, without the colon." },
      { problem: "A document is not re-read after you changed Fields", fix: "Clear its Last Updated cell; unchanged documents are skipped on purpose." },
      { problem: "Status says Skipped: not a Google Doc", fix: "Convert the file to Google Docs (File → Save as Google Docs) or keep it out of the folder." },
    ],
    reset: "Delete the Extracted sheet to start again. The script never changes documents.",
    resourceIds: "setupExtraction() creates the Signed Contracts folder and saves its ID in Script Properties. You can paste the ID of your own folder instead.",
  }),
  recording: {
    hook: "In this lesson we'll build an extractor in Google Apps Script that turns a folder of Google Docs into a clean, typed sheet, and only reads what changed.",
    objectives: ["Read paragraphs, lists and tables", "Extract labelled values", "Convert and report values", "Skip unchanged documents"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copying values out of documents by hand.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the folder", show: "Drive and Docs tab.", click: "Contract - Northwind Traders", type: "", highlight: "", explain: "A value in a table, others in paragraphs.", expected: "Document preview.", action: { tab: "run", sheet: "@drive" } },
      { title: "Show the fields", show: "Fields sheet.", click: "Data tab → Fields", type: "", highlight: "", explain: "Labels and types.", expected: "Four fields.", action: { tab: "data", sheet: "Fields" } },
      { title: "Reading the body", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Elements become plain records.", expected: "readBody_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h5", explain: "Ask: which documents will be opened?", expected: "The rules in order.", action: { tab: "code", highlight: "h5", trace: true } },
      { title: "Extraction", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Text and tables, first match wins.", expected: "extractFields highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Read each Status.", expected: "Extracted, Unchanged, Removed, Skipped.", action: { tab: "run", run: "extractDocuments", sheet: "Extracted" } },
      { title: "Unchanged documents", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "getTime() comparison.", expected: "The skip highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Change a field", show: "Experiment 1.", click: "Experiments → Extract one more field", type: "", highlight: "", explain: "Columns come from configuration.", expected: "A Payment column.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A smarter extractor", type: "", highlight: "", explain: "Headers, footers and date formats.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an extractor that turns documents into data you can sort, sum and trust, while leaving the documents untouched. Adapt the fields to your own documents.",
    optional: "Show investigation 2: why === never finds two equal dates.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupExtraction and complete the authorization (Sheets, Docs and Drive).", "Open the Signed Contracts folder and show one contract.", "Run extractDocuments.", "Show the Extracted sheet.", "Edit one contract's value in Google Docs.", "Run extractDocuments again and show that only that contract changed."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Extract Data from Google Docs into Google Sheets",
    alt: "Turn a Folder of Google Docs into a Spreadsheet with Apps Script",
    thumbnail: "A contract document with highlighted labels flowing into a sheet, text \"Documents in, data out\".",
    chapters: ["Copying from documents", "Fields and folder", "Reading the body", "Labels in text and tables", "Converting values", "Unchanged documents", "Removed and skipped files", "Writing the sheet", "Debug equal dates", "Extend with AI"],
  },
  officialReferences: [
    { label: "Element.getType()", url: "https://developers.google.com/apps-script/reference/document/element#getType()" },
    { label: "Table class", url: "https://developers.google.com/apps-script/reference/document/table" },
    { label: "File.getLastUpdated()", url: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
    { label: "Folder.getFiles()", url: "https://developers.google.com/apps-script/reference/drive/folder#getFiles()" },
  ],
  glossary: [
    ["Extraction", "Copying specific values out of a document into structured data."],
    ["Label", "The text before a colon that names a value, such as Client."],
    ["Metadata", "Information about a file rather than its content, such as when it was updated."],
    ["Incremental", "Processing only what changed since the last run."],
    ["Reconcile", "Compare two lists and report what is new, unchanged or missing."],
    ["Type conversion", "Turning text such as \"$12,000.00\" into a number."],
    ["Record", "A plain object with named values."],
    ["Unsupported file", "A file the script cannot read, such as a PDF for DocumentApp."],
  ],
};
