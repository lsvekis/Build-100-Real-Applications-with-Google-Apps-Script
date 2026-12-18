// Project 28 — Batch Document Conversion Utility. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-028-batch-document-conversion-utility/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-028-batch-document-conversion-utility/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p028 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const PREVIEW_FN = between(SRC, "function previewConversions() {", "\n}\n");
const CONVERT_FN = between(SRC, "function convertApproved() {", "\n}\n");
const CONVERT_STUB = "function convertApproved() {\n  // Step 4: convert approved files.\n}\n";
const STAGE2 = swap(swap(SRC, PREVIEW_FN, `function previewConversions() {
  const source = DriveApp.getFolderById(requireProperty_(CONVERT_CONFIG.sourceProperty));
  const it = source.getFiles();
  while (it.hasNext()) {
    const file = it.next();
    const plan = conversionPlan(file.getName(), file.getMimeType());
    console.log(file.getName() + " → " + (plan ? plan.targetLabel + " \\"" + plan.newName + "\\"" : "not supported"));
  }
}
`), CONVERT_FN, CONVERT_STUB);
const STAGE3 = swap(SRC, CONVERT_FN, CONVERT_STUB);

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const U = "virtual-folder-uploads", C = "virtual-folder-converted";
const FILES = [
  { id: "virtual-file-prop", name: "Proposal.docx", parent: U, mimeType: DOCX, size: 45210, text: "! Proposal for Northwind\n# Scope\n- Website redesign\n- Training", created: "2026-03-09T15:00:00Z", updated: "2026-03-09T15:00:00Z" },
  { id: "virtual-file-budget", name: "Budget 2026.xlsx", parent: U, mimeType: XLSX, size: 20480, text: "Month,Amount\nJan,1200\nFeb,1350", created: "2026-03-10T15:00:00Z", updated: "2026-03-10T15:00:00Z" },
  { id: "virtual-file-notes", name: "notes.txt", parent: U, mimeType: "text/plain", text: "Call Lakeside\nSend invoice", created: "2026-03-11T15:00:00Z", updated: "2026-03-11T15:00:00Z" },
  { id: "virtual-file-prices", name: "Price list.csv", parent: U, mimeType: "text/csv", text: "Item,Price\nConsulting hour,120\nWorkshop,950", created: "2026-03-02T15:00:00Z", updated: "2026-03-13T15:00:00Z" },
  { id: "virtual-file-brochure", name: "Brochure.pdf", parent: U, mimeType: "application/pdf", size: 512000, created: "2026-02-20T15:00:00Z", updated: "2026-02-20T15:00:00Z" },
  { id: "virtual-file-logo", name: "Logo.png", parent: U, mimeType: "image/png", size: 15360, created: "2026-01-10T15:00:00Z", updated: "2026-01-10T15:00:00Z" },
  { id: "virtual-file-agenda", name: "Agenda.docx", parent: U, mimeType: DOCX, size: 12000, text: "! Agenda\n- Welcome", created: "2026-02-01T15:00:00Z", updated: "2026-02-01T15:00:00Z" },
  { id: "virtual-file-agenda-doc", name: "Agenda", parent: C, doc: "! Agenda\n- Welcome", created: "2026-02-01T15:05:00Z", updated: "2026-02-01T15:05:00Z" },
];
const FOLDERS = [{ id: U, name: "Uploads", created: "2026-01-05T15:00:00Z" }, { id: C, name: "Converted", parent: U, created: "2026-02-01T15:00:00Z" }];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS, files: FILES.concat([
  { id: "virtual-file-terms", name: "Terms.rtf", parent: U, mimeType: "application/rtf", text: "! Terms\nPayment in 30 days", created: "2026-03-12T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
  { id: "virtual-file-page", name: "Welcome.html", parent: U, mimeType: "text/html", text: "<h1>Welcome</h1><li>Laptop</li><li>Badge</li>", created: "2026-03-12T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
  { id: "virtual-file-scan", name: "SCAN 0042.DOCX", parent: U, mimeType: DOCX, text: "! Scan", created: "2026-03-12T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
  { id: "virtual-file-zip", name: "Photos.zip", parent: U, mimeType: "application/zip", size: 4000000, created: "2026-03-12T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
]) };
const D = (iso) => ({ __date: iso });
const H = ["File", "Type", "Converts To", "New Name", "Approve", "Status", "File ID", "Modified"];
const NS = "Not supported: kept as it is";
const queue = (priceApproval, priceModified) => [H,
  ["Agenda.docx", "Word", "Google Docs", "Agenda", "", "Already converted", "virtual-file-agenda", D("2026-02-01T15:00:00Z")],
  ["Brochure.pdf", "application/pdf", "", "", "", NS, "virtual-file-brochure", D("2026-02-20T15:00:00Z")],
  ["Budget 2026.xlsx", "Excel", "Google Sheets", "Budget 2026", "Yes", "Proposed", "virtual-file-budget", D("2026-03-10T15:00:00Z")],
  ["Logo.png", "image/png", "", "", "", NS, "virtual-file-logo", D("2026-01-10T15:00:00Z")],
  ["notes.txt", "Text", "Google Docs", "notes", "", "Proposed", "virtual-file-notes", D("2026-03-11T15:00:00Z")],
  ["Price list.csv", "CSV", "Google Sheets", "Price list", priceApproval, "Proposed", "virtual-file-prices", D(priceModified)],
  ["Proposal.docx", "Word", "Google Docs", "Proposal", "Yes", "Proposed", "virtual-file-prop", D("2026-03-09T15:00:00Z")]];
const QUEUE = queue("Yes", "2026-03-02T15:00:00Z");
const QUEUE_AFTER = queue("", "2026-03-13T15:00:00Z");
const STAMP = "2026-03-16 09:00", DONE = "Converted " + STAMP;
const APPLIED = [["Status"], ["Already converted"], [NS], [DONE], [NS], ["Proposed"], ["Skipped: changed since the preview"], [DONE]];
const CLOG = [["Time", "Original ID", "Original", "New File ID", "New Name", "Format"], [STAMP, "virtual-file-budget", "Budget 2026.xlsx", "virtual-sheet-0001", "Budget 2026", "Google Sheets"], [STAMP, "virtual-file-prop", "Proposal.docx", "virtual-doc-0002", "Proposal", "Google Docs"]];
const PREVIEW_LOG = "Proposed 4 conversions, 1 already converted, 2 not supported. Drive was not changed.";
const CONVERT_LOG = "Converted 2, failed 0, skipped 1, waiting for approval 1. Originals were not changed.";
const CONV = "Uploads / Converted";
const ds = (label, sheets, drive = DRIVE, props = { CONVERT_SOURCE_ID: U }) => ({ label, sheets, props, drive });
const TRACE_ROWS = JSON.stringify(QUEUE.slice(1).map(r => [r[0], r[2], r[3], r[4], r[5], r[6]]));

export default {
  number: 28,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 20,
  description: "Convert a folder of uploaded Word, Excel, CSV, text, HTML and Rich Text files into Google Docs and Sheets with the advanced Drive service. A queue sheet shows what each file becomes, people approve, and converted copies go to a Converted folder while every original stays exactly as it was.",
  problem: "Teams receive Word and Excel files by email and upload them to Drive, where they cannot be edited together, commented in place or searched as well as Google files. Opening and saving each one as a Google file by hand is slow, and it is easy to convert the same file twice or overwrite something.",
  audience: "Teams moving to Google Workspace, administrators handling bulk uploads, and anyone with a folder of Office files.",
  value: "A repeatable, reviewable batch conversion that preserves originals, never converts the same file twice and keeps going when one file fails.",
  preview: "With the sample data a queue from earlier is waiting with three approvals. Converting creates a Google Sheets file Budget 2026 and a Google Docs file Proposal in Uploads / Converted; Proposal.docx and Budget 2026.xlsx stay in Uploads untouched. Price list.csv is skipped because it was replaced after the preview. Previewing again shows Agenda.docx as Already converted, and Brochure.pdf and Logo.png as not supported.",
  prerequisites: ["Project 22 (plan, approve, apply)", "Project 27 (unchanged checks)."],
  services: ["Drive (advanced service, v3)", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Enable and call an advanced Google service from Apps Script.",
    "Convert uploaded files with Drive.Files.copy() and a Google mimeType, keeping the original.",
    "Map uploaded types to the Google formats they can be imported into.",
    "Avoid converting a file twice, or two files into one name.",
    "Handle a failure for one file without stopping the batch.",
    "Limit how much one run does and report what is left.",
  ],
  concepts: {
    js: [
      { name: "Lookup tables", text: "CONVERSIONS maps an uploaded MIME type to its label and Google type." },
      { name: "try…catch", text: "One file's error becomes its row's status; the loop goes on." },
      { name: "Set and Map", text: "Names already in Converted, and names proposed in this preview." },
      { name: "typeof checks", text: "typeof Drive === \"undefined\" means the advanced service is not enabled." },
      { name: "Batch limits", text: "maxPerRun keeps a run well inside the time limit." },
    ],
    services: [
      { name: "Drive (advanced service)", text: "Drive.Files.copy(resource, fileId) with name, mimeType and parents makes a converted copy." },
      { name: "DriveApp", text: "Lists the upload folder and checks each file is unchanged." },
      { name: "Folder", text: "getFoldersByName() and createFolder() for the Converted folder." },
    ],
    classes: [
      { name: "File resource", text: "Drive.Files.copy() returns an object with the new file's id, name and mimeType." },
      { name: "Conversion plan", text: "{ label, targetType, targetLabel, newName } for one file." },
    ],
    methods: [
      { name: "Drive.Files.copy(resource, fileId)", returns: "File resource", params: "Object, String", text: "Copies a file; a Google mimeType in the resource converts the copy.", context: "Advanced service", doc: "https://developers.google.com/workspace/drive/api/reference/rest/v3/files/copy" },
      { name: "File.getMimeType()", returns: "String", params: "none", text: "Decides whether and how the file can be converted.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getMimeType()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "none", text: "Checks the file is unchanged since the preview.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
      { name: "Folder.getId()", returns: "String", params: "none", text: "The Converted folder's ID goes into parents.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getId()" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates Converted the first time it is needed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    ],
    mistakes: [
      "Calling Drive.Files without enabling the advanced service in the editor.",
      "Using v2 names (title, insert) with the v3 service.",
      "Converting into the same folder, so originals and copies get mixed up.",
      "Converting again on every run, filling Converted with duplicates.",
      "Letting one failed file stop the whole batch.",
    ],
    limitations: [
      "Only documented import conversions are offered: Word, Rich Text, HTML and text to Google Docs; Excel and CSV to Google Sheets.",
      "Conversion can change formatting; check important documents after converting.",
      "PDF and image text recognition (OCR) is not part of this application.",
      "The simulator converts the sample files' text only; layout, images and formulas are not simulated.",
    ],
  },
  requirements: [
    "List the files directly in CONVERT_SOURCE_ID, sorted by name; never open the Converted folder as a source.",
    "previewConversions(): show each file's type, target Google format and new name (without extension); mark Already converted when Converted has that name, a conflict when two files would get one name, and Not supported for other types. Never change Drive.",
    "Keep approvals only for files whose Modified time is unchanged since the preview.",
    "convertApproved(): for approved Proposed rows of unchanged files, call Drive.Files.copy() with the target mimeType and the Converted folder as parent. Never change, move or delete the original.",
    "Catch errors per file and write them to the row; convert at most maxPerRun files per run and say how many are left.",
    "Log every conversion with the original and the new file ID.",
  ],
  entry: "previewConversions",
  functions: [
    { name: "previewConversions", label: "1. Preview conversions (no changes)", file: "Code.gs" },
    { name: "convertApproved", label: "2. Convert approved files", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupConversion", label: "Create a practice upload folder if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Conversion table, queue, duplicate checks, conversion with the advanced Drive service and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the conversion plan" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice folder with text, CSV and HTML files" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: enables the Drive API advanced service v3", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Conversion Queue",
  outputSheet: "Conversion Queue",
  datasets: {
    sample: ds("Sample (an earlier queue with 3 approvals)", { "Conversion Queue": QUEUE }),
    larger: ds("Larger (Rich Text, HTML, an upper-case .DOCX and a ZIP)", { "Conversion Queue": [H] }, LARGER_DRIVE),
    invalid: ds("Invalid (no CONVERT_SOURCE_ID in Script Properties)", { "Conversion Queue": QUEUE }, DRIVE, {}),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Queue rebuilt", dataset: "sample", run: "previewConversions", table: QUEUE_AFTER, expect: [{ type: "sheetValues", sheet: "Conversion Queue", values: QUEUE_AFTER }] },
    { label: "Status after converting", dataset: "sample", run: "convertApproved", table: APPLIED, expect: [{ type: "sheetValues", sheet: "Conversion Queue", range: "F1:F8", values: APPLIED }] },
    { label: "Conversion Log", dataset: "sample", run: "convertApproved", table: CLOG, expect: [{ type: "sheetValues", sheet: "Conversion Log", values: CLOG }] },
    { label: "Execution log of convertApproved", dataset: "sample", run: "convertApproved", text: CONVERT_LOG, expect: [{ type: "log", equals: CONVERT_LOG }] },
  ],
  config: {
    sheets: ["Conversion Queue (files, targets, approvals, status)", "Conversion Log (every conversion)"],
    values: [{ key: "CONVERT_CONFIG.outputFolderName", value: "Converted", note: "created inside the upload folder for the converted copies" }, { key: "CONVERT_CONFIG.maxPerRun", value: "20", note: "conversions per run; the rest wait for the next run" }],
    scriptProperties: [{ key: "CONVERT_SOURCE_ID", value: "folder with the uploaded files", note: "set by setupConversion()" }],
    folderIds: [{ key: "CONVERT_SOURCE_ID", note: "only files directly in this folder are converted" }],
    api: "The Drive API advanced service, version v3, enabled in the editor under Services. It uses the script's own authorization; there is no API key.",
  },
  architecture: {
    stages: [
      { id: "list", label: "List uploads", kind: "data", highlight: "h1", input: "Upload folder", output: "Files sorted by name", methods: ["getFiles()"], text: "Only the folder itself.", errors: "Script Property CONVERT_SOURCE_ID is missing" },
      { id: "plan", label: "Plan", kind: "process", highlight: "h2", input: "Name, MIME type", output: "Target format and new name", methods: ["CONVERSIONS"], text: "Documented conversions only.", errors: "Not supported: kept as it is" },
      { id: "dedupe", label: "No duplicates", kind: "validate", highlight: "h3", input: "Plans, Converted folder", output: "Proposed, already converted or conflict", methods: ["Set", "Map"], text: "Never twice, never one name for two files.", errors: "Conflict: … gets the same name" },
      { id: "convert", label: "Convert", kind: "process", highlight: "h4", input: "Approved, unchanged rows", output: "Google copies in Converted", methods: ["Drive.Files.copy()"], text: "Originals untouched.", errors: "Failed: API call to drive.files.copy failed…" },
      { id: "log", label: "Status and log", kind: "output", highlight: "h5", input: "Results", output: "Conversion Queue status, Conversion Log", methods: ["setValues()"], text: "Every file accounted for.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Documented conversions only", file: "Code.gs", start: "const CONVERSIONS = {", end: "  \"text/csv\": [\"CSV\", \"application/vnd.google-apps.spreadsheet\", \"Google Sheets\"]",
      explain: "Each uploaded MIME type maps to a label for people, the Google MIME type it can be imported as, and that type's label. Word, Rich Text, HTML and text become Google Docs; Excel and CSV become Google Sheets. Any other type, such as PDF or PNG, is not in the table and is left alone.",
      why: "Drive can only import some formats; offering only those avoids errors and surprises.",
      input: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", output: "[\"Excel\", \"application/vnd.google-apps.spreadsheet\", \"Google Sheets\"]",
      methods: ["Object lookup"], concepts: ["lookup tables", "documented behaviour"],
      risks: "A wrong target type makes Drive refuse the conversion (investigation 2).",
      modify: "Add OpenDocument Text (application/vnd.oasis.opendocument.text) to Google Docs." },
    { id: "h2", title: "The plan for one file", file: "Code.gs", start: "function conversionPlan(name, mimeType) {", end: "  return { label: c[0], targetType: c[1], targetLabel: c[2], newName:",
      explain: "The type is looked up in CONVERSIONS; if it is missing the file is not supported. Otherwise the plan has the labels, the Google type and the new name: the old name without its last extension, so Proposal.docx becomes Proposal.",
      why: "A pure function decides what happens, so it can be tested with plain strings.",
      input: "\"Report v2.final.docx\", Word", output: "{ targetLabel: \"Google Docs\", newName: \"Report v2.final\" }",
      methods: ["String.prototype.replace()"], concepts: ["pure functions", "naming"],
      risks: "A pattern that only matches lower-case extensions would leave .DOCX in the new name (exercise 4).",
      modify: "Add \" (converted)\" to new names." },
    { id: "h3", title: "Never twice, never one name for two files", file: "Code.gs", start: "    if (existing.has(plan.newName.toLowerCase())) {", end: "    claimed.set(key, file.getName());",
      explain: "outputNames_() collects the names already in Converted. A file whose new name is there is Already converted. Within one preview, claimed remembers each new name; a second file that would get the same name, such as Proposal.txt after Proposal.docx, is reported as a conflict instead of proposed.",
      why: "Running the tool every week must not fill Converted with copies of copies.",
      input: "Agenda.docx, and Converted already has Agenda", output: "\"Already converted\"",
      methods: ["Set.prototype.has()", "Map.prototype.set()"], concepts: ["idempotency", "conflict detection"],
      risks: "Without the check every run converts Agenda.docx again (investigation 3).",
      modify: "Compare the Converted copy's date with the original's and offer a reconversion when the original is newer." },
    { id: "h4", title: "Convert with the advanced Drive service", file: "Code.gs", start: "    try {", end: "      row[cols.Status] = \"Failed: \" + e.message;",
      explain: "Drive.Files.copy() takes a resource and the original's ID. The resource gives the new name, the Google mimeType (which tells Drive to convert) and parents, the Converted folder. The call returns the new file's resource, whose id goes in the log. If Drive refuses one file, the catch block writes the error to that row and the loop goes on.",
      why: "A copy keeps the original exactly as it was; the catch keeps one bad file from stopping fifty good ones.",
      input: "Proposal.docx (Word)", output: "A Google Docs file Proposal in Uploads / Converted; Proposal.docx unchanged",
      methods: ["Drive.Files.copy()", "Folder.getId()"], concepts: ["advanced services", "error handling per item"],
      risks: "Without try…catch the first failure stops the run and later approved files wait for no reason.",
      modify: "Set a description on the copy (exercise 3)." },
    { id: "h5", title: "Check, limit, then convert", file: "Code.gs", start: "    if (counts.converted + counts.failed >= CONVERT_CONFIG.maxPerRun) { counts.left++; continue; }", end: "    const plan = conversionPlan(file.getName(), file.getMimeType());",
      explain: "Before converting, the run checks how many it has done; beyond maxPerRun, approved rows stay Proposed for the next run. Then the file is opened with DriveApp and compared with the preview: a trashed file or a different last-updated time means it was replaced after approval, so it is skipped.",
      why: "Conversions take seconds each; a limit keeps a run inside the six-minute execution limit.",
      input: "Price list.csv: preview 2026-03-02, Drive 2026-03-13", output: "\"Skipped: changed since the preview\"",
      methods: ["DriveApp.getFileById()", "File.getLastUpdated()"], concepts: ["batch limits", "optimistic checks"],
      risks: "Converting a replaced file would publish a version nobody approved.",
      modify: "Read maxPerRun from Script Properties." },
  ],
  buildSteps: [
    { title: "Look at the uploads", action: "Open the Drive and Docs tab: Uploads and Converted. Then look at the earlier Conversion Queue.", control: "Data tab", data: "7 uploaded files, 1 converted copy, and a queue with 3 approvals.", expected: "Which file was already converted?", explain: "Agenda.docx has a Google Docs copy called Agenda.", checkpoint: { label: "Folders and queue are loaded", noCode: true, expect: [{ type: "fileCount", folder: "Uploads", count: 7 }, { type: "fileCount", folder: CONV, count: 1 }, { type: "rowCount", sheet: "Conversion Queue", rows: 8 }] } },
    { title: "Plan each conversion", action: "Write conversionPlan() and log what each upload would become. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Proposal.docx → Google Docs \"Proposal\"; Brochure.pdf → not supported.", explain: "Only documented conversions.", checkpoint: { label: "Plans are logged", cases: [{ dataset: "sample", run: "previewConversions", expect: [{ type: "log", includes: ["Proposal.docx → Google Docs \"Proposal\"", "Budget 2026.xlsx → Google Sheets \"Budget 2026\"", "Brochure.pdf → not supported"] }] }] } },
    { title: "Write the queue", action: "Sort the files, mark already converted files and name conflicts, keep valid approvals and write the queue without changing Drive. Click Check Step.", control: "Check Step", code: STAGE3, expected: "4 proposed, 1 already converted, 2 not supported; Drive unchanged.", explain: "People see every file and why.", checkpoint: { label: "The queue is written", cases: [{ dataset: "sample", run: "previewConversions", expect: [{ type: "sheetValues", sheet: "Conversion Queue", values: QUEUE_AFTER }, { type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Convert approved files", action: "Write convertApproved() with Drive.Files.copy(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Converted 2, skipped 1, waiting 1; originals unchanged; the second run converts nothing.", explain: "Copy with a Google mimeType, catch per file, log.", checkpoint: { label: "Approved files are converted and originals kept", cases: [{ dataset: "sample", run: "convertApproved", expect: [{ type: "docExists", doc: "Proposal", folder: CONV }, { type: "fileIn", id: "virtual-file-prop", folder: "Uploads", name: "Proposal.docx" }, { type: "log", equals: CONVERT_LOG }] }, { dataset: "sample", runs: ["convertApproved", "convertApproved"], expect: [{ type: "log", equals: "Converted 0, failed 0, skipped 0, waiting for approval 1. Originals were not changed." }, { type: "fileCount", folder: CONV, count: 3 }] }] } },
  ],
  trace: `function trace(sheets) {
  const Q = sheets["Conversion Queue"] || [];
  const rows = Q.length > 1 ? Q.slice(1).map(r => [r[0], r[2], r[3], r[4], r[5], r[6]]) : ${TRACE_ROWS};
  const replaced = { "virtual-file-prices": "2026-03-13" };
  const steps = [];
  let converted = 0;
  rows.forEach(r => {
    if (r[4] !== "Proposed") { steps.push({ label: r[0], detail: r[4], state: converted + " converted" }); return; }
    if (!["yes", "y", "true"].includes(String(r[3]).trim().toLowerCase())) { steps.push({ label: r[0], detail: "→ " + r[1] + " \\"" + r[2] + "\\" · waiting for approval", state: converted + " converted" }); return; }
    if (replaced[r[5]]) { steps.push({ label: r[0], detail: "approved, but replaced on " + replaced[r[5]] + " → skipped", state: converted + " converted" }); return; }
    converted++;
    steps.push({ label: r[0], detail: "Drive.Files.copy({ name: \\"" + r[2] + "\\", mimeType: " + r[1] + " }) → Converted; original kept", state: converted + " converted" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the notes", start: "sample", predict: { question: "Approve notes.txt and convert. What appears in Converted?", choices: ["A Google Docs file called notes", "notes.txt moved there", "Nothing"], answer: "A Google Docs file called notes" }, change: "Set Conversion Queue!E6 to Yes.", ops: [{ op: "setCell", sheet: "Conversion Queue", a1: "E6", value: "Yes" }], run: "convertApproved", expected: "3 converted; notes.txt stays in Uploads.", expect: [{ type: "docExists", doc: "notes", folder: CONV }, { type: "fileIn", id: "virtual-file-notes", folder: "Uploads" }], explain: "Text files become Google Docs, one paragraph per line." },
    { id: "e2", title: "A Rich Text upload", start: "sample", predict: { question: "Upload Terms.rtf and preview. How many conversions are proposed?", choices: ["5", "4", "6"], answer: "5" }, change: "Add Terms.rtf to Uploads.", ops: [{ op: "addFile", id: "virtual-file-terms", name: "Terms.rtf", parent: U, mimeType: "application/rtf", text: "! Terms", created: "2026-03-14T15:00:00Z" }], run: "previewConversions", expected: "Terms.rtf → Google Docs \"Terms\".", expect: [{ type: "log", includes: "Proposed 5 conversions" }], explain: "Rich Text is one of the documented Google Docs imports." },
    { id: "e3", title: "Convert Agenda again", start: "sample", predict: { question: "Someone deletes the Agenda copy in Converted. What does the preview say for Agenda.docx?", choices: ["Proposed", "Already converted", "Not supported"], answer: "Proposed" }, change: "Remove virtual-file-agenda-doc.", ops: [{ op: "removeFile", id: "virtual-file-agenda-doc" }], run: "previewConversions", expected: "Agenda.docx is offered again.", expect: [{ type: "cell", sheet: "Conversion Queue", a1: "F2", value: "Proposed" }], explain: "The Converted folder is the record of what was done." },
    { id: "e4", title: "Converted by hand", start: "sample", predict: { question: "Someone converted notes.txt by hand into Converted. What does the preview say now?", choices: ["Already converted", "Proposed", "Conflict"], answer: "Already converted" }, change: "Add a Google Doc called notes to Converted.", ops: [{ op: "addFile", id: "virtual-file-notes-doc", name: "notes", parent: C, doc: "Call Lakeside" }], run: "previewConversions", expected: "notes.txt is not offered.", expect: [{ type: "cell", sheet: "Conversion Queue", a1: "F6", value: "Already converted" }], explain: "Names in Converted are compared without capitals." },
    { id: "e5", title: "Two files, one name", start: "sample", predict: { question: "Upload Proposal.txt as well. What does its row say?", choices: ["Conflict: Proposal.docx gets the same name", "Proposed", "Already converted"], answer: "Conflict: Proposal.docx gets the same name" }, change: "Add Proposal.txt to Uploads.", ops: [{ op: "addFile", id: "virtual-file-prop-txt", name: "Proposal.txt", parent: U, mimeType: "text/plain", text: "Draft", created: "2026-03-14T15:00:00Z" }], run: "previewConversions", expected: "Only Proposal.docx is proposed.", expect: [{ type: "cell", sheet: "Conversion Queue", a1: "F9", value: "Conflict: Proposal.docx gets the same name" }], explain: "Rename one upload, then preview again." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the queue", objective: "Follow the conversion with the sample data.", instructions: "Use the trace, the queue and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count approved, unchanged rows.", "Compare Price list.csv's Modified with Drive.", "Which advanced service method makes the copy?"], verify: { answers: [{ q: "How many files does convertApproved convert with the sample data?", accept: ["2", "two"] }, { q: "Why is Price list.csv skipped?", accept: ["it changed since the preview", "changed since the preview", "it was replaced", "it was changed", "it was updated", "modified after the preview", "replaced after the preview"] }, { q: "Which method converts a file?", accept: ["Drive.Files.copy", "Drive.Files.copy()", "Files.copy", "copy"] }] }, solution: { text: "2; it was replaced on 2026-03-13, after the preview; Drive.Files.copy()." }, explanation: "The approval was for the file as it was." },
    { id: "x2", kind: "modify", title: "Another output folder", objective: "Change a configuration value.", instructions: "Put converted copies in a folder called Google versions.", starter: { dataset: "sample", code: "solution" }, expected: "Proposal is in Uploads / Google versions.", hints: ["Look in CONVERT_CONFIG.", "outputFolderName holds the name.", "The folder is created if missing."], verify: { cases: [{ dataset: "sample", run: "convertApproved", expect: [{ type: "docExists", doc: "Proposal", folder: "Uploads / Google versions" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  outputFolderName: \"Converted\",", replace: "  outputFolderName: \"Google versions\"," }] }, explanation: "Agenda in the old Converted folder is no longer seen, so it would be offered again; move it too." },
    { id: "x3", kind: "build", title: "Say where the copy came from", objective: "Use more of the copy resource.", instructions: "Give each converted copy the description Converted from <original name> on <time>.", starter: { dataset: "sample", code: "solution" }, expected: "Proposal's description is Converted from Proposal.docx on 2026-03-16 09:00.", hints: ["The resource object accepts description.", "Build the text from file.getName() and stamp.", "The original is not changed."], verify: { cases: [{ dataset: "sample", run: "convertApproved", expect: [{ type: "js", expr: "state.drive.items.some(i => i.name === 'Proposal' && i.description === 'Converted from Proposal.docx on 2026-03-16 09:00')", expected: "description on the copy" }, { type: "js", expr: "state.drive.items.find(i => i.id === 'virtual-file-prop').description === ''", expected: "original unchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "{ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()] }", replace: "{ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()], description: \"Converted from \" + file.getName() + \" on \" + stamp }" }] }, explanation: "Anyone who finds the copy can trace it back to the original." },
    { id: "x4", kind: "test", title: "Test upper-case extensions", objective: "Protect conversionPlan() with a unit test.", instructions: "Add a test: conversionPlan(\"SCAN 0042.DOCX\", Word).newName is SCAN 0042. Verify runs your tests on the real code and on a version that only removes lower-case extensions.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Use WORD as the type.", "Expect \"SCAN 0042\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "String(name).replace(/\\.[A-Za-z0-9]{2,5}$/, \"\")", replace: "String(name).replace(/\\.[a-z0-9]{2,5}$/, \"\")" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches lower-case-only extensions" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a name without an extension is kept\"", replace: "    test_(\"upper-case extensions are removed\", () => {\n      assertEqual_(conversionPlan(\"SCAN 0042.DOCX\", WORD).newName, \"SCAN 0042\");\n    }),\n    test_(\"a name without an extension is kept\"" }] }, explanation: "Scanners and older systems often write extensions in capitals." },
    { id: "x5", kind: "extend", title: "Links in the log", objective: "Make the log more useful.", instructions: "Add a Link column to Conversion Log with the converted copy's URL.", starter: { dataset: "sample", code: "solution" }, expected: "Conversion Log!G2 holds the Budget 2026 copy's link.", hints: ["DriveApp.getFileById(copy.id).getUrl().", "Add Link to the header row.", "Write 7 columns instead of 6."], verify: { cases: [{ dataset: "sample", run: "convertApproved", expect: [{ type: "cell", sheet: "Conversion Log", a1: "G1", value: "Link" }, { type: "cell", sheet: "Conversion Log", a1: "G2", value: "virtual://drive/virtual-sheet-0001" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel]);", replace: "      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel, DriveApp.getFileById(copy.id).getUrl()]);" },
      { file: "Code.gs", find: "\"New File ID\", \"New Name\", \"Format\"]);\n    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 6).setValues(log);", replace: "\"New File ID\", \"New Name\", \"Format\", \"Link\"]);\n    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 7).setValues(log);" }] }, explanation: "An existing log with 6 columns gets the Link only for new rows; add the header by hand there." },
  ],
  investigations: [
    { id: "d1", title: "The preview will not start", scenario: "In a copy of the spreadsheet, the preview stops immediately.", start: "invalid", expected: "A queue of 7 files.", actual: "Error: Script Property CONVERT_SOURCE_ID is missing. Run setupConversion() first.", symptoms: ["Nothing is written", "The error names a Script Property", "Drive is unchanged"], objective: "Find which configuration is missing.", hints: ["Read the error.", "Script Properties belong to the script project.", "Which folder holds the uploads?"], cause: { question: "What is the cause?", options: ["CONVERT_SOURCE_ID is not set for this script", "The advanced service is off", "The queue sheet is missing", "The folder is empty"], answer: 0 }, fix: { ops: [{ op: "setProp", key: "CONVERT_SOURCE_ID", value: U }] }, verify: { cases: [{ useCurrentState: true, run: "previewConversions", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "Folder IDs are configuration, not code.", prevention: "Run setupConversion() in every copy, or set the property in Project Settings." },
    { id: "d2", title: "The budget will not convert", scenario: "After someone edited the conversion table, converting marks Budget 2026.xlsx as Failed while Proposal.docx converts fine.", start: "sample", patches: [{ file: "Code.gs", find: "  \"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\": [\"Excel\", \"application/vnd.google-apps.spreadsheet\", \"Google Sheets\"],", replace: "  \"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\": [\"Excel\", \"application/vnd.google-apps.document\", \"Google Sheets\"]," }], expected: "Budget 2026 is a Google Sheets file in Converted.", actual: "Ran without an error, but the budget row says Failed: API call to drive.files.copy failed with error: Conversion from … is not supported.", symptoms: ["The batch finished", "The error comes from drive.files.copy", "The queue still says Google Sheets"], objective: "Find which target type is sent to Drive.", hints: ["Read the whole Failed message.", "Which mimeType does the resource use?", "Look at the Excel line in CONVERSIONS."], cause: { question: "What is the cause?", options: ["The Excel entry sends the Google Docs mimeType, and Drive cannot import a spreadsheet as a document", "The file is too big", "The advanced service is off", "The name has a space"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "convertApproved", expect: [{ type: "cell", sheet: "Conversion Queue", a1: "F4", value: DONE }] }] }, explanation: "The label and the target type must agree; a test that checks targetType would catch it. Because of try…catch the other file still converted.", prevention: "The Excel test in Tests.gs checks the label; extend it to check targetType too." },
    { id: "d3", title: "Agenda converted again", scenario: "After a change to the preview, Agenda.docx is offered every week and Converted now has several files called Agenda.", start: "sample", patches: [{ file: "Code.gs", find: "    if (existing.has(plan.newName.toLowerCase())) {", replace: "    if (false) {" }], expected: "Agenda.docx is Already converted.", actual: "Ran without an error, but the log says Proposed 5 conversions, 0 already converted.", symptoms: ["Agenda.docx is Proposed", "Converted already has Agenda", "Other rows are unchanged"], objective: "Find why existing copies are ignored.", hints: ["Which names does outputNames_() return?", "Where is existing used?", "Read the first check after the plan."], cause: { question: "What is the cause?", options: ["The check against names in Converted no longer runs", "The Converted folder is missing", "Agenda was renamed", "Names are compared with capitals"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewConversions", expect: [{ type: "cell", sheet: "Conversion Queue", a1: "F2", value: "Already converted" }, { type: "log", equals: PREVIEW_LOG }] }] }, explanation: "A batch tool must remember what it did; here the Converted folder is that memory.", prevention: "Keep an already converted file in the test data, like Agenda." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the tool make a converted copy instead of changing the original?", options: ["The original stays exactly as it was, so nothing is lost if the conversion changes formatting", "Drive cannot change files", "Copies are faster", "To save space"], answer: 0, explain: "Preserve originals.", misconception: "Conversion can change layout; keep the source.", codeRef: "h4", concept: "Preservation" },
    { id: "q2", category: "concept", type: "mc", q: "What does an advanced service need before Drive.Files.copy() works?", options: ["Turning on Drive API under Services in the editor (it is listed in appsscript.json)", "An API key in the code", "A paid account", "Nothing"], answer: 0, explain: "Advanced services are enabled per project.", misconception: "No API key: it uses the script's authorization.", codeRef: "h4", concept: "Advanced services" },
    { id: "q3", category: "method", type: "mc", q: "In Drive.Files.copy(resource, fileId), what makes the copy a Google Doc?", options: ["mimeType: \"application/vnd.google-apps.document\" in the resource", "The name ending in .gdoc", "parents", "A separate convert() call"], answer: 0, explain: "The target mimeType asks Drive to import.", misconception: "There is no convert method; copy with a Google type.", codeRef: "h4", concept: "Conversion" },
    { id: "q4", category: "method", type: "mc", q: "What does parents: [output.getId()] do in the resource?", options: ["Puts the copy in the Converted folder", "Moves the original", "Shares the copy", "Names the copy"], answer: 0, explain: "parents is a list of folder IDs.", misconception: "Without it the copy lands next to the original.", codeRef: "h4", concept: "Folders" },
    { id: "q5", category: "prediction", type: "predict", q: "What is conversionPlan(\"Price list.csv\", \"text/csv\").targetLabel?", answer: "Google Sheets", accept: ["Google Sheets", "\"Google Sheets\""], explain: "CSV imports as a spreadsheet.", misconception: "Tables go to Sheets, text to Docs.", codeRef: "h1", concept: "Mapping" },
    { id: "q6", category: "prediction", type: "predict", q: "With maxPerRun 1 and the sample approvals, how many approved files are left for the next run?", answer: "2", accept: ["2", "two"], explain: "Budget converts; after that the limit is reached before Price list and Proposal are checked, so both wait. Price list's change is found on the next run.", misconception: "The limit is checked before the change check.", codeRef: "h5", concept: "Batch limits" },
    { id: "q7", category: "debugging", type: "error", q: "A row says Failed: API call to drive.files.copy failed with error: Conversion from … is not supported. What do you check?", options: ["That the target mimeType is one Drive can import that source type into", "The Script Property", "The approval", "The time zone"], answer: 0, explain: "Investigation 2.", misconception: "The message names both types.", codeRef: "h1", concept: "Errors" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the copy call inside try…catch?", options: ["So one failed file is reported on its row and the rest of the batch still runs", "Apps Script requires it", "To hide errors", "To retry forever"], answer: 0, explain: "Per-item error handling.", misconception: "The error is written, not hidden.", codeRef: "h4", concept: "Robustness" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the resource so the copy is named Proposal: { name: ____, mimeType: plan.targetType, parents: [output.getId()] }", answer: "plan.newName", accept: ["plan.newName", "\"Proposal\""], explain: "v3 uses name; v2 used title.", misconception: "title is the v2 field.", codeRef: "h4", concept: "Resources" },
    { id: "q10", category: "transfer", type: "short", q: "What other batch job would you run as preview, approve, process with per-item errors?", answer: "Exporting Docs to PDF, resizing images, importing CSV files into one sheet, sending invoices, creating calendar events from rows.", rubric: ["Names the job", "Says what is checked before processing", "Says how one failure is reported"], explain: "The pattern is general.", misconception: "Every batch needs a limit and a log.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Batch conversion", focus: "how files are mapped to Google formats, how duplicates are avoided and how Drive.Files.copy() converts",
    planVars: { TYPES: "Word, Excel and CSV files" },
    planTask: "I want a Google Apps Script that converts {{TYPES}} in a Drive folder to Google Docs and Sheets with the advanced Drive service, with a preview and approval, keeping the originals.",
    modifyVars: { FEATURES: "A description on each copy; links in the log; reconversion when the original is newer" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A smarter conversion queue", modifyWhen: "When the team wants to trace and refresh copies.",
    symptom: "One file fails with Conversion from … is not supported while others convert",
    constraints: "Use only documented Drive import conversions; never change, move or delete originals; never convert a file twice; catch errors per file; no API keys",
  }),
  tests: [
    { id: "t1", name: "The queue is rebuilt", kind: "local", dataset: "sample", run: "previewConversions", expect: [{ type: "sheetValues", sheet: "Conversion Queue", values: QUEUE_AFTER }], explain: "Plans, already converted, not supported, kept approvals." },
    { id: "t2", name: "Previewing never changes Drive", kind: "local", dataset: "sample", run: "previewConversions", expect: [{ type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }], explain: "Read-only preview." },
    { id: "t3", name: "Approved files are converted into Converted", kind: "local", dataset: "sample", run: "convertApproved", expect: [{ type: "sheetValues", sheet: "Conversion Queue", range: "F1:F8", values: APPLIED }, { type: "js", expr: "state.drive.items.some(i => i.name === 'Budget 2026' && i.mimeType === 'application/vnd.google-apps.spreadsheet' && i.parent === 'virtual-folder-converted')", expected: "Google Sheets copy in Converted" }], explain: "Copy with a Google type." },
    { id: "t4", name: "Originals are preserved", kind: "local", dataset: "sample", run: "convertApproved", expect: [{ type: "fileIn", id: "virtual-file-prop", folder: "Uploads", name: "Proposal.docx" }, { type: "fileIn", id: "virtual-file-budget", folder: "Uploads", name: "Budget 2026.xlsx" }, { type: "js", expr: "state.drive.items.every(i => !i.trashed)", expected: "nothing trashed" }, { type: "sheetValues", sheet: "Conversion Log", values: CLOG }], explain: "Nothing moved, renamed or deleted." },
    { id: "t5", name: "A missing folder ID stops the run", kind: "local", dataset: "invalid", run: "previewConversions", expect: [{ type: "throws", message: "Script Property CONVERT_SOURCE_ID is missing" }], explain: "Fail fast." },
    { id: "t6", name: "Converting twice converts nothing new", kind: "local", dataset: "sample", runs: ["convertApproved", "convertApproved"], expect: [{ type: "log", equals: "Converted 0, failed 0, skipped 0, waiting for approval 1. Originals were not changed." }, { type: "fileCount", folder: CONV, count: 3 }], explain: "Closed rows stay closed." },
    { id: "t7", name: "Larger data: Rich Text, HTML, capitals and ZIP", kind: "local", dataset: "larger", run: "previewConversions", expect: [{ type: "js", expr: "vals('Conversion Queue').some(r => r[0] === 'Terms.rtf' && r[2] === 'Google Docs' && r[5] === 'Proposed')", expected: "Rich Text proposed" }, { type: "js", expr: "vals('Conversion Queue').some(r => r[0] === 'SCAN 0042.DOCX' && r[3] === 'SCAN 0042')", expected: "upper-case extension removed" }, { type: "js", expr: "vals('Conversion Queue').some(r => r[0] === 'Photos.zip' && r[5] === 'Not supported: kept as it is')", expected: "ZIP not supported" }], explain: "Edge cases." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates the practice folder once", kind: "local", dataset: "empty", runs: ["setupConversion", "setupConversion"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Upload Practice", count: 3 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: a Word file converts", kind: "manual", manual: "Enable the Drive API advanced service, upload a real .docx and .xlsx to the practice folder, run previewConversions, approve both and run convertApproved. Open the Google copies, compare them with the originals, and confirm the originals are unchanged.", explain: "Real conversion quality can only be checked in Google Drive." },
  ],
  extension: {
    title: "Reconvert newer originals",
    brief: "When someone uploads a new version of a file that was already converted, offer to convert it again into a dated copy.",
    requirements: ["Compare the original's last-updated time with the Converted copy's.", "If the original is newer, mark the row Newer original and propose a copy named Name (yyyy-MM-dd).", "Never overwrite or delete the old copy.", "Keep every existing check."],
    acceptance: ["Updating Agenda.docx after its copy offers Agenda (2026-03-16).", "An unchanged Agenda.docx stays Already converted.", "All existing tests still pass."],
    hints: ["Keep a Map of name → last updated in outputNames_().", "Use Utilities.formatDate() for the date in the name.", "Change the status only, not the plan."],
  },
  reflection: ["Which uploads in your Drive would you convert first?", "Who should check converted documents for formatting changes?", "What should happen to the originals after a month?", "How would you explain the Converted folder to the team?", "Which files should never be converted?"],
  reliability: {
    runTwice: "Previewing again keeps approvals for unchanged files and marks finished files Already converted; converting again converts nothing, because closed rows stay closed.",
    missingData: "A missing folder property or queue sheet stops the run with a message; unsupported types are listed and left alone.",
    serviceFails: "A failed conversion is written to its row as Failed: … and the batch continues. If the advanced service is not enabled the run stops with instructions.",
    permissions: "Spreadsheets and full Drive access, through DriveApp and the Drive API advanced service. The script creates copies and one folder; it never deletes, moves or shares files.",
    resources: "Creates the Converted folder inside the upload folder and Google copies in it. Writes Conversion Queue and Conversion Log.",
    recovery: "Originals are untouched. Delete any copy in Converted yourself; Conversion Log lists every new file ID.",
  },
  install: driveInstall({
    advanced: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (replace the editor's copy so the Drive API service is listed)"],
    data: "Run setupConversion() once: it creates an Upload Practice folder with a text, a CSV and an HTML file. Upload your own Word or Excel files there to try those conversions.",
    run: "previewConversions, then approve rows and run convertApproved",
    verify: "Conversion Queue proposes the three practice files; after approval Upload Practice / Converted has a Google Docs Meeting notes, a Google Sheets Price list and a Google Docs Welcome, and the originals are still there.",
    troubleshoot: [
      { problem: "ReferenceError: Drive is not defined, or the run says the Drive API advanced service is not enabled", fix: "In the editor choose Services (+), select Drive API, keep the identifier Drive and version v3, and click Add." },
      { problem: "A row says Failed: … Conversion from … is not supported", fix: "That file type cannot be imported into the target Google type; check the CONVERSIONS table." },
    ],
    reset: "Delete the Converted folder and the queue and log sheets. The originals were not changed. Delete the practice folder yourself when done.",
  }),
  recording: {
    hook: "In this lesson we'll build a batch converter in Google Apps Script that turns a folder of Word and Excel uploads into Google Docs and Sheets with the advanced Drive service, without touching a single original.",
    objectives: ["Enable an advanced service", "Convert with Drive.Files.copy()", "Avoid duplicates and conflicts", "Handle errors per file"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Office files that nobody can edit together.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The uploads", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Seven uploads, one already converted.", expected: "Uploads and Converted.", action: { tab: "run", sheet: "@drive" } },
      { title: "Conversion table", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Only documented imports.", expected: "CONVERSIONS highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "No duplicates", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Never twice, never one name for two.", expected: "The checks highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → 1. Preview → Run", type: "", highlight: "h2", explain: "Four proposed, nothing changed.", expected: "Conversion Queue.", action: { tab: "run", run: "previewConversions", sheet: "Conversion Queue" } },
      { title: "The advanced service", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Copy with a Google mimeType.", expected: "Drive.Files.copy highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h5", explain: "Ask: which approved file is skipped?", expected: "One step per row.", action: { tab: "code", highlight: "h5", trace: true } },
      { title: "Convert", show: "Run tab.", click: "Function menu → 2. Convert → Run", type: "", highlight: "h4", explain: "Two copies; originals untouched.", expected: "Converted in Drive.", action: { tab: "run", run: "convertApproved", sheet: "@drive" } },
      { title: "Conflicts", show: "Experiment 5.", click: "Experiments → Two files, one name", type: "", highlight: "h3", explain: "Proposal.docx and Proposal.txt.", expected: "A conflict row.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → The budget will not convert", type: "", highlight: "h1", explain: "The target type must fit the source.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A smarter conversion queue", type: "", highlight: "", explain: "Descriptions, links, reconversion.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a converter that previews, preserves originals and survives a bad file. Next, we'll audit who can see the files in a folder.",
    optional: "Show the larger dataset: Rich Text, HTML and an upper-case .DOCX.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.", "Open Services and confirm Drive API v3 is listed.", "Run setupConversion and complete the authorization.", "Upload a real Word file to the practice folder.", "Run previewConversions and approve the rows.", "Run convertApproved.", "Open a converted copy and the original side by side.", "Show Conversion Log."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Batch Convert Word and Excel Files to Google Docs and Sheets",
    alt: "Convert Office Files in Google Drive with the Advanced Drive Service, Keeping Originals",
    thumbnail: "Word and Excel icons turning into Docs and Sheets icons with the originals kept, text \"Convert, keep the originals\".",
    chapters: ["Office files in Drive", "Enabling the advanced service", "The conversion table", "Planning names", "Never twice", "The queue", "Drive.Files.copy()", "Errors per file", "Debug a wrong target type", "Extend with AI"],
  },
  officialReferences: [
    { label: "Advanced Drive service", url: "https://developers.google.com/apps-script/advanced/drive" },
    { label: "Drive API v3 files.copy", url: "https://developers.google.com/workspace/drive/api/reference/rest/v3/files/copy" },
    { label: "Drive import and export formats", url: "https://developers.google.com/workspace/drive/api/guides/ref-export-formats" },
  ],
  glossary: [
    ["Advanced service", "A Google API that a script turns on under Services, such as the Drive API."],
    ["Conversion", "Making a Google Docs or Sheets file from an uploaded file such as .docx or .xlsx."],
    ["MIME type", "A label for a file's format, such as text/csv."],
    ["Resource", "The object describing a file in an API call, such as { name, mimeType, parents }."],
    ["Batch", "A group of items processed in one run."],
    ["Idempotent", "Running it again gives the same result instead of doing the work twice."],
    ["Original", "The uploaded file, which this tool never changes."],
  ],
};
