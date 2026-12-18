// Project 36 — Email Attachment Processing Workflow. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-036-email-attachment-processing/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-036-email-attachment-processing/solution/Code.gs", import.meta.url), "utf8");
const S_SAVE = "  // Step 4: check the row again and save the attachment, or say why not.\n  return { status: \"Skipped: not written yet\" };";
const S_MATCH = "  // Step 3: the first rule whose types include ext and whose Name Contains is in the name.\n  return null;";
const S_NAME = "  // Step 3: the received day (yyyy-MM-dd), a space, then the file name.\n  return String(name);";
const STAGE2 = stubFunctions(SRC, { matchRule: S_MATCH, saveAsName: S_NAME, saveOne_: S_SAVE });
const STAGE3 = stubFunctions(SRC, { saveOne_: S_SAVE });

const ME = "learner@example.com";
const PDF = "application/pdf";
const TH = [
  { id: "fin-0301", labels: ["Finance"], messages: [{ from: "receipts@cityparking.example", to: ME, subject: "Parking receipt", date: "2026-03-01T14:00:00Z", body: "Receipt attached.", attachments: [{ name: "receipt-0301.pdf", mimeType: PDF, text: "City Parking receipt 0301 total 12.00", size: 22528 }] }] },
  { id: "fin-3301", labels: ["Finance"], messages: [{ from: "Northwind Billing <billing@northwind.example>", to: ME, subject: "Invoice INV-3301", date: "2026-03-12T15:00:00Z", body: "Please find the invoice attached.", attachments: [{ name: "Invoice-INV-3301.pdf", mimeType: PDF, text: "Northwind invoice INV-3301 total 1,250.00", size: 49152 }] }] },
  { id: "fin-park", labels: ["Finance"], messages: [{ from: "receipts@cityparking.example", to: ME, subject: "Your parking receipt", date: "2026-03-13T13:30:00Z", body: "Thanks for parking with us.", attachments: [{ name: "receipt-0313.png", mimeType: "image/png", text: "(image) City Parking receipt 0313 total 9.50", size: 122880 }] }] },
  { id: "fin-contract", labels: ["Finance"], messages: [{ from: "Lakeside Legal <legal@lakeside.example>", to: ME, subject: "Signed contract", date: "2026-03-14T16:00:00Z", body: "The signed contract is attached.", attachments: [{ name: "Contract-Lakeside-signed.pdf", mimeType: PDF, text: "Service contract Lakeside, signed by both parties", size: 307200 }, { name: "logo.png", mimeType: "image/png", text: "(image) Lakeside logo", size: 8192 }] }] },
  { id: "fin-resent", labels: ["Finance"], messages: [{ from: "Northwind Billing <billing@northwind.example>", to: ME, subject: "Invoice INV-3301 (resent)", date: "2026-03-15T14:00:00Z", body: "Sending again in case it was missed.", attachments: [{ name: "Invoice-INV-3301.pdf", mimeType: PDF, text: "Northwind invoice INV-3301 total 1,250.00", size: 49152 }] }] },
  { id: "fin-report", labels: ["Finance"], messages: [{ from: "Media Team <media@example.com>", to: ME, subject: "Annual report draft", date: "2026-03-15T18:00:00Z", body: "Big file, sorry.", attachments: [{ name: "Annual-report-draft.pdf", mimeType: PDF, text: "Annual report draft with photos", size: 26214400 }] }] },
  { id: "chat", labels: [], messages: [{ from: "friend@example.net", to: ME, subject: "Photos", date: "2026-03-15T20:00:00Z", body: "Holiday photos.", attachments: [{ name: "beach.jpg", mimeType: "image/jpeg", text: "(image) beach", size: 204800 }] }] },
];
const FIN = "virtual-folder-finance";
const DRIVE = { folders: [{ id: FIN, name: "Finance" }, { id: "virtual-folder-invoices", name: "Invoices", parent: FIN }, { id: "virtual-folder-receipts", name: "Receipts", parent: FIN }, { id: "virtual-folder-contracts", name: "Contracts", parent: FIN }, { id: "virtual-folder-documents", name: "Documents", parent: FIN }],
  files: [{ id: "virtual-file-receipt-0301", name: "2026-03-01 receipt-0301.pdf", parent: "virtual-folder-receipts", mimeType: PDF, text: "City Parking receipt 0301 total 12.00", size: 22528 }] };
const S = [["Setting", "Value"], ["Search", "has:attachment label:Finance"], ["Allowed Types", "pdf, png, jpg, csv, xlsx"], ["Max Size MB", 10]];
const R = [["Types", "Name Contains", "Folder ID"], ["pdf", "invoice", "virtual-folder-invoices"], ["pdf, png, jpg", "receipt", "virtual-folder-receipts"], ["pdf", "contract", "virtual-folder-contracts"], ["pdf", "", "virtual-folder-documents"]];
const LOG = [["Saved At", "File", "Folder", "File ID", "Message ID", "Hash"], ["2026-03-02", "2026-03-01 receipt-0301.pdf", "Receipts", "virtual-file-receipt-0301", "fin-0301-m1", "084c024d911dca45d87f83c615df57c9095b7a41"]];
const PLAN = [["Approve?", "Received", "From", "File", "Size KB", "Folder", "Folder ID", "Save As", "Status", "Message ID", "Part", "Hash"],
  ["", "2026-03-01", "receipts@cityparking.example", "receipt-0301.pdf", 22, "Receipts", "virtual-folder-receipts", "2026-03-01 receipt-0301.pdf", "Skipped: already saved on 2026-03-02", "fin-0301-m1", 1, "084c024d911dca45d87f83c615df57c9095b7a41"],
  ["Yes", "2026-03-12", "billing@northwind.example", "Invoice-INV-3301.pdf", 48, "Invoices", "virtual-folder-invoices", "2026-03-12 Invoice-INV-3301.pdf", "Proposed", "fin-3301-m1", 1, "9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe"],
  ["", "2026-03-13", "receipts@cityparking.example", "receipt-0313.png", 120, "Receipts", "virtual-folder-receipts", "2026-03-13 receipt-0313.png", "Proposed", "fin-park-m1", 1, "d736b392ead4d18813b2cb9753e3e5d9918e0462"],
  ["Yes", "2026-03-14", "legal@lakeside.example", "Contract-Lakeside-signed.pdf", 300, "Contracts", "virtual-folder-contracts", "2026-03-14 Contract-Lakeside-signed.pdf", "Proposed", "fin-contract-m1", 1, "7186099b3fcfbdcf8453362c79947dc77f1fd407"],
  ["", "2026-03-14", "legal@lakeside.example", "logo.png", 8, "", "", "", "Skipped: no matching rule", "fin-contract-m1", 2, "cf098151256e7cf78d42f4b517795c480f4db280"],
  ["", "2026-03-15", "billing@northwind.example", "Invoice-INV-3301.pdf", 48, "Invoices", "virtual-folder-invoices", "2026-03-15 Invoice-INV-3301.pdf", "Skipped: same file as Invoice-INV-3301.pdf above", "fin-resent-m1", 1, "9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe"],
  ["", "2026-03-15", "media@example.com", "Annual-report-draft.pdf", 25600, "Documents", "virtual-folder-documents", "2026-03-15 Annual-report-draft.pdf", "Skipped: larger than 10 MB", "fin-report-m1", 1, "c5348ee4a8621493f26321425b34da3dd6f473aa"]];
