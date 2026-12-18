import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, AI_PROPS, AI_PROPS_TEXT, GEMINI_API, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/10-professional-capstones/project-095-ai-learning-content-generator/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s95.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { lessonProblems_: S.lessonProblems_, applyReviews: S.applyReviews });
const STAGE3 = stubFunctions(SRC, { applyReviews: S.applyReviews });

const D = (iso) => ({ __date: iso });
const FOLDER = "virtual-folder-lessons";
const R_HEAD = ["Request ID", "Topic", "Audience", "Minutes", "Objectives", "Status", "Draft Doc ID", "Version", "Review", "Reviewer note"];
const OBJ = {
  l1: ["Write a SUM formula", "Use relative and absolute references", "Fix a #REF! error"],
  l2: ["Spot a phishing email", "Report a suspicious message"],
  l3: ["Record decisions and owners", "Share notes within a day"],
  l4: ["Prepare specific feedback", "Deliver it in private", "Agree on a next step"],
  l5: ["Greet customers warmly", "Handle a complaint calmly"],
};
const ML = (k) => OBJ[k].join("\n");
const NOTE5 = "Use examples from a retail store.";
const REQ = [R_HEAD,
  ["L-1", "Spreadsheet formulas basics", "New office staff", 30, ML("l1"), "New", "", "", "", ""],
  ["L-2", "Phishing awareness", "All staff", 20, ML("l2"), "", "", "", "", ""],
  ["L-3", "Writing meeting notes", "Team leads", 120, ML("l3"), "New", "", "", "", ""],
  ["L-4", "Giving feedback", "New managers", 45, ML("l4"), "Ready for review", "virtual-doc-l4", 1, "Approve", ""],
  ["L-5", "Customer service basics", "Store staff", 30, ML("l5"), "Ready for review", "virtual-doc-l5", 1, "Revise", NOTE5]];
const L_HEAD = ["Approved", "Request ID", "Document", "URL", "Version", "Approved by"];
const A_HEAD = ["Time", "Request ID", "Event", "Detail"];
const AUDIT = [A_HEAD, [D("2026-03-13T15:00:00.000Z"), "L-4", "Draft v1 ready", "First draft"], [D("2026-03-13T15:01:00.000Z"), "L-5", "Draft v1 ready", "First draft"]];
const BANNER = "AI draft for review. Not approved for learners.";
const oldDoc = (id, name, title, lines) => ({ id, name, parent: FOLDER, updated: "2026-03-13T15:00:00Z", doc: ["! " + title, BANNER].concat(lines).join("\n") });
const DOC4 = oldDoc("virtual-doc-l4", "DRAFT L-4 v1 Giving feedback", "Giving feedback that helps", ["For New managers, 45 minutes. Version 1.", "# Outline", "Prepare (15 min)", "Deliver (20 min)", "Follow up (10 min)"]);
const DOC5 = oldDoc("virtual-doc-l5", "DRAFT L-5 v1 Customer service basics", "Customer service basics", ["For Store staff, 30 minutes. Version 1.", "# Outline", "Greeting (10 min)", "Complaints (20 min)"]);
const q = (objective, question, choices, answer, explanation) => ({ objective, question, choices, answer, explanation });
const LES = {
  l1: {
    title: "Spreadsheet formulas: a first lesson",
    outline: [
      { heading: "Why formulas", minutes: 5, points: ["Formulas update when the numbers change."] },
      { heading: "SUM and ranges", minutes: 10, points: ["Type =SUM(B2:B10) to add a column.", "A range is a first cell, a colon and a last cell."] },
      { heading: "Relative and absolute references", minutes: 10, points: ["A1 changes when the formula is copied; $A$1 stays the same."] },
      { heading: "Fixing #REF!", minutes: 5, points: ["#REF! means a cell the formula used was deleted.", "Undo, or point the formula at the right cell again."] },
    ],
    examples: [
      { objective: 1, text: "Monthly costs are in B2:B13. =SUM(B2:B13) in B14 gives the year's total." },
      { objective: 2, text: "A tax rate is in E1. =B2*$E$1 copied down column C keeps pointing at E1." },
      { objective: 3, text: "Column D was deleted, so =C2+D2 shows #REF!. Change it to =C2+E2." },
    ],
    quiz: [
      q(1, "Which formula adds the values in B2 to B10?", ["=SUM(B2:B10)", "=ADD(B2:B10)", "=B2+B10", "=TOTAL(B2-B10)"], 0, "SUM adds every cell in the range."),
      q(2, "Which reference stays the same when a formula is copied?", ["A1", "$A$1", "A$", "#A1"], 1, "The dollar signs fix the column and the row."),
      q(3, "What does #REF! usually mean?", ["A cell the formula used was deleted", "The number is too big", "The sheet is protected", "The formula is too long"], 0, "The reference no longer points at a cell."),
    ],
    resources: [{ title: "Google Sheets function list", kind: "Article" }, { title: "Your team's spreadsheet guidelines", kind: "Internal page" }],
  },
  l2: {
    title: "Phishing awareness in 20 minutes",
    outline: [
      { heading: "What phishing looks like", minutes: 10, points: ["Urgent requests, unexpected links and odd sender addresses."] },
      { heading: "What to do", minutes: 15, points: ["Do not click; use Report phishing."] },
    ],
    examples: [{ objective: 1, text: "An email from a look-alike address asks you to confirm your password today." }, { objective: 2, text: "Use Report phishing in Gmail, then delete the message." }],
    quiz: [
      q(1, "Which sign suggests a phishing email?", ["An urgent request to confirm your password", "A meeting invite from your manager", "A newsletter you subscribed to", "A reply to your own email"], 0, "Urgency and password requests are common signs."),
      q(2, "What should you do with a suspicious message?", ["Report it", "Forward it to everyone", "Reply to ask", "Click to check"], 0, "Reporting protects everyone."),
    ],
    resources: [{ title: "Your security team's reporting page", kind: "Internal page" }],
  },
  l5: {
    title: "Customer service basics in a retail store",
    outline: [
      { heading: "Greeting customers", minutes: 10, points: ["Look up, smile and greet within ten seconds of someone entering."] },
      { heading: "Handling a complaint", minutes: 20, points: ["Listen without interrupting.", "Repeat the problem back, then offer what you can do."] },
    ],
    examples: [{ objective: 1, text: "A customer walks in while you stock shelves: stop, turn and say Good morning, can I help you find anything?" }, { objective: 2, text: "A customer returns a jacket with a broken zip: listen, apologise, and offer an exchange or a refund under the store policy." }],
    quiz: [
      q(1, "A customer comes in while you are stocking a shelf. What do you do first?", ["Greet them", "Finish the shelf", "Call a manager", "Wait for them to ask"], 0, "A quick greeting makes people feel welcome."),
      q(2, "A customer is upset about a broken zip. What comes first?", ["Listen to the whole problem", "Quote the policy", "Offer a discount", "Ask them to come back later"], 0, "People calm down when they feel heard."),
    ],
    resources: [{ title: "Store returns policy", kind: "Internal page" }, { title: "A short course on retail customer service", kind: "Course" }],
  },
};
const BAD1 = Object.assign({}, LES.l1, { quiz: LES.l1.quiz.slice(0, 2).concat([Object.assign({}, LES.l1.quiz[1], { question: "Which reference changes when a formula is copied down?", answer: 0 })]), resources: [{ title: "See https://example.com/sum-guide", kind: "Article" }] });
const M = { l1: "Topic: Spreadsheet formulas basics", l2: "Topic: Phishing awareness", l5: "Reviewer note: " + NOTE5 };
const FX = { l1: ai([M.l1], LES.l1, { input: 380 }), l2: ai([M.l2], LES.l2, { input: 340 }), l5: ai([M.l5], LES.l5, { input: 360 }) };
const tok = (ks) => ks.reduce((n, k) => n + FX[k].body.usage.total_tokens, 0);
const PROPS = Object.assign({ LESSON_FOLDER_ID: FOLDER }, AI_PROPS);
const SHEETS = { Requests: REQ, Library: [L_HEAD], "Audit Log": AUDIT };
const DRIVE = { folders: [{ id: FOLDER, name: "Lesson drafts" }], files: [DOC4, DOC5] };
const ds = (label, sheets, http, drive) => ({ label, sheets: Object.assign({}, SHEETS, sheets || {}), http: http || Object.keys(FX).map(k => FX[k]), drive: drive || DRIVE, props: { script: PROPS } });

