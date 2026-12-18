// Project 31 — Personalized Gmail Draft Builder. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-031-personalized-gmail-draft-builder/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-031-personalized-gmail-draft-builder/solution/Code.gs", import.meta.url), "utf8");
const S_FILL = "  // Step 2: replace each {{Column Name}} with the record's value.\n  return String(text);";
const S_VALID = "  // Step 3: return a reason the row cannot get a draft, or \"\".\n  return \"\";";
const S_CREATE = "  // Step 4: create a draft for each valid row and write Draft Status and Draft ID.";
const STAGE2 = stubFunctions(SRC, { validateRecipient: S_VALID, createDrafts: S_CREATE });
const STAGE3 = stubFunctions(SRC, { createDrafts: S_CREATE });

const BODY = "Hi {{First Name}},\n\nYour {{Plan}} plan for {{Company}} renews on {{Renewal Date}}. Reply to this email if you would like to change plans before then.\n\nThanks,\nMaya from Customer Success";
const H = ["Name", "Email", "Company", "Plan", "Renewal Date", "Draft Status", "Draft ID"];
const ROWS = [
  ["Ana Silva", "ana.silva@example.com", "Northwind Traders", "Pro", "2026-04-01", "", ""],
  ["Ben Okafor", "ben@lakeside.example", "Lakeside Clinic", "Basic", "2026-04-15", "", ""],
  ["Chloé Martin", "chloe.martin@example", "Bright Studio", "Pro", "2026-03-30", "", ""],
  ["Dev Patel", "dev.patel@example.org", "Patel & Co", "Team", "2026-05-02", "Draft created 2026-03-10 14:00", "r-0099"],
  ["", "grace@example.com", "Grace Bakery", "Basic", "2026-04-20", "", ""],
  ["Emma Wong", "emma.wong@example.com", "Harbor Foods", "Basic", "2026-04-20", "", ""]];
const REC = [H].concat(ROWS);
const LARGER_ROWS = ROWS.concat([
  ["Farah Haddad", "farah@cedar.example", "Cedar Dental", "Team", "2026-04-03", "", ""],
  ["George Li", "GEORGE.LI@EXAMPLE.COM", "Li Logistics", "Pro", "2026-04-07", "", ""],
  ["Hana Sato", "ana.silva@example.com", "Sato Design", "Basic", "2026-04-09", "", ""],
  ["Ivan Petrov", "ivan petrov@example.com", "Petrov Garage", "Basic", "2026-04-11", "", ""],
  ["Jo Murphy", "jo.murphy@example.co.uk", "Murphy & Sons", "Pro", "2026-04-28", "", ""]]);
const SET = [["Setting", "Value"], ["Subject", "Your {{Plan}} plan renews on {{Renewal Date}}"], ["Body", BODY], ["Max Drafts", 20], ["CC", ""]];
const GMAIL = { drafts: [{ id: "r-0099", to: "dev.patel@example.org", subject: "Your Team plan renews on May 2, 2026", body: "Hi Dev,\n\nYour Team plan for Patel & Co renews on May 2, 2026. Reply to this email if you would like to change plans before then.\n\nThanks,\nMaya from Customer Success", date: "2026-03-10T18:00:00Z" }] };
const ds = (label, sheets) => ({ label, sheets, gmail: GMAIL });
const STAMP = "Draft created 2026-03-16 09:00";
const AFTER = [["Draft Status", "Draft ID"], [STAMP, "r-0101"], [STAMP, "r-0102"], ["Skipped: invalid email address", ""], ["Draft created 2026-03-10 14:00", "r-0099"], ["Skipped: Name is empty", ""], [STAMP, "r-0103"]];
const CREATE_LOG = "Created 3 drafts, skipped 3 (1 already drafted). Nothing was sent.";
const PREVIEW_LOG = "Preview: 6 messages, 2 with a problem. No drafts were created.";
const ANA_BODY = "Hi Ana,\n\nYour Pro plan for Northwind Traders renews on April 1, 2026. Reply to this email if you would like to change plans before then.\n\nThanks,\nMaya from Customer Success";
const PREVIEW_PROBLEMS = [["Problem"], [""], [""], ["invalid email address"], [""], ["Name is empty"], [""]];
const MENU = ["Preview messages→previewDrafts", "Create Gmail drafts→createDrafts"];
const RENEWAL_DAYS_FN = `/** Fills {{Days Left}} for templates: whole days from today to the Renewal Date. */
function daysLeft_(rec) {
  const ms = rec["Renewal Date"] - new Date();
  return Math.ceil(ms / 86400000);
}`;
const TRACE_ROWS = JSON.stringify(ROWS.map(r => [r[0], r[1], r[5]]));