const MORE_TH = TH.concat([
  { id: "fin-statement", labels: ["Finance"], messages: [{ from: "Bank <statements@bank.example>", to: ME, subject: "March statement", date: "2026-03-15T12:00:00Z", body: "Your statement.", attachments: [{ name: "statement.march.2026.PDF", mimeType: PDF, text: "Statement March 2026", size: 61440 }, { name: "terms.htm", mimeType: "text/html", text: "<p>Terms</p>", size: 4096 }] }] },
  { id: "fin-thread", labels: ["Finance"], messages: [{ from: "Northwind Billing <billing@northwind.example>", to: ME, subject: "Receipts for March", date: "2026-03-10T15:00:00Z", body: "First receipt.", attachments: [{ name: "receipt-A.jpg", mimeType: "image/jpeg", text: "(image) receipt A", size: 51200 }] }, { from: ME, to: "billing@northwind.example", subject: "Re: Receipts for March", date: "2026-03-10T16:00:00Z", body: "Thanks, and the second?" }, { from: "Northwind Billing <billing@northwind.example>", to: ME, subject: "Re: Receipts for March", date: "2026-03-11T15:00:00Z", body: "Here it is.", attachments: [{ name: "receipt-B.jpg", mimeType: "image/jpeg", text: "(image) receipt B", size: 51200 }] }] },
]);
const ds = (label, sheets, threads = TH, drive = DRIVE) => ({ label, sheets, gmail: { labels: ["Finance"], threads }, drive });
const BASE = { "Attachment Settings": S, "Attachment Rules": R, "Attachment Log": LOG, "Attachment Plan": PLAN };
const PLAN_LOG = "Proposed 3 attachment(s) to save; 4 skipped. Set Approve? to Yes, then run Save approved. Nothing was saved yet.";
const SAVE_LOG = "Saved 2 attachment(s) to Drive; 1 waiting for approval; 0 skipped. Nothing was deleted and Gmail was not changed.";
const FILES = [["File", "Size KB"]].concat(PLAN.slice(1).map(r => [r[3], r[4]]));
const STATUS = [["Status"]].concat(PLAN.slice(1).map(r => [r[8]]));
const TARGET = [["Folder", "Folder ID", "Save As", "Status"]].concat(PLAN.slice(1).map(r => r.slice(5, 9)));
const MENU = ["Plan attachments→planAttachments", "Save approved to Drive→saveApprovedAttachments"];
const set = (a1, value) => ({ op: "setCell", sheet: "Attachment Settings", a1, value });
const rule = (a1, value) => ({ op: "setCell", sheet: "Attachment Rules", a1, value });
const plan = (a1, value) => ({ op: "setCell", sheet: "Attachment Plan", a1, value });
const pv = (file, col) => `vals('Attachment Plan').find(r => r[3] === '${file}')[${col}]`;
const BY_FOLDER_FN = `/** Logs how many files Attachment Log has saved into each folder. */
function savedByFolder() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ATTACH_CONFIG.logSheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.forEach(r => { counts[r[2]] = (counts[r[2]] || 0) + 1; });
  const parts = Object.keys(counts).sort().map(k => k + " " + counts[k]);
  console.log("Saved files by folder: " + (parts.join(", ") || "none"));
  return counts;
}`;
const TRACE_P = JSON.stringify(PLAN.slice(1).map(r => [r[3], r[4], r[5], r[8]]));

