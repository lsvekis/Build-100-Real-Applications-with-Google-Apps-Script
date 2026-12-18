// Project 34 — Email Follow-Up Tracking System. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-034-email-follow-up-tracking/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-034-email-follow-up-tracking/solution/Code.gs", import.meta.url), "utf8");
const S_DUE = "  // Step 3: the last contact's calendar day plus the days, at midnight.\n  return new Date(lastDate);";
const S_STATUS = "  // Step 3: Done, Replied, Overdue, Due today or Waiting.\n  return current;";
const S_DRAFTS = "  // Step 4: create one follow-up draft for each Overdue row without one.";
const STAGE2 = stubFunctions(SRC, { dueDate: S_DUE, followUpStatus: S_STATUS, createFollowUpDrafts: S_DRAFTS });
const STAGE3 = stubFunctions(SRC, { createFollowUpDrafts: S_DRAFTS });

const ME = "learner@example.com";
const TH = [
  { id: "thread-proposal", labels: ["Follow-up"], messages: [{ from: "Sam Rivera <" + ME + ">", to: "Ana Silva <ana.silva@example.com>", subject: "Proposal for Q2", date: "2026-03-09T15:00:00Z", body: "Here is the proposal." }] },
  { id: "thread-contract", labels: ["Follow-up"], messages: [{ from: ME, to: "Ben Okafor <ben@lakeside.example>", subject: "Contract signature", date: "2026-03-10T14:00:00Z", body: "Could you sign?" }, { from: "Ben Okafor <ben@lakeside.example>", to: ME, subject: "Re: Contract signature", date: "2026-03-12T16:00:00Z", body: "Signed, attached." }] },
  { id: "thread-workshop", labels: ["Follow-up"], messages: [{ from: ME, to: "Farah Haddad <farah@cedar.example>", subject: "Workshop dates", date: "2026-03-13T15:00:00Z", body: "Which dates suit you?" }] },
  { id: "thread-invoice", labels: ["Follow-up"], messages: [{ from: "george.li@lilogistics.example", to: ME, subject: "Invoice 0042", date: "2026-03-10T14:00:00Z", body: "Invoice attached." }, { from: ME, to: "george.li@lilogistics.example", subject: "Re: Invoice 0042", date: "2026-03-11T14:00:00Z", body: "Paid today; can you confirm?" }] },
  { id: "thread-catalog", labels: ["Follow-up"], messages: [{ from: ME, to: "Emma Wong <emma@harborfoods.example>", subject: "Catalog request", date: "2026-03-02T15:00:00Z", body: "Catalog attached." }] },
  { id: "thread-partner", labels: ["Follow-up"], messages: [{ from: ME, to: "Lena Berg <lena@harbor.example>", subject: "Partnership idea", date: "2026-03-13T16:00:00Z", body: "Shall we talk?" }] },
  { id: "thread-news", labels: [], messages: [{ from: "news@shop.example", to: ME, subject: "Weekly deals", date: "2026-03-15T11:00:00Z", body: "Sale" }] },
];
const H = ["Contact", "Email", "Topic", "Thread ID", "Last Contact", "Last From", "Follow-Up Days", "Due", "Status", "Follow-Up Draft"];
const F = [H,
  ["Ana Silva", "ana.silva@example.com", "the Q2 proposal", "thread-proposal", "", "", 3, "", "", ""],
  ["Ben Okafor", "ben@lakeside.example", "the contract", "thread-contract", "", "", 3, "", "", ""],
  ["Farah Haddad", "farah@cedar.example", "workshop dates", "thread-workshop", "", "", 5, "", "", ""],
  ["George Li", "george.li@lilogistics.example", "invoice 0042", "thread-invoice", "", "", 5, "", "", ""],
  ["Emma Wong", "emma@harborfoods.example", "the catalog", "thread-catalog", "", "", 7, "", "Done", ""]];
const S = [["Setting", "Value"], ["Label", "Follow-up"], ["Default Days", 3], ["Message", "Hi {{First Name}},\n\nJust following up on {{Topic}}. Is there anything you need from me?\n\nThanks,\nSam"]];
const MORE_TH = TH.concat([
  { id: "thread-quote", labels: ["Follow-up"], messages: [{ from: ME, to: "\"Murphy, Jo\" <jo@murphy.example>", subject: "Quote for the fit-out", date: "2026-03-06T02:30:00Z", body: "Quote attached." }] },
  { id: "thread-visit", labels: ["Follow-up", "Clients"], messages: [{ from: ME, to: "ops@cedar.example", subject: "Site visit", date: "2026-03-12T14:00:00Z", body: "Does Friday work?" }, { from: "ops@cedar.example", to: ME, subject: "Re: Site visit", date: "2026-03-12T15:00:00Z", body: "Friday is fine." }, { from: ME, to: "ops@cedar.example", subject: "Re: Site visit", date: "2026-03-12T16:00:00Z", body: "Booked, see you then." }] },
]);
const ds = (label, sheets, threads = TH) => ({ label, sheets, gmail: { labels: ["Follow-up"], threads } });
const D = (iso) => ({ __date: iso });
const STATE = [["Last Contact", "Last From", "Follow-Up Days", "Due", "Status", "Follow-Up Draft"],
  [D("2026-03-09T15:00:00Z"), "Me", 3, D("2026-03-12T04:00:00Z"), "Overdue", ""],
  [D("2026-03-12T16:00:00Z"), "Contact", 3, D("2026-03-15T04:00:00Z"), "Replied", ""],
  [D("2026-03-13T15:00:00Z"), "Me", 5, D("2026-03-18T04:00:00Z"), "Waiting", ""],
  [D("2026-03-11T14:00:00Z"), "Me", 5, D("2026-03-16T04:00:00Z"), "Due today", ""],
  [D("2026-03-02T15:00:00Z"), "Me", 7, D("2026-03-09T04:00:00Z"), "Done", ""],
  [D("2026-03-13T16:00:00Z"), "Me", 3, D("2026-03-16T04:00:00Z"), "Due today", ""]];
