// Project 15 — Meeting Minutes Generator. Authored lesson content.
// Source code lives in collections/02-document-automation/project-015-meeting-minutes-generator/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-015-meeting-minutes-generator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p015 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (out.length) {\n", "setValues(newActions);\n  }\n");
const STAGE4 = swap(SRC, WRITE_BACK, "");
const MAIN = between(SRC, "function generateMinutes() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function generateMinutes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const meetings = readTable_(ss, MIN_CONFIG.meetingsSheet);
  findColumns(meetings[0], MIN_CONFIG.meetingColumns, MIN_CONFIG.meetingsSheet);
  const notesByMeeting = groupNotes(readTable_(ss, MIN_CONFIG.notesSheet));
  const counts = Array.from(notesByMeeting, ([id, notes]) => id + " (" + notes.length + ")");
  console.log((meetings.length - 1) + " meetings · notes for " + counts.join(", "));
}
`);
const STAGE3 = swap(SRC, MAIN, `function generateMinutes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const notesByMeeting = groupNotes(readTable_(ss, MIN_CONFIG.notesSheet));
  notesByMeeting.forEach((notes, id) => {
    const n = type => notes.filter(x => x.type === type).length;
    console.log(id + ": " + n("discussion") + " discussion, " + n("decision") + " decision, " + n("action") + " actions");
    sortActions(notes.filter(x => x.type === "action")).forEach(a => console.log("  " + a.text + " · " + a.owner));
  });
}
`);

const MEET = [["Meeting ID", "Title", "Date", "Attendees", "Status", "Minutes URL"],
  ["M-101", "Weekly Product Sync", "2026-03-16", "Ana Silva, Ben Okafor, Cara Nguyen", "", ""],
  ["M-102", "Budget Review", "2026-03-17", "Dev Patel; Eve Martin", "", ""],
  ["M-103", "Hiring Plan", "2026-03-18", "Ana Silva, Fay Ortiz", "", ""],
  ["M-100", "Project Kickoff", "2026-03-09", "Ana Silva, Ben Okafor", "Created", "virtual://docs/earlier-kickoff"]];
const NOTES = [["Meeting ID", "Type", "Text", "Owner", "Due"],
  ["M-101", "Discussion", "Release 2.3 is on track for April.", "", ""],
  ["M-101", "Decision", "Move the beta to March 30.", "", ""],
  ["M-101", "Action", "Update the release notes", "Ben Okafor", "2026-03-20"],
  ["M-101", "", "Action: Book the demo room", "Cara Nguyen", "2026-03-19"],
  ["M-101", "", "Customers asked for CSV export.", "", ""],
  ["M-102", "Discussion", "Travel costs are 12% over plan.", "", ""],
  ["M-102", "", "Decision: Freeze new travel until April.", "", ""],
  ["M-102", "Action", "Send the revised forecast", "Eve Martin", "2026-03-24"],
  ["M-102", "Action", "Review vendor contracts", "", ""]];
const ACT_HEAD = ["Meeting ID", "Action", "Owner", "Due", "Status"];
const ACTIONS0 = [ACT_HEAD, ["M-100", "Draft the project charter", "Ana Silva", "2026-03-13", "Done"]];
const LARGER_MEET = MEET.concat([
  ["", "", "", "", "", ""],
  ["M-104", "Design Review", "2026-03-19", "Gus Lee, Jo Park", "", ""],
  ["", "Untitled", "2026-03-19", "", "", ""],
  ["M-105", "Retro", "next Tuesday", "Ana Silva", "", ""]]);
const LARGER_NOTES = NOTES.concat([
  [" M-104 ", "ACTION", "Share the mockups", "Jo Park", "2026-03-23"],
  ["M-104", "", "decision: Use the blue theme", "", ""],
  ["M-104", "Discussion", "", "", ""],
  ["M-105", "Discussion", "The sprint went well.", "", ""]]);
const ds = (label, s) => ({ label, sheets: s });
const SYNC = "Minutes - Weekly Product Sync - 2026-03-16", BUDGET = "Minutes - Budget Review - 2026-03-17";
const SYNC_TEXT = "Weekly Product Sync\nDate: Monday, March 16, 2026 · Attendees: Ana Silva, Ben Okafor, Cara Nguyen\nDiscussion\nRelease 2.3 is on track for April.\nCustomers asked for CSV export.\nDecisions\nMove the beta to March 30.\nAction items\nAction\tOwner\tDue\nBook the demo room\tCara Nguyen\tMar 19\nUpdate the release notes\tBen Okafor\tMar 20";
const BUDGET_TEXT = "Budget Review\nDate: Tuesday, March 17, 2026 · Attendees: Dev Patel, Eve Martin\nDiscussion\nTravel costs are 12% over plan.\nDecisions\nFreeze new travel until April.\nAction items\nAction\tOwner\tDue\nSend the revised forecast\tEve Martin\tMar 24\nReview vendor contracts\tUnassigned\tNo date";
const ACTIONS = ACTIONS0.concat([["M-101", "Book the demo room", "Cara Nguyen", "2026-03-19", "Open"], ["M-101", "Update the release notes", "Ben Okafor", "2026-03-20", "Open"], ["M-102", "Send the revised forecast", "Eve Martin", "2026-03-24", "Open"], ["M-102", "Review vendor contracts", "Unassigned", "", "Open"]]);
const STATUS = [["Status", "Minutes URL"], ["Created", "virtual://docs/virtual-doc-0001"], ["Created", "virtual://docs/virtual-doc-0002"], ["Skipped: no notes", ""], ["Created", "virtual://docs/earlier-kickoff"]];
const LOG = "Created 2, skipped 1, already created 1 · 4 action items";
const STRUCTURE = [["TITLE", "Weekly Product Sync"], ["NORMAL", "Date: Monday, March 16, 2026 · Attendees: Ana Silva, Ben Okafor, Cara Nguyen"], ["HEADING1", "Discussion"], ["LIST_ITEM", "Release 2.3 is on track for April."], ["LIST_ITEM", "Customers asked for CSV export."], ["HEADING1", "Decisions"], ["LIST_ITEM", "Move the beta to March 30."], ["HEADING1", "Action items"]];
const GLYPHS = `(() => { const d = state.drive.items.filter(i => i.name === ${JSON.stringify(SYNC)}).pop(); if (!d) return false; const li = d.doc.body.filter(e => e.t === "li"); return li.map(e => e.glyph).join() === "BULLET,BULLET,NUMBER"; })()`;
const HEADER = `(() => { const d = state.drive.items.filter(i => i.name === ${JSON.stringify(SYNC)}).pop(); if (!d) return false; const t = d.doc.body.find(e => e.t === "table"); return !!t && t.rows[0].every(c => c.bg === "#e8eaed") && t.rows[1].every(c => !c.bg); })()`;
const SUMMARY_FN = `/** Open action items per owner, with the earliest due date, in an Owner Summary sheet. */
function writeOwnerSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = readTable_(ss, MIN_CONFIG.actionsSheet);
  const cols = findColumns(values[0], MIN_CONFIG.actionHeaders, MIN_CONFIG.actionsSheet);
  const owners = new Map();
  values.slice(1).filter(r => r[cols.Status] === "Open").forEach(r => {
    const owner = String(r[cols.Owner]).trim() || MIN_CONFIG.unassigned;
    const o = owners.get(owner) || { open: 0, next: "" };
    o.open++;
    const due = r[cols.Due];
    if (due instanceof Date && (!o.next || due < o.next)) o.next = due;
    owners.set(owner, o);
  });
  const rows = Array.from(owners, ([owner, o]) => [owner, o.open, o.next]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Owner Summary");
  if (!sheet) sheet = ss.insertSheet("Owner Summary");
  sheet.clearContents();
  const out = [["Owner", "Open actions", "Next due"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 15,
  difficulty: "Beginner",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Turn structured meeting notes in a sheet into formatted Google Docs minutes: classify each note as discussion, decision or action, build bulleted and numbered sections and an action-item table sorted by due date, and append every new action item to a tracking sheet.",
  problem: "After each meeting someone rewrites rough notes into minutes, copies action items into a tracker by hand and forgets who owns what. Decisions get buried in paragraphs and action items without owners or dates disappear.",
  audience: "Team leads, project managers, committee secretaries and anyone who writes minutes.",
  value: "Minutes look the same every time, decisions are numbered, and every action item lands in one tracker with an owner and a due date, or is clearly marked Unassigned.",
  preview: "With the sample data, two minutes documents are created in My Drive: Weekly Product Sync (two discussion bullets, one numbered decision, two actions sorted by due date) and Budget Review (an action without an owner shows Unassigned and No date). Four action items are appended below the earlier Kickoff item in Action Items. Hiring Plan has no notes, so it is skipped.",
  prerequisites: ["Project 11 (Docs basics) and Project 12 (tables in Docs)."],
  services: ["DocumentApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Classify text with a column value or a prefix, with a clear order of precedence.",
    "Group rows from one sheet by a key that links to another sheet.",
    "Build a whole document in code: title, headings, bulleted and numbered lists and a table.",
    "Sort records by date with records that have no date placed last.",
    "Append new rows below existing ones without overwriting them.",
    "Keep reruns safe so minutes and action items are never duplicated.",
  ],
  concepts: {
    js: [
      { name: "Regular expressions", text: "/^(action|decision)\\s*:\\s*/i finds a prefix at the start, in any letter case." },
      { name: "Grouping with Map", text: "Notes are grouped by Meeting ID in one pass." },
      { name: "Custom sort comparator", text: "Negative, zero or positive decides the order; undated actions go last." },
      { name: "slice() before sort()", text: "sort() changes the array; slice() sorts a copy." },
      { name: "Precedence", text: "The Type column wins over the prefix; the default is discussion." },
    ],
    services: [
      { name: "DocumentApp", text: "create(), appendParagraph(), appendListItem(), appendTable() and setHeading()." },
      { name: "SpreadsheetApp", text: "getLastRow() finds where to append action items." },
      { name: "Utilities", text: "formatDate() for the meeting date, document name and due dates." },
    ],
    classes: [
      { name: "Table, TableRow, TableCell", text: "appendTable() returns a Table; getRow(0) and getCell(c) reach the header cells." },
      { name: "ListItem", text: "Discussion uses BULLET, decisions use NUMBER." },
    ],
    methods: [
      { name: "DocumentApp.create(name)", returns: "Document", params: "String", text: "Creates a new, empty Google Doc in My Drive.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document-app#create(String)" },
      { name: "Body.appendListItem(text)", returns: "ListItem", params: "String", text: "Adds a list item at the end of the body.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#appendListItem(String)" },
      { name: "Body.appendTable(cells)", returns: "Table", params: "String[][]", text: "Adds a table built from a 2D array of text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#appendTable(String[][])" },
      { name: "Table.getRow(rowIndex)", returns: "TableRow", params: "Integer", text: "Reads one row of a table.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/table#getRow(Integer)" },
      { name: "TableCell.setBackgroundColor(color)", returns: "TableCell", params: "String", text: "Shades a cell, used for the header row.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/table-cell#setBackgroundColor(String)" },
      { name: "Sheet.getLastRow()", returns: "Integer", params: "none", text: "The last row with content; new rows go after it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
    ],
    mistakes: [
      "Writing new action items from row 2, which overwrites the tracker.",
      "Sorting with a.due - b.due when some dates are empty, which puts undated items first.",
      "Matching \"Action:\" case-sensitively so \"action:\" is treated as discussion.",
      "Leaving the prefix in the text, so the table says \"Action: Book the demo room\".",
      "Typing a different Meeting ID in Notes (M102 instead of M-102), so the notes are never found.",
    ],
    limitations: [
      "Notes are classified by type or prefix only; free-form text is not analyzed.",
      "Minutes are created in My Drive; moving them to a shared folder needs Drive access (see Project 11).",
      "Real Google Docs keeps an empty paragraph after a table at the end of a document; the simulator does not show it.",
      "Action items are added once, when the minutes are created; later edits to Notes do not update the tracker.",
    ],
  },
  requirements: [
    "Read Meetings (Meeting ID, Title, Date, Attendees, Status, Minutes URL) and Notes (Meeting ID, Type, Text, Owner, Due).",
    "Classify each note: Type column first, then an Action: or Decision: prefix (any case, prefix removed), otherwise discussion; ignore empty notes.",
    "Skip blank and Created meetings; skip meetings with no ID, an invalid date or no notes, with the reason in Status.",
    "Create \"Minutes - <Title> - yyyy-MM-dd\" with a title, a date and attendees line, Discussion bullets, numbered Decisions and an action table (Action, Owner, Due) sorted by due date, undated last, header shaded.",
    "Use Unassigned for actions without an owner and No date for actions without a due date.",
    "Write Status and Minutes URL, and append new action items (Status Open) below the existing rows of Action Items.",
  ],
  entry: "generateMinutes",
  functions: [
    { name: "generateMinutes", label: "Create minutes for new meetings", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupMinutes", label: "Create the sheets with sample data if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Note classification, minutes documents, action tracker" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for classification, grouping and sorting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Meetings, Notes and Action Items sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Notes",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (4 meetings, 9 notes)", { Meetings: MEET, Notes: NOTES, "Action Items": ACTIONS0 }),
    larger: ds("Larger (blank row, missing ID, text date, \" M-104 \", ACTION, lower-case prefix)", { Meetings: LARGER_MEET, Notes: LARGER_NOTES, "Action Items": ACTIONS0 }),
    invalid: ds("Invalid Notes sheet (Type column missing)", { Meetings: MEET, Notes: NOTES.map(r => [r[0]].concat(r.slice(2))), "Action Items": ACTIONS0 }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Minutes for Weekly Product Sync (simulated Google Doc)", dataset: "sample", run: "generateMinutes", doc: SYNC, expect: [{ type: "docText", doc: SYNC, equals: SYNC_TEXT }] },
    { label: "Minutes for Budget Review", dataset: "sample", run: "generateMinutes", doc: BUDGET, expect: [{ type: "docText", doc: BUDGET, equals: BUDGET_TEXT }] },
    { label: "Action Items after the run", dataset: "sample", run: "generateMinutes", table: ACTIONS, expect: [{ type: "sheetValues", sheet: "Action Items", values: ACTIONS }] },
    { label: "Execution log", dataset: "sample", run: "generateMinutes", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Meetings (one row per meeting, with status)", "Notes (one row per note)", "Action Items (tracker; new rows are appended)"],
    values: [{ key: "MIN_CONFIG.unassigned", value: "Unassigned", note: "owner for actions with no owner" }, { key: "MIN_CONFIG.dueFormat", value: "MMM d", note: "due dates in the table" }, { key: "MIN_CONFIG.headerColor", value: "#e8eaed", note: "table header shading" }],
    scriptProperties: [],
    api: "None. DocumentApp is a built-in Apps Script service.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Meetings and notes", kind: "data", highlight: "h2", input: "Meetings, Notes", output: "Notes grouped by Meeting ID", methods: ["getValues()", "Map"], text: "Notes link to meetings by ID.", errors: "Missing column in Notes: Type" },
      { id: "classify", label: "Classify", kind: "process", highlight: "h1", input: "Type, Text", output: "{ type, text }", methods: ["RegExp.exec()", "toLowerCase()"], text: "Type first, then prefix, then discussion.", errors: "" },
      { id: "sort", label: "Sort actions", kind: "process", highlight: "h3", input: "Actions with due dates", output: "Earliest first, undated last", methods: ["Array.prototype.sort()"], text: "A comparator decides the order.", errors: "Undated actions first" },
      { id: "doc", label: "Build the minutes", kind: "output", highlight: "h4", input: "Meeting and notes", output: "A new Google Doc", methods: ["DocumentApp.create()", "appendListItem()", "appendTable()"], text: "The whole structure is built in code.", errors: "" },
      { id: "track", label: "Track actions", kind: "output", highlight: "h6", input: "New actions", output: "Rows appended to Action Items", methods: ["getLastRow()", "setValues()"], text: "Append below what is already there.", errors: "Earlier rows overwritten" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Classify a note", file: "Code.gs", start: "function classifyNote(type, text) {", end: "  return { type: kind, text: body };",
      explain: "The regular expression looks for \"action\" or \"decision\" at the very start of the text, followed by a colon and optional spaces; the i flag ignores letter case. If it matches, the prefix is cut off. The kind is chosen in order: a valid Type column value, then the prefix, then \"discussion\".",
      why: "People type notes quickly. Accepting a column or a prefix lets both styles work and keeps the text clean.",
      input: "type \"\", text \"Action: Book the demo room\"", output: "{ type: \"action\", text: \"Book the demo room\" }",
      methods: ["RegExp.prototype.exec()", "String.prototype.slice()", "Array.prototype.indexOf()"], concepts: ["regular expressions", "precedence"],
      risks: "Without the i flag, \"action:\" in lower case stays discussion.",
      modify: "Add an \"Info:\" prefix that maps to discussion." },
    { id: "h2", title: "Group notes by meeting", file: "Code.gs", start: "function groupNotes(values) {", end: "  return map;",
      explain: "Each note is classified, and empty ones are dropped. Owner falls back to Unassigned; Due is kept only if it is a real date. Notes are collected in a Map keyed by the trimmed Meeting ID, so \" M-104 \" and \"M-104\" are the same meeting. Order within a meeting is the sheet order.",
      why: "One pass over Notes gives every meeting its notes, instead of searching the sheet once per meeting.",
      input: "9 note rows", output: "Map { \"M-101\" → 5 notes, \"M-102\" → 4 notes }",
      methods: ["Map.prototype.has()", "Map.prototype.get()", "instanceof Date"], concepts: ["grouping", "defaults"],
      risks: "A typo in Meeting ID creates a separate group that no meeting uses (investigation 1).",
      modify: "Report Note rows whose Meeting ID is not in Meetings." },
    { id: "h3", title: "Undated actions last", file: "Code.gs", start: "function sortActions(actions) {", end: "    return a.due - b.due;",
      explain: "sort() calls the comparator with two actions. If either has no due date, (a.due ? 0 : 1) − (b.due ? 0 : 1) puts the dated one first (or keeps the order when both are undated). Otherwise subtracting dates gives milliseconds: negative puts a first. slice() sorts a copy so the caller's array is unchanged.",
      why: "The most urgent action should be the first row people see.",
      input: "[no date, Mar 20, Mar 19]", output: "[Mar 19, Mar 20, no date]",
      methods: ["Array.prototype.slice()", "Array.prototype.sort()"], concepts: ["comparators", "missing values"],
      risks: "null − date is a negative number, so without the first line undated actions come first (investigation 2).",
      modify: "Break ties on the same date by owner name." },
    { id: "h4", title: "Build the document in code", file: "Code.gs", start: "function buildMinutes_(meeting, notes, tz) {", end: "  return doc;",
      explain: "DocumentApp.create() makes an empty document whose body has one empty paragraph; it becomes the TITLE. The details line follows. addSection_() adds Discussion (bullets) and Decisions (numbers). The action table is built from a 2D array: one header row and one row per sorted action; each header cell is shaded. saveAndClose() writes everything.",
      why: "Minutes always have the same shape, so a template adds nothing; code guarantees the structure.",
      input: "Meeting M-101 and its 5 notes", output: "Minutes - Weekly Product Sync - 2026-03-16",
      methods: ["DocumentApp.create()", "Paragraph.setHeading()", "Body.appendTable()", "TableRow.getCell()", "TableCell.setBackgroundColor()"], concepts: ["document structure", "tables"],
      risks: "appendTable() needs every row to be an array of strings of the same length.",
      modify: "Add a Next meeting line at the end." },
    { id: "h5", title: "A section with a fallback", file: "Code.gs", start: "function addSection_(body, title, notes, glyph, emptyText) {", end: "  notes.forEach(n => body.appendListItem(n.text).setGlyphType(glyph));",
      explain: "Each section starts with a HEADING1 paragraph. If there are no notes, a sentence such as \"No decisions recorded.\" says so; otherwise every note becomes a list item with the given glyph.",
      why: "An empty heading looks like a mistake; a sentence makes it clear nothing was decided.",
      input: "\"Decisions\", 1 note, NUMBER", output: "Heading + 1 numbered item",
      methods: ["Body.appendParagraph()", "Body.appendListItem()", "ListItem.setGlyphType()"], concepts: ["reusable helpers", "empty states"],
      risks: "Passing the wrong glyph makes decisions look like discussion.",
      modify: "Add a Risks section with its own prefix." },
    { id: "h6", title: "Append to the tracker", file: "Code.gs", start: "  if (newActions.length) {", end: "setValues(newActions);",
      explain: "Status and Minutes URL are written in one call. New action items are appended: getLastRow() is the last row with content, so the block starts one row below it. getOrCreateSheet_() makes the Action Items sheet with headers if it does not exist yet.",
      why: "The tracker keeps history from earlier meetings; new items must never overwrite them.",
      input: "4 new actions, tracker with 1 earlier row", output: "Rows 3–6 of Action Items",
      methods: ["Sheet.getLastRow()", "Range.setValues()"], concepts: ["appending", "history"],
      risks: "A fixed start row (2) overwrites earlier action items (investigation 3).",
      modify: "Add a Created On column to the tracker." },
  ],
  buildSteps: [
    { title: "Load meetings and notes", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "4 meetings, 9 notes and one earlier action item.", expected: "Meetings, Notes and Action Items sheets.", explain: "Which notes are actions?", checkpoint: { label: "Data is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Notes", rows: 10 }, { type: "rowCount", sheet: "Action Items", rows: 2 }] } },
    { title: "Group notes by meeting", action: "Read Meetings and group Notes by Meeting ID. Click Check Step.", control: "Check Step", code: STAGE2, expected: "4 meetings · notes for M-101 (5), M-102 (4).", explain: "One pass builds every group.", checkpoint: { label: "Notes are grouped", cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "log", equals: "4 meetings · notes for M-101 (5), M-102 (4)" }] }, { dataset: "invalid", run: "generateMinutes", expect: [{ type: "throws", message: "Missing column in Notes: Type" }] }] } },
    { title: "Classify and sort", action: "Write classifyNote() and sortActions(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "M-101: 2 discussion, 1 decision, 2 actions, with Book the demo room first.", explain: "Type, then prefix, then discussion.", checkpoint: { label: "Notes are classified and actions sorted", cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "log", includes: ["M-101: 2 discussion, 1 decision, 2 actions", "M-102: 1 discussion, 1 decision, 2 actions", "  Book the demo room · Cara Nguyen\n  Update the release notes · Ben Okafor", "  Review vendor contracts · Unassigned"] }] }] } },
    { title: "Build the minutes", action: "Write buildMinutes_() and addSection_(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "Two minutes documents with lists and an action table.", explain: "The whole document is built in code.", checkpoint: { label: "Minutes are built", cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "docText", doc: SYNC, equals: SYNC_TEXT }, { type: "docText", doc: BUDGET, equals: BUDGET_TEXT }, { type: "js", expr: GLYPHS, label: "Bullets for discussion, numbers for decisions" }] }] } },
    { title: "Record status and track actions", action: "Write Status and Minutes URL and append the action items. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Four action items under the earlier one; the second run adds nothing.", explain: "Append, never overwrite.", checkpoint: { label: "Tracker and status are written", cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "sheetValues", sheet: "Action Items", values: ACTIONS }, { type: "sheetValues", sheet: "Meetings", range: "E1:F5", values: STATUS }] }, { dataset: "sample", runs: ["generateMinutes", "generateMinutes"], expect: [{ type: "rowCount", sheet: "Action Items", rows: 6 }, { type: "log", equals: "Created 0, skipped 1, already created 3 · 0 action items" }] }] } },
  ],
  trace: `function trace(sheets) {
  const N = sheets.Notes || [];
  const steps = [];
  N.slice(1).forEach(r => {
    const text = String(r[2]).trim();
    if (!text) return;
    const given = String(r[1]).trim().toLowerCase();
    const m = /^(action|decision)\\s*:\\s*/i.exec(text);
    const kind = ["action", "decision", "discussion"].indexOf(given) >= 0 ? given : m ? m[1].toLowerCase() : "discussion";
    const why = given ? "Type column" : m ? "prefix" : "default";
    steps.push({ label: String(r[0]).trim() + " · " + (m ? text.slice(m[0].length) : text), detail: kind + " (" + why + ")" + (kind === "action" ? " · " + (String(r[3]).trim() || "Unassigned") : ""), state: "" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Turn a note into an action", start: "sample", predict: { question: "Change \"Customers asked for CSV export.\" to \"Action: Add CSV export to the roadmap\" with no owner. Where does it appear?", choices: ["In the action table, owner Unassigned, No date", "In Discussion", "In Decisions"], answer: "In the action table, owner Unassigned, No date" }, change: "Set Notes!C6 to Action: Add CSV export to the roadmap.", ops: [{ op: "setCell", sheet: "Notes", a1: "C6", value: "Action: Add CSV export to the roadmap" }], run: "generateMinutes", expected: "A third action row, last because it has no date.", expect: [{ type: "docText", doc: SYNC, includes: "Update the release notes\tBen Okafor\tMar 20\nAdd CSV export to the roadmap\tUnassigned\tNo date" }], explain: "The prefix makes it an action; no due date sorts it last." },
    { id: "e2", title: "Longer due dates", start: "sample", predict: { question: "Change dueFormat to \"MMMM d\". What does the first due date show?", choices: ["March 19", "Mar 19", "3/19"], answer: "March 19" }, change: "Set MIN_CONFIG.dueFormat to \"MMMM d\".", patches: [{ file: "Code.gs", find: "  dueFormat: \"MMM d\",", replace: "  dueFormat: \"MMMM d\"," }], run: "generateMinutes", expected: "Book the demo room · Cara Nguyen · March 19.", expect: [{ type: "docText", doc: SYNC, includes: "Book the demo room\tCara Nguyen\tMarch 19" }], explain: "MMMM is the full month name." },
    { id: "e3", title: "Add notes for Hiring Plan", start: "sample", predict: { question: "Add one discussion note for M-103. What happens?", choices: ["Minutes are created; Decisions says No decisions recorded.", "It is still skipped", "The run stops"], answer: "Minutes are created; Decisions says No decisions recorded." }, change: "Append M-103 | Discussion | We need two developers by June.", ops: [{ op: "appendRow", sheet: "Notes", row: ["M-103", "Discussion", "We need two developers by June.", "", ""] }], run: "generateMinutes", expected: "Minutes - Hiring Plan - 2026-03-18 with empty-state sentences.", expect: [{ type: "docText", doc: "Minutes - Hiring Plan - 2026-03-18", includes: ["No decisions recorded.", "No action items."] }], explain: "Empty sections get a sentence instead of nothing." },
    { id: "e4", title: "Type beats prefix", start: "sample", predict: { question: "Set Type to Decision on the row \"Action: Book the demo room\". What is it now?", choices: ["A decision called Book the demo room", "An action", "A discussion note"], answer: "A decision called Book the demo room" }, change: "Set Notes!B5 to Decision.", ops: [{ op: "setCell", sheet: "Notes", a1: "B5", value: "Decision" }], run: "generateMinutes", expected: "Decisions lists Book the demo room; the table has one action.", expect: [{ type: "docText", doc: SYNC, includes: "Move the beta to March 30.\nBook the demo room\nAction items" }], explain: "The Type column has precedence; the prefix is still removed." },
    { id: "e5", title: "Remove a due date", start: "sample", predict: { question: "Clear the due date of Update the release notes. Which action is first now?", choices: ["Book the demo room", "Update the release notes"], answer: "Book the demo room" }, change: "Clear Notes!E4.", ops: [{ op: "setCell", sheet: "Notes", a1: "E4", value: "" }], run: "generateMinutes", expected: "Update the release notes moves last with No date.", expect: [{ type: "docText", doc: SYNC, includes: "Book the demo room\tCara Nguyen\tMar 19\nUpdate the release notes\tBen Okafor\tNo date" }], explain: "Undated actions always go last." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the minutes generator", objective: "Follow classification for the sample data.", instructions: "Use the trace, the documents and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the action rows in the trace.", "Look at the last part of classifyNote().", "Which Body method makes the table?"], verify: { answers: [{ q: "How many action items are appended to Action Items?", accept: ["4", "four"] }, { q: "What kind is a note with no Type and no prefix?", accept: ["discussion", "a discussion note", "Discussion"] }, { q: "Which Body method creates the action table?", accept: ["appendTable", "appendTable()", "body.appendTable"] }] }, solution: { text: "4; discussion; Body.appendTable()." }, explanation: "The trace shows the rule used for each note." },
    { id: "x2", kind: "modify", title: "A friendlier placeholder owner", objective: "Change a configuration value.", instructions: "Show \"To be assigned\" instead of Unassigned.", starter: { dataset: "sample", code: "solution" }, expected: "Review vendor contracts · To be assigned.", hints: ["Look in MIN_CONFIG.", "unassigned holds the text.", "Change it in one place."], verify: { cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "cell", sheet: "Action Items", a1: "C6", value: "To be assigned" }, { type: "docText", doc: BUDGET, includes: "Review vendor contracts\tTo be assigned\tNo date" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  unassigned: \"Unassigned\",", replace: "  unassigned: \"To be assigned\"," }] }, explanation: "The same value is used in the document and the tracker." },
    { id: "x3", kind: "build", title: "A source line", objective: "Add a paragraph at the end of the minutes.", instructions: "End every minutes document with \"Generated from meeting <ID>.\"", starter: { dataset: "sample", code: "solution" }, expected: "The last line of the Weekly Product Sync minutes is Generated from meeting M-101.", hints: ["Add it in buildMinutes_() before saveAndClose().", "meeting.id holds the ID.", "body.appendParagraph(…)"], verify: { cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "docText", doc: SYNC, matches: "Update the release notes\\tBen Okafor\\tMar 20\\nGenerated from meeting M-101\\.$" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  doc.saveAndClose();\n  return doc;", replace: "  body.appendParagraph(\"Generated from meeting \" + meeting.id + \".\");\n  doc.saveAndClose();\n  return doc;" }] }, explanation: "Elements appear in the order they are appended." },
    { id: "x4", kind: "test", title: "Test an upper-case prefix", objective: "Protect case-insensitive prefixes with a unit test.", instructions: "Add a test: classifyNote(\"\", \"DECISION: Hire two developers\") returns { type: \"decision\", text: \"Hire two developers\" }. Verify runs your tests on the real code and on a version whose regular expression is case-sensitive.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the case-sensitive version fails.", hints: ["Copy the Action: prefix test.", "Use DECISION in capitals.", "assertEqual_ compares objects as JSON."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "/^(action|decision)\\s*:\\s*/i", replace: "/^(action|decision)\\s*:\\s*/" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the case-sensitive prefix" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a note with no type or prefix is discussion\"", replace: "    test_(\"an upper-case prefix is detected\", () => {\n      assertEqual_(classifyNote(\"\", \"DECISION: Hire two developers\"), { type: \"decision\", text: \"Hire two developers\" });\n    }),\n    test_(\"a note with no type or prefix is discussion\"" }] }, explanation: "The existing tests only use lower or title case, so they would not notice." },
    { id: "x5", kind: "extend", title: "Owner summary", objective: "Summarize open actions per owner.", instructions: "Add writeOwnerSummary(): an Owner Summary sheet with Owner, Open actions and Next due (earliest due date, or empty) for Open rows of Action Items, sorted by owner.", starter: { dataset: "sample", code: "solution" }, expected: "Ben 1 Mar 20, Cara 1 Mar 19, Eve 1 Mar 24, Unassigned 1 (no date). The Done kickoff item is not counted.", hints: ["Filter Action Items rows whose Status is Open.", "A Map from owner to { open, next }.", "Keep the smaller date in next."], verify: { cases: [{ dataset: "sample", runs: ["generateMinutes", "writeOwnerSummary"], expect: [{ type: "sheetValues", sheet: "Owner Summary", values: [["Owner", "Open actions", "Next due"], ["Ben Okafor", 1, "2026-03-20"], ["Cara Nguyen", 1, "2026-03-19"], ["Eve Martin", 1, "2026-03-24"], ["Unassigned", 1, ""]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "The tracker is the source; the summary is a grouping over it." },
  ],
  investigations: [
    { id: "d1", title: "Budget Review has no minutes", scenario: "Eve typed the Budget Review notes. The run says Budget Review was skipped because it has no notes, but the notes are right there.", start: "sample", ops: [{ op: "setCell", sheet: "Notes", a1: "A7", value: "M102" }, { op: "setCell", sheet: "Notes", a1: "A8", value: "M102" }, { op: "setCell", sheet: "Notes", a1: "A9", value: "M102" }, { op: "setCell", sheet: "Notes", a1: "A10", value: "M102" }], expected: "Minutes for Budget Review.", actual: "Ran without an error, but Meetings!E3 says \"Skipped: no notes\".", symptoms: ["Only Budget Review is affected", "Its notes exist in Notes", "Weekly Product Sync works"], objective: "Find why one meeting's notes never produce a minutes document.", hints: ["Compare Meetings!A3 with Notes!A7.", "How are notes matched to meetings?", "M-102 and M102 are different keys."], cause: { question: "What is the cause?", options: ["The notes use the Meeting ID M102 instead of M-102, so they are grouped under a different key", "Budget Review's date is invalid", "Notes must be sorted by meeting", "The Type column is empty"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Notes", a1: "A7", value: "M-102" }, { op: "setCell", sheet: "Notes", a1: "A8", value: "M-102" }, { op: "setCell", sheet: "Notes", a1: "A9", value: "M-102" }, { op: "setCell", sheet: "Notes", a1: "A10", value: "M-102" }] }, verify: { cases: [{ useCurrentState: true, run: "generateMinutes", expect: [{ type: "docExists", doc: BUDGET }] }] }, explanation: "Keys must match exactly (apart from spaces at the ends, which are trimmed).", prevention: "Use a dropdown (data validation from Meetings!A:A) for the Meeting ID column in Notes." },
    { id: "d2", title: "Undated actions come first", scenario: "In the Budget Review minutes, \"Review vendor contracts\" (no date) is listed before the forecast that is due on Tuesday.", start: "sample", patches: [{ file: "Code.gs", find: "    if (!a.due || !b.due) return (a.due ? 0 : 1) - (b.due ? 0 : 1);\n", replace: "" }], expected: "Dated actions first, undated last.", actual: "Ran without an error, but the undated action is the first row of the table.", symptoms: ["Only meetings with an undated action are affected", "Dated actions are in the right order", "The tracker has the same order"], objective: "Find why action items without a due date are sorted before dated ones.", hints: ["Look at the Budget Review table.", "What is null − a date in JavaScript?", "Read sortActions()."], cause: { question: "What is the cause?", options: ["The comparator subtracts dates even when one is missing; null − date is negative, so undated actions sort first", "appendTable() reverses rows", "The Due column is text", "Unassigned owners sort first"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "docText", doc: BUDGET, includes: "Send the revised forecast\tEve Martin\tMar 24\nReview vendor contracts\tUnassigned\tNo date" }] }] }, explanation: "Missing values need an explicit rule in a comparator.", prevention: "Keep a unit test with an undated action (Tests.gs)." },
    { id: "d3", title: "The kickoff action disappeared", scenario: "After the minutes ran, the Action Items tracker no longer shows \"Draft the project charter\" from the kickoff meeting.", start: "sample", patches: [{ file: "Code.gs", find: "sheet.getRange(sheet.getLastRow() + 1, 1, newActions.length", replace: "sheet.getRange(2, 1, newActions.length" }], expected: "New items below the existing ones.", actual: "Ran without an error, but the earlier action item was overwritten by the first new one.", symptoms: ["The tracker has 4 rows instead of 5", "The first row is now Book the demo room", "The minutes documents are correct"], objective: "Find why an action item from the kickoff meeting is missing from the Action Items sheet.", hints: ["Compare Action Items before and after.", "Where does the new block start?", "Which method tells you the last used row?"], cause: { question: "What is the cause?", options: ["New rows are written from row 2 instead of after the last used row", "setValues() deletes rows", "The tracker was cleared by setup", "Status Done rows are removed on purpose"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateMinutes", expect: [{ type: "sheetValues", sheet: "Action Items", values: ACTIONS }] }] }, explanation: "getLastRow() + 1 is the first free row.", prevention: "Always start test data with existing rows in any sheet you append to." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the Type column win over an Action: prefix?", options: ["An explicit column value is a deliberate choice; the prefix is a shortcut", "Prefixes are not allowed", "The prefix is checked after the document is built", "Columns are faster to read"], answer: 0, explain: "Experiment 4 shows the precedence.", misconception: "Both are valid; one must have priority.", codeRef: "h1", concept: "Precedence" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the minutes document built in code instead of copied from a template?", options: ["Every meeting has a different number of notes, decisions and actions, and the structure is always the same", "Templates cannot contain tables", "DocumentApp cannot copy files", "To avoid needing a folder"], answer: 0, explain: "Lists and table rows depend on the data.", misconception: "Templates are best when most text is fixed.", codeRef: "h4", concept: "Template versus code" },
    { id: "q3", category: "method", type: "mc", q: "What does body.appendTable([[\"Action\", \"Owner\"], [\"Call\", \"Ana\"]]) create?", options: ["A table with 2 rows and 2 columns at the end of the body", "A table with 1 row", "Two paragraphs", "A list"], answer: 0, explain: "Each inner array is a row.", misconception: "The header is just the first row.", codeRef: "h4", concept: "Tables" },
    { id: "q4", category: "method", type: "mc", q: "Which value tells you where to append new rows?", options: ["sheet.getLastRow() + 1", "sheet.getMaxRows()", "2", "values.length"], answer: 0, explain: "getLastRow() is the last row with content.", misconception: "getMaxRows() counts empty rows too.", codeRef: "h6", concept: "Appending" },
    { id: "q5", category: "prediction", type: "predict", q: "classifyNote(\"\", \"decision: Use the blue theme\") returns which type?", answer: "decision", accept: ["decision", "Decision"], explain: "The i flag matches lower case.", misconception: "Prefixes work in any letter case.", codeRef: "h1", concept: "Regular expressions" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows does Action Items have (including the header) after two runs on the sample data?", answer: "6", accept: ["6", "six"], explain: "1 header + 1 earlier + 4 new; the second run skips Created meetings.", misconception: "Reruns never append twice.", codeRef: "h6", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "error", q: "Status says \"Skipped: no notes\" but notes exist. What do you check first?", options: ["That the Meeting ID in Notes matches Meetings exactly", "The template", "The due dates", "The Owner column"], answer: 0, explain: "Notes are found by Meeting ID (investigation 1).", misconception: "A missing hyphen is enough to break the link.", codeRef: "h2", concept: "Keys" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are action items also written to a sheet, not only to the minutes?", options: ["A sheet can be filtered, sorted and updated as actions are done", "Docs cannot store tables", "It is required by Apps Script", "To make the document shorter"], answer: 0, explain: "The document is a record; the tracker is a working list.", misconception: "Minutes are read once; trackers are used every day.", codeRef: "h6", concept: "Record versus tracker" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that numbers a list item: item.setGlyphType(DocumentApp.GlyphType.____)", answer: "NUMBER", accept: ["number", "NUMBER"], explain: "BULLET for bullets, NUMBER for numbers.", misconception: "NUMBERED is not a glyph type.", codeRef: "h5", concept: "Glyphs" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could structured notes become a formatted document with a tracker?", answer: "Incident reports with follow-ups, classroom observations with goals, site inspections with fixes, interview notes with next steps.", rubric: ["Names a kind of note", "Names the categories", "Names what goes to a tracker"], explain: "Classify, format and track is a reusable pattern.", misconception: "The categories change; the pattern stays.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Meeting minutes generator", focus: "how notes are classified and how action items are sorted and appended",
    planVars: { DOCUMENT: "meeting minutes with action items" },
    planTask: "I want a Google Apps Script that turns notes in a sheet into {{DOCUMENT}}, with discussion, decisions and an action table, and that appends action items to a tracker.",
    modifyVars: { FEATURES: "A Risks section with a Risk: prefix; a Next meeting line; a Created On column in the tracker" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More minutes sections", modifyWhen: "When your meetings need more categories.",
    symptom: "Earlier rows in the Action Items tracker are overwritten after a run",
    constraints: "Never overwrite or delete tracker rows; never duplicate minutes on reruns; do not email anyone",
  }),
  tests: [
    { id: "t1", name: "Weekly Product Sync minutes have the exact expected text", kind: "local", dataset: "sample", run: "generateMinutes", expect: [{ type: "docText", doc: SYNC, equals: SYNC_TEXT }], explain: "Sections, sorting and prefixes removed." },
    { id: "t2", name: "Budget Review: Unassigned and No date, listed last", kind: "local", dataset: "sample", run: "generateMinutes", expect: [{ type: "docText", doc: BUDGET, equals: BUDGET_TEXT }], explain: "Defaults and the comparator." },
    { id: "t3", name: "Document structure: title, headings and list types", kind: "local", dataset: "sample", run: "generateMinutes", expect: [{ type: "docElements", doc: SYNC, first: 8, values: STRUCTURE }, { type: "js", expr: GLYPHS, label: "Bullets then numbers" }], explain: "Built in code, element by element." },
    { id: "t4", name: "Action items are appended below existing rows", kind: "local", dataset: "sample", run: "generateMinutes", expect: [{ type: "sheetValues", sheet: "Action Items", values: ACTIONS }, { type: "sheetValues", sheet: "Meetings", range: "E1:F5", values: STATUS }, { type: "log", equals: LOG }], explain: "getLastRow() + 1." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "generateMinutes", expect: [{ type: "throws", message: "Missing column in Notes: Type" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice adds nothing", kind: "local", dataset: "sample", runs: ["generateMinutes", "generateMinutes"], expect: [{ type: "fileCount", folder: "My Drive", mime: "doc", count: 2 }, { type: "rowCount", sheet: "Action Items", rows: 6 }], explain: "Idempotency." },
    { id: "t7", name: "The action table header is shaded", kind: "local", dataset: "sample", run: "generateMinutes", expect: [{ type: "js", expr: HEADER, label: "Header cells #e8eaed, body cells plain" }], explain: "TableCell.setBackgroundColor()." },
    { id: "t8", name: "Larger data: blank row, missing ID, text date, trimmed IDs and prefixes in any case", kind: "local", dataset: "larger", run: "generateMinutes", expect: [{ type: "log", equals: "Created 3, skipped 3, already created 1 · 5 action items" }, { type: "cell", sheet: "Meetings", a1: "E8", value: "Skipped: missing meeting ID" }, { type: "cell", sheet: "Meetings", a1: "E9", value: "Skipped: invalid date" }, { type: "docText", doc: "Minutes - Design Review - 2026-03-19", includes: ["Decisions\nUse the blue theme", "Share the mockups\tJo Park\tMar 23"] }], explain: "Validation, trimming and classification." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates the sheets once", kind: "local", dataset: "empty", runs: ["setupMinutes", "setupMinutes"], expect: [{ type: "return", value: "skipped" }, { type: "rowCount", sheet: "Notes", rows: 7 }, { type: "rowCount", sheet: "Action Items", rows: 1 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Docs: headings, lists and table", kind: "manual", manual: "Install the script, run setupMinutes and generateMinutes, then open the minutes from the Minutes URL column. Confirm the title style, the bulleted and numbered lists, and the shaded header row of the action table.", explain: "Styles can only be checked in real Google Docs." },
  ],
  extension: {
    title: "Weekly action digest document",
    brief: "Create one \"Action digest - <week>\" document listing every Open action item grouped by owner, with overdue items marked.",
    requirements: ["One heading per owner, sorted by name.", "A list of their open actions with due dates.", "Items due before today are marked Overdue.", "Running twice in the same week updates the same document instead of creating another."],
    acceptance: ["With the simulated clock (March 16, 2026) nothing is overdue in the sample data.", "Changing a due date to March 13 marks it Overdue.", "All existing tests still pass."],
    hints: ["Reuse the owner grouping from the Owner Summary exercise.", "Find the existing digest with DriveApp.getFilesByName() (needs Drive access).", "body.clear() empties a document before rebuilding it."],
  },
  reflection: ["Which categories do your own meeting notes need?", "Who should own an action that nobody volunteered for?", "How do you keep Meeting IDs consistent between sheets?", "What should happen when an action item changes after the minutes were sent?", "What should never be written in minutes?"],
  reliability: {
    runTwice: "Created meetings are skipped, so no minutes or action items are duplicated (test t6).",
    missingData: "Missing sheets or columns stop the run. Meetings with no ID, an invalid date or no notes are skipped with the reason in Status. Actions without an owner or due date get Unassigned and No date.",
    serviceFails: "If a run stops part-way, minutes already created exist in My Drive but Status and the tracker are not written yet; the next run would create them again. Check My Drive before rerunning.",
    permissions: "Spreadsheets and Google Docs access. It never deletes, shares or emails documents.",
    resources: "Creates one Google Doc per new meeting in My Drive, writes Status and Minutes URL, and appends rows to Action Items.",
    recovery: "Fix the data named in Status and run again. To recreate minutes, clear Status and remove the matching rows from Action Items first.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupMinutes() once: it creates the Meetings, Notes and Action Items sheets with sample data.",
    run: "generateMinutes",
    verify: "Two minutes documents appear in My Drive; Meetings shows Created and links; Action Items has the new rows.",
    troubleshoot: [
      { problem: "Status says Skipped: no notes", fix: "The Meeting ID in Notes must match Meetings exactly." },
      { problem: "An action shows as discussion", fix: "Set Type to Action, or start the text with Action: (any case)." },
      { problem: "Action items appear twice", fix: "Do not clear Status unless you also remove the matching tracker rows." },
    ],
    reset: "Clear Status and Minutes URL in Meetings and delete the new rows in Action Items to start again. The script never deletes documents.",
    resourceIds: "None. Minutes are created in My Drive; no template or folder IDs are needed.",
    scriptProperties: "None.",
    drive: false,
  }),
  recording: {
    hook: "In this lesson we'll build a meeting minutes generator in Google Apps Script that classifies notes, builds formatted minutes and tracks every action item.",
    objectives: ["Classify notes by column or prefix", "Build a document in code", "Sort actions with missing dates", "Append to a tracker safely"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Rewriting notes and copying actions by hand.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the notes", show: "Notes sheet.", click: "Data tab → Notes", type: "", highlight: "", explain: "Some rows use Type, some a prefix.", expected: "Nine notes.", action: { tab: "data", sheet: "Notes" } },
      { title: "Classification", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Type, then prefix, then discussion.", expected: "classifyNote highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h1", explain: "Ask: which notes are actions?", expected: "One row per note with its kind.", action: { tab: "code", highlight: "h1", trace: true } },
      { title: "Sorting", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Undated actions last.", expected: "sortActions highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Build the document", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Title, sections and table in code.", expected: "buildMinutes_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open the Weekly Product Sync minutes.", expected: "Two minutes documents.", action: { tab: "run", run: "generateMinutes", sheet: "@drive" } },
      { title: "The tracker", show: "Action Items.", click: "Action Items tab", type: "", highlight: "h6", explain: "New rows below the kickoff item.", expected: "Five action rows.", action: { tab: "run", sheet: "Action Items" } },
      { title: "Change the data", show: "Experiment 1.", click: "Experiments → Turn a note into an action", type: "", highlight: "", explain: "A prefix turns a note into an action.", expected: "A third action row.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More minutes sections", type: "", highlight: "", explain: "Add a Risks section, verified by tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a minutes generator that turns quick notes into consistent documents and a reliable action tracker. Adapt the categories to your own meetings.",
    optional: "Show investigation 3: why appending must start after the last used row.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupMinutes and complete the authorization (Sheets and Docs).", "Show the Notes sheet.", "Run generateMinutes.", "Open a minutes document from the Minutes URL column.", "Point out the numbered decisions and the action table.", "Return to Action Items and show the appended rows."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Generate Meeting Minutes and Track Action Items from Google Sheets",
    alt: "Automated Meeting Minutes in Google Docs with Apps Script",
    thumbnail: "A minutes document with a shaded action table next to an action tracker sheet, text \"Notes in, minutes out\".",
    chapters: ["Minutes by hand", "Meetings and notes", "Classifying notes", "Grouping by meeting", "Sorting actions", "Building the document", "The action table", "Appending to the tracker", "Debug a lost action", "Extend with AI"],
  },
  officialReferences: [
    { label: "DocumentApp.create()", url: "https://developers.google.com/apps-script/reference/document/document-app#create(String)" },
    { label: "Body.appendTable()", url: "https://developers.google.com/apps-script/reference/document/body#appendTable(String[][])" },
    { label: "Body.appendListItem()", url: "https://developers.google.com/apps-script/reference/document/body#appendListItem(String)" },
    { label: "Sheet.getLastRow()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
  ],
  glossary: [
    ["Minutes", "The written record of a meeting: what was discussed, decided and assigned."],
    ["Action item", "A task from a meeting with an owner and, ideally, a due date."],
    ["Prefix", "Text at the start of a value that carries meaning, such as Action:."],
    ["Precedence", "Which rule wins when two rules disagree."],
    ["Comparator", "The function sort() uses to decide which of two items comes first."],
    ["Append", "Add new rows after the existing ones."],
    ["Tracker", "A sheet used to follow tasks until they are done."],
    ["Empty state", "What is shown when a section has no content."],
  ],
};
