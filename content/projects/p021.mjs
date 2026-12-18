// Project 21 — Google Drive File Explorer. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-021-google-drive-file-explorer/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-021-google-drive-file-explorer/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p021 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const LIST = between(SRC, "function listFolder_(folder, path, depth, state, tz) {", "\n}\n");
const SUMMARY = between(SRC, "function summarizeTypes(rows) {", "\n}\n");
const STAGE2 = swap(swap(SRC, LIST, `function listFolder_(folder, path, depth, state, tz) {
  const files = collect_(folder.getFiles()).sort(byName_);
  for (const file of files) {
    state.rows.push(describeFile(fileInfo_(file), path, tz));
    state.files++;
  }
}
`), SUMMARY, `function summarizeTypes(rows) {
  return [];
}
`);
const STAGE3 = swap(SRC, SUMMARY, `function summarizeTypes(rows) {
  return [];
}
`);

const R = "virtual-folder-team";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const DRIVE = {
  folders: [
    { id: R, name: "Team Drive Practice", updated: "2026-03-12T18:00:00Z" },
    { id: "virtual-folder-projects", name: "Projects", parent: R, updated: "2026-03-10T15:00:00Z" },
    { id: "virtual-folder-archive", name: "Archive 2025", parent: "virtual-folder-projects", updated: "2025-12-19T17:00:00Z" },
    { id: "virtual-folder-clients", name: "Shared with clients", parent: R, updated: "2026-03-12T18:00:00Z", owner: "ana@example.com" },
  ],
  files: [
    { id: "virtual-file-handbook", name: "Team Handbook", parent: R, doc: "! Team Handbook\nHow we work.", updated: "2026-03-02T15:30:00Z" },
    { id: "virtual-file-budget", name: "Budget 2026.xlsx", parent: R, mimeType: XLSX, size: 49152, updated: "2026-02-20T14:10:00Z" },
    { id: "virtual-file-logo", name: "logo.png", parent: R, mimeType: "image/png", size: 20480, updated: "2025-11-12T16:45:00Z" },
    { id: "virtual-file-brief", name: "Website Brief", parent: "virtual-folder-projects", doc: "! Website Brief", updated: "2026-03-10T13:20:00Z" },
    { id: "virtual-file-launch", name: "Launch Plan.pdf", parent: "virtual-folder-projects", mimeType: "application/pdf", size: 153600, updated: "2026-01-15T20:00:00Z" },
    { id: "virtual-file-oldprop", name: "Old Proposal.docx", parent: "virtual-folder-archive", mimeType: DOCX, size: 30720, updated: "2025-06-30T19:00:00Z" },
    { id: "virtual-file-prices", name: "Price List.csv", parent: "virtual-folder-clients", mimeType: "text/csv", text: "Item,Price\nAudit,1200", size: 2048, updated: "2026-03-12T18:00:00Z", owner: "ana@example.com", mine: "edit" },
    { id: "virtual-file-personal", name: "Personal notes", doc: "! Notes", updated: "2026-03-01T12:00:00Z" },
  ],
};
const LARGER_DRIVE = {
  folders: DRIVE.folders.concat([
    { id: "virtual-folder-design", name: "Design", parent: "virtual-folder-projects", updated: "2026-03-11T14:00:00Z" },
    { id: "virtual-folder-shared-import", name: "Imported from shared drive", parent: R, updated: "2026-03-05T14:00:00Z", owner: null },
  ]),
  files: DRIVE.files.concat([
    { id: "virtual-file-mock1", name: "home-mockup.png", parent: "virtual-folder-design", mimeType: "image/png", size: 409600, updated: "2026-03-11T14:00:00Z" },
    { id: "virtual-file-mock2", name: "about-mockup.jpg", parent: "virtual-folder-design", mimeType: "image/jpeg", size: 307200, updated: "2026-03-11T13:00:00Z" },
    { id: "virtual-file-minutes", name: "kickoff minutes", parent: "virtual-folder-projects", doc: "! Kickoff", updated: "2026-03-09T16:00:00Z" },
    { id: "virtual-file-policy", name: "Travel Policy.pdf", parent: "virtual-folder-shared-import", mimeType: "application/pdf", size: 81920, updated: "2026-03-05T14:00:00Z", owner: null },
    { id: "virtual-file-video", name: "onboarding.mp4", parent: R, mimeType: "video/mp4", size: 1048576, updated: "2026-02-01T15:00:00Z" },
  ]),
};
const ds = (label, drive, props = { EXPLORER_FOLDER_ID: R }) => ({ label, sheets: { "Drive Explorer": [["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID"]] }, props, drive });
const HEAD = ["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID"];
const T = "Team Drive Practice", TP = T + " / Projects", TC = T + " / Shared with clients", ME = "learner@example.com";
const AFTER = [HEAD,
  [T, "Budget 2026.xlsx", "Excel", 48, "2026-02-20 09:10", ME, "virtual-file-budget"],
  [T, "logo.png", "PNG image", 20, "2025-11-12 11:45", ME, "virtual-file-logo"],
  [T, "Team Handbook", "Google Docs", 0, "2026-03-02 10:30", ME, "virtual-file-handbook"],
  [T, "Projects", "Folder", "", "2026-03-10 11:00", ME, "virtual-folder-projects"],
  [TP, "Launch Plan.pdf", "PDF", 150, "2026-01-15 15:00", ME, "virtual-file-launch"],
  [TP, "Website Brief", "Google Docs", 0, "2026-03-10 09:20", ME, "virtual-file-brief"],
  [TP, "Archive 2025", "Folder", "", "2025-12-19 12:00", ME, "virtual-folder-archive"],
  [T, "Shared with clients", "Folder", "", "2026-03-12 14:00", "ana@example.com", "virtual-folder-clients"],
  [TC, "Price List.csv", "CSV", 2, "2026-03-12 14:00", "ana@example.com", "virtual-file-prices"]];
