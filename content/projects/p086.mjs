// Project 86 — Content Publishing Workflow. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-086-content-publishing-workflow/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-086-content-publishing-workflow/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s86.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { fromDrafting_: S.fromDrafting_, fromReview_: S.fromReview_, fromApproved_: S.fromApproved_ });
const STAGE3 = stubFunctions(SRC, { fromReview_: S.fromReview_, fromApproved_: S.fromApproved_ });

const D = (iso) => ({ __date: iso });
const K_HEAD = ["ID", "Title", "Author", "Author Email", "Stage", "Ready", "Doc ID", "Decision", "Comments", "Published URL", "Note"];
const ITEM = {
  c1: ["C-201", "Spring product guide", "Ana Silva", "ana@northwind.example", "Idea", "", "", "", "", "", ""],
  c2: ["C-202", "Five ways to cut shipping costs", "Ben Okafor", "ben@northwind.example", "Accepted", "", "", "", "", "", ""],
  c3: ["C-203", "Customer story: Cedar Co", "Keiko Sato", "keiko@northwind.example", "Drafting", "Yes", "doc-203", "", "", "", ""],
  c4: ["C-204", "How we test our software", "Luis Ortega", "luis@northwind.example", "Drafting", "Yes", "doc-204", "", "", "", ""],
  c5: ["C-205", "Office move update", "Farah Haddad", "farah@northwind.example", "In review", "Yes", "doc-205", "Changes requested", "Add the new address and the opening date.", "", "Waiting for the reviewer"],
  c6: ["C-206", "March newsletter", "George Li", "george@northwind.example", "In review", "Yes", "doc-206", "Approved", "", "", "Waiting for the reviewer"],
  c7: ["C-207", "Holiday opening hours", "Maya Chen", "maya@northwind.example", "Approved", "Yes", "doc-207", "Approved", "", "https://www.northwind.example/blog/holiday-hours", "Publish it, then paste the Published URL"],
  c8: ["C-208", "Pricing update", "Omar Haddad", "omar@northwind.example", "Published", "Yes", "doc-208", "Approved", "", "https://www.northwind.example/blog/pricing-2026", "Announcement draft ready to review"],
  c9: ["C-209", "", "Raj Patel", "raj@northwind.example", "Accepted", "", "", "", "", "", ""],
  c10: ["C-210", "Behind the scenes", "Lena Park", "lena@northwind.example", "Drafting", "Yes", "doc-missing", "", "", "", ""],
  c11: ["C-211", "Team spotlight", "Dev Patel", "dev@northwind.example", "Reviewed", "Yes", "doc-211", "", "", "", ""],
  c12: ["C-212", "New partner programme", "Ivy Chan", "ivy@northwind.example", "In review", "Yes", "doc-212", "ok", "", "", "Waiting for the reviewer"],
};
const H_HEAD = ["Time", "ID", "From", "To", "Detail"];
const HIST = [H_HEAD, [D("2026-03-12T15:00:00.000Z"), "C-208", "Approved", "Published", "https://www.northwind.example/blog/pricing-2026"]];
const SET = [["Setting", "Value"], ["Drafts Folder ID", "folder-drafts"], ["Template Doc ID", "doc-template"], ["Reviewer Email", "editor@northwind.example"], ["Announce To", "newsletter@northwind.example"], ["Minimum words", 50]];
const STORY = "Cedar Co ships furniture to more than forty cities. Last spring their team spent hours every week copying orders between systems. In this story Farah Haddad explains how they connected their order sheet to a shared workflow, which steps they automated first, what went wrong in the first month and how the team now spends that time talking to customers instead.";
const SHORT = "Every release runs our automated tests first. We will explain the three levels of tests here.";
const doc = (id, name, text) => ({ id, name, parent: "folder-drafts", doc: text });
const DRIVE = {
  folders: [{ id: "folder-drafts", name: "Content drafts" }, { id: "folder-templates", name: "Templates" }],
  files: [
    { id: "doc-template", name: "Content template", parent: "folder-templates", doc: "{{TITLE}}\nBy {{AUTHOR}}\nTODO: write the article here." },
    doc("doc-203", "C-203 Customer story: Cedar Co", "Customer story: Cedar Co\nBy Keiko Sato\n" + STORY),
    doc("doc-204", "C-204 How we test our software", "How we test our software\nBy Luis Ortega\n" + SHORT),
    doc("doc-205", "C-205 Office move update", "Office move update\nBy Farah Haddad\n" + STORY),
    doc("doc-206", "C-206 March newsletter", "March newsletter\nBy George Li\n" + STORY),
    doc("doc-207", "C-207 Holiday opening hours", "Holiday opening hours\nBy Maya Chen\n" + STORY),
    doc("doc-208", "C-208 Pricing update", "Pricing update\nBy Omar Haddad\n" + STORY),
    doc("doc-211", "C-211 Team spotlight", "Team spotlight\nBy Dev Patel\n" + STORY),
    doc("doc-212", "C-212 New partner programme", "New partner programme\nBy Ivy Chan\n" + STORY),
  ],
};
const ds = (label, items, settings) => ({ label, sheets: { Settings: settings || SET, Content: [K_HEAD].concat(items), History: HIST }, drive: DRIVE, gmail: { labels: [], threads: [] } });
const SAMPLE = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"].map(k => ITEM[k]);
const LARGER = SAMPLE.concat(["c9", "c10", "c11", "c12"].map(k => ITEM[k]));
const BAD_SET = SET.map(r => r[0] === "Template Doc ID" ? ["Template Doc ID", "doc-old-template"] : r);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const upd = (k, cols) => ITEM[k].map((v, j) => (j in cols ? cols[j] : v));
const K_AFTER = [K_HEAD, ITEM.c1,
  upd("c2", { 4: "Drafting", 6: "virtual-doc-0001", 10: "Write the draft, then set Ready to Yes" }),
  upd("c3", { 4: "In review", 10: "Waiting for the reviewer" }),
  upd("c4", { 10: "Check: 24 words; at least 50 needed" }),
  upd("c5", { 4: "Drafting", 5: "", 7: "", 10: "Changes requested" }),
  upd("c6", { 4: "Approved", 10: "Publish it, then paste the Published URL" }),
  upd("c7", { 4: "Published", 10: "Announcement draft ready to review" }),
  ITEM.c8];