const RUNS = (names, extra) => Object.assign({ runs: names }, extra || {});
const GLOG = "Drafts: 1 ready for review, 2 to check, 0 waiting, 0 failed (" + tok(["l1", "l2"]) + " tokens). Nothing reaches learners until a reviewer approves.";
const RLOG = "Reviews: 1 approved, 1 sent back, 0 to check (Revise needs a reviewer note). Nothing was shared or published.";
const MENU = ["Generate drafts→generateDrafts", "Apply reviews→applyReviews"];
const CHECK2 = "Check: the outline adds up to 25 minutes, not 20";
const CHECK3 = "Check: Minutes must be a whole number from 10 to 90";
const BAD_STATUS = "Check: objective 3 has no quiz question; links are not accepted; resources are titles to look up";
const NEW_BANNER = "DRAFT: check every fact before approving.";
const LIB_FN = `/** Logs the approved lessons in the Library. */
function libraryReport() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STUDIO.librarySheet).getDataRange().getValues().slice(1);
  const text = "Library: " + rows.length + " approved lesson(s): " + rows.map(r => r[2]).join(", ");
  console.log(text);
  return rows.length;
}`;
const LINK_RE = String.raw`if (texts.some(t => /https?:\/\/|www\./i.test(t)))`;
const LINK_RE_BAD = String.raw`if (texts.some(t => /https?:\/\//i.test(t)))`;
// Larger: a run stopped after recording L-4 in the Library but before setting its status; three more requests.
const DOC4_DONE = Object.assign({}, DOC4, { name: "L-4 v1 Giving feedback", doc: DOC4.doc.replace(BANNER, "Approved by lead@riverside.example on 15 March 2026.") });
const REQ_L = REQ.concat([
  ["L-6", "Using shared drives", "All staff", 20, "Create a shared drive\nAdd members with the right role", "Approved", "virtual-doc-l6", 1, "Approve", ""],
  ["L-7", "Project kick-offs", "Project managers", 60, "Set goals\nName owners\nAgree on dates\nList risks\nPlan updates\nRecord decisions", "New", "", "", "", ""],
  ["L-8", "", "Finance staff", 15, "Submit a claim\nAttach receipts", "New", "", "", "", ""]]);
const LIB_L = [L_HEAD, [D("2026-03-15T17:00:00.000Z"), "L-4", "L-4 v1 Giving feedback", "virtual://docs/virtual-doc-l4", 1, "lead@riverside.example"], [D("2026-03-11T10:00:00.000Z"), "L-6", "L-6 v1 Using shared drives", "virtual://docs/virtual-doc-l6", 1, "lead@riverside.example"]];
const DOC6 = { id: "virtual-doc-l6", name: "L-6 v1 Using shared drives", parent: FOLDER, updated: "2026-03-11T10:00:00Z", doc: "! Using shared drives\nApproved by lead@riverside.example on 11 March 2026." };
const LASTF = (row, text) => ({ type: "js", expr: "String(vals('Requests')[" + (row - 1) + "][5]).indexOf(" + JSON.stringify(text) + ") === 0", label: "Requests F" + row + " starts with " + text, expected: text + "…" });
const TRACE = JSON.stringify([
  ["Requests", "L-1, L-2 and L-3 are new", "L-4 to approve, L-5 to revise"],
  ["requestProblems_", "L-3 asks for 120 minutes", "Check, nothing sent"],
  ["askGemini_", "topic, audience, minutes, objectives fenced as data", "lesson JSON"],
  ["lessonProblems_", "L-2's outline adds up to 25", "Check: not 20"],
  ["writeDraft_", "L-1 fits", "DRAFT L-1 v1 with the not-approved banner"],
  ["applyReviews", "L-4 Approve, L-5 Revise with a note", "Library row, Revision requested"],
  ["generateDrafts", "L-5 with the reviewer note", "DRAFT L-5 v2"],
]);

