// Project 30 — Complete Drive Resource Management System. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-030-drive-resource-management-system/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-030-drive-resource-management-system/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p030 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const fnOf = (name) => between(SRC, "function " + name + "() {", "\n}\n");
const stub = (name, step) => "function " + name + "() {\n  // Step " + step + ".\n}\n";
const STAGE2 = swap(swap(swap(SRC, fnOf("searchInventory"), stub("searchInventory", 3)), fnOf("planOrganization"), stub("planOrganization", 4)), fnOf("applyApprovedPlan"), stub("applyApprovedPlan", 5));
const STAGE3 = swap(swap(SRC, fnOf("planOrganization"), stub("planOrganization", 4)), fnOf("applyApprovedPlan"), stub("applyApprovedPlan", 5));
const STAGE4 = swap(SRC, fnOf("applyApprovedPlan"), stub("applyApprovedPlan", 5));

const PDF = "application/pdf";
const R = "virtual-folder-workspace", IN = "virtual-folder-inbox", LIB = "virtual-folder-library", FIN = "virtual-folder-finance";
const FOLDERS = [
  { id: R, name: "Shared Workspace", created: "2025-01-10T15:00:00Z" },
  { id: IN, name: "Inbox", parent: R, created: "2025-01-10T15:00:00Z" },
  { id: LIB, name: "Library", parent: R, created: "2025-01-10T15:00:00Z" },
  { id: FIN, name: "Finance", parent: LIB, created: "2025-01-10T15:00:00Z" },
];
const FILES = [
  { id: "virtual-file-inv1", name: "Invoice Northwind 2026-03-02.pdf", parent: IN, mimeType: PDF, size: 84275, created: "2026-03-02T15:00:00Z", updated: "2026-03-02T15:00:00Z" },
  { id: "virtual-file-inv2", name: "invoice lakeside feb.pdf", parent: IN, mimeType: PDF, size: 79012, created: "2026-02-15T15:00:00Z", updated: "2026-02-15T15:00:00Z" },
  { id: "virtual-file-con", name: "Northwind contract.pdf", parent: IN, mimeType: PDF, size: 312480, created: "2026-01-12T15:00:00Z", updated: "2026-03-12T15:00:00Z" },
  { id: "virtual-file-q1", name: "Q1 report", parent: IN, doc: "! Q1 report", created: "2026-03-05T15:00:00Z", updated: "2026-03-11T15:00:00Z" },
  { id: "virtual-file-photo", name: "Team photo.jpg", parent: IN, mimeType: "image/jpeg", size: 1048576, created: "2025-09-20T15:00:00Z", updated: "2025-09-20T15:00:00Z" },
  { id: "virtual-file-b26", name: "Budget 2026", parent: IN, table: [["Month", "Amount"]], created: "2025-12-01T15:00:00Z", updated: "2026-03-09T15:00:00Z" },
  { id: "virtual-file-b25", name: "Budget 2025", parent: FIN, table: [["Month", "Amount"]], created: "2024-12-01T15:00:00Z", updated: "2025-12-20T15:00:00Z" },
  { id: "virtual-file-notes", name: "Meeting notes", parent: IN, doc: "! Notes", created: "2026-03-10T15:00:00Z", updated: "2026-03-10T15:00:00Z" },
  { id: "virtual-file-readme", name: "Readme", parent: R, doc: "! How this folder works", created: "2025-01-10T15:00:00Z", updated: "2025-01-10T15:00:00Z" },
];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS.concat([{ id: "virtual-folder-clients", name: "Clients", parent: R, created: "2025-01-10T15:00:00Z" }, { id: "virtual-folder-nw", name: "Northwind", parent: "virtual-folder-clients", created: "2025-01-10T15:00:00Z" }]), files: FILES.concat([
  { id: "virtual-file-inv3", name: "INVOICE 0042.PDF", parent: "virtual-folder-nw", mimeType: PDF, size: 50000, created: "2026-03-13T15:00:00Z", updated: "2026-03-13T15:00:00Z" },
  { id: "virtual-file-logo", name: "logo.png", parent: "virtual-folder-nw", mimeType: "image/png", size: 15360, created: "2025-05-01T15:00:00Z", updated: "2025-05-01T15:00:00Z" },
  { id: "virtual-file-deck", name: "Kickoff deck", parent: "virtual-folder-nw", mimeType: "application/vnd.google-apps.presentation", created: "2026-02-01T15:00:00Z", updated: "2026-02-01T15:00:00Z" },
]) };
const CATS = [["Category", "Type", "Name Contains", "Target Folder"],
  ["Invoices", "PDF", "invoice", "Library / Finance / Invoices"],
  ["Contracts", "PDF", "contract", "Library / Legal / Contracts"],
  ["Reports", "Google Docs", "report", "Library / Reports"],
  ["Images", "Image", "", "Library / Images"],
  ["Spreadsheets", "Google Sheets", "", "Library / Finance"]];
const SET = [["Setting", "Value"], ["Search Text", "northwind"], ["Category", ""]];
const D = (iso) => ({ __date: iso });
const IH = ["Name", "Type", "Folder", "Modified", "Size (KB)", "Category", "Target Folder", "In Place", "ID"];
const W = "Shared Workspace", WI = "Shared Workspace / Inbox";
const inventory = (contractModified) => [IH,
  ["Readme", "Google Docs", W, D("2025-01-10T15:00:00Z"), 0, "Uncategorized", "", "", "virtual-file-readme"],
  ["Budget 2026", "Google Sheets", WI, D("2026-03-09T15:00:00Z"), 0, "Spreadsheets", "Library / Finance", "No", "virtual-file-b26"],
  ["invoice lakeside feb.pdf", "PDF", WI, D("2026-02-15T15:00:00Z"), 77.2, "Invoices", "Library / Finance / Invoices", "No", "virtual-file-inv2"],
  ["Invoice Northwind 2026-03-02.pdf", "PDF", WI, D("2026-03-02T15:00:00Z"), 82.3, "Invoices", "Library / Finance / Invoices", "No", "virtual-file-inv1"],
  ["Meeting notes", "Google Docs", WI, D("2026-03-10T15:00:00Z"), 0, "Uncategorized", "", "", "virtual-file-notes"],
  ["Northwind contract.pdf", "PDF", WI, D(contractModified), 305.2, "Contracts", "Library / Legal / Contracts", "No", "virtual-file-con"],
  ["Q1 report", "Google Docs", WI, D("2026-03-11T15:00:00Z"), 0, "Reports", "Library / Reports", "No", "virtual-file-q1"],
  ["Team photo.jpg", "Image", WI, D("2025-09-20T15:00:00Z"), 1024, "Images", "Library / Images", "No", "virtual-file-photo"],
  ["Budget 2025", "Google Sheets", "Shared Workspace / Library / Finance", D("2025-12-20T15:00:00Z"), 0, "Spreadsheets", "Library / Finance", "Yes", "virtual-file-b25"]];
