// Project 23 — Automated Project Folder Creator. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-023-automated-project-folder-creator/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-023-automated-project-folder-creator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p023 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const CREATE_BLOCK = SRC.slice(SRC.indexOf("    const name = folderName("), SRC.indexOf("    out[i - 1] = [isNew"));
const STAGE2 = swap(swap(SRC, CREATE_BLOCK, "    console.log(\"Would create \" + folderName(row[cols[\"Project Code\"]], row[cols[\"Project Name\"]]));\n    continue;\n"), "    out[i - 1] = [isNew ? \"Created\" : \"Linked existing folder (\" + added + \" subfolders added)\", folder.getUrl(), stamp];\n", "");
const STAGE3 = swap(swap(SRC, "    buildTree(templates.get(String(row[cols.Template]).trim())).forEach(path => { added += ensurePath_(folder, path); });\n", ""), "    if (!folder.getFilesByName(FOLDER_CONFIG.readmeName).hasNext()) {\n      folder.createFile(FOLDER_CONFIG.readmeName, readmeText(row, cols, stamp), MimeType.PLAIN_TEXT);\n    }\n", "");

const ROOT = "virtual-folder-projects";
const DRIVE = { folders: [{ id: ROOT, name: "Projects" }, { id: "virtual-folder-p103", name: "P-103 Office Move", parent: ROOT }, { id: "virtual-folder-p103-admin", name: "01 Admin", parent: "virtual-folder-p103" }, { id: "virtual-folder-p099", name: "P-099 Old Project", parent: ROOT }], files: [] };
const PH = ["Project Code", "Project Name", "Client", "Template", "Status", "Folder URL", "Created"];
const PROJECTS = [PH,
  ["P-099", "Old Project", "Acme", "Standard", "Created", "virtual://drive/folders/virtual-folder-p099", "2026-01-10 10:00"],
  ["P-101", "Website Redesign", "Northwind", "Standard", "Ready", "", ""],
  ["P-102", "Spring Campaign", "Lakeside", "Marketing", "Ready", "", ""],
  ["P-103", "Office Move", "Internal", "Standard", "Ready", "", ""],
  ["P-10", "Typo Project", "Acme", "Standard", "Ready", "", ""],
  ["P-104", "Annual Report", "Acme", "Unknown", "Ready", "", ""],
  ["P-105", "Draft idea", "", "Standard", "Draft", "", ""]];
const TEMPLATES = [["Template", "Path"], ["Standard", "01 Admin"], ["Standard", "02 Design/Drafts"], ["Standard", "02 Design/Final"], ["Standard", "03 Delivery"], ["Marketing", "Briefs"], ["Marketing", "Assets/Images"], ["Marketing", "Assets/Video"], ["Marketing", "Reports"]];
const LARGER = PROJECTS.concat([
  ["P-106", "Brand / Logo Refresh", "Acme", "Marketing", "Ready", "", ""],
  ["P-107", "", "Acme", "Standard", "Ready", "", ""],
  ["P-108", "Training Days", "Internal", " Standard ", "Ready", "", ""]]);
const ds = (label, projects, templates = TEMPLATES, props = { PROJECTS_ROOT_ID: ROOT }) => ({ label, sheets: { Projects: projects, "Folder Templates": templates }, props, drive: DRIVE });
const NOW = "2026-03-16 09:00";
const AFTER = [PH,
  ["P-099", "Old Project", "Acme", "Standard", "Created", "virtual://drive/folders/virtual-folder-p099", "2026-01-10 10:00"],
  ["P-101", "Website Redesign", "Northwind", "Standard", "Created", "virtual://drive/folders/virtual-folder-0001", NOW],
  ["P-102", "Spring Campaign", "Lakeside", "Marketing", "Created", "virtual://drive/folders/virtual-folder-0008", NOW],
  ["P-103", "Office Move", "Internal", "Standard", "Linked existing folder (4 subfolders added)", "virtual://drive/folders/virtual-folder-p103", NOW],
  ["P-10", "Typo Project", "Acme", "Standard", "Invalid: code must look like P-123", "", ""],
  ["P-104", "Annual Report", "Acme", "Unknown", "Invalid: unknown template Unknown", "", ""],
  ["P-105", "Draft idea", "", "Standard", "Draft", "", ""]];
const LOG = "Created 2, linked 1, invalid 2, not ready or done 2 · 14 subfolders created";
const P101 = "Projects / P-101 Website Redesign";
const SUMMARY_FN = `/** Subfolders and files inside each project folder listed in the Projects sheet. */
function summarizeProjectFolders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, FOLDER_CONFIG.projectsSheet);
  const cols = findColumns(values[0], FOLDER_CONFIG.projectColumns, FOLDER_CONFIG.projectsSheet);
  const rows = [];
  values.slice(1).forEach(r => {
    const url = String(r[cols["Folder URL"]]);
    if (!url) return;
    const counts = { folders: 0, files: 0 };
    countTree_(DriveApp.getFolderById(url.split("/").pop()), counts);
    rows.push([r[cols["Project Code"]], counts.folders, counts.files]);
  });
  const sheet = ss.getSheetByName("Project Folder Summary") || ss.insertSheet("Project Folder Summary");
  sheet.clearContents();
  const out = [["Project Code", "Subfolders", "Files"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}

function countTree_(folder, counts) {
  const files = folder.getFiles();
  while (files.hasNext()) { files.next(); counts.files++; }
  const subs = folder.getFolders();
  while (subs.hasNext()) { counts.folders++; countTree_(subs.next(), counts); }
}`;

