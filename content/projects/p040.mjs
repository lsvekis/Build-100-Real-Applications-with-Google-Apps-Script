// Project 40 — Complete Communication Workflow System. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-040-communication-workflow-system/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-040-communication-workflow-system/solution/Code.gs", import.meta.url), "utf8");
const S_STATUS = "  // Step 5: Replied, Sent, Prepared or Draft missing, from Gmail.\n  return \"Prepared\";";
const S_RENDER = "  // Step 3: fill {{Column}} placeholders from the contact.\n  return String(text);";
const S_PREP = "  // Step 4: create drafts for Ready recipients, record them in Outbox and the Audit Log. Never send.";
const STAGE2 = stubFunctions(SRC, { render: S_RENDER, prepareCampaignDrafts: S_PREP, outboxStatus: S_STATUS });
const STAGE3 = stubFunctions(SRC, { prepareCampaignDrafts: S_PREP, outboxStatus: S_STATUS });
const STAGE4 = stubFunctions(SRC, { outboxStatus: S_STATUS });

const ME = "learner@example.com";
const C = [["Email", "First Name", "Last Name", "Company", "Segment", "Opted Out"],
  ["ana.silva@example.com", "Ana", "Silva", "Lakeside Foods", "Customers", ""],
  ["ben@lakeside.example", "Ben", "Okafor", "Lakeside Legal", "Partners", ""],
  ["farah@cedar.example", "Farah", "Haddad", "Cedar Studio", "Customers", ""],
  ["george.li@lilogistics.example", "George", "Li", "Li Logistics", "Customers", "Yes"],
  ["keiko@sato.example", "Keiko", "Sato", "Sato Design", "Customers", ""],
  ["luis.ortega example.org", "Luis", "Ortega", "Ortega & Co", "Customers", ""],
  ["maya.chen@example.com", "Maya", "Chen", "Chen Bakery", "Customers", ""],
  ["priya.nair@example.com", "", "Nair", "Nair Travel", "Customers", ""]];
const SPRING_BODY = "Hi {{First Name}},\n\nOur spring catalogue is ready, with new options for {{Company}}.\n\nReply to this email if you would like a copy.\n\nSam Rivera\nNorthwind";
const T = [["Template ID", "Subject", "Body", "Approved"],
  ["T-SPRING", "Spring update for {{Company}}", SPRING_BODY, "Yes"],
  ["T-PARTNER", "Partner meeting in April", "Hi {{First Name}},\n\nCan we meet in April to plan the next quarter?\n\nSam", ""]];
const CA = [["Campaign", "Template", "Segment", "Status", "Approved By"],
  ["SPRING-26", "T-SPRING", "Customers", "Approved", "Dana Fox"],
  ["PARTNER-Q2", "T-PARTNER", "Partners", "Approved", "Dana Fox"],
  ["NEWS-APR", "T-SPRING", "Customers", "Draft", ""]];
const O = [["Campaign", "Email", "Name", "Subject", "Draft ID", "Status", "Prepared At", "Last Checked"],
  ["WINTER-25", "ana.silva@example.com", "Ana Silva", "Winter offers for Lakeside Foods", "r-0070", "Prepared", "2026-02-02", ""],
  ["WINTER-25", "keiko@sato.example", "Keiko Sato", "Winter offers for Sato Design", "r-0071", "Prepared", "2026-02-02", ""],
  ["WINTER-25", "farah@cedar.example", "Farah Haddad", "Winter offers for Cedar Studio", "r-0072", "Prepared", "2026-02-02", ""],
  ["SPRING-26", "maya.chen@example.com", "Maya Chen", "Spring update for Chen Bakery", "r-0090", "Prepared", "2026-03-13", ""]];
const AUDIT = [["Time", "User", "Action", "Campaign", "Details"], ["2026-03-13", "dana.fox@northwind.example", "Approved", "SPRING-26", "Template T-SPRING approved"]];
const SET = [["Setting", "Value"], ["Max Drafts Per Run", 20]];
const TH = [
  { id: "w-ana", labels: [], messages: [{ from: "Sam Rivera <" + ME + ">", to: "ana.silva@example.com", subject: "Winter offers for Lakeside Foods", date: "2026-02-03T15:00:00Z", body: "Hi Ana, …", unread: false }, { from: "Ana Silva <ana.silva@example.com>", to: ME, subject: "Re: Winter offers for Lakeside Foods", date: "2026-02-04T10:00:00Z", body: "Yes please, send the price list." }] },
  { id: "w-keiko", labels: [], messages: [{ from: ME, to: "keiko@sato.example", subject: "Winter offers for Sato Design", date: "2026-02-03T15:05:00Z", body: "Hi Keiko, …" }] },
  { id: "w-other", labels: [], messages: [{ from: "farah@cedar.example", to: ME, subject: "Winter offers for Cedar Studio?", date: "2026-02-05T10:00:00Z", body: "Did you send something?" }] },
];
const DRAFTS = [{ id: "r-0090", to: "maya.chen@example.com", subject: "Spring update for Chen Bakery", body: "Hi Maya,\n\nOur spring catalogue is ready…", date: "2026-03-13T15:00:00Z" }];
const MORE_C = C.concat([
  ["FARAH@CEDAR.EXAMPLE", "Farah", "Haddad", "Cedar Studio", "Customers", ""],
  ["tomas@example.org", "Tomás", "Ruiz", "Café Ruiz & Hijos", "Customers", ""],
  ["olga@example.net", "Olga", "Ivanova", "", "Customers", ""],
]);
const ds = (label, sheets) => ({ label, sheets, gmail: { labels: [], threads: TH, drafts: DRAFTS } });
const BASE = { "Contacts": C, "Templates": T, "Campaigns": CA, "Outbox": O, "Audit Log": AUDIT, "Workflow Settings": SET };
const PREVIEW_LOG = "SPRING-26: 3 ready, 4 skipped · PARTNER-Q2: template T-PARTNER is not approved. Nothing was created.";
const PREP_LOG = "Prepared 3 draft(s): SPRING-26 3 · PARTNER-Q2 blocked (template T-PARTNER is not approved). Nothing was sent.";
const TRACK_LOG = "Tracked 4 message(s): 1 replied, 1 sent, 1 prepared, 1 draft missing. Gmail was not changed.";
const CHECKS = [["Check"], ["Ready"], ["Ready"], ["Skipped: opted out"], ["Ready"], ["Skipped: invalid email"], ["Skipped: already prepared"], ["Skipped: missing First Name"], ["Blocked: template T-PARTNER is not approved"]];
const SUBJ = [["Subject"], ["Spring update for Lakeside Foods"], ["Spring update for Cedar Studio"], [""], ["Spring update for Sato Design"], [""], [""], [""], [""]];
const TRACKED = [["Status"], ["Replied"], ["Sent"], ["Draft missing"], ["Prepared"]];
const ANA = "Hi Ana,\n\nOur spring catalogue is ready, with new options for Lakeside Foods.\n\nReply to this email if you would like a copy.\n\nSam Rivera\nNorthwind";
const MENU = ["Preview campaigns→previewCampaigns", "Prepare approved drafts→prepareCampaignDrafts", "Track outbox→trackOutbox"];
const cell = (sheet, a1, value) => ({ op: "setCell", sheet, a1, value });
const REPORT_FN = `/** Logs Outbox statuses per campaign, campaigns in alphabetical order. */
function campaignReport() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.outbox).getDataRange().getValues().slice(1);
  const order = ["Replied", "Sent", "Prepared", "Draft missing"];
  const by = {};
  rows.forEach(r => { const c = by[r[0]] || (by[r[0]] = {}); c[r[5]] = (c[r[5]] || 0) + 1; });
  const parts = Object.keys(by).sort().map(id => id + " " + order.filter(s => by[id][s]).map(s => by[id][s] + " " + s.toLowerCase()).join(", "));
  console.log("Outbox by campaign: " + (parts.join(" · ") || "empty"));
  return by;
}`;
const STOP_FN = `/** Marks a contact as Opted Out and records it in the Audit Log. */
function optOut_(email) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(FLOW.contacts);
  const values = sheet.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[0]).trim().toLowerCase() === email);
  if (i < 1 || String(values[i][5]).trim().toLowerCase() === "yes") return;
  sheet.getRange(i + 1, 6).setValue("Yes");
  audit_(ss, "Opted out", "", email + " replied STOP");
}`;
const TRACE_C = JSON.stringify(C.slice(1).map((r, i) => [r[0], r[1] || "(no first name)", r[5], CHECKS[i + 1][0]]));