const INVENTORY_OLD = inventory("2026-03-01T15:00:00Z");
const INVENTORY = inventory("2026-03-12T15:00:00Z");
const DASH = [["Category", "Files", "In Place", "To Move"], ["Invoices", 2, 0, 2], ["Contracts", 1, 0, 1], ["Reports", 1, 0, 1], ["Images", 1, 0, 1], ["Spreadsheets", 2, 1, 1], ["Uncategorized", 2, 0, 0], ["Total", 9, 1, 6]];
const RESULTS = [IH, INVENTORY_OLD[4], INVENTORY_OLD[6]];
const PH = ["File", "From", "To", "Category", "Approve", "Status", "File ID", "Modified"];
const plan = (conApproval, conModified) => [PH,
  ["Budget 2026", "Inbox", "Library / Finance", "Spreadsheets", "Yes", "Proposed", "virtual-file-b26", D("2026-03-09T15:00:00Z")],
  ["invoice lakeside feb.pdf", "Inbox", "Library / Finance / Invoices", "Invoices", "Yes", "Proposed", "virtual-file-inv2", D("2026-02-15T15:00:00Z")],
  ["Invoice Northwind 2026-03-02.pdf", "Inbox", "Library / Finance / Invoices", "Invoices", "Yes", "Proposed", "virtual-file-inv1", D("2026-03-02T15:00:00Z")],
  ["Northwind contract.pdf", "Inbox", "Library / Legal / Contracts", "Contracts", conApproval, "Proposed", "virtual-file-con", D(conModified)],
  ["Q1 report", "Inbox", "Library / Reports", "Reports", "", "Proposed", "virtual-file-q1", D("2026-03-11T15:00:00Z")],
  ["Team photo.jpg", "Inbox", "Library / Images", "Images", "", "Proposed", "virtual-file-photo", D("2025-09-20T15:00:00Z")]];
const PLAN = plan("Yes", "2026-03-01T15:00:00Z");
const PLAN_AFTER = plan("", "2026-03-12T15:00:00Z");
const STAMP = "2026-03-16 09:00", MOVED = "Moved " + STAMP;
const APPLIED = [["Status"], [MOVED], [MOVED], [MOVED], ["Skipped: changed since the plan"], ["Proposed"], ["Proposed"]];
const MLOG = [["Time", "File ID", "File", "From", "To"], [STAMP, "virtual-file-b26", "Budget 2026", "Inbox", "Library / Finance"], [STAMP, "virtual-file-inv2", "invoice lakeside feb.pdf", "Inbox", "Library / Finance / Invoices"], [STAMP, "virtual-file-inv1", "Invoice Northwind 2026-03-02.pdf", "Inbox", "Library / Finance / Invoices"]];
const INV_LOG = "Inventory: 9 files, 6 not in their category folder.";
const PLAN_LOG = "Proposed 6 moves into 5 folders. Drive was not changed.";
const APPLY_LOG = "Moved 3, skipped 1, waiting for approval 2 · created 1 folder(s): Library / Finance / Invoices. Nothing was deleted.";
const SEARCH_LOG = "Search \"northwind\": 2 of 9 files.";
const MENU = ["1. Build inventory→buildInventory", "2. Search inventory→searchInventory", "3. Plan organization (no changes)→planOrganization", "4. Apply approved plan→applyApprovedPlan"];
const ds = (label, sheets, drive = DRIVE) => ({ label, sheets, props: { MANAGER_ROOT_ID: R }, drive });
const BASE = { Categories: CATS, "Manager Settings": SET, Inventory: INVENTORY_OLD, "Organization Plan": PLAN };
const catOf = (name, cat) => ({ type: "js", expr: "vals('Inventory').some(r => r[0] === '" + name + "' && r[5] === '" + cat + "')", expected: name + " is " + cat });
const UNDO_FN = `/** Moves files listed in Manager Log back to the folder they came from. Marks each row in column F. */
function undoMoves() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(MANAGER_CONFIG.logSheet);
  if (!sheet) return 0;
  const root = DriveApp.getFolderById(requireProperty_(MANAGER_CONFIG.rootProperty));
  const values = sheet.getDataRange().getValues();
  let undone = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i][5]) continue;
    const file = DriveApp.getFileById(String(values[i][1]));
    const from = String(values[i][3]);
    file.moveTo(from === "(top)" ? root : ensurePath_(root, from, []));
    values[i][5] = "Undone";
    undone++;
  }
  values[0][5] = "Undo";
  sheet.getRange(1, 1, values.length, 6).setValues(values.map(r => r.slice(0, 5).concat([r[5] || ""])));
  console.log("Undone " + undone);
  return undone;
}`;
const TRACE_ROWS = JSON.stringify(PLAN.slice(1).map(r => [r[0], r[2], r[4], r[6]]));