const NOW = D("2026-03-16T13:00:00.000Z");
const H_AFTER = HIST.concat([
  [NOW, "C-202", "Accepted", "Drafting", "created C-202 Five ways to cut shipping costs"],
  [NOW, "C-203", "Drafting", "In review", "review requested"],
  [NOW, "C-205", "In review", "Drafting", "changes requested"],
  [NOW, "C-206", "In review", "Approved", "approved"],
  [NOW, "C-207", "Approved", "Published", "https://www.northwind.example/blog/holiday-hours"]]);
const LOG_A = "Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.";
const LOG_A2 = "Advanced items: 0 doc(s) created, 0 sent for review, 0 back to drafting, 0 approved, 0 published; 1 to check, 0 error(s). 0 draft email(s) prepared; nothing was sent or published.";
const LOG_AL = "Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 4 to check, 1 error(s). 3 draft email(s) prepared; nothing was sent or published.";
const LOG_AI = "Advanced items: 0 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 1 error(s). 3 draft email(s) prepared; nothing was sent or published.";
const LOG_SUM = "Stages: Idea 1 · Accepted 0 · Drafting 3 · In review 1 · Approved 1 · Published 2";
const REVIEW_DRAFT = { type: "draft", to: "editor@northwind.example", subject: "Review: Customer story: Cedar Co (C-203)", includes: ["Keiko Sato has a draft ready for review", "virtual://docs/doc-203", "Decision column for C-203"] };
const CHANGES_DRAFT = { type: "draft", to: "farah@northwind.example", subject: "Changes requested: Office move update", includes: ["Add the new address and the opening date.", "set Ready to Yes again"] };
const NEWS_DRAFT = { type: "draft", to: "newsletter@northwind.example", subject: "New: Holiday opening hours", includes: ["https://www.northwind.example/blog/holiday-hours"] };
const OLD_COPY = { op: "addFile", id: "doc-202-old", name: "C-202 Five ways to cut shipping costs", parent: "folder-drafts", doc: "Five ways to cut shipping costs\nBy Ben Okafor\nTODO: write the article here." };
const MENU = ["Advance items→advanceAll", "Stage summary→stageSummary"];
const LAST = "Last moves: C-205 In review → Drafting, C-206 In review → Approved, C-207 Approved → Published";
const LAST_FN = `/** Logs the three most recent moves from History. */
function lastMoves() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.historySheet).getDataRange().getValues().slice(1);
  const text = "Last moves: " + rows.slice(-3).map(r => r[1] + " " + r[2] + " → " + r[3]).join(", ");
  console.log(text);
  return text;
}`;
const APPROVED_FIX = `  if (decision === "Approved") {
    GmailApp.createDraft(r[KC.email], "Approved: " + r[KC.title], "Hi " + r[KC.author] + ",\\n\\n" + r[KC.title] + " was approved. It will be published soon.\\n\\nPublishing");
    ctx.n.drafts++;`;
const TRACE = JSON.stringify([
  ["advanceAll", "script lock", "one person at a time"],
  ["C-202 Accepted", "no file named C-202 … in Content drafts", "template copied, Drafting"],
  ["C-203 Drafting, Ready Yes", "62 words, no TODO", "review draft, In review"],
  ["C-204 Drafting, Ready Yes", "24 words", "Check: at least 50 needed"],
  ["C-205 In review", "Changes requested", "draft to Farah, back to Drafting"],
  ["C-207 Approved", "https:// URL pasted", "announcement draft, Published"],
  ["History", "5 rows appended", "who moved where and when"],
]);

