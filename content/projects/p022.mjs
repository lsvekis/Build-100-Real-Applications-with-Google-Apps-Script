// Project 22 — Intelligent File Organizer. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-022-intelligent-file-organizer/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-022-intelligent-file-organizer/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p022 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const PLAN_FN = between(SRC, "function planOrganization() {", "\n}\n");
const APPLY_FN = between(SRC, "function applyApprovedMoves() {", "\n}\n");
const APPLY_STUB = `function applyApprovedMoves() {
  // Step 4: move the approved files.
}
`;
const STAGE2 = swap(swap(SRC, PLAN_FN, `function planOrganization() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(readTable_(ss, ORG_CONFIG.rulesSheet));
  const inbox = DriveApp.getFolderById(requireProperty_(ORG_CONFIG.inboxProperty));
  collect_(inbox.getFiles()).forEach(f => {
    const rule = matchRule({ name: f.getName(), type: typeLabel(f.getMimeType()) }, rules);
    console.log(f.getName() + " → " + (rule ? rule.target : "no match"));
  });
}
`), APPLY_FN, APPLY_STUB);
const STAGE3 = swap(SRC, APPLY_FN, APPLY_STUB);

const IN = "virtual-folder-inbox", ORG = "virtual-folder-organized";
const PDF = "application/pdf", XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const DRIVE = {
  folders: [{ id: IN, name: "Inbox" }, { id: ORG, name: "Organized" }, { id: "virtual-folder-invoices", name: "Invoices", parent: ORG }, { id: "virtual-folder-images", name: "Images", parent: ORG }, { id: "virtual-folder-finance", name: "Finance", parent: ORG }],
  files: [
    { id: "virtual-file-inv-nw", name: "Invoice March - Northwind.pdf", parent: IN, mimeType: PDF, size: 40960 },
    { id: "virtual-file-inv-lk", name: "Invoice Feb - Lakeside.pdf", parent: "virtual-folder-invoices", mimeType: PDF, size: 38912, updated: "2026-03-15T20:00:00Z" },
    { id: "virtual-file-photo", name: "Team photo.jpg", parent: IN, mimeType: "image/jpeg", size: 819200 },
    { id: "virtual-file-budget", name: "Q1 Budget.xlsx", parent: IN, mimeType: XLSX, size: 51200 },
    { id: "virtual-file-notes", name: "Meeting notes 2026-03-10", parent: IN, doc: "! Meeting notes\nDecisions and actions." },
    { id: "virtual-file-random", name: "random.txt", parent: IN, text: "misc" },
  ],
};
const LARGER_DRIVE = {
  folders: DRIVE.folders,
  files: DRIVE.files.concat([
    { id: "virtual-file-inv-ap", name: "INVOICE April - Acme.PDF", parent: IN, mimeType: PDF, size: 41984 },
    { id: "virtual-file-scan", name: "scan0001.png", parent: IN, mimeType: "image/png", size: 614400 },
    { id: "virtual-file-invdraft", name: "Invoice template.docx", parent: IN, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: 20480 },
    { id: "virtual-file-budget2", name: "budget forecast", parent: IN, table: [["Month", "Amount"], ["April", 1200]] },
  ]),
};
const RULES = [["Keyword", "Type", "Target Folder"], ["invoice", "PDF", "Invoices"], ["", "JPEG image", "Images"], ["", "PNG image", "Images"], ["budget", "", "Finance"], ["notes", "Google Docs", "Meeting Notes"]];
const PH = ["File", "Type", "Proposed Folder", "Rule", "Approve", "Status", "File ID"];
const R_INV = "keyword \"invoice\", type PDF";
const PLAN = [PH,
  ["Invoice Feb - Lakeside.pdf", "PDF", "Invoices", R_INV, "Yes", "Proposed", "virtual-file-inv-lk"],
  ["Invoice March - Northwind.pdf", "PDF", "Invoices", R_INV, "Yes", "Proposed", "virtual-file-inv-nw"],
  ["Meeting notes 2026-03-10", "Google Docs", "Meeting Notes", "keyword \"notes\", type Google Docs", "", "Proposed · new folder", "virtual-file-notes"],
  ["Q1 Budget.xlsx", "Excel", "Finance", "keyword \"budget\"", "", "Proposed", "virtual-file-budget"],
  ["random.txt", "Text", "", "", "", "No match", "virtual-file-random"],
  ["Team photo.jpg", "JPEG image", "Images", "type JPEG image", "Yes", "Proposed", "virtual-file-photo"]];
const PROPS = { ORGANIZER_INBOX_ID: IN, ORGANIZER_ROOT_ID: ORG };
const ds = (label, sheets, drive = DRIVE) => ({ label, sheets, props: PROPS, drive });
const PLAN_AFTER = [PH,
  ["Invoice March - Northwind.pdf", "PDF", "Invoices", R_INV, "Yes", "Proposed", "virtual-file-inv-nw"],
  ["Meeting notes 2026-03-10", "Google Docs", "Meeting Notes", "keyword \"notes\", type Google Docs", "", "Proposed · new folder", "virtual-file-notes"],
  ["Q1 Budget.xlsx", "Excel", "Finance", "keyword \"budget\"", "", "Proposed", "virtual-file-budget"],
  ["random.txt", "Text", "", "", "", "No match", "virtual-file-random"],
  ["Team photo.jpg", "JPEG image", "Images", "type JPEG image", "Yes", "Proposed", "virtual-file-photo"]];
