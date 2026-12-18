// Project 25 — Google Drive Inventory Reporter. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-025-drive-inventory-reporter/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-025-drive-inventory-reporter/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p025 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const RUN_FN = between(SRC, "function runInventory() {", "\n}\n");
const ROW_FN = between(SRC, "function inventoryRow(info, now, staleDays) {", "\n}\n");
const SUM_FN = between(SRC, "function summarizeFolders(rows, folderPaths) {", "\n}\n");
const ROW_STUB = "function inventoryRow(info, now, staleDays) {\n  // Step 3: one row per file.\n  return [];\n}\n";
const SUM_STUB = "function summarizeFolders(rows, folderPaths) {\n  // Step 4: files, stale files and size per folder.\n  return [];\n}\n";
const STAGE2 = swap(swap(swap(SRC, RUN_FN, `function runInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const search = readSearch(readTable_(ss, INVENTORY_CONFIG.searchSheet));
  const query = buildQuery(search);
  console.log("Query: " + query);
  const it = DriveApp.searchFiles(query);
  let count = 0;
  while (it.hasNext()) { console.log(it.next().getName()); count++; }
  console.log(count + " files match");
}
`), ROW_FN, ROW_STUB), SUM_FN, SUM_STUB);
const STAGE3 = swap(swap(SRC, between(SRC, "  const folders = summarizeFolders(rows, folderPaths);", "  return { files: rows.length, stale: stale };"), "  console.log(\"Inventory: \" + rows.length + \" files\");\n  return { files: rows.length };"), SUM_FN, SUM_STUB);

const PDF = "application/pdf", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const FOLDERS = [
  { id: "virtual-folder-clients", name: "Clients", created: "2025-01-10T15:00:00Z" },
  { id: "virtual-folder-nw", name: "Northwind", parent: "virtual-folder-clients", created: "2025-01-10T15:00:00Z" },
  { id: "virtual-folder-lake", name: "Lakeside", parent: "virtual-folder-clients", created: "2025-04-02T15:00:00Z" },
  { id: "virtual-folder-fin", name: "Finance", created: "2024-11-01T15:00:00Z" },
];
const FILES = [
  { id: "virtual-file-inv", name: "Invoice Northwind 2026-03-02.pdf", parent: "virtual-folder-nw", mimeType: PDF, size: 84275, created: "2026-03-02T15:00:00Z", updated: "2026-03-02T15:30:00Z" },
  { id: "virtual-file-contract", name: "Northwind contract 2025.pdf", parent: "virtual-folder-nw", mimeType: PDF, size: 312480, created: "2025-01-12T15:00:00Z", updated: "2025-02-03T16:00:00Z" },
  { id: "virtual-file-notes", name: "Northwind meeting notes", parent: "virtual-folder-nw", doc: "! Notes\nKickoff agenda", created: "2026-02-10T15:00:00Z", updated: "2026-03-12T14:20:00Z" },
  { id: "virtual-file-prop", name: "Lakeside's proposal.docx", parent: "virtual-folder-lake", mimeType: DOCX, size: 45210, created: "2025-04-02T15:00:00Z", updated: "2025-06-20T13:00:00Z" },
  { id: "virtual-file-inv2", name: "Invoice Lakeside 2026-02-15.pdf", parent: "virtual-folder-lake", mimeType: PDF, size: 79012, created: "2026-02-15T15:00:00Z", updated: "2026-02-15T15:10:00Z" },
  { id: "virtual-file-budget", name: "Budget 2026", parent: "virtual-folder-fin", table: [["Month", "Amount"], ["Jan", 1200]], created: "2025-12-01T15:00:00Z", updated: "2026-03-09T18:00:00Z" },
  { id: "virtual-file-exp", name: "Expenses 2025.xlsx", parent: "virtual-folder-fin", mimeType: XLSX, size: 20480, created: "2025-01-05T15:00:00Z", updated: "2025-08-30T15:00:00Z", owner: null },
  { id: "virtual-file-logo", name: "Logo.png", mimeType: "image/png", size: 15360, created: "2024-10-01T15:00:00Z", updated: "2024-10-01T15:00:00Z", owner: "design@example.com" },
  { id: "virtual-file-old", name: "Invoice Northwind 2024-12-01.pdf", parent: "virtual-folder-nw", mimeType: PDF, size: 80100, created: "2024-12-01T15:00:00Z", updated: "2024-12-01T15:00:00Z", trashed: true },
];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS.concat([
  { id: "virtual-folder-nw-2026", name: "2026", parent: "virtual-folder-nw", created: "2026-01-02T15:00:00Z" },
  { id: "virtual-folder-mkt", name: "Marketing", created: "2025-03-01T15:00:00Z" },
]), files: FILES.concat([
  { id: "virtual-file-q1", name: "Northwind Q1 review", parent: "virtual-folder-nw-2026", mimeType: "application/vnd.google-apps.presentation", created: "2026-03-10T15:00:00Z", updated: "2026-03-13T15:00:00Z" },
  { id: "virtual-file-orders", name: "orders-export.csv", parent: "virtual-folder-nw-2026", mimeType: "text/csv", size: 5120, created: "2026-03-11T15:00:00Z", updated: "2026-03-11T15:00:00Z" },
  { id: "virtual-file-zip", name: "Brand assets.zip", parent: "virtual-folder-mkt", mimeType: "application/zip", size: 2097152, created: "2025-03-02T15:00:00Z", updated: "2025-03-02T15:00:00Z" },
  { id: "virtual-file-photo", name: "Team photo.jpg", parent: "virtual-folder-mkt", mimeType: "image/jpeg", size: 1048576, created: "2025-09-20T15:00:00Z", updated: "2025-09-20T15:00:00Z" },
]) };
const SEARCH = [["Setting", "Value"], ["Name Contains", ""], ["Type", ""], ["Modified After", ""], ["Folder ID", ""], ["Stale After Days", 180]];
const IH = ["Name", "Type", "Folder", "Owner", "Modified", "Size (KB)", "Age (Days)", "Status", "Link", "ID"];
const NW = "My Drive / Clients / Northwind", LK = "My Drive / Clients / Lakeside", FN = "My Drive / Finance", ME = "learner@example.com";
const D = (iso) => ({ __date: iso });
const INVENTORY = [IH,
  ["Northwind meeting notes", "Google Docs", NW, ME, D("2026-03-12T14:20:00Z"), 0, 3, "Active", "virtual://docs/virtual-file-notes", "virtual-file-notes"],
  ["Budget 2026", "Google Sheets", FN, ME, D("2026-03-09T18:00:00Z"), 0, 6, "Active", "virtual://drive/virtual-file-budget", "virtual-file-budget"],
  ["Invoice Northwind 2026-03-02.pdf", "PDF", NW, ME, D("2026-03-02T15:30:00Z"), 82.3, 13, "Active", "virtual://drive/virtual-file-inv", "virtual-file-inv"],
  ["Invoice Lakeside 2026-02-15.pdf", "PDF", LK, ME, D("2026-02-15T15:10:00Z"), 77.2, 28, "Active", "virtual://drive/virtual-file-inv2", "virtual-file-inv2"],
  ["Expenses 2025.xlsx", "Excel", FN, "(shared drive)", D("2025-08-30T15:00:00Z"), 20, 197, "Stale", "virtual://drive/virtual-file-exp", "virtual-file-exp"],
  ["Lakeside's proposal.docx", "Word", LK, ME, D("2025-06-20T13:00:00Z"), 44.2, 269, "Stale", "virtual://drive/virtual-file-prop", "virtual-file-prop"],
  ["Northwind contract 2025.pdf", "PDF", NW, ME, D("2025-02-03T16:00:00Z"), 305.2, 405, "Stale", "virtual://drive/virtual-file-contract", "virtual-file-contract"],
  ["Logo.png", "PNG image", "My Drive", "design@example.com", D("2024-10-01T15:00:00Z"), 15, 530, "Stale", "virtual://drive/virtual-file-logo", "virtual-file-logo"]];
