// Project 73 — AI Document Summarizer. Authored lesson content.
// Source code lives in collections/08-gemini-ai/project-073-ai-document-summarizer/.
import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, gsFunctions, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/08-gemini-ai/project-073-ai-document-summarizer/";
const CODE_URL = new URL(DIR + "solution/Code.gs", import.meta.url), GEM_URL = new URL(DIR + "solution/Gemini.gs", import.meta.url);
const SRC = fs.readFileSync(CODE_URL, "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s73.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkSummary: S.checkSummary, summarySchema: S.summarySchema });
const STAGE3 = stubFunctions(SRC, { summarySchema: S.summarySchema });
const G = gsFunctions([GEM_URL, CODE_URL], ["promptId_", "formatAction"]);

const FOLDER = "virtual-folder-team-docs";
const doc = (id, name, lines) => ({ id, name, parent: FOLDER, updated: "2026-03-13T14:00:00Z", doc: lines.join("\n"), lines });
const MEETING = doc("virtual-doc-meeting", "Team meeting notes — 12 March", [
  "Team meeting, 12 March 2026",
  "Present: Ana Silva, Ben Okafor, Keiko Tanaka.",
  "We reviewed the first-quarter budget. Spending on travel is 15% over plan, and the new booking tool saved about four hours a week.",
  "Decisions: travel requests above 500 dollars now need approval from Keiko Tanaka. The spring training will run in April.",
  "Ana Silva will send the updated budget by 2026-03-20.",
  "Ben Okafor will book the training room for April.",
  "Someone should check whether the printer contract renews automatically.",
]);
const BRIEF = doc("virtual-doc-brief", "Website refresh brief", [
  "Website refresh brief",
  "Goal: make it easier for customers to find prices and book a call.",
  "Keiko Tanaka leads the project. Page drafts are due on 2026-04-10 and the new site launches on 2026-05-04.",
  "Scope: home page, pricing page and booking form. The blog is out of scope.",
  "Risks: the booking form depends on the calendar integration, which has not been tested.",
]);
const CONTRACT = doc("virtual-doc-contract", "Supplier contract draft", ["Supplier contract draft", "Confidential: prices and terms under negotiation with Contoso Supplies."]);
const HANDBOOK = doc("virtual-doc-handbook", "Policy handbook", ["Policy handbook"].concat(Array.from({ length: 75 }, (_, i) => "Section " + (i + 1) + ": staff may work from home up to two days a week when their manager agrees.")));
const SHORT = doc("virtual-doc-renewals", "Renewal notes", ["Renewal notes", "We discussed renewals for next year."]);
const TEXT = (d) => d.lines.join("\n");
const HEAD = ["Document ID", "Title", "Share with AI", "Summary", "Key points", "Action items", "Fingerprint", "Status"];
const row = (d, share) => [d.id, d.name, share, "", "", "", "", ""];
const SHEET = [HEAD, row(MEETING, true), row(BRIEF, true), row(CONTRACT, false)];
const A = (task, owner, due) => ({ task, owner, due });
const ANS_MEETING = {
  summary: "The team reviewed the first-quarter budget: travel is 15% over plan and the new booking tool saves about four hours a week. Travel requests above 500 dollars now need approval, and spring training runs in April.",
  keyPoints: ["Travel spending is 15% over plan.", "The booking tool saves about four hours a week.", "Travel above 500 dollars needs Keiko Tanaka's approval."],
  actionItems: [A("Send the updated budget", "Ana Silva", "2026-03-20"), A("Book the training room for April", "Ben Okafor", ""), A("Check whether the printer contract renews automatically", "Dana Roy", "")],
};
const ANS_BRIEF = {
  summary: "Keiko Tanaka leads a website refresh that makes prices and booking easier to find. Drafts are due 2026-04-10 and the site launches 2026-05-04; the blog is out of scope.",
  keyPoints: ["Scope: home page, pricing page and booking form.", "The blog is out of scope.", "Risk: the calendar integration behind the booking form is untested."],
  actionItems: [A("Prepare the page drafts", "Keiko Tanaka", "2026-04-10"), A("Test the calendar integration", "", "2026-04-15")],
};
const ANS_HANDBOOK = { summary: "The handbook repeats one rule: staff may work from home up to two days a week with their manager's agreement.", keyPoints: ["Up to two days a week from home.", "The manager must agree."], actionItems: [] };
const ANS_SHORT = { summary: "Renewals for next year were discussed.", keyPoints: ["Renewals were discussed."], actionItems: [] };
const M_MATCH = ["Team meeting, 12 March 2026"], B_MATCH = ["Website refresh brief"];
const fxM = ai(M_MATCH, ANS_MEETING, { input: 310 }), fxB = ai(B_MATCH, ANS_BRIEF, { input: 260 });
const fxH = ai(["Policy handbook"], ANS_HANDBOOK, { input: 1520 }), fxS = ai(["Renewal notes"], ANS_SHORT, { input: 150 });
const FILES = [MEETING, BRIEF, CONTRACT];
const points = (a) => a.keyPoints.map(p => "• " + p).join("\n");
const actions = (list) => list.map(G.formatAction).join("\n");
const OUT_M = [MEETING.id, MEETING.name, true, ANS_MEETING.summary, points(ANS_MEETING), actions([A("Send the updated budget", "Ana Silva", "2026-03-20"), A("Book the training room for April", "Ben Okafor", ""), A("Check whether the printer contract renews automatically", "", "")]), G.promptId_(TEXT(MEETING)), "Summarized: owner Dana Roy is not in the document"];
const OUT_B = [BRIEF.id, BRIEF.name, true, ANS_BRIEF.summary, points(ANS_BRIEF), actions([A("Prepare the page drafts", "Keiko Tanaka", "2026-04-10"), A("Test the calendar integration", "", "")]), G.promptId_(TEXT(BRIEF)), "Summarized: due date 2026-04-15 is not in the document"];
const NOT_SHARED = "Not shared: tick Share with AI to summarize";
const OUT_C = [CONTRACT.id, CONTRACT.name, false, "", "", "", "", NOT_SHARED];
const AFTER = [HEAD, OUT_M, OUT_B, OUT_C];
const TOK = fxM.body.usage.total_tokens + fxB.body.usage.total_tokens;
const LOG1 = "Summarized 2 document(s), 0 unchanged, 1 not shared, 0 failed (" + TOK + " tokens).";
const LOG2 = "Summarized 0 document(s), 2 unchanged, 1 not shared, 0 failed (0 tokens).";
const BAD_M = Object.assign({}, ANS_MEETING, { keyPoints: ANS_MEETING.keyPoints.concat(["Present: Ana Silva, Ben Okafor, Keiko Tanaka.", "Spring training runs in April.", "Ana will send the budget.", "Ben will book a room."]) });
const SCHEMA_ERR = "The answer for Team meeting notes — 12 March does not follow the schema: answer.keyPoints has more than 5 items.";
// Larger: the meeting is unchanged since last week, the brief has changed, one ID is wrong, one document is long and one is short.
const LARGER = [HEAD,
  [MEETING.id, MEETING.name, true, "(last week's summary)", "• (last week's points)", "", G.promptId_(TEXT(MEETING)), "Summarized"],
  [BRIEF.id, BRIEF.name, true, "(an older summary)", "• (older points)", "", "P0ld", "Summarized"],
  row(CONTRACT, false), ["virtual-doc-does-not-exist", "Old agenda", true, "", "", "", "", ""], row(HANDBOOK, true), row(SHORT, true)];

const ds = (label, sheets, files, http, props) => Object.assign({ label, sheets, http, drive: { folders: [{ id: FOLDER, name: "Team documents" }], files } }, props ? { props: { script: props } } : {});
const C = (a1, value) => ({ type: "cell", sheet: "Documents", a1, value });
const setD = (a1, value) => ({ op: "setCell", sheet: "Documents", a1, value });
const D_CHECK = { type: "sheetValues", sheet: "Documents", values: AFTER };
const MENU = ["Summarize shared documents→summarizeDocuments", "Forget fingerprints (summarize all again)→summarizeAllAgain"];
const COUNT_FN = `/** Logs how many action items the summaries contain. */
function actionItemCount() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SUMMARY.sheet).getDataRange().getValues().slice(1);
  const withActions = rows.filter(r => String(r[5]).trim());
  const items = withActions.reduce((n, r) => n + String(r[5]).split("\\n").length, 0);
  const text = items + " action item(s) in " + withActions.length + " document(s)";
  console.log(text);
  return text;
}`;
const SHORT_PATCH = [{ file: "Code.gs", find: "  const fingerprint = promptId_(text);", replace: "  if (text.split(/\\s+/).length < SUMMARY.minWords) return { count: \"notShared\", write: [name, true, \"\", \"\", \"\", \"\", \"Skipped: too short to summarize\"] };\n  const fingerprint = promptId_(text);" }, { file: "Code.gs", find: "  maxChars: 6000,", replace: "  maxChars: 6000,\n  minWords: 40," }];
const TRACE = JSON.stringify([
  ["Documents row 2", "Share with AI ticked", "DocumentApp.openById → 7 paragraphs"],
  ["promptId_(text)", "no fingerprint yet", "summarize"],
  ["askGemini_", "one request per document", "summary, 3 key points, 3 actions"],
  ["checkSummary", "owners and dates must appear in the document", "Dana Roy removed"],
  ["Documents row 3", "Website refresh brief", "due date 2026-04-15 removed"],
  ["Documents row 4", "Share with AI not ticked", "never opened, never sent"],
]);

export default {
  number: 73,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 25,
  description: "A summarizer for the Google Docs listed in a sheet: a short summary, key points and action items with owners and due dates. A document is only read and sent when its Share with AI box is ticked. Each document is its own request, so one failure never stops the others; a fingerprint of the text means unchanged documents are never summarized twice; and owners or dates the model wrote that do not appear in the document are removed and reported. The documents themselves are never changed.",
  problem: "Meeting notes and project briefs pile up in Drive. People skim them, miss the action items, and nobody is sure who agreed to what.",
  audience: "Teams that keep notes, briefs and reports in Google Docs.",
  value: "A one-glance summary and a checked list of actions next to each document, with consent per document and no surprise costs.",
  preview: "With the sample data three documents are listed. The meeting notes and the website brief are summarized; the model named Dana Roy as an owner, but that name is not in the notes, so it is removed and the Status says so. The supplier contract is not shared, so it is never opened. A second run sends nothing.",
  prerequisites: ["Project 71 (Gemini.gs and schemas).", "Project 18 (reading Google Docs), helpful."],
  services: ["Gemini API", "DocumentApp", "UrlFetchApp", "SpreadsheetApp"],
  learningObjectives: [
    "Read a Google Doc's text with DocumentApp and send it only with explicit consent.",
    "Ask for a summary, key points and action items in one schema.",
    "Check generated owners and dates against the source text.",
    "Isolate failures per document and record the reason in the sheet.",
    "Use a text fingerprint so unchanged documents cost nothing.",
    "Limit how much text is sent and say when a document was shortened.",
  ],
  concepts: {
    js: [
      { name: "try … catch per item", text: "summarizeRow_() turns any error into a Failed status for that document." },
      { name: "Returning instructions", text: "summarizeRow_() returns what to count and what to write; the caller does both." },
      { name: "Case-insensitive search", text: "toLowerCase() before indexOf() finds names however they are typed." },
      { name: "Regular expressions", text: "/^\\d{4}-\\d{2}-\\d{2}$/ accepts only yyyy-mm-dd dates." },
      { name: "String.prototype.slice()", text: "Sends at most maxChars characters." },
    ],
    services: [
      { name: "DocumentApp.openById(id)", text: "Opens a document you can access; throws when the ID is wrong." },
      { name: "Body.getText()", text: "The document's text, paragraph by paragraph." },
      { name: "Gemini Interactions API", text: "One request per document with a JSON schema." },
    ],
    classes: [
      { name: "Documents row", text: "Document ID | Title | Share with AI | Summary | Key points | Action items | Fingerprint | Status." },
      { name: "Action item", text: "{ task, owner, due } with owner and due checked against the text." },
    ],
    methods: [
      { name: "DocumentApp.openById(id)", returns: "Document", params: "String", text: "Read-only use here: nothing is changed.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document-app#openById(String)" },
      { name: "Document.getBody()", returns: "Body", params: "", text: "The main text of the document.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document#getBody()" },
      { name: "Body.getText()", returns: "String", params: "", text: "Plain text without formatting.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#getText()" },
      { name: "Document.getName()", returns: "String", params: "", text: "The current title, written back to column B.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document#getName()" },
      { name: "Range.clearContent()", returns: "Range", params: "", text: "Forget fingerprints clears column G.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#clearContent()" },
    ],
    mistakes: [
      "Sending every document in a folder without asking whether it may leave your organization.",
      "Trusting owners and dates in a summary without checking the document.",
      "Letting one broken document ID stop the whole run.",
      "Summarizing the same unchanged document every day.",
      "Sending a 100-page document when the first pages would do.",
    ],
    limitations: [
      "Only the first 6000 characters are sent; the Status says when a document was shortened.",
      "The owner check finds names written in the document; it cannot tell whether the right person was chosen.",
      "Tables and images are read as plain text or skipped.",
      "In the lesson every answer is prepared in the documented response format; no model runs.",
      "Summaries are a reading aid; the document stays the source of truth.",
    ],
  },
  requirements: [
    "summarizeDocuments(): for each row with a Document ID, summarize it if Share with AI is ticked and its text changed; write columns B–H.",
    "Unticked rows are never opened or sent and get the Status Not shared.",
    "Owners not in the text and dates that are not yyyy-mm-dd or not in the text are removed and listed in Status.",
    "A wrong ID, an empty document, a failed request or a schema problem → Failed for that row only.",
    "Documents longer than 6000 characters are shortened and the Status says so.",
  ],
  entry: "summarizeDocuments",
  functions: [
    { name: "summarizeDocuments", label: "Summarize shared documents", file: "Code.gs" },
    { name: "summarizeAllAgain", label: "Forget fingerprints (summarize all again)", file: "Code.gs" },
    { name: "onOpen", label: "Add the AI Summaries menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSummarizer", label: "Create the sheet and a practice Doc", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Consent, reading, fingerprints, checks and writing" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Project 71)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheet and a practice Doc" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (including Docs) and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Documents",
  outputSheet: "Documents",
  datasets: {
    sample: ds("Sample (two shared documents and one that is not shared)", { Documents: SHEET }, FILES, [fxM, fxB, fxH, fxS], AI_PROPS),
    larger: ds("Larger (one unchanged, one changed, a wrong ID, a long and a short document)", { Documents: LARGER }, FILES.concat([HANDBOOK, SHORT]), [fxM, fxB, fxH, fxS], AI_PROPS),
    invalid: ds("Invalid (the answer for the meeting notes has seven key points)", { Documents: SHEET }, FILES, [ai(M_MATCH, BAD_M, { input: 310, note: "Prepared Gemini answer with too many key points (written for the lesson)" }), fxB], AI_PROPS),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Documents after summarizeDocuments", dataset: "sample", run: "summarizeDocuments", table: AFTER, expect: [D_CHECK] },
    { label: "Execution log of summarizeDocuments", dataset: "sample", run: "summarizeDocuments", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Documents (Document ID | Title | Share with AI | Summary | Key points | Action items | Fingerprint | Status)"],
    values: [{ key: "maxChars", value: "6000", note: "SUMMARY: characters sent per document" }, { key: "maxPoints", value: "5", note: "SUMMARY: key points allowed" }, { key: "maxActions", value: "8", note: "SUMMARY: action items allowed" }, { key: "instructions", value: "4 lines", note: "SUMMARY: the editable prompt" }],
    scriptProperties: [{ key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [],
    api: "Gemini Interactions API with a JSON schema; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "consent", label: "Check consent", kind: "data", highlight: "h1", input: "Documents row", output: "Shared or not", methods: ["Range.getValues()"], text: "Unticked rows are never opened.", errors: "" },
      { id: "read", label: "Read and fingerprint", kind: "data", highlight: "h1", input: "Document ID", output: "Text, fingerprint", methods: ["DocumentApp.openById()", "Body.getText()"], text: "Unchanged documents are skipped.", errors: "Failed: cannot open this document" },
      { id: "ask", label: "Summarize", kind: "process", highlight: "h2", input: "Text (≤ 6000 characters)", output: "Summary JSON", methods: ["UrlFetchApp.fetch()"], text: "One request per document.", errors: "has more than 5 items" },
      { id: "check", label: "Check against the text", kind: "process", highlight: "h3", input: "Action items", output: "Checked actions, notes", methods: ["String.prototype.indexOf()"], text: "Owners and dates must appear in the document.", errors: "" },
      { id: "write", label: "Write the row", kind: "output", highlight: "h4", input: "Row result", output: "Columns B–H", methods: ["Range.setValues()"], text: "Status explains everything.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Consent first, then read", file: "Code.gs", start: "function summarizeRow_(id, r) {", end: "  if (fingerprint === r[6] && String(r[3]).trim()) return { count: \"unchanged\" };",
      explain: "A row whose Share with AI box is not ticked is never opened. Otherwise the document is opened by ID (a wrong ID becomes a Failed status), its text is read, and its fingerprint is compared with the one stored after the last summary: the same text means nothing to do.",
      why: "Documents often hold confidential details. A per-document opt-in keeps people in control of what is sent, and the fingerprint keeps costs at zero for documents nobody changed.",
      input: "Supplier contract, unticked", output: "Not shared: tick Share with AI to summarize",
      methods: ["DocumentApp.openById()", "Body.getText()"], concepts: ["consent", "idempotency"],
      risks: "Treating anything other than a ticked box as consent would send confidential documents (Investigation 2).",
      modify: "Skip documents with fewer than 40 words (Exercise 5)." },
    { id: "h2", title: "Summary, points and actions in one schema", file: "Code.gs", start: "function summarySchema() {", end: "          properties: { task: { type: \"string\", maxLength: 160 }, owner: { type: \"string\" }, due: { type: \"string\" } },",
      explain: "The answer must have a summary of at most 600 characters, at most five key points and at most eight action items, each with a task, an owner and a due date (empty strings allowed).",
      why: "Fixed fields make the output easy to place in columns and easy to check.",
      input: "Meeting notes", output: "summary, 3 key points, 3 actions",
      methods: ["schemaProblems_() in Gemini.gs"], concepts: ["structured output"],
      risks: "Too-loose limits produce summaries longer than the document.",
      modify: "Fewer key points (Exercise 2)." },
    { id: "h3", title: "Owners and dates must come from the text", file: "Code.gs", start: "function checkSummary(data, text) {", end: "      out.due = \"\";",
      explain: "Each owner must appear in the document (ignoring letter case) and each due date must be in yyyy-mm-dd form and appear in the document. Anything else is removed and a note explains what was removed.",
      why: "A summary that assigns a task to the wrong person, or invents a deadline, is worse than no summary.",
      input: "owner Dana Roy", output: "owner removed; note: owner Dana Roy is not in the document",
      methods: ["String.prototype.toLowerCase()", "RegExp.prototype.test()"], concepts: ["grounding", "verification"],
      risks: "Dropping the presence check lets a correctly formatted but invented date through.",
      modify: "Also check that owners are in a People sheet." },
    { id: "h4", title: "Errors stay in their row", file: "Code.gs", start: "    const answer = askGemini_(buildPrompt_(SUMMARY.instructions, text.slice(0, SUMMARY.maxChars)), summarySchema(), name);", end: "    return { count: \"failed\", write: [name, true, r[3], r[4], r[5], r[6], \"Failed: \" + e.message] };",
      explain: "The request, the schema check and the content check run inside try. Any error becomes Failed: and the message for that document, keeping its previous summary and fingerprint, while the loop carries on with the next document.",
      why: "A summary run over twenty documents should not stop because one answer broke the schema.",
      input: "Seven key points for the meeting notes", output: "Meeting: Failed …; brief: Summarized",
      methods: ["try … catch"], concepts: ["failure isolation"],
      risks: "Clearing the old summary on failure would lose good data.",
      modify: "Count failures per document and stop retrying after three." },
    { id: "h5", title: "One line that says what happened", file: "Code.gs", start: "function summarizeDocuments() {", end: "  console.log(message);",
      explain: "The loop counts every outcome (summarized, unchanged, not shared, waiting, failed) and the tokens used, writes only the rows that changed, and ends with one log line.",
      why: "When a job runs over many documents, one clear summary line tells you at a glance whether to look closer.",
      input: "3 rows", output: LOG1,
      methods: ["Range.setValues()", "console.log()"], concepts: ["observability", "cost tracking"],
      risks: "Writing unchanged rows would hide when a summary was really made.",
      modify: "Append each run's counts to a Usage sheet." },
  ],
  buildSteps: [
    { title: "Look at the documents", action: "Open Documents, then the Drive tab.", control: "Data tab", data: "Three documents; one is not shared.", expected: "Which document must never be sent?", explain: "Supplier contract draft", checkpoint: { label: "The list is loaded", noCode: true, expect: [C("C4", false)] } },
    { title: "Summarize one row", action: "Write summarizeRow_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Two documents summarized, one not shared.", explain: "Consent, read, fingerprint, ask.", checkpoint: { label: "Shared documents are summarized", cases: [{ dataset: "sample", run: "summarizeDocuments", expect: [C("D2", ANS_MEETING.summary), C("H4", NOT_SHARED), { type: "requestCount", count: 2 }] }] } },
    { title: "Check owners and dates", action: "Write checkSummary(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Dana Roy and 2026-04-15 are removed.", explain: "Only what the document says.", checkpoint: { label: "Invented owners and dates are removed", cases: [{ dataset: "sample", run: "summarizeDocuments", expect: [D_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Describe the answer", action: "Write summarySchema(). Click Check Step: one answer has seven key points.", control: "Check Step", code: "@solution", expected: "The meeting row fails; the brief is still summarized.", explain: "The schema protects each row.", checkpoint: { label: "Oversized answers are refused", cases: [{ dataset: "invalid", run: "summarizeDocuments", expect: [C("H2", "Failed: " + SCHEMA_ERR), C("D3", ANS_BRIEF.summary)] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Take back consent", start: "sample", predict: { question: "The meeting notes are unticked. How many requests are sent?", choices: ["1", "2", "0"], answer: "1" }, change: "Untick Share with AI for the meeting notes (C2).", ops: [setD("C2", false)], run: "summarizeDocuments", expected: "Only the brief is sent.", expect: [{ type: "requestCount", count: 1 }, C("H2", NOT_SHARED)], explain: "Consent is checked on every run." },
    { id: "e2", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. What does AI Exchange hold?", choices: ["Two waiting prompts", "One", "None"], answer: "Two waiting prompts" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "summarizeDocuments", expected: "Two rows wait in AI Exchange; no request.", expect: [{ type: "rowCount", sheet: "AI Exchange", rows: 3 }, { type: "requestCount", count: 0 }, { type: "log", includes: "2 waiting for a pasted answer" }], explain: "One prompt per document." },
    { id: "e3", title: "Send less", start: "sample", predict: { question: "maxChars becomes 200. What does the meeting row's Status add?", choices: ["first 200 characters only", "Failed", "Nothing"], answer: "first 200 characters only" }, change: "Change SUMMARY.maxChars to 200.", patches: [{ file: "Code.gs", find: "  maxChars: 6000,", replace: "  maxChars: 200," }], run: "summarizeDocuments", expected: "Status mentions the first 200 characters.", expect: [{ type: "cell", sheet: "Documents", a1: "H2", value: "Summarized: owner Dana Roy is not in the document; first 200 characters only" }], explain: "Shorter prompts cost less but may miss later actions." },
    { id: "e4", title: "One document fails", start: "sample", predict: { question: "Gemini answers 503 for the meeting notes only. What happens to the brief?", choices: ["It is still summarized", "It fails too", "The run stops"], answer: "It is still summarized" }, change: "Add a prepared 503 answer for the meeting notes.", ops: [{ op: "addFixture", fixture: aiError(M_MATCH, 503) }], run: "summarizeDocuments", expected: "Meeting: Failed; brief: Summarized; 1 failed.", expect: [{ type: "log", includes: "1 failed" }, C("D3", ANS_BRIEF.summary), { type: "cell", sheet: "Documents", a1: "H2", value: "Failed: Gemini answered 503 for Team meeting notes — 12 March: The model is overloaded. Please try again later." }], explain: "Isolation per document." },
    { id: "e5", title: "A changed document", start: "larger", predict: { question: "The meeting notes' fingerprint is cleared. How many documents are summarized now?", choices: ["4", "3", "6"], answer: "4" }, change: "Clear the meeting notes' Fingerprint (G2).", ops: [setD("G2", "")], run: "summarizeDocuments", expected: "Meeting, brief, handbook and renewal notes are summarized.", expect: [{ type: "log", includes: "Summarized 4 document(s), 0 unchanged" }], explain: "Clearing a fingerprint forces a new summary." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the summaries", objective: "Explain one run.", instructions: "Run Summarize shared documents, read Documents and the Requests tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Read the Status of row 2.", "Which row is not shared?"], verify: { answers: [{ q: "How many documents were sent to Gemini?", accept: ["2", "two"] }, { q: "Which owner was removed?", accept: ["Dana Roy", "dana roy"] }, { q: "Which document was not sent?", accept: ["Supplier contract draft", "the supplier contract", "supplier contract"] }] }, solution: { text: "2; Dana Roy; Supplier contract draft." }, explanation: "Consent and checks in action." },
    { id: "x2", kind: "modify", title: "Three key points", objective: "Tighten the schema.", instructions: "Allow at most 3 key points.", starter: { dataset: "sample", code: "solution" }, expected: "The request schema says maxItems 3 for keyPoints.", hints: ["SUMMARY.maxPoints.", "The schema reads it.", "3."], verify: { cases: [{ dataset: "sample", run: "summarizeDocuments", expect: [{ type: "request", payloadIncludes: "\"keyPoints\":{\"type\":\"array\",\"maxItems\":3" }, D_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxPoints: 5,", replace: "  maxPoints: 3," }] }, explanation: "Both answers already fit." },
    { id: "x3", kind: "build", title: "Count the actions", objective: "Read the results.", instructions: "Add actionItemCount(): after the sample run it logs 5 action item(s) in 2 document(s).", starter: { dataset: "sample", code: "solution" }, expected: "5 action item(s) in 2 document(s)", hints: ["Action items are column F (index 5).", "One item per line.", "split(\"\\n\")."], verify: { cases: [{ dataset: "sample", runs: ["summarizeDocuments", "actionItemCount"], expect: [{ type: "log", equals: "5 action item(s) in 2 document(s)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu: forget every fingerprint", replace: COUNT_FN + "\n\n/** Menu: forget every fingerprint" }] }, explanation: "The sheet is the dashboard." },
    { id: "x4", kind: "test", title: "Test invented dates", objective: "Protect the date check.", instructions: "Add a test: a due date of 2026-04-15 that is not in the text is removed. Verify runs your tests on the real code and on a version that only checks the date format.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["checkSummary(data([{ task: \"x\", owner: \"\", due: \"2026-04-15\" }]), text).", "Check .actions[0].due.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (out.due && (!/^\\d{4}-\\d{2}-\\d{2}$/.test(out.due) || text.indexOf(out.due) < 0)) {", replace: "    if (out.due && !/^\\d{4}-\\d{2}-\\d{2}$/.test(out.due)) {" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch invented dates" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"owner names match without letter case\"", replace: "    test_(\"a date that is not in the text is removed\", () => {\n      assertEqual_(checkSummary(data([{ task: \"x\", owner: \"\", due: \"2026-04-15\" }]), text).actions[0].due, \"\");\n    }),\n    test_(\"owner names match without letter case\"" }] }, explanation: "A well-formed date can still be invented." },
    { id: "x5", kind: "extend", title: "Too short to summarize", objective: "Save requests.", instructions: "Skip documents with fewer than 40 words: Status Skipped: too short to summarize, no request. Add minWords: 40 to SUMMARY.", starter: { dataset: "larger", code: "solution" }, expected: "Renewal notes are skipped.", hints: ["Count words with text.split(/\\s+/).", "Check before the fingerprint.", "Count it like a not-shared row."], verify: { cases: [{ dataset: "larger", run: "summarizeDocuments", expect: [C("H7", "Skipped: too short to summarize"), { type: "requestCount", count: 2 }] }] }, solution: { patches: SHORT_PATCH }, explanation: "A two-line note does not need a summary." },
  ],
  investigations: [
    { id: "d1", title: "Seven key points", scenario: "The meeting notes show Failed this morning, while the brief was summarized.", start: "invalid", expected: "Meeting notes: Summarized", actual: "Failed: " + SCHEMA_ERR, symptoms: ["The Requests tab shows a 200 answer", "Only one row failed", "The message mentions keyPoints"], objective: "Decide what to do with an answer that breaks the schema.", hints: ["Count the key points in the answer.", "What is maxPoints?", "Is the code wrong, or the answer?"], cause: { question: "What is the cause?", options: ["The model returned seven key points; the schema refused them, and that row kept its old values", "The document is too long", "The key is wrong", "The brief caused it"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: "https://generativelanguage.googleapis.com/v1beta/interactions", method: "POST", payloadIncludes: M_MATCH, set: { body: fxM.body } }] }, verify: { cases: [{ useCurrentState: true, run: "summarizeDocuments", expect: [{ type: "log", equals: LOG1 }, C("H2", OUT_M[7])] }] }, explanation: "Model answers vary: run again (here the prepared answer now fits). The schema made sure nothing oversized was written.", prevention: "Keep the schema strict and the limits in the prompt the same as in the schema." },
    { id: "d2", title: "The contract was sent", scenario: "After a change, the Requests tab shows a request for the supplier contract, although its box is not ticked.", start: "sample", patches: [{ file: "Code.gs", find: "  if (r[2] !== true) return", replace: "  if (r[2] === \"No\") return" }], expected: "Not shared: tick Share with AI to summarize", actual: "Failed: Address unavailable … (a request for the contract was made)", symptoms: ["Three requests instead of two", "The contract row is not Not shared", "Confidential text is in a request body"], objective: "Restore consent.", hints: ["What value does an unticked checkbox have?", "Look at the first line of summarizeRow_().", "Only true should mean yes."], cause: { question: "What is the cause?", options: ["The consent check only refuses the text No, so an unticked box (false) counts as consent", "The contract is shared in Drive", "The model asked for it", "The fingerprint is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "summarizeDocuments", expect: [C("H4", NOT_SHARED), { type: "requestCount", count: 2 }] }] }, explanation: "Consent must be an explicit yes; anything else is no.", prevention: "Keep the request-count test (Tests tab, t1)." },
    { id: "d3", title: "Summaries every day", scenario: "Token use is high: every run summarizes every shared document again, even ones nobody touched.", start: "larger", patches: [{ file: "Code.gs", find: "  if (fingerprint === r[6] && String(r[3]).trim()) return { count: \"unchanged\" };", replace: "  if (fingerprint === r[7] && String(r[3]).trim()) return { count: \"unchanged\" };" }], expected: "1 unchanged", actual: "Summarized 4 document(s), 0 unchanged", symptoms: ["The meeting notes are sent again", "Fingerprints are stored correctly", "Nothing in the documents changed"], objective: "Find why the fingerprint never matches.", hints: ["Where is the fingerprint written?", "Where is it read?", "Count the columns from 0."], cause: { question: "What is the cause?", options: ["The comparison reads column H (Status) instead of column G (Fingerprint)", "The documents changed", "promptId_() is random", "The cache expired"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "summarizeDocuments", expect: [{ type: "log", includes: "Summarized 3 document(s), 1 unchanged" }] }] }, explanation: "An off-by-one column turns a cache into a cost.", prevention: "Keep the run-twice test (Tests tab, t2)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is there a Share with AI box for each document?", options: ["People decide which documents may be sent to an AI service", "Gemini needs it", "It makes summaries shorter", "Docs requires it"], answer: 0, explain: "Explicit consent.", misconception: "Being able to open a document does not mean it may be shared.", codeRef: "h1", concept: "Consent" },
    { id: "q2", category: "concept", type: "mc", q: "Why is each document a separate request?", options: ["Documents are long, and one failure should not affect the others", "Gemini accepts one document a day", "It is cheaper than batching", "Apps Script requires it"], answer: 0, explain: "Isolation.", misconception: "Batching is not always best.", codeRef: "h4", concept: "Isolation" },
    { id: "q3", category: "method", type: "mc", q: "Which call reads a document's text?", options: ["DocumentApp.openById(id).getBody().getText()", "DriveApp.getText(id)", "DocumentApp.read(id)", "Docs.text(id)"], answer: 0, explain: "Open, body, text.", misconception: "DriveApp does not read Doc text.", codeRef: "h1", concept: "DocumentApp" },
    { id: "q4", category: "method", type: "mc", q: "What does DocumentApp.openById() do with a wrong ID?", options: ["Throws an exception, which the script turns into Failed for that row", "Returns null", "Creates a document", "Opens the last document"], answer: 0, explain: "Caught per row.", misconception: "It does not return null.", codeRef: "h1", concept: "Errors" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample runs twice. How many requests does the second run send?", answer: "0", accept: ["0", "none", "zero"], explain: "Fingerprints match.", misconception: "Not 2.", codeRef: "h1", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "An action has due \"next Friday\". What is written as its due date?", answer: "nothing", accept: ["nothing", "empty", "an empty string", "\"\""], explain: "Not yyyy-mm-dd.", misconception: "The script does not convert it.", codeRef: "h3", concept: "Verification" },
    { id: "q7", category: "debugging", type: "mc", q: "A row shows Failed: cannot open this document. What do you check first?", options: ["The Document ID and whether your account can open it", "The key", "The model", "maxChars"], answer: 0, explain: "openById failed.", misconception: "Gemini was never called.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does a failed row keep its previous summary?", options: ["Old but correct data is more useful than an empty cell", "It cannot be cleared", "The schema requires it", "To save tokens"], answer: 0, explain: "Fail safe.", misconception: "Clearing on failure loses work.", codeRef: "h4", concept: "Reliability" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the date check: /^\\d{4}-\\d{2}-\\d{__}$/", answer: "2", accept: ["2"], explain: "yyyy-mm-dd.", misconception: "Not 4.", codeRef: "h3", concept: "Regular expressions" },
    { id: "q10", category: "transfer", type: "short", q: "Which documents would you summarize, which fields would you ask for, and which would you check against the text?", answer: "For example weekly status reports: progress, blockers and next steps; check that every person and date appears in the report.", rubric: ["Names documents", "Lists fields", "Names a check"], explain: "Same pattern.", misconception: "Every generated field deserves a check.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI document summarizer", focus: "how consent, fingerprints and the owner and date checks work",
    planVars: { DOCS: "meeting notes in Google Docs listed in a sheet" },
    planTask: "I want a Google Apps Script that summarizes {{DOCS}} with the Gemini API, only for documents someone ticked, skipping unchanged ones, and checking owners and dates against the text.",
    modifyVars: { FEATURES: "A People sheet that owners must be in; a weekly digest Doc of all action items; a word-count limit per run" },
    modifyTask: "Add these features: {{FEATURES}}. Keep consent per document, fingerprints, failure isolation and the checks.",
    modifyTitle: "Grow the summarizer", modifyWhen: "When the team relies on the action lists.",
    symptom: "A document that is not ticked was sent",
    constraints: "Consent checkbox per document; read-only Docs access; one request per document; fingerprints; owner and date checks; key in Script Properties; never change the documents",
  }),
  tests: [
    { id: "t1", name: "The sample is summarized with consent", kind: "local", dataset: "sample", run: "summarizeDocuments", expect: [D_CHECK, { type: "requestCount", count: 2 }, { type: "log", equals: LOG1 }], explain: "Two sent, one not." },
    { id: "t2", name: "A second run sends nothing", kind: "local", dataset: "sample", runs: ["summarizeDocuments", "summarizeDocuments"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 2 }], explain: "Fingerprints." },
    { id: "t3", name: "The key is a header, not in the log", kind: "local", dataset: "sample", run: "summarizeDocuments", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "Team meeting, 12 March 2026" }, { type: "log", notIncludes: KEY }], explain: "Secrets." },
    { id: "t4", name: "One bad answer fails one row", kind: "local", dataset: "invalid", run: "summarizeDocuments", expect: [C("H2", "Failed: " + SCHEMA_ERR), C("D3", ANS_BRIEF.summary), { type: "log", includes: "1 failed" }], explain: "Isolation." },
    { id: "t5", name: "Larger: unchanged, wrong ID and a long document", kind: "local", dataset: "larger", run: "summarizeDocuments", expect: [{ type: "log", includes: "Summarized 3 document(s), 1 unchanged, 1 not shared, 1 failed" }, C("H5", "Failed: cannot open this document"), C("H6", "Summarized: first 6000 characters only"), C("D2", "(last week's summary)")], explain: "Each row on its own." },
    { id: "t6", name: "Forgetting fingerprints sends again", kind: "local", dataset: "sample", runs: ["summarizeDocuments", "summarizeAllAgain", "summarizeDocuments"], expect: [{ type: "requestCount", count: 4 }], explain: "A manual refresh." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupSummarizer", "onOpen"], expect: [{ type: "menu", name: "AI Summaries", items: MENU }, { type: "cell", sheet: "Documents", a1: "B2", value: "Practice meeting notes" }], explain: "Setup never stores a key." },
    { id: "t9", name: "Real documents", kind: "manual", manual: "In a test spreadsheet run setupSummarizer and allow access; it creates a practice Doc. Without a key, run summarizeDocuments and use AI Exchange; with your own key and a current GEMINI_MODEL, run it again after summarizeAllAgain. Open the practice Doc: it is unchanged. Only tick Share with AI for documents you are allowed to send.", explain: "Checked with real Docs." },
  ],
  extension: {
    title: "A weekly action digest",
    brief: "Collect the action items from every summarized document into a Google Doc each Monday, grouped by owner, with a link to each source document.",
    requirements: ["Only Summarized rows are included.", "Owners without a name go under 'Unassigned'.", "One digest per week; running twice does not create a second."],
    acceptance: ["The sample digest lists Ana Silva, Ben Okafor, Keiko Tanaka and Unassigned.", "Each line links to its document.", "All existing tests pass."],
    hints: ["Split column F by lines.", "DocumentApp.create() and Text.setLinkUrl().", "Store the week and Doc ID in Script Properties."],
  },
  reflection: ["Which documents do people skim and forget?", "Which of them must never leave your organization?", "Which fields would you trust without checking?", "How would you tell people a summary is AI-generated?", "Who owns an action item the summary got wrong?"],
  reliability: {
    runTwice: "Each document's text fingerprint is stored; unchanged documents are skipped, so a second run sends nothing. Forget fingerprints forces new summaries.",
    missingData: "Rows without an ID are ignored; unticked rows are never opened; empty documents and wrong IDs get a Failed status; long documents are shortened and the Status says so.",
    serviceFails: "Each document is handled separately: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that row Failed and keeps its previous summary.",
    permissions: "The current spreadsheet, Google Docs (to open the listed documents; nothing is edited) and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Writes columns B–H of Documents and AI Exchange in paste mode. Setup creates one practice Doc. Sends the text of ticked documents to the AI service you use.",
    recovery: "Fix the ID, consent or key and run again; failed rows are retried on the next run because their fingerprint was not updated.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupSummarizer() for a practice Doc, or put your own Document IDs (from each Doc's address) in column A and tick Share with AI only where allowed.",
    run: "summarizeDocuments (or AI Summaries → Summarize shared documents after reloading).",
    verify: "Ticked rows get a summary, key points, action items and a Status; unticked rows say Not shared; a second run summarizes 0 documents.",
    reset: "Clear columns D–H of Documents, delete AI Exchange and the practice Doc, and remove your key from Script Properties when done.",
    resourceIds: "Document IDs in column A of Documents (the long ID in each Doc's address).",
    permissions: ["See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads the listed documents (Setup creates one practice Doc)."],
  }),
  recording: {
    hook: "In this lesson we'll summarize Google Docs with Gemini, but only the ones people agree to share, and we'll check every owner and date the AI writes.",
    objectives: ["Consent per document", "Fingerprints", "Checking owners and dates", "Isolation"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Unread notes.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The list", show: "Documents.", click: "Run tab → Documents", type: "", highlight: "h1", explain: "One row is not shared.", expected: "The sheet.", action: { tab: "run", sheet: "Documents" } },
      { title: "Summarize", show: "Run tab.", click: "Function menu → Summarize shared documents → Run", type: "", highlight: "h3", explain: "Dana Roy removed.", expected: "Summaries.", action: { tab: "run", run: "summarizeDocuments", sheet: "Documents" } },
      { title: "Consent", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Only a ticked box.", expected: "summarizeRow_ highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Checks", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Owners and dates from the text.", expected: "checkSummary highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "One fails", show: "Experiment 4.", click: "Experiments → One document fails", type: "", highlight: "h4", explain: "The other still works.", expected: "Failed for one row.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → The contract was sent", type: "", highlight: "h1", explain: "Consent must be a yes.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the summarizer", type: "", highlight: "", explain: "A weekly digest.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our summaries respect consent and stick to what the documents say. Next, we'll draft emails, and keep a person in charge of sending them.",
    optional: "Show the larger dataset: one unchanged document, one wrong ID and a long handbook.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupSummarizer, then summarizeDocuments.", "Open the practice Doc to confirm it did not change."],
  },
  publication: {
    title: "Google Apps Script + Gemini Tutorial — Summarize Google Docs Safely (Consent, Checks, No Repeats)",
    alt: "AI Summaries of Google Docs in a Sheet: Key Points and Checked Action Items",
    thumbnail: "A sheet with summaries next to Doc names and one row Not shared, text \"Only what you allow\".",
    chapters: ["Notes nobody reads", "Consent per document", "Reading Docs", "One schema", "Checking owners and dates", "Fingerprints", "Isolation", "Debug a consent bug", "Extend with AI"],
  },
  officialReferences: [
    { label: "DocumentApp", url: "https://developers.google.com/apps-script/reference/document/document-app" },
    { label: "Body", url: "https://developers.google.com/apps-script/reference/document/body" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Summary", "A short version of a document that keeps its main points."],
    ["Action item", "A task someone agreed to do, ideally with an owner and a due date."],
    ["Consent", "An explicit yes that some data may be sent somewhere."],
    ["Fingerprint", "A short value computed from a document's text to tell whether it changed."],
    ["Grounding check", "Checking generated details against the source text."],
    ["Truncation", "Sending only the first part of a long text."],
  ],
};