const LAST = [["Last Contact", "Last From"]].concat(STATE.slice(1).map(r => r.slice(0, 2)));
const STATUS = [["Due", "Status"]].concat(STATE.slice(1).map(r => [r[3], r[4]]));
const NEWROW = ["Lena Berg", "lena@harbor.example", "Partnership idea", "thread-partner"];
const SYNC_LOG = "Tracked 6 follow-ups: 1 overdue, 2 due today, 1 waiting, 1 replied, 1 done · 1 new thread(s) added. Gmail was not changed.";
const DRAFT_LOG = "Created 1 follow-up draft(s). Nothing was sent.";
const ANA_TEXT = "Hi Ana,\n\nJust following up on the Q2 proposal. Is there anything you need from me?\n\nThanks,\nSam";
const MENU = ["Sync with Gmail→syncFollowUps", "Create drafts for overdue→createFollowUpDrafts"];
const set = (a1, value) => ({ op: "setCell", sheet: "Follow-Up Settings", a1, value });
const cell = (a1, value) => ({ op: "setCell", sheet: "Follow-Ups", a1, value });
const BOTH = ["syncFollowUps", "createFollowUpDrafts"];
const WEEKDAY_FN = `/** Like dueDate(), but counts only Monday–Friday. */
function businessDueDate(lastDate, days, tz) {
  const d = dueDate(lastDate, 0, tz);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const wd = Number(Utilities.formatDate(d, tz, "u"));
    if (wd <= 5) left--;
  }
  return d;
}`;
const SUMMARY_FN = `/** Logs who is overdue and by how many calendar days. */
function overdueSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const t = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd").split("-").map(Number);
  const rows = ss.getSheetByName(FOLLOW_CONFIG.sheet).getDataRange().getValues().slice(1).filter(r => r[8] === "Overdue");
  const parts = rows.map(r => {
    const d = Utilities.formatDate(r[7], tz, "yyyy-MM-dd").split("-").map(Number);
    const late = Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(d[0], d[1] - 1, d[2])) / 86400000);
    return r[0] + " (" + late + " days late)";
  });
  console.log(rows.length + " overdue" + (parts.length ? ": " + parts.join(", ") : "."));
  return parts;
}`;
const TRACE_F = JSON.stringify(F.slice(1).map(r => [r[0], r[3], r[6], r[8]]));

