// Project 26 — Duplicate File Candidate Detector. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-026-duplicate-file-candidate-detector/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-026-duplicate-file-candidate-detector/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p026 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const FIND_FN = between(SRC, "function findDuplicateCandidates() {", "\n}\n");
const MOVE_FN = between(SRC, "function moveApprovedToReview() {", "\n}\n");
const MOVE_STUB = "function moveApprovedToReview() {\n  // Step 4: move approved files to the review folder.\n}\n";
const STAGE2 = swap(swap(SRC, FIND_FN, `function findDuplicateCandidates() {
  const root = DriveApp.getFolderById(requireProperty_(DUP_CONFIG.folderProperty));
  const groups = groupCandidates(listFiles_(root));
  groups.forEach((group, g) => console.log("Group " + (g + 1) + ": " + group.map(f => f.name).join(", ")));
  console.log(groups.length + " groups");
}
`), MOVE_FN, MOVE_STUB);
const STAGE3 = swap(SRC, MOVE_FN, MOVE_STUB);

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const R = "virtual-folder-team", REP = "virtual-folder-reports", OLD = "virtual-folder-old";
const FOLDERS = [
  { id: R, name: "Team Share", created: "2025-06-01T15:00:00Z" },
  { id: REP, name: "Reports", parent: R, created: "2025-06-01T15:00:00Z" },
  { id: OLD, name: "Old", parent: R, created: "2025-06-01T15:00:00Z" },
];
const FILES = [
  { id: "virtual-file-b1", name: "Budget 2026.xlsx", parent: REP, mimeType: XLSX, size: 20480, created: "2026-01-05T15:00:00Z", updated: "2026-01-20T15:00:00Z" },
  { id: "virtual-file-b2", name: "Copy of Budget 2026.xlsx", parent: OLD, mimeType: XLSX, size: 20480, created: "2026-02-01T15:00:00Z", updated: "2026-02-01T15:00:00Z" },
  { id: "virtual-file-b3", name: "Budget 2026 (1).xlsx", parent: R, mimeType: XLSX, size: 20480, created: "2026-02-10T15:00:00Z", updated: "2026-02-10T15:00:00Z" },
  { id: "virtual-file-l1", name: "Logo.png", parent: REP, mimeType: "image/png", size: 15360, created: "2025-07-01T15:00:00Z", updated: "2025-07-01T15:00:00Z" },
  { id: "virtual-file-l2", name: "logo.PNG", parent: OLD, mimeType: "image/png", size: 15360, created: "2025-09-12T15:00:00Z", updated: "2026-03-14T15:00:00Z" },
  { id: "virtual-file-p1", name: "Proposal.docx", parent: REP, mimeType: DOCX, size: 45210, created: "2025-11-03T15:00:00Z", updated: "2025-11-03T15:00:00Z" },
  { id: "virtual-file-p2", name: "Proposal (1).docx", parent: R, mimeType: DOCX, size: 46002, created: "2025-11-20T15:00:00Z", updated: "2025-11-20T15:00:00Z" },
  { id: "virtual-file-m1", name: "Meeting notes", parent: REP, doc: "! Notes\nAgenda", created: "2026-01-12T15:00:00Z", updated: "2026-03-02T15:00:00Z" },
  { id: "virtual-file-m2", name: "Copy of Meeting notes", parent: OLD, doc: "! Notes\nAgenda", created: "2026-02-03T15:00:00Z", updated: "2026-02-03T15:00:00Z" },
  { id: "virtual-file-inv", name: "Invoice 2026-03-02.pdf", parent: R, mimeType: "application/pdf", size: 84275, created: "2026-03-02T15:00:00Z", updated: "2026-03-02T15:00:00Z" },
  { id: "virtual-file-pr", name: "Proposal.pdf", parent: R, mimeType: "application/pdf", size: 51200, created: "2025-11-04T15:00:00Z", updated: "2025-11-04T15:00:00Z" },
];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS.concat([{ id: "virtual-folder-arch", name: "Archive", parent: OLD, created: "2025-06-01T15:00:00Z" }]), files: FILES.concat([
  { id: "virtual-file-b4", name: "Copy of Copy of Budget 2026.xlsx", parent: "virtual-folder-arch", mimeType: XLSX, size: 20480, created: "2026-02-20T15:00:00Z", updated: "2026-02-20T15:00:00Z" },
  { id: "virtual-file-i2", name: "invoice 2026-03-02.PDF", parent: "virtual-folder-arch", mimeType: "application/pdf", size: 84275, created: "2026-03-03T15:00:00Z", updated: "2026-03-03T15:00:00Z" },
  { id: "virtual-file-e1", name: "Empty.txt", parent: REP, mimeType: "text/plain", size: 0, created: "2026-01-01T15:00:00Z", updated: "2026-01-01T15:00:00Z" },
  { id: "virtual-file-e2", name: "Empty (2).txt", parent: OLD, mimeType: "text/plain", size: 0, created: "2026-01-02T15:00:00Z", updated: "2026-01-02T15:00:00Z" },
]) };
const D = (iso) => ({ __date: iso });
const H = ["Group", "Name", "Folder", "Size (KB)", "Created", "Modified", "Match", "Suggestion", "Move to Review", "Status", "File ID"];
const S3 = "Same name, type and size", G = "Same name and type (Google file: compare the content)", DS = "Same name and type, different size";
const list = (logoModified, logoApproval) => [H,
  [1, "Budget 2026.xlsx", "Team Share / Reports", 20, D("2026-01-05T15:00:00Z"), D("2026-01-20T15:00:00Z"), S3, "Keep (oldest)", "", "Candidate", "virtual-file-b1"],
  [1, "Copy of Budget 2026.xlsx", "Team Share / Old", 20, D("2026-02-01T15:00:00Z"), D("2026-02-01T15:00:00Z"), S3, "Review", "Yes", "Candidate", "virtual-file-b2"],
  [1, "Budget 2026 (1).xlsx", "Team Share", 20, D("2026-02-10T15:00:00Z"), D("2026-02-10T15:00:00Z"), S3, "Review", "Yes", "Candidate", "virtual-file-b3"],
  [2, "Logo.png", "Team Share / Reports", 15, D("2025-07-01T15:00:00Z"), D("2025-07-01T15:00:00Z"), S3, "Keep (oldest)", "", "Candidate", "virtual-file-l1"],
  [2, "logo.PNG", "Team Share / Old", 15, D("2025-09-12T15:00:00Z"), D(logoModified), S3, "Review", logoApproval, "Candidate", "virtual-file-l2"],
  [3, "Meeting notes", "Team Share / Reports", 0, D("2026-01-12T15:00:00Z"), D("2026-03-02T15:00:00Z"), G, "Keep (oldest)", "", "Candidate", "virtual-file-m1"],
  [3, "Copy of Meeting notes", "Team Share / Old", 0, D("2026-02-03T15:00:00Z"), D("2026-02-03T15:00:00Z"), G, "Review", "", "Candidate", "virtual-file-m2"],
  [4, "Proposal.docx", "Team Share / Reports", 44.2, D("2025-11-03T15:00:00Z"), D("2025-11-03T15:00:00Z"), DS, "Keep (oldest)", "", "Candidate", "virtual-file-p1"],
  [4, "Proposal (1).docx", "Team Share", 44.9, D("2025-11-20T15:00:00Z"), D("2025-11-20T15:00:00Z"), DS, "Review", "", "Candidate", "virtual-file-p2"]];
