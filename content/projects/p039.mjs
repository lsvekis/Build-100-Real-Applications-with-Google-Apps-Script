// Project 39 — Event Communication Management Application. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-039-event-communication-management/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-039-event-communication-management/solution/Code.gs", import.meta.url), "utf8");
const S_FILL = "  // Step 3: replace each {{Name}} with its value; leave unknown placeholders as they are.\n  return String(text);";
const S_WHEN = "  // Step 3: \"today\", \"tomorrow\" or \"in N days\".\n  return \"\";";
const S_PREP = "  // Step 4: create the due drafts and write their IDs into the rows. Never send.";
const STAGE2 = stubFunctions(SRC, { fillTemplate: S_FILL, whenText: S_WHEN, prepareEventDrafts: S_PREP });
const STAGE3 = stubFunctions(SRC, { prepareEventDrafts: S_PREP });

const EV = [["Setting", "Value"], ["Event Name", "Spring Product Workshop"], ["Date", "2026-03-18"], ["Time", "2:00 p.m."], ["Location", "Northwind Hub, Room 2"], ["Organizer", "Sam Rivera"], ["RSVP By", "2026-03-17"], ["Reminder Days", 2]];
const H = ["Name", "Email", "Status", "Invitation Draft", "Confirmation Draft", "Reminder Draft", "Notes"];
const P = [H,
  ["Ana Silva", "ana.silva@example.com", "Confirmed", "Draft r-0012", "Draft r-0031", "", ""],
  ["Ben Okafor", "ben@lakeside.example", "Confirmed", "Draft r-0013", "", "", ""],
  ["Farah Haddad", "farah@cedar.example", "", "", "", "", ""],
  ["George Li", "george.li@lilogistics.example", "Invited", "Draft r-0014", "", "", ""],
  ["Keiko Sato", "keiko@sato.example", "Declined", "Draft r-0015", "", "", "Away that week"],
  ["Luis Ortega", "luis.ortega(at)example.org", "", "", "", "", ""],
  ["Maya Chen", "maya.chen@example.com", "Confirmed", "Draft r-0016", "Draft r-0040", "Draft r-0050", ""],
  ["Priya Nair", "priya.nair@example.com", "", "", "", "", ""]];
const T = [["Type", "Subject", "Body"],
  ["Invitation", "You're invited: {{Event}} on {{Date}}", "Hi {{First Name}},\n\nYou're invited to {{Event}} on {{Date}} at {{Time}}, {{Location}}.\n\nPlease reply by {{RSVP By}} to let me know if you can come.\n\nBest,\n{{Organizer}}"],
  ["Confirmation", "Confirmed: {{Event}} on {{Date}}", "Hi {{First Name}},\n\nThanks for confirming. See you at {{Event}} on {{Date}} at {{Time}}, {{Location}}.\n\n{{Organizer}}"],
  ["Reminder", "Reminder: {{Event}} {{When}}", "Hi {{First Name}},\n\nA quick reminder: {{Event}} is {{When}}, {{Date}} at {{Time}}, {{Location}}.\n\nSee you there,\n{{Organizer}}"]];
const MORE = P.concat([
  ["", "", "", "", "", "", ""],
  ["  Dana   Kim ", " dana.kim@example.com ", "CONFIRMED", "Draft r-0017", "", "", ""],
  ["Omar Haddad", "omar@cedar.example", "Maybe", "Draft r-0018", "", "", ""],
]);
const ds = (label, sheets) => ({ label, sheets, gmail: { labels: [], threads: [] } });
const BASE = { "Event": EV, "Participants": P, "Event Templates": T };
const PREVIEW_LOG = "4 draft(s): 2 invitation, 1 confirmation, 1 reminder · 1 skipped (invalid email) would be prepared. Nothing was created.";
const PREP_LOG = "Prepared 4 draft(s): 2 invitation, 1 confirmation, 1 reminder · 1 skipped (invalid email). Nothing was sent.";
const NEXT = [["Next Message"], ["Reminder"], ["Confirmation"], ["Invitation"], ["—"], ["—"], ["—"], ["—"], ["Invitation"]];
const WHY = [["Reason"], ["Event in 2 days"], ["Confirmed; the reminder is included"], ["Not invited yet"], ["Waiting for a reply"], ["Declined"], ["Invalid email"], ["All messages prepared"], ["Not invited yet"]];
const SUBJECTS = [["Subject"], ["Reminder: Spring Product Workshop in 2 days"], ["Confirmed: Spring Product Workshop on Wednesday 18 March"], ["You're invited: Spring Product Workshop on Wednesday 18 March"], [""], [""], [""], [""], ["You're invited: Spring Product Workshop on Wednesday 18 March"]];
const AFTER = [["Invitation Draft", "Confirmation Draft", "Reminder Draft"], ["Draft r-0012", "Draft r-0031", "Draft r-0101"], ["Draft r-0013", "Draft r-0102", "In confirmation"], ["Draft r-0103", "", ""], ["Draft r-0014", "", ""], ["Draft r-0015", "", ""], ["", "", ""], ["Draft r-0016", "Draft r-0040", "Draft r-0050"], ["Draft r-0104", "", ""]];
const FARAH = "Hi Farah,\n\nYou're invited to Spring Product Workshop on Wednesday 18 March at 2:00 p.m., Northwind Hub, Room 2.\n\nPlease reply by Tuesday 17 March to let me know if you can come.\n\nBest,\nSam Rivera";
const MENU = ["Preview messages→previewEventDrafts", "Prepare drafts→prepareEventDrafts"];
const ev = (a1, value) => ({ op: "setCell", sheet: "Event", a1, value });
const part = (a1, value) => ({ op: "setCell", sheet: "Participants", a1, value });
const RSVP_FN = `/** Logs how many participants have each status. */
function rsvpSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EVENT_CONFIG.sheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const n = s => rows.filter(r => String(r[2]).trim().toLowerCase() === s).length;
  console.log("RSVPs: " + n("confirmed") + " confirmed, " + n("invited") + " invited, " + n("declined") + " declined, " + n("") + " without a status");
  return rows.length;
}`;
const TRACE_P = JSON.stringify(P.slice(1).map((r, i) => [r[0], r[2] || "(none)", NEXT[i + 1][0], WHY[i + 1][0]]));