export default {
  number: 95,
  difficulty: "Advanced",
  learningMinutes: 100,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "A lesson studio in Google Sheets. Each Requests row asks for a lesson: topic, audience, minutes and two to five objectives. Gemini drafts an outline, worked examples, a quiz and resources to look up; code checks that the minutes add up, that every objective is quizzed, that no question repeats a choice and that no links were invented, then writes a draft Doc marked as not approved. A reviewer writes Approve or Revise with a note: approved lessons go to the Library once, and sent-back lessons are drafted again with the note.",
  problem: "Writing a short lesson with examples and a quiz takes hours. AI can draft one in seconds, but drafts can be too long, skip objectives, repeat answers or point at links that do not exist, and nothing should reach learners before a person has checked it.",
  audience: "Trainers, learning designers and team leads who write short internal lessons.",
  value: "First drafts in seconds, checked for the mistakes code can catch, with a clear review step and a Library of approved lessons only.",
  preview: "With the sample data, Generate drafts writes a draft Doc for L-1 (30 minutes, three objectives, three quiz questions). L-2's draft adds up to 25 minutes instead of 20, so it is marked for checking and no Doc is made. L-3 asks for 120 minutes and is never sent. Apply reviews records L-4 in the Library, removes the not-approved banner and DRAFT from its name, and sends L-5 back; the next Generate drafts writes L-5 version 2 using the reviewer's note.",
  prerequisites: ["Projects 71–80 (Gemini with JSON schemas).", "Project 91 (review before recording)."],
  services: ["Gemini API", "DocumentApp", "DriveApp", "SpreadsheetApp", "UrlFetchApp", "LockService"],
  learningObjectives: [
    "Check a request before sending anything to an AI service.",
    "Ask for a lesson in a JSON schema sized to the request.",
    "Check in code what a schema cannot: totals, coverage, duplicates and links.",
    "Write a draft Doc that says clearly it is not approved.",
    "Run an Approve or Revise review that records each version once.",
    "Send reviewer notes back into the next draft.",
  ],
  concepts: {
    js: [
      { name: "Array.reduce()", text: "Adds up the outline minutes." },
      { name: "Array.some()", text: "Finds an objective without a question, or a link in any text." },
      { name: "indexOf for duplicates", text: "A choice whose first position is not its own position is repeated." },
      { name: "Regular expressions", text: "/https?:\\/\\/|www\\./i finds links." },
      { name: "A schema built by a function", text: "lessonSchema(count) limits objective numbers to the request." },
    ],
    services: [
      { name: "DocumentApp.create()", text: "A new draft Doc, moved into the drafts folder." },
      { name: "Body.appendParagraph() and setHeading()", text: "Headings for objectives, outline, quiz and answer key." },
      { name: "Body.replaceText()", text: "Replaces the not-approved banner on approval." },
      { name: "LockService", text: "One review run at a time." },
    ],
    classes: [
      { name: "Requests row", text: "Request ID | Topic | Audience | Minutes | Objectives | Status | Draft Doc ID | Version | Review | Reviewer note." },
      { name: "Library row", text: "Approved | Request ID | Document | URL | Version | Approved by." },
      { name: "Lesson JSON", text: "title, outline[{heading, minutes, points}], examples, quiz[{objective, question, choices, answer, explanation}], resources." },
    ],
    methods: [
      { name: "DocumentApp.create(name)", returns: "Document", params: "String", text: "Creates the draft.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document-app#create(String)" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the draft into the drafts folder.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "Body.appendListItem(text)", returns: "ListItem", params: "String", text: "Outline points and resources.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#appendListItem(String)" },
      { name: "Paragraph.setHeading(heading)", returns: "Paragraph", params: "ParagraphHeading", text: "Section headings.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/paragraph#setHeading(ParagraphHeading)" },
      { name: "Body.replaceText(searchPattern, replacement)", returns: "Element", params: "String, String", text: "The banner becomes Approved by … on ….", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
      { name: "File.setName(name)", returns: "File", params: "String", text: "Removes DRAFT from the name on approval.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#setName(String)" },
    ],
    mistakes: [
      "Sending requests that could never be met, such as 120 minutes when the limit is 90.",
      "Trusting the model to add up the minutes or cover every objective.",
      "Accepting links in resources, which may not exist.",
      "Making drafts that look finished, without a not-approved banner.",
      "Adding a Library row every time Apply reviews runs.",
    ],
    limitations: [
      "Code checks structure, totals and links; a reviewer must still check that the content is correct.",
      "Resources are titles to look up; people find and check the real sources.",
      "Answer letters are checked for range, not for being the right answer.",
      "In the lesson Drive and Docs are simulated and every answer is prepared in the documented format; no model runs.",
    ],
  },
  requirements: [
    "generateDrafts(): rows with Status empty, New, Revision requested, Waiting… or Failed…; the request is checked first (topic, 10–90 whole minutes, 2–5 objectives, a reviewer note for a new version) and nothing is sent when it fails.",
    "The lesson follows lessonSchema(count); lessonProblems_ checks the minutes total, a question for every objective, no repeated choices and no links.",
    "A lesson that fits becomes a Doc named DRAFT <id> v<version> <topic> in the drafts folder with the not-approved banner; Status Ready for review, the Doc ID and version are written, Review and the note are cleared.",
    "applyReviews(): under a lock, Approve replaces the banner, removes DRAFT from the name and adds one Library row per request and version; Revise with a note → Revision requested; Revise without a note is counted to check.",
    "Every step adds an Audit Log row. Nothing is shared, published or deleted.",
  ],
  entry: "generateDrafts",
  functions: [
    { name: "generateDrafts", label: "Generate drafts", file: "Code.gs" },
    { name: "applyReviews", label: "Apply reviews", file: "Code.gs" },
    { name: "onOpen", label: "Add the Lesson Studio menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupStudio", label: "Create the three sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Request checks, drafting, lesson checks, draft Docs and reviews" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Collection 8)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Drive, no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Requests, Library and Audit Log" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Library",
  datasets: {
    sample: ds("Sample (three new requests, one to approve, one to revise)"),
    larger: ds("Larger (eight requests; a stopped run already recorded L-4 in the Library)", { Requests: REQ_L, Library: LIB_L }, null, { folders: DRIVE.folders, files: [DOC4_DONE, DOC5, DOC6] }),
    invalid: ds("Invalid (the answer for L-1 skips objective 3 and gives a link)", null, [ai([M.l1], BAD1, { input: 380, note: "Prepared Gemini answer that skips an objective and invents a link (written for the lesson)" }), FX.l2, FX.l5]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Execution log of generateDrafts", dataset: "sample", run: "generateDrafts", text: GLOG, expect: [{ type: "log", equals: GLOG }] },
    { label: "Execution log of applyReviews", dataset: "sample", run: "applyReviews", text: RLOG, expect: [{ type: "log", equals: RLOG }] },
  ],
  config: {
    sheets: ["Requests (Request ID | Topic | Audience | Minutes | Objectives | Status | Draft Doc ID | Version | Review | Reviewer note)", "Library (Approved | Request ID | Document | URL | Version | Approved by)", "Audit Log (Time | Request ID | Event | Detail)"],
    values: [{ key: "minMinutes / maxMinutes", value: "10 / 90", note: "STUDIO: lesson length" }, { key: "minObjectives / maxObjectives", value: "2 / 5", note: "STUDIO: objectives per request" }, { key: "banner", value: "AI draft for review. Not approved for learners.", note: "STUDIO: replaced on approval" }],
    scriptProperties: [{ key: "LESSON_FOLDER_ID", value: "the drafts folder ID", note: "Where draft Docs are written" }, { key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [{ key: "LESSON_FOLDER_ID", note: "Script Property: the drafts folder" }],
    api: "Gemini Interactions API with a JSON schema sized to the request; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "request", label: "Check the request", kind: "data", highlight: "h1", input: "Requests row", output: "A request that can be met", methods: ["Range.getValues()"], text: "Nothing is sent for a bad request.", errors: "Minutes must be a whole number" },
      { id: "draft", label: "Ask for a lesson", kind: "process", highlight: "h2", input: "Topic, audience, minutes, objectives", output: "Lesson JSON", methods: ["UrlFetchApp.fetch()"], text: "Schema sized to the objectives.", errors: "does not follow the schema" },
      { id: "check", label: "Check the lesson", kind: "process", highlight: "h3", input: "Lesson JSON", output: "Problems or none", methods: ["Array.reduce()", "Array.some()"], text: "Totals, coverage, duplicates, links.", errors: "adds up to" },
      { id: "doc", label: "Write the draft", kind: "output", highlight: "h4", input: "A lesson that fits", output: "DRAFT Doc", methods: ["DocumentApp.create()", "File.moveTo()"], text: "Marked as not approved.", errors: "" },
      { id: "review", label: "Review", kind: "process", highlight: "h5", input: "Approve or Revise", output: "Library or a new version", methods: ["LockService.getScriptLock()", "Body.replaceText()"], text: "Each version recorded once.", errors: "Revise needs a reviewer note" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Check the request first", file: "Code.gs", start: "function requestProblems_(r) {", end: "  if (Number(r[RQ.version]) > 0 && !String(r[RQ.note]).trim()) out.push(\"a new version needs a reviewer note\");",
      explain: "A topic, whole minutes from 10 to 90 and two to five objectives are required. A request for a new version must carry the reviewer's note.",
      why: "A request that cannot be met costs money and produces a draft nobody can use. Checking first means L-3 is never sent.",
      input: "L-3: 120 minutes", output: CHECK3,
      methods: ["Math.floor()", "String.split()"], concepts: ["validation before AI", "cost control"],
      risks: "Sending first and checking later pays for drafts that will be rejected.",
      modify: "Allow longer lessons with STUDIO.maxMinutes." },
    { id: "h2", title: "Ask for a lesson", file: "Code.gs", start: "function draftOne_(r, folder) {", end: "  return { status: \"Ready for review\", doc: writeDraft_(folder, r, version, answer.data, objectives), version: version, tokens: answer.tokens };",
      explain: "The request is fenced as data, with the reviewer's note for a new version. The schema limits objective numbers to the request. A failure, a missing pasted answer or a lesson with problems becomes a status; only a lesson that fits becomes a Doc.",
      why: "Every outcome is visible in the sheet, and nothing half-checked is written.",
      input: "L-1: 30 minutes, three objectives", output: "Ready for review, DRAFT L-1 v1",
      methods: ["askGemini_() in Gemini.gs", "buildPrompt_()"], concepts: ["structured output", "status as a record"],
      risks: "Dropping the reviewer note would draft the same lesson again.",
      modify: "Add a reading level to the request (Exercise 5)." },
    { id: "h3", title: "What the schema cannot check", file: "Code.gs", start: "function lessonProblems_(lesson, minutes, count) {", end: "  if (texts.some(t => /https?:\\/\\/|www\\./i.test(t))) out.push(\"links are not accepted; resources are titles to look up\");",
      explain: "The outline minutes must add up to the request; every objective needs at least one question; no question may repeat a choice; resources and examples may not contain links.",
      why: "A schema checks shapes, not sums or coverage. Links invented by a model may not exist, so resources are titles a person looks up.",
      input: "L-2: outline 10 + 15 for a 20-minute lesson", output: CHECK2,
      methods: ["Array.reduce()", "Array.some()", "RegExp.test()"], concepts: ["business rules", "hallucinated links"],
      risks: "Missing the www. pattern lets links like www.example.com through (Exercise 4).",
      modify: "Change L-2 to 25 minutes (Experiment 1)." },
    { id: "h4", title: "A draft that says it is a draft", file: "Code.gs", start: "function writeDraft_(folder, r, version, lesson, objectives) {", end: "  body.appendParagraph(\"For \" + String(r[RQ.audience]).trim() + \", \" + r[RQ.minutes] + \" minutes. Version \" + version + \".\");",
      explain: "The Doc is named DRAFT <id> v<version> <topic>. A file with that name left by a stopped run is cleared and reused; otherwise a new Doc is created and moved into the drafts folder. The title is followed by the not-approved banner.",
      why: "Anyone who opens the Doc sees at once that it has not been reviewed, and versions never overwrite each other.",
      input: "L-1 version 1", output: "DRAFT L-1 v1 Spreadsheet formulas basics",
      methods: ["DocumentApp.create()", "File.moveTo()", "Folder.getFilesByName()"], concepts: ["labelled AI output", "versions"],
      risks: "A draft without the banner can be mistaken for an approved lesson.",
      modify: "Change the banner wording (Exercise 2)." },
    { id: "h5", title: "Approve once, revise with a note", file: "Code.gs", start: "function applyReviews() {", end: "        sh.getRange(i + 1, RQ.status + 1).setValue(\"Revision requested\");",
      explain: "Under a lock, each Ready for review row is read. Approve replaces the banner with who approved it and when, removes DRAFT from the name and adds a Library row unless that request and version are already there. Revise needs a note and sends the row back.",
      why: "The Library only holds reviewed lessons, each once, even if a run stopped halfway; a Revise without a note would only produce the same draft again.",
      input: "L-4 Approve, L-5 Revise with a note", output: RLOG,
      methods: ["LockService.getScriptLock()", "Body.replaceText()", "File.setName()"], concepts: ["human review", "idempotency"],
      risks: "Without the recorded check, a second run after a stop adds the lesson twice (Investigation 3).",
      modify: "Approve L-5 instead (Experiment 5)." },
  ],
  buildSteps: [
    { title: "Look at the requests", action: "Open Requests and the Drive tab.", control: "Data tab", data: "Three new requests, one to approve, one to revise.", expected: "Which request can never be met?", explain: "L-3 (120 minutes).", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Requests", a1: "D4", value: 120 }] } },
    { title: "Write the draft Doc", action: "Write writeDraft_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "DRAFT L-1 v1 appears with the banner.", explain: "Name, banner, sections.", checkpoint: { label: "A draft Doc is written", cases: [{ dataset: "sample", run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F2", value: "Ready for review" }, { type: "docText", doc: "virtual-doc-0001", includes: ["Spreadsheet formulas: a first lesson", BANNER] }] }] } },
    { title: "Check the lesson", action: "Write lessonProblems_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "L-2 is marked: 25 minutes, not 20.", explain: "Totals, coverage, duplicates and links.", checkpoint: { label: "Lessons are checked", cases: [{ dataset: "sample", run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F3", value: CHECK2 }, { type: "log", equals: GLOG }] }] } },
    { title: "Apply reviews", action: "Write applyReviews(). Click Check Step, then run it twice.", control: "Check Step", code: "@solution", expected: "L-4 in the Library once; L-5 sent back.", explain: "Approve once, revise with a note.", checkpoint: { label: "Reviews are applied once", cases: [RUNS(["applyReviews", "applyReviews"], { dataset: "sample", expect: [{ type: "rowCount", sheet: "Library", rows: 2 }, { type: "cell", sheet: "Requests", a1: "F6", value: "Revision requested" }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A 25-minute phishing lesson", start: "sample", predict: { question: "L-2 now asks for 25 minutes. What is its status after Generate drafts?", choices: ["Ready for review", "Check", "Waiting"], answer: "Ready for review" }, change: "Set Requests D3 to 25.", ops: [{ op: "setCell", sheet: "Requests", a1: "D3", value: 25 }], run: "generateDrafts", expected: "The same answer now fits the request.", expect: [{ type: "cell", sheet: "Requests", a1: "F3", value: "Ready for review" }], explain: "The check compares the answer with the request, not with a fixed number." },
    { id: "e2", title: "Revise without a note", start: "sample", predict: { question: "L-5's reviewer note is empty. What happens to L-5?", choices: ["It stays Ready for review and is counted to check", "It is sent back", "It is approved"], answer: "It stays Ready for review and is counted to check" }, change: "Clear Requests J6.", ops: [{ op: "setCell", sheet: "Requests", a1: "J6", value: "" }], run: "applyReviews", expected: "Nothing changes for L-5; the log counts one to check.", expect: [{ type: "cell", sheet: "Requests", a1: "F6", value: "Ready for review" }, { type: "log", equals: "Reviews: 1 approved, 0 sent back, 1 to check (Revise needs a reviewer note). Nothing was shared or published." }], explain: "A revision without guidance would produce the same draft." },
    { id: "e3", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. What is L-1's status?", choices: ["Waiting for the AI answer", "Ready for review", "Failed"], answer: "Waiting for the AI answer" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "generateDrafts", expected: "L-1 and L-2 wait in AI Exchange; L-3 is still never sent.", expect: [{ type: "cell", sheet: "Requests", a1: "F2", value: "Waiting for the AI answer (see AI Exchange)" }, { type: "rowCount", sheet: "AI Exchange", rows: 3 }], explain: "Paste the answers and run again: Waiting rows are drafted again with the same checks." },
    { id: "e4", title: "Gemini is busy", start: "sample", predict: { question: "Gemini answers 503 twice for L-1. What happens?", choices: ["L-1 is Failed with the reason; L-2 is still checked", "Everything stops", "L-1 is skipped silently"], answer: "L-1 is Failed with the reason; L-2 is still checked" }, change: "Add a prepared 503 answer for L-1.", ops: [{ op: "addFixture", fixture: aiError([M.l1], 503) }], run: "generateDrafts", expected: "One retry for L-1, then Failed; the next run asks again.", expect: [LASTF(2, "Failed: Gemini answered 503"), { type: "requestCount", count: 3 }, { type: "cell", sheet: "Requests", a1: "F3", value: CHECK2 }], explain: "Asking again is safe: a request changes nothing." },
    { id: "e5", title: "Approve L-5 instead", start: "sample", predict: { question: "L-5's Review becomes Approve. How many Library rows are there, with the header?", choices: ["3", "2", "4"], answer: "3" }, change: "Set Requests I6 to Approve.", ops: [{ op: "setCell", sheet: "Requests", a1: "I6", value: "Approve" }], run: "applyReviews", expected: "L-4 and L-5 are in the Library.", expect: [{ type: "rowCount", sheet: "Library", rows: 3 }, { type: "cell", sheet: "Library", a1: "C3", value: "L-5 v1 Customer service basics" }], explain: "The reviewer decides; the code records the decision once." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run", objective: "Explain what was drafted and why.", instructions: "Run generateDrafts and read Requests, the Requests tab and the new Doc, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the Status column.", "Count the requests in the Requests tab.", "Read STUDIO."], verify: { answers: [{ q: "Which request becomes Ready for review?", accept: ["L-1", "l-1"] }, { q: "How many requests are sent to Gemini?", accept: ["2", "two"] }, { q: "What is the most minutes a request may ask for?", accept: ["90"] }] }, solution: { text: "L-1; 2 (L-1 and L-2); 90." }, explanation: "Only requests that can be met are sent; only lessons that fit become Docs." },
    { id: "x2", kind: "modify", title: "A stronger banner", objective: "Change how drafts are marked.", instructions: "Change STUDIO.banner to: " + NEW_BANNER, starter: { dataset: "sample", code: "solution" }, expected: "DRAFT L-1 v1 shows the new banner.", hints: ["STUDIO.banner.", "One string.", "applyReviews replaces the same text."], verify: { cases: [{ dataset: "sample", run: "generateDrafts", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: NEW_BANNER }] }] }, solution: { patches: [{ file: "Code.gs", find: "  banner: \"AI draft for review. Not approved for learners.\",", replace: "  banner: \"" + NEW_BANNER + "\"," }] }, explanation: "Because approval replaces STUDIO.banner, new drafts are approved correctly (drafts made with the old banner keep it until they are revised)." },
    { id: "x3", kind: "build", title: "List the Library", objective: "Use the approved lessons.", instructions: "Add libraryReport(): after Apply reviews on the sample it logs Library: 1 approved lesson(s): L-4 v1 Giving feedback", starter: { dataset: "sample", code: "solution" }, expected: "Library: 1 approved lesson(s): L-4 v1 Giving feedback", hints: ["Read Library.", "Document is column C (index 2).", "Join with \", \"."], verify: { cases: [RUNS(["applyReviews", "libraryReport"], { dataset: "sample", expect: [{ type: "log", equals: "Library: 1 approved lesson(s): L-4 v1 Giving feedback" }] })] }, solution: { patches: [{ file: "Code.gs", find: "function onOpen() {", replace: LIB_FN + "\n\nfunction onOpen() {" }] }, explanation: "Only reviewed lessons are listed." },
    { id: "x4", kind: "test", title: "Test www. links", objective: "Protect the link rule.", instructions: "Add a test: a resource titled www.example.com is refused. Verify runs your tests on the real code and on a version that only looks for http.", starter: { dataset: "sample", code: "solution" }, expected: "11 passed, 0 failed; the broken version fails.", hints: ["Copy the links test.", "Use www.example.com as the title.", "Expect the same problem text."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 11 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: LINK_RE, replace: LINK_RE_BAD }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch a missing www. check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"links are not accepted\"", replace: "    test_(\"www. links are not accepted\", () => {\n      assertEqual_(lessonProblems_(lesson([30], [1], { resources: [{ title: \"www.example.com\", kind: \"Article\" }] }), 30, 1), [\"links are not accepted; resources are titles to look up\"]);\n    }),\n    test_(\"links are not accepted\"" }] }, explanation: "Every pattern in a rule deserves a test." },
    { id: "x5", kind: "extend", title: "A reading level", objective: "Give the model one more requirement.", instructions: "Add STUDIO.readingLevel = \"plain English, short sentences\" and send it as a line Reading level: … after Minutes.", starter: { dataset: "sample", code: "solution" }, expected: "The request for L-1 includes Reading level: plain English, short sentences.", hints: ["Add a key to STUDIO.", "Add a line to data in draftOne_.", "The prepared answer still matches by topic."], verify: { cases: [{ dataset: "sample", run: "generateDrafts", expect: [{ type: "request", method: "POST", payloadIncludes: "Reading level: plain English, short sentences" }, { type: "cell", sheet: "Requests", a1: "F2", value: "Ready for review" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxObjectives: 5,", replace: "  maxObjectives: 5,\n  readingLevel: \"plain English, short sentences\"," }, { file: "Code.gs", find: "\"Minutes: \" + r[RQ.minutes], \"Objectives:\"]", replace: "\"Minutes: \" + r[RQ.minutes], \"Reading level: \" + STUDIO.readingLevel, \"Objectives:\"]" }] }, explanation: "Requirements in the prompt guide the draft; checks in code enforce what can be checked." },
  ],
  investigations: [
    { id: "d1", title: "L-1 needs checking", scenario: "This morning L-1 came back as Check instead of Ready for review.", start: "invalid", run: "generateDrafts", expected: "L-1: Ready for review", actual: BAD_STATUS, symptoms: ["Two quiz questions are about objective 2", "A resource contains https://", "No Doc was made for L-1"], objective: "Decide what to do with a draft that breaks the rules.", hints: ["Read the status text.", "Which objective is missing from the quiz?", "Is the code wrong, or the answer?"], cause: { question: "What is the cause?", options: ["The model's lesson skipped objective 3 and included a link, so the checks refused it", "L-1 asks for too many minutes", "The folder ID is wrong", "The key is missing"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: "https://generativelanguage.googleapis.com/v1beta/interactions", method: "POST", payloadIncludes: [M.l1], set: { body: FX.l1.body } }] }, verify: { cases: [{ useCurrentState: true, run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F2", value: "Ready for review" }] }] }, explanation: "Set Status back to New and generate again (here the prepared answer now fits). Never fix the AI's lesson by hand in the code; the checks are doing their job.", prevention: "Keep the checks strict and show the reason in the status." },
    { id: "d2", title: "The approved lesson still says DRAFT", scenario: "L-4 was approved, but its Doc in the Library is still called DRAFT L-4 v1 Giving feedback.", start: "sample", patches: [{ file: "Code.gs", find: "          file.setName(file.getName().replace(/^DRAFT /, \"\"));\n", replace: "" }], run: "applyReviews", expected: "Library C2: L-4 v1 Giving feedback", actual: "Library C2: DRAFT L-4 v1 Giving feedback", symptoms: ["The banner was replaced", "The status is Approved", "The file name still starts with DRAFT"], objective: "Find why the name did not change.", hints: ["Which call renames a file?", "Is it still in applyReviews?", "What name is written to the Library?"], cause: { question: "What is the cause?", options: ["The line that removes DRAFT from the file name is missing", "replaceText failed", "The review says Revise", "The lock was busy"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "applyReviews", expect: [{ type: "cell", sheet: "Library", a1: "C2", value: "L-4 v1 Giving feedback" }] }] }, explanation: "Approval changes three things: the banner, the name and the Library. Check all three.", prevention: "Test what an approved lesson looks like, not only the status." },
    { id: "d3", title: "L-4 is in the Library twice", scenario: "Yesterday's review run stopped after recording L-4. After running Apply reviews again, the Library lists L-4 v1 twice.", start: "larger", patches: [{ file: "Code.gs", find: "        if (recorded.indexOf(key) < 0) {", replace: "        if (true) {" }], run: "applyReviews", expected: "One Library row for L-4 v1", actual: "Two Library rows for L-4 v1", symptoms: ["L-4's status was still Ready for review", "The first row is from yesterday", "The Doc name is already without DRAFT"], objective: "Find why a second run adds a row.", hints: ["What did the stopped run already do?", "What does applyReviews read before the loop?", "Where is it used?"], cause: { question: "What is the cause?", options: ["The check for a request and version already in the Library is skipped", "L-4 was approved twice", "The Library has no header", "The banner is missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "applyReviews", expect: [{ type: "rowCount", sheet: "Library", rows: 3 }, { type: "cell", sheet: "Requests", a1: "F5", value: "Approved" }] }] }, explanation: "The Library is the record of what is done. Read it first and skip what is already there.", prevention: "Key every recorded result by what makes it unique: here the request and the version." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is L-3 never sent to Gemini?", options: ["120 minutes is outside 10 to 90, so the request is refused first", "It has no objectives", "It is already approved", "The topic is too short"], answer: 0, explain: "Requests are checked before anything is sent.", misconception: "Bad requests make bad drafts.", codeRef: "h1", concept: "Validation first" },
    { id: "q2", category: "concept", type: "mc", q: "Why does every draft Doc start with a banner?", options: ["So nobody mistakes an unreviewed AI draft for an approved lesson", "Docs require a subtitle", "To store the version", "To help the model"], answer: 0, explain: "Label AI output until a person approves it.", misconception: "A tidy draft looks finished.", codeRef: "h4", concept: "Labelling" },
    { id: "q3", category: "method", type: "mc", q: "Which call moves a new Doc into the drafts folder?", options: ["File.moveTo(folder)", "DocumentApp.create(folder)", "Folder.addFile()", "Doc.setParent()"], answer: 0, explain: "DocumentApp.create makes it in My Drive; moveTo puts it in the folder.", misconception: "Create does not take a folder.", codeRef: "h4", concept: "Drive" },
    { id: "q4", category: "method", type: "mc", q: "Which array method adds up the outline minutes?", options: ["reduce", "map", "filter", "some"], answer: 0, explain: "reduce((s, x) => s + x.minutes, 0).", misconception: "map returns an array.", codeRef: "h3", concept: "Totals" },
    { id: "q5", category: "prediction", type: "predict", q: "How many requests does Generate drafts send on the sample?", answer: "2", accept: ["2", "two"], explain: "L-1 and L-2; L-3 is refused, L-4 and L-5 are in review.", misconception: "Review rows are not drafted.", codeRef: "h2", concept: "Statuses" },
    { id: "q6", category: "prediction", type: "predict", q: "After Apply reviews and Generate drafts, which version number does L-5's new draft have?", answer: "2", accept: ["2", "v2", "two"], explain: "Version 1 was sent back.", misconception: "Versions never overwrite.", codeRef: "h4", concept: "Versions" },
    { id: "q7", category: "debugging", type: "mc", q: "A lesson appears twice in the Library after a stopped run. What do you check first?", options: ["Whether applyReviews skips a request and version already recorded", "The Gemini model", "The banner text", "The minutes"], answer: 0, explain: "The recorded list is the guard.", misconception: "The status alone is not the record.", codeRef: "h5", concept: "Idempotency" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are the minutes and quiz coverage checked in code rather than trusted?", options: ["A schema checks shapes, not sums or coverage, and models make such mistakes", "Code is faster than the model", "Gemini cannot count", "To save tokens"], answer: 0, explain: "Check what you can check.", misconception: "Valid JSON is not a valid lesson.", codeRef: "h3", concept: "Business rules" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the status a sent-back lesson gets: \"Revision ____\"", answer: "requested", accept: ["requested"], explain: "Revision requested rows are drafted again with the note.", misconception: "The status drives the next step.", codeRef: "h5", concept: "Workflow" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another content type you could generate this way: the request fields, two checks code can make, and who reviews it.", answer: "For example job descriptions: role, team, level and must-have skills; checks that every must-have skill is mentioned and that the salary line is left for HR; reviewed by the hiring manager and HR.", rubric: ["Request fields", "Code checks", "Reviewer"], explain: "Request, checks, review, record.", misconception: "The pattern is not only for lessons.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI lesson studio", focus: "how request checks, the lesson schema, code checks, draft Docs and reviews fit together",
    planVars: { TOPICS: "our onboarding topics" },
    planTask: "I want a Google Apps Script tool in a Google Sheet that drafts short lessons on {{TOPICS}} with Gemini (outline, examples, quiz, resources), checks them in code, writes draft Docs marked as not approved, and records approved lessons after a person reviews them.",
    modifyVars: { FEATURES: "A reading level per request; a quiz-only request type; a weekly list of lessons waiting for review" },
    modifyTask: "Add these features: {{FEATURES}}. Keep request checks before sending, the schema sized to the objectives, the minutes/coverage/duplicate/link checks, the not-approved banner, one Library row per version, and the Audit Log.",
    modifyTitle: "Grow the studio", modifyWhen: "When more trainers use it.",
    symptom: "An approved lesson appears twice in the Library",
    constraints: "Requests checked before sending; lessonSchema(count); minutes total, quiz coverage, distinct choices, no links; DRAFT Doc with banner; review under a lock, one Library row per request and version; key in Script Properties; nothing shared",
  }),
  tests: [
    { id: "t1", name: "A request that fits becomes a draft Doc", kind: "local", dataset: "sample", run: "generateDrafts", expect: [{ type: "log", equals: GLOG }, { type: "cell", sheet: "Requests", a1: "G2", value: "virtual-doc-0001" }, { type: "docText", doc: "virtual-doc-0001", includes: [BANNER, "Answer key", "1. A. SUM adds every cell in the range."] }, { type: "fileCount", folder: FOLDER, count: 3 }], explain: "One Doc, in the drafts folder." },
    { id: "t2", name: "A request that cannot be met is never sent", kind: "local", dataset: "sample", run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F4", value: CHECK3 }, { type: "requestCount", count: 2 }, { type: "js", expr: "state.http.requests.every(function (r) { return r.payload.indexOf('Writing meeting notes') < 0; })", label: "No request mentions L-3" }], explain: "Checked first." },
    { id: "t3", name: "A sent-back lesson is drafted again with the note", kind: "local", ...RUNS(["applyReviews", "generateDrafts"], { dataset: "sample" }), expect: [{ type: "cell", sheet: "Requests", a1: "F6", value: "Ready for review" }, { type: "cell", sheet: "Requests", a1: "H6", value: 2 }, { type: "cell", sheet: "Requests", a1: "J6", value: "" }, { type: "request", method: "POST", payloadIncludes: "Reviewer note: " + NOTE5 }, { type: "docText", doc: "virtual-doc-0002", includes: "retail store" }], explain: "Version 2 follows the note." },
    { id: "t4", name: "Reviews are applied once", kind: "local", ...RUNS(["applyReviews", "applyReviews"], { dataset: "sample" }), expect: [{ type: "log", equals: "Reviews: 0 approved, 0 sent back, 0 to check (Revise needs a reviewer note). Nothing was shared or published." }, { type: "rowCount", sheet: "Library", rows: 2 }, { type: "docText", doc: "virtual-doc-l4", includes: "Approved by learner@example.com on 16 March 2026." }], explain: "Approved rows are not reviewed again." },
    { id: "t5", name: "A stopped run does not duplicate the Library", kind: "local", dataset: "larger", run: "applyReviews", expect: [{ type: "rowCount", sheet: "Library", rows: 3 }, { type: "cell", sheet: "Requests", a1: "F5", value: "Approved" }], explain: "L-4 v1 was already recorded." },
    { id: "t6", name: "A lesson that breaks the rules is not written", kind: "local", dataset: "invalid", run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F2", value: BAD_STATUS }, { type: "fileCount", folder: FOLDER, count: 2 }], explain: "Checked before writing." },
    { id: "t7", name: "The key is a header and never logged", kind: "local", dataset: "sample", run: "generateDrafts", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "Topic: Spreadsheet formulas basics" }, { type: "log", notIncludes: KEY }], explain: "Secrets stay in Script Properties." },
    { id: "t8", name: "Larger requests are checked", kind: "local", dataset: "larger", run: "generateDrafts", expect: [{ type: "cell", sheet: "Requests", a1: "F8", value: "Check: list 2 to 5 objectives, one per line" }, { type: "cell", sheet: "Requests", a1: "F9", value: "Check: add a topic" }, { type: "cell", sheet: "Requests", a1: "F7", value: "Approved" }], explain: "Approved rows are left alone." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }], explain: "Rules tested without requests." },
    { id: "t10", name: "Setup and menu work on a new spreadsheet", kind: "local", ...RUNS(["setupStudio", "onOpen"], { dataset: "empty" }), expect: [{ type: "menu", name: "Lesson Studio", items: MENU }, { type: "cell", sheet: "Requests", a1: "A2", value: "L-1" }, { type: "sheetExists", sheet: "Library" }], explain: "One practice request." },
    { id: "t11", name: "The real studio", kind: "manual", manual: "In a test spreadsheet run setupStudio, create a drafts folder and save its ID as LESSON_FOLDER_ID. Without a key, run Generate drafts and use AI Exchange; with your own key and a current GEMINI_MODEL, generate a draft. Open the Doc and check the banner and quiz. Write Revise with a note, apply reviews and generate again; then Approve and apply reviews twice.", explain: "Checked with real Drive, Docs and Gemini." },
  ],
  extension: {
    title: "A quiz form from an approved lesson",
    brief: "Add makeQuizForm(id): for an Approved lesson, create a Google Form with the quiz questions as multiple-choice items, store the form ID in a new Library column, and never publish or share it.",
    requirements: ["Only Approved lessons.", "One form per request and version.", "Existing tests pass."],
    acceptance: ["The form has one item per question.", "A second run makes no new form.", "All tests pass."],
    hints: ["Keep the lesson JSON in a new Requests column when drafting.", "FormApp.create(title).addMultipleChoiceItem().", "Record the form ID before adding items."],
  },
  reflection: ["Which lessons in your work could start as an AI draft?", "Who should review them?", "Which mistakes could your code catch?", "What would you never let a model decide in a lesson?", "How would you collect feedback from learners?"],
  reliability: {
    runTwice: "Generate drafts only picks new, waiting, failed and sent-back rows, and reuses a Doc with the same name; Apply reviews only reads Ready for review rows and records each request and version in the Library once.",
    missingData: "Requests without a topic, with minutes outside 10 to 90, with fewer than 2 or more than 5 objectives, or a new version without a note are marked Check and never sent. Missing LESSON_FOLDER_ID stops the run with a message.",
    serviceFails: "A failed request (after one retry for 429/5xx) or an answer that breaks the schema becomes Failed with the reason; the next run asks again, which is safe. Lessons that break the rules become Check with the reasons.",
    permissions: "The current spreadsheet, Drive (create and move draft Docs, rename approved ones), Docs (write drafts), your email address for the Library, and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Creates draft Docs in your drafts folder and writes Requests, Library, Audit Log and AI Exchange. Sends the request (topic, audience, minutes, objectives, reviewer note) to the AI service you use. Nothing is shared, published or deleted.",
    recovery: "Set a row's Status back to New to draft it again. Delete unwanted drafts yourself; the Library keeps the approved versions.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupStudio() for Requests (with one practice request), Library and Audit Log. Create a folder for drafts and save its ID as LESSON_FOLDER_ID in Script Properties.",
    run: "generateDrafts, open the draft Doc, write Approve or Revise (with a note) in Review, then applyReviews (or the Lesson Studio menu after reloading).",
    verify: "A DRAFT Doc with the banner appears in the folder; approved lessons appear once in the Library without DRAFT in their name; the Audit Log lists every step.",
    reset: "Delete the draft Docs you made, clear Requests, Library and Audit Log rows, delete AI Exchange, and remove your key from Script Properties when done.",
    permissions: ["See, edit, create and delete your Drive files (drive), to create, move and rename draft Docs; nothing is shared or deleted.", "See and edit your Docs (documents), to write the drafts.", "See your email address (userinfo.email) for the Approved by column."],
    troubleshoot: [{ problem: "Add LESSON_FOLDER_ID in Script Properties", fix: "Copy the folder ID from the folder's URL (the part after /folders/) into Script Properties." }, { problem: "Check: the outline adds up to … minutes, not …", fix: "The draft did not fit the request. Set Status back to New to draft it again, or adjust the minutes." }],
  }),
  recording: {
    hook: "In this capstone lesson we'll build a lesson studio: Gemini drafts outlines, examples and quizzes, code checks them, and a reviewer decides what reaches learners.",
    objectives: ["Requests checked first", "A schema sized to the request", "Checks a schema cannot make", "Approve once, revise with a note"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Hours per lesson, risky AI drafts.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The requests", show: "Requests.", click: "Run tab → Requests", type: "", highlight: "h1", explain: "Topic, minutes, objectives.", expected: "The sheet.", action: { tab: "run", sheet: "Requests" } },
      { title: "Generate", show: "Run generateDrafts.", click: "Run → generateDrafts", type: "", highlight: "h2", explain: "One draft, two to check.", expected: GLOG, action: { tab: "run", run: "generateDrafts" } },
      { title: "The checks", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Minutes, coverage, duplicates, links.", expected: "lessonProblems_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "The draft", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "DRAFT name and banner.", expected: "writeDraft_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Review", show: "Run applyReviews.", click: "Run → applyReviews", type: "", highlight: "h5", explain: "Library once, revise with a note.", expected: RLOG, action: { tab: "run", run: "applyReviews" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → L-4 is in the Library twice", type: "", highlight: "h5", explain: "Read the record first.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the studio", type: "", highlight: "", explain: "Reading levels and quiz forms.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "AI writes the first draft, code checks what it can, and a person decides what learners see.",
    optional: "Show the larger dataset: a review run that stopped halfway does not add the lesson twice.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupStudio, create the drafts folder, add LESSON_FOLDER_ID.", "Generate, review and apply."],
  },
  publication: {
    title: "Google Apps Script + Gemini Capstone — An AI Lesson Studio With Code Checks and Human Review",
    alt: "Draft Lessons, Examples and Quizzes With Gemini in Google Sheets, Checked in Code and Approved by a Reviewer",
    thumbnail: "A draft lesson Doc with a red not-approved banner beside a Requests sheet, text \"AI drafts, people approve\".",
    chapters: ["Lessons take hours", "Check the request", "Ask for a lesson", "What the schema cannot check", "A draft that says it is a draft", "Approve or revise", "Debug a duplicate", "Extend with AI"],
  },
  officialReferences: [
    { label: "DocumentApp.create", url: "https://developers.google.com/apps-script/reference/document/document-app#create(String)" },
    { label: "File.moveTo", url: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Learning objective", "What a learner can do after the lesson."],
    ["Outline", "The sections of a lesson with their minutes."],
    ["Quiz coverage", "Every objective has at least one question."],
    ["Draft banner", "A line that marks a Doc as not yet approved."],
    ["Review workflow", "A person approves or sends back each draft."],
    ["Version", "A numbered draft; a revision makes a new one."],
  ],
};