const LIST = list("2025-09-12T15:00:00Z", "Yes");
const LIST_AFTER = list("2026-03-14T15:00:00Z", "");
const STAMP = "2026-03-16 09:00", MOVED = "Moved to review " + STAMP, CHANGED = "Skipped: changed since the list was made";
const APPLIED = [["Status"], ["Candidate"], [MOVED], [MOVED], ["Candidate"], [CHANGED], ["Candidate"], ["Candidate"], ["Candidate"], ["Candidate"]];
const DLOG = [["Time", "File ID", "Name", "From Folder", "Moved To"], [STAMP, "virtual-file-b2", "Copy of Budget 2026.xlsx", "Team Share / Old", "Team Share / Duplicates Review"], [STAMP, "virtual-file-b3", "Budget 2026 (1).xlsx", "Team Share", "Team Share / Duplicates Review"]];
const FIND_LOG = "Found 4 groups with 9 files: 2 same name, type and size, 2 to compare by hand. Drive was not changed.";
const MOVE_LOG = "Moved 2 to Duplicates Review, skipped 1, waiting for a decision 2. Nothing was deleted.";
const REVIEW = "Team Share / Duplicates Review";
const ds = (label, sheets, drive = DRIVE, props = { DUPLICATE_FOLDER_ID: R }) => ({ label, sheets, props, drive });
const SUMMARY_FN = `
  const summary = ss.getSheetByName("Duplicate Summary") || ss.insertSheet("Duplicate Summary");
  summary.clearContents();
  const sumRows = [["Group", "Keep", "Copies", "Extra Size (KB)"]].concat(groups.map((group, g) => [g + 1, group[0].name, group.length - 1, Math.round(group.slice(1).reduce((t, f) => t + f.size, 0) / 1024 * 10) / 10]));
  summary.getRange(1, 1, sumRows.length, 4).setValues(sumRows);
`;
const TRACE_ROWS = JSON.stringify(LIST.slice(1).map(r => [r[0], r[1], r[7], r[8], r[10]]));