export default {
  number: 86,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "An editorial workflow in Google Sheets. Each content item moves through Idea, Accepted, Drafting, In review, Approved and Published. People make every decision: an editor accepts an idea, the author marks a draft ready, a reviewer approves or asks for changes, and someone publishes and pastes the URL. The script does the work that follows each decision exactly once: it copies a template into a draft document, checks a draft before review, prepares review, change and announcement emails as Gmail drafts, and records every move in a History sheet. Nothing is sent and nothing is published by the script.",
  problem: "Content teams track articles in a spreadsheet, but documents are created by hand with the wrong template, drafts reach reviewers half-written, feedback gets lost in chat, and nobody remembers to announce what was published.",
  audience: "Marketing, communications and documentation teams; anyone who reviews content before it goes out.",
  value: "Every item follows the same path, every move is recorded, and every message is ready for a person to check and send.",
  preview: "With the sample data, one run copies the template for Five ways to cut shipping costs, sends Customer story: Cedar Co for review (a draft to the editor), keeps How we test our software in Drafting because it has only 24 words, sends Office move update back to its author with the reviewer's comments, approves March newsletter and prepares the announcement draft for Holiday opening hours. History gets five rows. A second run changes nothing new.",
  prerequisites: ["Project 49 or 50 (Docs from a template).", "Project 40 (Gmail drafts).", "Project 82 (approval workflows)."],
  services: ["SpreadsheetApp", "DriveApp", "DocumentApp", "GmailApp (drafts only)", "LockService"],
  learningObjectives: [
    "Model a workflow as stages with one allowed step from each stage.",
    "Let people make decisions and let the script do the follow-up work once.",
    "Create documents from a template and reuse a copy left by a run that stopped.",
    "Check content quality before it reaches a reviewer.",
    "Record every stage change in an append-only history.",
    "Prepare messages as drafts so a person always sends them.",
  ],
  concepts: {
    js: [
      { name: "Dispatch by stage", text: "advance_() calls one handler per stage: a small state machine." },
      { name: "Returning a step", text: "Handlers return { from, to, detail, note } or null when they wait for a person." },
      { name: "Changing the row in place", text: "Handlers set Doc ID, Ready and Decision on r; one setValues writes the whole row." },
      { name: "Word count", text: "text.split(/\\s+/).filter(Boolean).length." },
      { name: "Word boundaries", text: "/\\bTODO\\b/ finds the note but not words that merely contain it." },
    ],
    services: [
      { name: "File.makeCopy(name, folder)", text: "A new draft from the template, already in the right folder." },
      { name: "Body.replaceText()", text: "Fills {{TITLE}} and {{AUTHOR}}." },
      { name: "Folder.getFilesByName()", text: "Finds a copy left by a run that stopped." },
      { name: "GmailApp.createDraft()", text: "Review, change and announcement messages wait for a person." },
    ],
    classes: [
      { name: "Content row", text: "ID | Title | Author | Author Email | Stage | Ready | Doc ID | Decision | Comments | Published URL | Note." },
      { name: "History row", text: "Time | ID | From | To | Detail." },
      { name: "Settings", text: "Drafts Folder ID, Template Doc ID, Reviewer Email, Announce To, Minimum words." },
    ],
    methods: [
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "Copies the template.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "Body.replaceText(searchPattern, replacement)", returns: "Element", params: "String, String", text: "The pattern is a regular expression, so braces are escaped.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
      { name: "Folder.getFilesByName(name)", returns: "FileIterator", params: "String", text: "Is there already a copy?", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByName(String)" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Never sent by the script.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Lock.tryLock(timeoutInMillis)", returns: "Boolean", params: "Integer", text: "false when someone else is advancing items.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock#tryLock(Integer)" },
    ],
    mistakes: [
      "Moving an item several stages in one run, so a person never sees the middle step.",
      "Creating a second document when a run is retried after it stopped half-way.",
      "Leaving Ready set after changes are requested, so the draft goes straight back to review.",
      "Using replaceText(\"{{TITLE}}\", …) without escaping the braces of the pattern.",
      "Sending announcements automatically before a person has checked them.",
    ],
    limitations: [
      "The script does not publish anything; a person publishes and pastes the URL.",
      "Word count and TODO checks are simple quality gates, not an editorial review.",
      "Reviewers work in the sheet; comments inside the document are not read.",
      "In the lesson Drive, Docs, Gmail and the lock are simulated; document links are virtual:// addresses.",
    ],
  },
  requirements: [
    "advanceAll(): under a script lock, each item moves at most one stage per run, and only when a person's decision allows it.",
    "Accepted → Drafting: the template is copied as \"<ID> <Title>\" into the Drafts folder with {{TITLE}} and {{AUTHOR}} filled; an existing copy with that name is reused.",
    "Drafting → In review: only when Ready is Yes and the draft has at least Minimum words and no TODO notes; a review draft goes to the reviewer.",
    "In review: Approved → Approved; Changes requested → back to Drafting with a draft to the author, Ready and Decision cleared; anything else is reported.",
    "Approved → Published once a https:// URL is pasted, with an announcement draft; every move is appended to History; nothing is sent or published.",
  ],
  entry: "advanceAll",
  functions: [
    { name: "advanceAll", label: "Advance items", file: "Code.gs" },
    { name: "stageSummary", label: "Stage summary", file: "Code.gs" },
    { name: "onOpen", label: "Add the Publishing menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPublishing", label: "Create the practice folder, template and sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Stages, template copies, checks, drafts and history" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no copies, no drafts)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: practice folder, template and sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: Docs, Drive and Gmail", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Content",
  outputSheet: "Content",
  datasets: {
    sample: ds("Sample (eight items in every stage, a template and seven drafts)", SAMPLE),
    larger: ds("Larger (adds an item without a title, a missing document, an unknown stage and an unclear decision)", LARGER),
    invalid: ds("Invalid (Settings points to a template that no longer exists)", SAMPLE, BAD_SET),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Content after advanceAll", dataset: "sample", run: "advanceAll", table: K_AFTER, expect: [{ type: "sheetValues", sheet: "Content", values: K_AFTER }] },
    { label: "History after advanceAll", dataset: "sample", run: "advanceAll", table: H_AFTER, expect: [{ type: "sheetValues", sheet: "History", values: H_AFTER }] },
    { label: "Execution log of advanceAll", dataset: "sample", run: "advanceAll", text: LOG_A, expect: [{ type: "log", equals: LOG_A }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Content (ID | Title | Author | Author Email | Stage | Ready | Doc ID | Decision | Comments | Published URL | Note)", "History (Time | ID | From | To | Detail)"],
    values: [{ key: "Minimum words", value: "50", note: "Settings: a draft needs at least this many words before review" }, { key: "Reviewer Email", value: "editor@northwind.example", note: "Settings: who gets review drafts" }, { key: "Announce To", value: "newsletter@northwind.example", note: "Settings: who gets announcement drafts" }],
    scriptProperties: [],
    folderIds: [{ key: "Drafts Folder ID", note: "Settings sheet: where draft documents are created" }],
    templateIds: [{ key: "Template Doc ID", note: "Settings sheet: the document copied for every new draft ({{TITLE}}, {{AUTHOR}})" }],
    api: "None. DriveApp, DocumentApp, GmailApp drafts and LockService.",
  },
  architecture: {
    stages: [
      { id: "lock", label: "One run at a time", kind: "control", highlight: "h1", input: "Menu click", output: "Lock held", methods: ["LockService.getScriptLock()"], text: "Two editors cannot advance at once.", errors: "try again in a minute" },
      { id: "dispatch", label: "One step per stage", kind: "process", highlight: "h2", input: "Content row", output: "Step or wait", methods: [], text: "A handler per stage.", errors: "Check: …" },
      { id: "doc", label: "Draft from template", kind: "output", highlight: "h3", input: "Accepted item", output: "Document in Drafts", methods: ["File.makeCopy()", "Body.replaceText()"], text: "Reuses a copy left behind.", errors: "Error: …" },
      { id: "gate", label: "Quality gate", kind: "process", highlight: "h4", input: "Draft text", output: "Ready or a reason", methods: ["Body.getText()"], text: "Words and TODO notes.", errors: "Check: … words" },
      { id: "decide", label: "Decisions and messages", kind: "output", highlight: "h5", input: "Decision or URL", output: "Gmail drafts, History", methods: ["GmailApp.createDraft()"], text: "People send.", errors: "Check decision" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Every item, one step, under a lock", file: "Code.gs", start: "function advanceAll() {", end: "      sh.getRange(i + 1, 1, 1, r.length).setValues([r]);",
      explain: "The script lock stops two people advancing items at the same time. Each row gets one call to advance_(); a step is recorded in History before the row is written back in one setValues. Errors are written to that row's Note and the others continue.",
      why: "Editors click menus at the same time on deadline day. One run at a time, one step per item, means no double documents and no skipped stages.",
      input: "8 items", output: LOG_A,
      methods: ["LockService.getScriptLock()", "Lock.tryLock()", "Sheet.appendRow()"], concepts: ["concurrency", "audit history"],
      risks: "Without the lock two runs could both copy the template for the same item.",
      modify: "Log the last moves (Exercise 3)." },
    { id: "h2", title: "A small state machine", file: "Code.gs", start: "function advance_(r, ctx) {", end: "  return { note: \"Check: unknown stage \" + stage };",
      explain: "Idea and Published wait. Each other stage has one handler that knows the only next step. An unknown stage is reported instead of guessed.",
      why: "When every stage has one handler, the workflow is readable and cannot skip a step.",
      input: "Stage Reviewed", output: "Check: unknown stage Reviewed",
      methods: ["String.trim()"], concepts: ["state machine", "explicit transitions"],
      risks: "Letting one run move an item from Drafting to Published would skip the reviewer.",
      modify: "Change who gets the review (Exercise 2)." },
    { id: "h3", title: "A draft from the template, once", file: "Code.gs", start: "function fromAccepted_(r, ctx) {", end: "    body.replaceText(\"\\\\{\\\\{AUTHOR\\\\}\\\\}\", r[KC.author]);",
      explain: "The draft is named \"<ID> <Title>\". If the Drafts folder already has a file with that name, a previous run copied it and stopped before writing the Doc ID, so it is reused. Otherwise the template is copied into the folder and the placeholders are filled; replaceText takes a regular expression, so the braces are escaped.",
      why: "Retries must not create a second document that authors then edit by mistake.",
      input: "C-202 Accepted", output: "C-202 Five ways to cut shipping costs in Content drafts",
      methods: ["Folder.getFilesByName()", "File.makeCopy()", "Body.replaceText()"], concepts: ["recovery", "idempotent create"],
      risks: "Without the name check a retried run makes duplicates (Investigation 2).",
      modify: "Reuse a copy left behind (Experiment 3)." },
    { id: "h4", title: "A quality gate before review", file: "Code.gs", start: "function draftProblem_(text, minWords) {", end: "  if (/\\bTODO\\b/.test(text)) return \"remove TODO notes\";",
      explain: "A draft needs at least Minimum words and no TODO notes. The reason is written to the Note so the author knows what to fix.",
      why: "Reviewers' time is the scarce resource; half-written drafts should not reach them.",
      input: "24 words", output: "Check: 24 words; at least 50 needed",
      methods: ["String.split()", "RegExp.test()"], concepts: ["quality gates"],
      risks: "A gate that is too strict blocks good work; keep the rule in Settings.",
      modify: "Lower Minimum words (Experiment 2)." },
    { id: "h5", title: "Decisions become drafts, never sends", file: "Code.gs", start: "function fromReview_(r, ctx) {", end: "  return { from: \"In review\", to: \"Drafting\", detail: \"changes requested\", note: \"Changes requested\" };",
      explain: "Approved moves on. Changes requested prepares a draft to the author with the comments, clears Ready and Decision so the item waits for the author again, and goes back to Drafting. Anything else is reported.",
      why: "The reviewer's words reach the author, and the workflow cannot loop on its own.",
      input: "C-205 Changes requested", output: "Draft to farah@northwind.example; back to Drafting",
      methods: ["GmailApp.createDraft()"], concepts: ["human decisions", "drafts only"],
      risks: "Not clearing Ready sends the same draft straight back to review (Investigation 3).",
      modify: "Thank the author on approval (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the workflow", action: "Open Content, History and the Drive tab.", control: "Data tab", data: "Eight items, one per stage or more.", expected: "Which item is Accepted?", explain: "C-202.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Content", "E3", "Accepted")] } },
    { title: "Drafts from the template", action: "Write fromAccepted_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "C-202 Drafting with a new document.", explain: "Reused when it exists.", checkpoint: { label: "The draft document is created once", cases: [{ dataset: "sample", run: "advanceAll", expect: [C("Content", "G3", "virtual-doc-0001"), { type: "docText", doc: "C-202 Five ways to cut shipping costs", includes: ["Five ways to cut shipping costs", "By Ben Okafor"] }] }, { dataset: "sample", ops: [OLD_COPY], run: "advanceAll", expect: [C("Content", "G3", "doc-202-old")] }] } },
    { title: "Send for review", action: "Write fromDrafting_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "C-203 In review; C-204 too short.", explain: "The quality gate.", checkpoint: { label: "Only ready drafts reach the reviewer", cases: [{ dataset: "sample", run: "advanceAll", expect: [C("Content", "E4", "In review"), C("Content", "K5", "Check: 24 words; at least 50 needed"), REVIEW_DRAFT] }] } },
    { title: "Decisions and announcements", action: "Write fromReview_() and fromApproved_(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_A, explain: "Drafts, never sends.", checkpoint: { label: "Decisions are followed", cases: [{ dataset: "sample", run: "advanceAll", expect: [{ type: "sheetValues", sheet: "Content", values: K_AFTER }, { type: "log", equals: LOG_A }, CHANGES_DRAFT, NEWS_DRAFT, { type: "noSend" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Not ready after all", start: "sample", predict: { question: "Luis clears Ready on C-204. What does the run say about it?", choices: ["Nothing: it waits", "Check: 24 words", "Error"], answer: "Nothing: it waits" }, change: "Clear Content F5.", ops: [{ op: "setCell", sheet: "Content", a1: "F5", value: "" }], run: "advanceAll", expected: "0 to check; C-204's Note stays empty.", expect: [{ type: "log", includes: "0 to check" }], explain: "Drafting waits for the author's Ready." },
    { id: "e2", title: "A lower bar", start: "sample", predict: { question: "Minimum words becomes 20. What happens to C-204?", choices: ["In review", "Drafting", "Approved"], answer: "In review" }, change: "Set Settings B6 to 20.", ops: [{ op: "setCell", sheet: "Settings", a1: "B6", value: 20 }], run: "advanceAll", expected: "Two items sent for review.", expect: [C("Content", "E5", "In review"), { type: "log", includes: "2 sent for review" }], explain: "The rule lives in Settings." },
    { id: "e3", title: "A copy left behind", start: "sample", predict: { question: "A run stopped after copying C-202's template. What does the next run do?", choices: ["Reuses that copy", "Makes a second copy", "Fails"], answer: "Reuses that copy" }, change: "Add C-202 Five ways to cut shipping costs (doc-202-old) to Content drafts.", ops: [OLD_COPY], run: "advanceAll", expected: "Doc ID doc-202-old; History says reused.", expect: [C("Content", "G3", "doc-202-old"), { type: "fileCount", folder: "Content drafts", count: 9 }], explain: "Looking before creating makes a retry safe." },
    { id: "e4", title: "Changes without comments", start: "sample", predict: { question: "George's reviewer writes Changes requested with no comments. What does George's draft say?", choices: ["(no comments)", "Nothing is drafted", "An empty line"], answer: "(no comments)" }, change: "Set Content H7 to Changes requested.", ops: [{ op: "setCell", sheet: "Content", a1: "H7", value: "Changes requested" }], run: "advanceAll", expected: "A draft to george@northwind.example with (no comments).", expect: [{ type: "draft", to: "george@northwind.example", includes: "(no comments)" }], explain: "The author still learns it came back." },
    { id: "e5", title: "An http link", start: "sample", predict: { question: "Holiday hours' URL starts with http://. Is the announcement prepared?", choices: ["No, it is reported", "Yes", "Only the History row"], answer: "No, it is reported" }, change: "Set Content J8 to http://www.northwind.example/blog/holiday-hours.", ops: [{ op: "setCell", sheet: "Content", a1: "J8", value: "http://www.northwind.example/blog/holiday-hours" }], run: "advanceAll", expected: "Check: the Published URL must start with https://", expect: [C("Content", "K8", "Check: the Published URL must start with https://"), { type: "draftCount", count: 2 }], explain: "A quick check before announcing a link." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain the moves.", instructions: "Run Advance items, read Content, History and the Gmail tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the drafts.", "Which item moved to In review?", "Read C-204's Note."], verify: { answers: [{ q: "How many draft emails were prepared?", accept: ["3", "three"] }, { q: "Which item went to In review?", accept: ["C-203", "Customer story: Cedar Co"] }, { q: "Why did C-204 stay in Drafting?", accept: ["24 words", "too short", "not enough words", "it is too short"] }] }, solution: { text: "3; C-203; it has only 24 words (50 needed)." }, explanation: "Every move has a reason you can read." },
    { id: "x2", kind: "modify", title: "TBD counts too", objective: "Tighten the gate.", instructions: "Some authors write TBD instead of TODO. Make the quality gate refuse both.", starter: { dataset: "sample", code: "solution" }, expected: "A draft with TBD gets Check: remove TODO notes.", hints: ["draftProblem_().", "A regular expression with |.", "/\\b(TODO|TBD)\\b/."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setDoc", doc: "doc-203", text: "Customer story: Cedar Co\nBy Keiko Sato\n" + STORY + " Quote from Farah: TBD." }], run: "advanceAll", expect: [C("Content", "K4", "Check: remove TODO notes")] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (/\\bTODO\\b/.test(text)) return", replace: "  if (/\\b(TODO|TBD)\\b/.test(text)) return" }] }, explanation: "Gates grow with the team's habits." },
    { id: "x3", kind: "build", title: "The last moves", objective: "Read the history.", instructions: "Add lastMoves(): it logs the three most recent History rows as <ID> <From> → <To>. After Advance items it logs: " + LAST, starter: { dataset: "sample", code: "solution" }, expected: LAST, hints: ["getDataRange().getValues().slice(1).", "rows.slice(-3).", "r[1] + \" \" + r[2] + \" → \" + r[3]."], verify: { cases: [{ dataset: "sample", runs: ["advanceAll", "lastMoves"], expect: [{ type: "log", equals: LAST }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu: items per stage in the log. */", replace: LAST_FN + "\n\n/** Menu: items per stage in the log. */" }] }, explanation: "History answers \"what just happened?\"." },
    { id: "x4", kind: "test", title: "Test an approval", objective: "Protect the reviewer's word.", instructions: "Add a test: an In review item with Decision Approved moves to Approved. Verify runs your tests on the real code and on a version that only accepts \"approved\" in lower case.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["advance_(item(\"In review\", { decision: \"Approved\" }), ctx()).to.", "Approval creates no draft.", "Expect \"Approved\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (decision === \"Approved\") {", replace: "  if (decision === \"approved\") {" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch an ignored approval" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an unknown stage is reported\"", replace: "    test_(\"an approval moves the item on\", () => {\n      assertEqual_(advance_(item(\"In review\", { decision: \"Approved\" }), ctx()).to, \"Approved\");\n    }),\n    test_(\"an unknown stage is reported\"" }] }, explanation: "The most important decision deserves a test." },
    { id: "x5", kind: "extend", title: "Tell the author", objective: "Close the loop on approval.", instructions: "When an item is approved, also prepare a draft to its author with the subject Approved: <Title>.", starter: { dataset: "sample", code: "solution" }, expected: "A draft to george@northwind.example: Approved: March newsletter; four drafts in total.", hints: ["fromReview_().", "GmailApp.createDraft(r[KC.email], …).", "Count it in ctx.n.drafts."], verify: { cases: [{ dataset: "sample", run: "advanceAll", expect: [{ type: "draft", to: "george@northwind.example", subject: "Approved: March newsletter" }, { type: "draftCount", count: 4 }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (decision === \"Approved\") {", replace: APPROVED_FIX }] }, explanation: "Good news is worth a message too, and a person still sends it." },
  ],
  investigations: [
    { id: "d1", title: "Accepted ideas stay stuck", scenario: "Ben's idea was accepted on Friday, but Advance items writes an error on it and nothing appears in Content drafts.", start: "invalid", expected: LOG_A, actual: LOG_AI, symptoms: ["Other items moved normally", "C-202's Note starts with Error: No item with the given ID", "Someone tidied the Templates folder"], objective: "Find the cause and recover.", hints: ["Read Settings.", "Which files does the Templates folder have?", "Which step reads the template?"], cause: { question: "What is the cause?", options: ["Template Doc ID points to a document that no longer exists", "The Drafts folder is full", "Ben's title is missing", "The lock is busy"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B3", value: "doc-template" }] }, verify: { cases: [{ useCurrentState: true, run: "advanceAll", expect: [{ type: "log", equals: LOG_A }] }] }, explanation: "The error stayed on one row, nothing half-done was left, and the next run recovers.", prevention: "Keep templates in a folder that is not tidied, and check IDs in Settings." },
    { id: "d2", title: "Two copies of Ben's draft", scenario: "After a run stopped on Friday, Content drafts has two documents called C-202 Five ways to cut shipping costs. Ben wrote in one, the sheet points to the other.", start: "sample", ops: [OLD_COPY], patches: [{ file: "Code.gs", find: "  if (existing.hasNext()) {", replace: "  if (false) {" }], expected: "Doc ID doc-202-old, still 9 files", actual: "A new copy, 10 files", symptoms: ["The first copy was made by a run that stopped", "The Doc ID was never written", "The retry made another copy"], objective: "Find why the retry created a second document.", hints: ["Look at the Drive tab.", "Read fromAccepted_().", "What should happen when a copy already exists?"], cause: { question: "What is the cause?", options: ["The check for an existing copy was disabled, so every retry copies the template again", "Drive duplicated the file", "The template has two pages", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [OLD_COPY], run: "advanceAll", expect: [C("Content", "G3", "doc-202-old"), { type: "fileCount", folder: "Content drafts", count: 9 }] }] }, explanation: "Look before you create, by a name that identifies the item.", prevention: "Test a retry after a partial run." },
    { id: "d3", title: "Back to review in a minute", scenario: "The reviewer asked for changes on Office move update, and a minute later received the same draft for review again.", start: "sample", patches: [{ file: "Code.gs", find: "  r[KC.ready] = \"\";\n", replace: "" }], expected: "C-205 waits in Drafting", actual: "C-205 In review again after the second run", symptoms: ["Farah has not changed anything", "Two review drafts for one item", "History shows In review → Drafting → In review"], objective: "Find why the item loops.", hints: ["Run Advance items twice.", "What does Drafting wait for?", "What should Changes requested reset?"], cause: { question: "What is the cause?", options: ["Ready is no longer cleared when changes are requested, so the next run sends it back to review", "The reviewer clicked twice", "History is wrong", "The minimum is too low"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["advanceAll", "advanceAll"], expect: [C("Content", "E6", "Drafting"), { type: "log", equals: LOG_A2 }] }] }, explanation: "When a step goes back, reset what the earlier stage waits for.", prevention: "Test two runs after every decision." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does each item move at most one stage per run?", options: ["So every decision is made by a person and seen before the next step", "Sheets limits it", "To save quota", "Drafts need it"], answer: 0, explain: "One step per decision.", misconception: "Faster is not better when a reviewer is skipped.", codeRef: "h2", concept: "State machine" },
    { id: "q2", category: "concept", type: "mc", q: "Why does fromAccepted_() look for a file with the item's name first?", options: ["A run that stopped after copying must not lead to a second copy", "Drive requires it", "To find the template", "To share the file"], answer: 0, explain: "Idempotent create.", misconception: "Retries happen.", codeRef: "h3", concept: "Recovery" },
    { id: "q3", category: "method", type: "mc", q: "Which call fills {{TITLE}} in the copied document?", options: ["body.replaceText(\"\\\\{\\\\{TITLE\\\\}\\\\}\", title)", "body.replace(\"{{TITLE}}\", title)", "doc.setTitle(title)", "DriveApp.replace(\"TITLE\")"], answer: 0, explain: "replaceText takes a regular expression.", misconception: "Braces must be escaped.", codeRef: "h3", concept: "Docs" },
    { id: "q4", category: "method", type: "mc", q: "What does GmailApp.createDraft() do?", options: ["Saves a message in Drafts without sending it", "Sends it", "Schedules it", "Creates a label"], answer: 0, explain: "A person sends.", misconception: "Drafts wait.", codeRef: "h5", concept: "Gmail" },
    { id: "q5", category: "prediction", type: "predict", q: "advanceAll runs on the sample. How many rows does History have, header included?", answer: "7", accept: ["7", "seven"], explain: "1 + 5 + header.", misconception: "C-204 did not move.", codeRef: "h1", concept: "History" },
    { id: "q6", category: "prediction", type: "predict", q: "advanceAll runs twice. How many draft emails exist?", answer: "3", accept: ["3", "three"], explain: "The second run moves nothing.", misconception: "Not 6.", codeRef: "h5", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "An item returns to review a minute after changes were requested. What is the likely cause?", options: ["Ready was not cleared", "The reviewer clicked twice", "The lock failed", "The template changed"], answer: 0, explain: "Reset what the earlier stage waits for.", misconception: "Loops come from state.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is every move appended to History instead of only changing Stage?", options: ["So anyone can see who moved where and when, and audits stay possible", "Sheets needs it", "To count words", "To send emails"], answer: 0, explain: "An audit trail.", misconception: "The current stage hides the path.", codeRef: "h1", concept: "Audit" },
    { id: "q9", category: "modification", type: "complete", q: "Complete so only https links are announced: if (!/^__:\\/\\//.test(url))", answer: "https", accept: ["https"], explain: "Plain http is refused.", misconception: "Check before announcing.", codeRef: "h5", concept: "Validation" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another workflow in your work that could use stages, one step per decision and a history sheet.", answer: "For example policy updates: Draft, Legal review, Approved, Published; documents from a template, drafts to reviewers, every move in History.", rubric: ["Named stages", "People decide", "Script follows up once", "History"], explain: "The same workflow pattern.", misconception: "Automation follows decisions.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "content publishing workflow", focus: "how the stages, the template copies, the quality gate and the drafts fit together",
    planVars: { CONTENT: "blog posts and newsletters" },
    planTask: "I want a Google Apps Script workflow for {{CONTENT}}: stages from idea to published, a document from a template when an idea is accepted, a quality gate before review, review and announcement messages as Gmail drafts, and a History sheet.",
    modifyVars: { FEATURES: "An approval note to the author; a weekly list of items waiting for review; a due date per item" },
    modifyTask: "Add these features: {{FEATURES}}. Keep one step per run, the lock, the reuse check, drafts only and History.",
    modifyTitle: "Grow the publishing workflow", modifyWhen: "When the team publishes every week.",
    symptom: "An item went back to review without changes",
    constraints: "One step per item per run; script lock; reuse an existing copy; quality gate; Gmail drafts only; History append-only; nothing published by the script",
  }),
  tests: [
    { id: "t1", name: "Items advance", kind: "local", dataset: "sample", run: "advanceAll", expect: [{ type: "sheetValues", sheet: "Content", values: K_AFTER }, { type: "sheetValues", sheet: "History", values: H_AFTER }, { type: "log", equals: LOG_A }], explain: "Five moves, one check." },
    { id: "t2", name: "Drafts for review, changes and announcement", kind: "local", dataset: "sample", run: "advanceAll", expect: [REVIEW_DRAFT, CHANGES_DRAFT, NEWS_DRAFT, { type: "draftCount", count: 3 }, { type: "noSend" }], explain: "Never sent." },
    { id: "t3", name: "The new draft document", kind: "local", dataset: "sample", run: "advanceAll", expect: [{ type: "docText", doc: "C-202 Five ways to cut shipping costs", includes: ["Five ways to cut shipping costs", "By Ben Okafor", "TODO"] }, { type: "fileCount", folder: "Content drafts", count: 9 }], explain: "Copied and filled." },
    { id: "t4", name: "A second run moves nothing", kind: "local", dataset: "sample", runs: ["advanceAll", "advanceAll"], expect: [{ type: "log", equals: LOG_A2 }, { type: "draftCount", count: 3 }, { type: "rowCount", sheet: "History", rows: 7 }], explain: "Each step waits for a person." },
    { id: "t5", name: "Larger: every problem on its own row", kind: "local", dataset: "larger", run: "advanceAll", expect: [{ type: "log", equals: LOG_AL }, C("Content", "K10", "Check: title missing"), C("Content", "K12", "Check: unknown stage Reviewed"), C("Content", "K13", "Check decision: write Approved or Changes requested")], explain: "One bad row never stops the others." },
    { id: "t6", name: "Invalid: a missing template", kind: "local", dataset: "invalid", run: "advanceAll", expect: [{ type: "log", equals: LOG_AI }, C("Content", "E3", "Accepted"), { type: "fileCount", folder: "Content drafts", count: 8 }], explain: "Nothing half-done." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without drafts." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupPublishing", "onOpen", "advanceAll", "stageSummary"], expect: [{ type: "menu", name: "Publishing", items: MENU }, { type: "log", equals: "Stages: Idea 0 · Accepted 0 · Drafting 1 · In review 0 · Approved 0 · Published 0" }, { type: "fileCount", folder: "Content drafts (practice)", count: 1 }], explain: "The practice item gets its draft." },
    { id: "t9", name: "The real workflow", kind: "manual", manual: "In a test spreadsheet run setupPublishing (every address is yours). Advance items: a copy of the template appears in Content drafts (practice) and C-1 is Drafting. Set Ready to Yes: the next run reports TODO notes; write 50 words, remove the TODO and run again: a review draft appears in Gmail Drafts. Write Changes requested, run: a draft to you, back to Drafting. Nothing appears in Sent.", explain: "Checked with real Drive, Docs and Gmail." },
  ],
  extension: {
    title: "A weekly editorial digest",
    brief: "Every Monday, prepare one Gmail draft to the editor listing items waiting for review, items approved but not published, and everything published last week from History.",
    requirements: ["One draft per week.", "The lists come from Content and History.", "The draft is never sent."],
    acceptance: ["With the sample after one run: 1 waiting for review, 1 approved, 2 published.", "A second run the same week creates nothing.", "All existing tests pass."],
    hints: ["Store the week in Script Properties.", "Reuse lastMoves() ideas.", "Add a weekly trigger like Project 85."],
  },
  reflection: ["Which decisions in your content process are made by people today?", "Where do drafts get stuck?", "What would your quality gate check?", "Who should see the History sheet?", "What must never be announced automatically?"],
  reliability: {
    runTwice: "Each stage waits for a person's decision, so a second run moves nothing; Changes requested clears Ready and Decision; copies are found by name before creating.",
    missingData: "A missing title, an unknown stage, an unclear decision or a plain http link is written to the Note; empty rows are skipped; missing settings stop the run before anything changes.",
    serviceFails: "An error is written to that item's Note and the others continue. A copy made before a failure is reused by name on the next run. Nothing is retried automatically.",
    permissions: "The current spreadsheet, Google Docs (https://www.googleapis.com/auth/documents), Google Drive (https://www.googleapis.com/auth/drive, to copy the template) and Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts).",
    resources: "Writes Content and History, copies the template into the Drafts folder and creates Gmail drafts. It never sends, publishes, shares or deletes.",
    recovery: "Fix the setting or data and run again. Delete unwanted drafts in Gmail. To restart an item, set its Stage back and clear Doc ID; History keeps the old moves.",
  },
  install: workInstall({
    gmail: true, drive: true, docs: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPublishing(): it creates a Content drafts (practice) folder, a template document and the Settings, Content and History sheets with one accepted idea; every address is your own.",
    run: "advanceAll and stageSummary (or the Publishing menu after reloading).",
    verify: "C-1 moves to Drafting with a copy of the template; after you mark it ready and write enough, a review draft appears in Gmail Drafts; Sent stays empty.",
    troubleshoot: [{ problem: "Error: No item with the given ID could be found", fix: "Check Template Doc ID and Drafts Folder ID on the Settings sheet." }, { problem: "Check: remove TODO notes", fix: "Delete the TODO line from the template copy before setting Ready." }],
    reset: "Delete the practice folder, the template, the Gmail drafts and the Settings, Content and History sheets.",
    resourceIds: "Drafts Folder ID and Template Doc ID on the Settings sheet (setupPublishing fills them).",
  }),
  recording: {
    hook: "In this lesson we'll run an editorial workflow from a spreadsheet: people decide, the script follows up once, and every message waits as a draft.",
    objectives: ["Stages as a state machine", "Drafts from a template", "A quality gate", "History and drafts"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Lost feedback.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The content", show: "Content.", click: "Run tab → Content", type: "", highlight: "h2", explain: "One row per item.", expected: "The sheet.", action: { tab: "run", sheet: "Content" } },
      { title: "Advance", show: "Run tab.", click: "Function menu → Advance items → Run", type: "", highlight: "h1", explain: "Five moves.", expected: "History.", action: { tab: "run", run: "advanceAll", sheet: "History" } },
      { title: "The state machine", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "One handler per stage.", expected: "advance_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Template copies", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Reused when left behind.", expected: "fromAccepted_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Drafts", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "h5", explain: "Three drafts, nothing sent.", expected: "Drafts.", action: { tab: "run", run: "advanceAll", sheet: "Content" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Back to review in a minute", type: "", highlight: "h5", explain: "Reset Ready.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the publishing workflow", type: "", highlight: "", explain: "An approval note.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "People decide, the script follows up once, and History remembers.",
    optional: "Show the larger dataset: a missing title, a deleted document, an unknown stage and an unclear decision.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupPublishing, then Advance items.", "Open the practice folder and Gmail Drafts."],
  },
  publication: {
    title: "Google Apps Script Content Publishing Workflow — Stages, Docs Templates, Review Drafts and an Audit History in Sheets",
    alt: "Build an Editorial Workflow With Apps Script: From Idea to Published",
    thumbnail: "Stage chips Idea → Drafting → In review → Published over a Content sheet and a Docs page; text \"People decide, scripts follow up\".",
    chapters: ["Lost feedback", "Stages", "One step per decision", "Drafts from a template", "Reuse after a stop", "Quality gate", "Decisions as drafts", "Debug a review loop", "Extend with AI"],
  },
  officialReferences: [
    { label: "File.makeCopy", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
    { label: "Body.replaceText", url: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
  ],
  glossary: [
    ["Stage", "Where an item is in the workflow, such as Drafting or In review."],
    ["State machine", "A set of stages with the allowed step out of each one."],
    ["Quality gate", "A check a draft must pass before the next stage."],
    ["Audit history", "An append-only record of every change: who, what and when."],
    ["Template", "A document copied for each new item, with placeholders to fill."],
    ["Idempotent create", "Creating something only if it does not already exist, so a retry is safe."],
  ],
};