const TYPES = [["Type", "Files", "Size (KB)"], ["Google Docs", 2, 0], ["CSV", 1, 2], ["Excel", 1, 48], ["PDF", 1, 150], ["PNG image", 1, 20]];
const LOG = "Listed 6 files and 3 folders · 5 file types · 1 folder(s) below the depth limit not opened";
const LARGE_FN = `/** Files over 40 KB from the Drive Explorer sheet, largest first, in a Large Files sheet. */
function listLargeFiles() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = ss.getSheetByName(EXPLORER_CONFIG.sheet).getDataRange().getValues();
  const rows = values.slice(1)
    .filter(r => r[2] !== "Folder" && Number(r[3]) > 40)
    .map(r => [r[1], r[0], r[3]])
    .sort((a, b) => b[2] - a[2]);
  const sheet = ss.getSheetByName("Large Files") || ss.insertSheet("Large Files");
  sheet.clearContents();
  const out = [["Name", "Path", "Size (KB)"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 21,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 7,
  completeVideoMinutes: 17,
  description: "Explore a Google Drive folder from a spreadsheet: list every file and subfolder level by level with its type, size, last modified time, owner and ID, and summarize the file types, using read-only Drive access.",
  problem: "Shared folders grow until nobody knows what is in them. Clicking through Drive one folder at a time is slow, and Drive's own view cannot be sorted, filtered or shared as a report.",
  audience: "Anyone who looks after a shared folder: team leads, office managers, teachers and new Apps Script learners.",
  value: "One sheet shows the whole folder, so people can sort it, filter it and decide what to tidy, without anyone changing a file.",
  preview: "With the sample data the explorer opens Team Drive Practice and lists 6 files and 3 folders with their paths. Archive 2025 is two levels down, so it is listed but not opened because of the depth limit. A File Types sheet shows 2 Google Docs and one CSV, Excel, PDF and PNG file. Personal notes, which is outside the folder, is not listed.",
  prerequisites: ["Collection 1 (reading and writing ranges).", "Project 13 or 17 helps: folders and iterators."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Open a folder by ID and read its files and subfolders with iterators.",
    "Walk a folder tree with a recursive function and a depth limit.",
    "Read file metadata: name, MIME type, size, last updated, owner and ID.",
    "Turn MIME types into friendly names with a lookup object.",
    "Write a report and a summary with one setValues() each.",
    "Limit a script to read-only Drive access with explicit OAuth scopes.",
  ],
  concepts: {
    js: [
      { name: "Recursion", text: "listFolder_() calls itself for each subfolder, one level deeper each time." },
      { name: "Lookup object", text: "TYPE_NAMES maps a MIME type to a readable name; unknown types fall back to the MIME type." },
      { name: "Array.sort() with a comparator", text: "byName_ sorts by lower-case name so the report does not depend on Drive's order." },
      { name: "Map", text: "summarizeTypes() counts files and kilobytes per type." },
      { name: "State object", text: "One object collects rows and counters while the recursion runs." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById() opens the starting folder; getFiles() and getFolders() list its contents." },
      { name: "File and Folder", text: "getName(), getMimeType(), getSize(), getLastUpdated(), getOwner() and getId() describe each item." },
      { name: "Utilities", text: "formatDate() writes the modified time in the spreadsheet's time zone." },
    ],
    classes: [
      { name: "FileIterator and FolderIterator", text: "Read with hasNext() and next(); collect_() turns them into arrays." },
      { name: "User", text: "getOwner() returns a User; getEmail() gives the address. Items in shared drives have no owner." },
    ],
    methods: [
      { name: "DriveApp.getFolderById(id)", returns: "Folder", params: "String", text: "Opens the folder to explore; throws if the ID is wrong or not shared with you.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFolderById(String)" },
      { name: "Folder.getFiles()", returns: "FileIterator", params: "none", text: "Files directly in the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFiles()" },
      { name: "Folder.getFolders()", returns: "FolderIterator", params: "none", text: "Subfolders directly in the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFolders()" },
      { name: "File.getSize()", returns: "Integer", params: "none", text: "Bytes used in Drive; Google Docs, Sheets and Slides report 0.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getSize()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "none", text: "When the file was last modified.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
      { name: "File.getOwner()", returns: "User", params: "none", text: "The owner, or null for items in a shared drive.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getOwner()" },
    ],
    mistakes: [
      "Pasting the folder's whole URL into the Script Property instead of the ID after /folders/.",
      "Forgetting the depth or item limit, so a large Drive runs into the 6-minute execution limit.",
      "Calling getOwner().getEmail() without checking for null on shared drive items.",
      "Recursing into the same folder instead of the subfolder.",
      "Writing one row at a time with appendRow() inside the recursion.",
    ],
    limitations: [
      "Only folders you can see are listed; items only shared with other people never appear.",
      "Very large folders need the item limit or several runs; a single execution stops after 6 minutes.",
      "Shortcuts are listed as files of type application/vnd.google-apps.shortcut; their targets are not followed.",
      "Sizes are what Drive reports; Google Docs, Sheets and Slides show 0 KB.",
    ],
  },
  requirements: [
    "Read the starting folder's ID from the Script Property EXPLORER_FOLDER_ID and stop with a clear message if it is missing.",
    "List the files of each folder sorted by name, then each subfolder sorted by name followed by its contents.",
    "Open folders up to EXPLORER_CONFIG.maxDepth levels, counting the starting folder; list deeper folders without opening them and count them.",
    "Write Path, Name, Type, Size (KB), Modified, Owner and ID to Drive Explorer with one setValues(); folders have no size.",
    "Write a File Types sheet with the number of files and total kilobytes per type, most files first; folders are not counted.",
    "Never create, move, rename, share or delete anything in Drive, and stop after maxItems rows.",
  ],
  entry: "exploreDrive",
  functions: [
    { name: "exploreDrive", label: "Explore the folder", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupExplorer", label: "Create the sheets and set the folder if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Folder walk, file metadata, report and type summary" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for type names, sizes, rows and the summary" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and points the explorer at My Drive" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and read-only OAuth scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Drive Explorer",
  outputSheet: "Drive Explorer",
  datasets: {
    sample: ds("Sample (Team Drive Practice: 7 files in 4 folders)", DRIVE),
    larger: ds("Larger (13 files, a Design folder, shared drive items and a video)", LARGER_DRIVE),
    invalid: ds("Invalid (EXPLORER_FOLDER_ID not set)", DRIVE, {}),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] }, drive: DRIVE },
  },
  expectedOutputs: [
    { label: "Drive Explorer after a run", dataset: "sample", run: "exploreDrive", table: AFTER, expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER }] },
    { label: "File Types", dataset: "sample", run: "exploreDrive", table: TYPES, expect: [{ type: "sheetValues", sheet: "File Types", values: TYPES }] },
    { label: "Execution log", dataset: "sample", run: "exploreDrive", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Drive Explorer (rebuilt on every run)", "File Types (rebuilt on every run)"],
    values: [{ key: "EXPLORER_CONFIG.maxDepth", value: "2", note: "levels of folders opened, counting the starting folder" }, { key: "EXPLORER_CONFIG.maxItems", value: "500", note: "rows before the walk stops" }, { key: "EXPLORER_CONFIG.dateFormat", value: "yyyy-MM-dd HH:mm", note: "Modified column" }],
    scriptProperties: [{ key: "EXPLORER_FOLDER_ID", value: "ID of the folder to explore", note: "setupExplorer() sets it to My Drive if it is missing" }],
    folderIds: [{ key: "EXPLORER_FOLDER_ID", note: "the part of the folder URL after /folders/" }],
    api: "None. DriveApp is a built-in Apps Script service. appsscript.json lists read-only scopes.",
  },
  architecture: {
    stages: [
      { id: "open", label: "Open the folder", kind: "data", highlight: "h1", input: "EXPLORER_FOLDER_ID", output: "Folder", methods: ["getProperty()", "getFolderById()"], text: "One folder is the starting point.", errors: "Script Property EXPLORER_FOLDER_ID is missing" },
      { id: "walk", label: "Walk the tree", kind: "process", highlight: "h2", input: "Folder, depth", output: "Rows in order", methods: ["getFiles()", "getFolders()", "recursion"], text: "Files, then subfolders, level by level.", errors: "depth or item limit reached" },
      { id: "meta", label: "Describe each item", kind: "process", highlight: "h3", input: "File or Folder", output: "Plain metadata", methods: ["getMimeType()", "getSize()", "getOwner()"], text: "Read once, then work with plain values.", errors: "owner is null in shared drives" },
      { id: "row", label: "Format the row", kind: "validate", highlight: "h4", input: "Metadata, path", output: "Report row", methods: ["TYPE_NAMES", "formatDate()"], text: "Friendly type, KB and local time.", errors: "" },
      { id: "write", label: "Report and summary", kind: "output", highlight: "h5", input: "Rows", output: "Drive Explorer, File Types", methods: ["setValues()", "Map"], text: "Two sheets, two writes.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Open the starting folder", file: "Code.gs", start: "function exploreDrive() {", end: "  listFolder_(root, root.getName(), 0, state, tz);",
      explain: "The folder to explore is not written in the code: its ID comes from the Script Property EXPLORER_FOLDER_ID. getFolderById() opens it, and the walk starts at depth 0 with the folder's own name as the path. The state object collects every row and the counters while the recursion runs.",
      why: "Keeping the ID in a property lets each person point the same script at their own folder.",
      input: "EXPLORER_FOLDER_ID = \"virtual-folder-team\"", output: "Folder \"Team Drive Practice\" and an empty state",
      methods: ["PropertiesService.getScriptProperties()", "DriveApp.getFolderById()", "Folder.getName()"], concepts: ["configuration", "state object"],
      risks: "A pasted URL instead of an ID throws \"No item with the given ID could be found\" (investigation 1).",
      modify: "Read the folder ID from a cell on a Settings sheet instead." },
    { id: "h2", title: "Walk the folder tree", file: "Code.gs", start: "function listFolder_(folder, path, depth, state, tz) {", end: "      state.unopened++;",
      explain: "The files of the current folder are collected into an array and sorted by name, and each becomes a row. Then each subfolder, also sorted, gets its own row. If one more level is still within maxDepth, listFolder_() calls itself for that subfolder with a longer path and depth + 1; otherwise the folder is counted as not opened when it has contents. Every loop stops when maxItems rows exist.",
      why: "A recursive function handles any number of levels with the same few lines.",
      input: "Team Drive Practice, depth 0, maxDepth 2", output: "Rows for the root files, Projects and its files, Archive 2025 (not opened) and Shared with clients",
      methods: ["Folder.getFiles()", "Folder.getFolders()", "Array.prototype.sort()"], concepts: ["recursion", "depth limit", "item limit"],
      risks: "Passing folder instead of sub to the recursive call lists the same files again under a new path (investigation 2).",
      modify: "Add a Level column with the depth of each item." },
    { id: "h3", title: "Read metadata once", file: "Code.gs", start: "function fileInfo_(item, isFolder) {", end: "    id: item.getId()",
      explain: "fileInfo_() asks Drive for each value the report needs and returns a plain object. Folders get the folder MIME type and no size. getOwner() returns null for items in a shared drive, so the email is read only when there is an owner.",
      why: "Plain objects can be tested and formatted without Drive, and each Drive call is made once.",
      input: "File \"Launch Plan.pdf\"", output: "{ name: \"Launch Plan.pdf\", mimeType: \"application/pdf\", size: 153600, updated: Date, owner: \"learner@example.com\", id: … }",
      methods: ["File.getMimeType()", "File.getSize()", "File.getLastUpdated()", "File.getOwner()", "User.getEmail()"], concepts: ["metadata", "null checks"],
      risks: "owner.getEmail() on null throws TypeError for shared drive items (larger dataset).",
      modify: "Also read getDescription() for a Description column." },
    { id: "h4", title: "Format one row", file: "Code.gs", start: "function describeFile(info, path, tz) {", end: "    info.owner || \"(shared drive)\",",
      explain: "describeFile() turns plain metadata into the seven report columns. typeLabel() looks the MIME type up in TYPE_NAMES and falls back to the raw type, sizeKb() converts bytes to kilobytes with one decimal, and formatDate() writes the modified time in the spreadsheet's time zone. A missing owner is shown as (shared drive).",
      why: "People read \"PDF\" and \"150\", not application/pdf and 153600.",
      input: "{ name: \"Price List.csv\", mimeType: \"text/csv\", size: 2048, … }, \"Team Drive Practice / Shared with clients\"", output: "[\"Team Drive Practice / Shared with clients\", \"Price List.csv\", \"CSV\", 2, \"2026-03-12 14:00\", \"ana@example.com\", \"virtual-file-prices\"]",
      methods: ["Utilities.formatDate()", "Math.round()"], concepts: ["lookup objects", "pure functions"],
      risks: "Formatting the date with a fixed time zone instead of the spreadsheet's shifts every time by hours.",
      modify: "Show sizes in MB for files over 1024 KB." },
    { id: "h5", title: "Summarize the types", file: "Code.gs", start: "function summarizeTypes(rows) {", end: "    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));",
      explain: "The summary reuses the report rows: for every row that is not a folder, the Map entry for its type counts one more file and adds its kilobytes, rounded to one decimal. The result is sorted by number of files, then by name.",
      why: "A summary answers \"what kinds of files do we keep?\" at a glance.",
      input: "9 report rows", output: "[[\"Google Docs\", 2, 0], [\"CSV\", 1, 2], [\"Excel\", 1, 48], [\"PDF\", 1, 150], [\"PNG image\", 1, 20]]",
      methods: ["Map.prototype.get()", "Map.prototype.set()", "Array.from()"], concepts: ["grouping", "rounding"],
      risks: "Without the folder check, folders appear as their own type (investigation 3).",
      modify: "Add an Oldest modified column per type." },
  ],
  buildSteps: [
    { title: "Look at the folder", action: "Open the Run tab, choose the Drive and Docs view and open Team Drive Practice.", control: "Drive and Docs tab", data: "Team Drive Practice holds 3 files and 2 folders; Personal notes is outside it.", expected: "The folder tree.", explain: "Which file is two levels down?", checkpoint: { label: "The practice folder is loaded", noCode: true, expect: [{ type: "fileCount", folder: "Team Drive Practice", count: 3 }, { type: "folderCount", parent: "Team Drive Practice", count: 2 }] } },
    { title: "List one folder", action: "Open the folder from the Script Property and write a row for each of its files. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Three rows: Budget 2026.xlsx, logo.png and Team Handbook.", explain: "Iterators become sorted arrays.", checkpoint: { label: "Files of the starting folder are listed", cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "rowCount", sheet: "Drive Explorer", rows: 4 }, { type: "cell", sheet: "Drive Explorer", a1: "C2", value: "Excel" }] }, { dataset: "invalid", run: "exploreDrive", expect: [{ type: "throws", message: "Script Property EXPLORER_FOLDER_ID is missing" }] }] } },
    { title: "Walk the subfolders", action: "Add subfolders and call listFolder_() for each one within the depth limit. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Nine rows; Archive 2025 is listed but not opened.", explain: "The same function, one level deeper.", checkpoint: { label: "The tree is walked", cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER }] }] } },
    { title: "Summarize the types", action: "Write summarizeTypes(). Click Check Step.", control: "Check Step", code: "@solution", expected: "File Types: Google Docs 2, then CSV, Excel, PDF and PNG image.", explain: "Group the rows you already have.", checkpoint: { label: "Types are summarized", cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "File Types", values: TYPES }, { type: "log", equals: LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const drive = ${JSON.stringify({ folders: DRIVE.folders.map(f => [f.id, f.name, f.parent || "root"]), files: DRIVE.files.map(f => [f.name, f.parent || "root"]) })};
  const steps = [{ label: "Open EXPLORER_FOLDER_ID", detail: "Team Drive Practice · depth 0", state: "0 rows" }];
  let rows = 0;
  const walk = (id, path, depth) => {
    const files = drive.files.filter(f => f[1] === id).map(f => f[0]).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1);
    rows += files.length;
    steps.push({ label: path, detail: files.length ? files.join(", ") : "no files", state: rows + " rows" });
    drive.folders.filter(f => f[2] === id).sort((a, b) => a[1].toLowerCase() < b[1].toLowerCase() ? -1 : 1).forEach(f => {
      rows++;
      if (depth + 1 < 2) walk(f[0], path + " / " + f[1], depth + 1);
      else steps.push({ label: path + " / " + f[1], detail: "listed, not opened (depth limit 2)", state: rows + " rows" });
    });
  };
  walk("virtual-folder-team", "Team Drive Practice", 0);
  steps.push({ label: "Write", detail: "Drive Explorer and File Types, one setValues() each", state: rows + " rows" });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Open one more level", start: "sample", predict: { question: "Set maxDepth to 3. Which file appears that was missing before?", choices: ["Old Proposal.docx", "Personal notes", "Nothing new"], answer: "Old Proposal.docx" }, change: "Set EXPLORER_CONFIG.maxDepth to 3.", patches: [{ file: "Code.gs", find: "  maxDepth: 2,", replace: "  maxDepth: 3," }], run: "exploreDrive", expected: "7 files and 3 folders; Archive 2025 is opened.", expect: [{ type: "log", equals: "Listed 7 files and 3 folders · 6 file types" }], explain: "The depth limit decides how far the walk goes." },
    { id: "e2", title: "Add a file to Projects", start: "sample", predict: { question: "Add a document Sprint Notes to Projects. Where does its row appear?", choices: ["Between Launch Plan.pdf and Website Brief", "At the end", "Before Budget 2026.xlsx"], answer: "Between Launch Plan.pdf and Website Brief" }, change: "Add a Google Doc named Sprint Notes in Projects.", ops: [{ op: "addFile", id: "virtual-file-sprint", name: "Sprint Notes", parent: "virtual-folder-projects", doc: "! Sprint Notes", updated: "2026-03-13T14:00:00Z" }], run: "exploreDrive", expected: "Sprint Notes is row 7, sorted by name inside Projects.", expect: [{ type: "cell", sheet: "Drive Explorer", a1: "B7", value: "Sprint Notes" }], explain: "Rows are sorted by name inside each folder, so the order does not depend on Drive." },
    { id: "e3", title: "Explore a smaller folder", start: "sample", predict: { question: "Point EXPLORER_FOLDER_ID at Projects. How many files are listed?", choices: ["2", "3", "6"], answer: "3" }, change: "Set the Script Property EXPLORER_FOLDER_ID to virtual-folder-projects.", ops: [{ op: "setProp", key: "EXPLORER_FOLDER_ID", value: "virtual-folder-projects" }], run: "exploreDrive", expected: "3 files: Launch Plan.pdf, Website Brief and Old Proposal.docx (Archive 2025 is now one level down).", expect: [{ type: "log", equals: "Listed 3 files and 1 folders · 3 file types" }], explain: "Depth is counted from the starting folder." },
    { id: "e4", title: "A type nobody named", start: "sample", predict: { question: "Add a video demo.mp4 to the starting folder. What does its Type cell show?", choices: ["video/mp4", "Video", "An error"], answer: "video/mp4" }, change: "Add demo.mp4 (video/mp4) to Team Drive Practice.", ops: [{ op: "addFile", id: "virtual-file-demo", name: "demo.mp4", parent: "virtual-folder-team", mimeType: "video/mp4", size: 5242880, updated: "2026-03-13T14:00:00Z" }], run: "exploreDrive", expected: "Row 3 shows demo.mp4 · video/mp4 · 5120 KB.", expect: [{ type: "cell", sheet: "Drive Explorer", a1: "C3", value: "video/mp4" }], explain: "Unknown MIME types fall back to the raw type; add them to TYPE_NAMES when you see them." },
    { id: "e5", title: "A small item limit", start: "sample", predict: { question: "Set maxItems to 5. How many data rows are written?", choices: ["5", "9", "0"], answer: "5" }, change: "Set EXPLORER_CONFIG.maxItems to 5.", patches: [{ file: "Code.gs", find: "  maxItems: 500,", replace: "  maxItems: 5," }], run: "exploreDrive", expected: "5 rows and \"stopped after 5 items\" in the log.", expect: [{ type: "rowCount", sheet: "Drive Explorer", rows: 6 }, { type: "log", includes: "stopped after 5 items" }], explain: "A limit keeps a huge Drive inside the 6-minute execution time, and the log says the report is partial." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the explorer", objective: "Follow one run with the sample data.", instructions: "Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the file rows after a run.", "Which folder is listed but not opened?", "Which Folder method lists subfolders?"], verify: { answers: [{ q: "How many files are listed with the sample data?", accept: ["6", "six"] }, { q: "Which file is not listed because of the depth limit?", accept: ["Old Proposal.docx", "old proposal", "old proposal.docx"] }, { q: "Which Folder method returns the subfolders?", accept: ["getFolders", "getFolders()", "folder.getFolders"] }] }, solution: { text: "6; Old Proposal.docx (inside Archive 2025); Folder.getFolders()." }, explanation: "Personal notes is not listed either, because it is outside the starting folder." },
    { id: "x2", kind: "modify", title: "Rename the report", objective: "Change a configuration value.", instructions: "Write the report to a sheet named Folder Contents instead of Drive Explorer.", starter: { dataset: "sample", code: "solution" }, expected: "A Folder Contents sheet with 10 rows.", hints: ["Look in EXPLORER_CONFIG.", "sheet holds the name.", "Only one line changes."], verify: { cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "rowCount", sheet: "Folder Contents", rows: 10 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  sheet: \"Drive Explorer\",", replace: "  sheet: \"Folder Contents\"," }] }, explanation: "Names live in configuration, so the logic never changes for a rename." },
    { id: "x3", kind: "build", title: "Add a Link column", objective: "Read one more piece of metadata.", instructions: "Add a URL column (header \"URL\") after ID with each item's getUrl().", starter: { dataset: "sample", code: "solution" }, expected: "H1 is URL and H2 is virtual://drive/virtual-file-budget.", hints: ["Add url: item.getUrl() in fileInfo_().", "Push info.url at the end of describeFile().", "Add \"URL\" to EXPLORER_CONFIG.headers."], verify: { cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "cell", sheet: "Drive Explorer", a1: "H1", value: "URL" }, { type: "cell", sheet: "Drive Explorer", a1: "H2", value: "virtual://drive/virtual-file-budget" }, { type: "cell", sheet: "Drive Explorer", a1: "H5", value: "virtual://drive/folders/virtual-folder-projects" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  headers: [\"Path\", \"Name\", \"Type\", \"Size (KB)\", \"Modified\", \"Owner\", \"ID\"],", replace: "  headers: [\"Path\", \"Name\", \"Type\", \"Size (KB)\", \"Modified\", \"Owner\", \"ID\", \"URL\"]," },
      { file: "Code.gs", find: "    id: item.getId()\n  };", replace: "    id: item.getId(),\n    url: item.getUrl()\n  };" },
      { file: "Code.gs", find: "    info.id\n  ];", replace: "    info.id,\n    info.url\n  ];" }] }, explanation: "A link makes the report clickable in real Sheets. Update the describeFile() test in Tests.gs too, because rows are now one column longer." },
    { id: "x4", kind: "test", title: "Test the rounding in the summary", objective: "Protect the summary with a unit test.", instructions: "Add a test: two PDF rows of 0.1 and 0.2 KB give [[\"PDF\", 2, 0.3]]. Verify runs your tests on the real code and on a version without rounding.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without rounding fails.", hints: ["Copy the last test.", "Rows need the type in column 3 and KB in column 4.", "0.1 + 0.2 is 0.30000000000000004 without rounding."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    t[1] = Math.round((t[1] + Number(row[3] || 0)) * 10) / 10;", replace: "    t[1] = t[1] + Number(row[3] || 0);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing rounding" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"types are counted without folders, most files first\"", replace: "    test_(\"kilobytes per type are rounded to one decimal\", () => {\n      assertEqual_(summarizeTypes([[\"R\", \"a\", \"PDF\", 0.1], [\"R\", \"b\", \"PDF\", 0.2]]), [[\"PDF\", 2, 0.3]]);\n    }),\n    test_(\"types are counted without folders, most files first\"" }] }, explanation: "Floating-point sums need rounding; a test with 0.1 + 0.2 keeps it." },
    { id: "x5", kind: "extend", title: "A large files list", objective: "Reuse the report in a new function.", instructions: "Add listLargeFiles(): read Drive Explorer and write Name, Path and Size (KB) of files over 40 KB to a Large Files sheet, largest first.", starter: { dataset: "sample", code: "solution" }, expected: "Launch Plan.pdf 150, then Budget 2026.xlsx 48.", hints: ["Read the Drive Explorer sheet with getDataRange().getValues().", "Filter out folders and rows with 40 KB or less.", "Sort by size, largest first."], verify: { cases: [{ dataset: "sample", runs: ["exploreDrive", "listLargeFiles"], expect: [{ type: "sheetValues", sheet: "Large Files", values: [["Name", "Path", "Size (KB)"], ["Launch Plan.pdf", TP, 150], ["Budget 2026.xlsx", T, 48]] }] }, { dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER, label: "The explorer still works" }] }] }, solution: { patches: [{ file: "Code.gs", append: LARGE_FN }] }, explanation: "The report is data too: other functions can build on it without reading Drive again." },
  ],
  investigations: [
    { id: "d1", title: "No item with the given ID", scenario: "A colleague set the explorer up for their own folder by copying the folder's address from the browser. Now the script stops immediately.", start: "sample", ops: [{ op: "setProp", key: "EXPLORER_FOLDER_ID", value: "https://drive.google.com/drive/folders/virtual-folder-team" }], expected: "The report with 6 files and 3 folders.", actual: "Exception: No item with the given ID could be found. Possibly because you have not edited this item or you do not have permission to access it.", symptoms: ["The run stops on the first Drive call", "The folder opens fine in the browser", "Nothing is written"], objective: "Find why getFolderById() cannot find a folder that exists.", hints: ["Look at the Script Property EXPLORER_FOLDER_ID.", "What does getFolderById() expect?", "The ID is the part after /folders/."], cause: { question: "What is the cause?", options: ["The whole URL was stored instead of the folder ID", "The folder is empty", "maxDepth is too small", "Drive is read-only"], answer: 0 }, fix: { ops: [{ op: "setProp", key: "EXPLORER_FOLDER_ID", value: "virtual-folder-team" }] }, verify: { cases: [{ useCurrentState: true, run: "exploreDrive", expect: [{ type: "log", equals: LOG }] }] }, explanation: "IDs and URLs are different strings. getFolderById() needs the bare ID.", prevention: "Accept URLs too: extract the ID with /folders\\/([\\w-]+)/ before opening." },
    { id: "d2", title: "The same files under every folder", scenario: "After a tidy-up of the code, Projects seems to contain Budget 2026.xlsx and the team handbook, and its own files are missing.", start: "sample", patches: [{ file: "Code.gs", find: "      listFolder_(sub, path + \" / \" + sub.getName(), depth + 1, state, tz);", replace: "      listFolder_(folder, path + \" / \" + sub.getName(), depth + 1, state, tz);" }], expected: "Launch Plan.pdf and Website Brief under Team Drive Practice / Projects.", actual: "Ran without an error, but rows under Team Drive Practice / Projects repeat the starting folder's files.", symptoms: ["No error", "Paths look right", "Launch Plan.pdf is missing"], objective: "Find why the recursive call lists the wrong folder's files.", hints: ["Compare the names under each path with the Drive and Docs tab.", "Which folder is passed to the recursive call?", "Read the line inside the for loop over folders."], cause: { question: "What is the cause?", options: ["The recursive call passes the current folder instead of the subfolder", "The depth limit is wrong", "Files are sorted wrongly", "Drive returns files twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER }] }] }, explanation: "The path was built from sub, but the folder passed was folder, so every level listed the parent again.", prevention: "Keep a test dataset with different file names in every folder (sample dataset)." },
    { id: "d3", title: "Folders counted as a file type", scenario: "The File Types sheet now starts with Folder 3, and the team asks what kind of file a folder is.", start: "sample", patches: [{ file: "Code.gs", find: "    if (type === \"Folder\") return;\n", replace: "" }], expected: "File Types starts with Google Docs 2.", actual: "Ran without an error, but File Types starts with Folder 3.", symptoms: ["Drive Explorer is correct", "Only the summary is wrong", "The Folder row has 0 KB"], objective: "Find why folders appear in the file type summary.", hints: ["Which rows does summarizeTypes() receive?", "Folders are rows too.", "Look for the line that skipped them."], cause: { question: "What is the cause?", options: ["summarizeTypes() no longer skips folder rows", "TYPE_NAMES is wrong", "The walk lists folders twice", "Sizes are missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "File Types", values: TYPES }] }] }, explanation: "The report mixes files and folders on purpose; the summary must filter.", prevention: "The unit test \"types are counted without folders\" catches this (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does listFolder_() call itself?", options: ["So every level of subfolders is handled by the same code", "To run faster", "Because Drive requires it", "To sort the files"], answer: 0, explain: "Recursion follows the tree one level at a time.", misconception: "Each level does not need its own loop.", codeRef: "h2", concept: "Recursion" },
    { id: "q2", category: "concept", type: "mc", q: "Why does appsscript.json list drive.readonly?", options: ["So the script is only allowed to read Drive, and cannot change files by mistake", "Read-only access is faster", "It is required for getFolderById()", "So other people can run it"], answer: 0, explain: "Least privilege: ask only for what you need.", misconception: "Apps Script otherwise may ask for broader access than a read-only report needs.", codeRef: "h1", concept: "OAuth scopes" },
    { id: "q3", category: "method", type: "mc", q: "What does folder.getFiles() return?", options: ["A FileIterator over the files directly in the folder", "An array of all files in subfolders too", "The number of files", "A list of names"], answer: 0, explain: "Subfolders are read separately with getFolders().", misconception: "Iterators are not arrays: use hasNext() and next().", codeRef: "h2", concept: "Iterators" },
    { id: "q4", category: "method", type: "mc", q: "What does getOwner() return for a file in a shared drive?", options: ["null", "The organization's email", "An empty string", "It throws"], answer: 0, explain: "Shared drive items belong to the shared drive, not to a person.", misconception: "Not every file has an owner.", codeRef: "h3", concept: "Null checks" },
    { id: "q5", category: "prediction", type: "predict", q: "What does sizeKb(153600) return?", answer: "150", accept: ["150"], explain: "153600 / 1024 = 150.", misconception: "1 KB is 1024 bytes here, not 1000.", codeRef: "h4", concept: "Units" },
    { id: "q6", category: "prediction", type: "predict", q: "With maxDepth 1, how many data rows does the sample report have?", answer: "5", accept: ["5", "five"], explain: "3 root files and 2 folders; no folder is opened.", misconception: "Folders below the limit are still listed.", codeRef: "h2", concept: "Depth limit" },
    { id: "q7", category: "debugging", type: "error", q: "The script throws TypeError: Cannot read properties of null (reading 'getEmail') on some files. What is the likely cause?", options: ["The files are in a shared drive and have no owner", "The folder ID is wrong", "The sheet is missing", "The files are too large"], answer: 0, explain: "Check for null before reading the owner's email.", misconception: "The error comes from the data, not the loop.", codeRef: "h3", concept: "Null" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does fileInfo_() return a plain object instead of passing the File object around?", options: ["Formatting and tests can work with plain values, and each Drive call is made once", "File objects cannot be stored", "Plain objects are required by setValues()", "To hide the ID"], answer: 0, explain: "Separate Drive reads from formatting.", misconception: "Fewer Drive calls also means a faster run.", codeRef: "h3", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that lists subfolders: const folders = collect_(folder.____());", answer: "getFolders", accept: ["getFolders", "getFolders()"], explain: "Folder.getFolders().", misconception: "getFiles() never returns folders.", codeRef: "h2", concept: "Folders" },
    { id: "q10", category: "transfer", type: "short", q: "Name another tree-shaped structure you could walk with the same recursive pattern, and what you would report.", answer: "Nested Gmail labels and their message counts, a website's pages and links, an organization chart, a shared drive's folders and their sizes.", rubric: ["Names a tree", "Says what each level contains", "Mentions a limit or stop condition"], explain: "Recursion with a limit is a general pattern.", misconception: "Every recursion needs a stop condition.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Drive explorer", focus: "how the recursive folder walk and the depth limit work",
    planVars: { FOLDER: "a shared team folder" },
    planTask: "I want a Google Apps Script that lists everything in {{FOLDER}} into a spreadsheet: path, name, type, size, modified time and owner, without changing Drive.",
    modifyVars: { FEATURES: "A Level column; sizes in MB over 1 MB; a filter for files not modified this year" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A richer Drive report", modifyWhen: "When the report needs more columns or filters.",
    symptom: "Files from the starting folder appear again under every subfolder",
    constraints: "Read-only Drive access (drive.readonly); never create, move, rename, share or delete anything",
  }),
  tests: [
    { id: "t1", name: "Drive Explorer after a run", kind: "local", dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER }], explain: "Paths, types, sizes, times, owners and IDs." },
    { id: "t2", name: "File Types summary", kind: "local", dataset: "sample", run: "exploreDrive", expect: [{ type: "sheetValues", sheet: "File Types", values: TYPES }], explain: "Folders are not counted." },
    { id: "t3", name: "Drive is not changed", kind: "local", dataset: "sample", run: "exploreDrive", expect: [{ type: "driveUnchanged" }], explain: "Read-only." },
    { id: "t4", name: "Files outside the folder are not listed", kind: "local", dataset: "sample", run: "exploreDrive", expect: [{ type: "js", expr: "!vals('Drive Explorer').some(r => r[1] === 'Personal notes')", expected: "Personal notes not listed" }], explain: "Only the starting folder." },
    { id: "t5", name: "A missing property stops the run", kind: "local", dataset: "invalid", run: "exploreDrive", expect: [{ type: "throws", message: "Script Property EXPLORER_FOLDER_ID is missing" }], explain: "Fail fast with a clear message." },
    { id: "t6", name: "Running twice gives the same report", kind: "local", dataset: "sample", runs: ["exploreDrive", "exploreDrive"], expect: [{ type: "sheetValues", sheet: "Drive Explorer", values: AFTER }], explain: "The sheet is cleared and rewritten." },
    { id: "t7", name: "Larger data: shared drive items and unknown types", kind: "local", dataset: "larger", run: "exploreDrive", expect: [{ type: "log", equals: "Listed 9 files and 5 folders · 6 file types · 2 folder(s) below the depth limit not opened" }, { type: "js", expr: "vals('Drive Explorer').some(r => r[1] === 'Imported from shared drive' && r[5] === '(shared drive)')", expected: "shared drive folder marked" }, { type: "js", expr: "vals('Drive Explorer').some(r => r[1] === 'onboarding.mp4' && r[2] === 'video/mp4' && r[3] === 1024)", expected: "video listed with its MIME type" }], explain: "Null owners and unknown types." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup is safe to run twice", kind: "local", dataset: "empty", runs: ["setupExplorer", "setupExplorer"], expect: [{ type: "return", value: "skipped" }, { type: "prop", key: "EXPLORER_FOLDER_ID", value: "root" }, { type: "sheetExists", sheet: "File Types" }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: read-only scopes", kind: "manual", manual: "Install the script with the provided appsscript.json and run exploreDrive. In the authorization dialog, confirm Google asks only to see your Drive files and the current spreadsheet. Then open a folder you can only view and confirm it is listed.", explain: "Scopes and permissions can only be checked in a real account." },
  ],
  extension: {
    title: "Stale file finder",
    brief: "Add a Stale Files sheet listing files not modified for more than a number of days set in EXPLORER_CONFIG.",
    requirements: ["A staleDays setting (default 180).", "Rows with Name, Path, Modified and Days since change, oldest first.", "Folders are ignored.", "The explorer report itself is unchanged."],
    acceptance: ["With the sample data and staleDays 180, logo.png and Old Proposal.docx (with maxDepth 3) are listed.", "All existing tests still pass."],
    hints: ["Read getLastUpdated() in fileInfo_().", "Compare with new Date().", "Divide milliseconds by 86400000 for days."],
  },
  reflection: ["Which shared folder would you explore first, and why?", "What would you look for in the report?", "Who should be able to see a report of a shared folder?", "How deep does your Drive really go?", "Why is read-only access the right default for a report?"],
  reliability: {
    runTwice: "Both sheets are cleared and rewritten, so a second run gives the same result.",
    missingData: "A missing Script Property stops the run with a message naming it; an empty folder gives a report with only the header.",
    serviceFails: "A wrong or inaccessible folder ID throws \"No item with the given ID could be found\"; nothing is written.",
    permissions: "Read-only Drive access and the current spreadsheet only, declared in appsscript.json.",
    resources: "Writes the Drive Explorer and File Types sheets. Never changes Drive.",
    recovery: "Fix the property or settings and run again.",
  },
  install: driveInstall({
    readOnly: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (Project Settings → Show \"appsscript.json\" manifest file, then paste)"],
    data: "Run setupExplorer() once: it creates the two sheets and, if no folder is set, points the explorer at My Drive. To explore a smaller folder, set the Script Property EXPLORER_FOLDER_ID to that folder's ID.",
    run: "exploreDrive",
    verify: "Drive Explorer lists the folder's files and subfolders with paths; File Types summarizes them.",
    troubleshoot: [
      { problem: "Exceeded maximum execution time", fix: "Lower maxDepth or maxItems, or explore a smaller folder." },
      { problem: "TypeError … reading 'getEmail'", fix: "You changed fileInfo_(); keep the null check for shared drive items." },
    ],
    reset: "Delete the Drive Explorer and File Types sheets. Drive itself was never changed.",
    resourceIds: "None created. EXPLORER_FOLDER_ID holds the ID of the folder to explore.",
    scriptProperties: "EXPLORER_FOLDER_ID: the folder to explore.",
  }),
  recording: {
    hook: "In this lesson we'll build a Drive explorer in Google Apps Script that lists a whole folder tree into a spreadsheet, without changing a single file.",
    objectives: ["Read a folder with iterators", "Walk a tree with recursion", "Read file metadata", "Use read-only scopes"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Shared folders grow until nobody knows what is in them.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The folder", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Four folders, eight files, one outside.", expected: "The folder tree.", action: { tab: "run", sheet: "@drive" } },
      { title: "Open by ID", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "The folder ID is a Script Property.", expected: "exploreDrive highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The walk", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Files, then subfolders, then recursion.", expected: "listFolder_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which folder will not be opened?", expected: "One step per folder.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Metadata", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Read once; owners can be null.", expected: "fileInfo_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Read the paths and types.", expected: "Ten rows in Drive Explorer.", action: { tab: "run", run: "exploreDrive", sheet: "Drive Explorer" } },
      { title: "Go deeper", show: "Experiment 1.", click: "Experiments → Open one more level", type: "", highlight: "", explain: "One setting changes the reach.", expected: "Old Proposal.docx appears.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → The same files under every folder", type: "", highlight: "h2", explain: "One wrong variable in the recursive call.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A richer Drive report", type: "", highlight: "", explain: "More columns, same safety.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a read-only Drive explorer. Next, we'll use reports like this one to organize files safely.",
    optional: "Show the larger dataset: a shared drive folder without an owner.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Show appsscript.json and paste the provided manifest with its oauthScopes.", "Run setupExplorer, then set EXPLORER_FOLDER_ID to a small test folder.", "Run exploreDrive and complete the authorization: point out the read-only Drive scope.", "Show Drive Explorer and File Types.", "Add a file to the folder in Drive.", "Run again and show the new row.", "Sort the sheet by Size (KB)."],
  },
  publication: {
    title: "Google Apps Script Tutorial — List Every File in a Google Drive Folder into Sheets",
    alt: "Build a Read-Only Google Drive Explorer with Apps Script",
    thumbnail: "A folder tree next to a spreadsheet of files with paths and types, text \"See your whole Drive folder\".",
    chapters: ["Folders nobody understands", "Open a folder by ID", "Iterators", "Recursion and depth", "File metadata", "Friendly types", "The report and summary", "Read-only scopes", "Debug the recursive call", "Extend with AI"],
  },
  officialReferences: [
    { label: "DriveApp.getFolderById()", url: "https://developers.google.com/apps-script/reference/drive/drive-app#getFolderById(String)" },
    { label: "Class Folder", url: "https://developers.google.com/apps-script/reference/drive/folder" },
    { label: "Class File", url: "https://developers.google.com/apps-script/reference/drive/file" },
    { label: "Authorization scopes (manifest oauthScopes)", url: "https://developers.google.com/apps-script/concepts/scopes" },
  ],
  glossary: [
    ["MIME type", "A standard name for a file's format, such as application/pdf."],
    ["Recursion", "A function that calls itself, here once per subfolder."],
    ["Depth limit", "How many levels of folders the walk opens."],
    ["FileIterator", "An object that returns files one at a time with hasNext() and next()."],
    ["Shared drive", "A Drive owned by a team instead of a person; its items have no individual owner."],
    ["OAuth scope", "A permission the script asks for, such as read-only Drive access."],
    ["Least privilege", "Asking only for the access a script needs."],
  ],
};