export default {
  number: 26,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Find files that are probably copies of each other, such as Budget 2026.xlsx, Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx, by comparing cleaned names, types and sizes. A person decides; approved copies move to a Duplicates Review folder, never to the trash.",
  problem: "Shared folders collect copies: downloads uploaded twice, Copy of … from templates, (1) files from sync tools. They waste space and, worse, people edit the wrong copy. Deleting \"duplicates\" automatically is dangerous, because two files with the same name can hold different work.",
  audience: "Teams cleaning up shared folders, administrators before a migration, and anyone whose Drive is full.",
  value: "A reviewable list of likely copies with a clear strength for each match, and a reversible clean-up that never deletes anything.",
  preview: "With the sample data an earlier list with three decisions is waiting. Moving the approved files sends Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx to Team Share / Duplicates Review and keeps the oldest budget in Reports. logo.PNG is skipped because someone changed it after the list was made. Finding candidates again lists four groups: two strong matches and two that a person has to compare, including two Google Docs whose size Drive reports as 0. Proposal.pdf is not grouped with Proposal.docx because the types differ.",
  prerequisites: ["Project 22 (plan, approve, apply)", "Project 25 (searching a folder tree)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Normalize file names so copies made by Drive, Windows and sync tools compare equal.",
    "Group files with a Map keyed by type and cleaned name.",
    "Rate each match honestly from the metadata Drive provides.",
    "Keep a person's decision only while the file is unchanged.",
    "Refuse any change that would move every copy of a file.",
    "Move approved files to a review folder with File.moveTo() and log every move.",
  ],
  concepts: {
    js: [
      { name: "Regular expressions", text: "/^(copy of\\s+)+/ removes one or more leading Copy of." },
      { name: "Map of arrays", text: "Each key collects every file with that cleaned name and type." },
      { name: "Set", text: "The sizes in a group; one size means they match." },
      { name: "Array.prototype.filter()", text: "Groups with one file are not duplicates." },
      { name: "Date.prototype.getTime()", text: "Compares the Modified time in the list with Drive." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById() and getFileById() open the folder and files." },
      { name: "Folder", text: "getFiles(), getFolders(), getFoldersByName() and createFolder() for the review folder." },
      { name: "File", text: "getSize(), getDateCreated(), getLastUpdated(), isTrashed() and moveTo()." },
    ],
    classes: [
      { name: "File", text: "moveTo() changes the folder; the file keeps its ID, sharing and history." },
      { name: "Candidate group", text: "An array of plain file objects, oldest first." },
    ],
    methods: [
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the file into another folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "File.getSize()", returns: "Integer", params: "none", text: "Bytes used to store the file; 0 for Google Docs, Sheets and Slides.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getSize()" },
      { name: "File.isTrashed()", returns: "Boolean", params: "none", text: "Whether the file is in the trash.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#isTrashed()" },
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Subfolders with that name.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates the review folder the first time it is needed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    ],
    mistakes: [
      "Calling two files duplicates because their names match, without comparing type or size.",
      "Trashing or deleting candidates automatically.",
      "Applying a decision after the file was edited.",
      "Moving every copy of a file, so nothing is left where people look for it.",
      "Trusting size for Google Docs, which always report 0.",
    ],
    limitations: [
      "The application compares metadata only: name, type and size. Equal size does not prove equal content.",
      "Google Docs, Sheets and Slides report size 0, so a person must compare their content.",
      "Copies renamed to something else (Budget final.xlsx) are not found.",
      "Only one folder tree is searched; copies elsewhere in Drive are not compared.",
    ],
  },
  requirements: [
    "Search the folder in DUPLICATE_FOLDER_ID and all its subfolders, except the Duplicates Review folder.",
    "Group files whose type and cleaned name (lower case, no extension, no leading Copy of, no trailing (n)) are the same; ignore groups of one.",
    "Rate each group: Same name, type and size; Same name and type, different size; or Google file: compare the content. Suggest keeping the oldest file.",
    "findDuplicateCandidates() never changes Drive and keeps decisions only for files whose Modified time is unchanged.",
    "moveApprovedToReview() moves approved Candidate rows into Duplicates Review, skipping files changed since the list and groups where every copy is marked.",
    "Log every move. Never trash, delete or share anything.",
  ],
  entry: "findDuplicateCandidates",
  functions: [
    { name: "findDuplicateCandidates", label: "1. Find duplicate candidates (no changes)", file: "Code.gs" },
    { name: "moveApprovedToReview", label: "2. Move approved files to Duplicates Review", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupDuplicates", label: "Create a practice folder with copies if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Name rules, grouping, match strength, safe moves and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for names, groups, match strength and the every-copy guard" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice folder with copies" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Duplicate Candidates",
  outputSheet: "Duplicate Candidates",
  datasets: {
    sample: ds("Sample (an earlier list with 3 decisions)", { "Duplicate Candidates": LIST }),
    larger: ds("Larger (Copy of Copy of, an upper-case PDF, two empty files)", { "Duplicate Candidates": [H] }, LARGER_DRIVE),
    invalid: ds("Invalid (no DUPLICATE_FOLDER_ID in Script Properties)", { "Duplicate Candidates": LIST }, DRIVE, {}),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Candidates found again", dataset: "sample", run: "findDuplicateCandidates", table: LIST_AFTER, expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", values: LIST_AFTER }] },
    { label: "Status after moving approved files", dataset: "sample", run: "moveApprovedToReview", table: APPLIED, expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", range: "J1:J10", values: APPLIED }] },
    { label: "Duplicate Log", dataset: "sample", run: "moveApprovedToReview", table: DLOG, expect: [{ type: "sheetValues", sheet: "Duplicate Log", values: DLOG }] },
    { label: "Execution log of moveApprovedToReview", dataset: "sample", run: "moveApprovedToReview", text: MOVE_LOG, expect: [{ type: "log", equals: MOVE_LOG }] },
  ],
  config: {
    sheets: ["Duplicate Candidates (groups, suggestions, decisions, status)", "Duplicate Log (every move)"],
    values: [{ key: "DUP_CONFIG.reviewFolderName", value: "Duplicates Review", note: "created inside the searched folder the first time a file is moved" }, { key: "DUP_CONFIG.maxFiles", value: "2000", note: "files read before the search stops" }],
    scriptProperties: [{ key: "DUPLICATE_FOLDER_ID", value: "folder tree to search", note: "set by setupDuplicates()" }],
    folderIds: [{ key: "DUPLICATE_FOLDER_ID", note: "the folder and all its subfolders" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "list", label: "List files", kind: "data", highlight: "h5", input: "Folder tree", output: "Plain file objects", methods: ["getFiles()", "getFolders()"], text: "The review folder is skipped.", errors: "Script Property DUPLICATE_FOLDER_ID is missing" },
      { id: "normalize", label: "Clean names", kind: "process", highlight: "h1", input: "File names", output: "budget 2026", methods: ["RegExp", "toLowerCase()"], text: "Copy of, (1), extensions.", errors: "" },
      { id: "group", label: "Group and rate", kind: "process", highlight: "h2", input: "Cleaned names, types, sizes", output: "Groups with a match strength", methods: ["Map", "Set"], text: "Oldest first.", errors: "" },
      { id: "guard", label: "Safety checks", kind: "validate", highlight: "h3", input: "Decisions", output: "Rows that may move", methods: ["getLastUpdated()", "isTrashed()"], text: "Unchanged, one copy stays.", errors: "Skipped: would move every copy" },
      { id: "move", label: "Move and log", kind: "output", highlight: "h4", input: "Approved rows", output: "Files in Duplicates Review, Duplicate Log", methods: ["moveTo()"], text: "Never trashed.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Clean names so copies compare equal", file: "Code.gs", start: "function normalizeName(name, isGoogleFile) {", end: "    .replace(/\\s+/g, \" \")",
      explain: "Uploaded files lose their extension (Google files have none, so they keep any dots). The rest is lower-cased; one or more leading Copy of and a trailing (1), (2)… are removed, and runs of spaces become one.",
      why: "Drive adds Copy of, sync tools and browsers add (1), and people change capitals; none of that changes what the file is.",
      input: "\"Copy of Budget 2026 (1).XLSX\"", output: "\"budget 2026\"",
      methods: ["String.prototype.replace()", "String.prototype.toLowerCase()"], concepts: ["normalization", "regular expressions"],
      risks: "Forgetting toLowerCase() splits Logo.png and logo.PNG into separate groups (investigation 3).",
      modify: "Also remove \" - Copy\", which Windows adds (exercise 3)." },
    { id: "h2", title: "Group and rate honestly", file: "Code.gs", start: "function matchType(group) {", end: "  return sizes.size === 1 && group[0].size > 0 ? \"Same name, type and size\" : \"Same name and type, different size\";",
      explain: "groupCandidates() keys a Map by type and cleaned name, keeps groups of two or more and sorts each oldest first. matchType() then says how strong the evidence is: if the files are Google Docs, Sheets or Slides, Drive reports size 0, so only a person can compare them. Otherwise one size in the Set means the same size; more than one means they differ.",
      why: "A clear strength tells the reviewer which groups need a closer look.",
      input: "Proposal.docx 45,210 bytes and Proposal (1).docx 46,002 bytes", output: "\"Same name and type, different size\"",
      methods: ["Set", "Array.prototype.map()"], concepts: ["evidence", "honest labels"],
      risks: "Calling Google files a size match because 0 equals 0 would suggest moving documents with different content.",
      modify: "Compare created dates too and mention copies made the same minute." },
    { id: "h3", title: "Never move every copy", file: "Code.gs", start: "function groupsMovingEveryCopy(rows, cols) {", end: "  return new Set(Array.from(marked.keys()).filter(g => marked.get(g) === total.get(g)));",
      explain: "Before anything moves, the rows are counted per group: all rows and marked rows. A group where every row is marked would leave no copy in place, so its rows are skipped with Skipped: would move every copy.",
      why: "A reviewer marking too much should not make a file disappear from where people look for it.",
      input: "Group 1 with all three budget files marked", output: "Set {1}: all three skipped",
      methods: ["Map.prototype.get()", "Array.from()"], concepts: ["safety guard", "counting"],
      risks: "Without the guard every copy is moved and Reports has no budget (investigation 2).",
      modify: "Also refuse to move the row suggested as Keep (oldest)." },
    { id: "h4", title: "Move only what is unchanged", file: "Code.gs", start: "    const file = DriveApp.getFileById(String(row[cols[\"File ID\"]]));", end: "    file.moveTo(review);",
      explain: "The file is opened by ID. If it is in the trash, or its last-updated time differs from the Modified time in the list, someone worked on it after the review, so the row is skipped. Otherwise the review folder is found or created once, and moveTo() moves the file there.",
      why: "A decision was made about the file as it was; a changed file needs a new look.",
      input: "logo.PNG: list says 2025-09-12, Drive says 2026-03-14", output: "\"Skipped: changed since the list was made\"",
      methods: ["File.isTrashed()", "File.getLastUpdated()", "File.moveTo()"], concepts: ["optimistic checks", "reversible changes"],
      risks: "Trashing instead of moving would make the clean-up hard to undo and could lose work.",
      modify: "Record Session.getActiveUser().getEmail() in the log." },
    { id: "h5", title: "Walk the tree, skip the review folder", file: "Code.gs", start: "function listFiles_(root) {", end: "      queue.push({ folder: sub, path: next.path + \" / \" + sub.getName() });",
      explain: "A queue holds folders still to read, each with its path. Files become plain objects with ID, name, type, size and dates. Subfolders are added to the queue, except the Duplicates Review folder, so files already moved there are not found again.",
      why: "Plain objects make grouping testable; skipping the review folder keeps runs repeatable.",
      input: "Team Share with Reports and Old", output: "11 plain file objects with paths",
      methods: ["Folder.getFiles()", "Folder.getFolders()", "File.getSize()"], concepts: ["queues", "plain data"],
      risks: "Searching the review folder would list moved files as new candidates every run.",
      modify: "Read a list of folder names to skip from a sheet." },
  ],
  buildSteps: [
    { title: "Look at the folder", action: "Open the Drive and Docs tab and the earlier Duplicate Candidates list.", control: "Data tab", data: "3 folders, 11 files and a list with 3 decisions.", expected: "Which approved file has changed since the list?", explain: "logo.PNG was updated on 2026-03-14.", checkpoint: { label: "Folder and list are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Duplicate Candidates", rows: 10 }, { type: "fileCount", folder: "Team Share", count: 4 }] } },
    { title: "Group by cleaned names", action: "Write normalizeName() and groupCandidates(), then log each group. Click Check Step.", control: "Check Step", code: STAGE2, expected: "4 groups; Proposal.pdf is not grouped.", explain: "Type and cleaned name make the key.", checkpoint: { label: "Copies are grouped", cases: [{ dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "log", includes: ["Group 1: Budget 2026.xlsx, Copy of Budget 2026.xlsx, Budget 2026 (1).xlsx", "Group 2: Logo.png, logo.PNG", "4 groups"] }] }] } },
    { title: "Write the candidate list", action: "Rate each group with matchType(), suggest the oldest to keep, keep valid decisions and write the list without changing Drive. Click Check Step.", control: "Check Step", code: STAGE3, expected: "9 rows; the logo decision is dropped because the file changed.", explain: "Nothing moves yet.", checkpoint: { label: "The list is written", cases: [{ dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", values: LIST_AFTER }, { type: "driveUnchanged" }, { type: "log", equals: FIND_LOG }] }] } },
    { title: "Move approved files", action: "Write groupsMovingEveryCopy() and moveApprovedToReview(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Moved 2, skipped 1, waiting 2; the second run moves nothing.", explain: "Approved, unchanged, one copy stays, moved, logged.", checkpoint: { label: "Approved files are moved, never trashed", cases: [{ dataset: "sample", run: "moveApprovedToReview", expect: [{ type: "fileIn", id: "virtual-file-b2", folder: REVIEW }, { type: "fileIn", id: "virtual-file-b1", folder: "Team Share / Reports" }, { type: "log", equals: MOVE_LOG }] }, { dataset: "sample", runs: ["moveApprovedToReview", "moveApprovedToReview"], expect: [{ type: "log", equals: "Moved 0 to Duplicates Review, skipped 0, waiting for a decision 2. Nothing was deleted." }, { type: "rowCount", sheet: "Duplicate Log", rows: 3 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = (sheets["Duplicate Candidates"] || []).length > 1 ? (sheets["Duplicate Candidates"]).slice(1).map(r => [r[0], r[1], r[7], r[8], r[10]]) : ${TRACE_ROWS};
  const changed = { "virtual-file-l2": "2026-03-14" };
  const steps = [];
  let moved = 0;
  rows.forEach(r => {
    const yes = ["yes", "y", "true", "move"].includes(String(r[3]).trim().toLowerCase());
    if (!yes) { steps.push({ label: "Group " + r[0] + ": " + r[1], detail: r[2] === "Review" ? "no decision yet → waiting" : "suggested to keep", state: moved + " moved" }); return; }
    if (changed[r[4]]) { steps.push({ label: "Group " + r[0] + ": " + r[1], detail: "approved, but changed on " + changed[r[4]] + " → skipped", state: moved + " moved" }); return; }
    moved++;
    steps.push({ label: "Group " + r[0] + ": " + r[1], detail: "approved and unchanged → moveTo(Duplicates Review)", state: moved + " moved" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the other proposal", start: "sample", predict: { question: "Mark Proposal (1).docx and move. Where is it afterwards?", choices: ["Team Share / Duplicates Review", "In the trash", "Still in Team Share"], answer: "Team Share / Duplicates Review" }, change: "Set Duplicate Candidates!I10 to Yes.", ops: [{ op: "setCell", sheet: "Duplicate Candidates", a1: "I10", value: "Yes" }], run: "moveApprovedToReview", expected: "3 moved.", expect: [{ type: "fileIn", id: "virtual-file-p2", folder: REVIEW }], explain: "Different sizes are allowed to move once a person has compared them." },
    { id: "e2", title: "Mark every copy", start: "sample", predict: { question: "Also mark Budget 2026.xlsx, the suggested keep. What happens to group 1?", choices: ["All three are skipped", "All three move", "Only the oldest stays"], answer: "All three are skipped" }, change: "Set Duplicate Candidates!I2 to Yes.", ops: [{ op: "setCell", sheet: "Duplicate Candidates", a1: "I2", value: "Yes" }], run: "moveApprovedToReview", expected: "Skipped: would move every copy, three times.", expect: [{ type: "cell", sheet: "Duplicate Candidates", a1: "J3", value: "Skipped: would move every copy" }, { type: "fileIn", id: "virtual-file-b2", folder: "Team Share / Old" }], explain: "The guard protects against over-eager reviews." },
    { id: "e3", title: "A renamed copy", start: "sample", predict: { question: "Someone renames Proposal (1).docx to Proposal draft.docx. How many groups are found?", choices: ["3", "4", "5"], answer: "3" }, change: "Rename virtual-file-p2 in Drive.", ops: [{ op: "patchItem", id: "virtual-file-p2", set: { name: "Proposal draft.docx" } }], run: "findDuplicateCandidates", expected: "The proposal group is gone.", expect: [{ type: "log", includes: "Found 3 groups with 7 files" }], explain: "Only names that clean up to the same text are compared." },
    { id: "e4", title: "A new copy appears", start: "sample", predict: { question: "Add Copy of Invoice 2026-03-02.pdf with the same size. How many strong matches?", choices: ["3", "2", "5"], answer: "3" }, change: "Add a file to Team Share / Old.", ops: [{ op: "addFile", id: "virtual-file-inv-copy", name: "Copy of Invoice 2026-03-02.pdf", parent: OLD, mimeType: "application/pdf", size: 84275, created: "2026-03-05T15:00:00Z" }], run: "findDuplicateCandidates", expected: "5 groups, 3 strong.", expect: [{ type: "log", includes: "Found 5 groups with 11 files: 3 same name, type and size" }], explain: "Groups are rebuilt from Drive every time." },
    { id: "e5", title: "Approve a Google Doc copy", start: "sample", predict: { question: "You compared the two meeting notes and they are the same. Mark Copy of Meeting notes and move. Where is it?", choices: ["Team Share / Duplicates Review", "Team Share / Old", "In the trash"], answer: "Team Share / Duplicates Review" }, change: "Set Duplicate Candidates!I8 to Move.", ops: [{ op: "setCell", sheet: "Duplicate Candidates", a1: "I8", value: "Move" }], run: "moveApprovedToReview", expected: "The Google Doc moves after a person checked it.", expect: [{ type: "fileIn", id: "virtual-file-m2", folder: REVIEW }], explain: "Move counts as approval too; the script never decides alone for Google files." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the list", objective: "Follow the grouping with the sample data.", instructions: "Use the trace, the list and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the Group numbers.", "Compare Proposal.pdf and Proposal.docx.", "Which File method changes the folder?"], verify: { answers: [{ q: "How many groups does the sample list have?", accept: ["4", "four"] }, { q: "Why is Proposal.pdf not in the proposal group?", accept: ["different type", "it is a different type", "the type is different", "pdf is a different type", "different mime type", "different file type", "type differs"] }, { q: "Which File method moves a file to the review folder?", accept: ["moveTo", "moveTo()", "file.moveTo"] }] }, solution: { text: "4; it is a PDF and the others are Word files, and type is part of the key; File.moveTo()." }, explanation: "Same name is not enough; the type must match too." },
    { id: "x2", kind: "modify", title: "Rename the review folder", objective: "Change a configuration value.", instructions: "Call the review folder Possible Duplicates.", starter: { dataset: "sample", code: "solution" }, expected: "Moved files are in Team Share / Possible Duplicates.", hints: ["Look in DUP_CONFIG.", "reviewFolderName holds the name.", "The log uses it too."], verify: { cases: [{ dataset: "sample", run: "moveApprovedToReview", expect: [{ type: "fileIn", id: "virtual-file-b2", folder: "Team Share / Possible Duplicates" }, { type: "log", includes: "Moved 2 to Possible Duplicates" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  reviewFolderName: \"Duplicates Review\",", replace: "  reviewFolderName: \"Possible Duplicates\"," }] }, explanation: "The same name is used to create, skip and log the folder." },
    { id: "x3", kind: "build", title: "Windows copies", objective: "Extend the name rules.", instructions: "Also remove a trailing \" - Copy\" (Windows) so Proposal - Copy.docx joins the proposal group.", starter: { dataset: "sample", code: "solution" }, expected: "Group 4 has three files.", hints: ["Add another replace() in normalizeName().", "Use /\\s+-\\s+copy$/.", "Names are already lower case there."], verify: { cases: [{ dataset: "sample", ops: [{ op: "addFile", id: "virtual-file-p3", name: "Proposal - Copy.docx", parent: OLD, mimeType: DOCX, size: 45210, created: "2025-12-01T15:00:00Z" }], run: "findDuplicateCandidates", expect: [{ type: "rowCount", sheet: "Duplicate Candidates", rows: 11 }, { type: "cell", sheet: "Duplicate Candidates", a1: "B11", value: "Proposal - Copy.docx" }] }, { dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", values: LIST_AFTER, label: "The sample list is unchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    .replace(/\\s*\\(\\d+\\)\\s*$/, \"\")", replace: "    .replace(/\\s*\\(\\d+\\)\\s*$/, \"\")\n    .replace(/\\s+-\\s+copy$/, \"\")" }] }, explanation: "Each tool marks copies its own way; the rules collect them in one place." },
    { id: "x4", kind: "test", title: "Test repeated Copy of", objective: "Protect normalizeName() with a unit test.", instructions: "Add a test: normalizeName(\"Copy of Copy of Plan.txt\", false) is plan. Verify runs your tests on the real code and on a version that removes only one Copy of.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Use two Copy of.", "Expect \"plan\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    .replace(/^(copy of\\s+)+/, \"\")", replace: "    .replace(/^copy of\\s+/, \"\")" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the single Copy of rule" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"Google file names keep their dots\"", replace: "    test_(\"repeated Copy of is removed\", () => {\n      assertEqual_(normalizeName(\"Copy of Copy of Plan.txt\", false), \"plan\");\n    }),\n    test_(\"Google file names keep their dots\"" }] }, explanation: "Copying a copy is common; the larger dataset has one." },
    { id: "x5", kind: "extend", title: "Space used by copies", objective: "Summarize the groups.", instructions: "After writing the list, write a Duplicate Summary sheet: Group, Keep (the oldest name), Copies, Extra Size (KB) of the other files.", starter: { dataset: "sample", code: "solution" }, expected: "Group 1 keeps Budget 2026.xlsx with 2 copies and 40 KB extra.", hints: ["groups is already sorted oldest first.", "group.slice(1) are the copies.", "Use reduce() for the size."], verify: { cases: [{ dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "cell", sheet: "Duplicate Summary", a1: "B2", value: "Budget 2026.xlsx" }, { type: "cell", sheet: "Duplicate Summary", a1: "C2", value: 2 }, { type: "cell", sheet: "Duplicate Summary", a1: "D2", value: 40 }, { type: "rowCount", sheet: "Duplicate Summary", rows: 5 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  console.log(\"Found \" + groups.length", replace: SUMMARY_FN + "  console.log(\"Found \" + groups.length" }] }, explanation: "Space is a good argument for a clean-up; Google files show 0 because they do not use storage quota the same way." },
  ],
  investigations: [
    { id: "d1", title: "The search will not start", scenario: "In a copy of the spreadsheet, finding candidates stops immediately.", start: "invalid", expected: "A list of 4 groups.", actual: "Error: Script Property DUPLICATE_FOLDER_ID is missing. Run setupDuplicates() first.", symptoms: ["Nothing is written", "The error names a Script Property", "Drive is unchanged"], objective: "Find which configuration is missing.", hints: ["Read the error.", "Script Properties are not copied with the spreadsheet's sheets.", "Which folder should be searched?"], cause: { question: "What is the cause?", options: ["DUPLICATE_FOLDER_ID is not set in this script's properties", "The folder is empty", "The list sheet is missing", "Drive is offline"], answer: 0 }, fix: { ops: [{ op: "setProp", key: "DUPLICATE_FOLDER_ID", value: R }] }, verify: { cases: [{ useCurrentState: true, run: "findDuplicateCandidates", expect: [{ type: "log", equals: FIND_LOG }] }] }, explanation: "The folder is configuration, kept outside the code.", prevention: "Run setupDuplicates() in every new copy, or document the property." },
    { id: "d2", title: "Reports has no budget any more", scenario: "A reviewer marked all three budget files. After moving, the budget is gone from Reports and Old; every copy is in Duplicates Review.", start: "sample", ops: [{ op: "setCell", sheet: "Duplicate Candidates", a1: "I2", value: "Yes" }], patches: [{ file: "Code.gs", find: "    if (blocked.has(row[cols.Group])) {", replace: "    if (false) {" }], expected: "Group 1 is skipped with Skipped: would move every copy.", actual: "Ran without an error, but all three budget files were moved to Duplicates Review.", symptoms: ["Duplicate Log has three budget rows", "Other groups behave normally", "Nothing was deleted"], objective: "Find why a fully marked group is moved.", hints: ["Which check looks at the whole group?", "Read groupsMovingEveryCopy().", "Is its result used?"], cause: { question: "What is the cause?", options: ["The every-copy guard is no longer checked before moving", "The files changed", "The review folder is wrong", "Yes is not an approval"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "moveApprovedToReview", expect: [{ type: "cell", sheet: "Duplicate Candidates", a1: "J2", value: "Skipped: would move every copy" }, { type: "fileIn", id: "virtual-file-b1", folder: "Team Share / Reports" }] }] }, explanation: "People make mistakes in long lists; the code must keep one copy in place.", prevention: "Keep an experiment that marks a whole group." },
    { id: "d3", title: "The logo copies are not found", scenario: "After a change to normalizeName(), only 2 groups are found; Logo.png and logo.PNG, and Copy of Budget 2026.xlsx, are no longer grouped.", start: "sample", patches: [{ file: "Code.gs", find: "  return base.toLowerCase()", replace: "  return base" }], expected: "4 groups.", actual: "Ran without an error, but the log says Found 2 groups with 4 files.", symptoms: ["Groups whose names differ only in capitals are missing", "Copy of is not removed from Copy of Budget", "Drive is unchanged"], objective: "Find why names that differ in capitals do not match.", hints: ["Compare Logo and logo.", "The Copy of pattern is lower case.", "Which step runs before the replacements?"], cause: { question: "What is the cause?", options: ["Names are no longer lower-cased, so capitals differ and the lower-case Copy of pattern does not match", "The sizes differ", "The types differ", "The folder is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "log", equals: FIND_LOG }] }] }, explanation: "Normalization steps depend on each other; lower case comes first.", prevention: "The unit test with Copy of Budget 2026 (1).XLSX catches it." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the application move files to a review folder instead of deleting them?", options: ["Matching metadata does not prove the content is the same, so a person must be able to undo it", "Apps Script cannot delete files", "Moving is faster", "Deleted files still use space"], answer: 0, explain: "Review before any removal.", misconception: "Duplicates by name can hold different work.", codeRef: "h4", concept: "Safety" },
    { id: "q2", category: "concept", type: "mc", q: "Why is type part of the group key?", options: ["Proposal.pdf and Proposal.docx are different files even with the same name", "Drive requires it", "To sort groups", "Names are not unique"], answer: 0, explain: "A PDF export is not a duplicate of its source.", misconception: "Same name does not mean same file.", codeRef: "h2", concept: "Grouping" },
    { id: "q3", category: "method", type: "mc", q: "What does File.getSize() return for a Google Doc?", options: ["0", "The number of characters", "The size of its PDF", "null"], answer: 0, explain: "Google files report 0 bytes.", misconception: "That is why their content must be compared by a person.", codeRef: "h2", concept: "Size" },
    { id: "q4", category: "method", type: "mc", q: "What does file.moveTo(folder) keep?", options: ["The file's ID, sharing and history", "Nothing; it makes a copy", "Only the content", "Only the name"], answer: 0, explain: "Moving is reversible.", misconception: "Links keep working after a move.", codeRef: "h4", concept: "Moving" },
    { id: "q5", category: "prediction", type: "predict", q: "What does normalizeName(\"Copy of Report (3).PDF\", false) return?", answer: "report", accept: ["report", "\"report\""], explain: "Extension, Copy of and (3) are removed, then lower case.", misconception: "The extension is removed before (3) is.", codeRef: "h1", concept: "Normalization" },
    { id: "q6", category: "prediction", type: "predict", q: "Group 2 has Logo.png (keep) and logo.PNG. Both are marked. What is logo.PNG's status after moving?", answer: "Skipped: would move every copy", accept: ["Skipped: would move every copy", "skipped"], explain: "Every row of the group is marked.", misconception: "The guard comes before the changed check.", codeRef: "h3", concept: "Guards" },
    { id: "q7", category: "debugging", type: "error", q: "An approved row says Skipped: changed since the list was made. What do you do?", options: ["Find candidates again and review the file as it is now", "Delete the row", "Mark it again and move", "Change the Modified cell"], answer: 0, explain: "The file changed after the decision.", misconception: "Editing the Modified cell would defeat the check.", codeRef: "h4", concept: "Fresh decisions" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the review folder skipped when listing files?", options: ["So moved files are not found again as new candidates", "It is private", "It is in the trash", "Drive hides it"], answer: 0, explain: "Repeatable runs.", misconception: "A clean-up should not feed itself.", codeRef: "h5", concept: "Repeatability" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the pattern that removes a trailing (1), (2)…: /\\s*\\(____\\)\\s*$/", answer: "\\d+", accept: ["\\d+", "[0-9]+"], explain: "One or more digits.", misconception: "\\d alone matches only one digit.", codeRef: "h1", concept: "Regular expressions" },
    { id: "q10", category: "transfer", type: "short", q: "Where else would you find likely duplicates and let a person decide?", answer: "Contacts with the same email, CRM records, products with similar names, calendar events at the same time, form responses submitted twice.", rubric: ["Names the records", "Says what makes two records match", "Says what the safe action is"], explain: "Normalize, group, rate, review, reversible action.", misconception: "Merging or deleting automatically is rarely safe.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Duplicate file finder", focus: "how names are normalized, how groups are rated and which safety checks run before a move",
    planVars: { FOLDER: "our shared Team Drive folder" },
    planTask: "I want a Google Apps Script that finds likely duplicate files in {{FOLDER}} by name, type and size, lists them for review, and moves approved copies to a review folder without deleting anything.",
    modifyVars: { FEATURES: "Windows \" - Copy\" names; a Duplicate Summary with extra space; a list of folders to skip" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Smarter duplicate rules", modifyWhen: "When copies are named in ways the rules miss.",
    symptom: "Every copy of a file was moved to the review folder, so the original location is empty",
    constraints: "Never trash or delete; move only approved, unchanged files; keep at least one copy of every group in place; log every move",
  }),
  tests: [
    { id: "t1", name: "Candidates are found and rated", kind: "local", dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", values: LIST_AFTER }], explain: "Groups, strengths, suggestions, kept decisions." },
    { id: "t2", name: "Finding never changes Drive", kind: "local", dataset: "sample", run: "findDuplicateCandidates", expect: [{ type: "driveUnchanged" }, { type: "log", equals: FIND_LOG }], explain: "Read-only list." },
    { id: "t3", name: "Only approved, unchanged files move", kind: "local", dataset: "sample", run: "moveApprovedToReview", expect: [{ type: "sheetValues", sheet: "Duplicate Candidates", range: "J1:J10", values: APPLIED }, { type: "fileIn", id: "virtual-file-b3", folder: REVIEW }, { type: "fileIn", id: "virtual-file-l2", folder: "Team Share / Old" }], explain: "Approval plus a change check." },
    { id: "t4", name: "Moves are logged and nothing is trashed", kind: "local", dataset: "sample", run: "moveApprovedToReview", expect: [{ type: "sheetValues", sheet: "Duplicate Log", values: DLOG }, { type: "js", expr: "state.drive.items.every(i => !i.trashed)", expected: "no file in the trash" }, { type: "log", equals: MOVE_LOG }], explain: "Reversible." },
    { id: "t5", name: "A missing folder ID stops the run", kind: "local", dataset: "invalid", run: "findDuplicateCandidates", expect: [{ type: "throws", message: "Script Property DUPLICATE_FOLDER_ID is missing" }], explain: "Fail fast." },
    { id: "t6", name: "A group where every copy is marked is not moved", kind: "local", dataset: "sample", ops: [{ op: "setCell", sheet: "Duplicate Candidates", a1: "I2", value: "Yes" }], run: "moveApprovedToReview", expect: [{ type: "cell", sheet: "Duplicate Candidates", a1: "J4", value: "Skipped: would move every copy" }, { type: "fileIn", id: "virtual-file-b1", folder: "Team Share / Reports" }], explain: "One copy stays." },
    { id: "t7", name: "Larger data: Copy of Copy of, capitals, empty files", kind: "local", dataset: "larger", run: "findDuplicateCandidates", expect: [{ type: "js", expr: "vals('Duplicate Candidates').filter(r => r[0] === 1).length === 4", expected: "four budget files in group 1" }, { type: "js", expr: "vals('Duplicate Candidates').some(r => r[1] === 'invoice 2026-03-02.PDF' && r[6] === 'Same name, type and size')", expected: "upper-case PDF matched" }, { type: "js", expr: "vals('Duplicate Candidates').some(r => r[1] === 'Empty (2).txt' && r[6] === 'Same name and type, different size')", expected: "size 0 is not a strong match" }], explain: "Edge cases of the rules." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates the practice folder once", kind: "local", dataset: "empty", runs: ["setupDuplicates", "setupDuplicates"], expect: [{ type: "return", value: "skipped" }, { type: "folderExists", folder: "Duplicate Practice / Reports" }, { type: "fileCount", folder: "Duplicate Practice", count: 2 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: moved files keep their links", kind: "manual", manual: "Install the script, run setupDuplicates and findDuplicateCandidates, mark one Review row and run moveApprovedToReview. Open the file from a link copied before the move and confirm it opens in Duplicates Review.", explain: "Link behaviour can only be checked in Drive." },
  ],
  extension: {
    title: "Restore from review",
    brief: "Add a function that moves files back from Duplicates Review to the folder they came from, using the log.",
    requirements: ["Store the From Folder ID in Duplicate Log.", "restoreFromReview() moves every logged file still in the review folder back.", "Mark restored log rows so a second run does nothing.", "Never trash anything."],
    acceptance: ["After move and restore, Copy of Budget 2026.xlsx is in Team Share / Old again.", "Running restore twice restores nothing the second time.", "All existing tests still pass."],
    hints: ["Add the parent folder ID to the plain file objects.", "Use DriveApp.getFolderById(fromId).", "Check file.getParents() is the review folder first."],
  },
  reflection: ["Which copies in your Drive would these rules miss?", "Who should review duplicate candidates in a shared folder?", "When are two files with the same name not duplicates?", "How long should files stay in Duplicates Review?", "What would you tell people before a clean-up?"],
  reliability: {
    runTwice: "Finding again keeps decisions for unchanged files; moving again moves nothing, because moved and skipped rows are closed and the review folder is not searched.",
    missingData: "A missing folder property or list sheet stops the run with a message; missing columns name the column.",
    serviceFails: "If a file was deleted, getFileById() throws and the run stops; statuses written so far are kept on the next run.",
    permissions: "Spreadsheets and full Drive access, because approved files are moved and the review folder is created. Nothing is trashed, deleted or shared.",
    resources: "Creates one Duplicates Review folder inside the searched folder and moves approved files into it. Writes Duplicate Candidates and Duplicate Log.",
    recovery: "Every move is in Duplicate Log with the folder it came from; drag files back from Duplicates Review, or build the restore function from the extension.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupDuplicates() once: it creates a Duplicate Practice folder with Reports and Old subfolders and six small text files, four of them copies. The folder ID is saved in Script Properties.",
    run: "findDuplicateCandidates, then mark rows Yes in Move to Review and run moveApprovedToReview",
    verify: "Duplicate Candidates shows two groups for the practice files; after marking Copy of Budget 2026.txt it is in Duplicate Practice / Duplicates Review and Duplicate Log lists it.",
    troubleshoot: [
      { problem: "Every row says Skipped: changed since the list was made", fix: "The files were edited or re-uploaded; run findDuplicateCandidates again and review the new list." },
      { problem: "Google Docs never show Same name, type and size", fix: "That is expected: Drive reports size 0 for Google files, so compare them by opening both." },
    ],
    reset: "Drag files back from Duplicates Review using Duplicate Log, and delete the list and log sheets. Delete the practice folder yourself when done.",
  }),
  recording: {
    hook: "In this lesson we'll build a duplicate finder in Google Apps Script that groups likely copies, tells you how sure it is, and only ever moves files a person approved, never deleting anything.",
    objectives: ["Normalize names", "Group and rate matches", "Keep one copy safe", "Move approved files reversibly"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copy of, (1), and different capitals.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The folder", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Eleven files in three folders.", expected: "Team Share.", action: { tab: "run", sheet: "@drive" } },
      { title: "Clean names", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Copy of Budget 2026 (1).XLSX becomes budget 2026.", expected: "normalizeName highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Rate matches", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Google files need a person.", expected: "matchType highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Find", show: "Run tab.", click: "Function menu → 1. Find → Run", type: "", highlight: "h5", explain: "Four groups, nothing moved.", expected: "Duplicate Candidates.", action: { tab: "run", run: "findDuplicateCandidates", sheet: "Duplicate Candidates" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: which approved file is skipped?", expected: "One step per row.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Guard", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "One copy always stays.", expected: "groupsMovingEveryCopy highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Move", show: "Run tab.", click: "Function menu → 2. Move → Run", type: "", highlight: "h4", explain: "Two moved, one skipped.", expected: "Duplicates Review in Drive.", action: { tab: "run", run: "moveApprovedToReview", sheet: "@drive" } },
      { title: "Mark everything", show: "Experiment 2.", click: "Experiments → Mark every copy", type: "", highlight: "h3", explain: "The guard in action.", expected: "Three skipped rows.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → The logo copies are not found", type: "", highlight: "h1", explain: "Lower case first.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Smarter duplicate rules", type: "", highlight: "", explain: "Windows copies and a space summary.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a duplicate finder that is honest about its evidence and never deletes. Next, we'll archive old documents with rules and the same kind of approval.",
    optional: "Show the larger dataset: Copy of Copy of and two empty files.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupDuplicates and complete the authorization.", "Run findDuplicateCandidates and show the groups.", "Mark one Review row with Yes.", "Run moveApprovedToReview.", "Show Duplicates Review in Drive.", "Show Duplicate Log.", "Run findDuplicateCandidates again and show the moved file is gone from the list."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Find Duplicate Google Drive Files Safely",
    alt: "Detect Duplicate Files in Google Drive with Apps Script, Without Deleting Anything",
    thumbnail: "Three budget files with one kept and two going to a review folder, text \"Review, don't delete\".",
    chapters: ["Why copies happen", "Cleaning names", "Grouping with a Map", "How strong is the match?", "Google files and size 0", "Keeping decisions", "Never move every copy", "Moving to review", "Debug capital letters", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.moveTo()", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    { label: "File.getSize()", url: "https://developers.google.com/apps-script/reference/drive/file#getSize()" },
    { label: "Folder.createFolder()", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
  ],
  glossary: [
    ["Duplicate candidate", "A file that might be a copy of another, waiting for a person to decide."],
    ["Normalization", "Rewriting values into one standard form so they can be compared."],
    ["Match strength", "How much evidence there is that two files are the same."],
    ["Review folder", "A folder where files wait before a person deletes or restores them."],
    ["Guard", "A check that stops an action that would be unsafe."],
    ["Metadata", "Information about a file, such as name, type, size and dates, rather than its content."],
    ["Reversible change", "A change that can be undone, such as a move."],
  ],
};
