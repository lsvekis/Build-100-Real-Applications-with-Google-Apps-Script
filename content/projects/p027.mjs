// Project 27 — Document Archive Management Application. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-027-document-archive-management/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-027-document-archive-management/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p027 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const PREVIEW_FN = between(SRC, "function previewArchive() {", "\n}\n");
const APPLY_FN = between(SRC, "function applyApprovedArchive() {", "\n}\n");
const APPLY_STUB = "function applyApprovedArchive() {\n  // Step 4: archive approved files.\n}\n";
const STAGE2 = swap(swap(SRC, PREVIEW_FN, `function previewArchive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(readTable_(ss, ARCHIVE_CONFIG.rulesSheet));
  const root = DriveApp.getFolderById(requireProperty_(ARCHIVE_CONFIG.rootProperty));
  const now = new Date();
  listFiles_(root).forEach(f => {
    const age = Math.floor((now.getTime() - f.updated.getTime()) / 86400000);
    const rule = matchRule(Object.assign({ age: age }, f), rules);
    console.log(f.name + " (" + age + " days) → " + (rule ? rule.name : "no rule"));
  });
}
`), APPLY_FN, APPLY_STUB);
const STAGE3 = swap(SRC, APPLY_FN, APPLY_STUB);

const PDF = "application/pdf", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const R = "virtual-folder-projects", CON = "virtual-folder-contracts", REP = "virtual-folder-reports", ACT = "virtual-folder-active", ARC = "virtual-folder-archive", A24 = "virtual-folder-archive-2024";
const FOLDERS = [
  { id: R, name: "Projects", created: "2022-01-10T15:00:00Z" },
  { id: ACT, name: "Active", parent: R, created: "2022-01-10T15:00:00Z" },
  { id: CON, name: "Contracts", parent: R, created: "2022-01-10T15:00:00Z" },
  { id: REP, name: "Reports", parent: R, created: "2022-01-10T15:00:00Z" },
  { id: ARC, name: "Archive", parent: R, created: "2024-12-31T15:00:00Z" },
  { id: A24, name: "2024", parent: ARC, created: "2024-12-31T15:00:00Z" },
];
const FILES = [
  { id: "virtual-file-nwc", name: "Northwind contract 2023.pdf", parent: CON, mimeType: PDF, size: 312480, created: "2023-05-01T15:00:00Z", updated: "2023-05-10T15:00:00Z" },
  { id: "virtual-file-lkc", name: "Lakeside contract 2025.pdf", parent: CON, mimeType: PDF, size: 298000, created: "2025-09-01T15:00:00Z", updated: "2025-09-01T15:00:00Z" },
  { id: "virtual-file-tpl", name: "Contract template", parent: CON, doc: "! Contract\nParties", created: "2023-01-10T15:00:00Z", updated: "2024-01-10T15:00:00Z", starred: true },
  { id: "virtual-file-q3", name: "Q3 report 2025", parent: REP, doc: "! Q3\nSales", created: "2025-07-01T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
  { id: "virtual-file-q4", name: "Q4 report 2025", parent: REP, doc: "! Q4\nSales", created: "2026-01-05T15:00:00Z", updated: "2026-01-15T15:00:00Z" },
  { id: "virtual-file-wk", name: "Weekly report 2025-06-02.pdf", parent: REP, mimeType: PDF, size: 64000, created: "2025-06-02T15:00:00Z", updated: "2025-06-02T15:00:00Z" },
  { id: "virtual-file-road", name: "Roadmap", parent: ACT, doc: "! Roadmap", created: "2025-11-01T15:00:00Z", updated: "2026-03-10T15:00:00Z" },
  { id: "virtual-file-logo", name: "Old logo.png", parent: ACT, mimeType: "image/png", size: 15360, created: "2023-11-20T15:00:00Z", updated: "2023-11-20T15:00:00Z" },
  { id: "virtual-file-b24", name: "Budget 2024.xlsx", parent: A24, mimeType: XLSX, size: 20480, created: "2024-01-05T15:00:00Z", updated: "2024-12-20T15:00:00Z" },
];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS.concat([
  { id: "virtual-folder-con-old", name: "Signed", parent: CON, created: "2022-01-10T15:00:00Z" },
  { id: "virtual-folder-con2023", name: "Contracts 2023", parent: R, created: "2023-01-10T15:00:00Z" },
]), files: FILES.concat([
  { id: "virtual-file-sig", name: "Signed Northwind 2022.pdf", parent: "virtual-folder-con-old", mimeType: PDF, size: 100000, created: "2022-03-01T15:00:00Z", updated: "2022-03-01T15:00:00Z" },
  { id: "virtual-file-c23", name: "Draft contract.pdf", parent: "virtual-folder-con2023", mimeType: PDF, size: 90000, created: "2025-01-10T15:00:00Z", updated: "2025-01-10T15:00:00Z" },
  { id: "virtual-file-photo", name: "Team photo 2023.jpg", parent: ACT, mimeType: "image/jpeg", size: 1048576, created: "2023-06-01T15:00:00Z", updated: "2023-06-01T15:00:00Z" },
]) };
const RH = ["Rule", "Folder", "Type", "Name Contains", "Not Modified For (Days)", "Archive To"];
const RULES = [RH,
  ["Old contracts", "Contracts", "PDF", "", 365, "Contracts / {year}"],
  ["Old reports", "Reports", "", "report", 180, "Reports / {year}"],
  ["Anything untouched for two years", "*", "", "", 730, "Untouched / {year}"]];
const D = (iso) => ({ __date: iso });
const PH = ["File", "Folder", "Modified", "Age (Days)", "Rule", "Archive To", "Approve", "Status", "File ID"];
const ANY = "Anything untouched for two years";
const PREVIEW = [PH,
  ["Northwind contract 2023.pdf", "Projects / Contracts", D("2023-05-10T15:00:00Z"), 1033, "Old contracts", "Contracts / 2023", "Yes", "Proposed", "virtual-file-nwc"],
  ["Old logo.png", "Projects / Active", D("2023-11-20T15:00:00Z"), 839, ANY, "Untouched / 2023", "", "Proposed", "virtual-file-logo"],
  ["Contract template", "Projects / Contracts", D("2024-01-10T15:00:00Z"), 788, ANY, "Untouched / 2024", "", "Protected (starred)", "virtual-file-tpl"],
  ["Weekly report 2025-06-02.pdf", "Projects / Reports", D("2025-06-02T15:00:00Z"), 279, "Old reports", "Reports / 2025", "Yes", "Proposed", "virtual-file-wk"],
  ["Q3 report 2025", "Projects / Reports", D("2025-08-01T15:00:00Z"), 220, "Old reports", "Reports / 2025", "Yes", "Proposed", "virtual-file-q3"]];