export default {
  number: 39,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "An event mailroom in a spreadsheet: each participant's status and the drafts already prepared decide which email is due next, an invitation, a confirmation or a reminder, written from templates with the event's details. Every draft ID is recorded in the participant's row, so each person gets each message once. Nothing is ever sent.",
  problem: "Workshops and meetings need three rounds of emails. Doing them by hand means some people are never invited, some get two reminders, and the RSVP date in the email does not match the sheet.",
  audience: "Event organisers, trainers, community managers and office managers.",
  value: "One sheet shows who has been invited, who confirmed and who still needs a reminder, and the right draft is ready for each person.",
  preview: "With the sample data the workshop is on Wednesday 18 March, two days from now, and RSVPs close on 17 March. Farah and Priya get invitations, Ben just confirmed and gets a confirmation that also counts as his reminder, and Ana, who confirmed earlier, gets a reminder. George is waiting to reply, Keiko declined, Maya has everything, and Luis's address is not valid, so a note is added to his row instead of a draft.",
  prerequisites: ["Project 31 (personalised drafts).", "Project 32 (templates)."],
  services: ["GmailApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Model a communication sequence with a status and one column per message.",
    "Decide the next message from the status, earlier drafts and the days left.",
    "Count calendar days in the spreadsheet's time zone, across clock changes.",
    "Fill templates from event settings and participant data, and reject unknown placeholders.",
    "Prepare each message once by writing the draft ID into the row.",
    "Preview the decisions before any draft is created.",
  ],
  concepts: {
    js: [
      { name: "Decision functions", text: "decide() returns { type, reason } so every choice can be explained." },
      { name: "String.prototype.replace() with a function", text: "Fills {{Placeholders}} from an object." },
      { name: "Date.UTC()", text: "Compares calendar days without clock-change hours." },
      { name: "Lookup objects", text: "EVENT_CONFIG.column maps a message type to its column." },
      { name: "Array.prototype.filter()", text: "Counts message types for the log." },
    ],
    services: [
      { name: "GmailApp.createDraft()", text: "One draft per due message." },
      { name: "Utilities.formatDate()", text: "Wednesday 18 March in the templates." },
      { name: "Range.setValues()", text: "Writes all participant rows back at once." },
      { name: "Sheet.getDataRange()", text: "Reads the event, participants and templates." },
    ],
    classes: [
      { name: "Participant row", text: "Name, Email, Status, Invitation Draft, Confirmation Draft, Reminder Draft, Notes." },
      { name: "Template", text: "Type, Subject, Body with placeholders." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "The invitation, confirmation or reminder.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "EEEE d MMMM gives Wednesday 18 March.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes the updated rows.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "GmailDraft.getId()", returns: "String", params: "", text: "The ID written into the row.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-draft#getId()" },
    ],
    mistakes: [
      "Sending a reminder right after the confirmation.",
      "Counting days with milliseconds, so a clock change or the time of day shifts the count.",
      "Inviting people after the RSVP date.",
      "Using a placeholder the code does not know, so {{Room}} appears in the email.",
      "Writing filtered rows back to the sheet, so blank rows shift the data.",
    ],
    limitations: [
      "Statuses are typed by a person; the script does not read replies.",
      "One event per spreadsheet.",
      "Drafts are prepared, not sent; Draft IDs record that a draft was made, not that it was sent.",
      "Times are text; only the date is used for calculations.",
    ],
  },
  requirements: [
    "Event: Event Name, Date, Time, Location, Organizer, RSVP By, Reminder Days.",
    "Event Templates: one row each for Invitation, Confirmation and Reminder; only known placeholders.",
    "decide(): Invitation for no status before RSVP By; Confirmation for Confirmed without one; Reminder for Confirmed when the event is Reminder Days away or closer; nothing for Invited, Declined or complete rows.",
    "prepareEventDrafts(): create the due drafts, write their IDs, mark In confirmation when the confirmation also serves as the reminder, note invalid emails.",
    "previewEventDrafts(): the same decisions in Event Preview, with no drafts. Never send email.",
  ],
  entry: "previewEventDrafts",
  functions: [
    { name: "previewEventDrafts", label: "Preview who gets which message", file: "Code.gs" },
    { name: "prepareEventDrafts", label: "Prepare the due drafts", file: "Code.gs" },
    { name: "onOpen", label: "Add the Event menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupEvent", label: "Create the sheets with a practice event", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Decisions, templates and drafts" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for decisions, days and templates" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with an event two weeks away" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Participants",
  outputSheet: "Participants",
  datasets: {
    sample: ds("Sample (8 participants, workshop in 2 days)", BASE),
    larger: ds("Larger (a blank row, extra spaces, CONFIRMED in capitals, an unknown status)", Object.assign({}, BASE, { "Participants": MORE })),
    invalid: ds("Invalid template (the reminder uses {{Room}})", Object.assign({}, BASE, { "Event Templates": T.map(r => r[0] === "Reminder" ? [r[0], r[1], r[2].replace("{{Location}}", "{{Room}}")] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Participants after prepareEventDrafts (columns D–F)", dataset: "sample", run: "prepareEventDrafts", table: AFTER, expect: [{ type: "sheetValues", sheet: "Participants", range: "D1:F9", values: AFTER }] },
    { label: "Execution log of prepareEventDrafts", dataset: "sample", run: "prepareEventDrafts", text: PREP_LOG, expect: [{ type: "log", equals: PREP_LOG }] },
  ],
  config: {
    sheets: ["Event (one event: name, date, time, location, organizer, RSVP By, Reminder Days)", "Participants (Status is yours: empty, Invited, Confirmed or Declined)", "Event Templates (Invitation, Confirmation, Reminder)", "Event Preview (written by the preview)"],
    values: [{ key: "Reminder Days", value: "2", note: "reminders are due this many days before the event, or closer" }, { key: "RSVP By", value: "2026-03-17", note: "no invitations after this day" }, { key: "Placeholders", value: "{{First Name}} {{Name}} {{Event}} {{Date}} {{Time}} {{Location}} {{RSVP By}} {{Organizer}} {{When}}", note: "anything else stops the run" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Event and templates", kind: "data", highlight: "h1", input: "Event, Event Templates", output: "Checked settings, days left", methods: ["Utilities.formatDate()"], text: "Fail fast on bad settings.", errors: "Reminder uses {{Room}} …" },
      { id: "decide", label: "Next message", kind: "process", highlight: "h2", input: "Participant row, days left", output: "{ type, reason }", methods: [], text: "One decision with a reason.", errors: "" },
      { id: "days", label: "Days left", kind: "process", highlight: "h3", input: "Today, event date", output: "2", methods: ["Date.UTC()"], text: "Calendar days.", errors: "The event … has passed." },
      { id: "fill", label: "Fill the template", kind: "process", highlight: "h4", input: "Template, values", output: "Subject and body", methods: ["String.prototype.replace()"], text: "Placeholders from one object.", errors: "" },
      { id: "draft", label: "Draft and record", kind: "output", highlight: "h5", input: "Due messages", output: "Drafts, IDs in the rows", methods: ["GmailApp.createDraft()", "Range.setValues()"], text: "Each message once.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Templates are checked first", file: "Code.gs", start: "function readTemplates(values) {", end: "  EVENT_CONFIG.types.forEach(type => { if (!out[type]) throw new Error(EVENT_CONFIG.templatesSheet + \": add a row for \" + type + \".\"); });",
      explain: "Every {{placeholder}} in every subject and body is compared with the known list, and each of the three message types must have a row. A mistake stops the run before any draft exists.",
      why: "A typo like {{Room}} would otherwise appear in dozens of emails.",
      input: "Reminder body with {{Room}}", output: "Error: Event Templates: Reminder uses {{Room}}, which is not a known placeholder.",
      methods: ["String.prototype.replace()"], concepts: ["validation", "fail fast"],
      risks: "Checking only the first template lets mistakes through in the others.",
      modify: "Add {{Map Link}} as a new placeholder." },
    { id: "h2", title: "One decision per person", file: "Code.gs", start: "function decide(r, event, daysLeft, rsvpOpen) {", end: "  return { type: \"Invitation\", reason: \"Not invited yet\" };",
      explain: "The row is checked in order: empty, invalid email, declined, confirmed (confirmation first, then a reminder when the event is close), invited, unknown status, invitation already prepared, RSVP closed, and finally an invitation. Every branch returns a reason, even when nothing is due.",
      why: "A single function that explains itself can be shown in the preview and tested on its own.",
      input: "Ben: Confirmed, no confirmation draft, 2 days left", output: "Confirmation · Confirmed; the reminder is included",
      methods: ["String.prototype.toLowerCase()"], concepts: ["state machines", "explainable decisions"],
      risks: "Checking reminder before confirmation would send a reminder to someone never confirmed by email.",
      modify: "Add a Waitlist status." },
    { id: "h3", title: "Calendar days", file: "Code.gs", start: "function daysBetween(a, b, tz) {", end: "  return Math.round((d(b) - d(a)) / 86400000);",
      explain: "Both dates are turned into their calendar day in the spreadsheet's time zone and then into midnight UTC, so the difference is a whole number of days whatever the time of day or a clock change.",
      why: "Monday 9 a.m. to Wednesday is two days for people, not 1.6.",
      input: "Mon 16 March 09:00 → Wed 18 March", output: "2",
      methods: ["Utilities.formatDate()", "Date.UTC()"], concepts: ["calendar arithmetic", "time zones"],
      risks: "Dividing raw milliseconds turns the reminder into \"tomorrow\" (investigation 2).",
      modify: "Count weekdays only." },
    { id: "h4", title: "Fill from one object", file: "Code.gs", start: "function fillTemplate(text, values) {", end: "  return String(text).replace(/\\{\\{([^}]+)\\}\\}/g, (m, key) => values[key.trim()] !== undefined ? values[key.trim()] : m);",
      explain: "Every {{…}} is looked up in the values object built by eventValues(). Known keys are replaced; unknown ones stay visible, which readTemplates() has already prevented.",
      why: "One values object per participant keeps subjects and bodies consistent.",
      input: "\"Reminder: {{Event}} {{When}}\"", output: "\"Reminder: Spring Product Workshop in 2 days\"",
      methods: ["String.prototype.replace()"], concepts: ["templating"],
      risks: "Replacing only the first match leaves later placeholders.",
      modify: "Add a fallback for missing first names." },
    { id: "h5", title: "Each message once", file: "Code.gs", start: "    const draft = GmailApp.createDraft(String(r[1]).trim(), fillTemplate(t.subject, values), fillTemplate(t.body, values));", end: "    if (d.type === \"Confirmation\" && ctx.daysLeft <= ctx.event.reminderDays) r[5] = \"In confirmation\";",
      explain: "The draft is created, its ID goes into the column for that message type, and a confirmation sent close to the event also fills Reminder Draft with In confirmation, so no second email follows the next day.",
      why: "The row remembers what was prepared; the next run picks up exactly where this one stopped.",
      input: "Ben, Confirmation", output: "Confirmation Draft: Draft r-0102; Reminder Draft: In confirmation",
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()"], concepts: ["idempotency", "state in the sheet"],
      risks: "Without In confirmation, Ben would get a reminder minutes after his confirmation (investigation 3).",
      modify: "CC the organiser on confirmations (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the event", action: "Open Event, Participants and Event Templates.", control: "Data tab", data: "One workshop, 8 participants, 3 templates.", expected: "How many days until the workshop?", explain: "Two: Monday 16 to Wednesday 18 March.", checkpoint: { label: "Event and participants are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Participants", rows: 9 }, { type: "rowCount", sheet: "Event Templates", rows: 4 }] } },
    { title: "Decide the next message", action: "Write decide(). Click Check Step (it runs previewEventDrafts).", control: "Check Step", code: STAGE2, expected: "Reminder, Confirmation, Invitation, then nothing for four, then Invitation.", explain: "Every row gets a reason.", checkpoint: { label: "Decisions are right", cases: [{ dataset: "sample", run: "previewEventDrafts", expect: [{ type: "sheetValues", sheet: "Event Preview", range: "C1:C9", values: NEXT }, { type: "sheetValues", sheet: "Event Preview", range: "E1:E9", values: WHY }, { type: "draftCount", count: 0 }] }] } },
    { title: "Fill the templates", action: "Write fillTemplate() and whenText(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Subjects with the event name, the date and in 2 days.", explain: "One values object.", checkpoint: { label: "Subjects are filled", cases: [{ dataset: "sample", run: "previewEventDrafts", expect: [{ type: "sheetValues", sheet: "Event Preview", range: "D1:D9", values: SUBJECTS }, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Prepare the drafts", action: "Write prepareEventDrafts(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Four drafts, IDs in the rows, a note for Luis.", explain: "Recorded, not sent.", checkpoint: { label: "Drafts are prepared and recorded", cases: [{ dataset: "sample", run: "prepareEventDrafts", expect: [{ type: "draft", to: "farah@cedar.example", subject: "You're invited: Spring Product Workshop on Wednesday 18 March", includes: FARAH }, { type: "sheetValues", sheet: "Participants", range: "D1:F9", values: AFTER }, { type: "cell", sheet: "Participants", a1: "G7", value: "Invalid email: check the address" }, { type: "log", equals: PREP_LOG }, { type: "noSend" }] }] } },
    { title: "Run it every morning", action: "Click Check Step: it prepares twice.", control: "Check Step", code: "@solution", expected: "Still 4 drafts.", explain: "The rows remember.", checkpoint: { label: "Repeated runs prepare nothing new", cases: [{ dataset: "sample", runs: ["prepareEventDrafts", "prepareEventDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "log", equals: "Prepared 0 draft(s): 0 invitation, 0 confirmation, 0 reminder · 1 skipped (invalid email). Nothing was sent." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_P};
  return rows.map(r => ({ label: r[0] + " (" + r[1] + ")", detail: r[3], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "George says yes", start: "sample", predict: { question: "George replies that he will come, and you set his Status to Confirmed. Which draft does he get?", choices: ["Confirmation", "Reminder", "Invitation"], answer: "Confirmation" }, change: "Set Participants!C5 to Confirmed.", ops: [part("C5", "Confirmed")], run: "prepareEventDrafts", expected: "A confirmation for George; Reminder Draft says In confirmation.", expect: [{ type: "draft", to: "george.li@lilogistics.example", subject: "Confirmed: Spring Product Workshop on Wednesday 18 March" }, { type: "cell", sheet: "Participants", a1: "F5", value: "In confirmation" }], explain: "The status you type drives the next message." },
    { id: "e2", title: "Remind later", start: "sample", predict: { question: "Set Reminder Days to 1. How many drafts are prepared?", choices: ["3", "4", "2"], answer: "3" }, change: "Set Event!B8 to 1.", ops: [ev("B8", 1)], run: "prepareEventDrafts", expected: "Ana's reminder waits; Ben's confirmation no longer counts as his reminder.", expect: [{ type: "draftCount", count: 3 }, { type: "cell", sheet: "Participants", a1: "F3", value: "" }], explain: "Tomorrow's run will prepare both reminders." },
    { id: "e3", title: "RSVPs closed", start: "sample", predict: { question: "RSVP By was yesterday, 15 March. How many invitations are prepared?", choices: ["0", "2", "3"], answer: "0" }, change: "Set Event!B7 to 2026-03-15.", ops: [ev("B7", "2026-03-15")], run: "prepareEventDrafts", expected: "No invitations; the confirmation and the reminder are still prepared.", expect: [{ type: "draftCount", count: 2 }, { type: "log", includes: "0 invitation" }], explain: "An invitation that asks for an answer by yesterday helps no one." },
    { id: "e4", title: "Save the date", start: "sample", predict: { question: "Change the invitation subject to Save the date: {{Event}}. What is Farah's subject?", choices: ["Save the date: Spring Product Workshop", "Save the date: {{Event}}", "You're invited: Spring Product Workshop on Wednesday 18 March"], answer: "Save the date: Spring Product Workshop" }, change: "Set Event Templates!B2.", ops: [{ op: "setCell", sheet: "Event Templates", a1: "B2", value: "Save the date: {{Event}}" }], run: "prepareEventDrafts", expected: "Both invitations use the new subject.", expect: [{ type: "draft", to: "farah@cedar.example", subject: "Save the date: Spring Product Workshop" }], explain: "Templates are data; the code does not change." },
    { id: "e5", title: "Fix Luis's address", start: "sample", predict: { question: "Correct Luis's address to luis.ortega@example.org. How many drafts are prepared?", choices: ["5", "4", "6"], answer: "5" }, change: "Set Participants!B7.", ops: [part("B7", "luis.ortega@example.org")], run: "prepareEventDrafts", expected: "Luis gets an invitation; no invalid email note.", expect: [{ type: "draftCount", count: 5 }, { type: "draft", to: "luis.ortega@example.org", subjectIncludes: "You're invited" }], explain: "The note told you what to fix; the next run did the rest." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the decisions", objective: "Follow the participants through decide().", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview messages.", "Look at Ben's row after Prepare drafts.", "Why does George get nothing?"], verify: { answers: [{ q: "What is written in Ben's Reminder Draft after preparing?", accept: ["In confirmation", "in confirmation"] }, { q: "Why does George get no draft?", accept: ["waiting for a reply", "he is invited", "he has not replied", "status is invited", "invited"] }, { q: "Which function decides the next message?", accept: ["decide", "decide()"] }] }, solution: { text: "In confirmation; his status is Invited, so the script waits for his reply; decide()." }, explanation: "Status, columns and days left decide everything." },
    { id: "x2", kind: "modify", title: "A different date style", objective: "Change the date format in the configuration.", instructions: "Write dates as 18 Mar 2026 in every message by changing EVENT_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Subjects say on 18 Mar 2026.", hints: ["Look at the top of Code.gs.", "dateFormat is used for Date and RSVP By.", "d MMM yyyy."], verify: { cases: [{ dataset: "sample", run: "prepareEventDrafts", expect: [{ type: "draft", to: "farah@cedar.example", subject: "You're invited: Spring Product Workshop on 18 Mar 2026", includes: "Please reply by 17 Mar 2026" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"EEEE d MMMM\",", replace: "  dateFormat: \"d MMM yyyy\"," }] }, explanation: "One format setting keeps every template consistent." },
    { id: "x3", kind: "build", title: "RSVP summary", objective: "Write a report from the participants.", instructions: "Add rsvpSummary(). It counts named participants by status and logs: RSVPs: 3 confirmed, 1 invited, 1 declined, 3 without a status.", starter: { dataset: "sample", code: "solution" }, expected: "RSVPs: 3 confirmed, 1 invited, 1 declined, 3 without a status", hints: ["Read Participants and skip rows without a name.", "Compare lower-case trimmed statuses.", "A helper n(status) keeps it short."], verify: { cases: [{ dataset: "sample", run: "rsvpSummary", expect: [{ type: "log", equals: "RSVPs: 3 confirmed, 1 invited, 1 declined, 3 without a status" }, { type: "draftCount", count: 0 }] }, { dataset: "sample", ops: [part("C5", "Confirmed")], run: "rsvpSummary", expect: [{ type: "log", equals: "RSVPs: 4 confirmed, 0 invited, 1 declined, 3 without a status" }] }] }, solution: { patches: [{ file: "Code.gs", append: RSVP_FN }] }, explanation: "Organisers check numbers more often than drafts." },
    { id: "x4", kind: "test", title: "Test tomorrow", objective: "Protect whenText() with a test.", instructions: "Add a test: whenText(1) is tomorrow. Verify runs your tests on the real code and on a version without the tomorrow case.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the whenText test.", "assertEqual_(whenText(1), \"tomorrow\").", "Without the case it says in 1 days."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (days === 1) return \"tomorrow\";", replace: "  // tomorrow case removed" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches \"in 1 days\"" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"today and several days are written in words\"", replace: "    test_(\"one day is tomorrow\", () => {\n      assertEqual_(whenText(1), \"tomorrow\");\n    }),\n    test_(\"today and several days are written in words\"" }] }, explanation: "\"in 1 days\" is the kind of mistake every participant notices." },
    { id: "x5", kind: "extend", title: "Copy the organiser", objective: "Add an option for one message type.", instructions: "Add an Organizer Email row to Event. When it is filled, confirmation drafts are created with that address in cc; invitations and reminders are not.", starter: { dataset: "sample", code: "solution" }, expected: "Ben's confirmation has cc sam.rivera@northwind.example; Farah's invitation has no cc.", hints: ["Read map[\"Organizer Email\"] in readEvent().", "Pass a fourth argument to createDraft only for Confirmation.", "{ cc: ctx.event.organizerEmail }."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Event", row: ["Organizer Email", "sam.rivera@northwind.example"] }], run: "prepareEventDrafts", expect: [{ type: "draft", to: "ben@lakeside.example", cc: "sam.rivera@northwind.example" }, { type: "draft", to: "farah@cedar.example", cc: "" }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "rsvpBy: map[\"RSVP By\"], reminderDays };", replace: "rsvpBy: map[\"RSVP By\"], reminderDays, organizerEmail: String(map[\"Organizer Email\"] || \"\").trim() };" }, { file: "Code.gs", find: "fillTemplate(t.subject, values), fillTemplate(t.body, values));", replace: "fillTemplate(t.subject, values), fillTemplate(t.body, values), d.type === \"Confirmation\" && ctx.event.organizerEmail ? { cc: ctx.event.organizerEmail } : {});" }] }, explanation: "Options can depend on the message type." },
  ],
  investigations: [
    { id: "d1", title: "Nothing is prepared", scenario: "Someone edited the reminder text and now both menu items stop with an error.", start: "invalid", expected: PREP_LOG, actual: "Error: Event Templates: Reminder uses {{Room}}, which is not a known placeholder. Use one of: First Name, Name, Event, Date, Time, Location, RSVP By, Organizer, When.", symptoms: ["No drafts at all", "The error names a template", "Invitations would have been fine"], objective: "Find the placeholder that is not known.", hints: ["Read the error.", "Look at Event Templates row 4.", "Which placeholder holds the room?"], cause: { question: "What is the cause?", options: ["The reminder body uses {{Room}}, which is not a known placeholder", "The event has passed", "Luis's address", "Reminder Days is too small"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Event Templates", a1: "C4", value: "Hi {{First Name}},\n\nA quick reminder: {{Event}} is {{When}}, {{Date}} at {{Time}}, {{Location}}.\n\nSee you there,\n{{Organizer}}" }] }, verify: { cases: [{ useCurrentState: true, run: "prepareEventDrafts", expect: [{ type: "log", equals: PREP_LOG }] }] }, explanation: "Stopping all messages is better than sending one with {{Room}} in it.", prevention: "List the placeholders next to the templates sheet." },
    { id: "d2", title: "Tomorrow or in 2 days?", scenario: "After someone simplified daysBetween(), Ana's reminder says the workshop is tomorrow. It is on Wednesday; today is Monday.", start: "sample", patches: [{ file: "Code.gs", find: "  return Math.round((d(b) - d(a)) / 86400000);", replace: "  return Math.floor((b - a) / 86400000);" }], expected: "Reminder: Spring Product Workshop in 2 days", actual: "Ran without an error, but the reminder subject is Reminder: Spring Product Workshop tomorrow.", symptoms: ["Days are one short", "Depends on the time of day", "Only reminders look wrong"], objective: "Find why the day count is too small.", hints: ["What time is it now?", "How many hours are there from Monday 9 a.m. to Wednesday midnight?", "Compare the calendar days."], cause: { question: "What is the cause?", options: ["The new version divides milliseconds from now, so 1.6 days becomes 1 instead of counting calendar days", "The event date is wrong", "The time zone of the sheet", "Reminder Days"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "prepareEventDrafts", expect: [{ type: "draft", to: "ana.silva@example.com", subject: "Reminder: Spring Product Workshop in 2 days" }] }] }, explanation: "People count calendar days; the code must too.", prevention: "Keep the clock-change test in Tests.gs." },
    { id: "d3", title: "Two emails for Ben", scenario: "After a refactor, Ben gets his confirmation today and a reminder on the next run, minutes later.", start: "sample", patches: [{ file: "Code.gs", find: "    if (d.type === \"Confirmation\" && ctx.daysLeft <= ctx.event.reminderDays) r[5] = \"In confirmation\";", replace: "    // reminder handling moved elsewhere" }], expected: "4 drafts after two runs.", actual: "Ran without an error, but after two runs there are 5 drafts: Ben has a confirmation and a reminder.", symptoms: ["A second run prepares a reminder", "Only people who confirmed close to the event", "Reminder Draft stays empty"], objective: "Find why the confirmation is not counted as the reminder.", hints: ["Look at Ben's Reminder Draft after the first run.", "What does decide() check for a reminder?", "Where was In confirmation written?"], cause: { question: "What is the cause?", options: ["prepareEventDrafts() no longer writes In confirmation, so the next run thinks Ben still needs a reminder", "decide() is wrong", "Ben confirmed twice", "Reminder Days is 2"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["prepareEventDrafts", "prepareEventDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "cell", sheet: "Participants", a1: "F3", value: "In confirmation" }] }] }, explanation: "State the script relies on must be written where the next run reads it.", prevention: "Keep a run-twice test, as build step 5 does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does each message type have its own column?", options: ["The column records that the message was prepared, so it is never prepared twice", "Gmail needs it", "It is faster", "Templates are stored there"], answer: 0, explain: "State in the sheet.", misconception: "A draft ID means prepared, not sent.", codeRef: "h5", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why does decide() return a reason even when no message is due?", options: ["The preview can explain every row, which makes mistakes easy to spot", "Gmail requires it", "To fill the Notes column", "It is shorter"], answer: 0, explain: "Explainable decisions.", misconception: "\"Nothing\" is also a decision.", codeRef: "h2", concept: "Explainability" },
    { id: "q3", category: "method", type: "mc", q: "What does Utilities.formatDate(date, tz, \"EEEE d MMMM\") give for 18 March 2026?", options: ["Wednesday 18 March", "Wed 18 Mar", "18/03/2026", "2026-03-18"], answer: 0, explain: "EEEE is the full weekday, MMMM the full month.", misconception: "EEE and MMM are short forms.", codeRef: "h4", concept: "Date formats" },
    { id: "q4", category: "method", type: "mc", q: "Which call creates the invitation?", options: ["GmailApp.createDraft(email, subject, body)", "GmailApp.sendEmail(email, subject, body)", "MailApp.sendEmail(…)", "GmailApp.createInvitation(…)"], answer: 0, explain: "Draft-first.", misconception: "sendEmail would send immediately.", codeRef: "h5", concept: "Drafts" },
    { id: "q5", category: "prediction", type: "predict", q: "Status Confirmed, Confirmation Draft filled, Reminder Draft empty, 5 days left, Reminder Days 2. What does decide() return as type?", answer: "\"\" (nothing yet)", accept: ["\"\"", "nothing", "none", "\"\" (nothing yet)", "empty"], explain: "Reminder later.", misconception: "Reminders wait until Reminder Days.", codeRef: "h2", concept: "Decisions" },
    { id: "q6", category: "prediction", type: "predict", q: "What does whenText(0) return?", answer: "today", accept: ["today", "\"today\""], explain: "0 days left.", misconception: "Not \"in 0 days\".", codeRef: "h4", concept: "Wording" },
    { id: "q7", category: "debugging", type: "error", q: "A reminder says tomorrow but the event is in two days. Where do you look?", options: ["daysBetween(): it should count calendar days", "fillTemplate()", "readTemplates()", "The Status column"], answer: 0, explain: "Investigation 2.", misconception: "The template is fine.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why do the preview and prepare functions share context_() and decide()?", options: ["The preview shows exactly what prepare will do", "To save memory", "Gmail requires it", "Triggers need it"], answer: 0, explain: "One source of truth.", misconception: "Two copies would drift apart.", codeRef: "h2", concept: "Reuse" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the reminder check: if (!r[5] && daysLeft ____ event.reminderDays)", answer: "<=", accept: ["<="], explain: "Due on the day and every day after, until prepared.", misconception: "=== would miss a day if the script did not run.", codeRef: "h2", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "What other sequence of messages could work like this?", answer: "Onboarding emails for new staff, course welcome and reminders, appointment confirmations, renewal notices, volunteer shifts.", rubric: ["Names the steps", "Names the status that drives them", "Names how each step is recorded"], explain: "Status plus a column per step.", misconception: "It is not only for events.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "event communication manager", focus: "how decide() chooses the next message and how each message is prepared only once",
    planVars: { WORK: "a monthly training session" },
    planTask: "I want a Google Apps Script that prepares invitation, confirmation and reminder drafts for {{WORK}} from a participant sheet and templates, records each draft in the row and never sends.",
    modifyVars: { FEATURES: "A Waitlist status; a thank-you draft the day after the event; CC to the organiser on confirmations" },
    modifyTask: "Add these features: {{FEATURES}}. Keep one message of each type per person and keep previewing before preparing.",
    modifyTitle: "Grow the event manager", modifyWhen: "When the event becomes a series.",
    symptom: "Someone got a reminder right after the confirmation",
    constraints: "One decision function with reasons; calendar days in the sheet's time zone; only known placeholders; each message once; never send",
  }),
  tests: [
    { id: "t1", name: "The preview explains every participant", kind: "local", dataset: "sample", run: "previewEventDrafts", expect: [{ type: "sheetValues", sheet: "Event Preview", range: "C1:C9", values: NEXT }, { type: "sheetValues", sheet: "Event Preview", range: "E1:E9", values: WHY }, { type: "log", equals: PREVIEW_LOG }, { type: "draftCount", count: 0 }], explain: "Read-only preview." },
    { id: "t2", name: "Drafts are prepared and recorded", kind: "local", dataset: "sample", run: "prepareEventDrafts", expect: [{ type: "sheetValues", sheet: "Participants", range: "D1:F9", values: AFTER }, { type: "draft", to: "ana.silva@example.com", subject: "Reminder: Spring Product Workshop in 2 days" }, { type: "noSend" }], explain: "Each message type." },
    { id: "t3", name: "Running again prepares nothing new", kind: "local", dataset: "sample", runs: ["prepareEventDrafts", "prepareEventDrafts"], expect: [{ type: "draftCount", count: 4 }, { type: "cell", sheet: "Participants", a1: "G7", value: "Invalid email: check the address" }], explain: "Idempotent, and the note is not repeated." },
    { id: "t4", name: "A past event stops the run", kind: "local", dataset: "sample", ops: [ev("B3", "2026-03-13")], run: "prepareEventDrafts", expect: [{ type: "throws", message: "The event on 2026-03-13 has passed" }, { type: "draftCount", count: 0 }], explain: "No reminders for last week's event." },
    { id: "t5", name: "An unknown placeholder stops the run", kind: "local", dataset: "invalid", run: "prepareEventDrafts", expect: [{ type: "throws", message: "Reminder uses {{Room}}" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: blank rows, spaces, capitals, unknown status", kind: "local", dataset: "larger", run: "prepareEventDrafts", expect: [{ type: "draft", to: "dana.kim@example.com", includes: "Hi Dana," }, { type: "rowCount", sheet: "Participants", rows: 12 }, { type: "cell", sheet: "Participants", a1: "E12", value: "" }, { type: "cell", sheet: "Participants", a1: "E11", value: "Draft r-0105" }], explain: "Rows stay in place; messy values still work." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupEvent", "setupEvent", "onOpen"], expect: [{ type: "menu", name: "Event", items: MENU }, { type: "rowCount", sheet: "Participants", rows: 2 }, { type: "rowCount", sheet: "Event Templates", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: an invitation draft for yourself", kind: "manual", manual: "Install the script, run setupEvent (it adds you as the only participant), run previewEventDrafts, then prepareEventDrafts, and open Gmail Drafts. Set your Status to Confirmed and prepare again to see the confirmation. Delete the practice drafts.", explain: "Drafts are checked in real Gmail." },
  ],
  extension: {
    title: "Thank you and follow-up",
    brief: "Add a Thank You template and column. The day after the event, confirmed participants get a thank-you draft with a link from the Event sheet; nobody gets it twice.",
    requirements: ["A fourth template type and placeholder {{Link}}.", "Due only when daysLeft is -1 or less, so the past-event check must allow it.", "Only for Confirmed rows.", "Recorded in a Thank You Draft column."],
    acceptance: ["On 19 March, Ana, Ben and Maya get thank-you drafts.", "Running twice prepares nothing new.", "All existing tests pass."],
    hints: ["Allow negative daysLeft only for thank-you decisions.", "Add Thank You to EVENT_CONFIG.types and column.", "Check the column before preparing."],
  },
  reflection: ["Which events do you organise by email today?", "What should a reminder say that an invitation does not?", "When is a reminder too late to help?", "Who updates the Status column in your team?", "What would you do with Declined replies?"],
  reliability: {
    runTwice: "Draft IDs and In confirmation in the rows mean a second run prepares nothing new; the invalid email note is not repeated.",
    missingData: "Missing sheets, wrong headers, empty event settings, non-date dates, an unknown placeholder, a missing template or a past event stop the run with a message; invalid emails get a note.",
    serviceFails: "Rows are written once at the end; if Gmail fails part-way, drafts made so far exist without IDs in the sheet. Check Gmail Drafts before running again.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/) to create drafts.",
    resources: "Writes Event Preview and the draft columns and Notes of Participants; creates drafts. Never sends or deletes.",
    recovery: "Delete an unwanted draft in Gmail and clear its cell in Participants; it will be prepared again on the next run.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupEvent() once: it creates the three sheets with a practice event two weeks away and you as the only participant. Replace them with your own event and people when you are ready.",
    run: "previewEventDrafts, then prepareEventDrafts (or use the Event menu after reloading). Run it each morning while the event is coming up.",
    verify: "Event Preview explains each person; Gmail Drafts has the prepared messages; the draft columns show their IDs.",
    troubleshoot: [
      { problem: "Nobody gets a reminder", fix: "Reminders are due only for Confirmed rows with a confirmation, when the event is Reminder Days away or closer." },
      { problem: "The event has passed", fix: "Update Date in the Event sheet, or start a copy of the spreadsheet for the next event." },
    ],
    reset: "Delete the practice drafts and clear the three draft columns and Notes in Participants.",
  }),
  recording: {
    hook: "In this lesson we'll build an event mailroom with Google Apps Script: invitations, confirmations and reminders prepared as Gmail drafts from one participant sheet, each exactly once.",
    objectives: ["Decide the next message per person", "Count calendar days", "Fill templates safely", "Prepare each message once"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Three rounds of emails.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The participants", show: "Participants.", click: "Run tab → Participants", type: "", highlight: "", explain: "Statuses and draft columns.", expected: "8 rows.", action: { tab: "run", sheet: "Participants" } },
      { title: "One decision", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Every row gets a reason.", expected: "decide highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: who gets what?", expected: "One step per person.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview → Run", type: "", highlight: "h2", explain: "Four messages due.", expected: "Event Preview.", action: { tab: "run", run: "previewEventDrafts", sheet: "Event Preview" } },
      { title: "Calendar days", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Two days, not 1.6.", expected: "daysBetween highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Prepare", show: "Run tab.", click: "Function menu → Prepare drafts → Run", type: "", highlight: "h5", explain: "IDs in the rows.", expected: "The Gmail tab.", action: { tab: "run", run: "prepareEventDrafts", sheet: "@gmail" } },
      { title: "George says yes", show: "Experiment 1.", click: "Experiments → George says yes", type: "", highlight: "h2", explain: "Status drives the message.", expected: "A confirmation.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Two emails for Ben", type: "", highlight: "h5", explain: "Write the state.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the event manager", type: "", highlight: "", explain: "Waitlist and thank-you.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an event mailroom. Next, we'll combine templates, contacts, approvals, tracking and an audit log in one communication workflow.",
    optional: "Show the larger dataset: a blank row and a name with extra spaces.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupEvent and complete the authorization.", "Run previewEventDrafts and read the reasons.", "Run prepareEventDrafts and open Gmail Drafts.", "Set your Status to Confirmed and prepare again.", "Delete the practice drafts."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Event Invitations, Confirmations and Reminders as Gmail Drafts",
    alt: "Manage Event Emails from Google Sheets with Apps Script",
    thumbnail: "Three Gmail draft cards labelled Invitation, Confirmation and Reminder next to a participant sheet, text \"Every message, once\".",
    chapters: ["Three rounds of emails", "Status and draft columns", "One decision per person", "Calendar days", "Safe templates", "Prepare and record", "Every morning", "Debug the double reminder", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    { label: "Range.setValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
  ],
  glossary: [
    ["Participant", "A person on the event list."],
    ["RSVP", "A reply saying whether someone will come."],
    ["Invitation", "The first message, asking people to come."],
    ["Confirmation", "The message to someone who said yes."],
    ["Reminder", "A short message shortly before the event."],
    ["Placeholder", "A {{Name}} in a template, replaced with real data."],
  ],
};