export default {
  number: 34,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A follow-up tracker that keeps itself up to date: conversations you label Follow-up in Gmail appear in a sheet, each sync reads who wrote last and when, works out the due date from a per-row number of days, and marks rows Overdue, Due today, Waiting or Replied. For overdue rows it prepares a polite follow-up draft once. Gmail is only read, apart from the drafts.",
  problem: "Proposals, quotes and contract requests go out and then nothing happens. Nobody notices until a client says they were never chased, or until someone chases a client who replied two days ago. Sticky notes and memory do not scale.",
  audience: "Sales, account management, freelancers and anyone waiting on replies from other people.",
  value: "Every conversation that needs an answer is visible with a due date and a status, replies are noticed automatically, and the next nudge is already written.",
  preview: "With the sample data a sync adds Lena's Partnership idea thread, which was labelled but not yet in the sheet, and updates every row: Ana's proposal is overdue since 12 March, George's invoice and Lena's idea are due today, Farah's workshop dates are waiting until 18 March, Ben replied on 12 March, and Emma's row stays Done. Creating drafts then prepares one follow-up for Ana and none on a second run.",
  prerequisites: ["Project 31 (Gmail drafts).", "Project 33 (reading threads and messages)."],
  services: ["GmailApp", "SpreadsheetApp", "Session", "Utilities"],
  learningObjectives: [
    "Use a Gmail label as the list of conversations to track.",
    "Find a thread again with GmailApp.getThreadById().",
    "Decide who wrote last by comparing the sender with Session.getEffectiveUser().",
    "Calculate due dates as calendar days in the spreadsheet's time zone.",
    "Derive a status from data and keep a manual Done status.",
    "Prepare follow-up drafts once, only for overdue rows.",
  ],
  concepts: {
    js: [
      { name: "Date construction", text: "new Date(y, m - 1, d + days) rolls over months automatically." },
      { name: "String comparison of dates", text: "\"2026-03-12\" < \"2026-03-16\" works because the format is year-month-day." },
      { name: "Lookup objects", text: "known[threadId] stops a thread being added twice." },
      { name: "Array.prototype.find()", text: "Your first message in a new thread." },
      { name: "Regular expressions", text: "nameOf() takes the display name before <address>." },
    ],
    services: [
      { name: "GmailApp.search()", text: "label:\"Follow-up\" lists the conversations to track." },
      { name: "GmailApp.getThreadById()", text: "Finds a tracked thread by the ID stored in the sheet." },
      { name: "Session.getEffectiveUser()", text: "Your address, to tell your messages from the contact's." },
      { name: "GmailApp.createDraft()", text: "The follow-up draft for an overdue row." },
    ],
    classes: [
      { name: "Follow-up row", text: "Contact, Email, Topic, Thread ID, Last Contact, Last From, Follow-Up Days, Due, Status, Follow-Up Draft." },
      { name: "GmailThread", text: "Stored by ID; read each sync." },
    ],
    methods: [
      { name: "GmailApp.getThreadById(id)", returns: "GmailThread", params: "String", text: "A thread by ID, or null if it is gone.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getThreadById(String)" },
      { name: "GmailApp.search(query)", returns: "GmailThread[]", params: "String", text: "Threads with the follow-up label.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String)" },
      { name: "Session.getEffectiveUser()", returns: "User", params: "", text: "The user the script runs as.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getEffectiveUser()" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "The follow-up draft.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    ],
    mistakes: [
      "Taking the first message as the last contact instead of the newest one.",
      "Treating your own reply as the contact's reply.",
      "Adding days to a timestamp in UTC, so evening contacts land on the wrong day.",
      "Overwriting a Done status that a person set by hand.",
      "Creating a new follow-up draft on every sync.",
    ],
    limitations: [
      "Days are calendar days; exercise 5 counts weekdays.",
      "Follow-up drafts start a new conversation with Re: in the subject; the lesson does not reply inside the thread.",
      "Only threads with the label are found; removing the label stops new tracking but keeps the row.",
      "Your address must be the one the script runs as.",
    ],
  },
  requirements: [
    "Follow-Up Settings: Label, Default Days (1 or more) and Message ({{First Name}}, {{Topic}}).",
    "syncFollowUps(): add labelled threads that are not yet in the sheet; for every row read the newest message, write Last Contact, Last From (Me or Contact), Due and Status.",
    "Due = the last contact's calendar day plus Follow-Up Days (or the default), in the spreadsheet's time zone.",
    "Status: Done stays; a contact's message makes Replied; otherwise Overdue, Due today or Waiting; a missing thread is Thread not found.",
    "createFollowUpDrafts(): one draft for each Overdue row without a Follow-Up Draft; record the draft ID.",
    "Never send email and never change labels or read states.",
  ],
  entry: "syncFollowUps",
  functions: [
    { name: "syncFollowUps", label: "Sync with Gmail (read-only)", file: "Code.gs" },
    { name: "createFollowUpDrafts", label: "Create drafts for overdue rows", file: "Code.gs" },
    { name: "onOpen", label: "Add the Follow-Ups menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupFollowUps", label: "Create the label and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Sync, due dates, statuses and follow-up drafts" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for due dates, statuses and text" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Follow-up label and both sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Follow-Ups",
  outputSheet: "Follow-Ups",
  datasets: {
    sample: ds("Sample (5 tracked conversations, 1 labelled thread not yet tracked)", { "Follow-Ups": F, "Follow-Up Settings": S }),
    larger: ds("Larger (a contact named \"Murphy, Jo\", a late-evening message, a thread where you wrote last after a reply)", { "Follow-Ups": F, "Follow-Up Settings": S }, MORE_TH),
    invalid: ds("Invalid settings (Default Days is three)", { "Follow-Ups": F, "Follow-Up Settings": S.map(r => r[0] === "Default Days" ? ["Default Days", "three"] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Follow-Ups after syncFollowUps (columns E–J)", dataset: "sample", run: "syncFollowUps", table: STATE, expect: [{ type: "sheetValues", sheet: "Follow-Ups", range: "E1:J7", values: STATE }] },
    { label: "Execution log of syncFollowUps", dataset: "sample", run: "syncFollowUps", text: SYNC_LOG, expect: [{ type: "log", equals: SYNC_LOG }] },
  ],
  config: {
    sheets: ["Follow-Ups (one row per conversation; Contact, Topic, Follow-Up Days and a Done status are yours to edit)", "Follow-Up Settings (Label, Default Days, Message)"],
    values: [{ key: "Label", value: "Follow-up", note: "the Gmail label that marks conversations to track" }, { key: "Default Days", value: "3", note: "used for new rows and rows without Follow-Up Days" }, { key: "Message", value: "Hi {{First Name}}, just following up on {{Topic}}…", note: "the follow-up draft text" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp, Session and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "label", label: "Labelled threads", kind: "data", highlight: "h1", input: "Gmail label, Follow-Ups", output: "Rows, new ones added", methods: ["GmailApp.search()"], text: "The label is the to-do list.", errors: "Follow-Up Settings: Label is empty." },
      { id: "last", label: "Who wrote last", kind: "process", highlight: "h2", input: "Thread", output: "Last Contact, Last From", methods: ["getMessages()", "Session.getEffectiveUser()"], text: "The newest message decides.", errors: "Thread not found" },
      { id: "due", label: "Due date", kind: "process", highlight: "h3", input: "Last Contact, days", output: "Due", methods: ["Utilities.formatDate()"], text: "Calendar days in the sheet's time zone.", errors: "" },
      { id: "status", label: "Status", kind: "validate", highlight: "h4", input: "Due, today, Last From", output: "Overdue / Due today / Waiting / Replied / Done", methods: ["comparison"], text: "Manual Done is kept.", errors: "" },
      { id: "draft", label: "Follow-up draft", kind: "output", highlight: "h5", input: "Overdue rows", output: "One draft each", methods: ["GmailApp.createDraft()"], text: "Once per row.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The label is the list", file: "Code.gs", start: "  GmailApp.search(\"label:\\\"\" + settings.label + \"\\\"\").forEach(thread => {", end: "    added++;",
      explain: "Every thread with the follow-up label is checked against the Thread IDs already in the sheet; only unknown threads become new rows. The label name is quoted in the search so names with spaces or dashes work.",
      why: "Labelling a conversation in Gmail is the natural moment to decide it needs a follow-up; the sheet picks it up on the next sync.",
      input: "6 labelled threads, 5 already in the sheet", output: "1 new row: Lena Berg · Partnership idea",
      methods: ["GmailApp.search()", "GmailThread.getId()"], concepts: ["labels as workflow", "deduplication"],
      risks: "Without the known lookup every sync would add the same threads again (investigation 3).",
      modify: "Also stop tracking rows whose label was removed." },
    { id: "h2", title: "Who wrote last", file: "Code.gs", start: "function lastContact(thread, me) {", end: "  return { date: last.getDate(), fromMe: emailOf(last.getFrom()) === me };",
      explain: "getMessages() lists messages oldest first, so the last element is the newest. Its date is the last contact, and comparing its sender's address with your own address (from Session.getEffectiveUser()) says whether you are waiting for them or they are waiting for you.",
      why: "A follow-up is only needed when the ball is in the other person's court.",
      input: "thread-contract (you on 10 March, Ben on 12 March)", output: "{ date: 12 March 16:00 UTC, fromMe: false } → Replied",
      methods: ["GmailThread.getMessages()", "Session.getEffectiveUser()"], concepts: ["ordering", "identity"],
      risks: "Using the first message would make every answered thread look unanswered (investigation 2).",
      modify: "Treat messages from colleagues at your domain as yours." },
    { id: "h3", title: "Due dates in the sheet's time zone", file: "Code.gs", start: "function dueDate(lastDate, days, tz) {", end: "  return new Date(parts[0], parts[1] - 1, parts[2] + days);",
      explain: "The last contact is first turned into a calendar day in the spreadsheet's time zone (year-month-day), then days are added with the Date constructor, which rolls into the next month when needed. The result is midnight of the due day.",
      why: "A message sent at 11 p.m. belongs to that day for the person who sent it, not to tomorrow in UTC.",
      input: "9 March 11:00 Toronto, 3 days", output: "12 March 2026",
      methods: ["Utilities.formatDate()", "Date constructor"], concepts: ["time zones", "calendar arithmetic"],
      risks: "Adding 3 × 24 hours to a UTC timestamp shifts late-evening contacts by a day.",
      modify: "Count weekdays only (exercise 5)." },
    { id: "h4", title: "Status from data, Done from people", file: "Code.gs", start: "function followUpStatus(current, fromMe, due, today) {", end: "  return \"Waiting\";",
      explain: "Done is a decision a person made and is never overwritten. If the newest message is from the contact the row is Replied. Otherwise the due day decides: before today is Overdue, today is Due today, later is Waiting. Dates are compared as yyyy-MM-dd strings, which sort like dates.",
      why: "Statuses that compute themselves stay correct; the one status a person sets is respected.",
      input: "fromMe, due 2026-03-12, today 2026-03-16", output: "Overdue",
      methods: ["String comparison"], concepts: ["derived state", "manual overrides"],
      risks: "Recomputing Done would reopen finished work every sync.",
      modify: "Add Snoozed until a date in Notes." },
    { id: "h5", title: "One draft per overdue row", file: "Code.gs", start: "    if (r[8] !== \"Overdue\" || r[9]) return [r[9]];", end: "    return [\"Draft \" + draft.getId()];",
      explain: "Only Overdue rows without a Follow-Up Draft get one. The subject reuses the thread's subject with Re: and the text fills {{First Name}} and {{Topic}} from the row. The draft ID is written to the row so the next run skips it.",
      why: "The follow-up is ready when you open Gmail, but you still decide whether to send it.",
      input: "Ana Silva, Overdue, no draft", output: "Draft r-0101 to ana.silva@example.com: Re: Proposal for Q2",
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()"], concepts: ["draft-first", "idempotency"],
      risks: "Without the r[9] check every run adds another draft.",
      modify: "Use a second, firmer message after two follow-ups." },
  ],
  buildSteps: [
    { title: "Look at the tracker", action: "Open Follow-Ups and Follow-Up Settings, then the Gmail tab.", control: "Data tab", data: "5 rows, 6 labelled threads.", expected: "Which labelled thread is not in the sheet yet?", explain: "Partnership idea, to Lena Berg.", checkpoint: { label: "Tracker and mailbox are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Follow-Ups", rows: 6 }, { type: "js", expr: "state.gmail.threads.filter(t => t.labels.indexOf('Follow-up') >= 0).length === 6", expected: "6 labelled threads" }] } },
    { title: "Who wrote last", action: "Write lastContact(). Click Check Step (it runs syncFollowUps).", control: "Check Step", code: STAGE2, expected: "Last Contact and Last From for every row, Lena added.", explain: "The newest message decides.", checkpoint: { label: "Last contact is read", cases: [{ dataset: "sample", run: "syncFollowUps", expect: [{ type: "sheetValues", sheet: "Follow-Ups", range: "E1:F7", values: LAST }, { type: "sheetValues", sheet: "Follow-Ups", range: "A7:D7", values: [NEWROW] }, { type: "gmailUnchanged" }] }] } },
    { title: "Due dates and statuses", action: "Write dueDate() and followUpStatus(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "1 overdue, 2 due today, 1 waiting, 1 replied, 1 done.", explain: "Calendar days, a kept Done.", checkpoint: { label: "Due and Status are right", cases: [{ dataset: "sample", run: "syncFollowUps", expect: [{ type: "sheetValues", sheet: "Follow-Ups", range: "H1:I7", values: STATUS }, { type: "log", equals: SYNC_LOG }] }] } },
    { title: "Follow-up drafts", action: "Write createFollowUpDrafts(). Click Check Step (it syncs, then creates drafts).", control: "Check Step", code: "@solution", expected: "One draft for Ana, recorded in the row.", explain: "Ready, not sent.", checkpoint: { label: "Overdue rows get a draft", cases: [{ dataset: "sample", runs: BOTH, expect: [{ type: "draft", to: "ana.silva@example.com", subject: "Re: Proposal for Q2", includes: ANA_TEXT }, { type: "cell", sheet: "Follow-Ups", a1: "J2", value: "Draft r-0101" }, { type: "noSend" }] }] } },
    { title: "Run it every morning", action: "Click Check Step: it syncs and drafts twice.", control: "Check Step", code: "@solution", expected: "Still 6 rows and 1 draft.", explain: "Safe to run on a schedule.", checkpoint: { label: "Repeated runs add nothing", cases: [{ dataset: "sample", runs: ["syncFollowUps", "createFollowUpDrafts", "syncFollowUps", "createFollowUpDrafts"], expect: [{ type: "rowCount", sheet: "Follow-Ups", rows: 7 }, { type: "draftCount", count: 1 }, { type: "log", equals: "Created 0 follow-up draft(s). Nothing was sent." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_F};
  const last = { "thread-proposal": ["2026-03-09", "Me"], "thread-contract": ["2026-03-12", "Contact"], "thread-workshop": ["2026-03-13", "Me"], "thread-invoice": ["2026-03-11", "Me"], "thread-catalog": ["2026-03-02", "Me"] };
  const today = "2026-03-16";
  const add = (d, n) => { const p = d.split("-").map(Number); const x = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return x.toISOString().slice(0, 10); };
  return rows.map(r => {
    const l = last[r[1]];
    const due = add(l[0], r[2]);
    const status = r[3] === "Done" ? "Done" : l[1] === "Contact" ? "Replied" : due < today ? "Overdue" : due === today ? "Due today" : "Waiting";
    return { label: r[0], detail: "last contact " + l[0] + " by " + l[1] + " + " + r[2] + " days → due " + due, state: status };
  }).concat([{ label: "Lena Berg", detail: "labelled thread not in the sheet → added with 3 days → due 2026-03-16", state: "Due today" }]);
}`,
  experiments: [
    { id: "e1", title: "Ana replies", start: "sample", predict: { question: "Ana replies to the proposal today. What is her row's status after a sync?", choices: ["Replied", "Overdue", "Done"], answer: "Replied" }, change: "Add a message from Ana to thread-proposal.", ops: [{ op: "addMessage", thread: "thread-proposal", from: "Ana Silva <ana.silva@example.com>", to: ME, subject: "Re: Proposal for Q2", date: "2026-03-16T12:00:00Z", body: "Looks good, let's talk Thursday." }], run: "syncFollowUps", expected: "Ana is Replied; no overdue rows remain.", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "I2", value: "Replied" }, { type: "log", includes: "2 replied" }], explain: "The newest message is now from the contact." },
    { id: "e2", title: "More patience", start: "sample", predict: { question: "Give Ana 7 Follow-Up Days instead of 3. What is her status?", choices: ["Waiting", "Overdue", "Due today"], answer: "Due today" }, change: "Set Follow-Ups!G2 to 7.", ops: [cell("G2", 7)], run: "syncFollowUps", expected: "9 March plus 7 days is 16 March, today, so Ana is Due today.", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "I2", value: "Due today" }], explain: "Count the days: 9 + 7 = 16, which is today. Many people guess Waiting because 7 days sounds like a lot." },
    { id: "e3", title: "Mark George done", start: "sample", predict: { question: "Type Done in George's Status and sync. What is his status?", choices: ["Done", "Due today", "Replied"], answer: "Done" }, change: "Set Follow-Ups!I5 to Done.", ops: [cell("I5", "Done")], run: "syncFollowUps", expected: "Done is kept.", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "I5", value: "Done" }, { type: "log", includes: "2 done" }], explain: "The only status a person sets is never overwritten." },
    { id: "e4", title: "Label one more conversation", start: "sample", predict: { question: "Label the Weekly deals newsletter Follow-up and sync. How many rows?", choices: ["7", "6", "5"], answer: "7" }, change: "Add the label to thread-news.", ops: [{ op: "patchThread", id: "thread-news", set: { labels: ["Follow-up"] } }], run: "syncFollowUps", expected: "A row for news@shop.example, status Replied (they wrote last).", expect: [{ type: "rowCount", sheet: "Follow-Ups", rows: 8 }, { type: "js", expr: "vals('Follow-Ups').some(r => r[3] === 'thread-news' && r[8] === 'Replied')", expected: "the newsletter row is Replied" }], explain: "The label decides what is tracked; the data decides the status." },
    { id: "e5", title: "A firmer message", start: "sample", predict: { question: "Change the Message to start with Hello {{First Name}}, a quick reminder about {{Topic}}. What does Ana's draft start with?", choices: ["Hello Ana, a quick reminder about the Q2 proposal", "Hi Ana,", "Hello {{First Name}}"], answer: "Hello Ana, a quick reminder about the Q2 proposal" }, change: "Set Follow-Up Settings!B4.", ops: [cell("I2", "Overdue"), set("B4", "Hello {{First Name}}, a quick reminder about {{Topic}}.")], run: "createFollowUpDrafts", expected: "The draft uses the new text.", expect: [{ type: "draft", to: "ana.silva@example.com", includes: "Hello Ana, a quick reminder about the Q2 proposal." }], explain: "createFollowUpDrafts reads the statuses already in the sheet, so this experiment starts from a sheet where Ana is Overdue." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the tracker", objective: "Follow the sample data through a sync.", instructions: "Use the trace, the sheet and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Sync with Gmail.", "Who wrote last in Ben's thread?", "Which method gives your own address?"], verify: { answers: [{ q: "Which contact is Overdue after a sync?", accept: ["Ana", "Ana Silva"] }, { q: "Why is Ben's row Replied?", accept: ["he wrote last", "ben wrote last", "the last message is from ben", "the newest message is from the contact", "he replied"] }, { q: "Which method gives the address the script runs as?", accept: ["Session.getEffectiveUser()", "getEffectiveUser", "Session.getEffectiveUser", "getEffectiveUser()"] }] }, solution: { text: "Ana Silva; the newest message in his thread is from him; Session.getEffectiveUser()." }, explanation: "Last sender decides who is waiting." },
    { id: "x2", kind: "modify", title: "A different default", objective: "Change a setting's role.", instructions: "Change readSettings() so that when the Default Days row is missing, new rows use 5 days. A Default Days that is not a number must still stop the run. Verify deletes the row and syncs: Lena's new row should get 5 days and be Waiting.", starter: { dataset: "sample", code: "solution" }, expected: "Lena's row has 5 days and is Waiting.", hints: ["Find where readSettings() reads Default Days.", "The verify deletes the Default Days row, so map[\"Default Days\"] is undefined.", "Use 5 when the setting is missing, but keep the error for text such as three."], verify: { cases: [{ dataset: "sample", ops: [{ op: "deleteRow", sheet: "Follow-Up Settings", row: 3 }], run: "syncFollowUps", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "G7", value: 5 }, { type: "cell", sheet: "Follow-Ups", a1: "I7", value: "Waiting" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  const days = Number(map[\"Default Days\"]);", replace: "  const days = map[\"Default Days\"] === undefined ? 5 : Number(map[\"Default Days\"]);" }] }, explanation: "A missing setting can have a sensible default; a wrong one should still stop the run." },
    { id: "x3", kind: "build", title: "Who is late, and by how much", objective: "Write a small report function from the sheet.", instructions: "Add overdueSummary(). It reads Follow-Ups after a sync and logs how many rows are Overdue and how many days late each one is, for example: 1 overdue: Ana Silva (4 days late). Count calendar days in the spreadsheet's time zone.", starter: { dataset: "sample", code: "solution" }, expected: "After a sync, overdueSummary() logs 1 overdue: Ana Silva (4 days late).", hints: ["Filter the rows where column I (index 8) is Overdue.", "Turn today and the Due date into yyyy-MM-dd with Utilities.formatDate(), then into Date.UTC() numbers.", "Divide the difference by 86400000 (milliseconds in a day) and round."], verify: { cases: [{ dataset: "sample", runs: ["syncFollowUps", "overdueSummary"], expect: [{ type: "log", equals: "1 overdue: Ana Silva (4 days late)" }, { type: "gmailUnchanged" }] }, { dataset: "sample", ops: [{ op: "addMessage", thread: "thread-proposal", from: "Ana Silva <ana.silva@example.com>", to: ME, subject: "Re: Proposal for Q2", date: "2026-03-16T12:00:00Z", body: "Thanks!" }], runs: ["syncFollowUps", "overdueSummary"], expect: [{ type: "log", equals: "0 overdue." }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "Date.UTC() on calendar days avoids daylight-saving hours: 8 March 2026 has only 23 hours in Toronto." },
    { id: "x4", kind: "test", title: "Test the month boundary", objective: "Protect dueDate() with a test.", instructions: "Add a test: 30 March plus 3 days is 2 April. Verify runs your tests on the real code and on a version that adds days to the day number without rolling over.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first due date test.", "new Date(2026, 2, 30, 10, 0).", "Expect \"2026-04-02\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return new Date(parts[0], parts[1] - 1, parts[2] + days);", replace: "  return new Date(parts[0], parts[1] - 1, Math.min(parts[2] + days, 31));" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the month boundary" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a late-evening contact counts on its own day\"", replace: "    test_(\"due dates roll into the next month\", () => {\n      assertEqual_(ymd(dueDate(new Date(2026, 2, 30, 10, 0), 3, tz)), \"2026-04-02\");\n    }),\n    test_(\"a late-evening contact counts on its own day\"" }] }, explanation: "Month ends are where hand-written date code breaks." },
    { id: "x5", kind: "extend", title: "Weekdays only", objective: "Count business days.", instructions: "Add businessDueDate(lastDate, days, tz) that skips Saturdays and Sundays, and use it in syncFollowUps() instead of dueDate().", starter: { dataset: "sample", code: "solution" }, expected: "Farah (Friday 13 March + 5 weekdays) is due Friday 20 March.", hints: ["Start from dueDate(lastDate, 0, tz).", "Utilities.formatDate(d, tz, \"u\") is 1 for Monday … 7 for Sunday.", "Only count days 1–5."], verify: { cases: [{ dataset: "sample", run: "syncFollowUps", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "H4", value: { __date: "2026-03-20T04:00:00Z" } }, { type: "cell", sheet: "Follow-Ups", a1: "I2", value: "Overdue" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    r[7] = dueDate(last.date, Number(r[6]) || settings.defaultDays, tz);", replace: "    r[7] = businessDueDate(last.date, Number(r[6]) || settings.defaultDays, tz);" }, { file: "Code.gs", append: WEEKDAY_FN }] }, explanation: "Business days match how people actually wait for replies." },
  ],
  investigations: [
    { id: "d1", title: "The sync will not start", scenario: "Someone typed three into Default Days and now Sync with Gmail stops.", start: "invalid", expected: "A sync of 6 follow-ups.", actual: "Error: Follow-Up Settings: Default Days must be a number of days, 1 or more.", symptoms: ["Nothing is updated", "The error names the setting", "Gmail is fine"], objective: "Find the setting that is not accepted.", hints: ["Read the error.", "Look at Follow-Up Settings!B3.", "What does Number(\"three\") give?"], cause: { question: "What is the cause?", options: ["Default Days contains text, so it is not a number of days", "The label is missing", "A thread was deleted", "Today is a Monday"], answer: 0 }, fix: { ops: [set("B3", 3)] }, verify: { cases: [{ useCurrentState: true, run: "syncFollowUps", expect: [{ type: "log", equals: SYNC_LOG }] }] }, explanation: "A clear message for a bad setting is better than due dates of NaN.", prevention: "Use data validation: whole number ≥ 1." },
    { id: "d2", title: "Ben looks forgotten", scenario: "After a change to lastContact(), Ben's contract shows Overdue although he replied with the signed copy.", start: "sample", patches: [{ file: "Code.gs", find: "  const last = msgs[msgs.length - 1];", replace: "  const last = msgs[0];" }], expected: "Ben's row is Replied.", actual: "Ran without an error, but Ben's row is Overdue with Last Contact 2026-03-10 and Last From Me.", symptoms: ["Only threads with several messages", "Last Contact is too early", "Replies are never noticed"], objective: "Find which message is read.", hints: ["Compare Last Contact with the thread in the Gmail tab.", "Which index is the newest message?", "getMessages() is oldest first."], cause: { question: "What is the cause?", options: ["lastContact() reads msgs[0], the oldest message, instead of the last one", "Ben used another address", "The time zone", "The label was removed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "syncFollowUps", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "I3", value: "Replied" }, { type: "cell", sheet: "Follow-Ups", a1: "F3", value: "Contact" }] }] }, explanation: "Arrays of messages are oldest first; the newest is at length - 1.", prevention: "Keep a thread where the contact wrote last in the test data." },
    { id: "d3", title: "Rows multiply", scenario: "After a refactor, every morning sync adds all six labelled threads again.", start: "sample", patches: [{ file: "Code.gs", find: "  rows.forEach(r => { known[r[3]] = true; });", replace: "  rows.forEach(r => { known[r[2]] = true; });" }], expected: "6 rows after any number of syncs.", actual: "Ran without an error, but the log says 6 new thread(s) added and the sheet has 11 rows.", symptoms: ["Duplicate rows", "New rows have the subject as topic", "Each sync adds more"], objective: "Find why known threads are not recognized.", hints: ["Which column holds the Thread ID?", "What is stored in known?", "Count from column A = 0."], cause: { question: "What is the cause?", options: ["known is filled from column C (Topic) instead of column D (Thread ID), so no thread is ever known", "Gmail changed the IDs", "The label has a dash", "Rows are sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["syncFollowUps", "syncFollowUps"], expect: [{ type: "rowCount", sheet: "Follow-Ups", rows: 7 }] }] }, explanation: "Deduplication needs the right key.", prevention: "Keep the run-twice checkpoint as a test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a Gmail label used to choose which conversations are tracked?", options: ["Labelling in Gmail is where you decide a reply is needed, and the script finds labelled threads with one search", "Labels are faster than sheets", "The sheet cannot hold threads", "Gmail requires it"], answer: 0, explain: "The label is the to-do list.", misconception: "You can still add rows by hand with a Thread ID.", codeRef: "h1", concept: "Labels as workflow" },
    { id: "q2", category: "concept", type: "mc", q: "Why is Done never recalculated?", options: ["It records a person's decision that no data can show", "It is faster", "Done rows are deleted", "Gmail sets it"], answer: 0, explain: "Manual overrides are respected.", misconception: "Every other status is derived.", codeRef: "h4", concept: "Manual overrides" },
    { id: "q3", category: "method", type: "mc", q: "What does GmailApp.getThreadById() return for an ID that no longer exists?", options: ["null", "An empty thread", "It throws always", "The newest thread"], answer: 0, explain: "The sync writes Thread not found.", misconception: "Check for null before using the thread.", codeRef: "h2", concept: "Missing resources" },
    { id: "q4", category: "method", type: "mc", q: "Which call gives the address the script runs as?", options: ["Session.getEffectiveUser().getEmail()", "GmailApp.getMe()", "DriveApp.getOwner()", "Session.getEmail()"], answer: 0, explain: "Used to tell your messages from the contact's.", misconception: "getActiveUser() can be empty in some contexts.", codeRef: "h2", concept: "Identity" },
    { id: "q5", category: "prediction", type: "predict", q: "The last contact was 27 March 2026 and Follow-Up Days is 5. What is the due date (yyyy-mm-dd)?", answer: "2026-04-01", accept: ["2026-04-01"], explain: "The date rolls into April.", misconception: "Calendar days, not weekdays.", codeRef: "h3", concept: "Date arithmetic" },
    { id: "q6", category: "prediction", type: "predict", q: "Today is 2026-03-16 and a row's Due is 2026-03-16 with you writing last. What is its status?", answer: "Due today", accept: ["Due today"], explain: "Equal strings mean today.", misconception: "Not yet Overdue.", codeRef: "h4", concept: "Status" },
    { id: "q7", category: "debugging", type: "error", q: "A row shows Overdue right after the contact replied. Which check is the most likely culprit?", options: ["lastContact() is not reading the newest message, or the sender comparison uses another address", "The label", "Default Days", "The draft"], answer: 0, explain: "Replied depends on the newest sender.", misconception: "Investigation 2.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are syncing and drafting two separate functions?", options: ["Syncing can run any time without creating anything; drafting is a separate, deliberate step", "Gmail forbids both in one run", "It is faster", "Sheets require it"], answer: 0, explain: "Read-only and write steps stay apart.", misconception: "Both can still run from one menu.", codeRef: "h5", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the comparison so a row is Overdue when its due day is before today: if (due ____ today) return \"Overdue\";", answer: "<", accept: ["<"], explain: "yyyy-MM-dd strings compare like dates.", misconception: "<= would make today Overdue too.", codeRef: "h4", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could \"who acted last, plus a number of days\" decide a status?", answer: "Support tickets waiting on the customer, purchase approvals, document reviews, job applications, invoices awaiting payment, loan returns.", rubric: ["Names the process", "Names who acts last", "Names what happens when it is overdue"], explain: "The pattern is general.", misconception: "Follow-up logic is not specific to email.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "follow-up tracker", focus: "how the last sender and the days decide the status, and how drafts are made only once",
    planVars: { WORK: "quotes we send to new customers" },
    planTask: "I want a Google Apps Script that tracks {{WORK}} using a Gmail label, works out when each needs a follow-up and prepares follow-up drafts (never sends).",
    modifyVars: { FEATURES: "Business days; a second, firmer follow-up after two nudges; colleagues at our domain count as us" },
    modifyTask: "Add these features: {{FEATURES}}. Keep Gmail read-only apart from drafts.",
    modifyTitle: "Grow the follow-up tracker", modifyWhen: "When the tracker becomes the team's daily list.",
    symptom: "Rows for contacts who replied still show Overdue",
    constraints: "Track only labelled threads; never change labels or read states; Done stays Done; one follow-up draft per overdue row; dates in the spreadsheet's time zone; never send",
  }),
  tests: [
    { id: "t1", name: "A sync adds new threads and computes every row", kind: "local", dataset: "sample", run: "syncFollowUps", expect: [{ type: "sheetValues", sheet: "Follow-Ups", range: "E1:J7", values: STATE }, { type: "sheetValues", sheet: "Follow-Ups", range: "A7:D7", values: [NEWROW] }, { type: "log", equals: SYNC_LOG }], explain: "Last contact, due, status." },
    { id: "t2", name: "Syncing never changes Gmail", kind: "local", dataset: "sample", runs: ["syncFollowUps", "syncFollowUps"], expect: [{ type: "gmailUnchanged" }, { type: "rowCount", sheet: "Follow-Ups", rows: 7 }], explain: "Read-only and idempotent." },
    { id: "t3", name: "Overdue rows get exactly one draft", kind: "local", dataset: "sample", runs: ["syncFollowUps", "createFollowUpDrafts", "createFollowUpDrafts"], expect: [{ type: "draftCount", count: 1 }, { type: "draft", to: "ana.silva@example.com", subject: "Re: Proposal for Q2", includes: ANA_TEXT }, { type: "noSend" }], explain: "Draft-first, once." },
    { id: "t4", name: "Done stays Done", kind: "local", dataset: "sample", run: "syncFollowUps", expect: [{ type: "cell", sheet: "Follow-Ups", a1: "I6", value: "Done" }], explain: "Manual override." },
    { id: "t5", name: "A bad Default Days stops the run", kind: "local", dataset: "invalid", run: "syncFollowUps", expect: [{ type: "throws", message: "Default Days must be a number of days" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: commas in names, late evenings, you wrote last", kind: "local", dataset: "larger", run: "syncFollowUps", expect: [{ type: "js", expr: "vals('Follow-Ups').some(r => r[0] === 'Murphy, Jo' && r[1] === 'jo@murphy.example')", expected: "\"Murphy, Jo\" parsed" }, { type: "js", expr: "vals('Follow-Ups').some(r => r[3] === 'thread-quote' && display('Follow-Ups')[vals('Follow-Ups').findIndex(x => x[3] === 'thread-quote')][7] === '2026-03-08')", expected: "late evening on 5 March → due 8 March" }, { type: "js", expr: "vals('Follow-Ups').some(r => r[3] === 'thread-visit' && r[5] === 'Me' && r[8] === 'Overdue')", expected: "you wrote last on 12 March → Overdue" }], explain: "Real data is messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupFollowUps", "setupFollowUps", "onOpen"], expect: [{ type: "menu", name: "Follow-Ups", items: MENU }, { type: "js", expr: "state.gmail.labels.indexOf('Follow-up') >= 0", expected: "label created" }, { type: "rowCount", sheet: "Follow-Up Settings", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: a labelled thread appears and a draft is prepared", kind: "manual", manual: "Install the script, run setupFollowUps, label one of your sent messages Follow-up in Gmail, set its row's Follow-Up Days to 0 after the first sync, sync again so it is Overdue, then run createFollowUpDrafts and open Gmail Drafts. Delete the practice draft.", explain: "Labels and drafts are checked in real Gmail." },
  ],
  extension: {
    title: "A morning digest",
    brief: "Every weekday at 8 a.m. a trigger syncs and creates drafts, then writes a short Today section at the top of a Digest sheet listing overdue and due-today rows.",
    requirements: ["One time-driven trigger created by a setup function.", "The digest lists contact, topic and days overdue.", "Nothing is sent; drafts are created as before.", "A second trigger is never created."],
    acceptance: ["The digest matches the statuses in Follow-Ups.", "Running twice in a day changes nothing.", "All existing tests pass."],
    hints: ["ScriptApp.newTrigger(\"morningRun\").timeBased().everyDays(1).atHour(8).create().", "Skip weekends in morningRun().", "Days overdue = today minus due."],
  },
  reflection: ["Which conversations do you currently forget to chase?", "How many days feel polite in your work before following up?", "When would you mark a row Done by hand?", "What should a second follow-up say?", "Who else on your team could use the same label?"],
  reliability: {
    runTwice: "A second sync adds no rows and recomputes the same statuses; a second draft run creates nothing for rows that already have a draft.",
    missingData: "Missing sheets, wrong headers, an empty label or a bad Default Days stop the run with a message; a missing thread becomes Thread not found.",
    serviceFails: "If Gmail fails during a sync nothing is written, so the previous statuses stay.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/). The script reads threads and creates drafts only.",
    resources: "Writes the Follow-Ups sheet and creates follow-up drafts. Never sends, never changes labels or read states.",
    recovery: "Delete an unwanted draft in Gmail and clear its Follow-Up Draft cell; correct statuses by syncing again.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupFollowUps() once: it creates the Gmail label Follow-up and the two sheets. In Gmail, add the label to a few conversations where you are waiting for a reply.",
    run: "syncFollowUps, then createFollowUpDrafts (or use the Follow-Ups menu after reloading)",
    verify: "The labelled conversations appear as rows with Last Contact, Due and Status; overdue rows get a draft in Gmail Drafts.",
    troubleshoot: [
      { problem: "Every row says Replied", fix: "The script runs as a different account from the one that sent the messages. Run it from the mailbox you send from." },
      { problem: "No rows are added", fix: "The Label setting must match the Gmail label name exactly, for example Follow-up." },
    ],
    reset: "Delete the practice drafts, clear the rows of Follow-Ups below the header, and remove the label in Gmail if you no longer need it.",
  }),
  recording: {
    hook: "In this lesson we'll build a follow-up tracker with Google Apps Script: label a conversation in Gmail and the sheet tells you when to chase it, notices replies, and prepares the follow-up draft for you.",
    objectives: ["Use a label as a to-do list", "Read who wrote last", "Calculate due dates in the right time zone", "Prepare follow-up drafts once"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Quotes go out; nobody chases.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The mailbox", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "", explain: "Labelled conversations.", expected: "Threads with [Follow-up].", action: { tab: "run", sheet: "@gmail" } },
      { title: "The label", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "New threads become rows.", expected: "The search highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Who wrote last", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Newest message, your address.", expected: "lastContact highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: who is overdue?", expected: "One step per row.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Sync", show: "Run tab.", click: "Function menu → Sync with Gmail → Run", type: "", highlight: "h3", explain: "Lena added; Ana overdue.", expected: "Follow-Ups updated.", action: { tab: "run", run: "syncFollowUps", sheet: "Follow-Ups" } },
      { title: "Drafts", show: "Run tab.", click: "Function menu → Create drafts → Run", type: "", highlight: "h5", explain: "One draft for Ana.", expected: "The Gmail tab.", action: { tab: "run", run: "createFollowUpDrafts", sheet: "@gmail" } },
      { title: "A reply arrives", show: "Experiment 1.", click: "Experiments → Ana replies", type: "", highlight: "h2", explain: "Status changes itself.", expected: "Replied.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Ben looks forgotten", type: "", highlight: "h2", explain: "Oldest first.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the follow-up tracker", type: "", highlight: "", explain: "Business days and firmer nudges.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a follow-up tracker. Next, we'll turn incoming customer inquiries into a structured tracking sheet.",
    optional: "Show the larger dataset: a late-evening message and a contact named \"Murphy, Jo\".",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupFollowUps and complete the authorization.", "Label two of your sent conversations Follow-up in Gmail.", "Run syncFollowUps and show the rows.", "Run createFollowUpDrafts and open Gmail Drafts.", "Delete the practice draft."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Gmail Follow-Up Tracker in Google Sheets",
    alt: "Never Forget to Follow Up: Track Gmail Conversations with Apps Script",
    thumbnail: "A sheet with Overdue in red and a Gmail draft \"Just following up…\", text \"Never forget a follow-up\".",
    chapters: ["Conversations that go quiet", "A label as the list", "Who wrote last", "Due dates and time zones", "Statuses and Done", "Follow-up drafts", "Running every morning", "Debug oldest-first", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.getThreadById()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getThreadById(String)" },
    { label: "Session.getEffectiveUser()", url: "https://developers.google.com/apps-script/reference/base/session#getEffectiveUser()" },
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
  ],
  glossary: [
    ["Follow-up", "A message sent when someone has not replied."],
    ["Label", "A Gmail tag you can add to conversations."],
    ["Thread ID", "Gmail's identifier for a conversation."],
    ["Last contact", "The newest message in the conversation."],
    ["Due date", "The day a follow-up becomes needed."],
    ["Overdue", "The due day has passed and you are still waiting."],
    ["Manual override", "A value a person sets that the script keeps."],
  ],
};