const PREVIEW_AFTER = [PH,
  ["Northwind contract 2023.pdf", "Projects / Contracts", D("2023-05-10T15:00:00Z"), 1040, "Old contracts", "Contracts / 2023", "Yes", "Proposed", "virtual-file-nwc"],
  ["Old logo.png", "Projects / Active", D("2023-11-20T15:00:00Z"), 846, ANY, "Untouched / 2023", "", "Proposed", "virtual-file-logo"],
  ["Contract template", "Projects / Contracts", D("2024-01-10T15:00:00Z"), 795, ANY, "Untouched / 2024", "", "Protected (starred)", "virtual-file-tpl"],
  ["Weekly report 2025-06-02.pdf", "Projects / Reports", D("2025-06-02T15:00:00Z"), 286, "Old reports", "Reports / 2025", "Yes", "Proposed", "virtual-file-wk"]];
const STAMP = "2026-03-16 09:00", DONE = "Archived " + STAMP;
const APPLIED = [["Status"], [DONE], ["Proposed"], ["Protected (starred)"], [DONE], ["Skipped: changed since the preview"]];
const ALOG = [["Time", "File ID", "File", "From Folder", "Archived To", "Rule"], [STAMP, "virtual-file-nwc", "Northwind contract 2023.pdf", "Projects / Contracts", "Archive / Contracts / 2023", "Old contracts"], [STAMP, "virtual-file-wk", "Weekly report 2025-06-02.pdf", "Projects / Reports", "Archive / Reports / 2025", "Old reports"]];
const PREVIEW_LOG = "Proposed 3 files for the archive, 1 protected by a star. Drive was not changed.";
const APPLY_LOG = "Archived 2, skipped 1, waiting for approval 1. Nothing was deleted.";
const ds = (label, sheets, drive = DRIVE) => ({ label, sheets, props: { ARCHIVE_ROOT_ID: R }, drive });
const TRACE_ROWS = JSON.stringify(PREVIEW.slice(1).map(r => [r[0], r[4], r[5], r[6], r[7], r[8]]));