const PLAN_LOG = "Proposed 4 moves, 1 new folder(s), 1 without a rule. Drive was not changed.";
const APPLY_LOG = "Moved 2, skipped 1, waiting for approval 2";
const STAMP = "2026-03-16 09:00";
const APPLIED_STATUS = [["Status"], ["Skipped: no longer in Inbox"], ["Moved " + STAMP], ["Proposed · new folder"], ["Proposed"], ["No match"], ["Moved " + STAMP]];
const LOG_SHEET = [["Time", "File", "From", "To", "Result"], [STAMP, "Invoice Feb - Lakeside.pdf", "", "Invoices", "skipped: no longer in Inbox"], [STAMP, "Invoice March - Northwind.pdf", "Inbox", "Invoices", "moved"], [STAMP, "Team photo.jpg", "Inbox", "Images", "moved"]];
const SUMMARY_FN = `/** Proposed folders with the number of files and approvals, from the plan. */
function writePlanSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, ORG_CONFIG.planSheet);
  const cols = findColumns(values[0], ORG_CONFIG.planHeaders, ORG_CONFIG.planSheet);
  const byFolder = new Map();
  values.slice(1).forEach(r => {
    if (!String(r[cols.Status]).startsWith("Proposed")) return;
    const f = byFolder.get(r[cols["Proposed Folder"]]) || [0, 0];
    f[0]++;
    if (isApproved(r[cols.Approve])) f[1]++;
    byFolder.set(r[cols["Proposed Folder"]], f);
  });
  const rows = Array.from(byFolder, ([folder, f]) => [folder, f[0], f[1]]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const sheet = ss.getSheetByName("Plan Summary") || ss.insertSheet("Plan Summary");
  sheet.clearContents();
  const out = [["Proposed Folder", "Files", "Approved"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 22,
  difficulty: "Intermediate",
  learningMinutes: 65,
  quickVideoMinutes: 8,
  completeVideoMinutes: 19,
  description: "Organize an Inbox folder in two safe steps: rules in a sheet produce a proposed plan without touching Drive, then only the files a person approved are moved, after checking each file is still where the plan found it, with every move logged.",
  problem: "Files pile up in one folder: invoices, photos, budgets and notes. Sorting them by hand takes hours, but a script that moves files on its own can put something in the wrong place before anyone notices.",
  audience: "Office managers, small teams and anyone who keeps a shared Inbox or Downloads folder in Drive.",
  value: "The rules do the sorting, a person stays in charge of every move, and the log shows exactly what happened.",
  preview: "With the sample data a plan from yesterday is waiting, with three approvals. Applying it moves the Northwind invoice to Invoices and the team photo to Images. The Lakeside invoice is skipped because someone already moved it by hand. The budget and the meeting notes stay where they are until somebody approves them. Planning again keeps the approvals and drops the Lakeside row.",
  prerequisites: ["Project 21 (folders, iterators and metadata)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Describe matching rules as data in a sheet: keyword, file type and target folder.",
    "Separate planning (read-only) from applying (changes) in two functions.",
    "Apply only changes a person approved in the sheet.",
    "Check that the world still matches the plan before changing it.",
    "Move files with File.moveTo() and create missing folders on demand.",
    "Keep an audit log of every change and every skipped change.",
  ],
  concepts: {
    js: [
      { name: "Array.find()", text: "matchRule() returns the first rule that matches, or null." },
      { name: "Map", text: "previousApprovals_() remembers approvals by File ID when the plan is rebuilt." },
      { name: "Set", text: "Counts each new folder once." },
      { name: "String.startsWith()", text: "Rows whose Status starts with Proposed are still open." },
      { name: "Normalizing input", text: "isApproved() accepts Yes, y, TRUE and checkboxes." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById(), getFileById() and Folder.getFoldersByName() find the items." },
      { name: "File", text: "getParents() checks where a file is; moveTo() moves it." },
      { name: "Folder", text: "createFolder() makes a target folder only when an approved move needs it." },
    ],
    classes: [
      { name: "FolderIterator", text: "getParents() and getFoldersByName() return iterators." },
      { name: "Plan row", text: "File, Type, Proposed Folder, Rule, Approve, Status, File ID." },
    ],
    methods: [
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the file into the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "File.getParents()", returns: "FolderIterator", params: "none", text: "The folders that contain the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getParents()" },
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Subfolders with that exact name.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates a subfolder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
      { name: "DriveApp.getFileById(id)", returns: "File", params: "String", text: "Opens a file by the ID stored in the plan.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFileById(String)" },
      { name: "Array.prototype.find()", returns: "Element or undefined", params: "Function", text: "First element that passes the test.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find" },
    ],
    mistakes: [
      "Moving files in the same function that decides where they go, with no chance to review.",
      "Trusting a plan made yesterday without checking that the file is still in the Inbox.",
      "Comparing keywords without lower-casing both sides.",
      "Creating target folders while planning, which changes Drive before anyone approved.",
      "Forgetting to log skipped moves, so nobody knows why a file did not move.",
    ],
    limitations: [
      "Only files directly in the Inbox are proposed; subfolders are not opened.",
      "Target folders are found by name directly inside the Organized folder.",
      "A file with several parents is treated as in the Inbox if one of them is the Inbox.",
      "Moves can be undone by hand using the Organizer Log; the script has no undo function.",
    ],
  },
  requirements: [
    "Read Organizer Rules (Keyword, Type, Target Folder); ignore rows without a target or without both keyword and type.",
    "planOrganization(): for every file in the Inbox, sorted by name, find the first rule whose keyword (case-insensitive) is in the name and whose type matches; write the plan and never change Drive.",
    "Mark proposed moves into folders that do not exist yet as \"Proposed · new folder\" and files without a rule as \"No match\"; keep Approve values already typed for files still in the Inbox.",
    "applyApprovedMoves(): only for rows with a Proposed status and an approval, check the file is still in the Inbox, create the target folder if needed and move the file.",
    "Write Moved with the time, or Skipped with the reason, in Status, and append every action to Organizer Log.",
    "Never delete, trash, rename or share a file.",
  ],
  entry: "planOrganization",
  functions: [
    { name: "planOrganization", label: "1. Plan the organization (no changes)", file: "Code.gs" },
    { name: "applyApprovedMoves", label: "2. Apply approved moves", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupOrganizer", label: "Create practice folders, files and rules if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Rules, plan, approvals, moves and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for rules, matching and approvals" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates an Inbox with practice files, the Organized folder and the rules" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Organization Plan",
  outputSheet: "Organization Plan",
  datasets: {
    sample: ds("Sample (yesterday's plan with 3 approvals)", { "Organizer Rules": RULES, "Organization Plan": PLAN }),
    larger: ds("Larger (capital letters, a PNG scan, a Word template, a Google Sheet)", { "Organizer Rules": RULES.concat([["", "", "Nowhere"]]), "Organization Plan": [PH] }, LARGER_DRIVE),
    invalid: ds("Invalid Organizer Rules (Target Folder column missing)", { "Organizer Rules": RULES.map(r => r.slice(0, 2)), "Organization Plan": PLAN }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Plan rebuilt (approvals kept)", dataset: "sample", run: "planOrganization", table: PLAN_AFTER, expect: [{ type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }] },
    { label: "Status after applying the approved moves", dataset: "sample", run: "applyApprovedMoves", table: APPLIED_STATUS, expect: [{ type: "sheetValues", sheet: "Organization Plan", range: "F1:F7", values: APPLIED_STATUS }] },
    { label: "Organizer Log", dataset: "sample", run: "applyApprovedMoves", table: LOG_SHEET, expect: [{ type: "sheetValues", sheet: "Organizer Log", values: LOG_SHEET }] },
    { label: "Execution log of applyApprovedMoves", dataset: "sample", run: "applyApprovedMoves", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Organizer Rules (keyword, type, target folder)", "Organization Plan (proposals, approvals and status)", "Organizer Log (every move and skip)"],
    values: [{ key: "ORG_CONFIG.noMatch", value: "No match", note: "Status of files no rule matches" }, { key: "TYPE_NAMES", value: "MIME type → friendly name", note: "used by the Type column of the rules" }, { key: "isApproved()", value: "Yes, y, TRUE, ticked checkbox", note: "what counts as approval" }],
    scriptProperties: [{ key: "ORGANIZER_INBOX_ID", value: "folder to organize", note: "set by setupOrganizer()" }, { key: "ORGANIZER_ROOT_ID", value: "folder that holds the target folders", note: "set by setupOrganizer()" }],
    folderIds: [{ key: "ORGANIZER_INBOX_ID and ORGANIZER_ROOT_ID", note: "Script Properties; target folders are found by name inside the root" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "rules", label: "Rules", kind: "data", highlight: "h1", input: "Organizer Rules", output: "Rule objects", methods: ["getValues()", "filter()"], text: "Sorting rules are data.", errors: "Missing column in Organizer Rules: Target Folder" },
      { id: "match", label: "Match", kind: "process", highlight: "h2", input: "File name and type", output: "First matching rule", methods: ["find()", "includes()"], text: "First rule wins.", errors: "No match" },
      { id: "plan", label: "Plan", kind: "output", highlight: "h3", input: "Inbox files, rules, old approvals", output: "Organization Plan", methods: ["setValues()", "Map"], text: "Read-only: Drive is not changed.", errors: "" },
      { id: "check", label: "Approve and check", kind: "validate", highlight: "h4", input: "Plan rows", output: "Rows safe to move", methods: ["isApproved()", "getParents()"], text: "Approved and still in the Inbox.", errors: "Skipped: no longer in Inbox" },
      { id: "move", label: "Move and log", kind: "output", highlight: "h5", input: "Approved rows", output: "Moved files, Status, Organizer Log", methods: ["moveTo()", "createFolder()"], text: "Change, then record.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Rules as data", file: "Code.gs", start: "function readRules(values) {", end: "    .filter(r => r.target && (r.keyword || r.type));",
      explain: "Each Organizer Rules row becomes an object. Keywords are trimmed and lower-cased once, here, so matching never has to. Rows without a target folder, or with neither a keyword nor a type, are ignored, because they could match everything or move files nowhere.",
      why: "People who know the files can change the rules without editing code.",
      input: "[\"invoice\", \"PDF\", \"Invoices\"]", output: "{ keyword: \"invoice\", type: \"PDF\", target: \"Invoices\" }",
      methods: ["Array.prototype.map()", "Array.prototype.filter()", "String.prototype.toLowerCase()"], concepts: ["rules as data", "normalizing"],
      risks: "A rule with only a target would send every file to that folder.",
      modify: "Add an Exclude column: names containing it never match the rule." },
    { id: "h2", title: "First matching rule", file: "Code.gs", start: "function matchRule(file, rules) {", end: "  return rules.find(",
      explain: "The file name is lower-cased and compared with every rule in sheet order. A blank keyword or type means \"any\". find() returns the first rule that passes both tests, or undefined, which becomes null.",
      why: "Order gives people control: specific rules go above general ones.",
      input: "{ name: \"Invoice March - Northwind.pdf\", type: \"PDF\" }", output: "{ keyword: \"invoice\", type: \"PDF\", target: \"Invoices\" }",
      methods: ["Array.prototype.find()", "String.prototype.includes()"], concepts: ["matching", "precedence"],
      risks: "Without lowerCase on the name, \"Invoice\" never matches \"invoice\" (investigation 3).",
      modify: "Match the keyword only at the start of the name." },
    { id: "h3", title: "Plan without changing Drive", file: "Code.gs", start: "  const files = collect_(inbox.getFiles()).map(", end: "  sheet.getRange(1, 1, out.length, ORG_CONFIG.planHeaders.length).setValues(out);",
      explain: "Every Inbox file is described by name, friendly type and ID, sorted by name and matched. Files without a rule get No match. A target folder that does not exist yet is only noted (Proposed · new folder): nothing is created now. Approvals typed earlier are looked up by File ID, so rebuilding the plan never throws away a decision.",
      why: "A plan people can read, sort and approve before anything happens.",
      input: "5 files in Inbox, 5 rules, approvals for 3 IDs", output: "5 plan rows; Northwind and the photo keep Yes",
      methods: ["Folder.getFiles()", "Range.setValues()", "Map.prototype.get()"], concepts: ["plan then apply", "idempotency"],
      risks: "Creating folders here would change Drive before anyone agreed.",
      modify: "Add a Size (KB) column so people can spot large files." },
    { id: "h4", title: "Approved and still in the Inbox", file: "Code.gs", start: "    if (!String(row[cols.Status]).startsWith(\"Proposed\")) continue;", end: "      log.push([stamp, row[cols.File], \"\", row[cols[\"Proposed Folder\"]], \"skipped: no longer in Inbox\"]);",
      explain: "Only open rows (Status starting with Proposed) are considered. Without an approval the row is counted as waiting. With an approval, the file is opened by its ID and its parents are checked: if it is no longer in the Inbox, someone moved it since the plan was made, so the row is skipped and the reason is logged.",
      why: "A plan is a snapshot; the world can change between planning and applying.",
      input: "Lakeside row: Approve Yes, file now in Invoices", output: "Status \"Skipped: no longer in Inbox\"",
      methods: ["File.getParents()", "Folder.getId()"], concepts: ["approval", "optimistic checks"],
      risks: "Checking against the wrong folder ID skips every move (investigation 2).",
      modify: "Also skip files modified after the plan was written." },
    { id: "h5", title: "Move and record", file: "Code.gs", start: "    const target = getOrCreateFolder_(root, String(row[cols[\"Proposed Folder\"]]));", end: "    log.push([stamp, row[cols.File], \"Inbox\", target.getName(), \"moved\"]);",
      explain: "The target folder is found by name inside the Organized folder, or created now, because an approved move needs it. moveTo() moves the file. Status records Moved with the time, and the log gets a row with the time, file, from and to. After the loop the whole Status column is written once and the log rows are appended once.",
      why: "Every change can be traced and, if needed, undone by hand.",
      input: "Team photo.jpg → Images", output: "File in Organized / Images; Status \"Moved 2026-03-16 09:00\"",
      methods: ["Folder.getFoldersByName()", "Folder.createFolder()", "File.moveTo()"], concepts: ["audit log", "batch writes"],
      risks: "Writing only the log and not the Status would move the same file again on the next run.",
      modify: "Add a Moved By column with Session.getActiveUser().getEmail()." },
  ],
  buildSteps: [
    { title: "Read the plan and the Inbox", action: "Open the Data tab: Organizer Rules and yesterday's Organization Plan. Then look at the Inbox in the Drive and Docs tab.", control: "Data tab", data: "5 rules, 6 plan rows with 3 approvals, and 5 files in the Inbox.", expected: "Which approved file is no longer in the Inbox?", explain: "Lakeside was moved by hand.", checkpoint: { label: "Plan, rules and Inbox are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Organization Plan", rows: 7 }, { type: "fileCount", folder: "Inbox", count: 5 }] } },
    { title: "Match files to rules", action: "Read the rules, then log the rule each Inbox file matches. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Team photo.jpg → Images · random.txt → no match.", explain: "First matching rule wins.", checkpoint: { label: "Files are matched", cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "log", includes: ["Invoice March - Northwind.pdf → Invoices", "Team photo.jpg → Images", "Meeting notes 2026-03-10 → Meeting Notes", "random.txt → no match"] }] }, { dataset: "invalid", run: "planOrganization", expect: [{ type: "throws", message: "Missing column in Organizer Rules: Target Folder" }] }] } },
    { title: "Write the plan", action: "Write the plan rows, keep earlier approvals and change nothing in Drive. Click Check Step.", control: "Check Step", code: STAGE3, expected: "5 rows; approvals kept; Drive unchanged.", explain: "Planning is read-only.", checkpoint: { label: "The plan is written", cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }, { type: "driveUnchanged" }, { type: "log", equals: PLAN_LOG }] }] } },
    { title: "Apply approved moves", action: "Write applyApprovedMoves(). Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Moved 2, skipped 1, waiting for approval 2; a second run moves nothing.", explain: "Approved, checked, moved, logged.", checkpoint: { label: "Approved files are moved safely", cases: [{ dataset: "sample", run: "applyApprovedMoves", expect: [{ type: "fileIn", id: "virtual-file-inv-nw", folder: "Invoices" }, { type: "fileIn", id: "virtual-file-photo", folder: "Images" }, { type: "fileIn", id: "virtual-file-budget", folder: "Inbox" }, { type: "log", equals: APPLY_LOG }] }, { dataset: "sample", runs: ["applyApprovedMoves", "applyApprovedMoves"], expect: [{ type: "log", equals: "Moved 0, skipped 0, waiting for approval 2" }, { type: "rowCount", sheet: "Organizer Log", rows: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rules = (sheets["Organizer Rules"] || []).slice(1).filter(r => r[2] && (r[0] || r[1]));
  const plan = sheets["Organization Plan"] || [];
  const inInbox = { "virtual-file-inv-lk": false };
  const steps = [{ label: "Rules", detail: rules.map(r => (r[0] ? '"' + r[0] + '"' : "any name") + " + " + (r[1] || "any type") + " → " + r[2]).join(" · "), state: rules.length + " rules" }];
  let moved = 0;
  plan.slice(1).forEach(r => {
    if (!String(r[5]).startsWith("Proposed")) { steps.push({ label: r[0], detail: r[5] + " · not a move", state: moved + " moved" }); return; }
    const yes = ["yes", "y", "true"].includes(String(r[4]).trim().toLowerCase());
    if (!yes) { steps.push({ label: r[0], detail: "→ " + r[2] + " · waiting for approval", state: moved + " moved" }); return; }
    if (inInbox[r[6]] === false) { steps.push({ label: r[0], detail: "approved, but no longer in Inbox → skipped", state: moved + " moved" }); return; }
    moved++;
    steps.push({ label: r[0], detail: "approved and still in Inbox → moveTo(" + r[2] + ")", state: moved + " moved" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Approve the budget", start: "sample", predict: { question: "Type Yes in the budget's Approve cell and apply. Where does Q1 Budget.xlsx end up?", choices: ["Organized / Finance", "Inbox", "Organized"], answer: "Organized / Finance" }, change: "Set Organization Plan!E5 to Yes.", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E5", value: "Yes" }], run: "applyApprovedMoves", expected: "Q1 Budget.xlsx is in Finance; 3 moved.", expect: [{ type: "fileIn", id: "virtual-file-budget", folder: "Finance" }, { type: "log", equals: "Moved 3, skipped 1, waiting for approval 1" }], explain: "One cell is the whole approval." },
    { id: "e2", title: "Approve a move into a new folder", start: "sample", predict: { question: "Approve the meeting notes. What happens to the Meeting Notes folder?", choices: ["It is created inside Organized", "The move fails", "The notes go to Organized"], answer: "It is created inside Organized" }, change: "Set Organization Plan!E4 to Yes.", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E4", value: "Yes" }], run: "applyApprovedMoves", expected: "A Meeting Notes folder holding the notes.", expect: [{ type: "folderExists", folder: "Meeting Notes", parent: "Organized" }, { type: "fileIn", id: "virtual-file-notes", folder: "Meeting Notes" }], explain: "Folders are created only when an approved move needs them." },
    { id: "e3", title: "A more specific rule first", start: "sample", predict: { question: "Insert a rule \"photo\" → Team Photos above the others and plan again. Where is the photo proposed?", choices: ["Team Photos", "Images", "No match"], answer: "Team Photos" }, change: "Insert [photo, , Team Photos] as the first rule.", ops: [{ op: "insertRow", sheet: "Organizer Rules", row: 2, values: ["photo", "", "Team Photos"] }], run: "planOrganization", expected: "Team photo.jpg → Team Photos · new folder.", expect: [{ type: "cell", sheet: "Organization Plan", a1: "C6", value: "Team Photos" }, { type: "cell", sheet: "Organization Plan", a1: "F6", value: "Proposed · new folder" }], explain: "The first matching rule wins, so order rules from specific to general." },
    { id: "e4", title: "A rule for text files", start: "sample", predict: { question: "Add a rule for type Text → Misc and plan again. What is random.txt's Status?", choices: ["Proposed · new folder", "No match", "Proposed"], answer: "Proposed · new folder" }, change: "Append [, Text, Misc] to Organizer Rules.", ops: [{ op: "appendRow", sheet: "Organizer Rules", row: ["", "Text", "Misc"] }], run: "planOrganization", expected: "random.txt → Misc (new folder).", expect: [{ type: "cell", sheet: "Organization Plan", a1: "F5", value: "Proposed · new folder" }, { type: "log", equals: "Proposed 5 moves, 2 new folder(s), 0 without a rule. Drive was not changed." }], explain: "A type-only rule catches every file of that type." },
    { id: "e5", title: "Withdraw an approval", start: "sample", predict: { question: "Change the photo's Approve from Yes to No. How many files are moved?", choices: ["1", "2", "3"], answer: "1" }, change: "Set Organization Plan!E7 to No.", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E7", value: "No" }], run: "applyApprovedMoves", expected: "Only the Northwind invoice moves.", expect: [{ type: "log", equals: "Moved 1, skipped 1, waiting for approval 3" }, { type: "fileIn", id: "virtual-file-photo", folder: "Inbox" }], explain: "Anything other than an approval means wait." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the plan", objective: "Follow the approval logic with the sample data.", instructions: "Use the trace, the plan and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count approved rows whose file is still in the Inbox.", "Where is the Lakeside invoice now?", "Which File method moves a file?"], verify: { answers: [{ q: "How many files does applyApprovedMoves move with the sample data?", accept: ["2", "two"] }, { q: "Why is the Lakeside invoice skipped?", accept: ["no longer in inbox", "it was already moved", "already moved", "moved by hand", "not in the inbox", "it is not in the inbox"] }, { q: "Which File method moves a file to a folder?", accept: ["moveTo", "moveTo()", "file.moveTo"] }] }, solution: { text: "2; it is no longer in the Inbox (someone moved it by hand); File.moveTo()." }, explanation: "Approval is necessary but not sufficient: the file must still be where the plan found it." },
    { id: "x2", kind: "modify", title: "A friendlier no-match status", objective: "Change a configuration value.", instructions: "Show \"Needs a rule\" instead of \"No match\" for files no rule matches.", starter: { dataset: "sample", code: "solution" }, expected: "random.txt · Needs a rule.", hints: ["Look in ORG_CONFIG.", "noMatch holds the text.", "One line changes."], verify: { cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "cell", sheet: "Organization Plan", a1: "F5", value: "Needs a rule" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  noMatch: \"No match\",", replace: "  noMatch: \"Needs a rule\"," }] }, explanation: "Status texts are configuration." },
    { id: "x3", kind: "build", title: "Rejected rows", objective: "Add a decision.", instructions: "When Approve says No or N, applyApprovedMoves() writes Status \"Rejected\" and does not count the row as waiting.", starter: { dataset: "sample", code: "solution" }, expected: "Notes rejected: F4 Rejected; waiting for approval 1.", hints: ["Add a check before the waiting count.", "Compare the trimmed, lower-cased value with \"no\" and \"n\".", "Set row[cols.Status] = \"Rejected\" and continue."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E4", value: "No" }], run: "applyApprovedMoves", expect: [{ type: "cell", sheet: "Organization Plan", a1: "F4", value: "Rejected" }, { type: "log", includes: "waiting for approval 1" }, { type: "fileIn", id: "virtual-file-notes", folder: "Inbox" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }", replace: "    if ([\"no\", \"n\"].includes(String(row[cols.Approve]).trim().toLowerCase())) { row[cols.Status] = \"Rejected\"; continue; }\n    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }" }] }, explanation: "A rejected row is closed: it no longer starts with Proposed, so it is never moved later." },
    { id: "x4", kind: "test", title: "Test a keyword-only rule description", objective: "Protect describeRule() with a unit test.", instructions: "Add a test: describeRule({ keyword: \"budget\", type: \"\", target: \"Finance\" }) is keyword \"budget\". Verify runs your tests on the real code and on a version that always adds the type.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the describeRule test.", "Use a rule without a type.", "The expected text has no comma."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (rule.type) parts.push(\"type \" + rule.type);", replace: "  parts.push(\"type \" + rule.type);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken description" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"rules are described in words\"", replace: "    test_(\"a keyword-only rule has no type in its description\", () => {\n      assertEqual_(describeRule({ keyword: \"budget\", type: \"\", target: \"Finance\" }), \"keyword \\\"budget\\\"\");\n    }),\n    test_(\"rules are described in words\"" }] }, explanation: "Each optional part needs its own test." },
    { id: "x5", kind: "extend", title: "A plan summary", objective: "Summarize the plan for the approver.", instructions: "Add writePlanSummary(): for open rows (Status starting with Proposed), write Proposed Folder, Files and Approved to a Plan Summary sheet, sorted by folder.", starter: { dataset: "sample", code: "solution" }, expected: "Finance 1 0 · Images 1 1 · Invoices 2 2 · Meeting Notes 1 0.", hints: ["Read the plan with readTable_().", "Use a Map from folder to [files, approved].", "isApproved() already exists."], verify: { cases: [{ dataset: "sample", run: "writePlanSummary", expect: [{ type: "sheetValues", sheet: "Plan Summary", values: [["Proposed Folder", "Files", "Approved"], ["Finance", 1, 0], ["Images", 1, 1], ["Invoices", 2, 2], ["Meeting Notes", 1, 0]] }, { type: "driveUnchanged" }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "Approvers decide faster when they see the plan per folder." },
  ],
  investigations: [
    { id: "d1", title: "Approvals stopped working", scenario: "Someone renamed the Approve column to Approved to make it read better. Now applying the plan fails at once.", start: "sample", run: "applyApprovedMoves", ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E1", value: "Approved" }], expected: "Moved 2, skipped 1, waiting for approval 2.", actual: "Error: Missing column in Organization Plan: Approve", symptoms: ["Nothing moves", "The error names a column", "The approvals are still there"], objective: "Find why the script cannot find the approvals.", hints: ["Read the error message.", "Compare E1 with ORG_CONFIG.planHeaders.", "Headers are found by exact name."], cause: { question: "What is the cause?", options: ["The header was renamed, and columns are found by exact name", "The approvals are lower case", "The files moved", "The Inbox ID is wrong"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Organization Plan", a1: "E1", value: "Approve" }] }, verify: { cases: [{ useCurrentState: true, run: "applyApprovedMoves", expect: [{ type: "log", equals: APPLY_LOG }] }] }, explanation: "findColumns() stops the run instead of guessing, so no file is moved by mistake.", prevention: "Protect the header row in real Sheets (Data → Protect sheets and ranges)." },
    { id: "d2", title: "Every approved file is skipped", scenario: "After a refactor, applying the plan reports every approved file as no longer in the Inbox, although they are clearly there.", start: "sample", run: "applyApprovedMoves", patches: [{ file: "Code.gs", find: "    if (!isInFolder_(file, inboxId)) {", replace: "    if (!isInFolder_(file, root.getId())) {" }], expected: "Northwind and the photo are moved.", actual: "Ran without an error, but the log says Moved 0, skipped 3.", symptoms: ["The files are in the Inbox", "All approved rows are skipped", "Unapproved rows are fine"], objective: "Find which folder the check compares with.", hints: ["Look at the Organizer Log.", "Which ID does isInFolder_() receive?", "Files are in the Inbox, not in Organized."], cause: { question: "What is the cause?", options: ["The check compares with the Organized folder instead of the Inbox", "getParents() is broken", "The approvals are wrong", "moveTo() failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "applyApprovedMoves", expect: [{ type: "log", equals: APPLY_LOG }] }] }, explanation: "A safety check that is too strict blocks everything; one that is missing lets mistakes through. Both need tests.", prevention: "Keep an approved file that is still in the Inbox in the test data (sample dataset)." },
    { id: "d3", title: "Invoices no longer match", scenario: "The plan now says No match for the Northwind invoice, although the rule clearly says invoice.", start: "sample", patches: [{ file: "Code.gs", find: "  const name = file.name.toLowerCase();", replace: "  const name = file.name;" }], expected: "Invoice March - Northwind.pdf → Invoices.", actual: "Ran without an error, but the invoice's Status is No match.", symptoms: ["Only names with capital letters fail", "Team photo.jpg still matches", "The rule text is unchanged"], objective: "Find why the keyword does not match the name.", hints: ["Compare \"Invoice\" and \"invoice\".", "Rules are lower-cased in readRules().", "What about the name?"], cause: { question: "What is the cause?", options: ["The file name is no longer lower-cased before comparing", "The PDF type is wrong", "Rules are read in the wrong order", "The Inbox is empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "planOrganization", expect: [{ type: "cell", sheet: "Organization Plan", a1: "C2", value: "Invoices" }] }] }, explanation: "Both sides of a comparison must be normalized the same way.", prevention: "The unit test \"keywords ignore capital letters\" catches it (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are planning and applying two separate functions?", options: ["So a person can review and approve every change before Drive is touched", "Apps Script cannot do both in one function", "To run faster", "Because moveTo() needs a new execution"], answer: 0, explain: "Plan, review, apply.", misconception: "Automation does not have to mean unsupervised.", codeRef: "h3", concept: "Plan then apply" },
    { id: "q2", category: "concept", type: "mc", q: "Why does applyApprovedMoves() check the file's parents first?", options: ["The file may have been moved since the plan was made", "moveTo() needs it", "To find the target", "To count files"], answer: 0, explain: "A plan is a snapshot of the past.", misconception: "Approved does not mean still valid.", codeRef: "h4", concept: "Checks before changes" },
    { id: "q3", category: "method", type: "mc", q: "What does file.getParents() return?", options: ["A FolderIterator over the folders that contain the file", "The parent folder's name", "An array of IDs", "The owner"], answer: 0, explain: "Read with hasNext() and next().", misconception: "It is an iterator, not a single folder.", codeRef: "h4", concept: "Parents" },
    { id: "q4", category: "method", type: "mc", q: "Which call moves a file into a folder?", options: ["file.moveTo(folder)", "folder.addFile(file)", "file.setParent(folder)", "DriveApp.move(file, folder)"], answer: 0, explain: "File.moveTo(destination).", misconception: "Use moveTo() for moves in current Apps Script code.", codeRef: "h5", concept: "Moving" },
    { id: "q5", category: "prediction", type: "predict", q: "What does isApproved(\" Y \") return?", answer: "true", accept: ["true"], explain: "Trimmed and lower-cased, it is y.", misconception: "Spaces and capitals are normalized.", codeRef: "h4", concept: "Normalizing" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows does Organizer Log have (including the header) after applying the sample plan twice?", answer: "4", accept: ["4", "four"], explain: "The second run finds no open approved rows.", misconception: "Moved rows are closed.", codeRef: "h5", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "error", q: "Applying fails with Error: Missing column in Organization Plan: Approve. What do you check?", options: ["The plan's header row", "The Inbox folder", "The rules", "The Script Properties"], answer: 0, explain: "Investigation 1.", misconception: "The error message names the problem.", codeRef: "h4", concept: "Headers" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are target folders created only when an approved move needs them?", options: ["So planning never changes Drive and no empty folders appear for rejected moves", "createFolder() is slow", "Folders cannot be created while planning", "To save quota"], answer: 0, explain: "Changes happen only after approval.", misconception: "Creating a folder is a change too.", codeRef: "h5", concept: "Side effects" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that finds the first matching rule: return rules.____(r => …) || null;", answer: "find", accept: ["find", "find()"], explain: "Array.prototype.find().", misconception: "filter() returns every match, not the first.", codeRef: "h2", concept: "find" },
    { id: "q10", category: "transfer", type: "short", q: "Where else would a plan-review-apply workflow protect people from automation mistakes?", answer: "Bulk renaming, archiving old files, changing calendar events, updating prices in a catalog, sending a batch of emails as drafts first.", rubric: ["Names a bulk change", "Says what is reviewed", "Says what is checked before applying"], explain: "Review before bulk changes is a general pattern.", misconception: "The review step is part of the design, not an extra.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "File organizer", focus: "how the plan is kept separate from the moves and how approvals are checked",
    planVars: { FOLDER: "a shared Inbox folder" },
    planTask: "I want a Google Apps Script that sorts files in {{FOLDER}} into folders using rules in a sheet, proposes a plan first, and moves only files a person approved.",
    modifyVars: { FEATURES: "An Exclude column in the rules; a Size column in the plan; a Moved By column in the log" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A smarter organizer", modifyWhen: "When the rules or the review need more detail.",
    symptom: "Every approved file is reported as no longer in the Inbox",
    constraints: "Never move a file without an approval in the sheet; never delete, trash, rename or share files; log every move",
  }),
  tests: [
    { id: "t1", name: "The plan is rebuilt with approvals kept", kind: "local", dataset: "sample", run: "planOrganization", expect: [{ type: "sheetValues", sheet: "Organization Plan", values: PLAN_AFTER }], explain: "Approvals are looked up by File ID." },
    { id: "t2", name: "Planning never changes Drive", kind: "local", dataset: "sample", run: "planOrganization", expect: [{ type: "driveUnchanged" }, { type: "folderExists", folder: "Meeting Notes", not: true }], explain: "Read-only planning." },
    { id: "t3", name: "Only approved files still in the Inbox are moved", kind: "local", dataset: "sample", run: "applyApprovedMoves", expect: [{ type: "fileIn", id: "virtual-file-inv-nw", folder: "Invoices" }, { type: "fileIn", id: "virtual-file-photo", folder: "Images" }, { type: "fileIn", id: "virtual-file-budget", folder: "Inbox" }, { type: "fileIn", id: "virtual-file-notes", folder: "Inbox" }, { type: "sheetValues", sheet: "Organization Plan", range: "F1:F7", values: APPLIED_STATUS }], explain: "Approval plus a parents check." },
    { id: "t4", name: "Every action is logged", kind: "local", dataset: "sample", run: "applyApprovedMoves", expect: [{ type: "sheetValues", sheet: "Organizer Log", values: LOG_SHEET }, { type: "log", equals: APPLY_LOG }], explain: "Audit trail." },
    { id: "t5", name: "A missing rules column stops planning", kind: "local", dataset: "invalid", run: "planOrganization", expect: [{ type: "throws", message: "Missing column in Organizer Rules: Target Folder" }, { type: "driveUnchanged" }], explain: "Fail fast." },
    { id: "t6", name: "Applying twice moves nothing new", kind: "local", dataset: "sample", runs: ["applyApprovedMoves", "applyApprovedMoves"], expect: [{ type: "log", equals: "Moved 0, skipped 0, waiting for approval 2" }, { type: "rowCount", sheet: "Organizer Log", rows: 4 }], explain: "Closed rows stay closed." },
    { id: "t7", name: "Larger data: capitals, a PNG, a Word template and a sheet", kind: "local", dataset: "larger", run: "planOrganization", expect: [{ type: "log", equals: "Proposed 7 moves, 1 new folder(s), 2 without a rule. Drive was not changed." }, { type: "js", expr: "vals('Organization Plan').some(r => r[0] === 'INVOICE April - Acme.PDF' && r[2] === 'Invoices') && vals('Organization Plan').some(r => r[0] === 'Invoice template.docx' && r[5] === 'No match') && vals('Organization Plan').some(r => r[0] === 'budget forecast' && r[2] === 'Finance')", expected: "capitals match; Word is not a PDF; type-free rule matches a sheet" }], explain: "Rules combine keyword and type; a target-only rule is ignored." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupOrganizer", "setupOrganizer"], expect: [{ type: "return", value: "skipped" }, { type: "fileCount", folder: "Organizer Inbox", count: 4 }, { type: "folderExists", folder: "Invoices", parent: "Organized" }, { type: "rowCount", sheet: "Organizer Rules", rows: 4 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: moves keep sharing", kind: "manual", manual: "Install the script and run setupOrganizer, planOrganization, approve two rows and run applyApprovedMoves. In Drive, confirm the files moved, open one and check it kept its version history. Then move a proposed file by hand and confirm the next apply skips it.", explain: "Real moves can only be checked in Drive." },
  ],
  extension: {
    title: "Undo from the log",
    brief: "Add undoLastBatch(): move the files of the most recent batch in Organizer Log back to the Inbox, only after a person types Yes in an Undo cell.",
    requirements: ["Rows of the latest Time in Organizer Log with Result moved form the batch.", "Nothing happens unless an Undo Approval cell on a Settings sheet says Yes.", "Each file is checked to still be in the folder it was moved to.", "Undo actions are logged too."],
    acceptance: ["After applying the sample plan and approving the undo, both files are back in the Inbox.", "Without the approval nothing moves.", "All existing tests still pass."],
    hints: ["Read the log and keep the rows with the last time stamp.", "Reuse isInFolder_().", "Append rows with Result \"undone\"."],
  },
  reflection: ["Which folder in your Drive would benefit most from rules?", "Who should approve moves in a shared folder?", "What could go wrong if a script moved files without approval?", "How would you explain the log to a colleague?", "Which of your rules should come first, and why?"],
  reliability: {
    runTwice: "Planning rebuilds the plan and keeps approvals; applying again moves nothing, because moved and skipped rows are closed.",
    missingData: "Missing sheets or columns stop the run with a message; files without a rule are listed as No match.",
    serviceFails: "If a file ID no longer exists, getFileById() throws and the run stops before later moves; earlier moves are already logged in Status after the next successful run.",
    permissions: "Spreadsheets and full Drive access, because files are moved and folders created. Nothing is deleted, renamed or shared.",
    resources: "Moves approved files and may create target folders inside the Organized folder. Writes the plan, Status and Organizer Log.",
    recovery: "Use Organizer Log to move files back by hand; fix the rules and plan again.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupOrganizer() once: it creates an Organizer Inbox folder with four practice files, an Organized folder with Invoices, and the Organizer Rules sheet. Folder IDs are saved in Script Properties.",
    run: "planOrganization, then approve rows and run applyApprovedMoves",
    verify: "Organization Plan proposes Invoices for the invoice and Finance for the budget notes; after approval the files are in those folders and Organizer Log lists the moves.",
    troubleshoot: [
      { problem: "Every row says No match", fix: "Check the rule keywords and types; types use the names in TYPE_NAMES, such as PDF or Text." },
      { problem: "Approved rows do not move", fix: "Approve must say Yes (or be a ticked checkbox) and Status must still start with Proposed." },
    ],
    reset: "Move the practice files back to Organizer Inbox and delete the Organization Plan and Organizer Log sheets. Delete the practice folders yourself when you are done.",
  }),
  recording: {
    hook: "In this lesson we'll build a file organizer in Google Apps Script that proposes where every file should go, and moves only what a person approved.",
    objectives: ["Write rules as data", "Plan without changing Drive", "Apply only approved changes", "Log every move"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Messy folders, risky scripts.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Rules and plan", show: "Organizer Rules and Organization Plan.", click: "Data tab → Organization Plan", type: "", highlight: "", explain: "Yesterday's plan with three approvals.", expected: "Six plan rows.", action: { tab: "data", sheet: "Organization Plan" } },
      { title: "The Inbox", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Lakeside is already in Invoices.", expected: "The folder tree.", action: { tab: "run", sheet: "@drive" } },
      { title: "Matching", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "First matching rule wins.", expected: "matchRule highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: which approved file will be skipped?", expected: "One step per plan row.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Apply", show: "Run tab.", click: "Function menu → 2. Apply approved moves → Run", type: "", highlight: "", explain: "Two moves, one skip.", expected: "Status and Organizer Log.", action: { tab: "run", run: "applyApprovedMoves", sheet: "Organization Plan" } },
      { title: "The log", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "Every change is recorded.", expected: "Move and record highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "A new folder", show: "Experiment 2.", click: "Experiments → Approve a move into a new folder", type: "", highlight: "", explain: "Folders appear only when needed.", expected: "Meeting Notes created.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Every approved file is skipped", type: "", highlight: "h4", explain: "A safety check pointed at the wrong folder.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A smarter organizer", type: "", highlight: "", explain: "More rules, same approvals.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an organizer where rules propose and people decide. Next, we'll create whole folder structures for new projects.",
    optional: "Show investigation 3: normalizing both sides of a comparison.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupOrganizer and complete the authorization.", "Run planOrganization and show the plan.", "Type Yes for the invoice and the budget notes.", "Run applyApprovedMoves.", "Open the Organized folder in Drive and show the moved files.", "Show Organizer Log.", "Run applyApprovedMoves again and show that nothing moves."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Organize Google Drive Files with Rules and Approvals",
    alt: "Safely Move Drive Files with a Reviewed Plan in Apps Script",
    thumbnail: "A plan sheet with an Approve column next to folders filling up, text \"Plan, approve, move\".",
    chapters: ["Messy folders", "Rules in a sheet", "First matching rule", "A read-only plan", "Keeping approvals", "Checking before moving", "Moving and logging", "New folders on demand", "Debug the safety check", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.moveTo()", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    { label: "File.getParents()", url: "https://developers.google.com/apps-script/reference/drive/file#getParents()" },
    { label: "Folder.createFolder()", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
  ],
  glossary: [
    ["Rule", "A keyword, a file type and a target folder in the Organizer Rules sheet."],
    ["Plan", "The proposed moves, written before anything changes."],
    ["Approval", "A Yes typed by a person next to a proposed move."],
    ["Parents", "The folders that contain a file."],
    ["Audit log", "A sheet that records every change with its time."],
    ["Precedence", "Which rule wins when several match: the first one."],
    ["Snapshot", "Information that was true when it was recorded and may have changed since."],
  ],
};