export default {
  number: 40,
  difficulty: "Advanced",
  learningMinutes: 90,
  quickVideoMinutes: 12,
  completeVideoMinutes: 30,
  description: "The Collection 4 capstone: a complete, safe communication workflow in one spreadsheet. Templates and campaigns need an approval before anything happens, contacts can opt out, messages are prepared as Gmail drafts with a per-run limit, the Outbox follows each draft until it is sent or answered, and every action, including blocked campaigns, is written to an Audit Log.",
  problem: "Team emails to customers start as copy-paste mail merges: nobody knows which template was approved, opted-out people are emailed again, the same person gets two copies, and afterwards no one can say who sent what or whether anyone replied.",
  audience: "Small teams that email customers, members or partners: marketing, account management, associations, schools.",
  value: "Every message can be traced from approved template to draft to sent to reply, and nothing reaches Gmail without two approvals and the contact's consent.",
  preview: "With the sample data the SPRING-26 campaign is approved for Customers. The preview shows Ana, Farah and Keiko as Ready; George opted out, Luis's address is invalid, Maya already has a draft and Priya has no first name for {{First Name}}. PARTNER-Q2 is blocked because its template is not approved. Preparing creates three drafts, adds them to the Outbox and marks the campaign Prepared. Tracking the Outbox then shows that Ana replied to last winter's email, Keiko's was sent, Farah's draft was deleted and Maya's is still waiting.",
  prerequisites: ["Projects 31–39 (Gmail drafts, templates, tracking, approval)."],
  services: ["GmailApp", "SpreadsheetApp", "Session"],
  learningObjectives: [
    "Combine templates, contacts and campaigns into one data model with clear sheets.",
    "Require approvals for templates and campaigns before any draft is created.",
    "Check each recipient: consent, valid address, duplicates, earlier drafts and missing values.",
    "Prepare drafts with a per-run limit and record them in an Outbox.",
    "Track drafts in Gmail: still a draft, sent, replied or missing.",
    "Keep an Audit Log of every preview, preparation, block and tracking run.",
  ],
  concepts: {
    js: [
      { name: "Objects as records", text: "Each contact becomes { Email, First Name, … } from the header row." },
      { name: "Composite keys", text: "\"SPRING-26|ana.silva@example.com\" identifies one message." },
      { name: "Guard functions", text: "campaignProblem() returns a reason or \"\"." },
      { name: "Array.prototype.filter() and map()", text: "Segment, then a check for each contact." },
      { name: "String.prototype.replace() with a callback", text: "Lists and fills placeholders." },
    ],
    services: [
      { name: "GmailApp.createDraft()", text: "One draft per Ready recipient." },
      { name: "GmailApp.getDrafts()", text: "Which Outbox drafts still exist." },
      { name: "GmailApp.search()", text: "in:sent to:… subject:\"…\" finds the sent message." },
      { name: "Session.getEffectiveUser()", text: "Who did it, for the Audit Log." },
    ],
    classes: [
      { name: "Campaign", text: "Campaign, Template, Segment, Status, Approved By." },
      { name: "Outbox row", text: "Campaign, Email, Name, Subject, Draft ID, Status, Prepared At, Last Checked." },
    ],
    methods: [
      { name: "GmailApp.getDrafts()", returns: "GmailDraft[]", params: "", text: "All drafts in the mailbox.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getDrafts()" },
      { name: "GmailApp.search(query, start, max)", returns: "GmailThread[]", params: "String, Integer, Integer", text: "in:sent limits to threads with a message from you.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "The campaign message.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Session.getEffectiveUser()", returns: "User", params: "", text: "The account running the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getEffectiveUser()" },
    ],
    mistakes: [
      "Preparing drafts from a template nobody approved.",
      "Emailing contacts who opted out, or the same person twice.",
      "Leaving {{First Name}} unfilled for contacts without a first name.",
      "Treating every message in a sent thread as a reply, including your own.",
      "Logging only successes, so blocked campaigns leave no trace.",
    ],
    limitations: [
      "Tracking finds sent messages by recipient and exact subject; an edited subject is reported as Draft missing.",
      "Replies are detected by sender address; replies from another address are not seen.",
      "Segments must match exactly, including capital letters.",
      "The script prepares drafts only; sending is always a person's action in Gmail.",
    ],
  },
  requirements: [
    "Contacts (Email, First Name, Last Name, Company, Segment, Opted Out, plus any extra columns usable as placeholders).",
    "Templates (Template ID, Subject, Body, Approved) and Campaigns (Campaign, Template, Segment, Status, Approved By); only Approved campaigns with an approver and an approved template are used.",
    "previewCampaigns(): Ready or a skip reason for each contact in the segment, Blocked: reason for campaigns that cannot run.",
    "prepareCampaignDrafts(): drafts for Ready recipients up to Max Drafts Per Run, Outbox rows, campaign Status Prepared when complete.",
    "trackOutbox(): Replied, Sent, Prepared or Draft missing for each Outbox row, read-only for Gmail.",
    "Audit Log row for every preview, preparation, block and tracking run. Never send email.",
  ],
  entry: "previewCampaigns",
  functions: [
    { name: "previewCampaigns", label: "Preview approved campaigns (no drafts)", file: "Code.gs" },
    { name: "prepareCampaignDrafts", label: "Prepare drafts for approved campaigns", file: "Code.gs" },
    { name: "trackOutbox", label: "Track the Outbox (read-only)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Communication menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupWorkflow", label: "Create the six sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Approvals, recipient checks, drafts, tracking and the audit log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for placeholders, approvals and recipient checks" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with a practice contact, template and campaign" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Campaigns",
  outputSheet: "Outbox",
  datasets: {
    sample: ds("Sample (8 contacts, 2 templates, 3 campaigns, an Outbox from last winter)", BASE),
    larger: ds("Larger (a duplicate contact in capitals, accents and & in a company name, a contact without a company)", Object.assign({}, BASE, { "Contacts": MORE_C })),
    invalid: ds("Invalid contacts sheet (the Email header is spelled E-mail)", Object.assign({}, BASE, { "Contacts": [["E-mail"].concat(C[0].slice(1))].concat(C.slice(1)) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Campaign Preview after previewCampaigns (Check column)", dataset: "sample", run: "previewCampaigns", table: CHECKS, expect: [{ type: "sheetValues", sheet: "Campaign Preview", range: "E1:E9", values: CHECKS }] },
    { label: "Execution log of prepareCampaignDrafts", dataset: "sample", run: "prepareCampaignDrafts", text: PREP_LOG, expect: [{ type: "log", equals: PREP_LOG }] },
  ],
  config: {
    sheets: ["Contacts (one row per person; Opted Out = Yes stops all messages)", "Templates (Approved = Yes before use)", "Campaigns (Status Approved and an Approved By name before use)", "Outbox (one row per prepared message, updated by tracking)", "Audit Log (append-only history)", "Workflow Settings (Max Drafts Per Run)", "Campaign Preview (written by the preview)"],
    values: [{ key: "Max Drafts Per Run", value: "20", note: "1 to 100; run again for the rest" }, { key: "Placeholders", value: "any Contacts column header, for example {{First Name}} or {{Company}}", note: "unknown ones block the campaign" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Session are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "approve", label: "Approvals", kind: "validate", highlight: "h1", input: "Campaign, template", output: "Blocked: reason, or OK", methods: ["campaignProblem()"], text: "Two approvals and known placeholders.", errors: "template … is not approved" },
      { id: "recipients", label: "Recipient checks", kind: "validate", highlight: "h2", input: "Contacts in the segment", output: "Ready or Skipped: reason", methods: ["filter()", "map()"], text: "Consent, address, duplicates, history, data.", errors: "" },
      { id: "draft", label: "Drafts with a limit", kind: "process", highlight: "h3", input: "Ready recipients", output: "Drafts and Outbox rows", methods: ["GmailApp.createDraft()"], text: "Max Drafts Per Run.", errors: "Max Drafts Per Run must be between 1 and 100." },
      { id: "track", label: "Tracking", kind: "process", highlight: "h4", input: "Outbox rows", output: "Replied / Sent / Prepared / Draft missing", methods: ["GmailApp.getDrafts()", "GmailApp.search()"], text: "Read-only.", errors: "" },
      { id: "audit", label: "Audit Log", kind: "output", highlight: "h5", input: "Every action", output: "Time, user, action, campaign, details", methods: ["Session.getEffectiveUser()", "appendRow()"], text: "History that answers who did what.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Two approvals and known placeholders", file: "Code.gs", start: "function campaignProblem(c, templates, fields) {", end: "  if (unknown.length) return \"template \" + c.template + \" uses unknown {{\" + unknown.join(\"}}, {{\") + \"}}\";",
      explain: "A campaign can run only when its template exists and is approved, the campaign has an approver, and every placeholder in the template is a Contacts column. The first problem found is returned as a sentence; an empty string means the campaign may run.",
      why: "Two people agreeing (template and campaign) is the simplest guard against the wrong message going to the wrong list.",
      input: "PARTNER-Q2 with T-PARTNER (Approved empty)", output: "\"template T-PARTNER is not approved\"",
      methods: ["Array.prototype.filter()"], concepts: ["guards", "four-eyes principle"],
      risks: "Checking only the campaign status lets an unreviewed template through.",
      modify: "Expire approvals after 30 days." },
    { id: "h2", title: "Every contact gets a reason", file: "Code.gs", start: "function recipientsFor(c, t, contacts, outboxKeys) {", end: "    return { contact: x, subject: check === \"Ready\" ? render(t.subject, x) : \"\", check };",
      explain: "Contacts in the campaign's segment are checked in order: opted out, invalid address, already prepared for this campaign, a duplicate earlier in the list, and a missing value for a placeholder the template uses. Anything else is Ready, with its subject rendered.",
      why: "Consent and correctness come before convenience; each skip is visible in the preview.",
      input: "Priya (no first name), template uses {{First Name}}", output: "Skipped: missing First Name",
      methods: ["Array.prototype.filter()", "Array.prototype.map()"], concepts: ["consent", "data quality"],
      risks: "Comparing Opted Out with the wrong value emails people who said no (investigation 2).",
      modify: "Skip contacts emailed in the last 7 days." },
    { id: "h3", title: "Drafts, a limit and the Outbox", file: "Code.gs", start: "    ready.forEach(x => {", end: "    if (count === ready.length) campaignSheet.getRange(c.row, 4).setValue(\"Prepared\");",
      explain: "Each Ready recipient gets a draft until Max Drafts Per Run is reached. The Outbox gets a row with the draft ID and the composite key is remembered. The campaign becomes Prepared only when every Ready recipient has a draft; otherwise the next run continues.",
      why: "A limit keeps runs short and quota-friendly; the Outbox is the memory that prevents duplicates.",
      input: "3 Ready, limit 20", output: "3 drafts, 3 Outbox rows, SPRING-26 Prepared",
      methods: ["GmailApp.createDraft()", "Sheet.appendRow()", "Range.setValue()"], concepts: ["batching", "idempotency"],
      risks: "Marking the campaign Prepared before all drafts exist would strand the rest.",
      modify: "Add a Scheduled For date to campaigns." },
    { id: "h4", title: "What happened to each draft", file: "Code.gs", start: "function outboxStatus(r, drafts, me) {", end: "  return drafts[String(r[4])] ? \"Prepared\" : \"Draft missing\";",
      explain: "Sent threads to the recipient with the exact subject are searched. If one exists, the row is Replied when the recipient wrote in it, otherwise Sent. Without a sent thread the draft ID decides: still a draft is Prepared, gone is Draft missing.",
      why: "The Outbox tells the team what still needs attention without anyone opening Gmail.",
      input: "Keiko's winter email (sent, no answer)", output: "Sent",
      methods: ["GmailApp.search()", "GmailThread.getMessages()"], concepts: ["reconciliation", "read-only tracking"],
      risks: "Checking for any message not from the recipient counts your own message as a reply (investigation 3).",
      modify: "Opt contacts out when they reply STOP (exercise 5)." },
    { id: "h5", title: "The Audit Log", file: "Code.gs", start: "function audit_(ss, action, campaign, details) {", end: "  ss.getSheetByName(FLOW.audit).appendRow([new Date(), Session.getEffectiveUser().getEmail(), action, campaign, details]);",
      explain: "Every function writes one or more rows: when, who (the account running the script), what (Preview, Prepared drafts, Blocked, Tracked), which campaign and details. Rows are only ever appended.",
      why: "When a customer asks why they got an email, the log answers it.",
      input: "prepareCampaignDrafts on the sample", output: "Prepared drafts · SPRING-26 · 3 draft(s) for Customers; Blocked · PARTNER-Q2",
      methods: ["Session.getEffectiveUser()", "Sheet.appendRow()"], concepts: ["audit trails", "accountability"],
      risks: "Logging only successes hides blocked or failed runs.",
      modify: "Protect the Audit Log sheet so only the script's owner can edit it." },
  ],
  buildSteps: [
    { title: "Look at the workflow", action: "Open Contacts, Templates, Campaigns and Outbox.", control: "Data tab", data: "8 contacts, 2 templates (1 approved), 3 campaigns (2 approved), 4 Outbox rows.", expected: "Which campaign will be blocked, and why?", explain: "PARTNER-Q2: its template is not approved.", checkpoint: { label: "The workflow sheets are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Contacts", rows: 9 }, { type: "rowCount", sheet: "Campaigns", rows: 4 }, { type: "rowCount", sheet: "Outbox", rows: 5 }] } },
    { title: "Approvals and recipient checks", action: "Write campaignProblem() and recipientsFor(). Click Check Step (it runs previewCampaigns).", control: "Check Step", code: STAGE2, expected: "3 Ready, 4 skipped with reasons, PARTNER-Q2 blocked.", explain: "Every row has a reason.", checkpoint: { label: "Checks are right", cases: [{ dataset: "sample", run: "previewCampaigns", expect: [{ type: "sheetValues", sheet: "Campaign Preview", range: "E1:E9", values: CHECKS }, { type: "log", equals: PREVIEW_LOG }, { type: "gmailUnchanged" }] }] } },
    { title: "Render the messages", action: "Write render(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Subjects with each company.", explain: "Placeholders from the contact's columns.", checkpoint: { label: "Subjects are rendered", cases: [{ dataset: "sample", run: "previewCampaigns", expect: [{ type: "sheetValues", sheet: "Campaign Preview", range: "D1:D9", values: SUBJ }] }] } },
    { title: "Prepare drafts", action: "Write prepareCampaignDrafts(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "3 drafts, 3 Outbox rows, SPRING-26 Prepared, 2 audit rows.", explain: "Recorded, limited, never sent.", checkpoint: { label: "Drafts are prepared and recorded", cases: [{ dataset: "sample", run: "prepareCampaignDrafts", expect: [{ type: "draft", to: "ana.silva@example.com", subject: "Spring update for Lakeside Foods", includes: ANA }, { type: "draftCount", count: 4 }, { type: "rowCount", sheet: "Outbox", rows: 8 }, { type: "cell", sheet: "Campaigns", a1: "D2", value: "Prepared" }, { type: "rowCount", sheet: "Audit Log", rows: 4 }, { type: "log", equals: PREP_LOG }, { type: "noSend" }] }] } },
    { title: "Track the Outbox", action: "Write outboxStatus(). Click Check Step (it runs trackOutbox).", control: "Check Step", code: "@solution", expected: "Replied, Sent, Draft missing, Prepared.", explain: "Read-only reconciliation.", checkpoint: { label: "Outbox statuses are tracked", cases: [{ dataset: "sample", run: "trackOutbox", expect: [{ type: "sheetValues", sheet: "Outbox", range: "F1:F5", values: TRACKED }, { type: "log", equals: TRACK_LOG }, { type: "gmailUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_C};
  return [{ label: "SPRING-26", detail: "template T-SPRING approved, campaign approved by Dana Fox, placeholders First Name and Company are Contacts columns", state: "OK" }]
    .concat(rows.map(r => ({ label: r[0], detail: "first name " + r[1] + (r[2] ? ", opted out" : ""), state: r[3] })))
    .concat([{ label: "PARTNER-Q2", detail: "template T-PARTNER has no approval", state: "Blocked" }]);
}`,
  experiments: [
    { id: "e1", title: "George opts back in", start: "sample", predict: { question: "George asks to receive news again and you clear his Opted Out cell. How many recipients are Ready?", choices: ["4", "3", "5"], answer: "4" }, change: "Clear Contacts!F5.", ops: [cell("Contacts", "F5", "")], run: "previewCampaigns", expected: "SPRING-26: 4 ready, 3 skipped.", expect: [{ type: "log", includes: "SPRING-26: 4 ready, 3 skipped" }, { type: "draftCount", count: 1 }], explain: "Consent is data; the preview follows it immediately." },
    { id: "e2", title: "Approve the partner template", start: "sample", predict: { question: "The partner template is approved. Who gets a draft for PARTNER-Q2?", choices: ["Ben", "Nobody", "All customers"], answer: "Ben" }, change: "Set Templates!D3 to Yes.", ops: [cell("Templates", "D3", "Yes")], run: "prepareCampaignDrafts", expected: "Ben, the only contact in Partners.", expect: [{ type: "draft", to: "ben@lakeside.example", subject: "Partner meeting in April", includes: "Hi Ben," }, { type: "log", includes: "PARTNER-Q2 1" }], explain: "The campaign was approved already; the template approval was the missing half." },
    { id: "e3", title: "A typo in a placeholder", start: "sample", predict: { question: "The spring subject is changed to Spring update for {{Company Name}}. How many new drafts are prepared?", choices: ["0", "3", "4"], answer: "0" }, change: "Set Templates!B2.", ops: [cell("Templates", "B2", "Spring update for {{Company Name}}")], run: "prepareCampaignDrafts", expected: "SPRING-26 is blocked; only Maya's old draft exists.", expect: [{ type: "draftCount", count: 1 }, { type: "log", includes: "SPRING-26 blocked (template T-SPRING uses unknown {{Company Name}})" }], explain: "A blocked campaign is better than 3 emails with {{Company Name}} in the subject." },
    { id: "e4", title: "A small batch", start: "sample", predict: { question: "Max Drafts Per Run is 2. What is SPRING-26's Status afterwards?", choices: ["Approved", "Prepared", "Draft"], answer: "Approved" }, change: "Set Workflow Settings!B2 to 2.", ops: [cell("Workflow Settings", "B2", 2)], run: "prepareCampaignDrafts", expected: "2 drafts; the campaign stays Approved so the next run continues.", expect: [{ type: "cell", sheet: "Campaigns", a1: "D2", value: "Approved" }, { type: "log", includes: "stopped at Max Drafts Per Run (2)" }, { type: "rowCount", sheet: "Outbox", rows: 7 }], explain: "The Outbox remembers who has a draft, so the next run only does Keiko." },
    { id: "e5", title: "Keiko answers", start: "sample", predict: { question: "Keiko replies to last winter's email. What does tracking show for her row?", choices: ["Replied", "Sent", "Draft missing"], answer: "Replied" }, change: "Add Keiko's reply to her thread.", ops: [{ op: "addMessage", thread: "w-keiko", from: "Keiko Sato <keiko@sato.example>", to: ME, subject: "Re: Winter offers for Sato Design", date: "2026-03-15T10:00:00Z", body: "Interested, please call me." }], run: "trackOutbox", expected: "Keiko's row becomes Replied.", expect: [{ type: "cell", sheet: "Outbox", a1: "F3", value: "Replied" }, { type: "log", includes: "2 replied" }], explain: "Tracking reads Gmail; it never changes it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the workflow", objective: "Follow the sample through approvals and checks.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview campaigns.", "Look at Priya's row in Contacts.", "Which sheet has a row for every action?"], verify: { answers: [{ q: "Why does Priya get no draft?", accept: ["missing first name", "she has no first name", "no first name", "first name is empty", "skipped: missing first name"] }, { q: "Why is PARTNER-Q2 blocked?", accept: ["template not approved", "the template is not approved", "t-partner is not approved", "template t-partner is not approved"] }, { q: "Which sheet records every preview, preparation and tracking run?", accept: ["Audit Log", "audit log", "the audit log"] }] }, solution: { text: "The template uses {{First Name}} and her First Name is empty; T-PARTNER has no approval; Audit Log." }, explanation: "Approvals, checks, history." },
    { id: "x2", kind: "modify", title: "Last name first", objective: "Change how names are shown.", instructions: "Show names as Last, First (Silva, Ana) in the preview and the Outbox. A contact with only a last name shows just that name.", starter: { dataset: "sample", code: "solution" }, expected: "Silva, Ana; Nair.", hints: ["Only fullName() builds names.", "Keep both parts in variables.", "Use the comma form only when both exist."], verify: { cases: [{ dataset: "sample", run: "previewCampaigns", expect: [{ type: "cell", sheet: "Campaign Preview", a1: "C2", value: "Silva, Ana" }, { type: "cell", sheet: "Campaign Preview", a1: "C8", value: "Nair" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  return (String(x[\"First Name\"]).trim() + \" \" + String(x[\"Last Name\"]).trim()).trim();", replace: "  const first = String(x[\"First Name\"]).trim(), last = String(x[\"Last Name\"]).trim();\n  return first && last ? last + \", \" + first : (first || last);" }] }, explanation: "One helper, used everywhere, means one change." },
    { id: "x3", kind: "build", title: "Outbox by campaign", objective: "Write a report from the Outbox.", instructions: "Add campaignReport(). It groups Outbox rows by campaign (alphabetically) and logs the statuses in the order replied, sent, prepared, draft missing: Outbox by campaign: SPRING-26 1 prepared · WINTER-25 1 replied, 1 sent, 1 draft missing.", starter: { dataset: "sample", code: "solution" }, expected: "After tracking: SPRING-26 1 prepared · WINTER-25 1 replied, 1 sent, 1 draft missing", hints: ["Campaign is column A, Status column F.", "Count into by[campaign][status].", "Keep a fixed order list for statuses."], verify: { cases: [{ dataset: "sample", runs: ["trackOutbox", "campaignReport"], expect: [{ type: "log", equals: "Outbox by campaign: SPRING-26 1 prepared · WINTER-25 1 replied, 1 sent, 1 draft missing" }] }] }, solution: { patches: [{ file: "Code.gs", append: REPORT_FN }] }, explanation: "The Outbox answers \"how did the campaign do?\"." },
    { id: "x4", kind: "test", title: "Test spaces in placeholders", objective: "Protect placeholders() with a test.", instructions: "Add a test: placeholders(\"Hi {{ First Name }}\") returns [\"First Name\"]. Verify runs your tests on the real code and on a version that does not trim.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Spaces inside the braces.", "Expect [\"First Name\"]."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  String(text).replace(/\\{\\{([^}]+)\\}\\}/g, (m, k) => { if (out.indexOf(k.trim()) < 0) out.push(k.trim()); return m; });", replace: "  String(text).replace(/\\{\\{([^}]+)\\}\\}/g, (m, k) => { if (out.indexOf(k) < 0) out.push(k); return m; });" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches untrimmed placeholders" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"render fills placeholders from the contact\"", replace: "    test_(\"spaces inside braces are ignored\", () => {\n      assertEqual_(placeholders(\"Hi {{ First Name }}\"), [\"First Name\"]);\n    }),\n    test_(\"render fills placeholders from the contact\"" }] }, explanation: "People type templates by hand; spaces happen." },
    { id: "x5", kind: "extend", title: "Reply STOP to opt out", objective: "Turn a reply into a consent change.", instructions: "When trackOutbox() finds a reply from the recipient that contains the word STOP, set the contact's Opted Out to Yes (once) and add an Opted out row to the Audit Log.", starter: { dataset: "sample", code: "solution" }, expected: "After Keiko replies STOP, her Opted Out is Yes and the log says so.", hints: ["Check the reply's getPlainBody() with /\\bstop\\b/i.", "Find the contact's row in Contacts by email.", "Call audit_() with the action Opted out."], verify: { cases: [{ dataset: "sample", ops: [{ op: "addMessage", thread: "w-keiko", from: "keiko@sato.example", to: ME, subject: "Re: Winter offers for Sato Design", date: "2026-03-15T10:00:00Z", body: "STOP please, no more offers." }], run: "trackOutbox", expect: [{ type: "cell", sheet: "Contacts", a1: "F6", value: "Yes" }, { type: "js", expr: "vals('Audit Log').some(r => r[2] === 'Opted out' && String(r[4]).indexOf('keiko@sato.example') === 0)", expected: "an Opted out audit row" }, { type: "gmailUnchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    return replied ? \"Replied\" : \"Sent\";", replace: "    if (thread.getMessages().some(m => emailOf(m.getFrom()) === email && /\\bstop\\b/i.test(m.getPlainBody()))) optOut_(email);\n    return replied ? \"Replied\" : \"Sent\";" }, { file: "Code.gs", append: STOP_FN }] }, explanation: "Honouring opt-outs automatically is both polite and, in many places, the law." },
  ],
  investigations: [
    { id: "d1", title: "Nothing works after an import", scenario: "The contact list was re-imported from another system and now every menu item stops with an error.", start: "invalid", expected: PREVIEW_LOG, actual: "Error: Contacts headers must start with: Email, First Name, Last Name, Company, Segment, Opted Out", symptoms: ["Every function stops", "The error lists the expected headers", "The data looks fine"], objective: "Find which header changed.", hints: ["Read the error.", "Compare Contacts row 1 with the list.", "Look closely at A1."], cause: { question: "What is the cause?", options: ["A1 says E-mail instead of Email, so the columns cannot be trusted", "A contact opted out", "The template is not approved", "The Outbox is full"], answer: 0 }, fix: { ops: [cell("Contacts", "A1", "Email")] }, verify: { cases: [{ useCurrentState: true, run: "previewCampaigns", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "Exact headers protect every placeholder and check that depends on them.", prevention: "Protect the header row; import into rows 2 and below only." },
    { id: "d2", title: "George got an offer", scenario: "Someone changed the opt-out check to work with checkboxes. Now George, who opted out, has a spring draft.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(x[\"Opted Out\"]).trim().toLowerCase() === \"yes\") check = \"Skipped: opted out\";", replace: "    if (x[\"Opted Out\"] === true) check = \"Skipped: opted out\";" }], expected: "3 drafts; George skipped.", actual: "Ran without an error, but the log says Prepared 4 draft(s): SPRING-26 4 and George has a draft.", symptoms: ["Opted-out contacts are Ready", "One draft too many", "Nothing else changed"], objective: "Find why Yes no longer counts as opted out.", hints: ["What is in George's Opted Out cell?", "What does the check compare it with now?", "Text \"Yes\" is not the boolean true."], cause: { question: "What is the cause?", options: ["The check now compares with the boolean true, but the sheet holds the text Yes", "George is in another segment", "The template changed", "The Outbox was cleared"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "prepareCampaignDrafts", expect: [{ type: "log", equals: PREP_LOG }, { type: "draftCount", count: 4 }] }] }, explanation: "Consent checks must match how the sheet stores consent.", prevention: "Keep an opted-out contact in the test data and a test for it." },
    { id: "d3", title: "Everyone replied?", scenario: "After a change to outboxStatus(), the Outbox says Keiko replied, but her inbox shows no answer.", start: "sample", patches: [{ file: "Code.gs", find: "    const replied = thread.getMessages().some(m => emailOf(m.getFrom()) === email);", replace: "    const replied = thread.getMessages().some(m => emailOf(m.getFrom()) !== email);" }], expected: TRACK_LOG, actual: "Ran without an error, but the log says Tracked 4 message(s): 2 replied, 1 prepared, 1 draft missing.", symptoms: ["Every sent message looks answered", "No Sent rows", "Replied count too high"], objective: "Find which message is counted as a reply.", hints: ["Who wrote the first message in Keiko's thread?", "What does the comparison test now?", "Your own message is not a reply."], cause: { question: "What is the cause?", options: ["The reply check looks for any message not from the recipient, which includes your own sent message", "Keiko replied from another address", "The subject changed", "The draft still exists"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "trackOutbox", expect: [{ type: "log", equals: TRACK_LOG }, { type: "cell", sheet: "Outbox", a1: "F3", value: "Sent" }] }] }, explanation: "A reply is a message from the recipient, nothing else.", prevention: "Keep a sent thread without a reply in the test data, as Keiko's is." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why do both the template and the campaign need an approval?", options: ["One approves the words, the other approves who receives them; both mistakes are common", "Gmail requires two approvals", "It is faster", "To fill the Audit Log"], answer: 0, explain: "Four-eyes principle.", misconception: "One approval does not cover both decisions.", codeRef: "h1", concept: "Approvals" },
    { id: "q2", category: "concept", type: "mc", q: "Why is a blocked campaign written to the Audit Log?", options: ["Failures and refusals are part of the history people will ask about", "To fill the sheet", "Gmail needs it", "It retries later"], answer: 0, explain: "Audit everything.", misconception: "Logs are not only for successes.", codeRef: "h5", concept: "Audit trails" },
    { id: "q3", category: "method", type: "mc", q: "What does the search in:sent to:keiko@sato.example subject:\"Winter offers for Sato Design\" return?", options: ["Threads with a message you sent to Keiko with that subject", "Only Keiko's replies", "Drafts", "All of Keiko's email"], answer: 0, explain: "in:sent limits to threads with your messages.", misconception: "Drafts are not sent messages.", codeRef: "h4", concept: "Search" },
    { id: "q4", category: "method", type: "mc", q: "How does trackOutbox() know a draft still exists?", options: ["It collects the IDs from GmailApp.getDrafts()", "It opens each draft by URL", "It searches in:drafts", "It reads the Outbox only"], answer: 0, explain: "One call, a lookup object.", misconception: "The Outbox alone cannot know.", codeRef: "h4", concept: "Reconciliation" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample data, how many contacts are Ready for SPRING-26 if Priya's First Name is filled in?", answer: "4", accept: ["4", "four"], explain: "Ana, Farah, Keiko and Priya.", misconception: "George, Luis and Maya are still skipped.", codeRef: "h2", concept: "Checks" },
    { id: "q6", category: "prediction", type: "predict", q: "What does placeholders(\"{{A}} {{B}} {{A}}\") return?", answer: "[\"A\", \"B\"]", accept: ["[\"A\", \"B\"]", "[\"A\",\"B\"]", "A, B", "A,B"], explain: "Each name once, in order.", misconception: "Not three items.", codeRef: "h1", concept: "Placeholders" },
    { id: "q7", category: "debugging", type: "error", q: "An opted-out contact received a draft. Where do you look first?", options: ["The opted-out check in recipientsFor()", "render()", "The Audit Log", "trackOutbox()"], answer: 0, explain: "Investigation 2.", misconception: "The template is not the cause.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does prepareCampaignDrafts() stop at Max Drafts Per Run instead of doing everything?", options: ["Short runs stay within time and Gmail quotas, and the Outbox lets the next run continue safely", "Gmail allows only 20 drafts", "It is required by Sheets", "To make the log shorter"], answer: 0, explain: "Batching with memory.", misconception: "Without the Outbox, batching would cause duplicates.", codeRef: "h3", concept: "Batching" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the composite key used for Outbox lookups: outboxKeys[c.id + \"____\" + x.Email]", answer: "|", accept: ["|"], explain: "A separator that cannot appear in IDs or addresses.", misconception: "Without a separator, keys can collide.", codeRef: "h3", concept: "Composite keys" },
    { id: "q10", category: "transfer", type: "short", q: "Which parts of this workflow would you keep for any automated message system?", answer: "Approval of content and audience, consent checks, a preview, a per-run limit, a record of each message and an audit log.", rubric: ["Names approval", "Names consent", "Names tracking or audit"], explain: "These are the safety rails.", misconception: "Automation without rails scales mistakes.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "communication workflow", focus: "how approvals, recipient checks, the Outbox and the Audit Log work together",
    planVars: { WORK: "our members' newsletter and event announcements" },
    planTask: "I want a Google Apps Script workflow for {{WORK}}: approved templates and campaigns, consent checks, Gmail drafts with a per-run limit, an Outbox that tracks sent and replied messages, and an audit log. It must never send email itself.",
    modifyVars: { FEATURES: "Opt out on a STOP reply; a Scheduled For date per campaign; a weekly summary draft for the team" },
    modifyTask: "Add these features: {{FEATURES}}. Keep both approvals, the consent checks and the audit log.",
    modifyTitle: "Grow the communication workflow", modifyWhen: "When more people and campaigns use it.",
    symptom: "A contact who opted out received a draft",
    constraints: "Two approvals; consent and duplicate checks; drafts only; Max Drafts Per Run; Outbox keys; append-only audit log",
  }),
  tests: [
    { id: "t1", name: "The preview checks every contact and campaign", kind: "local", dataset: "sample", run: "previewCampaigns", expect: [{ type: "sheetValues", sheet: "Campaign Preview", range: "E1:E9", values: CHECKS }, { type: "sheetValues", sheet: "Campaign Preview", range: "D1:D9", values: SUBJ }, { type: "log", equals: PREVIEW_LOG }, { type: "draftCount", count: 1 }], explain: "Approvals, consent, data." },
    { id: "t2", name: "Preparing creates and records drafts", kind: "local", dataset: "sample", run: "prepareCampaignDrafts", expect: [{ type: "draft", to: "keiko@sato.example", subject: "Spring update for Sato Design" }, { type: "rowCount", sheet: "Outbox", rows: 8 }, { type: "cell", sheet: "Outbox", a1: "E8", value: "r-0103" }, { type: "noSend" }], explain: "Drafts and Outbox." },
    { id: "t3", name: "Running again prepares nothing twice", kind: "local", dataset: "sample", runs: ["prepareCampaignDrafts", "prepareCampaignDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "rowCount", sheet: "Outbox", rows: 8 }, { type: "log", equals: "Prepared 0 draft(s): PARTNER-Q2 blocked (template T-PARTNER is not approved). Nothing was sent." }], explain: "Idempotent." },
    { id: "t4", name: "Tracking is read-only and audited", kind: "local", dataset: "sample", runs: ["trackOutbox", "trackOutbox"], expect: [{ type: "sheetValues", sheet: "Outbox", range: "F1:F5", values: TRACKED }, { type: "gmailUnchanged" }, { type: "rowCount", sheet: "Audit Log", rows: 4 }], explain: "Gmail is only read." },
    { id: "t5", name: "Wrong headers stop the run", kind: "local", dataset: "invalid", run: "previewCampaigns", expect: [{ type: "throws", message: "Contacts headers must start with" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: duplicates, accents, missing company", kind: "local", dataset: "larger", run: "prepareCampaignDrafts", expect: [{ type: "log", includes: "SPRING-26 4" }, { type: "draft", to: "tomas@example.org", subject: "Spring update for Café Ruiz & Hijos", includes: "Hi Tomás," }, { type: "draftCount", count: 5 }], explain: "Duplicates and gaps are caught." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupWorkflow", "setupWorkflow", "onOpen", "previewCampaigns"], expect: [{ type: "menu", name: "Communication", items: MENU }, { type: "log", equals: "No approved campaigns. Nothing was created." }, { type: "rowCount", sheet: "Audit Log", rows: 2 }], explain: "Setup creates nothing that can send; the practice campaign still needs approval." },
    { id: "t9", name: "Real Gmail: a full cycle with yourself", kind: "manual", manual: "Install the script, run setupWorkflow, approve T-HELLO (Approved = Yes) and PRACTICE-1 (Status Approved, Approved By your name), run previewCampaigns and prepareCampaignDrafts, open the draft in Gmail and send it to yourself, then run trackOutbox: the row becomes Sent. Reply to it and track again: Replied.", explain: "Drafts, sending by a person and tracking are checked in real Gmail." },
  ],
  extension: {
    title: "Scheduled campaigns and a team summary",
    brief: "Add a Scheduled For date to Campaigns: approved campaigns are prepared only on or after that day. Add weeklySummary(), which creates one draft to the team with the Outbox numbers per campaign and the last week's Audit Log entries.",
    requirements: ["Scheduled For is optional; empty means now.", "The summary is a draft, once per week, logged.", "The summary lists blocked campaigns too.", "All existing checks stay in place."],
    acceptance: ["A campaign scheduled for tomorrow is not prepared today.", "The summary draft matches campaignReport().", "All existing tests pass."],
    hints: ["Compare dates as yyyy-MM-dd strings.", "Reuse the weekly report pattern from Project 37.", "Audit the summary itself."],
  },
  reflection: ["Who should approve templates and campaigns in your team?", "How do people opt out of your emails today?", "What would you want to know when a customer complains about an email?", "Which limit per run fits your Gmail account?", "Which earlier project in this collection would you add to this workflow next?"],
  reliability: {
    runTwice: "Outbox keys stop a second draft for the same campaign and contact; Prepared campaigns are not processed again; tracking twice gives the same statuses.",
    missingData: "Missing sheets or wrong headers stop the run; missing templates, approvals or unknown placeholders block only that campaign; invalid, opted-out, duplicate or incomplete contacts are skipped with a reason.",
    serviceFails: "Each draft is followed by its Outbox row, so a failure part-way leaves a correct Outbox; the campaign stays Approved and the next run continues.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/) to create drafts and read drafts and sent mail.",
    resources: "Writes Campaign Preview, Outbox, Campaigns Status and Audit Log; creates drafts. Never sends, deletes or labels.",
    recovery: "Delete unwanted drafts in Gmail and their Outbox rows, set the campaign back to Approved and prepare again; the Audit Log keeps the history.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupWorkflow() once: it creates the six sheets with you as the only contact, an unapproved template and a campaign in Draft. Approve the template and the campaign yourself to practise the full cycle.",
    run: "previewCampaigns, prepareCampaignDrafts, and later trackOutbox (or use the Communication menu after reloading)",
    verify: "The preview explains every contact; drafts appear in Gmail and in the Outbox; tracking updates the Outbox; the Audit Log has a row for each step.",
    troubleshoot: [
      { problem: "No approved campaigns", fix: "A campaign needs Status Approved and a name in Approved By, and its template needs Approved = Yes." },
      { problem: "Draft missing after sending", fix: "If you edit the subject before sending, tracking cannot match the message. Keep the subject or update the Outbox row." },
    ],
    reset: "Delete the practice drafts, clear Outbox below the header and set the campaign back to Draft. Keep the Audit Log as a record or clear it if it was only practice.",
  }),
  recording: {
    hook: "In this capstone we'll combine everything from the Gmail collection into one safe communication workflow: approved templates and campaigns, consent checks, drafts with a limit, an Outbox that tracks replies, and an audit log.",
    objectives: ["Require two approvals", "Check every recipient", "Prepare and record drafts", "Track and audit"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Mail merges without rails.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sheets", show: "Campaigns.", click: "Run tab → Campaigns", type: "", highlight: "", explain: "Template, segment, approval.", expected: "3 campaigns.", action: { tab: "run", sheet: "Campaigns" } },
      { title: "Approvals", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Two approvals, known placeholders.", expected: "campaignProblem highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: who is Ready?", expected: "One step per contact.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview campaigns → Run", type: "", highlight: "h2", explain: "3 ready, PARTNER-Q2 blocked.", expected: "Campaign Preview.", action: { tab: "run", run: "previewCampaigns", sheet: "Campaign Preview" } },
      { title: "Prepare", show: "Run tab.", click: "Function menu → Prepare drafts → Run", type: "", highlight: "h3", explain: "Drafts and Outbox.", expected: "Outbox rows.", action: { tab: "run", run: "prepareCampaignDrafts", sheet: "Outbox" } },
      { title: "Track", show: "Run tab.", click: "Function menu → Track the Outbox → Run", type: "", highlight: "h4", explain: "Replied, sent, waiting, missing.", expected: "Outbox statuses.", action: { tab: "run", run: "trackOutbox", sheet: "Outbox" } },
      { title: "The Audit Log", show: "Audit Log.", click: "Run tab → Audit Log", type: "", highlight: "h5", explain: "Who did what.", expected: "One row per action.", action: { tab: "run", sheet: "Audit Log" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → George got an offer", type: "", highlight: "h2", explain: "Consent checks.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the communication workflow", type: "", highlight: "", explain: "STOP replies and schedules.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've finished the Gmail collection with a complete communication workflow. Next, the academy moves on to forms, calendars and scheduling.",
    optional: "Show the larger dataset: a duplicate contact in capitals and a company name with accents.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupWorkflow and complete the authorization.", "Approve the template and the campaign in the sheets.", "Run previewCampaigns, then prepareCampaignDrafts.", "Send the draft to yourself from Gmail.", "Run trackOutbox and show the Outbox and Audit Log."],
  },
  publication: {
    title: "Google Apps Script Capstone — A Safe Email Campaign Workflow with Gmail Drafts",
    alt: "Approvals, Consent, Drafts, Tracking and an Audit Log in Google Sheets",
    thumbnail: "A flow of five boxes (Approve, Check, Draft, Track, Audit) over a Gmail draft and a sheet, text \"Email workflow, done safely\".",
    chapters: ["Mail merges without rails", "The six sheets", "Two approvals", "Checking every recipient", "Drafts with a limit", "The Outbox", "Tracking replies", "The Audit Log", "Debug consent", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.getDrafts()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getDrafts()" },
    { label: "GmailApp.search()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
    { label: "Session.getEffectiveUser()", url: "https://developers.google.com/apps-script/reference/base/session#getEffectiveUser()" },
  ],
  glossary: [
    ["Campaign", "One message sent to one segment of contacts."],
    ["Segment", "A group of contacts, such as Customers or Partners."],
    ["Opt out", "A contact's request not to receive messages."],
    ["Outbox", "The record of every prepared message and what happened to it."],
    ["Audit log", "An append-only history of who did what and when."],
    ["Four-eyes principle", "Two people approve before something happens."],
  ],
};
