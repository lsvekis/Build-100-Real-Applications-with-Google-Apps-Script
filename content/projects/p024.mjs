// Project 24 — File Naming Standardization Tool. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-024-file-naming-standardization-tool/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-024-file-naming-standardization-tool/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p024 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const PREVIEW_FN = between(SRC, "function previewNames() {", "\n}\n");
const APPLY_FN = between(SRC, "function applyApprovedRenames() {", "\n}\n");
const APPLY_STUB = "function applyApprovedRenames() {\n  // Step 4: rename approved files.\n}\n";
const STAGE2 = swap(swap(SRC, PREVIEW_FN, `function previewNames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const settings = readSettings(readTable_(ss, NAME_CONFIG.settingsSheet));
  const folder = DriveApp.getFolderById(requireProperty_(NAME_CONFIG.folderProperty));
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    const google = f.getMimeType().indexOf("application/vnd.google-apps.") === 0;
    console.log(f.getName() + " → " + standardName(f.getName(), f.getDateCreated(), google, settings, tz));
  }
}
`), APPLY_FN, APPLY_STUB);
const STAGE3 = swap(SRC, APPLY_FN, APPLY_STUB);

const F = "virtual-folder-client";
const PDF = "application/pdf", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const DRIVE = { folders: [{ id: F, name: "Client Files" }], files: [
  { id: "virtual-file-launch", name: "2026-01-15 Launch Plan.pdf", parent: F, mimeType: PDF, created: "2026-01-15T20:00:00Z" },
  { id: "virtual-file-budget", name: "budget   v2 (1).xlsx", parent: F, mimeType: XLSX, created: "2026-02-20T14:10:00Z" },
  { id: "virtual-file-notes", name: "Copy of meeting_notes_20260310", parent: F, doc: "! Notes", created: "2026-03-10T15:00:00Z" },
  { id: "virtual-file-inv1", name: "FINAL invoice northwind 2026-03-02.pdf", parent: F, mimeType: PDF, created: "2026-03-02T15:00:00Z" },
  { id: "virtual-file-inv2", name: "Invoice Northwind 2026-03-02.pdf", parent: F, mimeType: PDF, created: "2026-03-03T15:00:00Z" },
  { id: "virtual-file-logo", name: "Company logo.png", parent: F, mimeType: "image/png", created: "2025-11-12T16:45:00Z" },
] };
const LARGER_DRIVE = { folders: DRIVE.folders, files: DRIVE.files.concat([
  { id: "virtual-file-scan", name: "Scan_2026_02_28 receipt.JPG", parent: F, mimeType: "image/jpeg", created: "2026-03-01T15:00:00Z" },
  { id: "virtual-file-q", name: "Q1.Review notes", parent: F, doc: "! Q1", created: "2026-03-05T15:00:00Z" },
  { id: "virtual-file-draft", name: "draft - proposal - Lakeside.docx", parent: F, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", created: "2026-03-09T15:00:00Z" },
  { id: "virtual-file-ord", name: "order 20261399.csv", parent: F, mimeType: "text/csv", created: "2026-02-11T15:00:00Z" },
]) };
const SETTINGS = [["Setting", "Value"], ["Case", "Title"], ["Separator", " "], ["Remove Words", "copy of; final; draft"]];
const PH = ["Current Name", "Proposed Name", "Approve", "Status", "File ID"];
const CONFLICT = "Conflict: same name as FINAL invoice northwind 2026-03-02.pdf";
const PREVIEW = [PH,
  ["2026-01-15 Launch Plan.pdf", "2026-01-15 Launch Plan.pdf", "", "Already standard", "virtual-file-launch"],
  ["budget   v2 (1).xlsx", "2026-02-20 Budget V2.xlsx", "", "Proposed", "virtual-file-budget"],
  ["Copy of meeting_notes_20260310", "2026-03-10 Meeting Notes", "Yes", "Proposed", "virtual-file-notes"],
  ["FINAL invoice northwind 2026-03-02.pdf", "2026-03-02 Invoice Northwind.pdf", "Yes", "Proposed", "virtual-file-inv1"],
  ["Invoice Northwind 2026-03-02.pdf", "", "", CONFLICT, "virtual-file-inv2"],
  ["logo.PNG", "2025-11-12 Logo.png", "Yes", "Proposed", "virtual-file-logo"]];
const PREVIEW_AFTER = [PH,
  ["2026-01-15 Launch Plan.pdf", "2026-01-15 Launch Plan.pdf", "", "Already standard", "virtual-file-launch"],
  ["budget   v2 (1).xlsx", "2026-02-20 Budget V2.xlsx", "", "Proposed", "virtual-file-budget"],
  ["Company logo.png", "2025-11-12 Company Logo.png", "", "Proposed", "virtual-file-logo"],
  ["Copy of meeting_notes_20260310", "2026-03-10 Meeting Notes", "Yes", "Proposed", "virtual-file-notes"],
  ["FINAL invoice northwind 2026-03-02.pdf", "2026-03-02 Invoice Northwind.pdf", "Yes", "Proposed", "virtual-file-inv1"],
  ["Invoice Northwind 2026-03-02.pdf", "", "", CONFLICT, "virtual-file-inv2"]];
const STAMP = "2026-03-16 09:00";
const APPLIED = [["Status"], ["Already standard"], ["Proposed"], ["Renamed " + STAMP], ["Renamed " + STAMP], [CONFLICT], ["Skipped: renamed since preview"]];
const RLOG = [["Time", "File ID", "Old Name", "New Name"], [STAMP, "virtual-file-notes", "Copy of meeting_notes_20260310", "2026-03-10 Meeting Notes"], [STAMP, "virtual-file-inv1", "FINAL invoice northwind 2026-03-02.pdf", "2026-03-02 Invoice Northwind.pdf"]];
const PREVIEW_LOG = "Proposed 4 renames, 1 already standard, 1 conflict(s). Drive was not changed.";
const APPLY_LOG = "Renamed 2, skipped 1, waiting for approval 1";
const ds = (label, sheets, drive = DRIVE) => ({ label, sheets, props: { NAMING_FOLDER_ID: F }, drive });
const UNDO_FN = `/** Gives files in Rename Log their old names back, if they still have the new one. Marks each row in column E. */
function undoRenames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(NAME_CONFIG.logSheet);
  if (!sheet) return 0;
  const values = sheet.getDataRange().getValues();
  let undone = 0;
  for (let i = values.length - 1; i >= 1; i--) {
    const [time, id, oldName, newName, mark] = values[i];
    if (mark) continue;
    const file = DriveApp.getFileById(String(id));
    if (file.getName() === newName) {
      file.setName(oldName);
      values[i][4] = "Undone";
      undone++;
    } else {
      values[i][4] = "Not undone: name changed";
    }
  }
  values[0][4] = "Undo";
  sheet.getRange(1, 1, values.length, 5).setValues(values.map(r => [r[0], r[1], r[2], r[3], r[4] || ""]));
  console.log("Undone " + undone);
  return undone;
}`;

export default {
  number: 24,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Give every file in a folder a consistent name, \"2026-03-02 Invoice Northwind.pdf\": preview the new names with dates found in the old ones, catch names that would collide, then rename only approved files whose name has not changed since the preview, logging every old name.",
  problem: "Folders fill with names like FINAL invoice northwind, Copy of meeting_notes and budget v2 (1). Nobody can sort them by date or find the latest version, and renaming hundreds of files by hand is slow and error-prone.",
  audience: "Teams with shared client or project folders, administrators and anyone who imports files from many sources.",
  value: "Names that sort by date and read the same way, changed only with approval and fully reversible from the log.",
  preview: "With the sample data a preview from earlier is waiting with three approvals. Applying it renames the meeting notes and the FINAL invoice. The logo is skipped because someone renamed it to Company logo.png after the preview. Previewing again proposes 2026-03-10-style names for four files, finds that Invoice Northwind 2026-03-02.pdf would get the same name as the other invoice and reports it as a conflict, and changes nothing in Drive.",
  prerequisites: ["Project 22 (plan, approve, apply)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Split a file name into a base name and an extension.",
    "Find dates in several formats with a regular expression and validate them.",
    "Clean and recase words using settings from a sheet.",
    "Detect name conflicts before anything is renamed.",
    "Rename only approved files with File.setName() after checking the name is unchanged.",
    "Keep a log of old and new names so every rename can be undone.",
  ],
  concepts: {
    js: [
      { name: "Regular expressions with groups", text: "/(\\d{4})[-_]?(\\d{2})[-_]?(\\d{2})/ captures year, month and day." },
      { name: "String.split() and join()", text: "Remove words by splitting on \" word \" and joining." },
      { name: "Map", text: "taken maps lower-case names to the file that owns them." },
      { name: "Composite keys", text: "Approvals are kept by File ID + current name." },
      { name: "String.slice()", text: "Cuts names to the maximum length." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById() and getFileById() open the folder and files." },
      { name: "File", text: "getName(), getDateCreated(), getMimeType() and setName()." },
      { name: "Utilities", text: "formatDate() turns the created date into yyyy-MM-dd in the spreadsheet's time zone." },
    ],
    classes: [
      { name: "File", text: "setName() changes only the name; ID, sharing and history stay the same." },
      { name: "Settings object", text: "{ caseStyle, separator, removeWords } read once from Naming Settings." },
    ],
    methods: [
      { name: "File.setName(name)", returns: "File", params: "String", text: "Renames the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#setName(String)" },
      { name: "File.getDateCreated()", returns: "Date", params: "none", text: "When the file was created in Drive.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getDateCreated()" },
      { name: "File.getMimeType()", returns: "String", params: "none", text: "Google files (application/vnd.google-apps.*) have no extension.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getMimeType()" },
      { name: "RegExp.prototype.exec(text)", returns: "Array or null", params: "String", text: "The match and its groups.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec" },
      { name: "Utilities.formatDate(date, tz, format)", returns: "String", params: "Date, String, String", text: "Formats the created date.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Treating everything after the last dot as an extension, so \"Q1.Review notes\" loses part of its name.",
      "Accepting 20261399 as a date.",
      "Renaming without checking for another file that will get the same name.",
      "Renaming from an old preview after someone has renamed the file by hand.",
      "Not logging the old name, so a bad rule cannot be undone.",
    ],
    limitations: [
      "Dates are recognized as year-month-day only; 10/03/2026 is ambiguous and left alone.",
      "Only files directly in the folder are renamed; subfolders are not opened.",
      "Drive allows duplicate names, so conflicts with files in other folders are not checked.",
      "Names are cut at 80 characters without regard to word boundaries.",
    ],
  },
  requirements: [
    "Read Naming Settings (Case: Title, Lower or Upper; Separator; Remove Words separated by semicolons) and stop with a message for an unknown Case.",
    "previewNames(): for each file in the folder, sorted by name, propose \"yyyy-MM-dd Words.ext\" using a date in the name or the created date; Google files get no extension; never change Drive.",
    "Mark names that are already standard, and report a conflict when two files would get the same name or a proposal equals another file's standard name.",
    "Keep approvals only for files whose current name is still the one in the earlier preview.",
    "applyApprovedRenames(): rename approved Proposed rows whose current name is unchanged; otherwise mark them Skipped.",
    "Log every rename with time, File ID, old and new name. Never delete, move or share files.",
  ],
  entry: "previewNames",
  functions: [
    { name: "previewNames", label: "1. Preview standard names (no changes)", file: "Code.gs" },
    { name: "applyApprovedRenames", label: "2. Apply approved renames", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupNaming", label: "Create a practice folder and settings if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Name rules, preview, conflicts, approved renames and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for extensions, dates, words, case and settings" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice folder with untidy names and the settings sheet" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Rename Preview",
  outputSheet: "Rename Preview",
  datasets: {
    sample: ds("Sample (an earlier preview with 3 approvals)", { "Naming Settings": SETTINGS, "Rename Preview": PREVIEW }),
    larger: ds("Larger (underscore dates, a dotted Google Doc name, an impossible date)", { "Naming Settings": SETTINGS, "Rename Preview": [PH] }, LARGER_DRIVE),
    invalid: ds("Invalid Naming Settings (Case is Titel)", { "Naming Settings": SETTINGS.map((r, i) => i === 1 ? ["Case", "Titel"] : r), "Rename Preview": PREVIEW }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Preview rebuilt", dataset: "sample", run: "previewNames", table: PREVIEW_AFTER, expect: [{ type: "sheetValues", sheet: "Rename Preview", values: PREVIEW_AFTER }] },
    { label: "Status after applying approved renames", dataset: "sample", run: "applyApprovedRenames", table: APPLIED, expect: [{ type: "sheetValues", sheet: "Rename Preview", range: "D1:D7", values: APPLIED }] },
    { label: "Rename Log", dataset: "sample", run: "applyApprovedRenames", table: RLOG, expect: [{ type: "sheetValues", sheet: "Rename Log", values: RLOG }] },
    { label: "Execution log of applyApprovedRenames", dataset: "sample", run: "applyApprovedRenames", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Naming Settings (Case, Separator, Remove Words)", "Rename Preview (proposals, approvals, status)", "Rename Log (every rename with the old name)"],
    values: [{ key: "Case", value: "Title", note: "Title, Lower or Upper" }, { key: "Remove Words", value: "copy of; final; draft", note: "words or phrases removed from names" }, { key: "NAME_CONFIG.maxLength", value: "80", note: "longest name before the extension" }],
    scriptProperties: [{ key: "NAMING_FOLDER_ID", value: "folder whose files are renamed", note: "set by setupNaming()" }],
    folderIds: [{ key: "NAMING_FOLDER_ID", note: "only files directly in this folder" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Settings", kind: "data", highlight: "h1", input: "Naming Settings", output: "{ caseStyle, separator, removeWords }", methods: ["getValues()", "split()"], text: "The convention is data.", errors: "Naming Settings: Case must be Title, Lower or Upper." },
      { id: "parse", label: "Read the old name", kind: "process", highlight: "h2", input: "File name", output: "Base, extension, date", methods: ["RegExp.exec()"], text: "Extension and date first.", errors: "impossible dates are ignored" },
      { id: "name", label: "Build the new name", kind: "process", highlight: "h3", input: "Words, date, settings", output: "Standard name", methods: ["cleanWords()", "applyCase()"], text: "Date, words, extension.", errors: "" },
      { id: "conflicts", label: "Conflicts", kind: "validate", highlight: "h4", input: "All proposals", output: "Proposed, standard or conflict", methods: ["Map"], text: "No two files get one name.", errors: "Conflict: same name as …" },
      { id: "apply", label: "Rename and log", kind: "output", highlight: "h5", input: "Approved rows", output: "Renamed files, Rename Log", methods: ["setName()"], text: "Only if the name is unchanged.", errors: "Skipped: renamed since preview" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The convention as settings", file: "Code.gs", start: "function readSettings(values) {", end: "  return { caseStyle, separator, removeWords };",
      explain: "Naming Settings has one Setting and Value per row. They are read into a plain object: the case style (checked against the three allowed values), the separator between words (a space if empty) and the words to remove, split on semicolons, trimmed and lower-cased.",
      why: "Teams disagree about naming; settings let them change the convention without code.",
      input: "Case Title · Separator \" \" · Remove Words \"copy of; final; draft\"", output: "{ caseStyle: \"title\", separator: \" \", removeWords: [\"copy of\", \"final\", \"draft\"] }",
      methods: ["String.prototype.split()", "String.prototype.toLowerCase()", "Array.prototype.indexOf()"], concepts: ["settings sheet", "validation"],
      risks: "An unknown Case such as Titel would silently fall back to some style; stopping is clearer (investigation 1).",
      modify: "Add a Prefix setting placed after the date (exercise 3)." },
    { id: "h2", title: "Dates in old names", file: "Code.gs", start: "function findDate(text) {", end: "  return { date: m[1] + \"-\" + m[2] + \"-\" + m[3], rest:",
      explain: "The pattern looks for four digits, an optional - or _, two digits, an optional - or _, and two digits. A month outside 1–12 or a day outside 1–31 is not accepted as a date. The date is returned as yyyy-mm-dd and removed from the text, so it does not appear twice.",
      why: "A date already in the name is usually the document's real date, which is better than the upload date.",
      input: "\"Copy of meeting_notes_20260310\"", output: "{ date: \"2026-03-10\", rest: \"Copy of meeting_notes_ \" }",
      methods: ["RegExp.prototype.exec()", "String.prototype.slice()"], concepts: ["regular expressions", "validation"],
      risks: "Requiring dashes would leave 20260310 in the words (investigation 3).",
      modify: "Also accept names like \"March 10 2026\"." },
    { id: "h3", title: "Build the standard name", file: "Code.gs", start: "function standardName(name, created, isGoogleFile, settings, tz) {", end: "  return result + parts.ext;",
      explain: "Google Docs, Sheets and Slides have no extension, so the whole name is the base. Otherwise the extension is split off and lower-cased. The date comes from the name or, if none, from the created date in the spreadsheet's time zone. The remaining words are cleaned (underscores become spaces, copy markers like (1) and configured words are removed), recased and joined. The result is cut to the maximum length and the extension is put back.",
      why: "One pure function decides every name, so it can be tested with plain strings.",
      input: "\"FINAL invoice northwind 2026-03-02.pdf\"", output: "\"2026-03-02 Invoice Northwind.pdf\"",
      methods: ["Utilities.formatDate()", "Array.prototype.join()"], concepts: ["pure functions", "composition"],
      risks: "Splitting extensions from Google file names would cut \"Q1.Review notes\" into \"Q1\" and \".Review notes\".",
      modify: "Keep version numbers like v2 at the end of the name." },
    { id: "h4", title: "Catch conflicts first", file: "Code.gs", start: "  const proposals = files.map(", end: "    return [f.name, proposed, approvals.get(f.id + \"|\" + f.name) || \"\", \"Proposed\", f.id];",
      explain: "All proposals are computed first. Names that are already standard are entered into the taken Map, because those files keep their names. Then each other file's proposal is checked, ignoring capital letters: if it is taken, the row is a conflict naming the file that owns the name; otherwise the name is reserved and proposed. Approvals typed earlier are kept only when the file still has the name it had in that preview.",
      why: "Two files with the same name are confusing in Drive, and the second rename would hide which is which.",
      input: "Two invoices that both become \"2026-03-02 Invoice Northwind.pdf\"", output: "The first is Proposed; the second is \"Conflict: same name as FINAL invoice northwind 2026-03-02.pdf\"",
      methods: ["Map.prototype.has()", "Map.prototype.set()"], concepts: ["conflict detection", "composite keys"],
      risks: "Forgetting to reserve standard names lets a rename copy an existing name (investigation 2).",
      modify: "Suggest a numbered alternative such as \"(2)\" for conflicts." },
    { id: "h5", title: "Rename only what is unchanged", file: "Code.gs", start: "    const file = DriveApp.getFileById(String(row[cols[\"File ID\"]]));", end: "    log.push([stamp, row[cols[\"File ID\"]], row[cols[\"Current Name\"]], row[cols[\"Proposed Name\"]]]);",
      explain: "For an approved Proposed row the file is opened by ID. If its name is no longer the Current Name in the preview, someone renamed it since, so the row is skipped. Otherwise setName() renames it, Status records the time and the log keeps the old and new names.",
      why: "An approval applies to the name the person saw, not to whatever the file is called today.",
      input: "logo row: preview says logo.PNG, Drive says Company logo.png", output: "\"Skipped: renamed since preview\"",
      methods: ["DriveApp.getFileById()", "File.getName()", "File.setName()"], concepts: ["optimistic checks", "audit log"],
      risks: "Without the check, the rename would overwrite a name someone chose on purpose.",
      modify: "Record Session.getActiveUser().getEmail() in the log." },
  ],
  buildSteps: [
    { title: "Look at the names", action: "Open the Data tab: Naming Settings and the earlier Rename Preview. Then look at Client Files in the Drive and Docs tab.", control: "Data tab", data: "3 settings, a preview with 3 approvals, and 6 files.", expected: "Which file has a different name now than in the preview?", explain: "logo.PNG is now Company logo.png.", checkpoint: { label: "Settings, preview and folder are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Rename Preview", rows: 7 }, { type: "fileCount", folder: "Client Files", count: 6 }] } },
    { title: "Compute standard names", action: "Write findDate(), cleanWords() and standardName(), and log each proposal. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Copy of meeting_notes_20260310 → 2026-03-10 Meeting Notes.", explain: "One pure function per decision.", checkpoint: { label: "Names are standardized", cases: [{ dataset: "sample", run: "previewNames", expect: [{ type: "log", includes: ["Copy of meeting_notes_20260310 → 2026-03-10 Meeting Notes", "FINAL invoice northwind 2026-03-02.pdf → 2026-03-02 Invoice Northwind.pdf", "Company logo.png → 2025-11-12 Company Logo.png"] }] }, { dataset: "invalid", run: "previewNames", expect: [{ type: "throws", message: "Naming Settings: Case must be Title, Lower or Upper." }] }] } },
    { title: "Write the preview", action: "Sort the files, detect conflicts, keep valid approvals and write the preview without changing Drive. Click Check Step.", control: "Check Step", code: STAGE3, expected: "4 proposed, 1 standard, 1 conflict; Drive unchanged.", explain: "Conflicts are found before anything changes.", checkpoint: { label: "The preview is written", cases: [{ dataset: "sample", run: "previewNames", expect: [{ type: "sheetValues", sheet: "Rename Preview", values: PREVIEW_AFTER }, { type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Apply approved renames", action: "Write applyApprovedRenames(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Renamed 2, skipped 1, waiting for approval 1; the second run renames nothing.", explain: "Approved, unchanged, renamed, logged.", checkpoint: { label: "Approved files are renamed", cases: [{ dataset: "sample", run: "applyApprovedRenames", expect: [{ type: "docExists", doc: "2026-03-10 Meeting Notes", folder: "Client Files" }, { type: "docExists", doc: "Company logo.png", folder: "Client Files" }, { type: "log", equals: APPLY_LOG }] }, { dataset: "sample", runs: ["applyApprovedRenames", "applyApprovedRenames"], expect: [{ type: "log", equals: "Renamed 0, skipped 0, waiting for approval 1" }, { type: "rowCount", sheet: "Rename Log", rows: 3 }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets["Rename Preview"] || [];
  const now = { "virtual-file-logo": "Company logo.png" };
  const steps = [{ label: "Settings", detail: (sheets["Naming Settings"] || []).slice(1).map(r => r[0] + ": " + JSON.stringify(r[1])).join(" · "), state: "" }];
  let renamed = 0;
  P.slice(1).forEach(r => {
    if (r[3] !== "Proposed") { steps.push({ label: r[0], detail: r[3], state: renamed + " renamed" }); return; }
    if (!["yes", "y", "true"].includes(String(r[2]).trim().toLowerCase())) { steps.push({ label: r[0], detail: "→ " + r[1] + " · waiting for approval", state: renamed + " renamed" }); return; }
    if (now[r[4]] && now[r[4]] !== r[0]) { steps.push({ label: r[0], detail: "approved, but the file is now called " + now[r[4]] + " → skipped", state: renamed + " renamed" }); return; }
    renamed++;
    steps.push({ label: r[0], detail: "approved and unchanged → setName(\\"" + r[1] + "\\")", state: renamed + " renamed" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the budget", start: "sample", predict: { question: "Approve the budget row and apply. What is the file called afterwards?", choices: ["2026-02-20 Budget V2.xlsx", "budget   v2 (1).xlsx", "2026-02-20 Budget.xlsx"], answer: "2026-02-20 Budget V2.xlsx" }, change: "Set Rename Preview!C3 to Yes.", ops: [{ op: "setCell", sheet: "Rename Preview", a1: "C3", value: "Yes" }], run: "applyApprovedRenames", expected: "3 renamed.", expect: [{ type: "docExists", doc: "2026-02-20 Budget V2.xlsx", folder: "Client Files" }], explain: "The created date is used, because the name had no date." },
    { id: "e2", title: "Lower case names", start: "sample", predict: { question: "Set Case to Lower and preview. What is proposed for the budget?", choices: ["2026-02-20 budget v2.xlsx", "2026-02-20 Budget V2.xlsx", "2026-02-20 BUDGET V2.XLSX"], answer: "2026-02-20 budget v2.xlsx" }, change: "Set Naming Settings!B2 to Lower.", ops: [{ op: "setCell", sheet: "Naming Settings", a1: "B2", value: "Lower" }], run: "previewNames", expected: "Every proposal is lower case.", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B3", value: "2026-02-20 budget v2.xlsx" }], explain: "Case is a setting; extensions are always lower case." },
    { id: "e3", title: "Underscores between words", start: "sample", predict: { question: "Set Separator to _ and preview. What happens to 2026-01-15 Launch Plan.pdf?", choices: ["It is proposed as 2026-01-15 Launch_Plan.pdf", "It stays Already standard", "It becomes a conflict"], answer: "It is proposed as 2026-01-15 Launch_Plan.pdf" }, change: "Set Naming Settings!B3 to _.", ops: [{ op: "setCell", sheet: "Naming Settings", a1: "B3", value: "_" }], run: "previewNames", expected: "Launch Plan and Meeting Notes are joined with _.", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B2", value: "2026-01-15 Launch_Plan.pdf" }, { type: "cell", sheet: "Rename Preview", a1: "D2", value: "Proposed" }], explain: "Changing the convention makes standard names non-standard." },
    { id: "e4", title: "Remove version numbers", start: "sample", predict: { question: "Add v2 to Remove Words and preview. What is proposed for the budget?", choices: ["2026-02-20 Budget.xlsx", "2026-02-20 Budget V2.xlsx", "2026-02-20.xlsx"], answer: "2026-02-20 Budget.xlsx" }, change: "Set Naming Settings!B4 to copy of; final; draft; v2.", ops: [{ op: "setCell", sheet: "Naming Settings", a1: "B4", value: "copy of; final; draft; v2" }], run: "previewNames", expected: "2026-02-20 Budget.xlsx.", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B3", value: "2026-02-20 Budget.xlsx" }], explain: "Remove Words handles words and phrases." },
    { id: "e5", title: "Resolve the conflict", start: "sample", predict: { question: "Someone renames the second invoice to Invoice Northwind 2026-03-03.pdf. What does the preview say now?", choices: ["Proposed: 2026-03-03 Invoice Northwind.pdf", "Still a conflict", "Already standard"], answer: "Proposed: 2026-03-03 Invoice Northwind.pdf" }, change: "Rename the file virtual-file-inv2 in Drive.", ops: [{ op: "patchItem", id: "virtual-file-inv2", set: { name: "Invoice Northwind 2026-03-03.pdf" } }], run: "previewNames", expected: "No conflicts.", expect: [{ type: "cell", sheet: "Rename Preview", a1: "D7", value: "Proposed" }, { type: "cell", sheet: "Rename Preview", a1: "B7", value: "2026-03-03 Invoice Northwind.pdf" }], explain: "Conflicts are resolved by people, who know which date is right." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the preview", objective: "Follow the rename logic with the sample data.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count approved rows whose name is unchanged.", "Compare the logo's name in the preview and in Drive.", "Which File method renames?"], verify: { answers: [{ q: "How many files does applyApprovedRenames rename with the sample data?", accept: ["2", "two"] }, { q: "Why is the logo skipped?", accept: ["it was renamed since the preview", "renamed since preview", "its name changed", "the name changed", "someone renamed it", "renamed by hand"] }, { q: "Which File method renames a file?", accept: ["setName", "setName()", "file.setName"] }] }, solution: { text: "2; it was renamed to Company logo.png after the preview; File.setName()." }, explanation: "The approval was for logo.PNG, not for Company logo.png." },
    { id: "x2", kind: "modify", title: "Shorter names", objective: "Change a configuration value.", instructions: "Set the maximum length to 20 characters (before the extension).", starter: { dataset: "sample", code: "solution" }, expected: "The invoice is proposed as 2026-03-02 Invoice N.pdf.", hints: ["Look in NAME_CONFIG.", "maxLength holds the number.", "The extension is added after cutting."], verify: { cases: [{ dataset: "sample", run: "previewNames", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B6", value: "2026-03-02 Invoice N.pdf" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxLength: 80,", replace: "  maxLength: 20," }] }, explanation: "Long names are cut; a real convention would cut on word boundaries." },
    { id: "x3", kind: "build", title: "A prefix setting", objective: "Add a setting to the convention.", instructions: "Read an optional Prefix setting and put it after the date: 2026-03-02 NW Invoice Northwind.pdf.", starter: { dataset: "sample", code: "solution" }, expected: "With Prefix NW the invoice is 2026-03-02 NW Invoice Northwind.pdf.", hints: ["Return prefix from readSettings().", "Insert it before the title in standardName().", "Skip it when it is empty."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Naming Settings", row: ["Prefix", "NW"] }], run: "previewNames", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B6", value: "2026-03-02 NW Invoice Northwind.pdf" }] }, { dataset: "sample", run: "previewNames", expect: [{ type: "sheetValues", sheet: "Rename Preview", values: PREVIEW_AFTER, label: "Without a prefix nothing changes" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  return { caseStyle, separator, removeWords };", replace: "  const prefix = String(map.Prefix || \"\").trim();\n  return { caseStyle, separator, removeWords, prefix };" },
      { file: "Code.gs", find: "  let result = date + (title ? \" \" + title : \"\");", replace: "  let result = date + (settings.prefix ? \" \" + settings.prefix : \"\") + (title ? \" \" + title : \"\");" }] }, explanation: "A new setting flows through one object. Update the readSettings() test in Tests.gs, which compares the whole object." },
    { id: "x4", kind: "test", title: "Test other copy markers", objective: "Protect cleanWords() with a unit test.", instructions: "Add a test: cleanWords(\"report (2)\", []) is [\"report\"]. Verify runs your tests on the real code and on a version that only removes (1).", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the copy-marker test.", "Use (2) instead of (1).", "No remove words are needed."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: ".replace(/\\(\\d+\\)/g, \" \")", replace: ".replace(/\\(1\\)/g, \" \")" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the narrow pattern" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"settings are read and remove words trimmed\"", replace: "    test_(\"any numbered copy marker is removed\", () => {\n      assertEqual_(cleanWords(\"report (2)\", []), [\"report\"]);\n    }),\n    test_(\"settings are read and remove words trimmed\"" }] }, explanation: "Drive numbers duplicates (1), (2), (3)…; test more than the first." },
    { id: "x5", kind: "extend", title: "Undo renames", objective: "Use the log to reverse changes.", instructions: "Add undoRenames(): for each Rename Log row not yet marked, if the file still has the new name, give it back the old name and write Undone in column E (header Undo).", starter: { dataset: "sample", code: "solution" }, expected: "After apply and undo, the meeting notes are called Copy of meeting_notes_20260310 again.", hints: ["Read the log with getDataRange().getValues().", "Compare file.getName() with the New Name.", "Write column E so a second undo does nothing."], verify: { cases: [{ dataset: "sample", runs: ["applyApprovedRenames", "undoRenames"], expect: [{ type: "docExists", doc: "Copy of meeting_notes_20260310", folder: "Client Files" }, { type: "docExists", doc: "FINAL invoice northwind 2026-03-02.pdf", folder: "Client Files" }, { type: "cell", sheet: "Rename Log", a1: "E2", value: "Undone" }] }, { dataset: "sample", runs: ["applyApprovedRenames", "undoRenames", "undoRenames"], expect: [{ type: "log", includes: "Undone 0" }] }] }, solution: { patches: [{ file: "Code.gs", append: UNDO_FN }] }, explanation: "Because every rename was logged, a bad convention can be reversed in one run." },
  ],
  investigations: [
    { id: "d1", title: "The preview will not start", scenario: "A colleague changed the Case setting and now the preview stops immediately.", start: "sample", ops: [{ op: "setCell", sheet: "Naming Settings", a1: "B2", value: "Titel" }], expected: "A preview with 4 proposals.", actual: "Error: Naming Settings: Case must be Title, Lower or Upper.", symptoms: ["Nothing is written", "The error names a setting", "Drive is unchanged"], objective: "Find which setting is not accepted.", hints: ["Read the error.", "Look at Naming Settings!B2.", "Only three values are allowed."], cause: { question: "What is the cause?", options: ["Case is spelled Titel, which is not an allowed value", "The folder is missing", "Remove Words is empty", "The preview sheet is full"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Naming Settings", a1: "B2", value: "Title" }] }, verify: { cases: [{ useCurrentState: true, run: "previewNames", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "Settings are validated before any name is computed.", prevention: "Use a dropdown with Title, Lower and Upper for the Case value." },
    { id: "d2", title: "A rename that copies a name", scenario: "Someone already renamed one copy of the budget by hand to 2026-02-20 Budget V2.xlsx. The preview proposes exactly that name for the other copy, and nobody noticed the duplicate until after applying.", start: "sample", ops: [{ op: "addFile", id: "virtual-file-budget-std", name: "2026-02-20 Budget V2.xlsx", parent: F, mimeType: XLSX, created: "2026-02-20T14:10:00Z" }], patches: [{ file: "Code.gs", find: "  files.forEach((f, i) => { if (proposals[i] === f.name) taken.set(f.name.toLowerCase(), f.name); });\n", replace: "" }], expected: "budget   v2 (1).xlsx is a conflict with 2026-02-20 Budget V2.xlsx.", actual: "Ran without an error, but budget   v2 (1).xlsx is Proposed with a name another file already has.", symptoms: ["Two files would share one name", "The standard file is listed as Already standard", "Other conflicts are still found"], objective: "Find why an existing standard name is not reserved.", hints: ["Which names are in taken before the loop?", "Standard files keep their names.", "Look for the line that reserves them."], cause: { question: "What is the cause?", options: ["Names that are already standard are no longer reserved before checking proposals", "Names are compared with capitals", "The created date is wrong", "Approvals are kept"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "previewNames", expect: [{ type: "cell", sheet: "Rename Preview", a1: "D4", value: "Conflict: same name as 2026-02-20 Budget V2.xlsx" }] }] }, explanation: "Conflict checks must include names that will not change.", prevention: "Keep a file with an already-standard duplicate name in the test data." },
    { id: "d3", title: "The date appears twice", scenario: "After the date pattern was \"simplified\", the meeting notes are proposed as 2026-03-10 Meeting Notes 20260310.", start: "sample", patches: [{ file: "Code.gs", find: "  const m = /(\\d{4})[-_]?(\\d{2})[-_]?(\\d{2})/.exec(text);", replace: "  const m = /(\\d{4})-(\\d{2})-(\\d{2})/.exec(text);" }], expected: "2026-03-10 Meeting Notes.", actual: "Ran without an error, but the notes are proposed as 2026-03-10 Meeting Notes 20260310.", symptoms: ["Names with dashes are fine", "The date at the front comes from the created date", "The old date stays in the words"], objective: "Find which date formats the pattern accepts.", hints: ["Which names contain dates without dashes?", "Read the pattern in findDate().", "What does ? after [-_] mean?"], cause: { question: "What is the cause?", options: ["The pattern now requires dashes, so 20260310 is not found and stays in the name", "The created date is wrong", "Remove Words is wrong", "Title case adds digits"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewNames", expect: [{ type: "cell", sheet: "Rename Preview", a1: "B5", value: "2026-03-10 Meeting Notes" }] }] }, explanation: "The sample created date happens to be the same day, which hid the problem in the date part.", prevention: "The unit test with notes_20260310 catches it (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are conflicts found before anything is renamed?", options: ["So two files never end up with the same name because of the script", "Drive refuses duplicate names", "Renaming is slow", "To keep approvals"], answer: 0, explain: "Check the whole plan first.", misconception: "Drive allows duplicates, which is exactly why the script must prevent them.", codeRef: "h4", concept: "Conflicts" },
    { id: "q2", category: "concept", type: "mc", q: "Why does an approval stop counting when the file's name changed?", options: ["The person approved a change from the old name, not from whatever it is called now", "setName() fails", "IDs change on rename", "To save time"], answer: 0, explain: "Approvals are tied to File ID and name.", misconception: "The ID stays the same on rename; the name is the check.", codeRef: "h5", concept: "Approvals" },
    { id: "q3", category: "method", type: "mc", q: "What does file.setName(\"x.pdf\") change?", options: ["Only the file's name; its ID, sharing and history stay the same", "The file type", "The file's folder", "Its owner"], answer: 0, explain: "Renaming is safe for links.", misconception: "Links use the ID, so they keep working.", codeRef: "h5", concept: "Renaming" },
    { id: "q4", category: "method", type: "mc", q: "Why are Google Docs names not split at the last dot?", options: ["Google files have no extension, so a dot is part of the name", "They cannot contain dots", "getName() removes dots", "Docs are always renamed"], answer: 0, explain: "Q1.Review notes is one name.", misconception: "Extensions belong to uploaded files.", codeRef: "h3", concept: "Extensions" },
    { id: "q5", category: "prediction", type: "predict", q: "What does findDate(\"order 20261399\").date return?", answer: "\"\"", accept: ["\"\"", "empty", "empty string", "''", "nothing"], explain: "Month 13 is not valid.", misconception: "Eight digits are not always a date.", codeRef: "h2", concept: "Validation" },
    { id: "q6", category: "prediction", type: "predict", q: "What is the standard name of \"report_final.DOCX\" created on 2026-03-05, with the sample settings?", answer: "2026-03-05 Report.docx", accept: ["2026-03-05 Report.docx"], explain: "Final is removed, the extension lower-cased.", misconception: "Underscores become spaces before words are removed.", codeRef: "h3", concept: "Composition" },
    { id: "q7", category: "debugging", type: "error", q: "The preview stops with Naming Settings: Case must be Title, Lower or Upper. What do you check?", options: ["The Case value in Naming Settings", "The folder ID", "The file names", "The approvals"], answer: 0, explain: "Investigation 1.", misconception: "Settings errors stop the run before Drive is read.", codeRef: "h1", concept: "Settings" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is standardName() a pure function?", options: ["It can be tested with plain strings and dates, and gives the same result every time", "Apps Script requires it", "It runs faster", "It changes Drive"], answer: 0, explain: "Decisions in pure functions; changes in one place.", misconception: "Pure means no reads from Drive or Sheets.", codeRef: "h3", concept: "Testability" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the pattern so an optional dash or underscore is allowed: /(\\d{4})[-_]____(\\d{2})/", answer: "?", accept: ["?"], explain: "? makes the previous item optional.", misconception: "* would allow many separators.", codeRef: "h2", concept: "Regular expressions" },
    { id: "q10", category: "transfer", type: "short", q: "What other data could you standardize with preview, conflict check and approval?", answer: "Sheet tab names, Gmail label names, contact names in a CRM, product codes in a catalog, calendar event titles.", rubric: ["Names the data", "Says what a conflict would be", "Says how changes are reviewed"], explain: "Standardization with review is general.", misconception: "Conflicts exist in every naming system.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "File naming tool", focus: "how dates, words and extensions become a standard name and how conflicts are caught",
    planVars: { CONVENTION: "yyyy-MM-dd Client Title.ext" },
    planTask: "I want a Google Apps Script that renames files in a Drive folder to the convention {{CONVENTION}}, with a preview, conflict check and approval before any rename.",
    modifyVars: { FEATURES: "A Prefix setting; numbered alternatives for conflicts; cutting long names at word boundaries" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A richer naming convention", modifyWhen: "When the convention needs more parts or smarter conflicts.",
    symptom: "A file is proposed with a name another file in the folder already has",
    constraints: "Preview never changes Drive; rename only approved rows whose name is unchanged; log every old name; never delete, move or share files",
  }),
  tests: [
    { id: "t1", name: "The preview is rebuilt", kind: "local", dataset: "sample", run: "previewNames", expect: [{ type: "sheetValues", sheet: "Rename Preview", values: PREVIEW_AFTER }], explain: "Proposals, standard names, conflicts and kept approvals." },
    { id: "t2", name: "Previewing never changes Drive", kind: "local", dataset: "sample", run: "previewNames", expect: [{ type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }], explain: "Read-only preview." },
    { id: "t3", name: "Only approved, unchanged files are renamed", kind: "local", dataset: "sample", run: "applyApprovedRenames", expect: [{ type: "sheetValues", sheet: "Rename Preview", range: "D1:D7", values: APPLIED }, { type: "docExists", doc: "2026-03-02 Invoice Northwind.pdf", folder: "Client Files" }, { type: "docExists", doc: "budget   v2 (1).xlsx", folder: "Client Files" }], explain: "Approval plus a name check." },
    { id: "t4", name: "Renames are logged with the old name", kind: "local", dataset: "sample", run: "applyApprovedRenames", expect: [{ type: "sheetValues", sheet: "Rename Log", values: RLOG }, { type: "log", equals: APPLY_LOG }], explain: "Undo is possible by hand." },
    { id: "t5", name: "An unknown Case stops the preview", kind: "local", dataset: "invalid", run: "previewNames", expect: [{ type: "throws", message: "Naming Settings: Case must be Title, Lower or Upper." }], explain: "Fail fast." },
    { id: "t6", name: "Applying twice renames nothing new", kind: "local", dataset: "sample", runs: ["applyApprovedRenames", "applyApprovedRenames"], expect: [{ type: "log", equals: "Renamed 0, skipped 0, waiting for approval 1" }, { type: "rowCount", sheet: "Rename Log", rows: 3 }], explain: "Closed rows stay closed." },
    { id: "t7", name: "Larger data: underscores, dotted Google names, impossible dates", kind: "local", dataset: "larger", run: "previewNames", expect: [{ type: "js", expr: "vals('Rename Preview').some(r => r[0] === 'Scan_2026_02_28 receipt.JPG' && r[1] === '2026-02-28 Scan Receipt.jpg')", expected: "underscore date found" }, { type: "js", expr: "vals('Rename Preview').some(r => r[0] === 'Q1.Review notes' && r[1] === '2026-03-05 Q1.review Notes')", expected: "Google file keeps its dot" }, { type: "js", expr: "vals('Rename Preview').some(r => r[0] === 'order 20261399.csv' && r[1] === '2026-02-11 Order 20261399.csv')", expected: "impossible date ignored" }, { type: "js", expr: "vals('Rename Preview').some(r => r[0] === 'draft - proposal - Lakeside.docx' && r[1] === '2026-03-09 Proposal Lakeside.docx')", expected: "draft removed, dashes split words" }], explain: "Edge cases of the convention." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupNaming", "setupNaming"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Naming Practice", count: 4 }, { type: "rowCount", sheet: "Naming Settings", rows: 4 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: links survive a rename", kind: "manual", manual: "Install the script, run setupNaming and previewNames, approve two rows and run applyApprovedRenames. Copy a renamed file's link from before the rename (from the log's File ID) and confirm it still opens the file.", explain: "Link behaviour can only be checked in Drive." },
  ],
  extension: {
    title: "Client codes from a lookup",
    brief: "Add the client's short code to each name, using a Clients sheet that maps words in the name to codes.",
    requirements: ["A Clients sheet with Name and Code (Northwind → NW).", "The first client name found in the old name adds its code after the date.", "Names without a client are unchanged.", "Conflicts are still detected."],
    acceptance: ["The Northwind invoice becomes 2026-03-02 NW Invoice Northwind.pdf.", "The logo stays 2025-11-12 Company Logo.png.", "All existing tests still pass."],
    hints: ["Read Clients into a Map.", "Search the lower-case base name.", "Pass the code to standardName() through settings."],
  },
  reflection: ["What naming convention does your team actually use?", "Who should approve renames in a shared folder?", "Which old names would your rules get wrong?", "When is the created date the wrong date?", "How would you announce a rename to people who use the files?"],
  reliability: {
    runTwice: "Previewing again keeps valid approvals; applying again renames nothing, because renamed and skipped rows are closed.",
    missingData: "Missing sheets, columns or an invalid Case stop the run with a message; files without dates use the created date.",
    serviceFails: "If a file was deleted, getFileById() throws and the run stops; earlier renames in that run are logged once Status is written on the next successful run.",
    permissions: "Spreadsheets and full Drive access, because files are renamed. Nothing is deleted, moved or shared.",
    resources: "Renames approved files in the folder. Writes Rename Preview and Rename Log.",
    recovery: "Every old name is in Rename Log; rename back by hand or with the undo function from exercise 5.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupNaming() once: it creates a Naming Practice folder with four untidy text file names and the Naming Settings sheet. The folder ID is saved in Script Properties.",
    run: "previewNames, then approve rows and run applyApprovedRenames",
    verify: "Rename Preview proposes 2026-03-02 Invoice Northwind.txt for the invoice; after approval the file has that name and Rename Log lists the old one.",
    troubleshoot: [
      { problem: "Every name gets today's date", fix: "The files were created today; dates in names are used first, so add one to test." },
      { problem: "A row says Skipped: renamed since preview", fix: "Someone renamed the file; preview again and approve the new proposal." },
    ],
    reset: "Rename files back using Rename Log and delete the preview and log sheets. Delete the practice folder yourself when done.",
  }),
  recording: {
    hook: "In this lesson we'll build a file naming tool in Google Apps Script that gives every file a name that sorts by date, without ever renaming something nobody approved.",
    objectives: ["Parse dates and extensions", "Build names from settings", "Catch conflicts", "Rename with approval and a log"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "FINAL, Copy of, (1).", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The folder", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Six untidy names.", expected: "Client Files.", action: { tab: "run", sheet: "@drive" } },
      { title: "Settings", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "The convention is data.", expected: "readSettings highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Dates", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Three date formats, one pattern.", expected: "findDate highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "The new name", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Date, words, extension.", expected: "standardName highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → 1. Preview → Run", type: "", highlight: "h4", explain: "One conflict, nothing renamed.", expected: "Rename Preview.", action: { tab: "run", run: "previewNames", sheet: "Rename Preview" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h5", explain: "Ask: which approved row will be skipped?", expected: "One step per row.", action: { tab: "code", highlight: "h5", trace: true } },
      { title: "Change the convention", show: "Experiment 3.", click: "Experiments → Underscores between words", type: "", highlight: "", explain: "Standard names change too.", expected: "Launch_Plan.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → A rename that copies a name", type: "", highlight: "h4", explain: "Reserve the names that stay.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A richer naming convention", type: "", highlight: "", explain: "Prefixes and smarter conflicts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a naming tool with preview, conflict checks, approvals and a full log. Next, we'll turn a whole Drive into a searchable inventory.",
    optional: "Show the larger dataset: a Google Doc with a dot in its name.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupNaming and complete the authorization.", "Run previewNames and show the proposals.", "Approve two rows.", "Run applyApprovedRenames.", "Show the new names in Drive.", "Show Rename Log.", "Run previewNames again and show the new Already standard rows."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Standardize Google Drive File Names Safely",
    alt: "Rename Drive Files with Preview and Approval in Apps Script",
    thumbnail: "Messy file names turning into dated names, text \"Rename with a preview\".",
    chapters: ["Untidy names", "The convention as settings", "Extensions", "Finding dates", "Cleaning words", "Conflicts", "Keeping approvals", "Renaming safely", "Debug a duplicate name", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.setName()", url: "https://developers.google.com/apps-script/reference/drive/file#setName(String)" },
    { label: "File.getDateCreated()", url: "https://developers.google.com/apps-script/reference/drive/file#getDateCreated()" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
  ],
  glossary: [
    ["Naming convention", "An agreed pattern for names, such as date then title."],
    ["Extension", "The part after the last dot that names a file's format, such as .pdf."],
    ["Copy marker", "Text like (1) that Drive or a computer adds to duplicate names."],
    ["Conflict", "Two files that would get the same name."],
    ["Title case", "Each word starts with a capital letter."],
    ["Composite key", "Two values used together to identify something, such as File ID and name."],
    ["Undo log", "A record of old values that lets changes be reversed."],
  ],
};