const SUMMARY = [["Folder", "Files", "Stale", "Size (KB)"], ["My Drive", 1, 1, 15], ["My Drive / Clients", 0, 0, 0], [LK, 2, 1, 121.4], [NW, 3, 1, 387.5], [FN, 2, 1, 20]];
const RUN_LOG = "Inventory: 8 files in 5 folders · 4 stale";
const ds = (label, sheets, drive = DRIVE) => ({ label, sheets, drive });
const setSearch = (key, value) => ({ op: "setCell", sheet: "Inventory Search", a1: "B" + (SEARCH.findIndex(r => r[0] === key) + 1), value });
const LARGEST_FN = `
  const largest = rows.slice().sort((a, b) => b[5] - a[5]).slice(0, 3).map(r => [r[0], r[2], r[5]]);
  const top = ss.getSheetByName("Largest Files") || ss.insertSheet("Largest Files");
  top.clearContents();
  const topRows = [["Name", "Folder", "Size (KB)"]].concat(largest);
  top.getRange(1, 1, topRows.length, 3).setValues(topRows);
`;
const TRACE_FILES = JSON.stringify(FILES.map(f => [f.name, f.mimeType || (f.doc ? "Google Docs" : "Google Sheets"), f.updated.slice(0, 10), !!f.trashed]));