export default {
  number: 31,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 20,
  description: "A mail merge for Gmail that is safe by design: each row of a Recipients sheet becomes a personalized Gmail draft built from a subject and body template, invalid rows are reported instead of mailed, and the draft ID is written back so a second run never creates duplicates. Nothing is ever sent.",
  problem: "Every month someone copies a renewal reminder into Gmail, changes the name, plan and date by hand for each customer, and occasionally sends one to the wrong person or with last month's date. Fully automatic sending would be faster, but one wrong template would reach every customer at once.",
  audience: "Customer success, administration and small-business teams who send the same kind of message to many people.",
  value: "Every message is personalized and checked in seconds, yet a person still opens each draft and clicks Send, so nothing leaves without a final look.",
  preview: "With the sample data a preview shows six messages and two problems. Creating drafts makes three Gmail drafts (Ana, Ben and Emma), skips Chloé's address, which has no dot after the @, skips a row without a name, and leaves Dev alone because his draft was created on 10 March. Draft Status and Draft ID are written back, and the log ends with Nothing was sent.",
  prerequisites: ["Projects 01–05 (reading rows, validation).", "Project 11 (placeholders in templates) is helpful."],
  services: ["GmailApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Create Gmail drafts with GmailApp.createDraft() instead of sending email.",
    "Fill {{placeholders}} in a subject and body from the columns of a row.",
    "Format dates in messages with Utilities.formatDate().",
    "Validate recipients and report a reason for every skipped row.",
    "Write the draft ID back so a second run creates no duplicates.",
    "Preview every message in a sheet before anything is created in Gmail.",
  ],
  concepts: {
    js: [
      { name: "String.prototype.replace() with a function", text: "Each {{Name}} match is looked up in the row and replaced by its value." },
      { name: "Regular expressions", text: "/\\{\\{\\s*([^}]+?)\\s*\\}\\}/g finds every placeholder and captures its name." },
      { name: "Objects as records", text: "Each row becomes { Name: …, Email: …, \"Renewal Date\": … } keyed by the header." },
      { name: "instanceof Date", text: "Dates are formatted as words; other values are written as text." },
      { name: "Lookup objects", text: "seen[email] remembers the first row that used an address." },
    ],
    services: [
      { name: "GmailApp.createDraft()", text: "Creates a draft in the Drafts folder of the person who runs the script and returns a GmailDraft." },
      { name: "GmailDraft.getId()", text: "The ID written back to the sheet, the record that a draft exists." },
      { name: "Utilities.formatDate()", text: "Writes dates as April 1, 2026 in the spreadsheet's time zone." },
    ],
    classes: [
      { name: "GmailDraft", text: "A draft message. It is not sent until someone opens it and clicks Send, or code calls send()." },
      { name: "Recipient record", text: "One row of Recipients as an object keyed by column name." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body, options)", returns: "GmailDraft", params: "String, String, String, Object", text: "Creates a plain-text draft; options can add cc, bcc, htmlBody, name, replyTo and attachments.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object)" },
      { name: "GmailDraft.getId()", returns: "String", params: "", text: "The draft's ID.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-draft#getId()" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Formats a date as text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Spreadsheet.getSpreadsheetTimeZone()", returns: "String", params: "", text: "The time zone used for dates in messages.", context: "Container-bound", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSpreadsheetTimeZone()" },
    ],
    mistakes: [
      "Calling GmailApp.sendEmail() while testing, so real people receive test messages.",
      "Not recording which rows already have a draft, so every run creates duplicates.",
      "Writing a Date straight into a message, which gives a long technical date string.",
      "Leaving a misspelled {{Plann}} in the template, so customers see the braces.",
      "Checking only that an address contains @.",
    ],
    limitations: [
      "Drafts are plain text; an HTML version is exercise material.",
      "The address check catches typing mistakes, not addresses that do not exist.",
      "Gmail limits how many drafts and messages a script can create per day; Max Drafts keeps each run small.",
      "Drafts are created in the mailbox of the person who runs the script.",
    ],
  },
  requirements: [
    "Read Recipients (Name, Email, Draft Status and Draft ID are required; other columns are placeholders) and Message Settings (Subject, Body, Max Drafts, CC).",
    "previewDrafts(): write To, Subject, Body and Problem for every row to Draft Preview without touching Gmail.",
    "Replace {{Column Name}} placeholders, {{First Name}} from Name, and format dates as April 1, 2026.",
    "Skip rows without a name, with an invalid or duplicate address, or with an unknown placeholder, writing the reason.",
    "createDrafts(): create at most Max Drafts drafts per run, write Draft created and the draft ID, and leave rows that already have a draft alone.",
    "Never send email.",
  ],
  entry: "createDrafts",
  functions: [
    { name: "previewDrafts", label: "Preview messages (no Gmail changes)", file: "Code.gs" },
    { name: "createDrafts", label: "Create Gmail drafts", file: "Code.gs" },
    { name: "onOpen", label: "Add the Drafts menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupDraftBuilder", label: "Create practice sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Preview, template filling, validation and draft creation" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for templates, validation and settings" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Recipients and Message Settings with practice rows" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Recipients",
  outputSheet: "Recipients",
  datasets: {
    sample: ds("Sample (6 customers, one already drafted)", { Recipients: REC, "Message Settings": SET }),
    larger: ds("Larger (11 customers: capitals, a space in an address, a duplicate, a .co.uk domain)", { Recipients: [H].concat(LARGER_ROWS), "Message Settings": SET.map(r => r[0] === "Max Drafts" ? ["Max Drafts", 5] : r) }),
    invalid: ds("Invalid settings (Subject is empty)", { Recipients: REC, "Message Settings": SET.map(r => r[0] === "Subject" ? ["Subject", ""] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Recipients after createDrafts", dataset: "sample", run: "createDrafts", table: [H].concat(ROWS.map((r, i) => r.slice(0, 5).concat(AFTER[i + 1]))), expect: [{ type: "sheetValues", sheet: "Recipients", range: "F1:G7", values: AFTER }] },
    { label: "Execution log of createDrafts", dataset: "sample", run: "createDrafts", text: CREATE_LOG, expect: [{ type: "log", equals: CREATE_LOG }] },
    { label: "Execution log of previewDrafts", dataset: "sample", run: "previewDrafts", text: PREVIEW_LOG, expect: [{ type: "log", equals: PREVIEW_LOG }] },
  ],
  config: {
    sheets: ["Recipients (one row per person; every column can be a placeholder)", "Message Settings (Subject, Body, Max Drafts, CC)", "Draft Preview (written by previewDrafts)"],
    values: [{ key: "Subject", value: "Your {{Plan}} plan renews on {{Renewal Date}}", note: "placeholders use column names" }, { key: "Max Drafts", value: "20", note: "drafts created per run at most; the rest wait for the next run" }, { key: "CC", value: "(blank)", note: "an address copied on every draft" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read rows and settings", kind: "data", highlight: "h5", input: "Recipients, Message Settings", output: "Records and settings", methods: ["getValues()"], text: "Rows become records keyed by header.", errors: "Message Settings: Subject is empty." },
      { id: "fill", label: "Fill the template", kind: "process", highlight: "h1", input: "Template, record", output: "Subject and body", methods: ["replace()", "Utilities.formatDate()"], text: "{{Column}} → value.", errors: "unknown placeholder {{Plann}}" },
      { id: "validate", label: "Validate", kind: "validate", highlight: "h2", input: "Record", output: "Reason or \"\"", methods: ["RegExp.test()"], text: "Name, address, duplicates.", errors: "invalid email address" },
      { id: "draft", label: "Create draft", kind: "output", highlight: "h3", input: "Valid rows without a draft", output: "Gmail drafts", methods: ["GmailApp.createDraft()"], text: "Drafts only, never send.", errors: "" },
      { id: "record", label: "Record", kind: "output", highlight: "h4", input: "Draft IDs", output: "Draft Status and Draft ID", methods: ["setValues()"], text: "The record that makes reruns safe.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Placeholders from column names", file: "Code.gs", start: "function fillTemplate(text, rec, tz) {", end: "    return String(v);",
      explain: "replace() with a global regular expression finds every {{…}}; the function receives the text inside the braces as key. First Name is worked out from Name, a Date is formatted as words, any other column value is turned into text, and an unknown name returns the match unchanged so it can be reported.",
      why: "Every column becomes usable in the message without changing code; adding a column adds a placeholder.",
      input: "\"Your {{Plan}} plan renews on {{Renewal Date}}\" and Ana's row", output: "\"Your Pro plan renews on April 1, 2026\"",
      methods: ["String.prototype.replace()", "Utilities.formatDate()"], concepts: ["templates", "regular expressions"],
      risks: "Returning an empty string for unknown names would hide a typo in the template (investigation 2).",
      modify: "Support a default: {{Plan|your}} when the cell is empty." },
    { id: "h2", title: "A reason for every skipped row", file: "Code.gs", start: "function validateRecipient(rec, seen) {", end: "  seen[email] = rec._row;",
      explain: "The address is trimmed and lower-cased first. A row needs a name; the address must have text, an @, more text, a dot and more text, with no spaces; and an address already used by an earlier row is a duplicate. The function returns the first reason, or an empty string when the row is fine.",
      why: "A wrong or repeated address is the most common way a mail merge embarrasses its sender.",
      input: "chloe.martin@example", output: "\"invalid email address\"",
      methods: ["RegExp.prototype.test()", "String.prototype.toLowerCase()"], concepts: ["validation", "duplicates"],
      risks: "Checking only for @ lets addresses like chloe.martin@example through (investigation 1).",
      modify: "Also reject addresses on a do-not-contact list." },
    { id: "h3", title: "Drafts, never sends", file: "Code.gs", start: "    const options = job.settings.cc ? { cc: job.settings.cc } : {};", end: "    return [\"Draft created \" + Utilities.formatDate(new Date(), job.tz, DRAFT_CONFIG.stampFormat), draft.getId()];",
      explain: "GmailApp.createDraft() puts the message in the Drafts folder of the person running the script and returns a GmailDraft. Its ID and a timestamp become the row's new Draft Status and Draft ID. The options object adds a CC only when the setting has one.",
      why: "A person opens each draft and clicks Send, so a template mistake costs one deleted draft instead of a message to every customer.",
      input: "Ana's row", output: "Draft to ana.silva@example.com, status Draft created 2026-03-16 09:00, ID r-0101",
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()"], concepts: ["draft-first", "human review"],
      risks: "Replacing createDraft with sendEmail would send immediately with no review.",
      modify: "Add a Reply-To setting passed as options.replyTo." },
    { id: "h4", title: "Rows that already have a draft", file: "Code.gs", start: "    if (String(rec[\"Draft Status\"]).indexOf(\"Draft created\") === 0) {", end: "      return [rec[\"Draft Status\"], rec[\"Draft ID\"]];",
      explain: "Before anything else, a row whose status starts with Draft created keeps its status and ID and is counted as already drafted. Statuses are written back for every row at the end, in two setValues() calls on the two columns the script owns.",
      why: "Running the script again, or by two people, must not give a customer two identical drafts.",
      input: "Dev Patel, Draft created 2026-03-10 14:00, r-0099", output: "Unchanged; counted as already drafted",
      methods: ["String.prototype.indexOf()", "Range.setValues()"], concepts: ["idempotency", "status columns"],
      risks: "Checking only Draft ID would treat a row with a deleted status but a leftover ID differently from what people see.",
      modify: "Clear the status of rows whose draft was deleted in Gmail (exercise material)." },
    { id: "h5", title: "Settings with defaults", file: "Code.gs", start: "function readSettings(values) {", end: "  return { subject: subject, body: body, cc: String(map.CC || \"\").trim(), maxDrafts: max > 0 ? Math.floor(max) : DRAFT_CONFIG.defaultMaxDrafts };",
      explain: "Message Settings is read as Setting/Value pairs. Subject and Body are required and stop the run with a clear message; Max Drafts falls back to 20 when blank or not a positive number; CC is optional.",
      why: "Changing the message or the batch size is a sheet edit, not a code edit.",
      input: "Subject blank", output: "Error: Message Settings: Subject is empty.",
      methods: ["Array.prototype.forEach()", "Number()"], concepts: ["configuration", "fail fast"],
      risks: "Without the check, a blank subject would create drafts with no subject for every customer.",
      modify: "Add a Signature setting appended to every body." },
  ],
  buildSteps: [
    { title: "Look at the data", action: "Open Recipients and Message Settings in the Data tab, then the Gmail tab on the Run tab.", control: "Data tab", data: "6 customers, a template with 4 placeholders, one earlier draft.", expected: "Which customer already has a draft?", explain: "Dev Patel: his Draft Status says Draft created.", checkpoint: { label: "Recipients and settings are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Recipients", rows: 7 }, { type: "rowCount", sheet: "Message Settings", rows: 5 }] } },
    { title: "Fill the template", action: "Write fillTemplate(): replace {{Column}} with the row's value, {{First Name}} with the first word of Name and dates as April 1, 2026. Click Check Step (it runs previewDrafts).", control: "Check Step", code: STAGE2, expected: "Draft Preview shows Ana's subject and body filled in.", explain: "The preview never touches Gmail.", checkpoint: { label: "Messages are personalized", cases: [{ dataset: "sample", run: "previewDrafts", expect: [{ type: "cell", sheet: "Draft Preview", a1: "C2", value: "Your Pro plan renews on April 1, 2026" }, { type: "cell", sheet: "Draft Preview", a1: "D2", value: ANA_BODY }, { type: "gmailUnchanged" }] }] } },
    { title: "Validate recipients", action: "Write validateRecipient(): a name is required, the address must look like name@domain.tld, and a repeated address is a duplicate. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Two problems: invalid email address and Name is empty.", explain: "Problems are reasons, not errors.", checkpoint: { label: "Problems are found", cases: [{ dataset: "sample", run: "previewDrafts", expect: [{ type: "sheetValues", sheet: "Draft Preview", range: "E1:E7", values: PREVIEW_PROBLEMS }, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Create the drafts", action: "Write createDrafts(): skip rows with a draft or a problem, create drafts with GmailApp.createDraft() and write Draft Status and Draft ID. Click Check Step.", control: "Check Step", code: "@solution", expected: "3 drafts created, 3 skipped, nothing sent.", explain: "Drafts wait in Gmail for a person.", checkpoint: { label: "Drafts are created and recorded", cases: [{ dataset: "sample", run: "createDrafts", expect: [{ type: "draftCount", count: 4 }, { type: "draft", to: "ana.silva@example.com", subject: "Your Pro plan renews on April 1, 2026", includes: "Hi Ana," }, { type: "sheetValues", sheet: "Recipients", range: "F1:G7", values: AFTER }, { type: "noSend" }] }] } },
    { title: "Run it twice", action: "Click Check Step: it runs createDrafts twice and also checks the Max Drafts limit.", control: "Check Step", code: "@solution", expected: "The second run creates nothing; with Max Drafts 2 only two drafts are made.", explain: "The Draft Status column is the memory of the script.", checkpoint: { label: "Reruns and limits are safe", cases: [{ dataset: "sample", runs: ["createDrafts", "createDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "log", equals: "Created 0 drafts, skipped 6 (4 already drafted). Nothing was sent." }] }, { dataset: "sample", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B4", value: 2 }], run: "createDrafts", expect: [{ type: "draftCount", count: 3 }, { type: "cell", sheet: "Recipients", a1: "F7", value: "Waiting: limit of 2 drafts per run" }] }] } },
  ],
  trace: `function trace(sheets) {
  const R = sheets.Recipients || [];
  const rows = R.length > 1 ? R.slice(1).map(r => [r[0], r[1], r[5]]) : ${TRACE_ROWS};
  const seen = {};
  const steps = [];
  let drafts = 0;
  rows.forEach((r, i) => {
    const email = String(r[1]).trim().toLowerCase();
    let what;
    if (String(r[2]).indexOf("Draft created") === 0) what = "already has a draft → left alone";
    else if (!String(r[0]).trim()) what = "Name is empty → skipped";
    else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) what = email + " is not a valid address → skipped";
    else if (seen[email]) what = "duplicate of row " + seen[email] + " → skipped";
    else { drafts++; what = "createDraft(" + email + ")"; }
    if (!seen[email] && email) seen[email] = i + 2;
    steps.push({ label: "Row " + (i + 2) + " " + (r[0] || "(no name)"), detail: what, state: drafts + " draft(s)" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Fix Chloé's address", start: "sample", predict: { question: "Change Chloé's address to chloe.martin@example.com and create drafts. How many drafts are created?", choices: ["3", "4", "5"], answer: "4" }, change: "Set Recipients!B4 to chloe.martin@example.com.", ops: [{ op: "setCell", sheet: "Recipients", a1: "B4", value: "chloe.martin@example.com" }], run: "createDrafts", expected: "4 drafts created.", expect: [{ type: "log", includes: "Created 4 drafts" }, { type: "draft", to: "chloe.martin@example.com", includes: "Hi Chloé," }], explain: "The row was skipped, not lost; fixing the data is enough." },
    { id: "e2", title: "Company in the subject", start: "sample", predict: { question: "Change the Subject to {{Company}}: your plan renews on {{Renewal Date}}. What is Ben's subject?", choices: ["Lakeside Clinic: your plan renews on April 15, 2026", "{{Company}}: your plan renews on April 15, 2026", "Ben: your plan renews on April 15, 2026"], answer: "Lakeside Clinic: your plan renews on April 15, 2026" }, change: "Set Message Settings!B2.", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "{{Company}}: your plan renews on {{Renewal Date}}" }], run: "createDrafts", expected: "Every subject starts with the company.", expect: [{ type: "draft", to: "ben@lakeside.example", subject: "Lakeside Clinic: your plan renews on April 15, 2026" }], explain: "Every column is a placeholder; no code changed." },
    { id: "e3", title: "A typo in the template", start: "sample", predict: { question: "Change {{Plan}} in the Body to {{Plann}}. How many drafts are created?", choices: ["0", "3", "6"], answer: "0" }, change: "Edit Message Settings!B3.", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B3", value: BODY.replace("{{Plan}}", "{{Plann}}") }], run: "createDrafts", expected: "No drafts; rows say unknown placeholder {{Plann}}.", expect: [{ type: "draftCount", count: 1 }, { type: "cell", sheet: "Recipients", a1: "F2", value: "Skipped: unknown placeholder {{Plann}}" }], explain: "A template mistake stops every draft instead of reaching every customer." },
    { id: "e4", title: "A copy to the account manager", start: "sample", predict: { question: "Set CC to accounts@example.com. Who is copied on Emma's draft?", choices: ["accounts@example.com", "Nobody", "Emma twice"], answer: "accounts@example.com" }, change: "Set Message Settings!B5.", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B5", value: "accounts@example.com" }], run: "createDrafts", expected: "Every new draft has the CC.", expect: [{ type: "draft", to: "emma.wong@example.com", cc: "accounts@example.com" }], explain: "Options are passed as the fourth argument of createDraft()." },
    { id: "e5", title: "Clear Dev's status", start: "sample", predict: { question: "Clear Dev's Draft Status and create drafts. What happens?", choices: ["Dev gets a second draft", "Nothing for Dev", "An error"], answer: "Dev gets a second draft" }, change: "Clear Recipients!F5.", ops: [{ op: "setCell", sheet: "Recipients", a1: "F5", value: "" }], run: "createDrafts", expected: "Dev now has two drafts in Gmail.", expect: [{ type: "draftCount", count: 2, to: "dev.patel@example.org" }], explain: "The status column is the script's memory; editing it by hand changes what the script believes." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the merge", objective: "Follow the sample data through the code.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview messages and read the Problem column.", "Which row is left alone?", "Which GmailApp method makes a draft?"], verify: { answers: [{ q: "How many drafts does createDrafts create with the sample data?", accept: ["3", "three"] }, { q: "Why is Chloé Martin skipped?", accept: ["invalid email address", "invalid email", "her address is invalid", "no dot after the @", "the address has no dot", "the email is invalid"] }, { q: "Which GmailApp method creates a draft?", accept: ["createDraft", "createDraft()", "GmailApp.createDraft", "GmailApp.createDraft()"] }] }, solution: { text: "3; her address chloe.martin@example has no dot after the @; GmailApp.createDraft()." }, explanation: "Preview first, then create." },
    { id: "x2", kind: "modify", title: "A shorter date", objective: "Change how dates appear in messages.", instructions: "Write dates as 1 Apr 2026 instead of April 1, 2026.", starter: { dataset: "sample", code: "solution" }, expected: "Ana's subject is Your Pro plan renews on 1 Apr 2026.", hints: ["Look at DRAFT_CONFIG.", "Day d, month MMM, year yyyy.", "Only the pattern changes."], verify: { cases: [{ dataset: "sample", run: "createDrafts", expect: [{ type: "draft", to: "ana.silva@example.com", subject: "Your Pro plan renews on 1 Apr 2026" }] }] }, solution: { patches: [{ file: "Code.gs", find: "dateFormat: \"MMMM d, yyyy\"", replace: "dateFormat: \"d MMM yyyy\"" }] }, explanation: "Formatting lives in configuration, so wording changes are one-line edits." },
    { id: "x3", kind: "build", title: "Skip opted-out customers", objective: "Respect a customer's choice in the data.", instructions: "If Recipients has an Opted Out column and it says Yes, skip the row with the reason opted out.", starter: { dataset: "sample", code: "solution" }, expected: "With Opted Out = Yes for Ben, Ben gets no draft and the reason opted out.", hints: ["Records already contain every column.", "Check it in validateRecipient() after the name check.", "Compare in lower case."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Recipients", a1: "H1", value: "Opted Out" }, { op: "setCell", sheet: "Recipients", a1: "H3", value: "Yes" }], run: "createDrafts", expect: [{ type: "cell", sheet: "Recipients", a1: "F3", value: "Skipped: opted out" }, { type: "draftCount", count: 0, to: "ben@lakeside.example" }] }, { dataset: "sample", run: "createDrafts", expect: [{ type: "log", equals: CREATE_LOG, label: "Without the column nothing changes" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!String(rec.Name || \"\").trim()) return \"Name is empty\";", replace: "  if (!String(rec.Name || \"\").trim()) return \"Name is empty\";\n  if (String(rec[\"Opted Out\"] || \"\").trim().toLowerCase() === \"yes\") return \"opted out\";" }] }, explanation: "Consent is data too; the script must read it every time." },
    { id: "x4", kind: "test", title: "Test spaces in addresses", objective: "Protect validateRecipient() with a test.", instructions: "Add a test: ivan petrov@example.com is an invalid email address. Verify runs your tests on the real code and on a version that only checks for @.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the invalid address test.", "Use { _row: 3, Name: \"Ivan\", Email: \"ivan petrov@example.com\" }.", "Expect \"invalid email address\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))", replace: "if (email.indexOf(\"@\") < 0)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a weak address check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the second row with the same address is a duplicate\"", replace: "    test_(\"an address with a space is invalid\", () => {\n      assertEqual_(validateRecipient({ _row: 3, Name: \"Ivan\", Email: \"ivan petrov@example.com\" }, {}), \"invalid email address\");\n    }),\n    test_(\"the second row with the same address is a duplicate\"" }] }, explanation: "The larger dataset has exactly this row." },
    { id: "x5", kind: "extend", title: "Days left in the message", objective: "Add a computed placeholder.", instructions: "Support {{Days Left}}: whole days from today to the Renewal Date. Add a daysLeft_(rec) helper and use it in fillTemplate().", starter: { dataset: "sample", code: "solution" }, expected: "With \"{{Days Left}} days left\" in the Subject, Ana's subject is 16 days left.", hints: ["Subtracting dates gives milliseconds.", "86400000 ms in a day; round up.", "Handle the key before the column lookup."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "{{Days Left}} days left" }], run: "createDrafts", expect: [{ type: "draft", to: "ana.silva@example.com", subject: "16 days left" }, { type: "draft", to: "emma.wong@example.com", subject: "35 days left" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    if (key === \"First Name\") return String(rec.Name || \"\").trim().split(/\\s+/)[0];", replace: "    if (key === \"First Name\") return String(rec.Name || \"\").trim().split(/\\s+/)[0];\n    if (key === \"Days Left\") return String(daysLeft_(rec));" }, { file: "Code.gs", append: RENEWAL_DAYS_FN }] }, explanation: "Computed placeholders keep the template readable while the code does the arithmetic." },
  ],
  investigations: [
    { id: "d1", title: "A draft to an address that bounces", scenario: "After a change to validateRecipient(), Chloé got a draft to chloe.martin@example, and Gmail would bounce it when someone clicks Send.", start: "sample", patches: [{ file: "Code.gs", find: "  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return \"invalid email address\";", replace: "  if (email.indexOf(\"@\") < 0) return \"invalid email address\";" }], expected: "Chloé is skipped with invalid email address.", actual: "Ran without an error, but the log says Created 4 drafts and one draft is addressed to chloe.martin@example.", symptoms: ["One more draft than before", "Chloé's status says Draft created", "No error anywhere"], objective: "Find why an incomplete address is accepted.", hints: ["Look at Chloé's address carefully.", "What does the check in validateRecipient() test now?", "What should an address have after the @?"], cause: { question: "What is the cause?", options: ["The address check only looks for @, so an address without a domain ending passes", "Gmail is down", "The template is wrong", "Chloé was already drafted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createDrafts", expect: [{ type: "log", equals: CREATE_LOG }, { type: "cell", sheet: "Recipients", a1: "F4", value: "Skipped: invalid email address" }] }] }, explanation: "A strict, simple pattern catches most typing mistakes before they reach Gmail.", prevention: "Keep an address like name@example in the test data." },
    { id: "d2", title: "Customers see empty spaces", scenario: "After a template edit, drafts say Your  plan renews on April 1, 2026, with a gap where the plan should be.", start: "sample", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "Your {{Plan Name}} plan renews on {{Renewal Date}}" }], patches: [{ file: "Code.gs", find: "    if (!(key in rec)) return match;", replace: "    if (!(key in rec)) return \"\";" }], expected: "Rows are skipped with unknown placeholder {{Plan Name}} until the template is fixed.", actual: "Ran without an error, but the log says Created 3 drafts and their subjects read Your  plan renews on …", symptoms: ["Double spaces in subjects", "No skipped rows for the template", "The column is called Plan"], objective: "Find why an unknown placeholder disappears.", hints: ["Compare the placeholder with the column headers.", "What does fillTemplate() return for a name it does not know?", "Who reports unknown placeholders?"], cause: { question: "What is the cause?", options: ["fillTemplate() replaces unknown placeholders with nothing, so unfilledPlaceholders() never sees them", "The Plan column is empty", "Dates are wrong", "Max Drafts is 0"], answer: 0 }, fix: { solution: true, ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "Your {{Plan}} plan renews on {{Renewal Date}}" }] }, verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "Your {{Plan}} plan renews on {{Renewal Date}}" }], run: "createDrafts", expect: [{ type: "draft", to: "ana.silva@example.com", subject: "Your Pro plan renews on April 1, 2026" }] }, { dataset: "sample", ops: [{ op: "setCell", sheet: "Message Settings", a1: "B2", value: "Your {{Plan Name}} plan" }], run: "createDrafts", expect: [{ type: "cell", sheet: "Recipients", a1: "F2", value: "Skipped: unknown placeholder {{Plan Name}}" }] }] }, explanation: "Leaving unknown placeholders visible lets the script catch them; hiding them hides the mistake.", prevention: "Keep the test that reports {{Plann}}." },
    { id: "d3", title: "Every run makes more drafts", scenario: "The team runs Create Gmail drafts each morning, and customers now have two, three, four identical drafts waiting.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(rec[\"Draft Status\"]).indexOf(\"Draft created\") === 0) {", replace: "    if (String(rec[\"Draft Status\"]).indexOf(\"Draft created \") === 1) {" }], expected: "A second run creates nothing.", actual: "Ran without an error, but each run creates 4 drafts, Dev included, and statuses are overwritten.", symptoms: ["Duplicates in Gmail Drafts", "Dev's old draft ID r-0099 is replaced", "The log never says already drafted"], objective: "Find why existing drafts are not recognized.", hints: ["Run twice and count drafts.", "Read the first if in the map of createDrafts().", "What does indexOf() return for a match at the start?"], cause: { question: "What is the cause?", options: ["The check compares indexOf() with 1 instead of 0, so no status ever counts as already drafted", "Gmail deletes drafts", "Draft IDs are random", "The time zone is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["createDrafts", "createDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "cell", sheet: "Recipients", a1: "G5", value: "r-0099" }] }] }, explanation: "The skip rule for finished rows is what makes the script safe to rerun.", prevention: "Keep the run-twice checkpoint from the Build tab as a test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does this project create drafts instead of sending email?", options: ["A person reviews each message before it leaves, so a template mistake does not reach every customer", "Drafts are faster", "Apps Script cannot send email", "Drafts need fewer permissions"], answer: 0, explain: "Draft-first keeps a human in the loop.", misconception: "The script could send; it deliberately does not.", codeRef: "h3", concept: "Draft-first" },
    { id: "q2", category: "concept", type: "mc", q: "What makes a second run of createDrafts() safe?", options: ["Rows whose Draft Status starts with Draft created are left alone", "Gmail refuses duplicates", "The sheet is cleared", "Drafts expire"], answer: 0, explain: "The status column is the record.", misconception: "Gmail happily stores identical drafts.", codeRef: "h4", concept: "Idempotency" },
    { id: "q3", category: "method", type: "mc", q: "Which call adds a CC to a draft?", options: ["GmailApp.createDraft(to, subject, body, { cc: address })", "draft.addCc(address)", "GmailApp.setCc(address)", "createDraft(to, cc, subject, body)"], answer: 0, explain: "Options are the fourth argument.", misconception: "There is no separate CC method on GmailApp.", codeRef: "h3", concept: "Options objects" },
    { id: "q4", category: "method", type: "mc", q: "What does Utilities.formatDate(date, tz, \"MMMM d, yyyy\") return for 1 April 2026?", options: ["April 1, 2026", "04/01/2026", "2026-04-01", "Apr 1"], answer: 0, explain: "MMMM is the full month name.", misconception: "The time zone matters for dates near midnight.", codeRef: "h1", concept: "Date formatting" },
    { id: "q5", category: "prediction", type: "predict", q: "What is Ben Okafor's subject with the sample template?", answer: "Your Basic plan renews on April 15, 2026", accept: ["Your Basic plan renews on April 15, 2026"], explain: "Plan and Renewal Date are filled.", misconception: "The subject is a template too.", codeRef: "h1", concept: "Templates" },
    { id: "q6", category: "prediction", type: "predict", q: "With the sample data and Max Drafts set to 1, how many new drafts does one run create?", answer: "1", accept: ["1", "one"], explain: "The rest say Waiting.", misconception: "Waiting rows get drafts on the next run.", codeRef: "h5", concept: "Batch limits" },
    { id: "q7", category: "debugging", type: "error", q: "Drafts show {{Plann}} to customers in a version of the script without unfilledPlaceholders(). What is the safest fix?", options: ["Report unknown placeholders and create no draft for that row until the template is fixed", "Delete the braces in code", "Send anyway", "Rename the column to Plann"], answer: 0, explain: "Stop and report.", misconception: "Silently guessing hides template mistakes.", codeRef: "h1", concept: "Validation" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is previewDrafts() a separate function from createDrafts()?", options: ["People can check every message in a sheet before anything is created in Gmail", "Gmail requires it", "It is faster", "To send email"], answer: 0, explain: "Preview, then act.", misconception: "Both use the same buildMessage(), so the preview matches the drafts.", codeRef: "h3", concept: "Preview" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so a reply goes to support: GmailApp.createDraft(to, subject, body, { ____: \"support@example.com\" })", answer: "replyTo", accept: ["replyTo"], explain: "replyTo sets the Reply-To address.", misconception: "from requires a verified alias.", codeRef: "h3", concept: "Options" },
    { id: "q10", category: "transfer", type: "short", q: "Which other message would you generate as drafts from a sheet, and which column would stop a row?", answer: "Interview invitations (missing interview date), invoices due (amount 0), volunteer shifts (no shift time), parent updates (no consent).", rubric: ["Names a message type", "Names a validation that skips a row", "Keeps a person reviewing before sending"], explain: "Draft-first mail merge fits many tasks.", misconception: "Every row needs a reason to skip, not only a reason to send.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Gmail draft builder", focus: "how a row and a template become a personalized draft, and how a second run is kept safe",
    planVars: { MESSAGE: "a monthly reminder to members whose subscription renews soon" },
    planTask: "I want a Google Apps Script that creates personalized Gmail drafts (never sends) from a sheet for {{MESSAGE}}, using a subject and body template with placeholders.",
    modifyVars: { FEATURES: "An Opted Out column; a Reply-To setting; an HTML version of the body" },
    modifyTask: "Add these features: {{FEATURES}}. Keep creating drafts only; never send.",
    modifyTitle: "Grow the draft builder", modifyWhen: "When your team needs consent, replies and formatting.",
    symptom: "Every morning run creates another copy of the same draft for each customer",
    constraints: "Create drafts only, never send; skip rows that already have a draft; report a reason for every skipped row; at most Max Drafts drafts per run; never change columns other than Draft Status and Draft ID",
  }),
  tests: [
    { id: "t1", name: "Drafts are created for valid rows only", kind: "local", dataset: "sample", run: "createDrafts", expect: [{ type: "draftCount", count: 4 }, { type: "draft", to: "ana.silva@example.com", subject: "Your Pro plan renews on April 1, 2026", includes: ANA_BODY }, { type: "draftCount", count: 0, to: "chloe.martin@example" }], explain: "Three new drafts plus Dev's old one." },
    { id: "t2", name: "Statuses and IDs are written back", kind: "local", dataset: "sample", run: "createDrafts", expect: [{ type: "sheetValues", sheet: "Recipients", range: "F1:G7", values: AFTER }, { type: "log", equals: CREATE_LOG }], explain: "The record of each row." },
    { id: "t3", name: "Nothing is ever sent", kind: "local", dataset: "sample", runs: ["previewDrafts", "createDrafts"], expect: [{ type: "noSend" }], explain: "Draft-first." },
    { id: "t4", name: "Preview does not touch Gmail", kind: "local", dataset: "sample", run: "previewDrafts", expect: [{ type: "gmailUnchanged" }, { type: "sheetValues", sheet: "Draft Preview", range: "E1:E7", values: PREVIEW_PROBLEMS }], explain: "Look before creating." },
    { id: "t5", name: "A second run creates no duplicates", kind: "local", dataset: "sample", runs: ["createDrafts", "createDrafts"], expect: [{ type: "draftCount", count: 4 }], explain: "Idempotent." },
    { id: "t6", name: "An empty subject stops the run", kind: "local", dataset: "invalid", run: "createDrafts", expect: [{ type: "throws", message: "Message Settings: Subject is empty." }, { type: "gmailUnchanged" }], explain: "Fail fast." },
    { id: "t7", name: "Larger data: capitals, spaces, duplicates and the limit", kind: "local", dataset: "larger", run: "createDrafts", expect: [{ type: "draft", to: "george.li@example.com", includes: "Hi George," }, { type: "cell", sheet: "Recipients", a1: "F11", value: "Skipped: invalid email address" }, { type: "cell", sheet: "Recipients", a1: "F10", value: "Skipped: duplicate of row 2" }, { type: "cell", sheet: "Recipients", a1: "F12", value: "Waiting: limit of 5 drafts per run" }], explain: "Real data is messy." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupDraftBuilder", "setupDraftBuilder", "onOpen"], expect: [{ type: "menu", name: "Drafts", items: MENU }, { type: "rowCount", sheet: "Recipients", rows: 4 }, { type: "rowCount", sheet: "Message Settings", rows: 5 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Gmail: drafts appear in Drafts", kind: "manual", manual: "Install the script with your own address in the practice rows, run createDrafts, open Gmail → Drafts, check the subject, body and date of one draft, and delete the practice drafts yourself. Do not click Send on practice drafts addressed to anyone else.", explain: "Drafts can only be checked in real Gmail." },
  ],
  extension: {
    title: "HTML drafts with a signature",
    brief: "Add an HTML version of each message with the customer's plan in bold and a signature block, while keeping the plain-text body for email clients that show text only.",
    requirements: ["An HTML Body setting with the same placeholders.", "Values are HTML-escaped before they are inserted.", "createDraft() receives options.htmlBody; the plain body stays.", "Preview shows the HTML version as text."],
    acceptance: ["A customer named O'Brien & Sons appears correctly in the HTML.", "Drafts without an HTML Body setting are unchanged.", "All existing tests pass."],
    hints: ["Escape &, <, > and \" before filling.", "options.htmlBody = fillTemplate(settings.html, rec, tz).", "Keep one buildMessage() for both versions."],
  },
  reflection: ["Which message do you still copy and edit by hand?", "Who should click Send, and what should they check first?", "Which columns would you need to stop a message from going out?", "How would you explain the Drafts folder to a colleague who expects the script to send?", "What would you change before using this with a real customer list?"],
  reliability: {
    runTwice: "Rows whose status starts with Draft created are left alone, so a second run creates no duplicates and says how many were already drafted.",
    missingData: "A missing sheet, column, Subject or Body stops the run with a message that names it; a bad row is skipped with a reason.",
    serviceFails: "If Gmail refuses a draft (quota, invalid recipient), the run stops; statuses are written at the end, so check Gmail Drafts and run again.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/), the only scope that covers GmailApp. The script only creates drafts.",
    resources: "Creates Gmail drafts and writes Draft Status, Draft ID and the Draft Preview sheet. Never sends, never deletes.",
    recovery: "Delete unwanted drafts in Gmail and clear their Draft Status and Draft ID cells; the next run makes them again.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupDraftBuilder() once: it creates Recipients with two practice rows addressed to you (the second shows the duplicate rule) and one broken row, and Message Settings with the renewal template.",
    run: "previewDrafts, then createDrafts (or reload the spreadsheet and use the Drafts menu)",
    verify: "One draft to your own address appears in Gmail Drafts with the subject Your Pro plan renews on April 1, 2026; the other rows say why they were skipped.",
    troubleshoot: [
      { problem: "Rows say Skipped: unknown placeholder {{…}}", fix: "The template uses a name that is not a column header. Fix the spelling in Message Settings or add the column." },
      { problem: "Some rows say Waiting: limit of 20 drafts per run", fix: "Run createDrafts again for the next batch, or raise Max Drafts." },
    ],
    reset: "Delete the practice drafts in Gmail, clear Draft Status and Draft ID, and delete the Draft Preview sheet.",
  }),
  recording: {
    hook: "In this lesson we'll turn a customer list into personalized Gmail drafts with Google Apps Script, safely: every message is previewed, bad rows are skipped with a reason, and nothing is ever sent.",
    objectives: ["Create drafts with GmailApp.createDraft()", "Fill placeholders from columns", "Validate recipients", "Make reruns safe"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copying reminders by hand goes wrong.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Data tab.", click: "Data tab", type: "", highlight: "", explain: "Six customers and a template.", expected: "Recipients and Message Settings.", action: { tab: "data" } },
      { title: "Templates", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "{{Column}} becomes the value.", expected: "fillTemplate highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview messages → Run", type: "", highlight: "h2", explain: "Two problems, nothing in Gmail yet.", expected: "Draft Preview.", action: { tab: "run", run: "previewDrafts", sheet: "Draft Preview" } },
      { title: "Validation", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "A reason for every skip.", expected: "validateRecipient highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: how many drafts?", expected: "One step per row.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Create drafts", show: "Run tab.", click: "Function menu → Create Gmail drafts → Run", type: "", highlight: "h3", explain: "Three drafts, nothing sent.", expected: "The Gmail tab.", action: { tab: "run", run: "createDrafts", sheet: "@gmail" } },
      { title: "Run again", show: "Run tab.", click: "Run again", type: "", highlight: "h4", explain: "The status column prevents duplicates.", expected: "Created 0 drafts.", action: { tab: "run", run: "createDrafts", sheet: "Recipients" } },
      { title: "A template typo", show: "Experiment 3.", click: "Experiments → A typo in the template", type: "", highlight: "h1", explain: "One typo stops every draft.", expected: "Skipped rows.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Every run makes more drafts", type: "", highlight: "h4", explain: "indexOf() at the start is 0.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the draft builder", type: "", highlight: "", explain: "Consent, Reply-To and HTML.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a safe mail merge for Gmail. Next, we'll manage the templates themselves in a sheet.",
    optional: "Show the larger dataset: an address in capitals, a space in an address and a duplicate.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupDraftBuilder and complete the authorization.", "Run previewDrafts and show Draft Preview.", "Run createDrafts.", "Open Gmail → Drafts and open the new draft.", "Run createDrafts again and show that nothing new appears.", "Delete the practice draft."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Personalized Gmail Drafts from Google Sheets",
    alt: "Safe Mail Merge in Gmail with Apps Script: Drafts, Not Sends",
    thumbnail: "A spreadsheet row turning into a Gmail draft with a Send button left for a person, text \"Drafts, not sends\".",
    chapters: ["Why drafts, not sends", "The recipients and template", "Filling placeholders", "Formatting dates", "Previewing messages", "Validating recipients", "Creating drafts", "Running twice safely", "Debug duplicate drafts", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object)" },
    { label: "GmailDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-draft" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
  ],
  glossary: [
    ["Draft", "An unsent message saved in Gmail's Drafts folder."],
    ["Mail merge", "Making one personalized message per row from a template."],
    ["Placeholder", "A marker such as {{Plan}} replaced by a value from the row."],
    ["Recipient", "The person a message is addressed to."],
    ["Draft-first", "Creating drafts for a person to review instead of sending automatically."],
    ["Idempotent", "Safe to run again: a second run changes nothing that is already done."],
    ["Quota", "A daily limit Google sets on how much a script can do."],
  ],
};