export default {
  number: 27,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Keep working folders clear by archiving documents nobody has touched for a while. Rules in a sheet say which folder, type, name and age qualify and where each file goes, such as Archive / Contracts / 2023. A preview lists every candidate, starred files are protected, and only approved, unchanged files are moved.",
  problem: "Old contracts, reports and images pile up next to current work. People hesitate to clean up because they do not know what is safe to move, and a script that moves files on its own can surprise a colleague who still needs one.",
  audience: "Office managers, project leads and records keepers who need a regular, explainable archive routine.",
  value: "Archiving that follows written rules, that people approve file by file, and that can be undone from the log.",
  preview: "With the sample data an earlier preview with three approvals is waiting. Archiving moves Northwind contract 2023.pdf to Archive / Contracts / 2023 and the June weekly report to Archive / Reports / 2025, creating those folders. Q3 report 2025 is skipped because someone edited it after the preview. Previewing again proposes three files, shows the starred Contract template as Protected, and does not look inside the Archive folder.",
  prerequisites: ["Project 22 (rules, plan, approve, apply)", "Project 26 (unchanged checks)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Read archive rules from a sheet and validate each row with a message that names it.",
    "Match files to the first rule whose folder, type, name and age apply.",
    "Build target paths from patterns such as Contracts / {year}.",
    "Protect starred files and leave the Archive folder out of the search.",
    "Move only approved files that are unchanged since the preview, creating folders as needed.",
    "Log every archive move so it can be reversed.",
  ],
  concepts: {
    js: [
      { name: "for…of with continue", text: "matchRule() skips to the next rule as soon as one condition fails." },
      { name: "Object.assign()", text: "Adds the computed age to a copy of the file object." },
      { name: "String.prototype.split() and join()", text: "Turns Contracts / {year} into folder names and back." },
      { name: "Template tokens", text: "{year} and {folder} are replaced in each path part." },
      { name: "First match wins", text: "Rule order is part of the configuration." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById() and getFileById()." },
      { name: "Folder", text: "getFiles(), getFolders(), getFoldersByName() and createFolder() build the archive tree." },
      { name: "File", text: "getLastUpdated(), isStarred(), isTrashed() and moveTo()." },
    ],
    classes: [
      { name: "Rule object", text: "{ name, folder, mimeType, nameContains, days, target } from one row." },
      { name: "File", text: "moveTo() keeps the ID, sharing and history." },
    ],
    methods: [
      { name: "File.isStarred()", returns: "Boolean", params: "none", text: "Whether the person running the script starred the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#isStarred()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "none", text: "When the file was last changed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the file into the archive folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Finds an existing year folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates a missing year folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    ],
    mistakes: [
      "Using the created date, so a file edited yesterday counts as old.",
      "Searching the Archive folder, so archived files are proposed again.",
      "Matching a folder name by prefix, so Contracts 2023 counts as Contracts.",
      "Archiving without a preview, or from an old preview after the file changed.",
      "Writing a rule without a number of days and archiving everything.",
    ],
    limitations: [
      "Starring is personal: a file is protected only if the person running the script starred it.",
      "Last updated reflects edits, not views; a file read every day but never edited still counts as old.",
      "Only files below one root folder are archived.",
      "Files are moved, not converted or compressed; archived files still use storage.",
    ],
  },
  requirements: [
    "Read Archive Rules (Rule, Folder, Type, Name Contains, Not Modified For (Days), Archive To) in order; stop with the row number for a missing or invalid number of days, an unknown Type or an empty Archive To.",
    "List every file below ARCHIVE_ROOT_ID except the top-level Archive folder, and match each to the first rule whose folder (or subfolder), type, name and age apply.",
    "previewArchive(): write the matches oldest first with the target folder; mark starred files Protected (starred); keep approvals only for files whose Modified time is unchanged; never change Drive.",
    "applyApprovedArchive(): move approved Proposed rows into Archive / target, creating folders as needed, unless the file changed, was starred or trashed since the preview.",
    "Log every move with the folder it came from and the rule.",
    "Never trash, delete or share anything.",
  ],
  entry: "previewArchive",
  functions: [
    { name: "previewArchive", label: "1. Preview the archive (no changes)", file: "Code.gs" },
    { name: "applyApprovedArchive", label: "2. Archive approved files", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupArchive", label: "Create a practice folder and rules if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Rules, matching, target paths, protected files, safe moves and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for rule reading, matching and target paths" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice folder and the Archive Rules sheet" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Archive Preview",
  outputSheet: "Archive Preview",
  datasets: {
    sample: ds("Sample (an earlier preview with 3 approvals)", { "Archive Rules": RULES, "Archive Preview": PREVIEW }),
    larger: ds("Larger (a Signed subfolder, a look-alike folder name, a photo)", { "Archive Rules": RULES, "Archive Preview": [PH] }, LARGER_DRIVE),
    invalid: ds("Invalid Archive Rules (Not Modified For is \"half a year\")", { "Archive Rules": RULES.map((r, i) => i === 2 ? r.slice(0, 4).concat(["half a year", r[5]]) : r), "Archive Preview": PREVIEW }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Preview rebuilt", dataset: "sample", run: "previewArchive", table: PREVIEW_AFTER, expect: [{ type: "sheetValues", sheet: "Archive Preview", values: PREVIEW_AFTER }] },
    { label: "Status after archiving", dataset: "sample", run: "applyApprovedArchive", table: APPLIED, expect: [{ type: "sheetValues", sheet: "Archive Preview", range: "H1:H6", values: APPLIED }] },
    { label: "Archive Log", dataset: "sample", run: "applyApprovedArchive", table: ALOG, expect: [{ type: "sheetValues", sheet: "Archive Log", values: ALOG }] },
    { label: "Execution log of applyApprovedArchive", dataset: "sample", run: "applyApprovedArchive", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Archive Rules (one rule per row, first match wins)", "Archive Preview (candidates, approvals, status)", "Archive Log (every move)"],
    values: [{ key: "Folder", value: "Contracts or *", note: "a folder path below the root, with its subfolders; * or blank for every folder" }, { key: "Archive To", value: "Contracts / {year}", note: "{year} is the year last modified, {folder} the file's folder name" }, { key: "ARCHIVE_CONFIG.archiveFolderName", value: "Archive", note: "top-level folder below the root that receives files and is never searched" }],
    scriptProperties: [{ key: "ARCHIVE_ROOT_ID", value: "folder whose files are archived", note: "set by setupArchive()" }],
    folderIds: [{ key: "ARCHIVE_ROOT_ID", note: "the folder, its subfolders and its Archive folder" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "rules", label: "Rules", kind: "data", highlight: "h1", input: "Archive Rules", output: "Rule objects in order", methods: ["getValues()"], text: "Each row checked.", errors: "Archive Rules row 3: …" },
      { id: "list", label: "List files", kind: "data", highlight: "h5", input: "Root folder", output: "Plain file objects", methods: ["getFiles()", "getFolders()"], text: "Archive folder skipped.", errors: "" },
      { id: "match", label: "Match", kind: "process", highlight: "h2", input: "File, age, rules", output: "First matching rule", methods: ["for…of"], text: "Folder, type, name, age.", errors: "" },
      { id: "target", label: "Target folder", kind: "process", highlight: "h3", input: "Rule, file", output: "Contracts / 2023", methods: ["formatDate()"], text: "Tokens replaced.", errors: "" },
      { id: "apply", label: "Archive", kind: "output", highlight: "h4", input: "Approved, unchanged rows", output: "Moved files, Archive Log", methods: ["moveTo()", "createFolder()"], text: "Never trashed.", errors: "Skipped: changed since the preview" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Rules that explain their own errors", file: "Code.gs", start: "function readRules(values) {", end: "      throw new Error(where + \"Archive To is empty.\");",
      explain: "Columns are found by header name. Each non-empty row becomes a rule. The number of days must be positive; a word such as half a year stops the run with the row number. The Type must be one of the names in ARCHIVE_TYPES, where Image means any image type. Archive To may not be empty. An empty Folder means every folder.",
      why: "An invalid rule could archive far too much; it is better to stop and say which row to fix.",
      input: "Row 3: Not Modified For (Days) = \"half a year\"", output: "Error: Archive Rules row 3: Not Modified For (Days) must be a positive number.",
      methods: ["Number()", "String.prototype.trim()"], concepts: ["validation", "rules as data"],
      risks: "Without the check, Number(\"half a year\") is NaN and the rule silently never matches (investigation 1).",
      modify: "Allow 1y or 6m as well as a number of days." },
    { id: "h2", title: "First matching rule", file: "Code.gs", start: "function matchRule(file, rules) {", end: "    if (file.age < rule.days) continue;",
      explain: "Rules are checked in order. A rule's folder matches the file's folder or any folder below it, but not a folder that only starts with the same letters. Type Image is stored as image/, and a type that ends with / matches every MIME type that starts with it, so PNG and JPEG both count. The name must contain the rule's text, and the file must be at least as old as the limit. The first rule that passes every check is returned.",
      why: "Specific rules (contracts) go first and a general rule (anything untouched for two years) last.",
      input: "Old logo.png in Active, 846 days", output: "Anything untouched for two years",
      methods: ["String.prototype.indexOf()", "for…of"], concepts: ["rule order", "guard clauses"],
      risks: "Checking only indexOf(rule.folder) would treat Contracts 2023 as Contracts (exercise 4).",
      modify: "Add an Exclude Words column." },
    { id: "h3", title: "Target folders from a pattern", file: "Code.gs", start: "function archivePath(rule, file, tz) {", end: "    .map(p => p.replace(\"{year}\", year).replace(\"{folder}\", folderName))",
      explain: "The year is the year the file was last modified, in the spreadsheet's time zone. The pattern is split on /, each part trimmed, and {year} and {folder} replaced, so Contracts / {year} becomes Contracts / 2023 and Untouched / {year} becomes Untouched / 2023.",
      why: "Year folders keep the archive browsable without anyone filing by hand.",
      input: "Contracts / {year}, modified 2023-05-10", output: "\"Contracts / 2023\"",
      methods: ["Utilities.formatDate()", "String.prototype.replace()"], concepts: ["templates", "paths"],
      risks: "Using the current year would put every file in 2026.",
      modify: "Add a {month} token." },
    { id: "h4", title: "Archive only what is unchanged", file: "Code.gs", start: "    const file = DriveApp.getFileById(String(row[cols[\"File ID\"]]));", end: "    file.moveTo(target);",
      explain: "For an approved Proposed row the file is opened by ID. If it is trashed, starred, or its last-updated time differs from the Modified time in the preview, the row is skipped. Otherwise ensurePath_() opens or creates each folder of the target inside Archive, and moveTo() moves the file there.",
      why: "Someone editing a report is the clearest sign it is not ready for the archive.",
      input: "Q3 report 2025: preview says 2025-08-01, Drive says 2026-03-12", output: "\"Skipped: changed since the preview\"",
      methods: ["File.getLastUpdated()", "File.isStarred()", "File.moveTo()"], concepts: ["optimistic checks", "reversible changes"],
      risks: "Without the check, a file edited after approval would disappear from its working folder.",
      modify: "Add a description to each archived file (exercise 5)." },
    { id: "h5", title: "Never search the archive", file: "Code.gs", start: "function listFiles_(root) {", end: "      if (!next.relPath && sub.getName() === ARCHIVE_CONFIG.archiveFolderName) continue;",
      explain: "A queue walks the folders below the root. Each file becomes a plain object with its display path (Projects / Contracts) and its path relative to the root (Contracts), which the rules use. At the top level, the folder called Archive is not added to the queue.",
      why: "Archived files must not be proposed again, or moved between year folders.",
      input: "Projects with Active, Contracts, Reports and Archive", output: "8 files; Budget 2024.xlsx in Archive is not listed",
      methods: ["Folder.getFiles()", "Folder.getFolders()", "File.isStarred()"], concepts: ["queues", "exclusions"],
      risks: "Without the skip, files in Archive match the general rule and are proposed again (investigation 2).",
      modify: "Skip any folder whose name starts with an underscore." },
  ],
  buildSteps: [
    { title: "Look at the rules", action: "Open the Data tab: Archive Rules and the earlier Archive Preview. Then look at Projects in the Drive and Docs tab.", control: "Data tab", data: "3 rules, a preview with 3 approvals, and 9 files.", expected: "Which file is protected, and why?", explain: "Contract template is starred.", checkpoint: { label: "Rules, preview and folders are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Archive Rules", rows: 4 }, { type: "fileCount", folder: "Projects / Reports", count: 3 }] } },
    { title: "Match files to rules", action: "Write readRules(), listFiles_() and matchRule(), and log the rule for each file. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Northwind contract 2023.pdf (1040 days) → Old contracts.", explain: "First match wins.", checkpoint: { label: "Files are matched", cases: [{ dataset: "sample", run: "previewArchive", expect: [{ type: "log", includes: ["Northwind contract 2023.pdf (1040 days) → Old contracts", "Lakeside contract 2025.pdf (195 days) → no rule", "Old logo.png (846 days) → Anything untouched for two years"] }] }, { dataset: "invalid", run: "previewArchive", expect: [{ type: "throws", message: "Archive Rules row 3: Not Modified For (Days) must be a positive number." }] }] } },
    { title: "Write the preview", action: "Build target paths, protect starred files, keep valid approvals and write the preview without changing Drive. Click Check Step.", control: "Check Step", code: STAGE3, expected: "3 proposed, 1 protected; Drive unchanged.", explain: "People see exactly what would move where.", checkpoint: { label: "The preview is written", cases: [{ dataset: "sample", run: "previewArchive", expect: [{ type: "sheetValues", sheet: "Archive Preview", values: PREVIEW_AFTER }, { type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Archive approved files", action: "Write applyApprovedArchive(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Archived 2, skipped 1, waiting 1; the second run archives nothing.", explain: "Approved, unchanged, moved, logged.", checkpoint: { label: "Approved files are archived", cases: [{ dataset: "sample", run: "applyApprovedArchive", expect: [{ type: "fileIn", id: "virtual-file-nwc", folder: "Projects / Archive / Contracts / 2023" }, { type: "fileIn", id: "virtual-file-q3", folder: "Projects / Reports" }, { type: "log", equals: APPLY_LOG }] }, { dataset: "sample", runs: ["applyApprovedArchive", "applyApprovedArchive"], expect: [{ type: "log", equals: "Archived 0, skipped 0, waiting for approval 1. Nothing was deleted." }, { type: "rowCount", sheet: "Archive Log", rows: 3 }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets["Archive Preview"] || [];
  const rows = P.length > 1 ? P.slice(1).map(r => [r[0], r[4], r[5], r[6], r[7], r[8]]) : ${TRACE_ROWS};
  const changed = { "virtual-file-q3": "2026-03-12" };
  const steps = [{ label: "Rules", detail: (sheets["Archive Rules"] || []).slice(1).map(r => r[0] + " (" + r[4] + " days)").join(" · "), state: "" }];
  let archived = 0;
  rows.forEach(r => {
    if (r[4] !== "Proposed") { steps.push({ label: r[0], detail: r[4], state: archived + " archived" }); return; }
    if (!["yes", "y", "true"].includes(String(r[3]).trim().toLowerCase())) { steps.push({ label: r[0], detail: r[1] + " → Archive / " + r[2] + " · waiting for approval", state: archived + " archived" }); return; }
    if (changed[r[5]]) { steps.push({ label: r[0], detail: "approved, but edited on " + changed[r[5]] + " → skipped", state: archived + " archived" }); return; }
    archived++;
    steps.push({ label: r[0], detail: "approved and unchanged → moveTo(Archive / " + r[2] + ")", state: archived + " archived" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the old logo", start: "sample", predict: { question: "Approve Old logo.png and archive. Which folder is it in afterwards?", choices: ["Projects / Archive / Untouched / 2023", "Projects / Archive / 2023", "Projects / Active"], answer: "Projects / Archive / Untouched / 2023" }, change: "Set Archive Preview!G3 to Yes.", ops: [{ op: "setCell", sheet: "Archive Preview", a1: "G3", value: "Yes" }], run: "applyApprovedArchive", expected: "3 archived; two folders are created for the logo.", expect: [{ type: "fileIn", id: "virtual-file-logo", folder: "Projects / Archive / Untouched / 2023" }], explain: "ensurePath_() creates each missing folder once." },
    { id: "e2", title: "A shorter limit for reports", start: "sample", predict: { question: "Set Old reports to 30 days and preview. How many files are proposed?", choices: ["4", "3", "5"], answer: "4" }, change: "Set Archive Rules!E3 to 30.", ops: [{ op: "setCell", sheet: "Archive Rules", a1: "E3", value: 30 }], run: "previewArchive", expected: "Q4 report 2025 (60 days) joins; Q3 was edited 4 days ago.", expect: [{ type: "log", includes: "Proposed 4 files" }], explain: "The limit is data; the preview shows the effect before anything moves." },
    { id: "e3", title: "Remove the star", start: "sample", predict: { question: "Someone removes the star from Contract template. What does the preview say?", choices: ["Proposed for Untouched / 2024", "Protected (starred)", "It is not listed"], answer: "Proposed for Untouched / 2024" }, change: "Unstar virtual-file-tpl in Drive.", ops: [{ op: "patchItem", id: "virtual-file-tpl", set: { starred: false } }], run: "previewArchive", expected: "4 proposed, 0 protected.", expect: [{ type: "cell", sheet: "Archive Preview", a1: "H4", value: "Proposed" }], explain: "Protection is the star of the person running the script." },
    { id: "e4", title: "Archive by folder", start: "sample", predict: { question: "Set the general rule's Archive To to {year} / {folder}. Where would Old logo.png go?", choices: ["2023 / Active", "Untouched / 2023", "Active / 2023"], answer: "2023 / Active" }, change: "Set Archive Rules!F4 to {year} / {folder}.", ops: [{ op: "setCell", sheet: "Archive Rules", a1: "F4", value: "{year} / {folder}" }], run: "previewArchive", expected: "Archive To shows 2023 / Active.", expect: [{ type: "cell", sheet: "Archive Preview", a1: "F3", value: "2023 / Active" }], explain: "Tokens give the archive a structure without new code." },
    { id: "e5", title: "Rule order matters", start: "sample", predict: { question: "Replace the general rule with Old images (Type Image, 365 days, Images / {year}). How many rows does the preview have?", choices: ["3", "4", "2"], answer: "3" }, change: "Change Archive Rules row 4.", ops: [{ op: "setCell", sheet: "Archive Rules", a1: "A4", value: "Old images" }, { op: "setCell", sheet: "Archive Rules", a1: "C4", value: "Image" }, { op: "setCell", sheet: "Archive Rules", a1: "E4", value: 365 }, { op: "setCell", sheet: "Archive Rules", a1: "F4", value: "Images / {year}" }], run: "previewArchive", expected: "The logo goes to Images / 2023; the template no longer matches any rule.", expect: [{ type: "rowCount", sheet: "Archive Preview", rows: 4 }, { type: "cell", sheet: "Archive Preview", a1: "F3", value: "Images / 2023" }], explain: "Only files that match a rule are listed." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the preview", objective: "Follow the rules with the sample data.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count Proposed rows after previewing.", "Look at the Status of Contract template.", "Which rule has 730 days?"], verify: { answers: [{ q: "How many files does previewArchive propose with the sample data?", accept: ["3", "three"] }, { q: "Why is Contract template not proposed?", accept: ["it is starred", "starred", "protected", "it has a star", "protected by a star", "because it is starred"] }, { q: "Which rule matches Old logo.png?", accept: ["Anything untouched for two years", "anything untouched for two years", "the general rule", "rule 3"] }] }, solution: { text: "3; it is starred, so it is Protected; Anything untouched for two years." }, explanation: "Protection is shown, not hidden, so people know why a file stays." },
    { id: "x2", kind: "modify", title: "A different archive folder", objective: "Change a configuration value.", instructions: "Name the archive folder Old Files instead of Archive.", starter: { dataset: "sample", code: "solution" }, expected: "The contract is archived to Projects / Old Files / Contracts / 2023.", hints: ["Look in ARCHIVE_CONFIG.", "archiveFolderName holds the name.", "The folder is created if it does not exist."], verify: { cases: [{ dataset: "sample", run: "applyApprovedArchive", expect: [{ type: "fileIn", id: "virtual-file-nwc", folder: "Projects / Old Files / Contracts / 2023" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  archiveFolderName: \"Archive\",", replace: "  archiveFolderName: \"Old Files\"," }] }, explanation: "The old Archive folder is now an ordinary folder and would be searched; rename it in Drive as well." },
    { id: "x3", kind: "build", title: "A #keep tag", objective: "Add a second kind of protection.", instructions: "Protect files whose description contains #keep: list them as Protected (#keep), never Proposed.", starter: { dataset: "sample", code: "solution" }, expected: "With #keep in its description, Old logo.png is Protected (#keep).", hints: ["Read getDescription() in listFiles_(); it can be null.", "Add keep to the plain object.", "Check it next to starred in previewArchive()."], verify: { cases: [{ dataset: "sample", ops: [{ op: "patchItem", id: "virtual-file-logo", set: { description: "Brand history #keep" } }], run: "previewArchive", expect: [{ type: "cell", sheet: "Archive Preview", a1: "H3", value: "Protected (#keep)" }, { type: "log", includes: "Proposed 2 files" }] }, { dataset: "sample", run: "previewArchive", expect: [{ type: "sheetValues", sheet: "Archive Preview", values: PREVIEW_AFTER, label: "Without the tag nothing changes" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "starred: f.isStarred(), path: path", replace: "starred: f.isStarred(), keep: String(f.getDescription() || \"\").indexOf(\"#keep\") >= 0, path: path" },
      { file: "Code.gs", find: "    if (f.starred) {\n      counts.protected++;\n      rows.push([f.name, f.path, f.updated, age, rule.name, target, \"\", \"Protected (starred)\", f.id]);", replace: "    if (f.starred || f.keep) {\n      counts.protected++;\n      rows.push([f.name, f.path, f.updated, age, rule.name, target, \"\", f.starred ? \"Protected (starred)\" : \"Protected (#keep)\", f.id]);" }] }, explanation: "A description is shared with everyone, unlike a personal star. The log line still says \"protected by a star\"; update it too." },
    { id: "x4", kind: "test", title: "Test look-alike folder names", objective: "Protect matchRule() with a unit test.", instructions: "Add a test: a PDF in Contracts 2023, 800 days old, does not match Old contracts (it matches Any). Verify runs your tests on the real code and on a version that matches folders by prefix.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the subfolder test.", "Use relPath \"Contracts 2023\".", "Expect the name Any."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "file.relPath.indexOf(rule.folder + \" / \") !== 0", replace: "file.relPath.indexOf(rule.folder) !== 0" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches prefix matching" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"files younger than every limit match nothing\"", replace: "    test_(\"a look-alike folder name is not the rule's folder\", () => {\n      assertEqual_(matchRule(file(\"E.pdf\", \"application/pdf\", \"Contracts 2023\", 800), rules).name, \"Any\");\n    }),\n    test_(\"files younger than every limit match nothing\"" }] }, explanation: "The larger dataset has a Contracts 2023 folder for this reason." },
    { id: "x5", kind: "extend", title: "Say where it came from", objective: "Leave a note on each archived file.", instructions: "When a file is archived, set its description to Archived from <Folder> on <time> by rule <Rule>.", starter: { dataset: "sample", code: "solution" }, expected: "The contract's description is Archived from Projects / Contracts on 2026-03-16 09:00 by rule Old contracts.", hints: ["Use file.setDescription().", "Build the text from the row.", "Do it after moveTo()."], verify: { cases: [{ dataset: "sample", run: "applyApprovedArchive", expect: [{ type: "js", expr: "state.drive.items.find(i => i.id === 'virtual-file-nwc').description === 'Archived from Projects / Contracts on 2026-03-16 09:00 by rule Old contracts.'", expected: "description set" }, { type: "fileIn", id: "virtual-file-nwc", folder: "Projects / Archive / Contracts / 2023" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    file.moveTo(target);", replace: "    file.moveTo(target);\n    file.setDescription(\"Archived from \" + row[cols.Folder] + \" on \" + stamp + \" by rule \" + row[cols.Rule] + \".\");" }] }, explanation: "Anyone who finds the file in the archive can see where it belongs; the log has the same information." },
  ],
  investigations: [
    { id: "d1", title: "The preview will not start", scenario: "Someone typed \"half a year\" into a rule and now the preview stops at once.", start: "invalid", expected: "A preview with 3 proposals.", actual: "Error: Archive Rules row 3: Not Modified For (Days) must be a positive number.", symptoms: ["Nothing is written", "The error names a row", "Drive is unchanged"], objective: "Find the rule that is not accepted.", hints: ["Read the error.", "Look at Archive Rules!E3.", "Days must be a number."], cause: { question: "What is the cause?", options: ["Row 3's Not Modified For (Days) is text, not a number of days", "The root folder is missing", "The Archive folder is full", "The preview sheet is missing"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Archive Rules", a1: "E3", value: 180 }] }, verify: { cases: [{ useCurrentState: true, run: "previewArchive", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "Rules are validated before any file is matched.", prevention: "Use data validation: a number greater than 0 in column E." },
    { id: "d2", title: "Archived files come back", scenario: "After a change to listFiles_(), an old report that is already in Archive / 2024 is proposed again, to be moved into Archive / Archive / Untouched / 2023.", start: "sample", ops: [{ op: "addFile", id: "virtual-file-old-report", name: "Old report 2023.pdf", parent: A24, mimeType: PDF, size: 50000, created: "2023-02-01T15:00:00Z" }], patches: [{ file: "Code.gs", find: "      if (!next.relPath && sub.getName() === ARCHIVE_CONFIG.archiveFolderName) continue;\n", replace: "" }], expected: "3 proposed; nothing from the Archive folder.", actual: "Ran without an error, but the log says Proposed 4 files and Old report 2023.pdf from Projects / Archive / 2024 is listed.", symptoms: ["The extra file's folder starts with Projects / Archive", "It matches the general rule", "Other files are unchanged"], objective: "Find why the archive is searched.", hints: ["Look at the Folder column of the extra row.", "Which folders does listFiles_() add to the queue?", "Archive should be left out."], cause: { question: "What is the cause?", options: ["The Archive folder is no longer skipped, so its files are matched again", "The general rule is wrong", "The file was restored", "Dates are wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "previewArchive", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "The destination of an operation should never also be its source.", prevention: "Keep a file in Archive in the test data, as the sample does." },
    { id: "d3", title: "A report edited this week is proposed", scenario: "After a \"simplification\", Q3 report 2025, which was edited four days ago, is proposed for the archive.", start: "sample", patches: [{ file: "Code.gs", find: "mimeType: f.getMimeType(), updated: f.getLastUpdated(),", replace: "mimeType: f.getMimeType(), updated: f.getDateCreated()," }], expected: "Q3 report 2025 is not proposed.", actual: "Ran without an error, but the log says Proposed 4 files and Q3 report 2025 is listed with a Modified date in July 2025.", symptoms: ["The Modified column shows creation dates", "Files that are edited often are listed", "Old untouched files still appear"], objective: "Find which date the age is computed from.", hints: ["Compare the Modified column with Drive.", "Read the plain object in listFiles_().", "Which File method says when it was last changed?"], cause: { question: "What is the cause?", options: ["The age uses getDateCreated() instead of getLastUpdated()", "The rule limit is too short", "The file is starred", "The time zone is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewArchive", expect: [{ type: "log", equals: PREVIEW_LOG }, { type: "js", expr: "!vals('Archive Preview').some(r => r[0] === 'Q3 report 2025')", expected: "Q3 report not listed" }] }] }, explanation: "Old means not changed for a long time, not created a long time ago.", prevention: "Keep an old file that was edited recently in the test data, like Q3 report 2025." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is there a preview before anything is archived?", options: ["People must see and approve what moves where before Drive changes", "Moving is slow", "Drive requires it", "To count files"], answer: 0, explain: "Preview and explicit approval.", misconception: "Rules can be right in general and wrong for one file.", codeRef: "h4", concept: "Approval" },
    { id: "q2", category: "concept", type: "mc", q: "Why does rule order matter?", options: ["The first rule that matches decides the target, so specific rules must come before general ones", "Rules are sorted by name", "Only the last rule is used", "It does not matter"], answer: 0, explain: "Experiment 5.", misconception: "First match wins.", codeRef: "h2", concept: "Rule order" },
    { id: "q3", category: "method", type: "mc", q: "What does File.isStarred() tell you?", options: ["Whether the person running the script starred the file", "Whether anyone starred it", "Whether it is shared", "Whether it is important to Google"], answer: 0, explain: "Stars are personal.", misconception: "Another person's star does not protect a file in this script.", codeRef: "h5", concept: "Protection" },
    { id: "q4", category: "method", type: "mc", q: "Which date decides how old a file is here?", options: ["getLastUpdated()", "getDateCreated()", "The date in the name", "Today"], answer: 0, explain: "Investigation 3.", misconception: "Created long ago does not mean unused.", codeRef: "h5", concept: "Dates" },
    { id: "q5", category: "prediction", type: "predict", q: "What does archivePath() return for Reports / {year} and a file last modified on 2025-06-02?", answer: "Reports / 2025", accept: ["Reports / 2025", "\"Reports / 2025\""], explain: "The modified year.", misconception: "Not the current year.", codeRef: "h3", concept: "Templates" },
    { id: "q6", category: "prediction", type: "predict", q: "A PDF in Contracts / Signed, 900 days old. Which rule matches it with the sample rules?", answer: "Old contracts", accept: ["Old contracts", "old contracts", "rule 1"], explain: "Subfolders of Contracts match the rule.", misconception: "Folder includes the folders below it.", codeRef: "h2", concept: "Folders" },
    { id: "q7", category: "debugging", type: "error", q: "An approved row says Skipped: changed since the preview. What do you do?", options: ["Preview again; if the file still matches, approve the new row", "Edit the Modified cell", "Remove the star", "Delete the row"], answer: 0, explain: "The file changed after approval.", misconception: "Approvals are for the file as it was.", codeRef: "h4", concept: "Fresh decisions" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are files moved instead of trashed?", options: ["Moving keeps the file, its link and sharing, and can be undone from the log", "Trashing is not allowed in Apps Script", "Moving saves space", "Trash is slower"], answer: 0, explain: "Reversible changes.", misconception: "Archiving is not deleting.", codeRef: "h4", concept: "Safety" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check so subfolders match but look-alike names do not: file.relPath.indexOf(rule.folder + ____) !== 0", answer: "\" / \"", accept: ["\" / \"", "' / '"], explain: "The separator marks the end of the folder name.", misconception: "Contracts 2023 starts with Contracts.", codeRef: "h2", concept: "Paths" },
    { id: "q10", category: "transfer", type: "short", q: "What else would you archive with rules, a preview and approval?", answer: "Old Gmail threads with a label, finished tasks, closed tickets in a sheet, past calendar events in a log, completed form responses.", rubric: ["Names the items", "Names an age or status rule", "Says where they go and how it is undone"], explain: "Rules, preview, approval, reversible move.", misconception: "Archiving should be explainable to the people who use the files.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Document archive", focus: "how rules are matched in order, how target folders are built, and which checks protect files",
    planVars: { RULES: "contracts older than a year, reports older than six months, anything untouched for two years" },
    planTask: "I want a Google Apps Script that archives Drive files using rules such as {{RULES}}, with a preview and approval before any file moves.",
    modifyVars: { FEATURES: "A #keep tag in descriptions; a {month} token; an Exclude Words column" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Richer archive rules", modifyWhen: "When the rules need exceptions or finer folders.",
    symptom: "Files that are already in the Archive folder are proposed again",
    constraints: "Preview never changes Drive; move only approved files unchanged since the preview; protect starred files; never search the Archive folder; never trash, delete or share",
  }),
  tests: [
    { id: "t1", name: "The preview is rebuilt", kind: "local", dataset: "sample", run: "previewArchive", expect: [{ type: "sheetValues", sheet: "Archive Preview", values: PREVIEW_AFTER }], explain: "Matches, targets, protection, kept approvals." },
    { id: "t2", name: "Previewing never changes Drive", kind: "local", dataset: "sample", run: "previewArchive", expect: [{ type: "driveUnchanged" }, { type: "log", equals: PREVIEW_LOG }], explain: "Read-only preview." },
    { id: "t3", name: "Only approved, unchanged files are archived", kind: "local", dataset: "sample", run: "applyApprovedArchive", expect: [{ type: "sheetValues", sheet: "Archive Preview", range: "H1:H6", values: APPLIED }, { type: "fileIn", id: "virtual-file-wk", folder: "Projects / Archive / Reports / 2025" }, { type: "fileIn", id: "virtual-file-logo", folder: "Projects / Active" }], explain: "Approval plus a change check." },
    { id: "t4", name: "Moves are logged and nothing is trashed", kind: "local", dataset: "sample", run: "applyApprovedArchive", expect: [{ type: "sheetValues", sheet: "Archive Log", values: ALOG }, { type: "js", expr: "state.drive.items.every(i => !i.trashed)", expected: "no file in the trash" }], explain: "Reversible." },
    { id: "t5", name: "An invalid rule stops the preview", kind: "local", dataset: "invalid", run: "previewArchive", expect: [{ type: "throws", message: "Archive Rules row 3: Not Modified For (Days) must be a positive number." }], explain: "Fail fast with the row." },
    { id: "t6", name: "Archiving twice moves nothing new", kind: "local", dataset: "sample", runs: ["applyApprovedArchive", "applyApprovedArchive"], expect: [{ type: "log", equals: "Archived 0, skipped 0, waiting for approval 1. Nothing was deleted." }, { type: "rowCount", sheet: "Archive Log", rows: 3 }], explain: "Closed rows stay closed." },
    { id: "t7", name: "Larger data: subfolders, look-alike folders, images", kind: "local", dataset: "larger", run: "previewArchive", expect: [{ type: "js", expr: "vals('Archive Preview').some(r => r[0] === 'Signed Northwind 2022.pdf' && r[4] === 'Old contracts' && r[5] === 'Contracts / 2022')", expected: "subfolder of Contracts matched" }, { type: "js", expr: "!vals('Archive Preview').some(r => r[0] === 'Draft contract.pdf')", expected: "Contracts 2023 is not Contracts" }, { type: "js", expr: "vals('Archive Preview').some(r => r[0] === 'Team photo 2023.jpg' && r[5] === 'Untouched / 2023')", expected: "photo matched by the general rule" }], explain: "Edge cases of the rules." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupArchive", "setupArchive"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Archive Practice / Contracts", count: 1 }, { type: "rowCount", sheet: "Archive Rules", rows: 4 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: a starred file stays", kind: "manual", manual: "Install the script, run setupArchive, set every rule to 0 days, star Weekly report.txt and run previewArchive. Confirm the report is Protected (starred), approve the contract, run applyApprovedArchive and check the Archive folder in Drive.", explain: "Stars and real moves can only be checked in Drive." },
  ],
  extension: {
    title: "Restore from the archive",
    brief: "Add a function that moves files listed in Archive Log back to where they came from.",
    requirements: ["Store the From Folder ID in Archive Log.", "restoreFromArchive() moves logged files still in the archive back.", "Mark restored log rows so a second run does nothing.", "Never trash anything."],
    acceptance: ["After archive and restore, Northwind contract 2023.pdf is in Projects / Contracts again.", "Running restore twice restores nothing the second time.", "All existing tests still pass."],
    hints: ["Add the parent folder ID to the plain file objects and the preview.", "DriveApp.getFolderById(fromId).", "Check the file is still in the archive first."],
  },
  reflection: ["Which of your folders would benefit most from an archive rule?", "How old is old for your contracts and reports?", "Who should approve archiving in a shared folder?", "Would people use stars or a #keep tag to protect files?", "How would you tell the team where archived files are?"],
  reliability: {
    runTwice: "Previewing again keeps approvals for unchanged files; archiving again moves nothing, because archived and skipped rows are closed and the Archive folder is not searched.",
    missingData: "A missing sheet, column, folder property or an invalid rule stops the run with a message that names it.",
    serviceFails: "If a file was deleted, getFileById() throws and the run stops; statuses are written at the end, so re-run the preview first.",
    permissions: "Spreadsheets and full Drive access, because approved files are moved and archive folders are created. Nothing is trashed, deleted or shared.",
    resources: "Creates folders inside the Archive folder below the root and moves approved files there. Writes Archive Preview and Archive Log.",
    recovery: "Every move is in Archive Log with the folder it came from; drag files back, or build the restore function from the extension.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupArchive() once: it creates an Archive Practice folder with Contracts and Reports subfolders and the Archive Rules sheet. New files are never old, so set Not Modified For (Days) to 0 while practising.",
    run: "previewArchive, then approve rows and run applyApprovedArchive",
    verify: "Archive Preview proposes the practice files; after approval they are in Archive Practice / Archive / Contracts / <year> and Archive Log lists them.",
    troubleshoot: [
      { problem: "The preview is empty", fix: "No file is old enough for any rule. Lower Not Modified For (Days) to test, then set it back." },
      { problem: "A row says Skipped: changed since the preview", fix: "The file was edited, starred or trashed after the preview; preview again." },
    ],
    reset: "Move files back using Archive Log and delete the preview and log sheets. Delete the practice folder yourself when done.",
  }),
  recording: {
    hook: "In this lesson we'll build a document archive in Google Apps Script: rules in a sheet decide what is old enough to archive and where it goes, and nothing moves until a person approves it.",
    objectives: ["Write archive rules as data", "Match files in rule order", "Build year folders from a pattern", "Archive with approval and a log"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Old files next to current work.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The folders", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Contracts, Reports, Active and Archive.", expected: "Projects.", action: { tab: "run", sheet: "@drive" } },
      { title: "Rules", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Rules are data and are checked.", expected: "readRules highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Matching", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "First match wins.", expected: "matchRule highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Targets", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Contracts / {year}.", expected: "archivePath highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → 1. Preview → Run", type: "", highlight: "h5", explain: "Three proposed, one protected.", expected: "Archive Preview.", action: { tab: "run", run: "previewArchive", sheet: "Archive Preview" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: which approved file will be skipped?", expected: "One step per row.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Archive", show: "Run tab.", click: "Function menu → 2. Archive → Run", type: "", highlight: "h4", explain: "Two archived, folders created.", expected: "Archive / Contracts / 2023 in Drive.", action: { tab: "run", run: "applyApprovedArchive", sheet: "@drive" } },
      { title: "Change a rule", show: "Experiment 5.", click: "Experiments → Rule order matters", type: "", highlight: "h2", explain: "Order decides.", expected: "Images / 2023.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Archived files come back", type: "", highlight: "h5", explain: "Never search the destination.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Richer archive rules", type: "", highlight: "", explain: "Tags and month folders.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an archive that follows written rules, protects starred files and only moves what people approve. Next, we'll convert uploaded files to Google formats while keeping the originals.",
    optional: "Show the larger dataset: a Signed subfolder and a look-alike Contracts 2023 folder.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupArchive and complete the authorization.", "Set the rules to 0 days for practice.", "Star one practice file.", "Run previewArchive and show the protected row.", "Approve the other row and run applyApprovedArchive.", "Show the Archive folder in Drive.", "Show Archive Log."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Archive Old Google Drive Documents with Rules and Approval",
    alt: "Build a Google Drive Archive Routine in Apps Script, Safely",
    thumbnail: "Old files moving into year folders with a checkmark, text \"Archive by rule, with approval\".",
    chapters: ["Old files everywhere", "Rules in a sheet", "Validating rules", "First match wins", "Year folders", "Protected files", "The preview", "Archiving safely", "Debug a searched archive", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.moveTo()", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    { label: "File.isStarred()", url: "https://developers.google.com/apps-script/reference/drive/file#isStarred()" },
    { label: "Folder.createFolder()", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
  ],
  glossary: [
    ["Archive", "A place for files that are kept but no longer in daily use."],
    ["Archive rule", "A row that says which files qualify and where they go."],
    ["First match wins", "Rules are checked in order and the first one that applies is used."],
    ["Token", "A placeholder such as {year} that is replaced with a value."],
    ["Protected file", "A file that matches a rule but is never proposed, such as a starred one."],
    ["Preview", "A list of changes that would be made, shown before anything changes."],
    ["Retention", "How long files are kept in a place before they move or are deleted."],
  ],
};