export default {
  number: 25,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Turn Google Drive into a searchable spreadsheet: type filters into a sheet, let the script build one Drive search query, and get every matching file with its folder path, owner, age, size and link, plus a per-folder summary that flags stale files. Read-only.",
  problem: "Nobody knows what is in the shared Drive: which folders are growing, which files nobody has opened in a year, or where all the invoices are. Drive's own search shows a list on screen, not a table you can sort, filter, share or keep.",
  audience: "Office managers, team leads and administrators who need an overview of files before cleaning up, auditing or migrating.",
  value: "A repeatable inventory in a sheet, filtered the way you need, that changes nothing in Drive.",
  preview: "With the sample data the search sheet is empty, so the query is just trashed = false. The inventory lists 8 files newest first, with folder paths like My Drive / Clients / Northwind, and marks 4 of them Stale because nobody changed them in 180 days. The invoice in the trash is left out. Inventory Summary lists all 5 folders, including Clients, which holds only subfolders.",
  prerequisites: ["Project 21 (reading files and folders)."],
  services: ["DriveApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Build a Drive search query from filters typed into a sheet.",
    "Escape quotes so names like Lakeside's are searched safely.",
    "Search the whole Drive with DriveApp.searchFiles() or one folder tree with Folder.searchFiles().",
    "Compute folder paths by walking up getParents(), with a cache.",
    "Flag stale files from the last-updated date and a configurable limit.",
    "Summarize files per folder, including empty folders.",
  ],
  concepts: {
    js: [
      { name: "String building", text: "Query terms are pushed into an array and joined with \" and \"." },
      { name: "Regular expressions", text: "replace(/'/g, \"\\\\'\") escapes quotes." },
      { name: "Map as a cache", text: "Folder paths are computed once per folder ID." },
      { name: "Queues", text: "A list of folders still to search, so the whole tree is visited without recursion." },
      { name: "Date arithmetic", text: "Age in days is the difference in milliseconds divided by 86,400,000." },
    ],
    services: [
      { name: "DriveApp", text: "searchFiles(), searchFolders() and getFolderById()." },
      { name: "Folder", text: "searchFiles() searches only that folder's direct contents; getFolders() lists subfolders." },
      { name: "File", text: "getOwner(), getLastUpdated(), getSize(), getUrl() and getParents()." },
    ],
    classes: [
      { name: "FileIterator", text: "hasNext() and next() hand over search results one at a time." },
      { name: "Search object", text: "{ nameContains, mimeType, modifiedAfter, folderId, staleDays } read once from Inventory Search." },
    ],
    methods: [
      { name: "DriveApp.searchFiles(params)", returns: "FileIterator", params: "String", text: "Files anywhere in Drive that match a search query.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#searchFiles(String)" },
      { name: "DriveApp.searchFolders(params)", returns: "FolderIterator", params: "String", text: "Folders that match a search query.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#searchFolders(String)" },
      { name: "Folder.searchFiles(params)", returns: "FileIterator", params: "String", text: "Files that are children of this folder and match the query.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String)" },
      { name: "File.getParents()", returns: "FolderIterator", params: "none", text: "The folders that contain the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getParents()" },
      { name: "File.getLastUpdated()", returns: "Date", params: "none", text: "When the file was last changed.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getLastUpdated()" },
    ],
    mistakes: [
      "Putting a name with an apostrophe straight into the query, which breaks it.",
      "Forgetting trashed = false, so deleted files appear in the inventory.",
      "Expecting Folder.searchFiles() to search subfolders too.",
      "Looking up every folder path again for every file, which is slow in large Drives.",
      "Treating the inventory as live: it is a snapshot from the moment it ran.",
    ],
    limitations: [
      "DriveApp search terms follow the Drive API v2 names (title, modifiedDate); the simulator supports the common subset listed in the Laboratory.",
      "Files with several parents are listed under their first parent only.",
      "Very large Drives can exceed the six-minute run limit; maxItems stops at 2,000 items.",
      "Owner is empty for files in shared drives, shown as (shared drive).",
    ],
  },
  requirements: [
    "Read Inventory Search (Name Contains, Type, Modified After, Folder ID, Stale After Days) and stop with a message for an unknown Type, a Modified After that is not a date, or a Stale After Days that is not positive.",
    "Build one query that always includes trashed = false, and escape quotes and backslashes in values.",
    "Without a Folder ID search the whole Drive; with one, search that folder and every folder below it.",
    "Write Drive Inventory newest first with Name, Type, Folder path, Owner, Modified, Size (KB), Age (Days), Status (Active or Stale), Link and ID.",
    "Write Inventory Summary with every folder searched, its matching files, stale files and size, sorted by path.",
    "Never create, change, move, share or delete anything in Drive; ask only for read-only Drive access.",
  ],
  entry: "runInventory",
  functions: [
    { name: "runInventory", label: "Build the inventory", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInventory", label: "Create the Inventory Search sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Filters, query, search, inventory rows and folder summary" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the filters, query, escaping, rows and summary" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Inventory Search sheet with empty filters" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: read-only Drive and current-spreadsheet scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Inventory Search",
  outputSheet: "Drive Inventory",
  datasets: {
    sample: ds("Sample (8 files in 4 folders, one in the trash)", { "Inventory Search": SEARCH }),
    larger: ds("Larger (a deeper folder, Slides, CSV, ZIP and a photo)", { "Inventory Search": SEARCH }, LARGER_DRIVE),
    invalid: ds("Invalid Inventory Search (Type is Spreadsheet)", { "Inventory Search": SEARCH.map(r => r[0] === "Type" ? ["Type", "Spreadsheet"] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Drive Inventory", dataset: "sample", run: "runInventory", table: INVENTORY, expect: [{ type: "sheetValues", sheet: "Drive Inventory", values: INVENTORY }] },
    { label: "Inventory Summary", dataset: "sample", run: "runInventory", table: SUMMARY, expect: [{ type: "sheetValues", sheet: "Inventory Summary", values: SUMMARY }] },
    { label: "Execution log", dataset: "sample", run: "runInventory", text: "Query: trashed = false\n" + RUN_LOG, expect: [{ type: "log", includes: ["Query: trashed = false", RUN_LOG] }] },
  ],
  config: {
    sheets: ["Inventory Search (the filters)", "Drive Inventory (one row per file)", "Inventory Summary (one row per folder)"],
    values: [{ key: "Stale After Days", value: "180", note: "files not changed for this many days are Stale" }, { key: "Type", value: "blank", note: "Google Docs, Google Sheets, Google Slides, PDF, Word, Excel, CSV, Text, PNG image or JPEG image" }, { key: "INVENTORY_CONFIG.maxItems", value: "2000", note: "files and folders before the run stops" }],
    scriptProperties: [],
    folderIds: [{ key: "Folder ID (in Inventory Search)", note: "optional; blank searches the whole Drive" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "filters", label: "Filters", kind: "data", highlight: "h1", input: "Inventory Search", output: "Search object", methods: ["getValues()"], text: "Checked before Drive is touched.", errors: "Inventory Search: unknown Type …" },
      { id: "query", label: "Query", kind: "process", highlight: "h2", input: "Search object", output: "trashed = false and …", methods: ["join()", "quote_()"], text: "One query string.", errors: "Invalid argument: q" },
      { id: "search", label: "Search", kind: "process", highlight: "h3", input: "Query, optional folder", output: "Files and folders", methods: ["searchFiles()", "getFolders()"], text: "Whole Drive or one tree.", errors: "No item with the given ID" },
      { id: "rows", label: "Rows", kind: "validate", highlight: "h4", input: "File metadata", output: "Inventory rows with age and status", methods: ["getLastUpdated()", "getParents()"], text: "Stale or Active.", errors: "" },
      { id: "write", label: "Write and summarize", kind: "output", highlight: "h5", input: "Rows, folders", output: "Drive Inventory, Inventory Summary", methods: ["setValues()"], text: "Snapshot, newest first.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Filters from a sheet", file: "Code.gs", start: "function readSearch(values) {", end: "    staleDays: days",
      explain: "Each row of Inventory Search is a Setting and a Value. A Type must be one of the names in INVENTORY_TYPES, which also gives its MIME type. Modified After must be a real date (Sheets gives a Date object for a date cell). Stale After Days defaults to 180 and must be positive. Anything wrong stops the run with a message that names the setting.",
      why: "Filters are data, so anyone can change the inventory without opening the code.",
      input: "Name Contains \"invoice\" · Type \"PDF\" · Stale After Days 180", output: "{ nameContains: \"invoice\", mimeType: \"application/pdf\", modifiedAfter: null, folderId: \"\", staleDays: 180 }",
      methods: ["String.prototype.trim()", "instanceof Date", "Object.keys()"], concepts: ["validation", "settings sheet"],
      risks: "An unknown Type would otherwise search for nothing and look like an empty Drive (investigation 1).",
      modify: "Add an Owner setting (exercise 3)." },
    { id: "h2", title: "One query string", file: "Code.gs", start: "function buildQuery(search) {", end: "  return parts.join(\" and \");",
      explain: "The query always starts with trashed = false. Each filter that is set adds one term: title contains for the name, mimeType = for the type and modifiedDate > for the date, formatted in UTC as the Drive query language expects. The terms are joined with and.",
      why: "DriveApp does the filtering on Google's side, so only matching files come back.",
      input: "Type PDF, Modified After 2026-01-01", output: "trashed = false and mimeType = 'application/pdf' and modifiedDate > '2026-01-01T05:00:00'",
      methods: ["Array.prototype.push()", "Array.prototype.join()", "Utilities.formatDate()"], concepts: ["search queries", "composition"],
      risks: "Without trashed = false, files in the trash are listed as if they were still in use (investigation 3).",
      modify: "Add starred = true when a Starred Only setting is Yes." },
    { id: "h3", title: "Escaping values", file: "Code.gs", start: "function quote_(text) {", end: "  return String(text).replace(",
      explain: "Values sit between single quotes in the query. A quote inside the value would end it early, so each ' becomes \\' and each backslash becomes two backslashes, the escapes the Drive query language uses.",
      why: "File and client names often contain apostrophes.",
      input: "Lakeside's", output: "Lakeside\\'s",
      methods: ["String.prototype.replace()"], concepts: ["escaping", "injection"],
      risks: "Without escaping, Lakeside's makes the query invalid and the run stops (investigation 2).",
      modify: "Escape the Folder ID too, as collectItems_() does not need it in a query." },
    { id: "h4", title: "Search the whole Drive or one tree", file: "Code.gs", start: "function collectItems_(search, query) {", end: "    while (subs.hasNext()) queue.push(subs.next());",
      explain: "Without a Folder ID, DriveApp.searchFiles() searches all of Drive and searchFolders() lists every folder. With a Folder ID, Folder.searchFiles() only looks at one folder's direct contents, so a queue holds the folders still to search: take one, search it, add its subfolders. Both stop at maxItems.",
      why: "A team usually wants one shared folder, not everything the account can see.",
      input: "Folder ID virtual-folder-clients", output: "5 files from Clients, Northwind and Lakeside",
      methods: ["DriveApp.searchFiles()", "Folder.searchFiles()", "Folder.getFolders()"], concepts: ["queues", "limits"],
      risks: "Using only Folder.searchFiles() on the top folder would find nothing in subfolders.",
      modify: "Skip folders whose name starts with an underscore." },
    { id: "h5", title: "Age and status", file: "Code.gs", start: "function inventoryRow(info, now, staleDays) {", end: "    age >= staleDays ? \"Stale\" : \"Active\",",
      explain: "The row is built from plain metadata, so it can be tested without Drive. Age is the number of whole days since the last update. If the age reaches Stale After Days the status is Stale. Modified stays a real Date, so the column sorts and filters as dates; runInventory() gives it the yyyy-mm-dd number format. Sizes are shown in KB with one decimal; Google Docs and Sheets report 0.",
      why: "Stale files are the first candidates for review or archiving (Project 27).",
      input: "Expenses 2025.xlsx, last updated 2025-08-30, limit 180", output: "Age 197, Stale",
      methods: ["Date.prototype.getTime()", "Math.floor()", "Range.setNumberFormat()"], concepts: ["pure functions", "date arithmetic"],
      risks: "Using the created date instead would mark files people still edit as stale.",
      modify: "Add a Review status for files between 90 and 180 days." },
    { id: "h6", title: "Folder paths with a cache", file: "Code.gs", start: "function pathOf_(folder, cache) {", end: "    cache.set(id, names.join(\" / \"));",
      explain: "To get My Drive / Clients / Northwind, the function walks up from the folder through getParents() until there is no parent, putting each name at the front. The result is kept in a Map by folder ID, so three files in Northwind cost one walk, not three.",
      why: "Paths make a flat inventory readable and sortable.",
      input: "Northwind folder", output: "\"My Drive / Clients / Northwind\"",
      methods: ["Folder.getParents()", "Map.prototype.has()", "Array.prototype.unshift()"], concepts: ["caching", "trees"],
      risks: "Without the cache a large Drive makes thousands of extra Drive calls.",
      modify: "Show only the last two levels of long paths." },
  ],
  buildSteps: [
    { title: "Look at the Drive", action: "Open the Drive and Docs tab and the empty filters in Inventory Search.", control: "Data tab", data: "4 folders and 9 files; Northwind shows 3 files because its fourth is in the trash.", expected: "Which file should not appear in an inventory?", explain: "The invoice from 2024 is in the trash.", checkpoint: { label: "Filters and Drive are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Inventory Search", rows: 6 }, { type: "fileCount", folder: "Northwind", count: 3 }] } },
    { title: "Build and run the query", action: "Write readSearch() and buildQuery(), then search Drive and log each name. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Query: trashed = false and 8 files match.", explain: "The filters become one query.", checkpoint: { label: "The query finds the files", cases: [{ dataset: "sample", run: "runInventory", expect: [{ type: "log", includes: ["Query: trashed = false", "8 files match"] }] }, { dataset: "invalid", run: "runInventory", expect: [{ type: "throws", message: "Inventory Search: unknown Type \"Spreadsheet\"" }] }] } },
    { title: "Write the inventory", action: "Write collectItems_(), pathOf_() and inventoryRow(), sort newest first and write Drive Inventory. Click Check Step.", control: "Check Step", code: STAGE3, expected: "8 rows with paths, ages and status.", explain: "Plain metadata becomes rows.", checkpoint: { label: "The inventory is written", cases: [{ dataset: "sample", run: "runInventory", expect: [{ type: "sheetValues", sheet: "Drive Inventory", values: INVENTORY }, { type: "driveUnchanged" }] }] } },
    { title: "Summarize folders", action: "Write summarizeFolders() and the summary sheet. Click Check Step.", control: "Check Step", code: "@solution", expected: "5 folders, 4 stale files.", explain: "Empty folders appear too.", checkpoint: { label: "The summary is written", cases: [{ dataset: "sample", run: "runInventory", expect: [{ type: "sheetValues", sheet: "Inventory Summary", values: SUMMARY }, { type: "log", includes: RUN_LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const files = ${TRACE_FILES};
  const search = {};
  (sheets["Inventory Search"] || []).slice(1).forEach(r => { search[r[0]] = r[1]; });
  const steps = [{ label: "Filters", detail: Object.keys(search).map(k => k + ": " + JSON.stringify(search[k])).join(" · "), state: "" }];
  let matched = 0;
  files.forEach(f => {
    const nameOk = !search["Name Contains"] || f[0].toLowerCase().includes(String(search["Name Contains"]).toLowerCase());
    if (f[3]) { steps.push({ label: f[0], detail: "in the trash → left out by trashed = false", state: matched + " matched" }); return; }
    if (!nameOk) { steps.push({ label: f[0], detail: "name does not contain " + search["Name Contains"], state: matched + " matched" }); return; }
    matched++;
    steps.push({ label: f[0], detail: "matches · last updated " + f[2], state: matched + " matched" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Find the invoices", start: "sample", predict: { question: "Set Name Contains to invoice. How many files are listed?", choices: ["2", "3", "8"], answer: "2" }, change: "Set Inventory Search!B2 to invoice.", ops: [setSearch("Name Contains", "invoice")], run: "runInventory", expected: "2 invoices; the one in the trash is not listed.", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 3 }], explain: "title contains ignores capital letters, and trashed = false still applies." },
    { id: "e2", title: "Only PDFs", start: "sample", predict: { question: "Set Type to PDF. How many files are listed?", choices: ["3", "4", "2"], answer: "3" }, change: "Set Inventory Search!B3 to PDF.", ops: [setSearch("Type", "PDF")], run: "runInventory", expected: "Two invoices and the contract.", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 4 }], explain: "The type name becomes mimeType = 'application/pdf'." },
    { id: "e3", title: "A stricter stale limit", start: "sample", predict: { question: "Set Stale After Days to 10. What is the status of Invoice Northwind 2026-03-02.pdf?", choices: ["Stale", "Active", "It disappears"], answer: "Stale" }, change: "Set Inventory Search!B6 to 10.", ops: [setSearch("Stale After Days", 10)], run: "runInventory", expected: "6 stale files.", expect: [{ type: "cell", sheet: "Drive Inventory", a1: "H4", value: "Stale" }, { type: "log", includes: "· 6 stale" }], explain: "Status is computed, so the limit can change without new data." },
    { id: "e4", title: "One folder tree", start: "sample", predict: { question: "Set Folder ID to virtual-folder-clients. How many files are listed?", choices: ["5", "0", "8"], answer: "5" }, change: "Set Inventory Search!B5 to virtual-folder-clients.", ops: [setSearch("Folder ID", "virtual-folder-clients")], run: "runInventory", expected: "Files from Northwind and Lakeside; Finance and the logo are not listed.", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 6 }, { type: "rowCount", sheet: "Inventory Summary", rows: 4 }], explain: "Clients holds no files itself; the queue searches its subfolders." },
    { id: "e5", title: "Recent changes", start: "sample", predict: { question: "Set Modified After to 2026-03-01. How many files are listed?", choices: ["3", "4", "1"], answer: "3" }, change: "Set Inventory Search!B4 to 2026-03-01.", ops: [setSearch("Modified After", "2026-03-01")], run: "runInventory", expected: "The notes, the budget and the March invoice.", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 4 }, { type: "log", includes: "modifiedDate > '2026-03-01T05:00:00'" }], explain: "Midnight in Toronto is 05:00 UTC, the time zone the query uses." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the inventory", objective: "Follow the search with the sample data.", instructions: "Use the trace, the inventory and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the rows in Drive Inventory.", "Look at the file the trace leaves out.", "Which DriveApp method takes a query?"], verify: { answers: [{ q: "How many files does the sample inventory list?", accept: ["8", "eight"] }, { q: "Why is Invoice Northwind 2024-12-01.pdf not listed?", accept: ["it is in the trash", "it is trashed", "trashed", "in the trash", "because it is in the trash", "trashed = false"] }, { q: "Which DriveApp method searches the whole Drive with a query?", accept: ["searchFiles", "searchFiles()", "DriveApp.searchFiles", "DriveApp.searchFiles()"] }] }, solution: { text: "8; it is in the trash and the query has trashed = false; DriveApp.searchFiles()." }, explanation: "The query decides what Drive returns." },
    { id: "x2", kind: "modify", title: "Show the time too", objective: "Change a configuration value.", instructions: "Show the Modified column as yyyy-mm-dd hh:mm.", starter: { dataset: "sample", code: "solution" }, expected: "The meeting notes show 2026-03-12 10:20.", hints: ["Look in INVENTORY_CONFIG.", "dateFormat holds the number format of the Modified column.", "hh:mm adds hours and minutes."], verify: { cases: [{ dataset: "sample", run: "runInventory", expect: [{ type: "display", sheet: "Drive Inventory", a1: "E2", value: "2026-03-12 10:20" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"yyyy-mm-dd\"", replace: "  dateFormat: \"yyyy-mm-dd hh:mm\"" }] }, explanation: "The cells hold real dates; the number format only changes how they are shown, so sorting and filtering still work." },
    { id: "x3", kind: "build", title: "An Owner filter", objective: "Add a filter that becomes a query term.", instructions: "Read an optional Owner setting and add 'email' in owners to the query.", starter: { dataset: "sample", code: "solution" }, expected: "With Owner design@example.com only Logo.png is listed.", hints: ["Return owner from readSearch().", "Push \"'\" + quote_(owner) + \"' in owners\" in buildQuery().", "Skip it when it is empty."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Inventory Search", row: ["Owner", "design@example.com"] }], run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 2 }, { type: "cell", sheet: "Drive Inventory", a1: "A2", value: "Logo.png" }] }, { dataset: "sample", run: "runInventory", expect: [{ type: "sheetValues", sheet: "Drive Inventory", values: INVENTORY, label: "Without an owner nothing changes" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "    staleDays: days\n  };", replace: "    staleDays: days,\n    owner: String(map.Owner || \"\").trim()\n  };" },
      { file: "Code.gs", find: "  return parts.join(\" and \");", replace: "  if (search.owner) parts.push(\"'\" + quote_(search.owner) + \"' in owners\");\n  return parts.join(\" and \");" }] }, explanation: "Every filter is one more term; the query language does the work." },
    { id: "x4", kind: "test", title: "Test backslashes", objective: "Protect quote_() with a unit test.", instructions: "Add a test: quote_(\"a\\\\b\") returns a\\\\\\\\b (the backslash doubled). Verify runs your tests on the real code and on a version that only escapes quotes.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the quotes test.", "In Apps Script source a single backslash is written \\\\.", "Expect two backslashes in the result."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return String(text).replace(/\\\\/g, \"\\\\\\\\\").replace(/'/g, \"\\\\'\");", replace: "  return String(text).replace(/'/g, \"\\\\'\");" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing backslash escape" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an unknown type stops with a message\"", replace: "    test_(\"backslashes in a value are doubled\", () => {\n      assertEqual_(quote_(\"a\\\\b\"), \"a\\\\\\\\b\");\n    }),\n    test_(\"an unknown type stops with a message\"" }] }, explanation: "Escape the escape character first, or the quote escapes get doubled too." },
    { id: "x5", kind: "extend", title: "Largest files", objective: "Add a second view of the same rows.", instructions: "After the summary, write a Largest Files sheet with the three biggest files: Name, Folder, Size (KB).", starter: { dataset: "sample", code: "solution" }, expected: "Northwind contract 2025.pdf is first with 305.2 KB.", hints: ["Copy rows before sorting so the inventory order stays.", "Sort by r[5] descending.", "slice(0, 3)."], verify: { cases: [{ dataset: "sample", run: "runInventory", expect: [{ type: "cell", sheet: "Largest Files", a1: "A2", value: "Northwind contract 2025.pdf" }, { type: "cell", sheet: "Largest Files", a1: "C3", value: 82.3 }, { type: "rowCount", sheet: "Largest Files", rows: 4 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  const stale = rows.filter(r => r[7] === \"Stale\").length;", replace: LARGEST_FN + "  const stale = rows.filter(r => r[7] === \"Stale\").length;" }] }, explanation: "One collection of rows can feed several reports." },
  ],
  investigations: [
    { id: "d1", title: "The inventory will not start", scenario: "A colleague typed a file type into Inventory Search and now the run stops at once.", start: "invalid", expected: "An inventory of the budget spreadsheet.", actual: "Error: Inventory Search: unknown Type \"Spreadsheet\". Use one of: Google Docs, …", symptoms: ["Nothing is written", "The error lists the allowed types", "Drive is unchanged"], objective: "Find which filter value is not accepted.", hints: ["Read the error.", "Look at Inventory Search!B3.", "The list of names is in INVENTORY_TYPES."], cause: { question: "What is the cause?", options: ["Spreadsheet is not one of the type names; Google Sheets is", "The Drive is empty", "The query is too long", "Folder ID is missing"], answer: 0 }, fix: { ops: [setSearch("Type", "Google Sheets")] }, verify: { cases: [{ useCurrentState: true, run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 2 }, { type: "cell", sheet: "Drive Inventory", a1: "A2", value: "Budget 2026" }] }] }, explanation: "Filters are checked before Drive is searched.", prevention: "Use a dropdown (data validation) with the type names." },
    { id: "d2", title: "An apostrophe breaks the search", scenario: "Searching for Lakeside's stops with an error about the query, even though the file exists.", start: "sample", ops: [setSearch("Name Contains", "Lakeside's")], patches: [{ file: "Code.gs", find: "  return String(text).replace(/\\\\/g, \"\\\\\\\\\").replace(/'/g, \"\\\\'\");", replace: "  return String(text);" }], expected: "Lakeside's proposal.docx is listed.", actual: "Invalid argument: q (unclosed quote)", symptoms: ["Other names work", "The logged query has three quotes in the title term", "Drive is unchanged"], objective: "Find why one name breaks the query.", hints: ["Read the logged query.", "Where does the quoted value end?", "Look at quote_()."], cause: { question: "What is the cause?", options: ["quote_() no longer escapes the apostrophe, so it ends the quoted value early", "The file is in the trash", "Name Contains is case-sensitive", "The Type filter is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 2 }, { type: "cell", sheet: "Drive Inventory", a1: "A2", value: "Lakeside's proposal.docx" }] }] }, explanation: "Text put inside a query must be escaped, like text put inside HTML or SQL.", prevention: "The unit test for quotes in Tests.gs catches it." },
    { id: "d3", title: "A deleted invoice is back", scenario: "After a \"cleanup\" of buildQuery(), searching for invoice lists an invoice from 2024 that was deleted months ago.", start: "sample", ops: [setSearch("Name Contains", "invoice")], patches: [{ file: "Code.gs", find: "  const parts = [\"trashed = false\"];", replace: "  const parts = [];" }], expected: "2 invoices.", actual: "Ran without an error, but 3 invoices are listed, including Invoice Northwind 2024-12-01.pdf from the trash.", symptoms: ["The extra file is in the trash in Drive", "Other filters work", "With no filters at all the query is empty and fails"], objective: "Find why trashed files are returned.", hints: ["Read the logged query.", "Which term is missing?", "Search returns trashed files unless told not to."], cause: { question: "What is the cause?", options: ["trashed = false was removed from the query, and Drive search includes trashed files", "The name filter is wrong", "The file was restored", "getLastUpdated() is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 3 }, { type: "log", includes: "Query: trashed = false and title contains 'invoice'" }] }] }, explanation: "Trashed files still exist until the trash is emptied, so search finds them.", prevention: "Keep a trashed file in the test data and check it is never listed." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does every query start with trashed = false?", options: ["Drive search includes files in the trash unless the query excludes them", "It makes the search faster", "searchFiles() requires a first term", "To hide shared files"], answer: 0, explain: "Trashed files still exist until deleted.", misconception: "The trash is not empty space; search still sees it.", codeRef: "h2", concept: "Queries" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the inventory a snapshot?", options: ["It shows Drive as it was when the script ran; later changes appear only after the next run", "Sheets cannot store links", "Drive blocks live views", "It is cached for a day"], answer: 0, explain: "Run it again, or on a trigger, to refresh.", misconception: "A sheet is not connected to Drive.", codeRef: "h5", concept: "Snapshots" },
    { id: "q3", category: "method", type: "mc", q: "What does Folder.searchFiles(q) search?", options: ["Only the files directly in that folder", "That folder and all subfolders", "The whole Drive", "Only Google Docs"], answer: 0, explain: "That is why collectItems_() uses a queue.", misconception: "Children means direct children.", codeRef: "h4", concept: "Scope" },
    { id: "q4", category: "method", type: "mc", q: "Which File method gives the date used for Age (Days)?", options: ["getLastUpdated()", "getDateCreated()", "getSize()", "getUrl()"], answer: 0, explain: "Stale means not changed recently.", misconception: "Created date says nothing about use.", codeRef: "h5", concept: "Dates" },
    { id: "q5", category: "prediction", type: "predict", q: "What does quote_(\"O'Brien\") return?", answer: "O\\'Brien", accept: ["O\\'Brien", "o\\'brien"], explain: "The quote is escaped with a backslash.", misconception: "Doubling the quote ('') is SQL, not the Drive query language.", codeRef: "h3", concept: "Escaping" },
    { id: "q6", category: "prediction", type: "predict", q: "With Type PDF and nothing else, what query is logged?", answer: "trashed = false and mimeType = 'application/pdf'", accept: ["trashed = false and mimeType = 'application/pdf'", "Query: trashed = false and mimeType = 'application/pdf'"], explain: "One term per filter that is set.", misconception: "Empty filters add nothing.", codeRef: "h2", concept: "Composition" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with Invalid argument: q (unclosed quote). What do you check first?", options: ["Whether a filter value contains a quote that is not escaped", "The folder ID", "The stale limit", "The sheet names"], answer: 0, explain: "Investigation 2.", misconception: "The query text is in the log; read it.", codeRef: "h3", concept: "Escaping" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is inventoryRow() built from a plain info object instead of a File?", options: ["It can be tested with plain values, without Drive", "File objects cannot be read twice", "Apps Script requires it", "It runs faster"], answer: 0, explain: "Drive calls stay in one place.", misconception: "Pure functions are easier to trust.", codeRef: "h5", concept: "Testability" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the term that finds starred files: parts.push(\"starred = ____\")", answer: "true", accept: ["true"], explain: "starred is a true/false field.", misconception: "Values like true are not quoted.", codeRef: "h2", concept: "Query terms" },
    { id: "q10", category: "transfer", type: "short", q: "What other collection would you turn into a filtered spreadsheet inventory?", answer: "Gmail threads with a label, calendar events in a quarter, form responses, users in a domain, YouTube videos in a channel.", rubric: ["Names the collection", "Names two filters", "Says what stale or flagged means there"], explain: "Filters → query → rows → summary works for many services.", misconception: "Most Google services have a search method.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Drive inventory", focus: "how the filters become one Drive query and how folder paths and stale status are computed",
    planVars: { FILTERS: "client name, file type, modified after, folder" },
    planTask: "I want a Google Apps Script that writes a read-only inventory of my Drive files to a sheet, filtered by {{FILTERS}}, with folder paths and a stale flag.",
    modifyVars: { FEATURES: "An Owner filter; a Starred Only filter; a Largest Files sheet" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More filters and views", modifyWhen: "When the inventory needs more ways to search.",
    symptom: "Searching for a client name with an apostrophe stops with Invalid argument: q",
    constraints: "Read-only Drive access; always exclude trashed files; escape every value put into the query; never change, move, share or delete files",
  }),
  tests: [
    { id: "t1", name: "The inventory lists every file that is not trashed", kind: "local", dataset: "sample", run: "runInventory", expect: [{ type: "sheetValues", sheet: "Drive Inventory", values: INVENTORY }], explain: "Paths, ages, status, newest first." },
    { id: "t2", name: "The summary lists every folder", kind: "local", dataset: "sample", run: "runInventory", expect: [{ type: "sheetValues", sheet: "Inventory Summary", values: SUMMARY }, { type: "log", includes: RUN_LOG }], explain: "Empty folders too." },
    { id: "t3", name: "Running the inventory never changes Drive", kind: "local", dataset: "sample", run: "runInventory", expect: [{ type: "driveUnchanged" }], explain: "Read-only." },
    { id: "t4", name: "Names with apostrophes are searched safely", kind: "local", dataset: "sample", ops: [setSearch("Name Contains", "Lakeside's")], run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 2 }, { type: "log", includes: "title contains 'Lakeside\\'s'" }], explain: "Escaping." },
    { id: "t5", name: "An unknown type stops the run", kind: "local", dataset: "invalid", run: "runInventory", expect: [{ type: "throws", message: "Inventory Search: unknown Type \"Spreadsheet\"" }], explain: "Fail fast." },
    { id: "t6", name: "A folder ID searches that folder tree only", kind: "local", dataset: "sample", ops: [setSearch("Folder ID", "virtual-folder-clients")], run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 6 }, { type: "js", expr: "vals('Drive Inventory').slice(1).every(r => String(r[2]).indexOf('My Drive / Clients') === 0)", expected: "every path is under Clients" }], explain: "Queue of folders." },
    { id: "t7", name: "Larger data: deeper folders and other types", kind: "local", dataset: "larger", run: "runInventory", expect: [{ type: "rowCount", sheet: "Drive Inventory", rows: 13 }, { type: "js", expr: "vals('Drive Inventory').some(r => r[0] === 'Northwind Q1 review' && r[1] === 'Google Slides' && r[2] === 'My Drive / Clients / Northwind / 2026')", expected: "Slides file in a third-level folder" }, { type: "js", expr: "vals('Drive Inventory').some(r => r[0] === 'Brand assets.zip' && r[1] === 'application/zip' && r[5] === 2048)", expected: "unknown types shown as MIME type" }], explain: "Edge cases." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates the search sheet once", kind: "local", dataset: "empty", runs: ["setupInventory", "setupInventory"], expect: [{ type: "return", value: "skipped" }, { type: "rowCount", sheet: "Inventory Search", rows: 6 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: read-only scopes", kind: "manual", manual: "Install the script with the provided appsscript.json, run runInventory and read the authorization screen: it must list read-only Drive access only. Then compare five rows with the files in Drive.", explain: "Scopes and real metadata can only be checked in Google." },
  ],
  extension: {
    title: "A weekly inventory",
    brief: "Run the inventory every Monday morning and keep last week's numbers so growth can be seen.",
    requirements: ["An installable time-driven trigger created by a setup function, once.", "Before writing, copy Inventory Summary's totals into an Inventory History sheet with the date.", "Never more than one trigger for the function.", "Still read-only for Drive."],
    acceptance: ["Inventory History gains one row per run.", "Running the setup twice leaves one trigger.", "All existing tests still pass."],
    hints: ["ScriptApp.newTrigger(\"runInventory\").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create().", "Check ScriptApp.getProjectTriggers() first.", "appendRow() for the history."],
  },
  reflection: ["Which folder in your Drive would surprise you in an inventory?", "What does stale mean for your team: 90 days, a year?", "Who should see an inventory that lists file names and owners?", "What would you do with the stale list?", "Which filter would you use most?"],
  reliability: {
    runTwice: "Each run clears and rewrites Drive Inventory and Inventory Summary, so the result is the same until Drive changes.",
    missingData: "A missing Inventory Search sheet, an unknown Type, a Modified After that is not a date or a stale limit that is not positive stop the run with a message.",
    serviceFails: "An unknown Folder ID stops the run with No item with the given ID; a very large Drive stops at maxItems with a note in the log.",
    permissions: "Read-only Drive and current-spreadsheet access, declared in appsscript.json.",
    resources: "Reads Drive. Writes Drive Inventory and Inventory Summary in this spreadsheet only.",
    recovery: "Nothing in Drive changes; delete the two output sheets to start over.",
  },
  install: driveInstall({
    readOnly: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (replace the editor's copy so read-only scopes are used)"],
    data: "Run setupInventory() once: it creates Inventory Search with empty filters. Leave the filters empty for a whole-Drive inventory, or paste a folder ID (the part of the folder URL after /folders/) into Folder ID.",
    resourceIds: "No IDs are needed. Folder ID in Inventory Search is optional; use a test folder first if your Drive is large.",
    scriptProperties: "None.",
    run: "runInventory",
    verify: "Drive Inventory lists your files newest first with folder paths and links; Inventory Summary lists your folders.",
    troubleshoot: [
      { problem: "Exceeded maximum execution time", fix: "Your Drive is large. Fill in Folder ID or Name Contains, or lower INVENTORY_CONFIG.maxItems." },
      { problem: "Invalid argument: q", fix: "Read the Query line in the log; check Modified After is a date and Type is one of the listed names." },
    ],
    reset: "Delete the Drive Inventory and Inventory Summary sheets. Nothing in Drive was changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a Drive inventory in Google Apps Script: type a few filters into a sheet and get every matching file, with its folder, age and link, without changing a single file.",
    objectives: ["Build a Drive search query from a sheet", "Escape values safely", "Search a whole Drive or one folder tree", "Flag stale files"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "What is actually in this Drive?", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The Drive", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Four folders and one file in the trash.", expected: "The folder tree.", action: { tab: "run", sheet: "@drive" } },
      { title: "Filters", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Filters are data.", expected: "readSearch highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The query", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "One term per filter.", expected: "buildQuery highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Escaping", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Lakeside's needs a backslash.", expected: "quote_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Run", show: "Run tab.", click: "Function menu → Build the inventory → Run", type: "", highlight: "h5", explain: "Eight files, four stale.", expected: "Drive Inventory.", action: { tab: "run", run: "runInventory", sheet: "Drive Inventory" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which file is left out, and why?", expected: "One step per file.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Summary", show: "Inventory Summary.", click: "Run tab → Inventory Summary", type: "", highlight: "h6", explain: "Paths from getParents().", expected: "Five folders.", action: { tab: "run", sheet: "Inventory Summary" } },
      { title: "Change a filter", show: "Experiment 4.", click: "Experiments → One folder tree", type: "", highlight: "h4", explain: "The queue searches subfolders.", expected: "Five files.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → An apostrophe breaks the search", type: "", highlight: "h3", explain: "Escape what goes into a query.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More filters and views", type: "", highlight: "", explain: "Owners, stars and largest files.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a read-only Drive inventory driven by a search sheet. Next, we'll use the same metadata to find files that might be duplicates.",
    optional: "Show the larger dataset: a third-level folder and a ZIP file.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.", "Run setupInventory.", "Run runInventory and read the read-only authorization screen.", "Show Drive Inventory and Inventory Summary.", "Type a Name Contains filter and run again.", "Paste a folder ID and run again.", "Open a link from the Link column.", "Show the Query line in the execution log."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Searchable Google Drive Inventory in Sheets",
    alt: "Search Google Drive with Apps Script and List Every File in a Sheet",
    thumbnail: "A Drive folder tree turning into a filtered spreadsheet, text \"Your Drive as a table\".",
    chapters: ["What is in this Drive?", "Filters in a sheet", "Building the query", "Escaping names", "Searching one folder tree", "Folder paths", "Stale files", "The folder summary", "Debug an apostrophe", "Extend with AI"],
  },
  officialReferences: [
    { label: "DriveApp.searchFiles()", url: "https://developers.google.com/apps-script/reference/drive/drive-app#searchFiles(String)" },
    { label: "Folder.searchFiles()", url: "https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String)" },
    { label: "Drive API v2 search query terms", url: "https://developers.google.com/workspace/drive/api/guides/ref-search-terms" },
  ],
  glossary: [
    ["Inventory", "A list of everything in a place, with details, at one moment."],
    ["Search query", "Text such as trashed = false and title contains 'invoice' that tells Drive what to return."],
    ["Escaping", "Writing a special character so it is read as text, such as \\' for a quote."],
    ["Stale file", "A file that has not been changed for longer than a chosen number of days."],
    ["Folder path", "The names of the folders from the top of Drive down to a file."],
    ["Queue", "A list of work still to do, taken from the front and added to at the back."],
    ["Snapshot", "Data as it was at one moment; it does not update by itself."],
  ],
};