export default {
  number: 23,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 7,
  completeVideoMinutes: 17,
  description: "Create a standard folder structure for every new project listed in a sheet: one project folder with the subfolders its template describes and a README, reusing folders that already exist so running it again never creates duplicates.",
  problem: "Every new project needs the same folders, but people create them by hand with slightly different names, forget Final or Delivery, or create a second folder for a project that already has one. Files then end up in different places for every project.",
  audience: "Project coordinators, agencies, teachers setting up classes and anyone who starts similar projects often.",
  value: "Every project gets the same, predictable structure in seconds, and the Projects sheet links straight to it.",
  preview: "With the sample data three projects are Ready. P-101 and P-102 get new folders with five subfolders each and a README. P-103 already has a folder with 01 Admin, so it is reused and only the four missing subfolders are added. P-10 is rejected because its code does not look like P-123, and P-104 because its template does not exist. P-099 is already done and P-105 is still a draft, so neither is touched.",
  prerequisites: ["Project 21 (folders and iterators)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Describe a folder structure as data: one path per row, with / for subfolders.",
    "Turn a list of paths into every folder that must exist, parents first.",
    "Create nested folders and reuse those that already exist.",
    "Validate rows with a regular expression and named rules before creating anything.",
    "Write the folder URL back to the sheet so a second run skips the row.",
    "Create a small text file with Folder.createFile().",
  ],
  concepts: {
    js: [
      { name: "Set", text: "buildTree() collects each folder path once." },
      { name: "String.split() and join()", text: "\"02 Design/Drafts\" becomes [\"02 Design\", \"Drafts\"] and back." },
      { name: "Regular expression test()", text: "/^P-\\d{3}$/ checks the project code." },
      { name: "Map of arrays", text: "parseTemplates() groups paths by template name." },
      { name: "Array.sort()", text: "Sorted paths put every parent before its children." },
    ],
    services: [
      { name: "DriveApp", text: "getFolderById() opens the Projects root folder." },
      { name: "Folder", text: "getFoldersByName(), createFolder(), getFilesByName(), createFile() and getUrl()." },
      { name: "MimeType", text: "MimeType.PLAIN_TEXT for the README." },
    ],
    classes: [
      { name: "Folder", text: "Every level of the structure is a Folder object." },
      { name: "FolderIterator", text: "getFoldersByName() returns an iterator; hasNext() says whether the folder exists." },
    ],
    methods: [
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates a subfolder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Subfolders with this exact name.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFile(name, content, mimeType)", returns: "File", params: "String, String, String", text: "Creates a text file in the folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFile(String,String,String)" },
      { name: "Folder.getUrl()", returns: "String", params: "none", text: "The link written back to the sheet.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getUrl()" },
      { name: "RegExp.prototype.test(text)", returns: "Boolean", params: "String", text: "True if the code matches the pattern.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test" },
    ],
    mistakes: [
      "Calling createFolder() without checking getFoldersByName() first, which creates duplicates on every run.",
      "Forgetting to step into the folder just created, so nested folders end up one level too high.",
      "Validating after creating the folder instead of before.",
      "Not writing the URL back, so the next run processes the row again.",
      "Allowing / in project names, which looks like a path.",
    ],
    limitations: [
      "Folders are matched by exact name; a folder renamed by hand is not recognized.",
      "Drive allows two folders with the same name; the script reuses the first one it finds.",
      "Subfolders are only added, never renamed or removed, when a template changes.",
      "Sharing is not set; share the project folder yourself in Drive.",
    ],
  },
  requirements: [
    "Read Projects (Project Code, Project Name, Client, Template, Status, Folder URL, Created) and Folder Templates (Template, Path).",
    "Process only rows whose Status is Ready and whose Folder URL is empty.",
    "Reject rows whose code does not match P-123, whose name is empty or whose template is unknown, with Status \"Invalid: reason\".",
    "Create or reuse a folder named \"Code Name\" inside the Projects root, then every folder the template's paths need, reusing existing ones.",
    "Add a README.txt if the project folder has none, and write Status, Folder URL and Created in one setValues().",
    "Never delete, rename, move or share anything.",
  ],
  entry: "createProjectFolders",
  functions: [
    { name: "createProjectFolders", label: "Create folders for Ready projects", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupProjectFolders", label: "Create the Projects folder and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Validation, templates, nested folders and README" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for templates, paths, validation and names" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Projects root folder and the two sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Projects",
  outputSheet: "Projects",
  datasets: {
    sample: ds("Sample (7 projects, 2 templates, one existing project folder)", PROJECTS),
    larger: ds("Larger (a slash in a name, an empty name, a template with spaces)", LARGER),
    invalid: ds("Invalid Folder Templates sheet (Path column missing)", PROJECTS, TEMPLATES.map(r => r.slice(0, 1))),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Projects after a run", dataset: "sample", run: "createProjectFolders", table: AFTER, expect: [{ type: "sheetValues", sheet: "Projects", values: AFTER }] },
    { label: "Execution log", dataset: "sample", run: "createProjectFolders", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Projects (one row per project)", "Folder Templates (one path per row; / separates levels)"],
    values: [{ key: "FOLDER_CONFIG.readyStatus", value: "Ready", note: "only these rows are processed" }, { key: "FOLDER_CONFIG.codePattern", value: "/^P-\\d{3}$/", note: "valid project codes" }, { key: "FOLDER_CONFIG.readmeName", value: "README.txt", note: "created once per project folder" }],
    scriptProperties: [{ key: "PROJECTS_ROOT_ID", value: "ID of the Projects folder", note: "set by setupProjectFolders()" }],
    folderIds: [{ key: "PROJECTS_ROOT_ID", note: "every project folder is created inside it" }],
    api: "None. DriveApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Projects and templates", kind: "data", highlight: "h1", input: "Projects, Folder Templates", output: "Rows and a Map of paths", methods: ["getValues()", "Map"], text: "The structure is data.", errors: "Missing column in Folder Templates: Path" },
      { id: "validate", label: "Validate", kind: "validate", highlight: "h2", input: "Code, name, template", output: "\"\" or a reason", methods: ["RegExp.test()"], text: "Reject before creating.", errors: "Invalid: code must look like P-123" },
      { id: "tree", label: "Plan the tree", kind: "process", highlight: "h3", input: "Template paths", output: "Every folder, parents first", methods: ["Set", "split()", "sort()"], text: "\"a/b\" also needs \"a\".", errors: "" },
      { id: "create", label: "Create or reuse", kind: "output", highlight: "h4", input: "Paths", output: "Folders in Drive", methods: ["getFoldersByName()", "createFolder()"], text: "Find first, create only if missing.", errors: "" },
      { id: "record", label: "Record", kind: "output", highlight: "h5", input: "Results", output: "Status, Folder URL, Created", methods: ["setValues()", "getUrl()"], text: "The URL makes reruns safe.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Templates as data", file: "Code.gs", start: "function parseTemplates(values) {", end: "  return map;",
      explain: "Each Folder Templates row holds one path. Spaces around each level are removed, so \" 02 Design / Drafts \" becomes \"02 Design/Drafts\". Paths are collected in a Map by template name. Rows without a name or a path are ignored.",
      why: "A new template, or a new folder in every project, is one more row in the sheet.",
      input: "[\"Standard\", \"02 Design/Drafts\"]", output: "Map { \"Standard\" → [\"01 Admin\", \"02 Design/Drafts\", \"02 Design/Final\", \"03 Delivery\"] }",
      methods: ["String.prototype.split()", "Array.prototype.join()", "Map.prototype.set()"], concepts: ["configuration", "normalizing"],
      risks: "Without trimming each level, \"02 Design \" and \"02 Design\" become two different folders (investigation 3).",
      modify: "Allow several paths in one cell separated by semicolons." },
    { id: "h2", title: "Validate before creating", file: "Code.gs", start: "function validateProject(code, name, template, templates) {", end: "  return \"\";",
      explain: "Three checks, in order: the code must match P- followed by exactly three digits, the name must not be empty, and the template must exist. The first failure is returned as a reason; an empty string means the row is valid.",
      why: "A folder created from a bad row has to be found and fixed by hand later.",
      input: "\"P-10\", \"Typo Project\", \"Standard\"", output: "\"code must look like P-123\"",
      methods: ["RegExp.prototype.test()", "Map.prototype.has()"], concepts: ["validation", "guard clauses"],
      risks: "Looking up the template without trim() makes \" Standard \" fail later with a TypeError instead of a clear reason.",
      modify: "Also reject codes that are already used by another row." },
    { id: "h3", title: "Every folder the paths need", file: "Code.gs", start: "function buildTree(paths) {", end: "  return Array.from(all).sort();",
      explain: "For \"02 Design/Drafts\" the loop adds \"02 Design\" and then \"02 Design/Drafts\". A Set keeps each path once, even when several paths share a parent. Sorting puts every parent before its children, because a parent path is a prefix of its children.",
      why: "Creating folders in this order means every parent exists before a child is created.",
      input: "[\"01 Admin\", \"02 Design/Drafts\", \"02 Design/Final\", \"03 Delivery\"]", output: "[\"01 Admin\", \"02 Design\", \"02 Design/Drafts\", \"02 Design/Final\", \"03 Delivery\"]",
      methods: ["Set.prototype.add()", "Array.prototype.slice()", "Array.from()"], concepts: ["trees", "prefixes"],
      risks: "Adding only the first and last level would skip middle folders in deeper paths (exercise 4).",
      modify: "Return the depth of each path as well." },
    { id: "h4", title: "Create or reuse each level", file: "Code.gs", start: "function ensurePath_(parent, path) {", end: "  return created;",
      explain: "The path is walked one level at a time. At each level getFoldersByName() looks for the folder: if it exists, the walk steps into it; if not, it is created and the walk steps into the new folder. The number of folders created is returned.",
      why: "Reusing existing folders makes the function safe to run again, even after a run that stopped halfway.",
      input: "P-103 Office Move (has 01 Admin), \"02 Design/Drafts\"", output: "Creates 02 Design and Drafts inside it; returns 2",
      methods: ["Folder.getFoldersByName()", "Folder.createFolder()"], concepts: ["idempotency", "nested folders"],
      risks: "Forgetting to step into a newly created folder would put the next level beside it; buildTree() hides this by creating parents first, so test ensurePath_() on its own.",
      modify: "Return the deepest folder too, so files can be placed in it." },
    { id: "h5", title: "Create, link and record", file: "Code.gs", start: "    const name = folderName(row[cols[\"Project Code\"]], row[cols[\"Project Name\"]]);", end: "    out[i - 1] = [isNew ? \"Created\" : \"Linked existing folder (\" + added + \" subfolders added)\", folder.getUrl(), stamp];",
      explain: "The project folder is looked up by its full name inside the root. If it exists it is reused (Linked); otherwise it is created. Then every template path is ensured, a README is added if missing, and the row's Status, Folder URL and time are prepared. After the loop the three columns are written in one call.",
      why: "The URL in the sheet is the record that the project is done, and a link people can click.",
      input: "P-103 Office Move already exists", output: "\"Linked existing folder (4 subfolders added)\"",
      methods: ["Folder.getFoldersByName()", "Folder.getFilesByName()", "Folder.createFile()", "Folder.getUrl()"], concepts: ["reuse", "write-back"],
      risks: "Creating the project folder without looking it up first makes a second folder with the same name (investigation 2).",
      modify: "Set the folder description to the client name." },
  ],
  buildSteps: [
    { title: "Look at the projects", action: "Open the Data tab: Projects and Folder Templates. Then open Projects in the Drive and Docs tab.", control: "Data tab", data: "7 projects, 2 templates, and two project folders that already exist.", expected: "Which Ready project already has a folder?", explain: "P-103 Office Move.", checkpoint: { label: "Projects, templates and folders are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Projects", rows: 8 }, { type: "folderCount", parent: "Projects", count: 2 }] } },
    { title: "Validate the Ready rows", action: "Read both sheets, skip rows that are not Ready or already done, and mark invalid rows. Click Check Step.", control: "Check Step", code: STAGE2, expected: "P-10 and P-104 are Invalid; the log lists three folders it would create.", explain: "Reject before creating.", checkpoint: { label: "Rows are validated", cases: [{ dataset: "sample", run: "createProjectFolders", expect: [{ type: "cell", sheet: "Projects", a1: "E6", value: "Invalid: code must look like P-123" }, { type: "cell", sheet: "Projects", a1: "E7", value: "Invalid: unknown template Unknown" }, { type: "log", includes: ["Would create P-101 Website Redesign", "Would create P-103 Office Move"] }, { type: "driveUnchanged" }] }, { dataset: "invalid", run: "createProjectFolders", expect: [{ type: "throws", message: "Missing column in Folder Templates: Path" }] }] } },
    { title: "Create the project folders", action: "Create or reuse one folder per valid project and write Status, Folder URL and Created. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Two new folders; P-103 is linked.", explain: "Look up before creating.", checkpoint: { label: "Project folders exist", cases: [{ dataset: "sample", run: "createProjectFolders", expect: [{ type: "folderExists", folder: "P-101 Website Redesign", parent: "Projects" }, { type: "folderCount", parent: "Projects", count: 4 }, { type: "cell", sheet: "Projects", a1: "F3", value: "virtual://drive/folders/virtual-folder-0001" }] }] } },
    { title: "Add the template folders", action: "Use buildTree() and ensurePath_() for every template path, and add the README. Click Check Step (it also runs twice).", control: "Check Step", code: "@solution", expected: "Five subfolders per new project, four added to P-103; the second run creates nothing.", explain: "The same structure every time.", checkpoint: { label: "Every project has its structure", cases: [{ dataset: "sample", run: "createProjectFolders", expect: [{ type: "folderExists", folder: P101 + " / 02 Design / Drafts" }, { type: "folderCount", parent: "Projects / P-103 Office Move", count: 3 }, { type: "sheetValues", sheet: "Projects", values: AFTER }, { type: "log", equals: LOG }] }, { dataset: "sample", runs: ["createProjectFolders", "createProjectFolders"], expect: [{ type: "log", equals: "Created 0, linked 0, invalid 0, not ready or done 7 · 0 subfolders created" }, { type: "folderCount", parent: "Projects", count: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets.Projects || [], T = sheets["Folder Templates"] || [];
  const tpl = {}; T.slice(1).forEach(r => { const n = String(r[0]).trim(); if (n) (tpl[n] = tpl[n] || []).push(String(r[1]).split("/").map(s => s.trim()).join("/")); });
  const tree = (paths) => { const s = new Set(); paths.forEach(p => { const parts = p.split("/"); for (let i = 1; i <= parts.length; i++) s.add(parts.slice(0, i).join("/")); }); return Array.from(s).sort(); };
  const steps = [{ label: "Templates", detail: Object.keys(tpl).map(k => k + ": " + tree(tpl[k]).length + " folders").join(" · "), state: "" }];
  P.slice(1).forEach(r => {
    if (r[4] !== "Ready" || r[5]) { steps.push({ label: r[0] + " " + r[1], detail: "not ready or already done · skipped", state: "" }); return; }
    if (!/^P-\\d{3}$/.test(String(r[0]).trim())) { steps.push({ label: r[0] + " " + r[1], detail: "Invalid: code must look like P-123", state: "" }); return; }
    if (!tpl[String(r[3]).trim()]) { steps.push({ label: r[0] + " " + r[1], detail: "Invalid: unknown template " + r[3], state: "" }); return; }
    steps.push({ label: r[0] + " " + r[1], detail: "create or reuse the folder, then " + tree(tpl[String(r[3]).trim()]).join(", "), state: "" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Fix the project code", start: "sample", predict: { question: "Change P-10 to P-100. What happens to that row?", choices: ["A P-100 Typo Project folder is created", "It stays Invalid", "It is linked to P-101"], answer: "A P-100 Typo Project folder is created" }, change: "Set Projects!A6 to P-100.", ops: [{ op: "setCell", sheet: "Projects", a1: "A6", value: "P-100" }], run: "createProjectFolders", expected: "Folder P-100 Typo Project with five subfolders.", expect: [{ type: "folderExists", folder: "P-100 Typo Project", parent: "Projects" }, { type: "cell", sheet: "Projects", a1: "E6", value: "Created" }], explain: "Fix the data, run again: invalid rows never left anything to clean up." },
    { id: "e2", title: "The draft becomes ready", start: "sample", predict: { question: "Set P-105's Status to Ready. Is a folder created?", choices: ["Yes, P-105 Draft idea", "No, the client is empty", "It is Invalid"], answer: "Yes, P-105 Draft idea" }, change: "Set Projects!E8 to Ready.", ops: [{ op: "setCell", sheet: "Projects", a1: "E8", value: "Ready" }], run: "createProjectFolders", expected: "P-105 Draft idea is created; Client is not required.", expect: [{ type: "folderExists", folder: "P-105 Draft idea", parent: "Projects" }], explain: "Only the code, name and template are validated." },
    { id: "e3", title: "Add a folder to the template", start: "sample", predict: { question: "Add \"04 Invoices\" to the Standard template. Which projects get it?", choices: ["P-101 and P-103", "Only P-101", "All projects"], answer: "P-101 and P-103" }, change: "Append [Standard, 04 Invoices] to Folder Templates.", ops: [{ op: "appendRow", sheet: "Folder Templates", row: ["Standard", "04 Invoices"] }], run: "createProjectFolders", expected: "04 Invoices inside P-101 and P-103.", expect: [{ type: "folderExists", folder: P101 + " / 04 Invoices" }, { type: "folderExists", folder: "Projects / P-103 Office Move / 04 Invoices" }], explain: "The structure is data: one row changes every new project." },
    { id: "e4", title: "Pick an existing template", start: "sample", predict: { question: "Change P-104's template from Unknown to Marketing. What is its Status?", choices: ["Created", "Invalid: unknown template Marketing", "Linked existing folder"], answer: "Created" }, change: "Set Projects!D7 to Marketing.", ops: [{ op: "setCell", sheet: "Projects", a1: "D7", value: "Marketing" }], run: "createProjectFolders", expected: "P-104 Annual Report with Briefs, Assets and Reports.", expect: [{ type: "folderExists", folder: "Projects / P-104 Annual Report / Assets / Video" }], explain: "Templates are matched by name." },
    { id: "e5", title: "Allow shorter codes", start: "sample", predict: { question: "Change codePattern to allow 2 to 4 digits. What happens to P-10?", choices: ["It is created", "It is still Invalid", "It throws"], answer: "It is created" }, change: "Set FOLDER_CONFIG.codePattern to /^P-\\d{2,4}$/.", patches: [{ file: "Code.gs", find: "  codePattern: /^P-\\d{3}$/,", replace: "  codePattern: /^P-\\d{2,4}$/," }], run: "createProjectFolders", expected: "P-10 Typo Project is created.", expect: [{ type: "folderExists", folder: "P-10 Typo Project", parent: "Projects" }], explain: "{2,4} means two to four repetitions." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run", objective: "Follow the run with the sample data.", instructions: "Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["P-103 already has 01 Admin.", "Look at P-099's Status and Folder URL.", "Which Folder method creates a subfolder?"], verify: { answers: [{ q: "How many subfolders are added to P-103 Office Move?", accept: ["4", "four"] }, { q: "Why is P-099 not processed?", accept: ["it already has a folder url", "already has a folder", "status is created", "it is already created", "folder url is not empty", "already done"] }, { q: "Which Folder method creates a subfolder?", accept: ["createFolder", "createFolder()", "folder.createFolder"] }] }, solution: { text: "4 (02 Design, Drafts, Final, 03 Delivery); its Status is Created and it already has a Folder URL; Folder.createFolder()." }, explanation: "Ready plus an empty Folder URL is what marks a row as work to do." },
    { id: "x2", kind: "modify", title: "Approved instead of Ready", objective: "Change a configuration value.", instructions: "Process rows whose Status is Approved instead of Ready.", starter: { dataset: "sample", code: "solution" }, expected: "A row set to Approved is created.", hints: ["Look in FOLDER_CONFIG.", "readyStatus holds the text.", "One line changes."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Projects", a1: "E3", value: "Approved" }], run: "createProjectFolders", expect: [{ type: "cell", sheet: "Projects", a1: "E3", value: "Created" }, { type: "cell", sheet: "Projects", a1: "E4", value: "Ready" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  readyStatus: \"Ready\",", replace: "  readyStatus: \"Approved\"," }] }, explanation: "The trigger word is configuration." },
    { id: "x3", kind: "build", title: "Describe the folder", objective: "Store project details on the folder itself.", instructions: "Give every created or linked project folder the description \"Client: Northwind · Template: Standard\" (with that row's values).", starter: { dataset: "sample", code: "solution" }, expected: "P-101's folder description is Client: Northwind · Template: Standard.", hints: ["Folder.setDescription(text).", "Call it after the folder is created or found.", "Use row[cols.Client] and row[cols.Template]."], verify: { cases: [{ dataset: "sample", run: "createProjectFolders", expect: [{ type: "js", expr: "state.drive.items.find(i => i.name === 'P-101 Website Redesign').description === 'Client: Northwind · Template: Standard'", expected: "description set on P-101" }, { type: "js", expr: "state.drive.items.find(i => i.name === 'P-103 Office Move').description === 'Client: Internal · Template: Standard'", expected: "description set on the linked P-103" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    let added = 0;\n", replace: "    folder.setDescription(\"Client: \" + row[cols.Client] + \" · Template: \" + row[cols.Template]);\n    let added = 0;\n" }] }, explanation: "Descriptions show in Drive's details panel and are searchable." },
    { id: "x4", kind: "test", title: "Test a three-level path", objective: "Protect buildTree() with a unit test.", instructions: "Add a test: buildTree([\"A/B/C\"]) is [\"A\", \"A/B\", \"A/B/C\"]. Verify runs your tests on the real code and on a version that adds only the first level and the full path.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the \"a path listed twice\" test.", "Use one path with three levels.", "The middle level is the one the broken version forgets."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    for (let i = 1; i <= parts.length; i++) all.add(parts.slice(0, i).join(\"/\"));", replace: "    all.add(parts[0]);\n    all.add(path);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing middle level" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a path listed twice appears once\"", replace: "    test_(\"every level of a deep path is included\", () => {\n      assertEqual_(buildTree([\"A/B/C\"]), [\"A\", \"A/B\", \"A/B/C\"]);\n    }),\n    test_(\"a path listed twice appears once\"" }] }, explanation: "The sample templates only have two levels, so only a deeper test catches this." },
    { id: "x5", kind: "extend", title: "A folder summary", objective: "Report what each project folder contains.", instructions: "Add summarizeProjectFolders(): for each row with a Folder URL, count all subfolders and files below the folder and write Project Code, Subfolders and Files to a Project Folder Summary sheet.", starter: { dataset: "sample", code: "solution" }, expected: "P-099 0 0 · P-101 5 1 · P-102 5 1 · P-103 5 1.", hints: ["The folder ID is the last part of the URL.", "Write a recursive helper like listFolder_() in Project 21.", "Count files and folders in one object."], verify: { cases: [{ dataset: "sample", runs: ["createProjectFolders", "summarizeProjectFolders"], expect: [{ type: "sheetValues", sheet: "Project Folder Summary", values: [["Project Code", "Subfolders", "Files"], ["P-099", 0, 0], ["P-101", 5, 1], ["P-102", 5, 1], ["P-103", 5, 1]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "A summary shows at a glance which projects already hold files." },
  ],
  investigations: [
    { id: "d1", title: "Standard is unknown", scenario: "A new project was typed with the template written in lower case. The row now says the template is unknown, although Standard is clearly in Folder Templates.", start: "sample", ops: [{ op: "setCell", sheet: "Projects", a1: "D3", value: "standard" }], expected: "P-101 is Created.", actual: "Ran without an error, but P-101's Status is \"Invalid: unknown template standard\".", symptoms: ["Only one row is affected", "The template exists", "The reason names the template"], objective: "Find why the template name does not match.", hints: ["Compare Projects!D3 with Folder Templates.", "Map keys are compared exactly.", "Capital letters matter."], cause: { question: "What is the cause?", options: ["The template is typed in lower case and names are matched exactly", "The template has no paths", "The code is invalid", "The root folder is missing"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Projects", a1: "D3", value: "Standard" }] }, verify: { cases: [{ useCurrentState: true, run: "createProjectFolders", expect: [{ type: "cell", sheet: "Projects", a1: "E3", value: "Created" }] }] }, explanation: "The validation did its job: nothing was created from an unclear row. The fix is in the data. Notice that the fixed row is now Invalid, so set it back to Ready before running.", prevention: "Use a dropdown (data validation) with the template names in the Template column." },
    { id: "d2", title: "Two folders for the same project", scenario: "After a change to the code, P-103 Office Move now appears twice in the Projects folder, and the old one still holds the files.", start: "sample", patches: [{ file: "Code.gs", find: "    const folder = isNew ? root.createFolder(name) : existing.next();", replace: "    const folder = root.createFolder(name);" }], expected: "P-103's existing folder is reused.", actual: "Ran without an error, but Projects contains two folders named P-103 Office Move.", symptoms: ["The Status says Linked existing folder", "The URL points to the new, empty folder", "Drive allows duplicate names"], objective: "Find why an existing folder is not reused.", hints: ["Count folders named P-103 Office Move.", "Is existing used at all?", "Read the line that creates the project folder."], cause: { question: "What is the cause?", options: ["The project folder is always created instead of reusing the one found", "getFoldersByName() is wrong", "The name changed", "The template is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createProjectFolders", expect: [{ type: "folderCount", parent: "Projects", count: 4 }, { type: "cell", sheet: "Projects", a1: "F5", value: "virtual://drive/folders/virtual-folder-p103" }] }] }, explanation: "Drive does not stop duplicate names, so the code must look up first.", prevention: "Keep an existing project folder in the test data (sample dataset)." },
    { id: "d3", title: "Two Design folders", scenario: "Someone typed \"02 Design / Drafts\" with spaces in Folder Templates, and a recent edit simplified how paths are read. New projects now have two folders that both look like 02 Design.", start: "sample", ops: [{ op: "setCell", sheet: "Folder Templates", a1: "B3", value: "02 Design / Drafts" }], patches: [{ file: "Code.gs", find: "    const path = String(r[cols.Path]).split(\"/\").map(p => p.trim()).filter(Boolean).join(\"/\");", replace: "    const path = String(r[cols.Path]).trim();" }], expected: "One 02 Design folder holding Drafts and Final.", actual: "Ran without an error, but P-101 has two folders that look like 02 Design.", symptoms: ["Only the path typed with spaces is affected", "One of the two folders has a trailing space in its name", "Drafts is inside the wrong one"], objective: "Find why one path creates a second, almost identical folder.", hints: ["Look at Folder Templates!B3 character by character.", "How is each level of the path cleaned?", "Compare \"02 Design \" and \"02 Design\"."], cause: { question: "What is the cause?", options: ["The levels of the path are no longer trimmed, so \"02 Design \" (with a space) is a different name", "Drive renamed the folder", "buildTree() sorts wrongly", "The template has two rows"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "createProjectFolders", expect: [{ type: "folderCount", parent: P101, count: 3 }, { type: "folderExists", folder: P101 + " / 02 Design / Drafts" }] }] }, explanation: "Folder names are compared exactly, spaces included. Clean every level of every path once, where it is read.", prevention: "The unit test \"template paths are grouped and trimmed\" uses a path with spaces (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script look for a folder by name before creating it?", options: ["Drive allows duplicate names, so creating blindly makes a second folder on every run", "createFolder() fails if the name exists", "To find the README", "To sort folders"], answer: 0, explain: "Look up, then create only if missing.", misconception: "Drive does not enforce unique names.", codeRef: "h4", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the folder structure kept in a sheet?", options: ["Changing the structure needs no code change and every new project follows it", "Sheets are faster than code", "Drive requires it", "To hide it"], answer: 0, explain: "Configuration as data.", misconception: "Hard-coded folder lists drift from what people want.", codeRef: "h1", concept: "Configuration" },
    { id: "q3", category: "method", type: "mc", q: "What does folder.getFoldersByName(\"Final\").hasNext() tell you?", options: ["Whether the folder has a subfolder named Final", "How many folders exist", "Whether Final is empty", "The Final folder's ID"], answer: 0, explain: "An iterator with no items means no match.", misconception: "It searches only direct subfolders.", codeRef: "h4", concept: "Iterators" },
    { id: "q4", category: "method", type: "mc", q: "Which call creates the README?", options: ["folder.createFile(\"README.txt\", text, MimeType.PLAIN_TEXT)", "DocumentApp.create(\"README\")", "folder.addFile(\"README.txt\")", "DriveApp.newFile()"], answer: 0, explain: "Folder.createFile(name, content, mimeType).", misconception: "A text file is not a Google Doc.", codeRef: "h5", concept: "Files" },
    { id: "q5", category: "prediction", type: "predict", q: "What does buildTree([\"X/Y\", \"X/Z\"]) return?", answer: "[\"X\", \"X/Y\", \"X/Z\"]", accept: ["[\"X\", \"X/Y\", \"X/Z\"]", "X, X/Y, X/Z", "[X, X/Y, X/Z]", "X,X/Y,X/Z"], explain: "The shared parent X appears once.", misconception: "Parents are added automatically.", codeRef: "h3", concept: "Sets" },
    { id: "q6", category: "prediction", type: "predict", q: "How many subfolders are created when the sample is run a second time?", answer: "0", accept: ["0", "zero", "none"], explain: "Every row is done or invalid.", misconception: "Reruns are safe by design.", codeRef: "h5", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "error", q: "Two folders named P-103 Office Move appear after a run. What do you check first?", options: ["That the code reuses the folder getFoldersByName() found", "The template", "The README", "The time zone"], answer: 0, explain: "Investigation 2.", misconception: "Duplicates come from the code, not Drive.", codeRef: "h5", concept: "Duplicates" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the folder URL written back to the sheet?", options: ["It records that the row is done, so the next run skips it, and gives people a link", "Drive needs it", "To validate the code", "To create the README"], answer: 0, explain: "The sheet is the record of work done.", misconception: "Status alone does not give a link.", codeRef: "h5", concept: "Write-back" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the pattern for codes like P-123: /^P-\\d{____}$/", answer: "3", accept: ["3"], explain: "\\d{3} is exactly three digits.", misconception: "^ and $ make the whole text match.", codeRef: "h2", concept: "Regular expressions" },
    { id: "q10", category: "transfer", type: "short", q: "What else could you create from a template described in a sheet?", answer: "Class folders for each course, a set of documents for each new employee, calendar events for each project phase, Gmail labels for each client.", rubric: ["Names a repeated structure", "Says what the template lists", "Says how reruns stay safe"], explain: "Templates plus reuse work for many resources.", misconception: "Every created resource needs a look-up first.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Project folder creator", focus: "how template paths become nested folders and how existing folders are reused",
    planVars: { STRUCTURE: "Admin, Design (Drafts, Final) and Delivery folders" },
    planTask: "I want a Google Apps Script that creates {{STRUCTURE}} for every new project in a sheet, reusing folders that already exist.",
    modifyVars: { FEATURES: "A folder description with the client; several paths per cell; a check that codes are unique" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "A richer folder creator", modifyWhen: "When projects need more structure or checks.",
    symptom: "Every run creates a second folder for projects that already have one",
    constraints: "Never delete, rename, move or share folders; reuse existing folders by name; write the URL back",
  }),
  tests: [
    { id: "t1", name: "Projects after a run", kind: "local", dataset: "sample", run: "createProjectFolders", expect: [{ type: "sheetValues", sheet: "Projects", values: AFTER }], explain: "Created, linked, invalid and untouched rows." },
    { id: "t2", name: "New projects get the full structure", kind: "local", dataset: "sample", run: "createProjectFolders", expect: [{ type: "folderCount", parent: P101, count: 3 }, { type: "folderExists", folder: P101 + " / 02 Design / Final" }, { type: "folderExists", folder: "Projects / P-102 Spring Campaign / Assets / Images" }, { type: "fileCount", folder: P101, count: 1 }], explain: "Template paths and a README." },
    { id: "t3", name: "An existing project folder is reused", kind: "local", dataset: "sample", run: "createProjectFolders", expect: [{ type: "folderCount", parent: "Projects", count: 4 }, { type: "folderCount", parent: "Projects / P-103 Office Move", count: 3 }], explain: "No duplicates; only missing subfolders are added." },
    { id: "t4", name: "Log counts", kind: "local", dataset: "sample", run: "createProjectFolders", expect: [{ type: "log", equals: LOG }], explain: "Created, linked, invalid, other and subfolders." },
    { id: "t5", name: "A missing template column stops the run", kind: "local", dataset: "invalid", run: "createProjectFolders", expect: [{ type: "throws", message: "Missing column in Folder Templates: Path" }, { type: "driveUnchanged" }], explain: "Fail fast, before Drive is changed." },
    { id: "t6", name: "Running twice creates nothing new", kind: "local", dataset: "sample", runs: ["createProjectFolders", "createProjectFolders"], expect: [{ type: "log", equals: "Created 0, linked 0, invalid 0, not ready or done 7 · 0 subfolders created" }, { type: "folderCount", parent: "Projects", count: 4 }, { type: "fileCount", folder: P101, count: 1 }], explain: "URLs mark rows as done." },
    { id: "t7", name: "Larger data: slashes, empty names and spaces", kind: "local", dataset: "larger", run: "createProjectFolders", expect: [{ type: "folderExists", folder: "P-106 Brand - Logo Refresh", parent: "Projects" }, { type: "cell", sheet: "Projects", a1: "E10", value: "Invalid: project name is empty" }, { type: "folderExists", folder: "Projects / P-108 Training Days / 03 Delivery" }], explain: "Names are cleaned and templates trimmed." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupProjectFolders", "setupProjectFolders"], expect: [{ type: "return", value: "skipped" }, { type: "folderExists", folder: "Projects" }, { type: "rowCount", sheet: "Folder Templates", rows: 9 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: links open the folders", kind: "manual", manual: "Install the script, run setupProjectFolders and createProjectFolders. Click the Folder URL for P-101 and confirm the folder opens with 01 Admin, 02 Design (Drafts, Final), 03 Delivery and README.txt. Run again and confirm Drive shows no second P-101 folder.", explain: "Links and real folders can only be checked in Drive." },
  ],
  extension: {
    title: "Starter documents per folder",
    brief: "Let the template also list documents to copy into specific subfolders, such as a Brief template into 01 Admin.",
    requirements: ["A Template Files sheet with Template, Folder Path and Source File ID.", "Each source file is copied with makeCopy() into its folder, named with the project code.", "Copies are not made twice when the run is repeated.", "Missing source files are reported in Status, not thrown."],
    acceptance: ["P-101 gets one copy of the brief in 01 Admin.", "A second run adds no copies.", "All existing tests still pass."],
    hints: ["Reuse ensurePath_() and return the deepest folder.", "Look for the copy by name with getFilesByName().", "Wrap getFileById() in try/catch."],
  },
  reflection: ["Which folder structure does your team recreate most often?", "Who should be allowed to change the template?", "What should happen to existing projects when the template changes?", "How would you name projects so they sort well in Drive?", "Which rows would you want to validate more strictly?"],
  reliability: {
    runTwice: "Rows with a Folder URL are skipped and existing folders are reused, so a second run creates nothing.",
    missingData: "Missing sheets or columns stop the run before Drive is changed; invalid rows get a reason in Status.",
    serviceFails: "If Drive fails halfway, the row has no URL yet; the next run reuses what was created and adds the rest.",
    permissions: "Spreadsheets and full Drive access, because folders and README files are created. Nothing is deleted, renamed or shared.",
    resources: "Creates project folders, subfolders and README.txt files inside the Projects root. Writes Status, Folder URL and Created.",
    recovery: "Fix the row and set Status back to Ready; existing folders are reused.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupProjectFolders() once: it creates a Projects folder in My Drive and the Projects and Folder Templates sheets with two example projects. The folder ID is saved in Script Properties.",
    run: "createProjectFolders",
    verify: "P-101 shows Created with a Folder URL; the folder contains 01 Admin, 02 Design (Drafts, Final), 03 Delivery and README.txt.",
    troubleshoot: [
      { problem: "Invalid: unknown template", fix: "Check spelling and capitals; template names must match Folder Templates exactly." },
      { problem: "A project is skipped", fix: "Status must be exactly Ready and Folder URL must be empty." },
    ],
    reset: "Delete the practice project folders in Drive yourself and clear Status, Folder URL and Created.",
  }),
  recording: {
    hook: "In this lesson we'll build a project folder creator in Google Apps Script that gives every new project the same folders, and never creates the same folder twice.",
    objectives: ["Describe folders as data", "Validate before creating", "Create nested folders", "Reuse what exists"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Every project, a different structure.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Projects and templates", show: "Projects sheet.", click: "Data tab → Projects", type: "", highlight: "", explain: "Seven rows, three Ready.", expected: "The Projects sheet.", action: { tab: "data", sheet: "Projects" } },
      { title: "Templates as paths", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "One path per row.", expected: "parseTemplates highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Validation", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Reject before creating.", expected: "validateProject highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: which rows will get folders?", expected: "One step per project.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Nested folders", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Find or create, then step in.", expected: "ensurePath_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run it", show: "Drive and Docs tab.", click: "Run Application", type: "", highlight: "", explain: "Two created, one linked.", expected: "New folders in the tree.", action: { tab: "run", run: "createProjectFolders", sheet: "@drive" } },
      { title: "Change the template", show: "Experiment 3.", click: "Experiments → Add a folder to the template", type: "", highlight: "", explain: "One row changes every new project.", expected: "04 Invoices appears.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Two Design folders", type: "", highlight: "h1", explain: "A trailing space makes a new name.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → A richer folder creator", type: "", highlight: "", explain: "Descriptions and unique codes.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a folder creator that makes every project look the same and is safe to run any time. Next, we'll make file names consistent too.",
    optional: "Show the larger dataset: a slash in a project name.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupProjectFolders and complete the authorization.", "Show the Projects and Folder Templates sheets.", "Run createProjectFolders.", "Click P-101's Folder URL and show the structure in Drive.", "Set P-102 to Ready and run again.", "Show that P-101 was not created twice.", "Open README.txt."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Create Standard Project Folders in Google Drive from a Sheet",
    alt: "Automate Google Drive Folder Structures with Apps Script",
    thumbnail: "A sheet of projects next to identical folder trees, text \"Same folders, every project\".",
    chapters: ["Folders by hand", "Templates as paths", "Validation", "Parents before children", "Find or create", "Reusing a folder", "The README", "Writing the URL back", "Debug a trailing space", "Extend with AI"],
  },
  officialReferences: [
    { label: "Folder.createFolder()", url: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
    { label: "Folder.getFoldersByName()", url: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
    { label: "Folder.createFile(name, content, mimeType)", url: "https://developers.google.com/apps-script/reference/drive/folder#createFile(String,String,String)" },
  ],
  glossary: [
    ["Folder template", "A named list of folder paths that every new project gets."],
    ["Path", "Folder names joined by /, such as 02 Design/Drafts."],
    ["Root folder", "The folder every project folder is created in."],
    ["Idempotent", "Safe to run again: a second run changes nothing."],
    ["Link (reuse)", "Using a folder that already exists instead of creating another."],
    ["Write-back", "Recording the result of a run in the sheet that drove it."],
    ["README", "A short text file that explains what a folder is for."],
  ],
};