export default {
  number: 36,
  difficulty: "Intermediate",
  learningMinutes: 65,
  quickVideoMinutes: 10,
  completeVideoMinutes: 24,
  description: "An attachment filing assistant: every attachment in matching emails is listed in a plan with its size, a target Drive folder from simple rules and a dated file name, or the reason it is skipped (wrong type, too large, already saved, a duplicate, no rule). Only rows you approve are saved to Drive, each is logged with its SHA-1 hash, and the same file is never saved twice.",
  problem: "Invoices, receipts and signed contracts arrive as attachments and stay in Gmail. Someone downloads them by hand once a month, renames them, forgets a few, and saves the same invoice twice when a supplier resends it.",
  audience: "Bookkeepers, office managers, freelancers and anyone who files documents that arrive by email.",
  value: "Every attachment has a clear decision: saved to the right folder with a sortable name, or skipped with a reason, and nothing reaches Drive without your approval.",
  preview: "With the sample data the plan lists seven attachments from six Finance emails. The Northwind invoice, the parking receipt and the Lakeside contract are proposed for Invoices, Receipts and Contracts. The March 1 receipt was saved before, the resent invoice is the same file, the logo matches no rule and the 25 MB report is too large. Yesterday you approved the invoice and the contract, so saving files those two and leaves the receipt waiting.",
  prerequisites: ["Project 22 (plan, approve, apply in Drive).", "Project 33 (reading messages)."],
  services: ["GmailApp", "DriveApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "List attachments with GmailMessage.getAttachments() and skip inline images.",
    "Choose a Drive folder with ordered rules on file type and name.",
    "Recognise the same file with GmailAttachment.getHash().",
    "Skip files by type, size, history and duplicates, and say why.",
    "Save approved attachments with Folder.createFile() and a dated name.",
    "Re-check every approved row before saving: message, content, folder and name.",
  ],
  concepts: {
    js: [
      { name: "String.prototype.lastIndexOf()", text: "The extension is what follows the last dot." },
      { name: "Lookup objects", text: "seen[hash] and saved[hash] catch duplicates." },
      { name: "Sorting with two keys", text: "By date, then by attachment number." },
      { name: "try…catch", text: "A missing folder or message becomes a status, not a crash." },
      { name: "Array.prototype.find()", text: "The first matching rule." },
    ],
    services: [
      { name: "GmailMessage.getAttachments()", text: "The files attached to one message." },
      { name: "GmailAttachment.getHash()", text: "A SHA-1 hash of the content: equal hashes, equal files." },
      { name: "DriveApp.getFolderById()", text: "Opens a rule's folder." },
      { name: "Folder.createFile(blob)", text: "Saves a copy of the attachment." },
    ],
    classes: [
      { name: "Plan row", text: "Approve?, Received, From, File, Size KB, Folder, Folder ID, Save As, Status, Message ID, Part, Hash." },
      { name: "GmailAttachment", text: "A Blob with a name, size, content type and hash." },
    ],
    methods: [
      { name: "GmailMessage.getAttachments(options)", returns: "GmailAttachment[]", params: "Object", text: "Attachments; includeInlineImages: false leaves out pictures inside the message.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getAttachments(Object)" },
      { name: "GmailAttachment.getHash()", returns: "String", params: "", text: "The SHA-1 content hash.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-attachment#getHash()" },
      { name: "GmailAttachment.getSize()", returns: "Integer", params: "", text: "The size in bytes.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-attachment#getSize()" },
      { name: "Folder.createFile(blob)", returns: "File", params: "BlobSource", text: "Creates a file in the folder from a blob.", context: "Any (needs Drive authorization)", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
    ],
    mistakes: [
      "Saving every attachment, including logos and signatures.",
      "Recognising duplicates by file name instead of content.",
      "Saving straight from the search without a plan and approval.",
      "Trusting a plan row without checking the attachment is still the same.",
      "Overwriting or duplicating a file that already has the name in the folder.",
    ],
    limitations: [
      "Files larger than Max Size MB are skipped; Apps Script also limits blob sizes.",
      "Inline images are left out; forwarded messages attached as .eml are treated like any other file type.",
      "The plan sheet is rewritten each time; approvals are kept by Message ID and part.",
      "Rules match on extension and name only, not on file content.",
    ],
  },
  requirements: [
    "Attachment Settings: Search, Allowed Types and Max Size MB.",
    "Attachment Rules: Types, Name Contains (optional) and Folder ID; the first matching rule wins; an unknown folder stops the plan.",
    "planAttachments(): one row per attachment, oldest first, with Proposed or Skipped: reason; earlier approvals are kept.",
    "saveApprovedAttachments(): save only Proposed rows marked Yes, after checking the message, hash, folder and name; log every saved file.",
    "Never send, delete, move or share anything; Gmail is only read.",
  ],
  entry: "planAttachments",
  functions: [
    { name: "planAttachments", label: "Plan attachments (saves nothing)", file: "Code.gs" },
    { name: "saveApprovedAttachments", label: "Save the approved rows to Drive", file: "Code.gs" },
    { name: "onOpen", label: "Add the Attachments menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupAttachments", label: "Create the sheets and practice folders", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Plan, checks and saving approved attachments" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for types, rules, names and settings" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and a practice folder with subfolders" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the three scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Attachment Plan",
  outputSheet: "Attachment Plan",
  datasets: {
    sample: ds("Sample (6 Finance emails, 7 attachments, yesterday's plan with 2 approvals)", BASE),
    larger: ds("Larger (a file name with several dots, an .htm file, a thread with attachments in two messages)", BASE, MORE_TH),
    invalid: ds("Invalid rules (a folder ID that does not exist)", Object.assign({}, BASE, { "Attachment Rules": R.map((r, i) => i === 2 ? [r[0], r[1], "virtual-folder-old-receipts"] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Attachment Plan after planAttachments (columns F–I)", dataset: "sample", run: "planAttachments", table: TARGET, expect: [{ type: "sheetValues", sheet: "Attachment Plan", range: "F1:I8", values: TARGET }] },
    { label: "Execution log of saveApprovedAttachments", dataset: "sample", run: "saveApprovedAttachments", text: SAVE_LOG, expect: [{ type: "log", equals: SAVE_LOG }] },
  ],
  config: {
    sheets: ["Attachment Plan (rewritten by each plan; set Approve? to Yes here)", "Attachment Log (one row per saved file, with its hash)", "Attachment Settings (Search, Allowed Types, Max Size MB)", "Attachment Rules (Types, Name Contains, Folder ID; first match wins)"],
    values: [{ key: "Search", value: "has:attachment label:Finance", note: "any Gmail search" }, { key: "Allowed Types", value: "pdf, png, jpg, csv, xlsx", note: "extensions, with or without a dot" }, { key: "Max Size MB", value: "10", note: "larger attachments are skipped" }],
    scriptProperties: [],
    folderIds: [{ key: "Folder ID column in Attachment Rules", note: "one Drive folder per rule (Invoices, Receipts, Contracts, Documents); the simulator uses fictional IDs and setupAttachments creates real practice folders and fills in their IDs" }],
    api: "None. GmailApp, DriveApp, SpreadsheetApp and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "list", label: "List attachments", kind: "data", highlight: "h1", input: "Search", output: "Every attachment, oldest first", methods: ["GmailApp.search()", "getAttachments()"], text: "Inline images are left out.", errors: "Attachment Settings: Search is empty." },
      { id: "check", label: "Skip with a reason", kind: "validate", highlight: "h2", input: "Type, size, hash", output: "Proposed or Skipped: …", methods: ["getHash()", "getSize()"], text: "The first reason that applies.", errors: "" },
      { id: "rule", label: "Choose a folder", kind: "process", highlight: "h3", input: "Extension, name, rules", output: "Folder, Save As", methods: ["DriveApp.getFolderById()"], text: "First matching rule.", errors: "Attachment Rules row N: folder … was not found" },
      { id: "approve", label: "Approval", kind: "validate", highlight: "h4", input: "Approve? = Yes", output: "Rows to save", methods: ["toLowerCase()"], text: "Nothing is saved without Yes.", errors: "Run Plan attachments first." },
      { id: "save", label: "Check again and save", kind: "output", highlight: "h5", input: "Approved row", output: "A file in Drive and a log row", methods: ["Folder.createFile()", "getFilesByName()"], text: "Message, hash, folder and name are checked again.", errors: "Skipped: name exists in folder" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Every attachment, oldest first", file: "Code.gs", start: "  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {", end: "  items.sort((a, b) => a.msg.getDate() - b.msg.getDate() || a.part - b.part);",
      explain: "Each matching thread is opened message by message, and every attachment is collected with its message and its position (part 1, 2, …). includeInlineImages: false leaves out pictures that are part of the message body, such as signatures. The list is sorted by date, then by part.",
      why: "One row per attachment, in the order they arrived, makes the plan easy to read and gives each attachment a stable key: Message ID plus part.",
      input: "6 Finance threads", output: "7 attachments, from receipt-0301.pdf to Annual-report-draft.pdf",
      methods: ["GmailThread.getMessages()", "GmailMessage.getAttachments()"], concepts: ["flattening", "stable keys"],
      risks: "Reading only the first message misses attachments sent later in the same thread (larger dataset).",
      modify: "Also include inline images when they are receipts." },
    { id: "h2", title: "Skip with a reason", file: "Code.gs", start: "    let status = \"Proposed\";", end: "    else if (!rule) status = \"Skipped: no matching rule\";",
      explain: "The checks run in order and the first one that applies decides: a type that is not allowed, a file larger than Max Size MB, a hash already in Attachment Log, a hash seen earlier in this plan, or no matching rule. Anything else is Proposed.",
      why: "A plan that says why something is skipped can be trusted and corrected; a silent filter cannot.",
      input: "The resent Invoice-INV-3301.pdf", output: "Skipped: same file as Invoice-INV-3301.pdf above",
      methods: ["GmailAttachment.getHash()", "GmailAttachment.getSize()"], concepts: ["content hashing", "explainable decisions"],
      risks: "Reading the hash from the wrong log column makes old files look new (investigation 2).",
      modify: "Skip files whose name contains draft." },
    { id: "h3", title: "The first matching rule", file: "Code.gs", start: "function matchRule(name, ext, rules) {", end: "  return rules.find(r => r.extensions.indexOf(ext) >= 0 && (!r.contains || n.indexOf(r.contains) >= 0)) || null;",
      explain: "A rule matches when its Types include the extension and, if Name Contains is filled in, the lower-case name contains it. The rules are tried from the top, so specific rules (pdf + invoice) go above general ones (pdf with an empty Name Contains).",
      why: "Rules in a sheet let anyone add a folder for a new kind of document without touching the code.",
      input: "Contract-Lakeside-signed.pdf", output: "Contracts (rule 3)",
      methods: ["Array.prototype.find()"], concepts: ["rule tables", "specific before general"],
      risks: "A general rule at the top catches everything (experiment 5).",
      modify: "Add a rule for csv statements." },
    { id: "h4", title: "Only approved, only proposed", file: "Code.gs", start: "    if (r[8] !== \"Proposed\") return [r[8]];", end: "    if (String(r[0]).trim().toLowerCase() !== \"yes\") { waiting++; return [r[8]]; }",
      explain: "Rows that are skipped or already saved are left alone. A Proposed row without Yes is counted as waiting for approval. Only Proposed rows with Yes go on to be saved.",
      why: "The plan is a proposal; Drive changes only for rows a person approved.",
      input: "Invoice Yes, receipt blank, contract Yes", output: "2 to save, 1 waiting",
      methods: ["String.prototype.trim()", "String.prototype.toLowerCase()"], concepts: ["approval gate"],
      risks: "Treating blank as approved saves files nobody looked at (investigation 3).",
      modify: "Accept Y and ✓ as well as Yes." },
    { id: "h5", title: "Check again, then save", file: "Code.gs", start: "function saveOne_(r, saved) {", end: "  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));",
      explain: "Time passes between plan and save, so every approved row is checked again: the hash must not be in the log yet, the message must still exist, the attachment at that part must have the same hash, the folder must open, and no file with the Save As name may be in it. Only then is a copy saved with the dated name.",
      why: "Approving a plan should never lead to saving a different file, or a second copy, than the one you looked at.",
      input: "Approved invoice row", output: "2026-03-12 Invoice-INV-3301.pdf in Invoices, logged",
      methods: ["GmailApp.getMessageById()", "Folder.getFilesByName()", "Folder.createFile()"], concepts: ["re-validation", "idempotency"],
      risks: "Without the name check, a second run in another spreadsheet could add copies.",
      modify: "Label the thread Saved to Drive (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the mail and the folders", action: "Open the Gmail tab and the Drive tab, then Attachment Rules.", control: "Data tab", data: "6 Finance emails with attachments, 4 target folders, 1 file saved before.", expected: "Which attachment was saved before?", explain: "receipt-0301.pdf, in Receipts.", checkpoint: { label: "Mailbox and folders are loaded", noCode: true, expect: [{ type: "fileCount", folder: "Receipts", count: 1 }, { type: "js", expr: "state.gmail.threads.filter(t => t.labels.indexOf('Finance') >= 0).length === 6", expected: "6 Finance threads" }] } },
    { title: "Types, sizes and duplicates", action: "Write extensionOf(). Click Check Step (it runs planAttachments).", control: "Check Step", code: STAGE2, expected: "Already saved, same file, too large: the skip reasons that do not need rules.", explain: "Hashes find the same file under any name.", checkpoint: { label: "Skip reasons before rules", cases: [{ dataset: "sample", run: "planAttachments", expect: [{ type: "sheetValues", sheet: "Attachment Plan", range: "D1:E8", values: FILES }, { type: "cell", sheet: "Attachment Plan", a1: "I2", value: "Skipped: already saved on 2026-03-02" }, { type: "cell", sheet: "Attachment Plan", a1: "I7", value: "Skipped: same file as Invoice-INV-3301.pdf above" }, { type: "cell", sheet: "Attachment Plan", a1: "I8", value: "Skipped: larger than 10 MB" }, { type: "driveUnchanged" }, { type: "gmailUnchanged" }] }] } },
    { title: "Rules and file names", action: "Write matchRule() and saveAsName(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Invoices, Receipts, Contracts; dated names; the logo has no rule.", explain: "Specific rules first.", checkpoint: { label: "Folders and names are proposed", cases: [{ dataset: "sample", run: "planAttachments", expect: [{ type: "sheetValues", sheet: "Attachment Plan", range: "F1:I8", values: TARGET }, { type: "log", equals: PLAN_LOG }] }] } },
    { title: "Save the approved rows", action: "Write saveOne_(). Click Check Step (it runs saveApprovedAttachments).", control: "Check Step", code: "@solution", expected: "The invoice and the contract are saved; the receipt waits.", explain: "Checked again, then saved and logged.", checkpoint: { label: "Approved attachments are saved", cases: [{ dataset: "sample", run: "saveApprovedAttachments", expect: [{ type: "fileCount", folder: "Invoices", count: 1 }, { type: "fileCount", folder: "Contracts", count: 1 }, { type: "fileCount", folder: "Receipts", count: 1 }, { type: "cell", sheet: "Attachment Plan", a1: "I3", value: "Saved" }, { type: "rowCount", sheet: "Attachment Log", rows: 4 }, { type: "log", equals: SAVE_LOG }, { type: "noSend" }, { type: "gmailUnchanged" }] }] } },
    { title: "Run it again", action: "Click Check Step: it saves twice, then plans again.", control: "Check Step", code: "@solution", expected: "No second copies; the new plan only proposes the receipt.", explain: "Hashes in the log make it safe to repeat.", checkpoint: { label: "Repeated runs save nothing twice", cases: [{ dataset: "sample", runs: ["saveApprovedAttachments", "saveApprovedAttachments", "planAttachments"], expect: [{ type: "fileCount", folder: "Invoices", count: 1 }, { type: "rowCount", sheet: "Attachment Log", rows: 4 }, { type: "log", equals: "Proposed 1 attachment(s) to save; 6 skipped. Set Approve? to Yes, then run Save approved. Nothing was saved yet." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_P};
  return rows.map(r => ({
    label: r[0] + " (" + r[1] + " KB)",
    detail: r[3] === "Proposed" ? "allowed type, under 10 MB, new hash, rule → " + r[2] : r[3].replace("Skipped: ", "skipped because "),
    state: r[3] === "Proposed" ? "Proposed" : "Skipped",
  }));
}`,
  experiments: [
    { id: "e1", title: "Allow big files", start: "sample", predict: { question: "Raise Max Size MB to 30. What happens to the 25 MB report?", choices: ["Proposed for Documents", "Still skipped", "Saved at once"], answer: "Proposed for Documents" }, change: "Set Attachment Settings!B4 to 30.", ops: [set("B4", 30)], run: "planAttachments", expected: "The report is Proposed, in Documents (the general pdf rule).", expect: [{ type: "cell", sheet: "Attachment Plan", a1: "I8", value: "Proposed" }, { type: "cell", sheet: "Attachment Plan", a1: "F8", value: "Documents" }, { type: "driveUnchanged" }], explain: "Planning never saves; the report still needs your Yes." },
    { id: "e2", title: "No images", start: "sample", predict: { question: "Remove png from Allowed Types. What does the plan say about receipt-0313.png?", choices: ["Skipped: .png is not an allowed type", "Proposed", "Skipped: no matching rule"], answer: "Skipped: .png is not an allowed type" }, change: "Set Attachment Settings!B3 to pdf, jpg, csv, xlsx.", ops: [set("B3", "pdf, jpg, csv, xlsx")], run: "planAttachments", expected: "The receipt is skipped by type, and so is the logo.", expect: [{ type: "cell", sheet: "Attachment Plan", a1: "I4", value: "Skipped: .png is not an allowed type" }], explain: "The type check comes first, before any rule." },
    { id: "e3", title: "Approve the receipt", start: "sample", predict: { question: "Type Yes next to receipt-0313.png and save. How many files are saved?", choices: ["3", "2", "1"], answer: "3" }, change: "Set Attachment Plan!A4 to Yes.", ops: [plan("A4", "Yes")], run: "saveApprovedAttachments", expected: "Saved 3; Receipts now holds 2 files.", expect: [{ type: "log", includes: "Saved 3 attachment(s) to Drive; 0 waiting for approval" }, { type: "fileCount", folder: "Receipts", count: 2 }], explain: "Your Yes is the only thing that turns a proposal into a file." },
    { id: "e4", title: "The name is taken", start: "sample", predict: { question: "A file called 2026-03-12 Invoice-INV-3301.pdf is already in Invoices. What happens to the approved invoice?", choices: ["Skipped: name exists in folder", "Saved as a second copy", "The old file is replaced"], answer: "Skipped: name exists in folder" }, change: "Add a file with that name to Invoices.", ops: [{ op: "addFile", id: "virtual-file-inv-copy", name: "2026-03-12 Invoice-INV-3301.pdf", parent: "virtual-folder-invoices", mimeType: PDF, text: "Northwind invoice INV-3301 total 1,250.00" }], run: "saveApprovedAttachments", expected: "1 saved (the contract), 1 skipped.", expect: [{ type: "cell", sheet: "Attachment Plan", a1: "I3", value: "Skipped: name exists in folder" }, { type: "fileCount", folder: "Invoices", count: 1 }], explain: "The script never overwrites or duplicates a file by name." },
    { id: "e5", title: "General rule first", start: "sample", predict: { question: "Swap rule 1 (pdf + invoice) and rule 4 (any pdf → Documents). Where is the invoice proposed?", choices: ["Documents", "Invoices", "Nowhere"], answer: "Documents" }, change: "Swap Attachment Rules rows 2 and 5.", ops: [rule("B2", ""), rule("C2", "virtual-folder-documents"), rule("B5", "invoice"), rule("C5", "virtual-folder-invoices")], run: "planAttachments", expected: "Every pdf goes to Documents; the png receipt still goes to Receipts.", expect: [{ type: "cell", sheet: "Attachment Plan", a1: "F3", value: "Documents" }, { type: "cell", sheet: "Attachment Plan", a1: "F5", value: "Documents" }], explain: "First match wins, so the general rule must be last." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the plan", objective: "Follow the sample attachments through the checks.", instructions: "Use the trace, the plan and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Plan attachments.", "Compare the two invoice rows.", "Look at saveOne_()."], verify: { answers: [{ q: "Why is the second Invoice-INV-3301.pdf skipped?", accept: ["same file", "it is the same file", "same hash", "duplicate", "it is a duplicate", "same content", "same file as the first"] }, { q: "Which method gives the value used to recognise the same file?", accept: ["getHash()", "getHash", "GmailAttachment.getHash()", "GmailAttachment.getHash"] }, { q: "How many rows are waiting for approval after Save approved?", accept: ["1", "one"] }] }, solution: { text: "It has the same hash as the first one; getHash(); 1 (the parking receipt)." }, explanation: "Hash first, then rules, then your approval." },
    { id: "x2", kind: "modify", title: "Compact dates", objective: "Change the naming in the configuration.", instructions: "Make saved names start with the date as yyyyMMdd (for example 20260312 Invoice-INV-3301.pdf) by changing ATTACH_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Save As shows 20260312 Invoice-INV-3301.pdf.", hints: ["Look at the top of Code.gs.", "saveAsName() uses ATTACH_CONFIG.dateFormat.", "Utilities.formatDate patterns: yyyy, MM, dd."], verify: { cases: [{ dataset: "sample", run: "planAttachments", expect: [{ type: "cell", sheet: "Attachment Plan", a1: "H3", value: "20260312 Invoice-INV-3301.pdf" }, { type: "cell", sheet: "Attachment Plan", a1: "H5", value: "20260314 Contract-Lakeside-signed.pdf" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"yyyy-MM-dd\"", replace: "  dateFormat: \"yyyyMMdd\"" }] }, explanation: "Any name that starts with year, month, day sorts by date." },
    { id: "x3", kind: "build", title: "Files per folder", objective: "Write a report from the log.", instructions: "Add savedByFolder(). It reads Attachment Log and logs the folders alphabetically with their counts: Saved files by folder: Contracts 1, Invoices 1, Receipts 1.", starter: { dataset: "sample", code: "solution" }, expected: "After saving: Contracts 1, Invoices 1, Receipts 1.", hints: ["Folder is column C, index 2.", "Count with an object.", "Object.keys(counts).sort()."], verify: { cases: [{ dataset: "sample", runs: ["saveApprovedAttachments", "savedByFolder"], expect: [{ type: "log", equals: "Saved files by folder: Contracts 1, Invoices 1, Receipts 1" }] }, { dataset: "sample", run: "savedByFolder", expect: [{ type: "log", equals: "Saved files by folder: Receipts 1" }] }] }, solution: { patches: [{ file: "Code.gs", append: BY_FOLDER_FN }] }, explanation: "The log is the history; reports read it instead of Drive." },
    { id: "x4", kind: "test", title: "Test names with several dots", objective: "Protect extensionOf() with a test.", instructions: "Add a test: extensionOf(\"statement.march.2026.PDF\") returns \"pdf\". Verify runs your tests on the real code and on a version that cuts at the first dot.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "The last dot matters.", "Expect \"pdf\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return i > 0 ? s.slice(i + 1).toLowerCase() : \"\";", replace: "  return i > 0 ? s.slice(s.indexOf(\".\") + 1).toLowerCase() : \"\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the first-dot bug" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the first matching rule wins\"", replace: "    test_(\"only the last dot starts the extension\", () => {\n      assertEqual_(extensionOf(\"statement.march.2026.PDF\"), \"pdf\");\n    }),\n    test_(\"the first matching rule wins\"" }] }, explanation: "Real file names often contain dates with dots." },
    { id: "x5", kind: "extend", title: "Mark the email", objective: "Make an approved change in Gmail.", instructions: "When saveOne_() saves a file, add the Gmail label Saved to Drive to the message's thread (create the label if it is missing). Threads whose files were not saved keep their labels.", starter: { dataset: "sample", code: "solution" }, expected: "fin-3301 has Saved to Drive; fin-park does not; nothing is sent.", hints: ["msg.getThread() gives the thread.", "GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name).", "Add the label just before return { file }."], verify: { cases: [{ dataset: "sample", run: "saveApprovedAttachments", expect: [{ type: "threadLabels", thread: "fin-3301", has: "Saved to Drive" }, { type: "threadLabels", thread: "fin-park", not: "Saved to Drive" }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));", replace: "  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));\n  msg.getThread().addLabel(GmailApp.getUserLabelByName(\"Saved to Drive\") || GmailApp.createLabel(\"Saved to Drive\"));" }] }, explanation: "The label is added only after the approved file was saved." },
  ],
  investigations: [
    { id: "d1", title: "The plan will not start", scenario: "Someone reorganised Drive and now Plan attachments stops with an error.", start: "invalid", expected: PLAN_LOG, actual: "Error: Attachment Rules row 3: folder virtual-folder-old-receipts was not found or you cannot open it.", symptoms: ["No rows appear in the Attachment Plan", "The error names a rule row", "Gmail is fine"], objective: "Find the folder that cannot be opened.", hints: ["Read the error: which row?", "Look at Attachment Rules!C3.", "Which folders exist in the Drive tab?"], cause: { question: "What is the cause?", options: ["Rule row 3 points to a folder ID that no longer exists", "The search is empty", "The receipt is too large", "The log is missing"], answer: 0 }, fix: { ops: [rule("C3", "virtual-folder-receipts")] }, verify: { cases: [{ useCurrentState: true, run: "planAttachments", expect: [{ type: "log", equals: PLAN_LOG }] }] }, explanation: "Checking every folder before planning means no row is proposed for a folder that cannot take it.", prevention: "Keep folder IDs in the rules and use the setup function to create them." },
    { id: "d2", title: "The old receipt again", scenario: "After a change to savedHashes_(), the plan proposes receipt-0301.pdf although it was saved on 2 March.", start: "sample", patches: [{ file: "Code.gs", find: "    if (r[5]) out[String(r[5])] = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, ATTACH_CONFIG.dateFormat) : String(r[0]);", replace: "    if (r[4]) out[String(r[4])] = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, ATTACH_CONFIG.dateFormat) : String(r[0]);" }], expected: "receipt-0301.pdf: Skipped: already saved on 2026-03-02.", actual: "Ran without an error, but the log says Proposed 4 attachment(s) to save; 3 skipped and receipt-0301.pdf is Proposed.", symptoms: ["Files saved before are proposed again", "Approving them would save a second copy", "Only the history check fails"], objective: "Find why the history is not recognised.", hints: ["What does the plan compare with the log?", "Which column of Attachment Log holds the hash?", "Count from column A = 0."], cause: { question: "What is the cause?", options: ["savedHashes_() reads column E (Message ID) instead of column F (Hash), so no saved hash is found", "Gmail changed the hash", "The receipt was renamed", "The search is too wide"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "planAttachments", expect: [{ type: "log", equals: PLAN_LOG }, { type: "cell", sheet: "Attachment Plan", a1: "I2", value: "Skipped: already saved on 2026-03-02" }] }] }, explanation: "The duplicate check is only as good as the key it reads.", prevention: "Keep a test dataset with a file that was saved before, as the sample does." },
    { id: "d3", title: "Saved without asking", scenario: "After a refactor, Save approved also saved the parking receipt, which nobody approved.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(r[0]).trim().toLowerCase() !== \"yes\") { waiting++; return [r[8]]; }", replace: "    if (String(r[0]).trim().toLowerCase() === \"no\") { waiting++; return [r[8]]; }" }], expected: SAVE_LOG, actual: "Ran without an error, but the log says Saved 3 attachment(s) to Drive; 0 waiting for approval and Receipts has 2 files.", symptoms: ["Blank rows are saved", "0 waiting for approval", "More files than approved"], objective: "Find why a blank Approve? counts as approved.", hints: ["Which rows should be saved?", "What does the condition test?", "Blank is not No."], cause: { question: "What is the cause?", options: ["The approval check skips only rows marked No, so blank rows are treated as approved", "The receipt was approved yesterday", "The hash matched", "The folder was empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "saveApprovedAttachments", expect: [{ type: "log", equals: SAVE_LOG }, { type: "fileCount", folder: "Receipts", count: 1 }] }] }, explanation: "Approval means an explicit Yes; anything else waits.", prevention: "Test with a blank approval, as the sample does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a hash better than a file name for finding duplicates?", options: ["The same content has the same hash whatever the file is called, and different content has a different hash", "Hashes are shorter", "Names cannot be read", "Drive requires hashes"], answer: 0, explain: "The resent invoice has the same name and the same hash; a renamed copy would have only the same hash.", misconception: "Names can repeat for different files.", codeRef: "h2", concept: "Content hashing" },
    { id: "q2", category: "concept", type: "mc", q: "Why does saveOne_() check the hash again before saving?", options: ["The message could have changed or been replaced since the plan was approved", "Hashes expire", "Drive needs it", "It is faster"], answer: 0, explain: "You approved a specific file.", misconception: "A plan is a snapshot, not a guarantee.", codeRef: "h5", concept: "Re-validation" },
    { id: "q3", category: "method", type: "mc", q: "What does getAttachments({ includeInlineImages: false }) leave out?", options: ["Images shown inside the message body, such as signature logos", "All images", "PDF files", "Large files"], answer: 0, explain: "Regular attached images are still included.", misconception: "logo.png here is a regular attachment, so a rule decides.", codeRef: "h1", concept: "Inline images" },
    { id: "q4", category: "method", type: "mc", q: "Which call saves an attachment into a folder?", options: ["folder.createFile(attachment.copyBlob())", "DriveApp.save(attachment)", "attachment.saveTo(folder)", "folder.addFile(attachment)"], answer: 0, explain: "createFile takes a blob.", misconception: "addFile adds an existing Drive file, not a blob.", codeRef: "h5", concept: "Saving files" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample rules, which folder gets \"receipt-0313.pdf\"?", answer: "Receipts", accept: ["Receipts", "receipts"], explain: "Rule 1 needs invoice; rule 2 matches pdf + receipt.", misconception: "Rule 4 would match too, but rule 2 comes first.", codeRef: "h3", concept: "First match" },
    { id: "q6", category: "prediction", type: "predict", q: "What does extensionOf(\"archive.tar.gz\") return?", answer: "gz", accept: ["gz"], explain: "Only the part after the last dot.", misconception: "Not tar.gz.", codeRef: "h3", concept: "Extensions" },
    { id: "q7", category: "debugging", type: "error", q: "A file saved last month is proposed again. What should you check first?", options: ["That the history check reads the hash column of Attachment Log", "The Max Size", "The rules", "The time zone"], answer: 0, explain: "Investigation 2.", misconception: "Look at the key, not the rule.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are planning and saving separate functions?", options: ["Planning is safe to run any time; saving is a deliberate step after approval", "Gmail forbids both together", "Drive is slow", "Sheets require it"], answer: 0, explain: "Plan, approve, apply.", misconception: "Both can still be run from one menu.", codeRef: "h4", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the size check: else if (it.att.getSize() ____ settings.maxBytes) status = \"Skipped: larger than …\";", answer: ">", accept: [">"], explain: "Exactly the maximum is still allowed.", misconception: ">= would skip a file of exactly 10 MB.", codeRef: "h2", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could \"plan with reasons, approve, check again, apply, log with a hash\" help?", answer: "Importing photos, moving scanned documents, publishing files to a shared folder, syncing exports from a system, archiving reports.", rubric: ["Names the files", "Names the approval", "Names what is checked again"], explain: "The pattern is general.", misconception: "It is not specific to email.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "attachment filing assistant", focus: "how each attachment is skipped or given a folder, and what is checked again before saving",
    planVars: { WORK: "supplier invoices and receipts" },
    planTask: "I want a Google Apps Script that plans where to save {{WORK}} from Gmail into Drive folders, lets me approve each row, then saves only approved files with a dated name and logs them. Gmail must stay read-only.",
    modifyVars: { FEATURES: "A subfolder per month; skipping files whose name contains draft; a weekly email draft listing what was saved" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the plan and approval steps; never delete or overwrite files.",
    modifyTitle: "Grow the attachment filer", modifyWhen: "When the folders start to fill up.",
    symptom: "An invoice was saved twice",
    constraints: "Plan before saving; explicit Yes; hash-based duplicates; never overwrite, delete, move or share; Gmail read-only",
  }),
  tests: [
    { id: "t1", name: "The plan gives every attachment a folder or a reason", kind: "local", dataset: "sample", run: "planAttachments", expect: [{ type: "sheetValues", sheet: "Attachment Plan", range: "F1:I8", values: TARGET }, { type: "sheetValues", sheet: "Attachment Plan", range: "D1:E8", values: FILES }, { type: "log", equals: PLAN_LOG }], explain: "Rules, types, sizes, history." },
    { id: "t2", name: "Planning keeps approvals and changes nothing", kind: "local", dataset: "sample", runs: ["planAttachments", "planAttachments"], expect: [{ type: "cell", sheet: "Attachment Plan", a1: "A3", value: "Yes" }, { type: "cell", sheet: "Attachment Plan", a1: "A4", value: "" }, { type: "driveUnchanged" }, { type: "gmailUnchanged" }], explain: "Read-only planning." },
    { id: "t3", name: "Only approved rows are saved, once", kind: "local", dataset: "sample", runs: ["saveApprovedAttachments", "saveApprovedAttachments"], expect: [{ type: "fileCount", folder: "Invoices", count: 1 }, { type: "fileCount", folder: "Contracts", count: 1 }, { type: "fileCount", folder: "Receipts", count: 1 }, { type: "rowCount", sheet: "Attachment Log", rows: 4 }, { type: "noSend" }], explain: "Approval and idempotency." },
    { id: "t4", name: "Saving without a plan explains what to do", kind: "local", dataset: "sample", ops: [{ op: "deleteSheet", sheet: "Attachment Plan" }], run: "saveApprovedAttachments", expect: [{ type: "throws", message: "Run Plan attachments first." }], explain: "Clear order of steps." },
    { id: "t5", name: "A missing folder stops the plan", kind: "local", dataset: "invalid", run: "planAttachments", expect: [{ type: "throws", message: "Attachment Rules row 3: folder virtual-folder-old-receipts was not found" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: several dots, an .htm file, two messages in one thread", kind: "local", dataset: "larger", run: "planAttachments", expect: [{ type: "js", expr: `${pv("statement.march.2026.PDF", 8)} === 'Proposed' && ${pv("statement.march.2026.PDF", 5)} === 'Documents'`, expected: "statement.march.2026.PDF → Documents" }, { type: "js", expr: `${pv("terms.htm", 8)} === 'Skipped: .htm is not an allowed type'`, expected: ".htm skipped by type" }, { type: "js", expr: "vals('Attachment Plan').filter(r => ['receipt-A.jpg', 'receipt-B.jpg'].indexOf(r[3]) >= 0 && r[5] === 'Receipts').length === 2", expected: "both receipts in the thread → Receipts" }], explain: "Real mail is messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupAttachments", "setupAttachments", "onOpen"], expect: [{ type: "menu", name: "Attachments", items: MENU }, { type: "folderExists", folder: "Attachment Practice" }, { type: "rowCount", sheet: "Attachment Rules", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail and Drive: an approved attachment is saved", kind: "manual", manual: "Install the script, run setupAttachments, set Search to an email of yours with a PDF attachment (for example has:attachment from:yourself), run planAttachments, type Yes on one row, run saveApprovedAttachments and open the Attachment Practice folder in Drive. Delete the practice file afterwards if you like.", explain: "Attachments and folders are checked in real Gmail and Drive." },
  ],
  extension: {
    title: "A folder per month",
    brief: "Saved files go into a subfolder named after the received month (2026-03) inside the rule's folder, created when it is missing, and the log records the full path.",
    requirements: ["Subfolders are created only when needed and reused afterwards.", "The name check looks inside the month folder.", "The log's Folder column shows Invoices/2026-03.", "Nothing is moved or deleted."],
    acceptance: ["Two March invoices end up in Invoices/2026-03.", "Running twice creates no second month folder.", "All existing tests pass."],
    hints: ["folder.getFoldersByName(month).", "Format the received date with yyyy-MM.", "Keep the hash check unchanged."],
  },
  reflection: ["Which attachments do you file by hand today?", "Which file types should never be saved automatically?", "What size limit makes sense for your folders?", "Who should approve the plan?", "How would you find a file a year from now?"],
  reliability: {
    runTwice: "A second plan keeps approvals and marks saved files as already saved; a second save skips everything that is in the log.",
    missingData: "Missing sheets, an empty Search or Allowed Types, a bad Max Size MB, a rule without a folder or an unknown folder stop the run with a message.",
    serviceFails: "Each approved row is saved and logged before the next one, so a failure part-way leaves a correct log; running again continues.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/) and Drive (https://www.googleapis.com/auth/drive). Gmail is only read; Drive only gets new files.",
    resources: "Writes Attachment Plan and Attachment Log and creates files in the rule folders. Never deletes, overwrites, moves or shares.",
    recovery: "Move a wrongly saved file to the right folder by hand and correct its log row, or trash it in Drive and delete its log row so it is proposed again on the next plan.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupAttachments() once: it creates the sheets and a practice folder Attachment Practice with Invoices, Receipts and Documents, and writes their IDs into the rules. Change Search to find a few of your emails with attachments.",
    run: "planAttachments, type Yes on the rows to save, then saveApprovedAttachments (or use the Attachments menu after reloading)",
    verify: "The plan lists your attachments with a folder or a reason; after saving, the files are in the practice folders with dated names and listed in Attachment Log.",
    troubleshoot: [
      { problem: "Every row says no matching rule", fix: "Check Types in Attachment Rules: the extension must be listed, for example pdf." },
      { problem: "Folder was not found", fix: "Copy the folder ID from the folder's URL in Drive, the part after /folders/." },
    ],
    reset: "Trash the practice files in Drive, clear Attachment Log below the header and delete Attachment Plan.",
    drive: true,
  }),
  recording: {
    hook: "In this lesson we'll build an attachment filing assistant with Google Apps Script: every attachment gets a folder or a reason, and only the files you approve are saved to Drive.",
    objectives: ["List attachments with their message and part", "Skip with a reason, including duplicates by hash", "Choose folders with rules", "Save approved files after checking again"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Invoices stuck in Gmail.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The mailbox", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "", explain: "Six Finance emails.", expected: "Threads with attachments.", action: { tab: "run", sheet: "@gmail" } },
      { title: "Every attachment", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Message and part.", expected: "The loop highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Skip reasons", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Type, size, history, duplicate, rule.", expected: "The checks highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which ones are skipped?", expected: "One step per attachment.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Plan", show: "Run tab.", click: "Function menu → Plan attachments → Run", type: "", highlight: "h3", explain: "3 proposed, 4 skipped.", expected: "Attachment Plan.", action: { tab: "run", run: "planAttachments", sheet: "Attachment Plan" } },
      { title: "Save", show: "Run tab.", click: "Function menu → Save the approved rows → Run", type: "", highlight: "h5", explain: "Two saved, one waits.", expected: "Files in Drive.", action: { tab: "run", run: "saveApprovedAttachments", sheet: "Attachment Log" } },
      { title: "Name taken", show: "Experiment 4.", click: "Experiments → The name is taken", type: "", highlight: "h5", explain: "Never overwrite.", expected: "Skipped: name exists.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Saved without asking", type: "", highlight: "h4", explain: "Blank is not Yes.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the attachment filer", type: "", highlight: "", explain: "Month folders.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an attachment filer. Next, we'll turn a spreadsheet summary into a weekly report email draft.",
    optional: "Show the larger dataset: a file name with several dots and two attachments in one thread.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupAttachments and complete the authorization.", "Set Search to find one of your emails with a PDF.", "Run planAttachments and type Yes on one row.", "Run saveApprovedAttachments and open the practice folder.", "Show the Attachment Log row."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Save Gmail Attachments to Drive Folders Safely",
    alt: "File Email Attachments into Google Drive with Approval and Duplicate Checks",
    thumbnail: "A Gmail attachment chip with an arrow to a Drive folder and a green Approved tick, text \"Attachments filed\".",
    chapters: ["Attachments stuck in Gmail", "Every attachment, oldest first", "Skip with a reason", "Hashes and duplicates", "Rules and names", "Approve and save", "Checking again", "Debug the approval", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailMessage.getAttachments()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getAttachments(Object)" },
    { label: "GmailAttachment", url: "https://developers.google.com/apps-script/reference/gmail/gmail-attachment" },
    { label: "Folder.createFile(blob)", url: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
  ],
  glossary: [
    ["Attachment", "A file sent with an email."],
    ["Inline image", "A picture shown inside the message body."],
    ["Hash", "A fingerprint of a file's content; the same content gives the same hash."],
    ["Plan", "Proposed actions that change nothing until approved."],
    ["Rule", "File types, an optional name word and a target folder."],
    ["Blob", "File data in Apps Script that can be saved to Drive."],
  ],
};
