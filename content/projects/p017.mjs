// Project 17 — Document Template Management System. Authored lesson content.
// Source code lives in collections/02-document-automation/project-017-document-template-management/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-017-document-template-management/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p017 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  const sheet = ss.getSheetByName(TPL_CONFIG.librarySheet);\n", "setValues(newRows);\n  }\n");
const STAGE4 = swap(SRC, WRITE_BACK, "");
const MAIN = between(SRC, "function auditTemplates() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function auditTemplates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, TPL_CONFIG.librarySheet);
  findColumns(values[0], TPL_CONFIG.libraryColumns, TPL_CONFIG.librarySheet);
  const required = readRequired(readTable_(ss, TPL_CONFIG.categoriesSheet));
  console.log((values.length - 1) + " templates · categories: " + Array.from(required.keys()).join(", "));
}
`);
const STAGE3 = swap(SRC, MAIN, `function auditTemplates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, TPL_CONFIG.librarySheet);
  const cols = findColumns(values[0], TPL_CONFIG.libraryColumns, TPL_CONFIG.librarySheet);
  const required = readRequired(readTable_(ss, TPL_CONFIG.categoriesSheet));
  values.slice(1).forEach(row => {
    const id = String(row[cols["Document ID"]]).trim();
    if (!id || row[cols.Status] === TPL_CONFIG.retiredStatus) return;
    const scan = scanDocument_(id);
    const issues = templateIssues(scan, required.get(String(row[cols.Category]).trim()));
    console.log(row[cols.Name] + ": " + (scan ? scan.names.join(", ") : "-") + " · " + (issues.length ? issues.join("; ") : TPL_CONFIG.okText));
  });
}
`);

const HEAD = ["Name", "Category", "Document ID", "Status", "Placeholders", "Issues", "Last Checked"];
const LIB = [HEAD,
  ["Welcome Letter", "Letters", "virtual-template-welcome", "Active", "", "", ""],
  ["Invoice", "Invoices", "virtual-template-invoice", "Active", "", "", ""],
  ["Proposal - Standard", "Proposals", "virtual-template-proposal", "Active", "", "", ""],
  ["Old Letter 2024", "Letters", "virtual-template-old", "Retired", "Name", "OK", "2025-11-03"],
  ["Certificate", "Certificates", "virtual-template-deleted", "Active", "", "", ""]];
const CATS = [["Category", "Required"], ["Letters", "Name; Date"], ["Invoices", "Client; ITEMS; Total"], ["Proposals", "Client; SERVICES; PRICING"], ["Certificates", "Name; Course"]];
const LARGER = LIB.concat([
  ["", "", "", "", "", "", ""],
  ["Welcome Letter (copy)", "Letters", "virtual-template-welcome", "Active", "", "", ""],
  ["Brochure", "Marketing", "virtual-template-brochure", "Active", "", "", ""]]);
const F = "virtual-folder-templates";
const FILES = [
  { id: "virtual-template-welcome", name: "Welcome Letter", parent: F, doc: "! Welcome, {{Name}}\nYour first day is {{Date}}.\nYour manager is {{ Manager }}." },
  { id: "virtual-template-invoice", name: "Invoice", parent: F, doc: "! Invoice {{Invoice Number}}\nBill to: {{Client}}\n{{ITEMS}}\nThank you for your business, {{Client}}." },
  { id: "virtual-template-proposal", name: "Proposal - Standard", parent: F, doc: "! Proposal for {Client}}\n# Services\n{{SERVICES}}\n# Investment\n{{PRICING}}" },
  { id: "virtual-template-old", name: "Old Letter 2024", parent: F, doc: "! Dear {{Name}}" },
  { id: "virtual-template-notes", name: "Meeting Notes Template", parent: F, doc: "! Notes for {{Meeting}}\nDate: {{Date}}" }];
const PROPS = { TEMPLATES_FOLDER_ID: F };
const ds = (label, s, files = FILES) => ({ label, sheets: s, props: PROPS, drive: { folders: [{ id: F, name: "Templates" }], files } });
const AFTER = [HEAD,
  ["Welcome Letter", "Letters", "virtual-template-welcome", "Active", "Name, Date, Manager", "OK", "2026-03-16"],
  ["Invoice", "Invoices", "virtual-template-invoice", "Active", "Invoice Number, Client, ITEMS", "missing {{Total}}", "2026-03-16"],
  ["Proposal - Standard", "Proposals", "virtual-template-proposal", "Active", "SERVICES, PRICING", "missing {{Client}}; unbalanced braces", "2026-03-16"],
  ["Old Letter 2024", "Letters", "virtual-template-old", "Retired", "Name", "OK", "2025-11-03"],
  ["Certificate", "Certificates", "virtual-template-deleted", "Active", "", "document not found", "2026-03-16"],
  ["Meeting Notes Template", "", "virtual-template-notes", "Needs review", "Meeting, Date", "not registered", "2026-03-16"]];
const LOG = "Checked 4, with issues 3, retired 1, unregistered 1";
const SUMMARY_FN = `/** Active, with-issues and retired templates per category, in a Category Summary sheet. */
function writeCategorySummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, TPL_CONFIG.librarySheet);
  const cols = findColumns(values[0], TPL_CONFIG.libraryColumns, TPL_CONFIG.librarySheet);
  const byCategory = new Map();
  values.slice(1).forEach(row => {
    const category = String(row[cols.Category]).trim();
    if (!category) return;
    const c = byCategory.get(category) || [0, 0, 0];
    if (row[cols.Status] === TPL_CONFIG.retiredStatus) {
      c[2]++;
    } else {
      c[0]++;
      const issues = String(row[cols.Issues]);
      if (issues && issues !== TPL_CONFIG.okText) c[1]++;
    }
    byCategory.set(category, c);
  });
  const rows = Array.from(byCategory, ([category, c]) => [category].concat(c)).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Category Summary");
  if (!sheet) sheet = ss.insertSheet("Category Summary");
  sheet.clearContents();
  const out = [["Category", "Active", "With issues", "Retired"]].concat(rows);
  sheet.getRange(1, 1, out.length, 4).setValues(out);
}`;

export default {
  number: 17,
  difficulty: "Intermediate",
  learningMinutes: 65,
  quickVideoMinutes: 8,
  completeVideoMinutes: 19,
  description: "Keep a library of reusable Google Docs templates healthy: list the placeholders in every registered template, check the ones its category requires, catch broken braces and deleted documents, and find templates in the Templates folder that nobody registered, without changing any template.",
  problem: "Over time a team collects dozens of templates. Some lose a placeholder after an edit, some have a typo such as {Client}}, some were deleted but are still referenced, and new ones are added to the folder without anyone knowing what they are for. Generators then fail or produce documents with {{gaps}}.",
  audience: "Operations teams, document owners and anyone who maintains templates for other scripts.",
  value: "One sheet shows every template, what it contains and what is wrong with it, so problems are fixed before a generator uses a broken template.",
  preview: "With the sample data, four active templates are checked. Welcome Letter is OK. Invoice is missing {{Total}}. Proposal - Standard has {Client}} instead of {{Client}}, so Client is missing and the braces are unbalanced. Certificate points to a document that no longer exists. Old Letter 2024 is retired and left alone, and Meeting Notes Template, found in the folder but not in the library, is added for review.",
  prerequisites: ["Project 11 (placeholders) and Project 13 (Drive folders and iterators)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Extract every {{placeholder}} from a document with a global regular expression.",
    "Compare the placeholders found with the ones a category requires.",
    "Detect unbalanced braces and documents that can no longer be opened.",
    "List the Google Docs in a folder and find the ones missing from a register.",
    "Use a Set to detect duplicate registrations.",
    "Audit resources read-only: report problems without changing them.",
  ],
  concepts: {
    js: [
      { name: "RegExp with the g flag", text: "re.exec() in a loop returns each match in turn until null." },
      { name: "Capturing groups", text: "m[1] is the name inside the braces without the spaces." },
      { name: "Set", text: "registered remembers every ID seen; has() finds duplicates." },
      { name: "try/catch", text: "scanDocument_() turns \"cannot open\" into null instead of stopping the run." },
      { name: "String.match() with g", text: "Counts every {{ and every }}." },
    ],
    services: [
      { name: "DriveApp", text: "Folder.getFilesByType(MimeType.GOOGLE_DOCS) lists only Google Docs." },
      { name: "DocumentApp", text: "openById() and Body.getText() read a template without changing it." },
      { name: "Utilities", text: "formatDate() gives today's date in the spreadsheet's time zone." },
    ],
    classes: [
      { name: "FileIterator", text: "Returned by getFilesByType(); read with hasNext() and next()." },
      { name: "Set", text: "A JavaScript collection of unique values." },
    ],
    methods: [
      { name: "Folder.getFilesByType(mimeType)", returns: "FileIterator", params: "String", text: "Files of one type in the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByType(String)" },
      { name: "DocumentApp.openById(id)", returns: "Document", params: "String", text: "Opens a document; throws if it is missing or not shared with you.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document-app#openById(String)" },
      { name: "Body.getText()", returns: "String", params: "none", text: "All text of the body, one paragraph per line.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#getText()" },
      { name: "File.getId()", returns: "String", params: "none", text: "The ID compared with the library.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getId()" },
      { name: "RegExp.prototype.exec(text)", returns: "Array or null", params: "String", text: "Next match of a global regular expression.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec" },
      { name: "Set.prototype.has(value)", returns: "Boolean", params: "any", text: "True if the ID was seen before.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/has" },
    ],
    mistakes: [
      "Pasting a document URL into Document ID instead of the ID.",
      "Splitting the required list without trimming, so \" Date\" never matches.",
      "Forgetting the g flag, so exec() keeps returning the first match forever.",
      "Registering retired IDs too late, so retired templates look unregistered.",
      "Letting one missing document stop the whole audit.",
    ],
    limitations: [
      "Only the body is scanned; placeholders in headers and footers are not listed.",
      "A placeholder written {{ Manager }} is listed as Manager, but generators that search for {{Manager}} will not find it; see exercise 3 for a related check.",
      "Only files directly in the Templates folder are compared; subfolders are not searched.",
      "The audit never fixes templates; people do, because only they know the intended wording.",
    ],
  },
  requirements: [
    "Read Template Library (Name, Category, Document ID, Status, Placeholders, Issues, Last Checked) and Categories (Category, Required).",
    "Leave blank rows and Retired templates unchanged, but count retired IDs as registered.",
    "For every other template, list its placeholders in order of first appearance, without duplicates.",
    "Report issues in this order: document not found, unknown category or missing {{required}} placeholders, unbalanced braces, registered twice; write OK when there are none.",
    "Write Placeholders, Issues and Last Checked (today) in one setValues().",
    "Append every Google Doc in the Templates folder that is not registered, with Status Needs review and Issues not registered, sorted by name. Never change, move or share a template.",
  ],
  entry: "auditTemplates",
  functions: [
    { name: "auditTemplates", label: "Audit the template library", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTemplateLibrary", label: "Create the folder, sample templates and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Placeholder scan, required checks, unregistered templates" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for scanning and issues" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Templates folder, two templates and the sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Template Library",
  outputSheet: "Template Library",
  datasets: {
    sample: ds("Sample (5 registered templates, 1 unregistered)", { "Template Library": LIB, Categories: CATS }),
    larger: ds("Larger (blank row, a duplicate registration, an unknown category)", { "Template Library": LARGER, Categories: CATS }, FILES.concat([{ id: "virtual-template-brochure", name: "Brochure", parent: F, doc: "! {{Product}}\n{{Tagline}}" }])),
    invalid: ds("Invalid Categories sheet (Required column missing)", { "Template Library": LIB, Categories: CATS.map(r => r.slice(0, 1)) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Template Library after the audit", dataset: "sample", run: "auditTemplates", table: AFTER, expect: [{ type: "sheetValues", sheet: "Template Library", values: AFTER }] },
    { label: "Execution log", dataset: "sample", run: "auditTemplates", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Template Library (register and audit results)", "Categories (required placeholders per category)"],
    values: [{ key: "TPL_CONFIG.retiredStatus", value: "Retired", note: "rows left unchanged" }, { key: "TPL_CONFIG.newStatus", value: "Needs review", note: "status of unregistered templates" }, { key: "TPL_CONFIG.okText", value: "OK", note: "Issues text when nothing is wrong" }],
    scriptProperties: [{ key: "TEMPLATES_FOLDER_ID", value: "ID of the Templates folder", note: "set by setupTemplateLibrary()" }],
    folderIds: [{ key: "TEMPLATES_FOLDER_ID", note: "Script Property; only Google Docs directly in it are compared" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Library and rules", kind: "data", highlight: "h1", input: "Template Library, Categories", output: "Rows and required lists", methods: ["getValues()", "Map"], text: "Each category lists what it needs.", errors: "Missing column in Categories: Required" },
      { id: "scan", label: "Scan", kind: "process", highlight: "h2", input: "Document text", output: "{ names, balanced }", methods: ["RegExp.exec()", "String.match()"], text: "Every {{name}}, once.", errors: "unbalanced braces" },
      { id: "issues", label: "Issues", kind: "validate", highlight: "h3", input: "Scan, required list", output: "List of issues", methods: ["filter()"], text: "Compare found with required.", errors: "missing {{Total}}" },
      { id: "folder", label: "Unregistered", kind: "process", highlight: "h5", input: "Templates folder, registered IDs", output: "New rows", methods: ["getFilesByType()", "Set.has()"], text: "Files nobody registered.", errors: "" },
      { id: "write", label: "Register", kind: "output", highlight: "h6", input: "Results", output: "Updated and appended rows", methods: ["setValues()", "getLastRow()"], text: "Report; never modify templates.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Required placeholders per category", file: "Code.gs", start: "function readRequired(values) {", end: "  return map;",
      explain: "Each Categories row lists the placeholders every template in that category must contain, separated by semicolons or commas. They are split, trimmed and stored in a Map by category name.",
      why: "Generators depend on these placeholders; listing them once lets the audit check every template the same way.",
      input: "[\"Invoices\", \"Client; ITEMS; Total\"]", output: "Map { \"Invoices\" → [\"Client\", \"ITEMS\", \"Total\"] }",
      methods: ["String.prototype.split()", "String.prototype.trim()", "Map.prototype.set()"], concepts: ["rules as data"],
      risks: "Without trim(), \" ITEMS\" never matches ITEMS (investigation 2).",
      modify: "Add an Optional column for placeholders that are allowed but not required." },
    { id: "h2", title: "Find every placeholder", file: "Code.gs", start: "function scanPlaceholders(text) {", end: "  return { names, balanced: opens === closes };",
      explain: "The regular expression matches {{, optional spaces, a name without braces (captured), optional spaces and }}. With the g flag, each exec() call continues after the previous match and returns null at the end. Names are added once, in order of first appearance. Separately, every {{ and every }} is counted; a different number means a brace is missing somewhere.",
      why: "A template's placeholders are its contract with the script that fills it.",
      input: "\"! Proposal for {Client}}\\n{{SERVICES}}\\n{{PRICING}}\"", output: "{ names: [\"SERVICES\", \"PRICING\"], balanced: false }",
      methods: ["RegExp.prototype.exec()", "String.prototype.match()", "Array.prototype.indexOf()"], concepts: ["regular expressions", "global matching"],
      risks: "Without the g flag, exec() returns the first match every time and the loop never ends.",
      modify: "Also list placeholders that use single braces, such as {Name}." },
    { id: "h3", title: "Turn a scan into issues", file: "Code.gs", start: "function templateIssues(scan, required) {", end: "  return issues;",
      explain: "A null scan means the document could not be opened: that is the only issue reported. An unknown category is reported instead of missing placeholders, because nothing is known about what it requires. Otherwise every required name not in scan.names becomes \"missing {{name}}\". Unbalanced braces come last.",
      why: "Issues in a fixed order are easy to read and to test.",
      input: "names [Invoice Number, Client, ITEMS], required [Client, ITEMS, Total]", output: "[\"missing {{Total}}\"]",
      methods: ["Array.prototype.filter()", "Array.prototype.forEach()"], concepts: ["validation", "pure functions"],
      risks: "Checking required placeholders when the document is missing would list every one as missing and hide the real problem.",
      modify: "Report placeholders that are not required by the category as \"extra\"." },
    { id: "h4", title: "Read without stopping", file: "Code.gs", start: "function scanDocument_(id) {", end: "    return null;",
      explain: "DocumentApp.openById() throws when the ID is wrong, the document was deleted or it is not shared with you. The catch turns that into null, so the audit records \"document not found\" for that row and continues with the next one.",
      why: "An audit must report every problem, not stop at the first.",
      input: "\"virtual-template-deleted\"", output: "null, so the row is reported as document not found",
      methods: ["DocumentApp.openById()", "Body.getText()"], concepts: ["error handling", "audits"],
      risks: "Catching every error hides other causes too; the Issues text says \"not found\" because that is by far the most common one.",
      modify: "Record the error message in a Notes column." },
    { id: "h5", title: "Find unregistered templates", file: "Code.gs", start: "function findUnregistered_(folder, registered, today) {", end: "  return rows.sort(",
      explain: "getFilesByType(MimeType.GOOGLE_DOCS) lists only Google Docs in the Templates folder. Any whose ID is not in the registered Set becomes a new row with Status Needs review, its placeholders and Issues \"not registered\". Rows are sorted by name so the result does not depend on Drive's order.",
      why: "Templates added straight to the folder are found and described instead of being forgotten.",
      input: "5 Google Docs, 4 registered IDs (one retired)", output: "[[\"Meeting Notes Template\", \"\", …, \"Needs review\", \"Meeting, Date\", \"not registered\", today]]",
      methods: ["Folder.getFilesByType()", "FileIterator.next()", "Set.prototype.has()"], concepts: ["reconciliation", "iterators"],
      risks: "If retired IDs were not added to the Set, retired templates would reappear as unregistered (investigation 3).",
      modify: "Also look one level down, in subfolders of Templates." },
    { id: "h6", title: "Duplicates and retired rows", file: "Code.gs", start: "    const duplicate = registered.has(id);", end: "out.push(keep); continue; }",
      explain: "Before anything else, the row's ID is checked against the Set (a second registration is a duplicate) and added to it. Only then are retired rows skipped, so retired IDs still count as registered. Retired rows keep their earlier Placeholders, Issues and Last Checked.",
      why: "Order matters: the Set must know about every registered ID, active or not.",
      input: "Old Letter 2024, Retired", output: "Unchanged row; its ID is registered",
      methods: ["Set.prototype.has()", "Set.prototype.add()"], concepts: ["sets", "statement order"],
      risks: "Moving registered.add() below the retired check makes retired templates look unregistered.",
      modify: "Report Retired rows whose document no longer exists." },
  ],
  buildSteps: [
    { title: "Load the library", action: "Open the Data tab and click Load Sample Data. Look at the Templates folder in the Drive and Docs tab.", control: "Load Sample Data", data: "5 registered templates, 4 categories and a Templates folder with 5 Google Docs.", expected: "Template Library and Categories sheets.", explain: "Which document is in the folder but not in the library?", checkpoint: { label: "Library and folder are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Template Library", rows: 6 }, { type: "fileCount", folder: "Templates", mime: "doc", count: 5 }] } },
    { title: "Read the library and rules", action: "Read Template Library and the required placeholders. Click Check Step.", control: "Check Step", code: STAGE2, expected: "5 templates · categories: Letters, Invoices, Proposals, Certificates.", explain: "Rules live in a sheet.", checkpoint: { label: "Library and rules are read", cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "log", equals: "5 templates · categories: Letters, Invoices, Proposals, Certificates" }] }, { dataset: "invalid", run: "auditTemplates", expect: [{ type: "throws", message: "Missing column in Categories: Required" }] }] } },
    { title: "Scan templates for issues", action: "Write scanPlaceholders() and templateIssues(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "One line per active template with its placeholders and issues.", explain: "Find, then compare.", checkpoint: { label: "Templates are scanned", cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "log", includes: ["Welcome Letter: Name, Date, Manager · OK", "Invoice: Invoice Number, Client, ITEMS · missing {{Total}}", "Proposal - Standard: SERVICES, PRICING · missing {{Client}}; unbalanced braces", "Certificate: - · document not found"] }] }] } },
    { title: "Find unregistered templates", action: "Write findUnregistered_() and count everything. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Checked 4, with issues 3, retired 1, unregistered 1.", explain: "Compare the folder with the register.", checkpoint: { label: "Folder is compared", cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "log", equals: LOG }, { type: "rowCount", sheet: "Template Library", rows: 6 }] }] } },
    { title: "Record the audit", action: "Write the results and append new rows. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Results written, one row appended; the second run appends nothing.", explain: "The register is always current.", checkpoint: { label: "Audit recorded and reruns are safe", cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Library", values: AFTER }] }, { dataset: "sample", runs: ["auditTemplates", "auditTemplates"], expect: [{ type: "rowCount", sheet: "Template Library", rows: 7 }, { type: "log", equals: "Checked 5, with issues 4, retired 1, unregistered 0" }] }] } },
  ],
  trace: `function trace(sheets) {
  const L = sheets["Template Library"] || [], C = sheets.Categories || [];
  const req = {}; C.slice(1).forEach(r => { if (String(r[0]).trim()) req[String(r[0]).trim()] = String(r[1]).split(/[;,]/).map(s => s.trim()).filter(Boolean); });
  const steps = [{ label: "Rules", detail: Object.keys(req).map(k => k + ": " + req[k].join(", ")).join(" · "), state: "" }];
  const seen = [];
  L.slice(1).forEach(r => {
    const id = String(r[2]).trim();
    if (!id) return;
    const dup = seen.indexOf(id) >= 0; seen.push(id);
    if (r[3] === "Retired") { steps.push({ label: r[0], detail: "retired · left unchanged", state: seen.length + " registered IDs" }); return; }
    const needs = req[String(r[1]).trim()];
    steps.push({ label: r[0] + " · " + r[1], detail: (needs ? "needs " + needs.map(n => "{{" + n + "}}").join(" ") : "unknown category") + (dup ? " · registered twice" : ""), state: seen.length + " registered IDs" });
  });
  steps.push({ label: "Templates folder", detail: "every Google Doc whose ID is not registered is added as Needs review", state: "" });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Fix the invoice template", start: "sample", predict: { question: "Add a \"Total due: {{Total}}\" line to the Invoice template. What does its Issues cell say?", choices: ["OK", "missing {{Total}}", "unbalanced braces"], answer: "OK" }, change: "Add Total due: {{Total}} to the Invoice template.", ops: [{ op: "editDoc", doc: "Invoice", find: "Thank you for your business", replace: "Total due: {{Total}}\nThank you for your business" }], run: "auditTemplates", expected: "Invoice · OK.", expect: [{ type: "cell", sheet: "Template Library", a1: "F3", value: "OK" }], explain: "The audit reads the current template every time." },
    { id: "e2", title: "Retire the invoice", start: "sample", predict: { question: "Set the Invoice's Status to Retired. What happens to its Issues cell?", choices: ["It stays empty", "It says missing {{Total}}", "It says Retired"], answer: "It stays empty" }, change: "Set Template Library!D3 to Retired.", ops: [{ op: "setCell", sheet: "Template Library", a1: "D3", value: "Retired" }], run: "auditTemplates", expected: "Invoice is not checked; 3 templates are.", expect: [{ type: "cell", sheet: "Template Library", a1: "F3", value: "" }, { type: "log", equals: "Checked 3, with issues 2, retired 2, unregistered 1" }], explain: "Retired rows keep whatever they had." },
    { id: "e3", title: "Register the meeting notes template", start: "sample", predict: { question: "Add Meeting Notes Template to the library with a Meetings category requiring Meeting and Date. How many unregistered templates remain?", choices: ["0", "1", "2"], answer: "0" }, change: "Append the template to the library and the category to Categories.", ops: [{ op: "appendRow", sheet: "Template Library", row: ["Meeting Notes Template", "Meetings", "virtual-template-notes", "Active", "", "", ""] }, { op: "appendRow", sheet: "Categories", row: ["Meetings", "Meeting; Date"] }], run: "auditTemplates", expected: "Meeting Notes Template · OK; nothing appended.", expect: [{ type: "cell", sheet: "Template Library", a1: "F7", value: "OK" }, { type: "rowCount", sheet: "Template Library", rows: 7 }], explain: "Registered IDs are not reported again." },
    { id: "e4", title: "Fix the brace", start: "sample", predict: { question: "Change {Client}} to {{Client}} in the proposal template. What does Issues say?", choices: ["OK", "unbalanced braces", "missing {{Client}}"], answer: "OK" }, change: "Correct the typo in Proposal - Standard.", ops: [{ op: "editDoc", doc: "Proposal - Standard", find: "{Client}}", replace: "{{Client}}" }], run: "auditTemplates", expected: "Proposal - Standard · OK.", expect: [{ type: "cell", sheet: "Template Library", a1: "F4", value: "OK" }, { type: "cell", sheet: "Template Library", a1: "E4", value: "Client, SERVICES, PRICING" }], explain: "One missing brace caused both issues." },
    { id: "e5", title: "Require a signature", start: "sample", predict: { question: "Add Signature to the Letters requirements. What happens to Welcome Letter?", choices: ["missing {{Signature}}", "OK", "unknown category"], answer: "missing {{Signature}}" }, change: "Set Categories!B2 to Name; Date; Signature.", ops: [{ op: "setCell", sheet: "Categories", a1: "B2", value: "Name; Date; Signature" }], run: "auditTemplates", expected: "Welcome Letter · missing {{Signature}}.", expect: [{ type: "cell", sheet: "Template Library", a1: "F2", value: "missing {{Signature}}" }], explain: "Raising the standard flags every template that does not meet it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the audit", objective: "Follow the audit for the sample data.", instructions: "Use the trace, the folder and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count Issues cells that are not OK after a run.", "Compare Invoice's placeholders with the Invoices rule.", "Which Folder method lists only Google Docs?"], verify: { answers: [{ q: "How many active templates have issues?", accept: ["3", "three"] }, { q: "Which placeholder is missing from the Invoice template?", accept: ["Total", "{{Total}}", "total"] }, { q: "Which Folder method lists the Google Docs in the Templates folder?", accept: ["getFilesByType", "getFilesByType()", "folder.getFilesByType"] }] }, solution: { text: "3; Total; Folder.getFilesByType()." }, explanation: "Invoice, Proposal - Standard and Certificate have issues." },
    { id: "x2", kind: "modify", title: "A clearer status for new templates", objective: "Change a configuration value.", instructions: "Give unregistered templates the Status \"Unregistered\".", starter: { dataset: "sample", code: "solution" }, expected: "Meeting Notes Template · Unregistered.", hints: ["Look in TPL_CONFIG.", "newStatus holds the text.", "Change it in one place."], verify: { cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Library", a1: "D7", value: "Unregistered" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  newStatus: \"Needs review\",", replace: "  newStatus: \"Unregistered\"," }] }, explanation: "Status values are configuration." },
    { id: "x3", kind: "build", title: "Templates with no placeholders", objective: "Add an issue.", instructions: "Report \"no placeholders\" (after any other issue) when a template contains none. Verify replaces the Welcome Letter's text with plain sentences.", starter: { dataset: "sample", code: "solution" }, expected: "Welcome Letter · missing {{Name}}; missing {{Date}}; no placeholders.", hints: ["Add it in templateIssues().", "scan.names.length is 0.", "Push it after the unbalanced braces check."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setDoc", doc: "Welcome Letter", text: "! Welcome\nWe are glad you are here." }], run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Library", a1: "F2", value: "missing {{Name}}; missing {{Date}}; no placeholders" }, { type: "cell", sheet: "Template Library", a1: "F3", value: "missing {{Total}}" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!scan.balanced) issues.push(\"unbalanced braces\");\n", replace: "  if (!scan.balanced) issues.push(\"unbalanced braces\");\n  if (!scan.names.length) issues.push(\"no placeholders\");\n" }] }, explanation: "A template with no placeholders is usually a copy of a finished document saved in the wrong place." },
    { id: "x4", kind: "test", title: "Test that names are listed once", objective: "Protect de-duplication with a unit test.", instructions: "Add a test: scanPlaceholders(\"{{Name}} and {{Name}}\").names is [\"Name\"]. Verify runs your tests on the real code and on a version that lists every match.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without de-duplication fails.", hints: ["Copy the first test.", "Use the same placeholder twice.", "Expect one name."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (names.indexOf(m[1]) < 0) names.push(m[1]);", replace: "    names.push(m[1]);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches repeated names" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"spaces inside the braces are ignored in the name\"", replace: "    test_(\"a placeholder used twice is listed once\", () => {\n      assertEqual_(scanPlaceholders(\"{{Name}} and {{Name}}\").names, [\"Name\"]);\n    }),\n    test_(\"spaces inside the braces are ignored in the name\"" }] }, explanation: "The sample Invoice uses {{Client}} twice, but no unit test checked it." },
    { id: "x5", kind: "extend", title: "Category summary", objective: "Summarize the library.", instructions: "Add writeCategorySummary(): a Category Summary sheet with Category, Active, With issues and Retired for every row that has a category, sorted by category.", starter: { dataset: "sample", code: "solution" }, expected: "After auditTemplates: Certificates 1/1/0, Invoices 1/1/0, Letters 1/0/1, Proposals 1/1/0.", hints: ["Skip rows with an empty Category.", "With issues means Issues is not empty and not OK.", "Use a Map from category to [active, issues, retired]."], verify: { cases: [{ dataset: "sample", runs: ["auditTemplates", "writeCategorySummary"], expect: [{ type: "sheetValues", sheet: "Category Summary", values: [["Category", "Active", "With issues", "Retired"], ["Certificates", 1, 1, 0], ["Invoices", 1, 1, 0], ["Letters", 1, 0, 1], ["Proposals", 1, 1, 0]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "The register is the source of truth; the summary is a grouping over it." },
  ],
  investigations: [
    { id: "d1", title: "The welcome letter cannot be found", scenario: "A colleague updated the Welcome Letter's Document ID by copying it from the browser. Now the audit says the document is not found, and the Welcome Letter is also added again as unregistered.", start: "sample", ops: [{ op: "setCell", sheet: "Template Library", a1: "C2", value: "https://docs.google.com/document/d/virtual-template-welcome/edit" }], expected: "Welcome Letter · OK.", actual: "Ran without an error, but F2 says \"document not found\" and a new Welcome Letter row appears at the end.", symptoms: ["The document opens fine in the browser", "Only this row is affected", "The appended row has the correct ID"], objective: "Find why the audit cannot open a registered template and then lists it again as unregistered.", hints: ["Look at Template Library!C2.", "What does openById() expect?", "The ID is the part between /d/ and /edit."], cause: { question: "What is the cause?", options: ["The whole URL was pasted instead of the document ID", "The document was deleted", "The category is wrong", "The folder is wrong"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Template Library", a1: "C2", value: "virtual-template-welcome" }] }, verify: { cases: [{ useCurrentState: true, run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Library", a1: "F2", value: "OK" }] }] }, explanation: "openById() needs the bare ID. Because the URL never matched, the real ID also looked unregistered. Delete the extra appended row after fixing.", prevention: "Accept URLs too: extract the ID with /\\/d\\/([\\w-]+)/ before opening." },
    { id: "d2", title: "Every template is missing something", scenario: "After someone tidied the Categories sheet, every template reports missing placeholders that are clearly there, such as \"missing {{ Date}}\".", start: "sample", patches: [{ file: "Code.gs", find: "String(row[cols.Required]).split(/[;,]/).map(s => s.trim()).filter(Boolean)", replace: "String(row[cols.Required]).split(/[;,]/).filter(Boolean)" }], expected: "Welcome Letter · OK.", actual: "Ran without an error, but Welcome Letter says \"missing {{ Date}}\".", symptoms: ["The first required name always matches", "Later names never match", "The issue text has a space after {{"], objective: "Find why a placeholder written with a space is not matched, and decide whether the template or the scan should change.", hints: ["Look closely at \"{{ Date}}\".", "What separates names in Categories?", "Read readRequired()."], cause: { question: "What is the cause?", options: ["The required names are not trimmed, so \" Date\" (with a space) never matches Date", "The templates changed", "The regular expression is wrong", "Categories must be sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Library", a1: "F2", value: "OK" }] }] }, explanation: "People type \"Name; Date\" with a space; the code must trim.", prevention: "Keep a unit test with spaces around the separators (Tests.gs)." },
    { id: "d3", title: "A retired template comes back", scenario: "Old Letter 2024 was retired months ago. Today's audit added it again at the bottom as Needs review.", start: "sample", patches: [{ file: "Code.gs", find: "    const duplicate = registered.has(id);\n    registered.add(id);\n    if (row[cols.Status] === TPL_CONFIG.retiredStatus) { counts.retired++; out.push(keep); continue; }\n", replace: "    if (row[cols.Status] === TPL_CONFIG.retiredStatus) { counts.retired++; out.push(keep); continue; }\n    const duplicate = registered.has(id);\n    registered.add(id);\n" }], expected: "Only Meeting Notes Template is added.", actual: "Ran without an error, but Old Letter 2024 is also appended as Needs review.", symptoms: ["Only retired templates come back", "Active templates are fine", "The retired row itself is unchanged"], objective: "Find why a retired template is listed again as an unregistered template that needs review.", hints: ["Which IDs are in the registered Set?", "When is a retired row skipped?", "Compare the order of the lines."], cause: { question: "What is the cause?", options: ["Retired rows are skipped before their ID is added to the registered Set", "Retired templates are moved", "The folder contains two copies", "getFilesByType() ignores the Set"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "rowCount", sheet: "Template Library", rows: 7 }, { type: "cell", sheet: "Template Library", a1: "A7", value: "Meeting Notes Template" }] }] }, explanation: "Statement order decides what the Set knows. Register first, then skip.", prevention: "Keep a retired template in the folder in your test data (sample dataset)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the audit only report problems instead of fixing templates?", options: ["Only a person knows the intended wording, and templates are used by other scripts", "Apps Script cannot edit documents", "Fixing is slower", "Templates are read-only in Drive"], answer: 0, explain: "Read-only audits are safe to run any time.", misconception: "Automatic fixes can break a template in ways nobody notices.", codeRef: "h4", concept: "Read-only audits" },
    { id: "q2", category: "concept", type: "mc", q: "Why are retired IDs still added to the registered Set?", options: ["So retired templates in the folder are not reported as unregistered", "To check them for issues", "To count them twice", "Sets need every value"], answer: 0, explain: "Registered means \"in the library\", active or not.", misconception: "Retired does not mean unknown.", codeRef: "h6", concept: "Reconciliation" },
    { id: "q3", category: "method", type: "mc", q: "What does folder.getFilesByType(MimeType.GOOGLE_DOCS) return?", options: ["A FileIterator over the Google Docs directly in the folder", "An array of IDs", "Every file in Drive", "The folder's subfolders"], answer: 0, explain: "Read it with hasNext() and next().", misconception: "Subfolders are not included.", codeRef: "h5", concept: "Iterators" },
    { id: "q4", category: "method", type: "mc", q: "In the loop while ((m = re.exec(text)) !== null), why must re have the g flag?", options: ["Without g, exec() always starts from the beginning and the loop never ends", "g makes it case-insensitive", "g allows spaces", "g is needed for capturing groups"], answer: 0, explain: "The g flag makes exec() continue from lastIndex.", misconception: "g means global, not greedy.", codeRef: "h2", concept: "Regular expressions" },
    { id: "q5", category: "prediction", type: "predict", q: "What does scanPlaceholders(\"{{A}} {B}} {{C}}\").balanced return?", answer: "false", accept: ["false"], explain: "Two {{ and three }}.", misconception: "One broken brace is enough.", codeRef: "h2", concept: "Balance" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows does Template Library have (including the header) after two audits of the sample data?", answer: "7", accept: ["7", "seven"], explain: "The unregistered template is appended once; on the second run it is registered.", misconception: "Reruns do not append again.", codeRef: "h5", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "error", q: "Issues says \"document not found\" but the document opens in your browser. What do you check first?", options: ["That Document ID holds the bare ID, not the URL", "The category", "The placeholders", "Last Checked"], answer: 0, explain: "Investigation 1.", misconception: "The browser opens URLs; openById() needs IDs.", codeRef: "h4", concept: "IDs" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are required placeholders kept per category in a sheet?", options: ["The people who own the generators can update requirements without editing code", "Docs cannot store them", "It makes the regex simpler", "Categories must be sorted"], answer: 0, explain: "Rules as data (experiment 5).", misconception: "Hard-coded rules need a developer for every change.", codeRef: "h1", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that adds an ID to the register: registered.____(id);", answer: "add", accept: ["add", "add()"], explain: "Set.prototype.add().", misconception: "push() is for arrays.", codeRef: "h6", concept: "Sets" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be audited by comparing a register with what actually exists?", answer: "Shared drives against an approved list, calendar resources, forms and their linked sheets, licences against staff lists, links in a website sitemap.", rubric: ["Names a register", "Names what is compared", "Says what an issue would be"], explain: "Register versus reality is a reusable pattern.", misconception: "The register is only useful if it is checked.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Template audit", focus: "how placeholders are found and how unregistered templates are detected",
    planVars: { DOCUMENT: "a library of Google Docs templates" },
    planTask: "I want a Google Apps Script that audits {{DOCUMENT}}: it lists placeholders, checks required ones per category, finds broken braces and missing documents, and adds unregistered templates for review.",
    modifyVars: { FEATURES: "Scan headers and footers; accept pasted URLs as IDs; search subfolders" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A deeper template audit", modifyWhen: "When templates have headers, footers or subfolders.",
    symptom: "Retired templates are added to the library again as Needs review",
    constraints: "Never change, move, share or delete a template; only update the Template Library sheet",
  }),
  tests: [
    { id: "t1", name: "Template Library after the audit", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Library", values: AFTER }], explain: "Placeholders, issues, dates and the appended row." },
    { id: "t2", name: "Issues are reported in the documented order", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Library", a1: "F4", value: "missing {{Client}}; unbalanced braces" }, { type: "cell", sheet: "Template Library", a1: "F6", value: "document not found" }], explain: "Not found alone; missing before unbalanced." },
    { id: "t3", name: "Retired rows are unchanged and not re-added", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Library", range: "E5:G5", values: [["Name", "OK", "2025-11-03"]] }, { type: "rowCount", sheet: "Template Library", rows: 7 }], explain: "Register first, then skip." },
    { id: "t4", name: "Log counts", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "log", equals: LOG }], explain: "Checked, issues, retired, unregistered." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "auditTemplates", expect: [{ type: "throws", message: "Missing column in Categories: Required" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice appends nothing new", kind: "local", dataset: "sample", runs: ["auditTemplates", "auditTemplates"], expect: [{ type: "rowCount", sheet: "Template Library", rows: 7 }, { type: "log", equals: "Checked 5, with issues 4, retired 1, unregistered 0" }], explain: "The appended row is registered on the second run (its category is still empty)." },
    { id: "t7", name: "No template is modified", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "docUnchanged", doc: "Welcome Letter" }, { type: "docUnchanged", doc: "Invoice" }, { type: "docUnchanged", doc: "Proposal - Standard" }, { type: "fileCount", folder: "Templates", count: 5 }], explain: "Read-only audit." },
    { id: "t8", name: "Larger data: blank row, duplicate registration and unknown category", kind: "local", dataset: "larger", run: "auditTemplates", expect: [{ type: "log", equals: "Checked 6, with issues 5, retired 1, unregistered 1" }, { type: "cell", sheet: "Template Library", a1: "F8", value: "registered twice" }, { type: "cell", sheet: "Template Library", a1: "F9", value: "unknown category" }, { type: "cell", sheet: "Template Library", a1: "A10", value: "Meeting Notes Template" }], explain: "Sets and categories." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupTemplateLibrary", "setupTemplateLibrary"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Templates", mime: "doc", count: 2 }, { type: "rowCount", sheet: "Categories", rows: 5 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Drive: a document you cannot open", kind: "manual", manual: "Install the script and run setupTemplateLibrary. Add a row whose Document ID belongs to a document you have no access to, then run auditTemplates. Confirm the row says document not found and every other row is still checked.", explain: "Permission errors can only be checked in real Drive." },
  ],
  extension: {
    title: "Template usage report",
    brief: "Add a Used By column listing which scripts or sheets use each template, and report templates nobody uses.",
    requirements: ["Used By is typed by people as a list separated by semicolons.", "Active templates with an empty Used By get the issue \"not used\".", "A Usage sheet lists each user and the templates they depend on.", "Retired templates that are still used are flagged."],
    acceptance: ["The sample data with Used By filled for Welcome Letter only flags three templates as not used.", "A retired template with Used By is flagged \"retired but still used\".", "All existing tests still pass."],
    hints: ["Split Used By like the Required column.", "Build a Map from user to templates.", "Add the new issue at the end of templateIssues()."],
  },
  reflection: ["How many templates does your team really have, and where are they?", "Who should be allowed to retire a template?", "Which placeholders do your generators depend on?", "How often should an audit like this run?", "What should happen when a template's owner leaves?"],
  reliability: {
    runTwice: "Unregistered templates are appended once; on later runs they are registered and checked (test t6).",
    missingData: "Missing sheets, columns or the folder property stop the run. Missing documents, unknown categories and duplicates are reported per row; rows without a Document ID are left alone.",
    serviceFails: "A document that cannot be opened is reported as \"document not found\" and the audit continues.",
    permissions: "Spreadsheets, Google Docs and Google Drive access, used read-only for templates. It never changes, moves, shares or deletes a template.",
    resources: "Writes Placeholders, Issues and Last Checked and appends rows to Template Library. Creates nothing in Drive.",
    recovery: "Fix the template or the row and run the audit again; results are rewritten every time.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupTemplateLibrary() once: it creates a Templates folder with two sample templates and the Template Library and Categories sheets. The folder ID is saved in Script Properties.",
    run: "auditTemplates",
    verify: "Template Library shows each template's placeholders, Issues (OK for both samples) and today's date.",
    troubleshoot: [
      { problem: "Issues says document not found", fix: "Paste the bare ID (between /d/ and /edit), and check the document is shared with you." },
      { problem: "Every template is missing a placeholder that is there", fix: "Check the spelling and capitals in Categories; names must match exactly." },
      { problem: "A template keeps being added as Needs review", fix: "Fill in its Category and keep its row; the ID is then registered." },
    ],
    reset: "Clear Placeholders, Issues and Last Checked and delete appended rows if you want to start over. The audit never changes templates.",
    resourceIds: "setupTemplateLibrary() creates the Templates folder and saves its ID in Script Properties. Template IDs are typed in the Template Library sheet.",
  }),
  recording: {
    hook: "In this lesson we'll build a template audit in Google Apps Script that finds broken placeholders, missing documents and templates nobody registered.",
    objectives: ["Find placeholders with a regular expression", "Check required placeholders", "Handle documents that cannot be opened", "Compare a folder with a register"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Templates break quietly over time.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the library", show: "Template Library and Categories.", click: "Data tab → Template Library", type: "", highlight: "", explain: "Register and rules.", expected: "Five templates.", action: { tab: "data", sheet: "Template Library" } },
      { title: "The folder", show: "Drive and Docs tab.", click: "Templates folder", type: "", highlight: "", explain: "Five Google Docs, one unregistered.", expected: "Folder tree.", action: { tab: "run", sheet: "@drive" } },
      { title: "Scanning", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "A global regular expression.", expected: "scanPlaceholders highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: which templates have problems?", expected: "One row per template with its rule.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Unregistered", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "Folder versus register.", expected: "findUnregistered_ highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Read the Issues column.", expected: "OK, missing {{Total}}, …", action: { tab: "run", run: "auditTemplates", sheet: "Template Library" } },
      { title: "Fix a template", show: "Experiment 4.", click: "Experiments → Fix the brace", type: "", highlight: "", explain: "One brace caused two issues.", expected: "Proposal - Standard · OK.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → A retired template comes back", type: "", highlight: "h6", explain: "Statement order matters.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A deeper template audit", type: "", highlight: "", explain: "Headers, footers and URLs.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a template audit that keeps a library of templates honest without touching them. Run it before your generators do.",
    optional: "Show investigation 1: what happens when a URL is pasted instead of an ID.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupTemplateLibrary and complete the authorization (Sheets, Docs and Drive).", "Open the Invoice template and delete the line with {{Total}}.", "Run auditTemplates.", "Show the Issues column.", "Add a new Google Doc to the Templates folder.", "Run auditTemplates again and show the appended row."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Audit a Library of Google Docs Templates",
    alt: "Find Broken Placeholders in Google Docs Templates with Apps Script",
    thumbnail: "A template library sheet with red issues next to a document with {Client}}, text \"Catch broken templates\".",
    chapters: ["Templates break quietly", "The library and rules", "Finding placeholders", "Balanced braces", "Required placeholders", "Missing documents", "Unregistered templates", "Recording the audit", "Debug a returning template", "Extend with AI"],
  },
  officialReferences: [
    { label: "Folder.getFilesByType()", url: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByType(String)" },
    { label: "DocumentApp.openById()", url: "https://developers.google.com/apps-script/reference/document/document-app#openById(String)" },
    { label: "Body.getText()", url: "https://developers.google.com/apps-script/reference/document/body#getText()" },
    { label: "Enum MimeType", url: "https://developers.google.com/apps-script/reference/base/mime-type" },
  ],
  glossary: [
    ["Template library", "A register of reusable templates with their category and status."],
    ["Placeholder", "Text such as {{Client}} that a generator replaces with data."],
    ["Required placeholder", "A placeholder every template in a category must contain."],
    ["Unbalanced braces", "A different number of {{ and }}, usually from a typo."],
    ["Retired", "A template kept for history but no longer used."],
    ["Unregistered", "A file in the folder that is not in the library."],
    ["Audit", "A check that reports problems without changing anything."],
    ["Set", "A collection of unique values with fast has() lookups."],
  ],
};
