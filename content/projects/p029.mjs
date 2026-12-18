// Project 29 — Shared File and Permission Audit Reporter. Authored lesson content.
// Source code lives in collections/03-drive-applications/project-029-shared-file-permission-audit/.
import fs from "node:fs";
import { driveInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/03-drive-applications/project-029-shared-file-permission-audit/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p029 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const AUDIT_FN = between(SRC, "function auditSharing() {", "\n}\n");
const STAGE2 = swap(SRC, AUDIT_FN, `function auditSharing() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readAuditSettings(readTable_(ss, AUDIT_CONFIG.settingsSheet));
  const root = DriveApp.getFolderById(requireProperty_(AUDIT_CONFIG.folderProperty));
  listFiles_(root).forEach(({ file }) => {
    const info = sharingInfo_(file);
    console.log(file.getName() + ": " + info.access + " " + info.permission + " · editors " + (info.canSeeSharing ? info.editors.length : "not visible"));
  });
  console.log("Domain " + settings.domain);
}
`);
const STAGE3 = swap(SRC, between(SRC, "  const peopleRows = [", "  peopleSheet.getRange(1, 1, peopleRows.length, 4).setValues(peopleRows);\n"), "");

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const R = "virtual-folder-client", F = "virtual-folder-finance", P = "virtual-folder-partners";
const FOLDERS = [
  { id: R, name: "Client Work", created: "2025-01-10T15:00:00Z" },
  { id: F, name: "Finance", parent: R, created: "2025-01-10T15:00:00Z" },
  { id: P, name: "Partners", parent: R, created: "2025-01-10T15:00:00Z" },
];
const FILES = [
  { id: "virtual-file-prices", name: "Price list.xlsx", parent: R, mimeType: XLSX, size: 20480, access: "ANYONE_WITH_LINK", permission: "EDIT" },
  { id: "virtual-file-web", name: "Website copy", parent: R, doc: "! Website", access: "ANYONE", permission: "VIEW" },
  { id: "virtual-file-team", name: "Team notes", parent: R, doc: "! Notes", access: "DOMAIN_WITH_LINK", permission: "VIEW", editors: ["anna@example.com"] },
  { id: "virtual-file-logo", name: "Logo.png", parent: R, mimeType: "image/png", size: 15360 },
  { id: "virtual-file-budget", name: "Budget 2026", parent: F, table: [["Month", "Amount"]], editors: ["anna@example.com", "ben@example.com", "chris@example.com", "dana@example.com", "eli@example.com", "fay@example.com"] },
  { id: "virtual-file-contract", name: "Northwind contract.pdf", parent: F, mimeType: "application/pdf", size: 312480, editors: ["anna@example.com"], viewers: ["buyer@northwind.com"] },
  { id: "virtual-file-mock", name: "Design mockups", parent: P, mimeType: "application/pdf", size: 900000, editors: ["studio@freelance.dev"], viewers: ["buyer@northwind.com"] },
  { id: "virtual-file-brief", name: "Lakeside brief", parent: P, doc: "! Brief", owner: "partner@lakeside.com", editors: ["learner2@lakeside.com"], viewers: ["learner@example.com"], mine: "view", access: "PRIVATE" },
  { id: "virtual-file-shared", name: "Shared drive handbook", parent: P, doc: "! Handbook", owner: null, editors: ["anna@example.com"] },
];
const DRIVE = { folders: FOLDERS, files: FILES };
const LARGER_DRIVE = { folders: FOLDERS.concat([{ id: "virtual-folder-old", name: "Old", parent: F, created: "2024-01-10T15:00:00Z" }]), files: FILES.concat([
  { id: "virtual-file-form", name: "Survey results", parent: R, table: [["Q", "A"]], access: "ANYONE_WITH_LINK", permission: "COMMENT" },
  { id: "virtual-file-caps", name: "Payroll 2024.xlsx", parent: "virtual-folder-old", mimeType: XLSX, size: 30000, editors: ["Anna@Example.COM"], viewers: ["accountant@books.ca"] },
  { id: "virtual-file-dom", name: "Holiday schedule", parent: R, doc: "! Holidays", access: "DOMAIN", permission: "EDIT" },
]) };
const SETTINGS = [["Setting", "Value"], ["Company Domain", "example.com"], ["Max Editors", 5]];
const AH = ["File", "Folder", "Owner", "Link Sharing", "Link Permission", "Editors", "Viewers", "Outside People", "Risk", "Findings", "Link", "ID"];
const ME = "learner@example.com";
const AUDIT = [AH,
  ["Price list.xlsx", "Client Work", ME, "ANYONE_WITH_LINK", "EDIT", "", "", "", "High", "Anyone with the link can edit", "virtual://drive/virtual-file-prices", "virtual-file-prices"],
  ["Website copy", "Client Work", ME, "ANYONE", "VIEW", "", "", "", "High", "Public on the web", "virtual://docs/virtual-file-web", "virtual-file-web"],
  ["Design mockups", "Client Work / Partners", ME, "PRIVATE", "", "studio@freelance.dev", "buyer@northwind.com", "studio@freelance.dev, buyer@northwind.com", "Medium", "1 editor(s) outside example.com · 1 viewer(s) outside example.com", "virtual://drive/virtual-file-mock", "virtual-file-mock"],
  ["Northwind contract.pdf", "Client Work / Finance", ME, "PRIVATE", "", "anna@example.com", "buyer@northwind.com", "buyer@northwind.com", "Medium", "1 viewer(s) outside example.com", "virtual://drive/virtual-file-contract", "virtual-file-contract"],
  ["Budget 2026", "Client Work / Finance", ME, "PRIVATE", "", "anna@example.com, ben@example.com, chris@example.com, dana@example.com, eli@example.com, fay@example.com", "", "", "Low", "6 editors (more than 5)", "virtual://drive/virtual-file-budget", "virtual-file-budget"],
  ["Lakeside brief", "Client Work / Partners", "partner@lakeside.com", "PRIVATE", "", "(not visible)", "(not visible)", "", "Low", "Owned outside example.com · Editors and viewers not visible: you can only view this file", "virtual://docs/virtual-file-brief", "virtual-file-brief"],
  ["Logo.png", "Client Work", ME, "PRIVATE", "", "", "", "", "OK", "", "virtual://drive/virtual-file-logo", "virtual-file-logo"],
  ["Shared drive handbook", "Client Work / Partners", "(shared drive)", "PRIVATE", "", "anna@example.com", "", "", "OK", "", "virtual://docs/virtual-file-shared", "virtual-file-shared"],
  ["Team notes", "Client Work", ME, "DOMAIN_WITH_LINK", "VIEW", "anna@example.com", "", "", "OK", "", "virtual://docs/virtual-file-team", "virtual-file-team"]];
const PEOPLE = [["Email", "Access", "Files", "File Names"], ["buyer@northwind.com", "View", 2, "Northwind contract.pdf, Design mockups"], ["studio@freelance.dev", "Edit", 1, "Design mockups"]];
const AUDIT_LOG = "Audited 9 files: 2 high, 2 medium, 2 low, 3 OK · 2 people outside example.com. Nothing was changed.";
const ds = (label, sheets, drive = DRIVE, props = { AUDIT_FOLDER_ID: R }) => ({ label, sheets, props, drive });
const riskOf = (name, risk) => ({ type: "js", expr: "vals('Sharing Audit').some(r => r[0] === '" + name + "' && r[8] === '" + risk + "')", expected: name + " is " + risk });
const HISTORY_FN = `
  const history = ss.getSheetByName("Audit History") || ss.insertSheet("Audit History");
  if (history.getLastRow() === 0) history.appendRow(["Date", "Files", "High", "Medium", "Low", "OK"]);
  history.appendRow([new Date(), rows.length, count("High"), count("Medium"), count("Low"), count("OK")]);
`;
const TRACE_FILES = JSON.stringify(FILES.map(f => [f.name, f.access || "PRIVATE", f.permission || "NONE", f.mine === "view" ? null : (f.editors || []), f.mine === "view" ? null : (f.viewers || []), f.owner === undefined ? ME : f.owner]));

export default {
  number: 29,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Find out who can open the files in a folder: link sharing, editors, viewers and people outside your company domain, with a risk level and plain reasons for each file and a list of every outside person. Read-only, and honest about what Drive does not show you.",
  problem: "Files get shared with a link \"just for a minute\", a freelancer keeps edit access after the project, a contract is visible to a customer's whole team. Nobody can see all of this in Drive at once, so risky sharing stays in place for months.",
  audience: "Team leads, office managers and anyone responsible for client or finance folders who needs to review sharing regularly.",
  value: "A sortable sharing report with reasons people can act on, produced with read-only access, changing nothing.",
  preview: "With the sample data the audit reads 9 files in Client Work. Price list.xlsx is High because anyone with the link can edit it, and Website copy is public on the web. Design mockups and the Northwind contract are Medium because people outside example.com can open them. Lakeside brief is owned by a partner and you can only view it, so Drive does not reveal its editors; the report says (not visible) instead of pretending it is private. People Outside lists buyer@northwind.com with access to two files.",
  prerequisites: ["Project 25 (read-only Drive reports)."],
  services: ["DriveApp", "SpreadsheetApp", "PropertiesService", "Session"],
  learningObjectives: [
    "Read link sharing with getSharingAccess() and getSharingPermission().",
    "List editors and viewers and find people outside the company domain.",
    "Respect the executing user's permissions and report what Drive does not reveal.",
    "Rate risk from rules kept in one pure function with plain reasons.",
    "Group findings by person to see who outside the company can open what.",
    "Ask only for read-only scopes in the manifest.",
  ],
  concepts: {
    js: [
      { name: "Closures", text: "raise() updates the level and findings of one assessment." },
      { name: "Math.min()", text: "The most serious finding decides the risk." },
      { name: "Map of objects", text: "Each outside email collects its files and highest access." },
      { name: "Destructuring", text: "forEach(({ file, path }) => …) takes the two values from each item." },
      { name: "Array.prototype.filter()", text: "Counts editors and viewers outside the domain." },
    ],
    services: [
      { name: "File", text: "getOwner(), getEditors(), getViewers(), getSharingAccess(), getSharingPermission()." },
      { name: "User", text: "getEmail() for each owner, editor and viewer." },
      { name: "Session", text: "getEffectiveUser() tells whose permissions the script runs with." },
    ],
    classes: [
      { name: "DriveApp.Access", text: "ANYONE, ANYONE_WITH_LINK, DOMAIN, DOMAIN_WITH_LINK or PRIVATE." },
      { name: "DriveApp.Permission", text: "VIEW, COMMENT, EDIT and others, for link sharing." },
    ],
    methods: [
      { name: "File.getSharingAccess()", returns: "Access", params: "none", text: "Which class of people besides explicit users can open the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getSharingAccess()" },
      { name: "File.getSharingPermission()", returns: "Permission", params: "none", text: "What those people can do.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getSharingPermission()" },
      { name: "File.getEditors()", returns: "User[]", params: "none", text: "Editors; empty if you cannot edit the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getEditors()" },
      { name: "File.getViewers()", returns: "User[]", params: "none", text: "Viewers and commenters; empty if you cannot edit the file.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#getViewers()" },
      { name: "Session.getEffectiveUser()", returns: "User", params: "none", text: "The user whose authority the script runs under.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getEffectiveUser()" },
    ],
    mistakes: [
      "Reading empty editor lists as \"nobody else has access\" when you only have view access.",
      "Ignoring link sharing because the editor list looks short.",
      "Comparing domains with different capital letters.",
      "Changing sharing automatically from an audit script.",
      "Asking for full Drive access when the audit only reads.",
    ],
    limitations: [
      "Drive only reveals editors and viewers to people who can edit the file; those files are marked (not visible).",
      "Groups appear as one email address; their members are not listed.",
      "Shared drive permissions and inherited folder access are not analyzed.",
      "The report is a snapshot; run it again after changes.",
    ],
  },
  requirements: [
    "Read Audit Settings (Company Domain, Max Editors) and stop with a message for a domain that does not look like example.com or a Max Editors below 1.",
    "For every file below AUDIT_FOLDER_ID, report owner, link sharing and permission, editors, viewers and people outside the domain.",
    "Rate risk: High for public or link-edit, Medium for other link sharing or outside people, Low for outside owners, more editors than allowed, or hidden details; give every reason.",
    "Mark editors and viewers (not visible) when the person running the audit is neither owner nor editor.",
    "Write People Outside with each outside email, their highest access and the files.",
    "Never change sharing or any file; ask only for read-only Drive access.",
  ],
  entry: "auditSharing",
  functions: [
    { name: "auditSharing", label: "Audit sharing", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupAudit", label: "Create Audit Settings if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Sharing information, risk rules, outside people and reports" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for settings, risk rules and outside people" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Audit Settings with your domain" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: read-only Drive, current spreadsheet and email scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Audit Settings",
  outputSheet: "Sharing Audit",
  datasets: {
    sample: ds("Sample (9 files with link, outside and hidden sharing)", { "Audit Settings": SETTINGS }),
    larger: ds("Larger (commenters by link, capital letters in a domain, domain sharing)", { "Audit Settings": SETTINGS }, LARGER_DRIVE),
    invalid: ds("Invalid Audit Settings (Company Domain is \"our company\")", { "Audit Settings": SETTINGS.map(r => r[0] === "Company Domain" ? ["Company Domain", "our company"] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Sharing Audit", dataset: "sample", run: "auditSharing", table: AUDIT, expect: [{ type: "sheetValues", sheet: "Sharing Audit", values: AUDIT }] },
    { label: "People Outside", dataset: "sample", run: "auditSharing", table: PEOPLE, expect: [{ type: "sheetValues", sheet: "People Outside", values: PEOPLE }] },
    { label: "Execution log", dataset: "sample", run: "auditSharing", text: AUDIT_LOG, expect: [{ type: "log", equals: AUDIT_LOG }] },
  ],
  config: {
    sheets: ["Audit Settings (Company Domain, Max Editors)", "Sharing Audit (one row per file, highest risk first)", "People Outside (one row per outside email)"],
    values: [{ key: "Company Domain", value: "example.com", note: "email domain of your organization" }, { key: "Max Editors", value: "5", note: "more editors than this is a Low finding" }, { key: "AUDIT_CONFIG.maxFiles", value: "2000", note: "files read before the audit stops" }],
    scriptProperties: [{ key: "AUDIT_FOLDER_ID", value: "folder to audit", note: "set to My Drive by setupAudit(); change it to a smaller folder" }],
    folderIds: [{ key: "AUDIT_FOLDER_ID", note: "the folder and all its subfolders" }],
    api: "None. DriveApp and Session are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Settings", kind: "data", highlight: "h1", input: "Audit Settings", output: "{ domain, maxEditors }", methods: ["getValues()"], text: "Domain checked.", errors: "Audit Settings: Company Domain must look like example.com." },
      { id: "read", label: "Read sharing", kind: "data", highlight: "h2", input: "Each file", output: "Owner, access, editors, viewers, visible?", methods: ["getSharingAccess()", "getEditors()"], text: "Respects your permissions.", errors: "" },
      { id: "assess", label: "Assess", kind: "validate", highlight: "h3", input: "Sharing info, settings", output: "Risk and findings", methods: ["Math.min()"], text: "Rules in one function.", errors: "" },
      { id: "outside", label: "Outside people", kind: "process", highlight: "h4", input: "Editors, viewers, domain", output: "Outside emails with access", methods: ["filter()"], text: "Capitals ignored.", errors: "" },
      { id: "report", label: "Report", kind: "output", highlight: "h5", input: "Rows, people", output: "Sharing Audit, People Outside", methods: ["setValues()"], text: "Read-only snapshot.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Settings with a real domain", file: "Code.gs", start: "function readAuditSettings(values) {", end: "  return { domain: domain, maxEditors: maxEditors };",
      explain: "The domain is trimmed, lower-cased and a leading @ removed, then checked with a pattern: letters, digits and hyphens with at least one dot. Max Editors defaults to 10 and must be at least 1.",
      why: "Every outside-person finding depends on the domain; a wrong domain would flag everyone.",
      input: "Company Domain \"@Example.com\"", output: "{ domain: \"example.com\", maxEditors: 3 }",
      methods: ["String.prototype.replace()", "RegExp.prototype.test()"], concepts: ["validation", "normalization"],
      risks: "Accepting \"our company\" would make every editor look like an outsider (investigation 1).",
      modify: "Allow several domains separated by commas." },
    { id: "h2", title: "Respect what you are allowed to see", file: "Code.gs", start: "function sharingInfo_(file) {", end: "    canSeeSharing: !owner || ownerEmail === me || editors.indexOf(me) >= 0",
      explain: "The owner, link access, link permission, editors and viewers are read from the file. getEditors() and getViewers() return empty lists when the person running the script cannot edit the file, so canSeeSharing records whether the lists can be trusted: the runner owns the file, is an editor, or the file is in a shared drive.",
      why: "An empty list can mean \"nobody\" or \"you are not allowed to know\"; the report must not confuse them.",
      input: "Lakeside brief, owned by partner@lakeside.com, you are a viewer", output: "{ editors: [], viewers: [], canSeeSharing: false }",
      methods: ["File.getEditors()", "File.getSharingAccess()", "Session.getEffectiveUser()"], concepts: ["permissions", "honest reporting"],
      risks: "Without canSeeSharing the brief looks private (investigation 2).",
      modify: "Add a column with the runner's own access: Owner, Editor or Viewer." },
    { id: "h3", title: "Risk rules in one place", file: "Code.gs", start: "function assessSharing(info, settings) {", end: "  return { risk: RISK_ORDER[level], findings: findings };",
      explain: "level starts at OK (3). Each rule that applies adds a reason and lowers the level with Math.min, so the most serious reason decides: public on the web or link-edit is High; other link sharing and outside editors or viewers are Medium; an outside owner, too many editors or hidden details are Low.",
      why: "People act faster on \"Anyone with the link can edit\" than on a score.",
      input: "Design mockups: an outside editor and an outside viewer", output: "{ risk: \"Medium\", findings: [\"1 editor(s) outside example.com\", \"1 viewer(s) outside example.com\"] }",
      methods: ["Math.min()", "Array.prototype.filter()"], concepts: ["rules", "explainability"],
      risks: "Assigning instead of taking the minimum would let a later Low reason hide an earlier High one.",
      modify: "Flag personal Gmail accounts (exercise 3)." },
    { id: "h4", title: "Who is outside", file: "Code.gs", start: "function outsidePeople(info, domain) {", end: "  info.viewers.forEach(v => { if (domainOf(v) !== domain) people.push({ email: v, access: \"View\" }); });",
      explain: "Editors and then viewers are checked; anyone whose email domain, in lower case, is not the company domain is outside, with Edit or View access.",
      why: "Outside access is the most common reason to review a file.",
      input: "editors studio@freelance.dev, viewers buyer@northwind.com", output: "[{ studio@freelance.dev, Edit }, { buyer@northwind.com, View }]",
      methods: ["Array.prototype.forEach()", "String.prototype.split()"], concepts: ["filtering", "normalization"],
      risks: "Skipping viewers would hide customers who can read contracts (investigation 3).",
      modify: "Treat subdomains such as eu.example.com as inside." },
    { id: "h5", title: "Everyone outside, in one list", file: "Code.gs", start: "    people.forEach(p => {", end: "      outside.set(p.email, entry);",
      explain: "Each outside person is kept in a Map by email with the files they can open and their highest access: one Edit anywhere makes the entry Edit. The Map becomes People Outside, sorted by email.",
      why: "When a contract ends, the question is \"what can this person still open?\".",
      input: "buyer@northwind.com on two files", output: "[buyer@northwind.com, View, 2, \"Northwind contract.pdf, Design mockups\"]",
      methods: ["Map.prototype.get()", "Map.prototype.set()", "Array.from()"], concepts: ["grouping", "pivoting"],
      risks: "Listing people per file only makes it hard to remove one person everywhere.",
      modify: "Add the folders as well as the files." },
  ],
  buildSteps: [
    { title: "Look at the folder", action: "Open Audit Settings and the Drive and Docs tab, and read the owner, link and editor lines of each file.", control: "Data tab", data: "Domain example.com, Max Editors 5, 9 files in 3 folders.", expected: "Which file can you only view?", explain: "Lakeside brief, owned by a partner.", checkpoint: { label: "Settings and files are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Audit Settings", rows: 3 }, { type: "fileCount", folder: "Client Work / Partners", count: 3 }] } },
    { title: "Read the sharing", action: "Write readAuditSettings(), listFiles_() and sharingInfo_(), and log each file's sharing. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Price list.xlsx: ANYONE_WITH_LINK EDIT; Lakeside brief: editors not visible.", explain: "Read only, and honest about hidden lists.", checkpoint: { label: "Sharing is read", cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "log", includes: ["Price list.xlsx: ANYONE_WITH_LINK EDIT · editors 0", "Lakeside brief: PRIVATE NONE · editors not visible", "Budget 2026: PRIVATE NONE · editors 6"] }] }, { dataset: "invalid", run: "auditSharing", expect: [{ type: "throws", message: "Audit Settings: Company Domain must look like example.com." }] }] } },
    { title: "Assess and report", action: "Write outsidePeople() and assessSharing(), and write Sharing Audit highest risk first. Click Check Step.", control: "Check Step", code: STAGE3, expected: "2 High, 2 Medium, 2 Low, 3 OK.", explain: "Every risk comes with reasons.", checkpoint: { label: "The audit is written", cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "Sharing Audit", values: AUDIT }, { type: "driveUnchanged" }] }] } },
    { title: "People outside", action: "Collect outside people in a Map and write People Outside. Click Check Step.", control: "Check Step", code: "@solution", expected: "buyer@northwind.com (2 files) and studio@freelance.dev (Edit).", explain: "One list per person.", checkpoint: { label: "Outside people are listed", cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "People Outside", values: PEOPLE }, { type: "log", equals: AUDIT_LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const files = ${TRACE_FILES};
  const domain = String(((sheets["Audit Settings"] || []).find(r => r[0] === "Company Domain") || [])[1] || "example.com").toLowerCase();
  const steps = [{ label: "Domain", detail: domain, state: "" }];
  files.forEach(f => {
    const reasons = [];
    if (f[1] === "ANYONE") reasons.push("public on the web (High)");
    if (f[1] === "ANYONE_WITH_LINK") reasons.push("anyone with the link can " + f[2].toLowerCase() + (f[2] === "EDIT" ? " (High)" : " (Medium)"));
    if (f[3] === null) reasons.push("editors not visible: you can only view it (Low)");
    else f[3].concat(f[4]).forEach(e => { if (e.split("@").pop().toLowerCase() !== domain) reasons.push(e + " is outside (Medium)"); });
    if (f[5] && f[5].split("@").pop() !== domain) reasons.push("owned by " + f[5] + " (Low)");
    steps.push({ label: f[0], detail: reasons.length ? reasons.join(" · ") : "nothing to review", state: f[1] });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Turn off link editing", start: "sample", predict: { question: "Change Price list.xlsx's link sharing to view only. What is its risk?", choices: ["Medium", "High", "OK"], answer: "Medium" }, change: "Set the file's link permission to VIEW in Drive.", ops: [{ op: "patchItem", id: "virtual-file-prices", set: { permission: "VIEW" } }], run: "auditSharing", expected: "Anyone with the link can view: Medium.", expect: [riskOf("Price list.xlsx", "Medium")], explain: "Link viewing is still worth a look, but it is not link editing." },
    { id: "e2", title: "Allow more editors", start: "sample", predict: { question: "Set Max Editors to 10. What is Budget 2026's risk?", choices: ["OK", "Low", "Medium"], answer: "OK" }, change: "Set Audit Settings!B3 to 10.", ops: [{ op: "setCell", sheet: "Audit Settings", a1: "B3", value: 10 }], run: "auditSharing", expected: "Budget 2026 has no findings.", expect: [riskOf("Budget 2026", "OK")], explain: "The limit is a setting, not a rule in code." },
    { id: "e3", title: "A new outside editor", start: "sample", predict: { question: "Someone adds temp.helper@gmail.com as an editor of Team notes. How many people are outside?", choices: ["3", "2", "4"], answer: "3" }, change: "Add an editor to Team notes in Drive.", ops: [{ op: "patchItem", id: "virtual-file-team", set: { editors: ["anna@example.com", "temp.helper@gmail.com"] } }], run: "auditSharing", expected: "Team notes becomes Medium; People Outside has 3 rows.", expect: [riskOf("Team notes", "Medium"), { type: "rowCount", sheet: "People Outside", rows: 4 }], explain: "Each run reads sharing again from Drive." },
    { id: "e4", title: "You become an editor", start: "sample", predict: { question: "The partner makes you an editor of Lakeside brief. What does the audit show now?", choices: ["Its editors, and Medium because learner2@lakeside.com is outside", "Still (not visible)", "OK"], answer: "Its editors, and Medium because learner2@lakeside.com is outside" }, change: "Give learner@example.com edit access to the brief.", ops: [{ op: "patchItem", id: "virtual-file-brief", set: { mine: "edit", editors: ["learner@example.com", "learner2@lakeside.com"], viewers: [] } }], run: "auditSharing", expected: "The hidden lists become visible.", expect: [riskOf("Lakeside brief", "Medium"), { type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Lakeside brief' && r[5] === 'learner@example.com, learner2@lakeside.com')", expected: "editors listed" }], explain: "What you can see depends on your own access." },
    { id: "e5", title: "Unpublish the website copy", start: "sample", predict: { question: "Make Website copy private. How many High files are left?", choices: ["1", "0", "2"], answer: "1" }, change: "Set the file's link sharing to PRIVATE.", ops: [{ op: "patchItem", id: "virtual-file-web", set: { access: "PRIVATE", permission: "NONE" } }], run: "auditSharing", expected: "Only Price list.xlsx is High.", expect: [{ type: "log", includes: "Audited 9 files: 1 high" }], explain: "Fixing sharing happens in Drive by a person; the audit confirms it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the audit", objective: "Follow the risk rules with the sample data.", instructions: "Use the trace, the audit and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count High rows.", "Look at the Lakeside brief row.", "Which File method returns ANYONE_WITH_LINK?"], verify: { answers: [{ q: "How many files are High risk in the sample?", accept: ["2", "two"] }, { q: "Why are Lakeside brief's editors not shown?", accept: ["you can only view it", "you can only view this file", "view only", "you are only a viewer", "no edit access", "you cannot edit it", "only view access"] }, { q: "Which File method tells you about link sharing?", accept: ["getSharingAccess", "getSharingAccess()", "file.getSharingAccess"] }] }, solution: { text: "2; you can only view it, and Drive returns empty lists to viewers; File.getSharingAccess()." }, explanation: "Hidden is not the same as private." },
    { id: "x2", kind: "modify", title: "Rename the report", objective: "Change a configuration value.", instructions: "Write the report to a sheet called Sharing Report.", starter: { dataset: "sample", code: "solution" }, expected: "A Sharing Report sheet with 10 rows.", hints: ["Look in AUDIT_CONFIG.", "sheet holds the name.", "The old sheet is left as it is."], verify: { cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "rowCount", sheet: "Sharing Report", rows: 10 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  sheet: \"Sharing Audit\",", replace: "  sheet: \"Sharing Report\"," }] }, explanation: "Names in one config object are easy to change." },
    { id: "x3", kind: "build", title: "Personal accounts", objective: "Add a risk rule.", instructions: "Add a Medium finding \"N personal Gmail account(s)\" for outside people with @gmail.com or @googlemail.com addresses.", starter: { dataset: "sample", code: "solution" }, expected: "With sam@gmail.com as a viewer, Team notes says 1 personal Gmail account(s).", hints: ["Use the people list in assessSharing().", "Test the email with a regular expression.", "raise(1, …)."], verify: { cases: [{ dataset: "sample", ops: [{ op: "patchItem", id: "virtual-file-team", set: { viewers: ["sam@gmail.com"] } }], run: "auditSharing", expect: [{ type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Team notes' && String(r[9]).indexOf('1 personal Gmail account(s)') >= 0)", expected: "personal account finding" }] }, { dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "Sharing Audit", values: AUDIT, label: "The sample audit is unchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (info.owner && domainOf(info.owner) !== settings.domain)", replace: "  const personal = people.filter(p => /@(gmail|googlemail)\\.com$/i.test(p.email)).length;\n  if (personal) raise(1, personal + \" personal Gmail account(s)\");\n  if (info.owner && domainOf(info.owner) !== settings.domain)" }] }, explanation: "Rules live in one function, so a new rule is a few lines." },
    { id: "x4", kind: "test", title: "Test capital letters", objective: "Protect outsidePeople() with a unit test.", instructions: "Add a test: an editor Anna@Example.COM is not outside example.com. Verify runs your tests on the real code and on a version that compares domains with capitals.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the outside people test.", "Use info({ editors: [\"Anna@Example.COM\"] }).", "Expect []."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return String(email).split(\"@\").pop().toLowerCase();", replace: "  return String(email).split(\"@\").pop();" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches case-sensitive domains" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"domain link sharing alone is OK\"", replace: "    test_(\"capital letters in a domain are still inside\", () => {\n      assertEqual_(outsidePeople(info({ editors: [\"Anna@Example.COM\"] }), \"example.com\"), []);\n    }),\n    test_(\"domain link sharing alone is OK\"" }] }, explanation: "Email domains are not case-sensitive; the larger dataset has one in capitals." },
    { id: "x5", kind: "extend", title: "Audit history", objective: "Track sharing over time.", instructions: "After each audit, append Date, Files, High, Medium, Low and OK to an Audit History sheet.", starter: { dataset: "sample", code: "solution" }, expected: "Two audits give a header and two rows.", hints: ["Create the sheet and header once.", "appendRow() adds the totals.", "count() already exists."], verify: { cases: [{ dataset: "sample", runs: ["auditSharing", "auditSharing"], expect: [{ type: "rowCount", sheet: "Audit History", rows: 3 }, { type: "cell", sheet: "Audit History", a1: "C2", value: 2 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  console.log(\"Audited \" + rows.length", replace: HISTORY_FN + "  console.log(\"Audited \" + rows.length" }] }, explanation: "A falling High count shows the clean-up is working." },
  ],
  investigations: [
    { id: "d1", title: "The audit will not start", scenario: "A colleague typed the company name instead of its domain into Audit Settings.", start: "invalid", expected: "An audit of 9 files.", actual: "Error: Audit Settings: Company Domain must look like example.com.", symptoms: ["Nothing is written", "The error names a setting", "Drive is unchanged"], objective: "Find the setting that is not accepted.", hints: ["Read the error.", "Look at Audit Settings!B2.", "A domain is the part after @."], cause: { question: "What is the cause?", options: ["Company Domain is \"our company\", not an email domain", "The folder is missing", "Max Editors is too low", "Drive is read-only"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Audit Settings", a1: "B2", value: "example.com" }] }, verify: { cases: [{ useCurrentState: true, run: "auditSharing", expect: [{ type: "log", equals: AUDIT_LOG }] }] }, explanation: "The domain decides who is outside, so it is checked first.", prevention: "setupAudit() fills in the domain from your own email." },
    { id: "d2", title: "The partner's brief looks private", scenario: "After a \"simplification\", Lakeside brief shows no editors and no viewers, as if nobody else could open it.", start: "sample", patches: [{ file: "Code.gs", find: "    canSeeSharing: !owner || ownerEmail === me || editors.indexOf(me) >= 0", replace: "    canSeeSharing: true" }], expected: "Lakeside brief shows (not visible) and a Low finding.", actual: "Ran without an error, but Lakeside brief shows empty Editors and Viewers and only \"Owned outside example.com\".", symptoms: ["Only files you can view are affected", "Your own files are fine", "The partner surely shared it with others"], objective: "Find why hidden lists look empty.", hints: ["What does getEditors() return to a viewer?", "Read sharingInfo_().", "When can the lists be trusted?"], cause: { question: "What is the cause?", options: ["The audit no longer checks whether you may see the lists, so Drive's empty lists for viewers look like no sharing", "The partner removed everyone", "The domain is wrong", "getViewers() is broken"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Lakeside brief' && r[5] === '(not visible)')", expected: "(not visible) shown" }] }] }, explanation: "Respecting permissions means saying what you cannot see.", prevention: "Keep a view-only file in the test data, like Lakeside brief." },
    { id: "d3", title: "The customer has disappeared", scenario: "After a change to outsidePeople(), People Outside no longer lists buyer@northwind.com, and the Northwind contract is OK.", start: "sample", patches: [{ file: "Code.gs", find: "  info.viewers.forEach(v => { if (domainOf(v) !== domain) people.push({ email: v, access: \"View\" }); });\n", replace: "" }], expected: "buyer@northwind.com can view 2 files.", actual: "Ran without an error, but People Outside has only studio@freelance.dev and the contract has no findings.", symptoms: ["Outside editors are still found", "Outside viewers are missing", "Link sharing is still found"], objective: "Find why viewers are not checked.", hints: ["Who is buyer@northwind.com on the contract?", "Read outsidePeople().", "Are viewers looked at?"], cause: { question: "What is the cause?", options: ["outsidePeople() no longer checks viewers", "The buyer was removed", "The domain is wrong", "The contract is private"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "People Outside", values: PEOPLE }] }] }, explanation: "Reading is access too; a viewer can download a contract.", prevention: "The outside people test in Tests.gs includes a viewer." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the audit never change sharing?", options: ["People must decide; an audit that unshares could cut off customers or colleagues", "Apps Script cannot change sharing", "It is slower", "Drive forbids it"], answer: 0, explain: "Report, then a person acts.", misconception: "Read-only scopes also make the script safer to run.", codeRef: "h3", concept: "Safety" },
    { id: "q2", category: "concept", type: "mc", q: "What does (not visible) mean in the Editors column?", options: ["You can only view the file, so Drive does not reveal its editors", "Nobody else can edit", "The file is in the trash", "The script failed"], answer: 0, explain: "Respect the executing user's permissions.", misconception: "Empty is not private.", codeRef: "h2", concept: "Permissions" },
    { id: "q3", category: "method", type: "mc", q: "What does getSharingAccess() return for a file anyone with the link can open?", options: ["ANYONE_WITH_LINK", "ANYONE", "PRIVATE", "EDIT"], answer: 0, explain: "EDIT comes from getSharingPermission().", misconception: "Access says who; permission says what.", codeRef: "h2", concept: "Sharing" },
    { id: "q4", category: "method", type: "mc", q: "What does getEditors() return when the person running the script is a viewer?", options: ["An empty array", "The editors", "An error", "Only the owner"], answer: 0, explain: "Documented behaviour.", misconception: "That is why canSeeSharing exists.", codeRef: "h2", concept: "Visibility" },
    { id: "q5", category: "prediction", type: "predict", q: "A private file has one viewer, client@other.org, and 2 editors in example.com. What is its risk?", answer: "Medium", accept: ["Medium", "medium"], explain: "An outside viewer.", misconception: "Viewers count.", codeRef: "h3", concept: "Rules" },
    { id: "q6", category: "prediction", type: "predict", q: "A file is ANYONE_WITH_LINK with COMMENT. What finding text does assessSharing() give?", answer: "Anyone with the link can comment", accept: ["Anyone with the link can comment"], explain: "The permission is lower-cased into the text.", misconception: "Only EDIT is High.", codeRef: "h3", concept: "Rules" },
    { id: "q7", category: "debugging", type: "error", q: "Every editor in your company is reported as outside. What do you check first?", options: ["Company Domain in Audit Settings", "Max Editors", "The folder ID", "The scopes"], answer: 0, explain: "The domain decides who is inside.", misconception: "A typo in the domain flags everyone.", codeRef: "h1", concept: "Settings" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does appsscript.json list drive.readonly?", options: ["The audit only reads, so it should ask only for read access", "Sharing needs it", "It is faster", "It is the default"], answer: 0, explain: "Least privilege.", misconception: "Users trust a script that asks for less.", codeRef: "h2", concept: "Scopes" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the High rule: if (info.access === \"ANYONE_WITH_LINK\" && info.permission === \"____\")", answer: "EDIT", accept: ["EDIT"], explain: "Link editing is High.", misconception: "Permission values are upper case.", codeRef: "h3", concept: "Enums" },
    { id: "q10", category: "transfer", type: "short", q: "What else would you audit read-only and report with reasons?", answer: "Calendar events shared publicly, Google Groups with outside members, forms that accept anonymous responses, sheets with protected ranges, apps with broad scopes.", rubric: ["Names the resource", "Names one risky setting", "Says who acts on the report"], explain: "Read, rate with reasons, report.", misconception: "Audits inform people; they do not act for them.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Sharing audit", focus: "how link sharing, outside people and hidden lists turn into risk levels with reasons",
    planVars: { FOLDER: "our client folders" },
    planTask: "I want a read-only Google Apps Script that reports who can open the files in {{FOLDER}}: link sharing, editors, viewers and people outside our domain, with a risk level and reasons.",
    modifyVars: { FEATURES: "Personal Gmail accounts; several company domains; an Audit History sheet" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More audit rules", modifyWhen: "When the audit should catch more cases.",
    symptom: "A file I can only view shows no editors and looks private",
    constraints: "Read-only Drive scopes; never change sharing; report (not visible) when Drive hides editors and viewers; give a reason for every risk",
  }),
  tests: [
    { id: "t1", name: "The sharing audit is written", kind: "local", dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "Sharing Audit", values: AUDIT }], explain: "Risk, reasons, highest first." },
    { id: "t2", name: "Outside people are listed once each", kind: "local", dataset: "sample", run: "auditSharing", expect: [{ type: "sheetValues", sheet: "People Outside", values: PEOPLE }, { type: "log", equals: AUDIT_LOG }], explain: "Grouped by person." },
    { id: "t3", name: "The audit never changes Drive", kind: "local", dataset: "sample", run: "auditSharing", expect: [{ type: "driveUnchanged" }], explain: "Read-only." },
    { id: "t4", name: "Hidden sharing details are reported, not guessed", kind: "local", dataset: "sample", run: "auditSharing", expect: [{ type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Lakeside brief' && r[5] === '(not visible)' && r[6] === '(not visible)' && r[8] === 'Low')", expected: "(not visible), Low" }], explain: "Respects the executing user's permissions." },
    { id: "t5", name: "An invalid domain stops the audit", kind: "local", dataset: "invalid", run: "auditSharing", expect: [{ type: "throws", message: "Audit Settings: Company Domain must look like example.com." }], explain: "Fail fast." },
    { id: "t6", name: "Link editing and public files are High", kind: "local", dataset: "sample", run: "auditSharing", expect: [riskOf("Price list.xlsx", "High"), riskOf("Website copy", "High"), riskOf("Team notes", "OK")], explain: "Domain sharing is internal." },
    { id: "t7", name: "Larger data: link comments, capitals, domain sharing", kind: "local", dataset: "larger", run: "auditSharing", expect: [{ type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Survey results' && r[8] === 'Medium' && r[9] === 'Anyone with the link can comment')", expected: "link commenting is Medium" }, { type: "js", expr: "vals('Sharing Audit').some(r => r[0] === 'Payroll 2024.xlsx' && r[7] === 'accountant@books.ca')", expected: "Anna@Example.COM is inside" }, riskOf("Holiday schedule", "OK")], explain: "Edge cases." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "Setup fills in the domain once", kind: "local", dataset: "empty", runs: ["setupAudit", "setupAudit"], expect: [{ type: "return", value: "skipped" }, { type: "cell", sheet: "Audit Settings", a1: "B2", value: "example.com" }, { type: "prop", key: "AUDIT_FOLDER_ID", value: "root" }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Drive: read-only and accurate", kind: "manual", manual: "Install the script with the provided appsscript.json, point AUDIT_FOLDER_ID at a folder you know, run auditSharing and read the authorization screen (read-only Drive). Compare three rows with each file's Share dialog in Drive, including one file someone else owns.", explain: "Real sharing can only be checked in Drive." },
  ],
  extension: {
    title: "A monthly sharing review email draft",
    brief: "Create a Gmail draft (not a sent email) for the folder owner listing High and Medium files once a month.",
    requirements: ["A time-driven trigger created once by a setup function.", "GmailApp.createDraft() with the findings; never send.", "Only High and Medium rows.", "The audit itself stays read-only for Drive."],
    acceptance: ["A draft appears in Gmail Drafts with the High files first.", "Running setup twice leaves one trigger.", "All existing tests still pass."],
    hints: ["GmailApp.createDraft(recipient, subject, body).", "ScriptApp.getProjectTriggers() before creating one.", "Build the body from the Sharing Audit rows."],
  },
  reflection: ["Which High file in your Drive would you fix first?", "Who decides whether an outside person keeps access?", "How often should sharing be reviewed?", "Which files do you own that others can only view?", "What should the team do when a project with a client ends?"],
  reliability: {
    runTwice: "Each run clears and rewrites the two report sheets, so the result is the same until sharing changes.",
    missingData: "A missing settings sheet, folder property, invalid domain or Max Editors stops the run with a message.",
    serviceFails: "An unknown folder ID stops the run with No item with the given ID; a very large folder stops at maxFiles.",
    permissions: "Read-only Drive, current spreadsheet and your email address (to know which files you may fully see), declared in appsscript.json.",
    resources: "Reads Drive. Writes Sharing Audit and People Outside in this spreadsheet only.",
    recovery: "Nothing in Drive changes; delete the two report sheets to start over.",
  },
  install: driveInstall({
    readOnly: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (replace the editor's copy so read-only scopes are used)"],
    data: "Run setupAudit() once: it creates Audit Settings with your email domain and points AUDIT_FOLDER_ID at My Drive. Change the property to a smaller folder (the ID after /folders/ in its URL) to audit just that folder.",
    resourceIds: "AUDIT_FOLDER_ID is set by setupAudit() to My Drive; use a small test folder first.",
    run: "auditSharing",
    verify: "Sharing Audit lists your files with link sharing, editors and viewers; files someone else owns and you can only view show (not visible).",
    troubleshoot: [
      { problem: "Every editor is listed under Outside People", fix: "Company Domain in Audit Settings does not match your email domain." },
      { problem: "Exceeded maximum execution time", fix: "The folder is large; point AUDIT_FOLDER_ID at a subfolder or lower AUDIT_CONFIG.maxFiles." },
    ],
    reset: "Delete the Sharing Audit and People Outside sheets. Nothing in Drive was changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a sharing audit in Google Apps Script that shows who can open every file in a folder, rates the risk with plain reasons, and changes nothing.",
    objectives: ["Read link sharing, editors and viewers", "Respect what you may see", "Rate risk with reasons", "List everyone outside the company"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Who can open these files?", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The folder", show: "Drive and Docs tab.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "Owner, link and editor lines.", expected: "Client Work.", action: { tab: "run", sheet: "@drive" } },
      { title: "Settings", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "The domain decides inside and outside.", expected: "readAuditSettings highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "What you may see", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Empty lists for viewers.", expected: "sharingInfo_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Risk rules", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Reasons, most serious wins.", expected: "assessSharing highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Run", show: "Run tab.", click: "Function menu → Audit sharing → Run", type: "", highlight: "h3", explain: "Two High, two Medium.", expected: "Sharing Audit.", action: { tab: "run", run: "auditSharing", sheet: "Sharing Audit" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: which file is Low only because you cannot see it?", expected: "One step per file.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "People outside", show: "People Outside.", click: "Run tab → People Outside", type: "", highlight: "h5", explain: "One row per person.", expected: "Two people.", action: { tab: "run", sheet: "People Outside" } },
      { title: "Become an editor", show: "Experiment 4.", click: "Experiments → You become an editor", type: "", highlight: "h2", explain: "Visibility follows your access.", expected: "Lists appear.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → The partner's brief looks private", type: "", highlight: "h2", explain: "Hidden is not private.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More audit rules", type: "", highlight: "", explain: "Gmail accounts and history.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a read-only sharing audit that explains every risk and respects what you are allowed to see. Next, we'll combine everything from this collection into one Drive management system.",
    optional: "Show the larger dataset: a domain written in capitals.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.", "Run setupAudit.", "Set AUDIT_FOLDER_ID to a test folder in Project Settings.", "Run auditSharing and read the read-only authorization screen.", "Show Sharing Audit and People Outside.", "Open one High file's Share dialog in Drive.", "Change its link sharing by hand.", "Run auditSharing again and show the new risk."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Audit Google Drive Sharing and Permissions",
    alt: "Find Publicly Shared and Externally Shared Drive Files with Apps Script",
    thumbnail: "A folder with red, amber and green sharing badges, text \"Who can open this?\".",
    chapters: ["Who can open these files?", "Settings and the domain", "Link sharing", "Editors and viewers", "What Drive hides from viewers", "Risk rules with reasons", "People outside", "Read-only scopes", "Debug a hidden list", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.getSharingAccess()", url: "https://developers.google.com/apps-script/reference/drive/file#getSharingAccess()" },
    { label: "File.getEditors()", url: "https://developers.google.com/apps-script/reference/drive/file#getEditors()" },
    { label: "DriveApp.Access", url: "https://developers.google.com/apps-script/reference/drive/access" },
  ],
  glossary: [
    ["Link sharing", "Access for everyone who has the link, or everyone in a domain or on the web."],
    ["Editor", "A person who can change a file and, by default, share it."],
    ["Viewer", "A person who can open and read a file."],
    ["Outside person", "Someone whose email is not in the company domain."],
    ["Least privilege", "Asking only for the access a task needs."],
    ["Effective user", "The account whose permissions the script runs with."],
    ["Finding", "One reason a file should be reviewed."],
  ],
};