export default {
  number: 30,
  difficulty: "Intermediate",
  learningMinutes: 75,
  quickVideoMinutes: 10,
  completeVideoMinutes: 24,
  description: "The Drive capstone: one spreadsheet with a Drive Manager menu that inventories a shared folder, sorts every file into a category, searches the inventory, plans moves into a tidy Library with the folders it needs, and applies only the moves people approve, with a dashboard and a full log.",
  problem: "A shared workspace has an Inbox where everything lands and a Library nobody keeps up to date. Separate scripts for listing, searching, creating folders and moving files each solve part of it, but the team needs one tool with one set of categories and one safe way to change things.",
  audience: "Office managers, operations staff and team leads who look after a shared Drive folder for others.",
  value: "A single, menu-driven system that shows the state of the folder at a glance and changes it only with approval, reusing every safety pattern from this collection.",
  preview: "With the sample data an earlier inventory and plan with four approvals are waiting. Applying the plan moves Budget 2026 into Library / Finance and both invoices into Library / Finance / Invoices, creating the Invoices folder. Northwind contract.pdf is skipped because someone edited it after the plan. Searching for northwind finds the March invoice and the contract. Building the inventory again shows 9 files, 6 of them not yet in their category folder, on the Dashboard.",
  prerequisites: ["Projects 21–29 (Drive collection)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Combine inventory, categorization, search, planning and approved changes in one application.",
    "Keep one set of category rules that every feature uses.",
    "Search a sheet inventory without calling Drive again.",
    "Plan moves and create only the folders that are missing.",
    "Apply approved changes safely and log them so they can be undone.",
    "Give people a custom menu and a dashboard instead of the script editor.",
  ],
  concepts: {
    js: [
      { name: "Shared helpers", text: "listFiles_(), categorize() and writeTable_() are used by several features." },
      { name: "Object.assign()", text: "Adds category and target to each plain file object." },
      { name: "Array.prototype.filter()", text: "Search and planning are filters over the same rows." },
      { name: "Set", text: "Counts the distinct target folders in the plan." },
      { name: "Function composition", text: "planOrganization() calls buildInventory() so the plan always uses fresh data." },
    ],
    services: [
      { name: "SpreadsheetApp.getUi()", text: "createMenu(), addItem(), addSeparator() and addToUi() build the Drive Manager menu." },
      { name: "DriveApp", text: "getFolderById() and getFileById()." },
      { name: "Folder and File", text: "getFiles(), getFolders(), getFoldersByName(), createFolder(), moveTo()." },
    ],
    classes: [
      { name: "Menu", text: "A custom menu whose items name functions in the script." },
      { name: "Category rule", text: "{ name, mimeType, nameContains, target } from one row of Categories." },
    ],
    methods: [
      { name: "Ui.createMenu(caption)", returns: "Menu", params: "String", text: "Starts a custom menu in the spreadsheet.", context: "Container-bound", doc: "https://developers.google.com/apps-script/reference/base/ui#createMenu(String)" },
      { name: "Menu.addItem(caption, functionName)", returns: "Menu", params: "String, String", text: "A menu item that runs a function.", context: "Container-bound", doc: "https://developers.google.com/apps-script/reference/base/menu#addItem(String,String)" },
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Finds an existing target folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates a missing target folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves an approved file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    ],
    mistakes: [
      "Giving each feature its own copy of the category rules, so they drift apart.",
      "Searching Drive again for every search instead of the inventory sheet.",
      "Planning from an old inventory.",
      "Creating a target folder that already exists, so files end up in two Finance folders.",
      "Proposing moves for files that are already in place.",
    ],
    limitations: [
      "Only files below one root folder are managed.",
      "Categories match on type and name; the content of files is not read.",
      "Search works on the last inventory; build it again to see new files.",
      "Simple onOpen menus appear only for people who can edit the spreadsheet.",
    ],
  },
  requirements: [
    "Read Categories (Category, Type, Name Contains, Target Folder) in order, stopping with the row number for an unknown Type or empty Target Folder.",
    "buildInventory(): list every file below MANAGER_ROOT_ID with its type, folder, modified time, size, category, target folder and whether it is in place, and write a Dashboard per category.",
    "searchInventory(): filter the Inventory sheet by Search Text (name or folder) and Category from Manager Settings, without calling Drive.",
    "planOrganization(): rebuild the inventory and propose a move for every categorized file not in its target folder, keeping approvals only for unchanged files. Never change Drive.",
    "applyApprovedPlan(): move approved, unchanged files, creating only missing folders, and log every move and created folder.",
    "Add a Drive Manager menu. Never trash, delete or share anything.",
  ],
  entry: "buildInventory",
  functions: [
    { name: "buildInventory", label: "1. Build inventory", file: "Code.gs" },
    { name: "searchInventory", label: "2. Search inventory", file: "Code.gs" },
    { name: "planOrganization", label: "3. Plan organization (no changes)", file: "Code.gs" },
    { name: "applyApprovedPlan", label: "4. Apply approved plan", file: "Code.gs" },
    { name: "onOpen", label: "Add the Drive Manager menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupManager", label: "Create a practice workspace and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Menu, inventory, dashboard, search, plan, approved moves and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for categories, search and the dashboard" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice workspace, Categories and Manager Settings" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Categories",
  outputSheet: "Dashboard",
  datasets: {
    sample: ds("Sample (an earlier inventory and plan with 4 approvals)", BASE),
    larger: ds("Larger (a client folder, capital letters, a Slides deck)", { Categories: CATS, "Manager Settings": SET }, LARGER_DRIVE),
    invalid: ds("Invalid Categories (Type is Spreadsheet)", Object.assign({}, BASE, { Categories: CATS.map((r, i) => i === 5 ? [r[0], "Spreadsheet", r[2], r[3]] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Inventory", dataset: "sample", run: "buildInventory", table: INVENTORY, expect: [{ type: "sheetValues", sheet: "Inventory", values: INVENTORY }] },
    { label: "Dashboard", dataset: "sample", run: "buildInventory", table: DASH, expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }] },
    { label: "Search Results for northwind", dataset: "sample", run: "searchInventory", table: RESULTS, expect: [{ type: "sheetValues", sheet: "Search Results", values: RESULTS }] },
    { label: "Status after applying the plan", dataset: "sample", run: "applyApprovedPlan", table: APPLIED, expect: [{ type: "sheetValues", sheet: "Organization Plan", range: "F1:F7", values: APPLIED }] },
    { label: "Execution log of applyApprovedPlan", dataset: "sample", run: "applyApprovedPlan", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Categories (rules, first match wins)", "Manager Settings (Search Text, Category)", "Inventory and Dashboard (built)", "Search Results (built)", "Organization Plan (moves, approvals, status)", "Manager Log (every move)"],
    values: [{ key: "Target Folder", value: "Library / Finance / Invoices", note: "a path below the root; missing folders are created when a move is applied" }, { key: "Search Text", value: "northwind", note: "matched against file names and folders" }, { key: "MANAGER_CONFIG.maxFiles", value: "2000", note: "files read before the inventory stops" }],
    scriptProperties: [{ key: "MANAGER_ROOT_ID", value: "the shared folder to manage", note: "set by setupManager()" }],
    folderIds: [{ key: "MANAGER_ROOT_ID", note: "the folder and everything below it" }],
    api: "None. DriveApp and SpreadsheetApp are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "rules", label: "Categories", kind: "data", highlight: "h1", input: "Categories sheet", output: "Rules in order", methods: ["getValues()"], text: "One set of rules for everything.", errors: "Categories row 6: unknown Type …" },
      { id: "inventory", label: "Inventory", kind: "process", highlight: "h2", input: "Folder tree, rules", output: "Inventory and Dashboard", methods: ["getFiles()", "categorize()"], text: "In place or not.", errors: "" },
      { id: "search", label: "Search", kind: "process", highlight: "h3", input: "Inventory sheet, settings", output: "Search Results", methods: ["filter()"], text: "No Drive calls.", errors: "" },
      { id: "plan", label: "Plan", kind: "validate", highlight: "h4", input: "Fresh inventory, approvals", output: "Organization Plan", methods: ["filter()"], text: "Only files out of place.", errors: "" },
      { id: "apply", label: "Apply", kind: "output", highlight: "h5", input: "Approved, unchanged rows", output: "Moved files, new folders, Manager Log", methods: ["createFolder()", "moveTo()"], text: "Create only what is missing.", errors: "Skipped: changed since the plan" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One set of category rules", file: "Code.gs", start: "function readCategories(values) {", end: "    rules.push({ name: name, mimeType: type ? MANAGER_TYPES[type] : \"\", nameContains:",
      explain: "Columns are found by header. Each row with a category name becomes a rule; the Type must be one of MANAGER_TYPES (Image stands for every image type) and the Target Folder is cleaned into the form Library / Finance / Invoices, whatever spacing was typed. Problems name the row.",
      why: "Inventory, dashboard, plan and moves all use these rules, so they can never disagree.",
      input: "Invoices · PDF · invoice · Library/Finance/ Invoices", output: "{ name: \"Invoices\", mimeType: \"application/pdf\", nameContains: \"invoice\", target: \"Library / Finance / Invoices\" }",
      methods: ["String.prototype.split()", "Array.prototype.join()"], concepts: ["rules as data", "normalization"],
      risks: "An unknown Type would silently match nothing; stopping with the row is clearer (investigation 1).",
      modify: "Add a Priority column to sort the rules." },
    { id: "h2", title: "Inventory with categories", file: "Code.gs", start: "function buildInventory() {", end: "  writeTable_(ss, MANAGER_CONFIG.dashboardSheet, dashboardRows(rows, categories));",
      explain: "Every file below the root is listed with its relative path. categorize() gives each its first matching rule, or Uncategorized. Rows are sorted by folder and name; In Place is Yes when the file's relative path is its target. The Dashboard counts files, files in place and files to move per category.",
      why: "The inventory is the shared picture that search and planning build on.",
      input: "9 files in Inbox, Library / Finance and the root", output: "Inventory with 9 rows; Dashboard Total 9, 1 in place, 6 to move",
      methods: ["Object.assign()", "Range.setNumberFormat()"], concepts: ["composition", "dashboards"],
      risks: "Leaving Modified as text would break the unchanged check later; it stays a real Date.",
      modify: "Add the owner to each row." },
    { id: "h3", title: "Search the sheet, not Drive", file: "Code.gs", start: "function searchRows(values, text, category) {", end: "    (!category || r[cols.Category] === category));",
      explain: "searchRows() filters the Inventory sheet's rows: the text must appear in the name or the folder, ignoring capitals, and the category must match if one is given. An empty text matches everything.",
      why: "Searching a sheet is instant and costs no Drive calls; the inventory is already there.",
      input: "Search Text northwind, no category", output: "Invoice Northwind 2026-03-02.pdf and Northwind contract.pdf",
      methods: ["Array.prototype.filter()", "String.prototype.indexOf()"], concepts: ["filtering", "caching"],
      risks: "Searching an old inventory misses new files; the log says how many files were searched.",
      modify: "Also search the Target Folder column." },
    { id: "h4", title: "Plan only what is out of place", file: "Code.gs", start: "function planOrganization() {", end: "    return [f.name, f.relPath || \"(top)\", f.target, f.category, kept && kept.modified === f.updated.getTime() ? kept.value : \"\", \"Proposed\", f.id, f.updated];",
      explain: "Earlier approvals are read first, then the inventory is rebuilt so the plan uses today's Drive. Only files with a target that are not already there become rows; an approval is kept only when the file's modified time is the one it was given for.",
      why: "People should only see decisions that are needed, and only make them for the file as it is.",
      input: "Budget 2025 already in Library / Finance", output: "Not in the plan",
      methods: ["Array.prototype.filter()", "Map.prototype.get()"], concepts: ["planning", "fresh data"],
      risks: "Without the in-place check, files already in their folder are proposed again (investigation 2).",
      modify: "Add a Reason column naming the rule." },
    { id: "h5", title: "Create only missing folders", file: "Code.gs", start: "function ensurePath_(root, path, created) {", end: "      created.push(sofar);",
      explain: "Each part of the path is looked up with getFoldersByName() inside the folder found so far. If it exists it is used; only if it is missing is it created, and its path is noted so the log can say which folders were created.",
      why: "Two folders with the same name split files between them and confuse everyone.",
      input: "Library / Finance / Invoices, where Library and Finance exist", output: "One new folder, Invoices; created = [\"Library / Finance / Invoices\"]",
      methods: ["Folder.getFoldersByName()", "Folder.createFolder()"], concepts: ["idempotency", "audit trail"],
      risks: "Always creating would make a second Finance folder (investigation 3).",
      modify: "Refuse paths with more than four levels." },
  ],
  buildSteps: [
    { title: "Look at the workspace", action: "Open Categories, Manager Settings and the earlier Organization Plan, then the Drive and Docs tab.", control: "Data tab", data: "5 categories, a plan with 4 approvals, 9 files in 4 folders.", expected: "Which file is already in its category folder?", explain: "Budget 2025 is in Library / Finance.", checkpoint: { label: "Rules, plan and folders are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Categories", rows: 6 }, { type: "rowCount", sheet: "Organization Plan", rows: 7 }, { type: "fileCount", folder: WI, count: 7 }] } },
    { title: "Build the inventory", action: "Write readCategories(), categorize(), listFiles_(), buildInventory() and dashboardRows(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "9 files, 6 not in their category folder.", explain: "One picture of the folder.", checkpoint: { label: "Inventory and Dashboard are written", cases: [{ dataset: "sample", run: "buildInventory", expect: [{ type: "sheetValues", sheet: "Inventory", values: INVENTORY }, { type: "sheetValues", sheet: "Dashboard", values: DASH }, { type: "log", equals: INV_LOG }] }, { dataset: "invalid", run: "buildInventory", expect: [{ type: "throws", message: "Categories row 6: unknown Type \"Spreadsheet\"." }] }] } },
    { title: "Search the inventory", action: "Write searchRows() and searchInventory(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "2 of 9 files for northwind.", explain: "A filter over the sheet.", checkpoint: { label: "Search works on the sheet", cases: [{ dataset: "sample", run: "searchInventory", expect: [{ type: "sheetValues", sheet: "Search Results", values: RESULTS }, { type: "log", equals: SEARCH_LOG }, { type: "driveUnchanged" }] }] } },
    { title: "Plan the moves", action: "Write planOrganization(): rebuild the inventory, plan moves for files out of place and keep valid approvals. Click Check Step.", control: "Check Step", code: STAGE4, expected: "6 moves into 5 folders; the contract approval is dropped; Drive unchanged.", explain: "Fresh data, no changes.", checkpoint: { label: "The plan is written", cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }, { type: "driveUnchanged" }, { type: "log", includes: PLAN_LOG }] }] } },
    { title: "Apply and add the menu", action: "Write ensurePath_(), applyApprovedPlan() and onOpen(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Moved 3, skipped 1, waiting 2; one folder created; the menu has four items.", explain: "Approved, unchanged, folders created once, logged.", checkpoint: { label: "Approved moves are applied", cases: [{ dataset: "sample", run: "applyApprovedPlan", expect: [{ type: "fileIn", id: "virtual-file-inv1", folder: "Shared Workspace / Library / Finance / Invoices" }, { type: "fileIn", id: "virtual-file-con", folder: WI }, { type: "log", equals: APPLY_LOG }] }, { dataset: "sample", runs: ["applyApprovedPlan", "applyApprovedPlan"], expect: [{ type: "log", equals: "Moved 0, skipped 0, waiting for approval 2 · created 0 folder(s). Nothing was deleted." }, { type: "rowCount", sheet: "Manager Log", rows: 4 }] }, { dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Drive Manager", items: MENU }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets["Organization Plan"] || [];
  const rows = P.length > 1 ? P.slice(1).map(r => [r[0], r[2], r[4], r[6]]) : ${TRACE_ROWS};
  const changed = { "virtual-file-con": "2026-03-12" };
  const existing = { "Library": true, "Library / Finance": true };
  const steps = [];
  let moved = 0;
  rows.forEach(r => {
    if (!["yes", "y", "true"].includes(String(r[2]).trim().toLowerCase())) { steps.push({ label: r[0], detail: "→ " + r[1] + " · waiting for approval", state: moved + " moved" }); return; }
    if (changed[r[3]]) { steps.push({ label: r[0], detail: "approved, but edited on " + changed[r[3]] + " → skipped", state: moved + " moved" }); return; }
    const made = [];
    let sofar = "";
    String(r[1]).split(" / ").forEach(p => { sofar = sofar ? sofar + " / " + p : p; if (!existing[sofar]) { existing[sofar] = true; made.push(sofar); } });
    moved++;
    steps.push({ label: r[0], detail: (made.length ? "create " + made.join(", ") + " · " : "") + "moveTo(" + r[1] + ")", state: moved + " moved" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the report", start: "sample", predict: { question: "Approve Q1 report and apply. Which folder does the run create for it?", choices: ["Library / Reports", "Library / Finance / Reports", "None"], answer: "Library / Reports" }, change: "Set Organization Plan!E6 to Yes.", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E6", value: "Yes" }], run: "applyApprovedPlan", expected: "4 moved; two folders created.", expect: [{ type: "fileIn", id: "virtual-file-q1", folder: "Shared Workspace / Library / Reports" }, { type: "log", includes: "created 2 folder(s)" }], explain: "Only missing folders are created, and the log names them." },
    { id: "e2", title: "A new category", start: "sample", predict: { question: "Add a Notes category (Google Docs, notes, Library / Notes) and build the inventory. What is Meeting notes' category?", choices: ["Notes", "Uncategorized", "Reports"], answer: "Notes" }, change: "Add a row to Categories.", ops: [{ op: "appendRow", sheet: "Categories", row: ["Notes", "Google Docs", "notes", "Library / Notes"] }], run: "buildInventory", expected: "7 files to move now.", expect: [catOf("Meeting notes", "Notes"), { type: "log", includes: "7 not in their category folder" }], explain: "One new rule changes the inventory, dashboard and plan together." },
    { id: "e3", title: "Search one category", start: "sample", predict: { question: "Set Category to Invoices and search northwind. How many results?", choices: ["1", "2", "3"], answer: "1" }, change: "Set Manager Settings!B3 to Invoices.", ops: [{ op: "setCell", sheet: "Manager Settings", a1: "B3", value: "Invoices" }], run: "searchInventory", expected: "Only the March invoice.", expect: [{ type: "rowCount", sheet: "Search Results", rows: 2 }], explain: "Text and category are combined with and." },
    { id: "e4", title: "A shorter target", start: "sample", predict: { question: "Change the Contracts target to Library / Legal and plan. Where would the contract go?", choices: ["Library / Legal", "Library / Legal / Contracts", "Inbox"], answer: "Library / Legal" }, change: "Set Categories!D3 to Library / Legal.", ops: [{ op: "setCell", sheet: "Categories", a1: "D3", value: "Library / Legal" }], run: "planOrganization", expected: "The plan shows Library / Legal.", expect: [{ type: "cell", sheet: "Organization Plan", a1: "C5", value: "Library / Legal" }], explain: "Targets are data; nothing moves until applied." },
    { id: "e5", title: "Someone files the budget", start: "sample", predict: { question: "Someone moves Budget 2026 into Library / Finance by hand. How many files are out of place?", choices: ["5", "6", "4"], answer: "5" }, change: "Move virtual-file-b26 in Drive.", ops: [{ op: "patchItem", id: "virtual-file-b26", set: { parent: FIN } }], run: "buildInventory", expected: "Budget 2026 is In Place.", expect: [{ type: "log", includes: "5 not in their category folder" }], explain: "The inventory always reads Drive as it is now." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the system", objective: "Follow the features with the sample data.", instructions: "Use the trace, the sheets and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count rows in the plan after planning.", "Which category does Meeting notes have?", "Which Folder method makes a new folder?"], verify: { answers: [{ q: "How many moves does planOrganization propose with the sample data?", accept: ["6", "six"] }, { q: "Why is Meeting notes never in the plan?", accept: ["it is uncategorized", "uncategorized", "no category", "it has no category", "no rule matches", "no target folder"] }, { q: "Which Folder method creates a missing target folder?", accept: ["createFolder", "createFolder()", "folder.createFolder"] }] }, solution: { text: "6; no category matches it, so it has no target; Folder.createFolder()." }, explanation: "Uncategorized files stay where they are." },
    { id: "x2", kind: "modify", title: "Rename the menu", objective: "Change a visible label.", instructions: "Call the menu Workspace Tools.", starter: { dataset: "sample", code: "solution" }, expected: "onOpen adds Workspace Tools with the same four items.", hints: ["Look in onOpen().", "createMenu() takes the caption.", "Items stay the same."], verify: { cases: [{ dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Workspace Tools", items: MENU }] }] }, solution: { patches: [{ file: "Code.gs", find: "createMenu(\"Drive Manager\")", replace: "createMenu(\"Workspace Tools\")" }] }, explanation: "Menu items name functions, so captions can change freely." },
    { id: "x3", kind: "build", title: "Skip private folders", objective: "Add a setting that every feature respects.", instructions: "Read a Skip Folders setting (comma-separated top-level folder names) and leave files in those folders out of the inventory.", starter: { dataset: "sample", code: "solution" }, expected: "With Skip Folders = Private, Private invoice.pdf is not in the inventory.", hints: ["Return skip from readSettings_().", "Filter in buildInventory() before categorizing.", "Compare the first part of relPath, in lower case."], verify: { cases: [{ dataset: "sample", ops: [{ op: "addFolder", id: "virtual-folder-private", name: "Private", parent: R }, { op: "addFile", id: "virtual-file-priv", name: "Private invoice.pdf", parent: "virtual-folder-private", mimeType: PDF, size: 1000 }, { op: "appendRow", sheet: "Manager Settings", row: ["Skip Folders", "Private"] }], run: "buildInventory", expect: [{ type: "js", expr: "!vals('Inventory').some(r => r[0] === 'Private invoice.pdf')", expected: "private file left out" }, { type: "rowCount", sheet: "Inventory", rows: 10 }] }, { dataset: "sample", run: "buildInventory", expect: [{ type: "sheetValues", sheet: "Inventory", values: INVENTORY, label: "Without the setting nothing changes" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  return { searchText: String(map[\"Search Text\"] || \"\").trim(), category: String(map.Category || \"\").trim() };", replace: "  return { searchText: String(map[\"Search Text\"] || \"\").trim(), category: String(map.Category || \"\").trim(), skip: String(map[\"Skip Folders\"] || \"\").split(\",\").map(s => s.trim().toLowerCase()).filter(Boolean) };" },
      { file: "Code.gs", find: "  const items = listFiles_(root).map(f => {", replace: "  const skip = readSettings_(readTable_(ss, MANAGER_CONFIG.settingsSheet)).skip;\n  const items = listFiles_(root).filter(f => skip.indexOf(f.relPath.split(\" / \")[0].toLowerCase()) < 0).map(f => {" }] }, explanation: "Because plan uses buildInventory(), skipped files are never proposed or moved either." },
    { id: "x4", kind: "test", title: "Test capital letters in names", objective: "Protect categorize() with a unit test.", instructions: "Add a test: INVOICE 0042.PDF (a PDF) is in Invoices. Verify runs your tests on the real code and on a version that compares names with capitals.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first categorize test.", "Use file(\"INVOICE 0042.PDF\", \"application/pdf\").", "Expect Invoices."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "file.name.toLowerCase().indexOf(rule.nameContains) < 0", replace: "file.name.indexOf(rule.nameContains) < 0" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches case-sensitive names" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"Image matches every image type\"", replace: "    test_(\"names in capitals still match\", () => {\n      assertEqual_(categorize(file(\"INVOICE 0042.PDF\", \"application/pdf\"), cats).name, \"Invoices\");\n    }),\n    test_(\"Image matches every image type\"" }] }, explanation: "Scanners and phones often write names in capitals; the larger dataset has one." },
    { id: "x5", kind: "extend", title: "Undo the moves", objective: "Use the log to reverse changes.", instructions: "Add undoMoves(): move every Manager Log file not yet marked back to its From folder and write Undone in column F (header Undo).", starter: { dataset: "sample", code: "solution" }, expected: "After apply and undo, the invoices are back in Inbox.", hints: ["From is a path below the root, or (top).", "ensurePath_() finds the folder again.", "Mark rows so a second undo does nothing."], verify: { cases: [{ dataset: "sample", runs: ["applyApprovedPlan", "undoMoves"], expect: [{ type: "fileIn", id: "virtual-file-inv1", folder: WI }, { type: "fileIn", id: "virtual-file-b26", folder: WI }, { type: "cell", sheet: "Manager Log", a1: "F2", value: "Undone" }] }, { dataset: "sample", runs: ["applyApprovedPlan", "undoMoves", "undoMoves"], expect: [{ type: "log", includes: "Undone 0" }] }] }, solution: { patches: [{ file: "Code.gs", append: UNDO_FN }] }, explanation: "Folders created by the plan stay; they are empty and harmless, and a person can remove them." },
  ],
  investigations: [
    { id: "d1", title: "The inventory will not start", scenario: "Someone typed Spreadsheet as a category type and now every feature stops.", start: "invalid", expected: "An inventory of 9 files.", actual: "Error: Categories row 6: unknown Type \"Spreadsheet\".", symptoms: ["Nothing is written", "The error names a row", "Search still works on the old inventory"], objective: "Find the rule that is not accepted.", hints: ["Read the error.", "Look at Categories!B6.", "Type names are in MANAGER_TYPES."], cause: { question: "What is the cause?", options: ["Spreadsheet is not a type name; Google Sheets is", "The root folder is missing", "The plan is full", "The menu is missing"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Categories", a1: "B6", value: "Google Sheets" }] }, verify: { cases: [{ useCurrentState: true, run: "buildInventory", expect: [{ type: "log", equals: INV_LOG }] }] }, explanation: "One set of rules means one place to fix them.", prevention: "Use a dropdown with the type names in column B." },
    { id: "d2", title: "Files already in place are proposed", scenario: "After a change to planOrganization(), the plan asks to move Budget 2025 into Library / Finance, where it already is.", start: "sample", patches: [{ file: "Code.gs", find: "  const rows = items.filter(f => f.target && f.relPath !== f.target).map(f => {", replace: "  const rows = items.filter(f => f.target).map(f => {" }], expected: "6 proposed moves.", actual: "Ran without an error, but the log says Proposed 7 moves and Budget 2025 is proposed from Library / Finance to Library / Finance.", symptoms: ["From and To are the same on one row", "The Dashboard still says 1 in place", "Other rows are fine"], objective: "Find why in-place files are proposed.", hints: ["Compare From and To on the extra row.", "Which files should the plan include?", "Read the filter in planOrganization()."], cause: { question: "What is the cause?", options: ["The plan no longer leaves out files whose folder is already the target", "Budget 2025 was moved", "The category is wrong", "Approvals were lost"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "log", includes: PLAN_LOG }, { type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }] }] }, explanation: "A plan should list only the decisions that are needed.", prevention: "Keep a file that is already in place in the test data, like Budget 2025." },
    { id: "d3", title: "Two Finance folders", scenario: "After applying a plan, Library has several folders called Finance, and Budget 2026 is not next to Budget 2025.", start: "sample", patches: [{ file: "Code.gs", find: "    if (it.hasNext()) {\n      folder = it.next();", replace: "    if (false) {\n      folder = it.next();" }], expected: "One Finance folder with Budget 2025, Budget 2026 and an Invoices folder.", actual: "Ran without an error, but Library now has three folders called Finance and the log says created 6 folder(s).", symptoms: ["Folder names repeat", "Every move created folders", "Nothing was deleted"], objective: "Find why existing folders are not reused.", hints: ["Read the created list in the log.", "Look at ensurePath_().", "When should createFolder() run?"], cause: { question: "What is the cause?", options: ["ensurePath_() no longer uses the folder it finds and always creates a new one", "Drive allows only one Finance", "The target text is wrong", "The plan is old"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "applyApprovedPlan", expect: [{ type: "folderCount", parent: "Shared Workspace / Library", count: 1 }, { type: "log", equals: APPLY_LOG }] }] }, explanation: "Find first, create only if missing: the rule from Project 23.", prevention: "Keep an existing target folder in the test data, like Library / Finance." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why do all features use the same Categories sheet?", options: ["So the inventory, dashboard, plan and moves can never disagree about where a file belongs", "Sheets require it", "It is faster", "To save space"], answer: 0, explain: "One source of truth.", misconception: "Copies of rules drift apart.", codeRef: "h1", concept: "Single source of truth" },
    { id: "q2", category: "concept", type: "mc", q: "Why does planOrganization() rebuild the inventory first?", options: ["So the plan is based on Drive as it is now, not an old snapshot", "To clear approvals", "The plan sheet needs it", "To create folders"], answer: 0, explain: "Fresh data for decisions.", misconception: "Approvals are still kept for unchanged files.", codeRef: "h4", concept: "Fresh data" },
    { id: "q3", category: "method", type: "mc", q: "What does Menu.addItem(\"1. Build inventory\", \"buildInventory\") need?", options: ["A function called buildInventory in the script", "A sheet called buildInventory", "An installable trigger", "A web app"], answer: 0, explain: "Items name functions.", misconception: "The caption can be anything; the name must exist.", codeRef: "h2", concept: "Menus" },
    { id: "q4", category: "method", type: "mc", q: "Which method does ensurePath_() call before createFolder()?", options: ["getFoldersByName()", "getFolders()", "searchFolders()", "getParents()"], answer: 0, explain: "Find, then create.", misconception: "createFolder() never checks for duplicates.", codeRef: "h5", concept: "Idempotency" },
    { id: "q5", category: "prediction", type: "predict", q: "What is the category of Team photo.jpg with the sample rules?", answer: "Images", accept: ["Images", "images"], explain: "Image matches every image/ type.", misconception: "No name text is needed for that rule.", codeRef: "h1", concept: "Rules" },
    { id: "q6", category: "prediction", type: "predict", q: "With Search Text \"inbox\" and no category, how many of the 9 sample files are found?", answer: "7", accept: ["7", "seven"], explain: "Search also looks at the folder column.", misconception: "Search is not only by name.", codeRef: "h3", concept: "Search" },
    { id: "q7", category: "debugging", type: "error", q: "An approved row says Skipped: changed since the plan. What do you do?", options: ["Plan again and approve the new row if it is still right", "Edit the Modified cell", "Delete the row", "Move the file by hand without checking"], answer: 0, explain: "The file changed after approval.", misconception: "Approvals are for the file as it was.", codeRef: "h4", concept: "Fresh decisions" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does searchInventory() read the Inventory sheet instead of Drive?", options: ["It is instant and needs no Drive calls; the inventory already has the data", "Drive cannot search", "The sheet is more accurate", "To change files"], answer: 0, explain: "Search a cache, refresh it when needed.", misconception: "Build the inventory again to include new files.", codeRef: "h3", concept: "Caching" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the plan filter so in-place files are left out: items.filter(f => f.target && f.relPath ____ f.target)", answer: "!==", accept: ["!==", "!="], explain: "Only files not in their target.", misconception: "Investigation 2.", codeRef: "h4", concept: "Filtering" },
    { id: "q10", category: "transfer", type: "short", q: "Which other workspace would you manage with inventory, rules, search, plan and approved changes?", answer: "Gmail labels and filters, a shared calendar's events, a Google Sites page tree, a product catalog sheet, Google Classroom materials.", rubric: ["Names the workspace", "Names a rule that sorts items", "Says what is approved before changes"], explain: "The capstone pattern is general.", misconception: "Every safe system separates planning from changing.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Drive management system", focus: "how one set of category rules drives the inventory, search, plan and approved moves",
    planVars: { FOLDER: "our team's shared folder with an Inbox and a Library" },
    planTask: "I want a Google Apps Script with a custom menu that inventories {{FOLDER}}, categorizes files with rules in a sheet, searches the inventory, plans moves into category folders and applies only approved moves.",
    modifyVars: { FEATURES: "A Skip Folders setting; an undo function from the log; an owner column in the inventory" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Grow the management system", modifyWhen: "When the team needs exceptions and reversibility.",
    symptom: "Applying the plan created a second Finance folder instead of using the existing one",
    constraints: "One Categories sheet for every feature; planning never changes Drive; move only approved, unchanged files; create only missing folders; log every move; never trash, delete or share",
  }),
  tests: [
    { id: "t1", name: "The inventory and dashboard are built", kind: "local", dataset: "sample", run: "buildInventory", expect: [{ type: "sheetValues", sheet: "Inventory", values: INVENTORY }, { type: "sheetValues", sheet: "Dashboard", values: DASH }], explain: "Categories, targets, in place." },
    { id: "t2", name: "Search filters the sheet without changing Drive", kind: "local", dataset: "sample", run: "searchInventory", expect: [{ type: "sheetValues", sheet: "Search Results", values: RESULTS }, { type: "driveUnchanged" }, { type: "log", equals: SEARCH_LOG }], explain: "Read-only search." },
    { id: "t3", name: "Planning never changes Drive", kind: "local", dataset: "sample", run: "planOrganization", expect: [{ type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }, { type: "driveUnchanged" }], explain: "Fresh plan, kept approvals." },
    { id: "t4", name: "Only approved, unchanged files are moved and logged", kind: "local", dataset: "sample", run: "applyApprovedPlan", expect: [{ type: "sheetValues", sheet: "Organization Plan", range: "F1:F7", values: APPLIED }, { type: "sheetValues", sheet: "Manager Log", values: MLOG }, { type: "js", expr: "state.drive.items.every(i => !i.trashed)", expected: "nothing trashed" }], explain: "Approval plus a change check." },
    { id: "t5", name: "An invalid category stops the inventory", kind: "local", dataset: "invalid", run: "buildInventory", expect: [{ type: "throws", message: "Categories row 6: unknown Type \"Spreadsheet\"." }], explain: "Fail fast with the row." },
    { id: "t6", name: "Existing folders are reused", kind: "local", dataset: "sample", run: "applyApprovedPlan", expect: [{ type: "folderCount", parent: "Shared Workspace / Library", count: 1 }, { type: "fileIn", id: "virtual-file-b26", folder: "Shared Workspace / Library / Finance" }, { type: "log", equals: APPLY_LOG }], explain: "Create only what is missing." },
    { id: "t7", name: "Larger data: client folders, capitals, other types", kind: "local", dataset: "larger", run: "planOrganization", expect: [{ type: "js", expr: "vals('Organization Plan').some(r => r[0] === 'INVOICE 0042.PDF' && r[1] === 'Clients / Northwind' && r[2] === 'Library / Finance / Invoices')", expected: "capital invoice proposed from a client folder" }, { type: "js", expr: "vals('Organization Plan').some(r => r[0] === 'logo.png' && r[3] === 'Images')", expected: "PNG is an image" }, { type: "js", expr: "vals('Inventory').some(r => r[0] === 'Kickoff deck' && r[5] === 'Uncategorized')", expected: "Slides deck uncategorized" }], explain: "Edge cases." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupManager", "setupManager", "onOpen"], expect: [{ type: "menu", name: "Drive Manager", items: MENU }, { type: "fileCount", folder: "Managed Workspace / Inbox", count: 3 }, { type: "rowCount", sheet: "Categories", rows: 6 }], explain: "Idempotent setup and a working menu." },
    { id: "t10", name: "Real Drive: the full cycle", kind: "manual", manual: "Install the script, run setupManager, reload the spreadsheet so the Drive Manager menu appears, and use it: build the inventory, search, plan, approve two rows and apply. Check the new Library folders in Drive and Manager Log.", explain: "Menus and real moves can only be checked in Google." },
  ],
  extension: {
    title: "A weekly organization report",
    brief: "Every Monday, rebuild the inventory and plan, and put a summary at the top of the Dashboard: files to move, oldest unfiled file, and moves waiting for approval.",
    requirements: ["An installable time-driven trigger created once by a setup function.", "planOrganization() runs from the trigger; nothing is applied automatically.", "The Dashboard gains a Last Run line and the three numbers.", "Never more than one trigger."],
    acceptance: ["After a run the Dashboard shows the date and the counts.", "No file moves without approval.", "All existing tests still pass."],
    hints: ["ScriptApp.newTrigger(\"planOrganization\").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create().", "Check ScriptApp.getProjectTriggers() first.", "Write the summary after dashboardRows()."],
  },
  reflection: ["Which categories would your shared folder need?", "Who should approve moves for the whole team?", "What would you put in the Library, and what should stay in the Inbox?", "Which safety check from this collection matters most to you?", "How would you hand this system over to a colleague?"],
  reliability: {
    runTwice: "Building again rewrites the inventory and dashboard; planning again keeps approvals for unchanged files; applying again moves nothing and creates no folders, because closed rows stay closed and existing folders are reused.",
    missingData: "Missing sheets, columns, folder property or an invalid category stop the run with a message that names it.",
    serviceFails: "If a file was deleted, getFileById() throws and the run stops; statuses are written at the end, so plan again first.",
    permissions: "Spreadsheets and full Drive access, because approved files are moved and folders are created. Nothing is trashed, deleted or shared.",
    resources: "Creates missing category folders below the root and moves approved files into them. Writes Inventory, Dashboard, Search Results, Organization Plan and Manager Log.",
    recovery: "Every move is in Manager Log with the folder it came from; drag files back, or build the undo function from exercise 5.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupManager() once: it creates a Managed Workspace folder with an Inbox of three practice files, the Categories sheet and Manager Settings. Reload the spreadsheet to see the Drive Manager menu.",
    run: "Drive Manager → 1. Build inventory, then 3. Plan organization, approve rows, and 4. Apply approved plan",
    verify: "The Dashboard shows the practice files; after approval the invoice is in Managed Workspace / Library / Finance / Invoices and Manager Log lists the move.",
    troubleshoot: [
      { problem: "The Drive Manager menu does not appear", fix: "Reload the spreadsheet; onOpen runs when the file opens, and only for people who can edit it." },
      { problem: "A row says Skipped: changed since the plan", fix: "The file was edited after the plan; run 3. Plan organization again." },
    ],
    reset: "Move files back using Manager Log and delete the built sheets. Delete the practice folder yourself when done.",
  }),
  recording: {
    hook: "In this capstone we'll build a complete Drive management system in Google Apps Script: an inventory, a dashboard, search, a plan and approved moves, all from one menu and one set of rules.",
    objectives: ["Combine every Drive skill from the collection", "Drive features from one set of rules", "Search a sheet inventory", "Change Drive only with approval"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "An Inbox and a Library nobody maintains.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The workspace", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Nine files, mostly in Inbox.", expected: "Shared Workspace.", action: { tab: "run", sheet: "@drive" } },
      { title: "Categories", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "One set of rules.", expected: "readCategories highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Inventory", show: "Run tab.", click: "Function menu → 1. Build inventory → Run", type: "", highlight: "h2", explain: "Six files out of place.", expected: "Dashboard.", action: { tab: "run", run: "buildInventory", sheet: "Dashboard" } },
      { title: "Search", show: "Run tab.", click: "Function menu → 2. Search inventory → Run", type: "", highlight: "h3", explain: "No Drive calls.", expected: "Search Results.", action: { tab: "run", run: "searchInventory", sheet: "Search Results" } },
      { title: "Plan", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Only files out of place.", expected: "planOrganization highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h5", explain: "Ask: which folders will be created?", expected: "One step per row.", action: { tab: "code", highlight: "h5", trace: true } },
      { title: "Apply", show: "Run tab.", click: "Function menu → 4. Apply → Run", type: "", highlight: "h5", explain: "Three moved, one folder created.", expected: "Library in Drive.", action: { tab: "run", run: "applyApprovedPlan", sheet: "@drive" } },
      { title: "A new rule", show: "Experiment 2.", click: "Experiments → A new category", type: "", highlight: "h1", explain: "One row changes everything.", expected: "Meeting notes is Notes.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Two Finance folders", type: "", highlight: "h5", explain: "Find first, create only if missing.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the management system", type: "", highlight: "", explain: "Skip folders and undo.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a complete Drive management system and finished the Drive collection. Next, we move to Gmail, starting with personalized drafts.",
    optional: "Show the larger dataset: a client folder and an invoice in capital letters.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupManager and complete the authorization.", "Reload the spreadsheet and open the Drive Manager menu.", "Build the inventory and show the Dashboard.", "Type a search and run Search inventory.", "Plan organization and approve two rows.", "Apply the approved plan and show Library in Drive.", "Show Manager Log."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Complete Google Drive Management System",
    alt: "Inventory, Search, Categorize and Organize Google Drive with One Apps Script Tool",
    thumbnail: "A messy Inbox turning into a tidy Library with a dashboard, text \"Your Drive, managed\".",
    chapters: ["One tool for a shared folder", "Categories as rules", "The inventory", "The dashboard", "Searching the sheet", "Planning moves", "Creating only missing folders", "Applying approved moves", "Debug duplicate folders", "Extend with AI"],
  },
  officialReferences: [
    { label: "Ui.createMenu()", url: "https://developers.google.com/apps-script/reference/base/ui#createMenu(String)" },
    { label: "Folder.createFolder()", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    { label: "File.moveTo()", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
  ],
  glossary: [
    ["Resource management", "Keeping track of files and where they belong, and changing it in a controlled way."],
    ["Category", "A group of files with the same kind and the same target folder."],
    ["Inventory", "A list of every file with its details at one moment."],
    ["Dashboard", "A small table that shows the state of the system at a glance."],
    ["Plan", "A list of proposed changes that people approve before anything happens."],
    ["Single source of truth", "One place where a rule is kept, used by every feature."],
    ["Capstone", "A final project that combines what a collection taught."],
  ],
};
