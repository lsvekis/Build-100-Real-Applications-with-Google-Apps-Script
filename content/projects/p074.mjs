// Project 74 — AI Email Writing Assistant. Authored lesson content.
// Source code lives in collections/08-gemini-ai/project-074-ai-email-writing-assistant/.
import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/08-gemini-ai/project-074-ai-email-writing-assistant/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s74.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkEmail: S.checkEmail, createApprovedDrafts: S.createApprovedDrafts });
const STAGE3 = stubFunctions(SRC, { createApprovedDrafts: S.createApprovedDrafts });

const HEAD = ["ID", "To", "Name", "Purpose", "Key points", "Tone", "Subject", "Body", "Status", "Draft ID"];
const REQ = {
  maria: ["E-101", "maria.lopez@example.com", "Maria Lopez", "Thank her for speaking at the March workshop and ask for her slides", "Workshop on 12 March with 40 attendees; feedback score 4.8 out of 5; slides wanted for the shared folder by 2026-03-20", "Warm"],
  tom: ["E-102", "tom.becker@example.com", "Tom Becker", "Remind him that invoice INV-2207 is overdue", "Invoice INV-2207 for 1,250.00 dollars was due on 2026-03-01; pay at https://pay.example.com/inv-2207; ignore this if already paid", "Polite and firm"],
  priya: ["E-103", "priya.nair@example.com", "Priya Nair", "Confirm the new date for the quarterly review", "Moved from 18 March to 25 March at 10:00; same room; agenda unchanged", "Friendly"],
  sam: ["E-104", "sam at example dot com", "Sam Lee", "Invite him to the spring social", "Friday 27 March at 17:00 in the lobby", "Friendly"],
  lee: ["E-105", "lee.wong@example.com", "Lee Wong", "Welcome her to the events team", "Starts on 23 March; first task is the April newsletter", "Warm"],
  ana: ["E-107", "ana.costa@example.com", "Ana Costa", "Ask her to confirm the catering order", "Lunch for 40 people on 12 March; please reply by 2026-03-06", "Friendly"],
  noPurpose: ["E-108", "kim.park@example.com", "Kim Park", "", "Follow up", "Friendly"],
  noName: ["E-110", "volunteers@example.com", "", "Share the March newsletter with the volunteers", "Newsletter is in the shared folder; next meeting 30 March", "Friendly"],
};
const LEE_SUBJECT = "Welcome to the events team, Lee";
const LEE_BODY = "Hi Lee,\n\nWelcome to the events team! We are glad you start on 23 March. Your first task will be the April newsletter, and we will walk you through it in your first week.\n\nWarm regards,\nSam Rivera, Events team";
const fresh = (r) => r.concat(["", "", "", ""]);
const SHEET = [HEAD, fresh(REQ.maria), fresh(REQ.tom), fresh(REQ.priya), fresh(REQ.sam), REQ.lee.concat([LEE_SUBJECT, LEE_BODY, "Approved", ""])];

const A101 = { subject: "Thank you for a great workshop, Maria", body: "Hi Maria,\n\nThank you for speaking at our workshop on 12 March. The 40 attendees rated it 4.8 out of 5, and many asked for your slides.\n\nCould you send them by 2026-03-20 so we can add them to the shared folder?\n\nWarm regards,\nSam Rivera, Events team" };
const A102 = { subject: "Reminder: invoice INV-2207 is overdue", body: "Hi Tom,\n\nThis is a reminder that invoice INV-2207 for 1,250.00 dollars was due on 2026-03-01 and is now overdue. We would be grateful if you could arrange payment this week.\n\nYou can pay online at https://pay.example.com/inv-2207. If you have already paid, please ignore this message, and thank you.\n\nIf anything about the invoice is unclear, just reply to this email and we will help.\n\nBest regards,\nSam Rivera, Events team" };
const A103 = { subject: "Quarterly review moved to 25 March", body: "Hi Priya,\n\nA quick note to confirm that the quarterly review has moved from 18 March to 25 March at 10:00. It is in the same room and the agenda is unchanged. You can add it to your calendar here: https://calendar.example.com/review-25-march.\n\nSee you there,\n[Your name]" };
const A107 = { subject: "Please confirm the catering order", body: "Hi Ana,\n\nCould you confirm the catering order for lunch for 40 people on 12 March? Please reply by 2026-03-06, and copy catering@example.com so the kitchen sees it too.\n\nThank you,\nSam Rivera, Events team" };
const A110 = { subject: "The March newsletter is ready", body: "Hi everyone,\n\nThe March newsletter is now in the shared folder. Our next meeting is on 30 March.\n\nBest regards,\nSam Rivera, Events team" };
const M = { maria: ["Recipient name: Maria Lopez"], tom: ["Recipient name: Tom Becker"], priya: ["Recipient name: Priya Nair"], ana: ["Recipient name: Ana Costa"], vol: ["Purpose: Share the March newsletter"] };
const fx101 = ai(M.maria, A101, { input: 240 }), fx102 = ai(M.tom, A102, { input: 250 }), fx103 = ai(M.priya, A103, { input: 230 });
const fx107 = ai(M.ana, A107, { input: 230 }), fx110 = ai(M.vol, A110, { input: 220 });
const FIX = [fx101, fx102, fx103, fx107, fx110];
const tok = (...fs) => fs.reduce((n, f) => n + f.body.usage.total_tokens, 0);
const CHECK_103 = "Check: placeholder [Your name]; link not in the request: https://calendar.example.com/review-25-march";
const BAD_TO = "Failed: To is not an email address";
const AFTER = [HEAD,
  REQ.maria.concat([A101.subject, A101.body, "Ready for review", ""]),
  REQ.tom.concat([A102.subject, A102.body, "Ready for review", ""]),
  REQ.priya.concat([A103.subject, A103.body, CHECK_103, ""]),
  REQ.sam.concat(["", "", BAD_TO, ""]),
  SHEET[5]];
const LOG1 = "Wrote 3 email(s): 2 ready for review, 1 to check, 1 failed, 1 skipped (" + tok(fx101, fx102, fx103) + " tokens). Nothing was sent.";
const LOG2 = "Wrote 0 email(s): 0 ready for review, 0 to check, 1 failed, 4 skipped (0 tokens). Nothing was sent.";
const DLOG1 = "Created 1 Gmail draft(s), 0 already created. Nothing was sent: review and send them from Gmail Drafts.";
const LONG_SUBJECT = "Thank you so much for speaking at our March workshop, Maria, and could you please send your slides";
const SCHEMA_ERR = "The answer for E-101 does not follow the schema: answer.subject is longer than 78 characters.";
// Larger: one row already reviewed, one marked Rewrite, one approved with a draft, one approved without, two new and one without a name.
const LARGER = [HEAD,
  REQ.maria.concat([A101.subject, A101.body, "Ready for review", ""]),
  REQ.tom.concat(["Invoice INV-2207", "Hi Tom, pay now.", "Rewrite", ""]),
  REQ.lee.concat([LEE_SUBJECT, LEE_BODY, "Approved", "r-0042"]),
  ["E-106", "omar.haddad@example.com", "Omar Haddad", "Thank him for the venue tour", "Tour on 10 March; decision by 20 March", "Warm", "Thank you for the venue tour", "Hi Omar,\n\nThank you for showing us the venue on 10 March. We will let you know our decision by 20 March.\n\nWarm regards,\nSam Rivera, Events team", "Approved", ""],
  fresh(REQ.ana), fresh(REQ.noPurpose), fresh(REQ.noName)];
const LEE_DRAFT = { drafts: [{ id: "r-0042", to: "lee.wong@example.com", subject: LEE_SUBJECT, body: LEE_BODY, date: "2026-03-13T15:00:00Z" }] };

const ds = (label, sheets, http, gmail, props) => Object.assign({ label, sheets, http, gmail: gmail || {} }, props ? { props: { script: props } } : {});
const C = (a1, value) => ({ type: "cell", sheet: "Email Requests", a1, value });
const setE = (a1, value) => ({ op: "setCell", sheet: "Email Requests", a1, value });
const E_CHECK = { type: "sheetValues", sheet: "Email Requests", values: AFTER };
const MENU = ["Write email text→writeDrafts", "Create Gmail drafts for Approved rows→createApprovedDrafts"];
const REVIEW_FN = `/** Logs the IDs of the emails a person still has to read. */
function reviewQueue() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EMAIL.sheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => r[8] === "Ready for review" || String(r[8]).indexOf("Check:") === 0).map(r => r[0]);
  const text = ids.length + " email(s) to review: " + ids.join(", ");
  console.log(text);
  return text;
}`;
const LINK_TEST = "    test_(\"a link that is not in the request is reported\", () => {\n      assertEqual_(checkEmail(email(\"Hello\", \"See https://other.example.com/x.\"), source), [\"link not in the request: https://other.example.com/x\"]);\n    }),\n";
const TRACE = JSON.stringify([
  ["Email Requests row 2", "Status empty", "write text"],
  ["writeRow_", "To is an address; Purpose present", "request text without the address"],
  ["askGemini_", "one request per email", "subject and body"],
  ["checkEmail", "no placeholder, link or address added", "Ready for review"],
  ["Email Requests row 4", "[Your name] and a new link", "Check: …"],
  ["Email Requests row 5", "To is not an address", "Failed, no request"],
  ["createApprovedDrafts", "only row 6 is Approved", "one Gmail draft, nothing sent"],
]);

export default {
  number: 74,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 25,
  description: "An email writing assistant that keeps a person in charge. Short requests in a sheet (who, why, key points, tone) become a subject and body written by Gemini, checked for placeholders, links and addresses the request did not contain. A person reads and edits each email and sets Status to Approved; only then does a second step create one Gmail draft per approved row. Nothing is ever sent, the recipient's address is never sent to the AI service, and a failed draft is never retried automatically.",
  problem: "Routine emails (thank-yous, reminders, confirmations) take time to write well, and an AI that sends email on its own could send the wrong thing to the wrong person, or send it twice.",
  audience: "Teams that send many short, similar emails and want help writing them without giving up control.",
  value: "Good first drafts in seconds, with checks that catch invented links and template leftovers, and a clear review and approval step before anything reaches Gmail.",
  preview: "With the sample data five requests are listed. Three get new text: two are Ready for review and one needs a check, because the model left a [Your name] placeholder and added a calendar link nobody asked for. One request is refused before any request because its To is not an email address. The fifth was already approved, so Create Gmail drafts makes exactly one draft for it. Nothing is sent.",
  prerequisites: ["Project 71 (Gemini.gs and schemas).", "Project 31 (Gmail drafts), helpful."],
  services: ["Gemini API", "GmailApp", "UrlFetchApp", "SpreadsheetApp"],
  learningObjectives: [
    "Turn a short structured request into an email with a JSON schema for subject and body.",
    "Keep personal data out of prompts: send the name and the points, not the address.",
    "Check generated text for placeholders, links and addresses that the request did not contain.",
    "Separate writing, human approval and draft creation into different steps.",
    "Create each Gmail draft at most once with a Draft ID column and no automatic retry.",
    "Explain why an AI assistant should never send email on its own.",
  ],
  concepts: {
    js: [
      { name: "String.prototype.match() with /g", text: "Finds every placeholder, link or address in the text." },
      { name: "Regular expressions", text: "ADDRESS checks the To column; other patterns find links and placeholders." },
      { name: "try … catch", text: "One failed row never stops the others, and a failed draft is reported, not retried." },
      { name: "Returning instructions", text: "writeRow_() returns what to count and what to write; the loop does both." },
      { name: "Status as a workflow", text: "Empty → Ready for review / Check → Approved (a person) → Draft created." },
    ],
    services: [
      { name: "GmailApp.createDraft(recipient, subject, body)", text: "Creates a draft in your Drafts folder. It does not send anything." },
      { name: "GmailDraft.getId()", text: "The draft's ID, stored in the sheet so a second draft is never made." },
      { name: "Gemini Interactions API", text: "One request per email with a JSON schema for subject and body." },
    ],
    classes: [
      { name: "Email Requests row", text: "ID | To | Name | Purpose | Key points | Tone | Subject | Body | Status | Draft ID." },
      { name: "Email answer", text: "{ subject (≤ 78 characters), body (≤ 1200 characters) }." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Creates a draft only; sending stays a person's decision in Gmail.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "GmailDraft.getId()", returns: "String", params: "", text: "Stored in column J.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-draft#getId()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes Subject, Body and Status in one call.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "String.prototype.match(regexp)", returns: "Array or null", params: "RegExp", text: "With /g, every match; null when there is none.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match" },
      { name: "RegExp.prototype.test(text)", returns: "Boolean", params: "String", text: "Checks the To column.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test" },
    ],
    mistakes: [
      "Letting the script send the email as soon as the AI has written it.",
      "Sending recipients' addresses or other personal data to the AI service when a name is enough.",
      "Trusting links, prices or dates in generated text without comparing them with the request.",
      "Retrying a failed draft or send automatically, which can create duplicates.",
      "Overwriting an email that a person already reviewed or approved.",
    ],
    limitations: [
      "The checks catch placeholders, new links and new addresses; they cannot judge tone or whether every key point is covered. A person still reads each email.",
      "The address pattern accepts most valid addresses and refuses obvious mistakes; it does not prove an address exists.",
      "Drafts are plain text; formatting and attachments are not covered.",
      "In the lesson every answer is prepared in the documented response format; no model runs, and Gmail is simulated.",
    ],
  },
  requirements: [
    "writeDrafts(): for each row with an ID and a Status that is empty, Rewrite, Waiting or Failed, write Subject, Body and Status; leave other rows alone.",
    "A To that is not an email address, or an empty Purpose, fails the row without a request.",
    "The prompt holds the name, purpose, key points and tone, never the address.",
    "Placeholders, links and addresses that the request does not contain set Status to Check: with the reasons.",
    "createApprovedDrafts(): one Gmail draft per row whose Status is Approved and whose Draft ID is empty; write Draft created and the ID; never send; never retry.",
  ],
  entry: "writeDrafts",
  functions: [
    { name: "writeDrafts", label: "Write email text", file: "Code.gs" },
    { name: "createApprovedDrafts", label: "Create Gmail drafts for Approved rows", file: "Code.gs" },
    { name: "onOpen", label: "Add the AI Email menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupEmailAssistant", label: "Create the sheet with a practice request", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Requests, checks, approval and drafts" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Project 71)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests, no Gmail)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheet with one practice request to you" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (including Gmail) and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Email Requests",
  outputSheet: "Email Requests",
  datasets: {
    sample: ds("Sample (three new requests, one bad address, one approved)", { "Email Requests": SHEET }, FIX, {}, AI_PROPS),
    larger: ds("Larger (reviewed, Rewrite, approved with and without a draft, new rows, missing fields)", { "Email Requests": LARGER }, FIX, LEE_DRAFT, AI_PROPS),
    invalid: ds("Invalid (the subject for E-101 is too long)", { "Email Requests": SHEET }, [ai(M.maria, { subject: LONG_SUBJECT, body: A101.body }, { input: 240, note: "Prepared Gemini answer with a subject that is too long (written for the lesson)" }), fx102, fx103], {}, AI_PROPS),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Email Requests after writeDrafts", dataset: "sample", run: "writeDrafts", table: AFTER, expect: [E_CHECK] },
    { label: "Execution log of writeDrafts", dataset: "sample", run: "writeDrafts", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Email Requests (ID | To | Name | Purpose | Key points | Tone | Subject | Body | Status | Draft ID)"],
    values: [{ key: "maxSubject", value: "78", note: "EMAIL: subject length allowed" }, { key: "maxBody", value: "1200", note: "EMAIL: body length allowed" }, { key: "signature", value: "Sam Rivera, Events team", note: "EMAIL: also written in the instructions" }, { key: "instructions", value: "4 lines", note: "EMAIL: the editable prompt" }],
    scriptProperties: [{ key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [],
    api: "Gemini Interactions API with a JSON schema; prepared answers in the lesson. Gmail drafts only.",
  },
  architecture: {
    stages: [
      { id: "select", label: "Pick rows that need text", kind: "data", highlight: "h5", input: "Email Requests", output: "New, Rewrite, Waiting or Failed rows", methods: ["Range.getValues()"], text: "Reviewed and approved rows are never overwritten.", errors: "" },
      { id: "validate", label: "Check the request", kind: "process", highlight: "h1", input: "To, Purpose", output: "Request text without the address", methods: ["RegExp.prototype.test()"], text: "Bad rows fail before any request.", errors: BAD_TO },
      { id: "ask", label: "Write the email", kind: "process", highlight: "h1", input: "Name, purpose, points, tone", output: "{ subject, body }", methods: ["UrlFetchApp.fetch()"], text: "One request per email.", errors: "is longer than 78 characters" },
      { id: "check", label: "Check the text", kind: "process", highlight: "h3", input: "Subject and body", output: "Issues", methods: ["String.prototype.match()"], text: "Placeholders, new links and new addresses.", errors: "" },
      { id: "review", label: "A person approves", kind: "output", highlight: "h4", input: "Ready for review rows", output: "Approved rows", methods: [], text: "Edit the text, then set Status to Approved.", errors: "" },
      { id: "draft", label: "Create drafts", kind: "output", highlight: "h4", input: "Approved rows without a Draft ID", output: "Gmail drafts", methods: ["GmailApp.createDraft()"], text: "Once per row, never sent.", errors: "Draft not created" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Check the request, send no address", file: "Code.gs", start: "function writeRow_(id, r) {", end: "    const answer = askGemini_(buildPrompt_(EMAIL.instructions, request), emailSchema(), id);",
      explain: "Before anything is sent, the To column must look like an email address and the Purpose must not be empty. The request text holds the recipient's name, the purpose, the key points and the tone, but not the address: Gemini does not need it to write the email.",
      why: "Every field you leave out of a prompt is a field that cannot leak. The address is only needed later, by Gmail.",
      input: "sam at example dot com", output: BAD_TO,
      methods: ["RegExp.prototype.test()"], concepts: ["validation", "data minimization"],
      risks: "Adding the address to the request text shares personal data for no benefit (Experiment 2 shows what is sent).",
      modify: "Refuse rows without a name (Exercise 5)." },
    { id: "h2", title: "Subject and body in one schema", file: "Code.gs", start: "function emailSchema() {", end: "      body: { type: \"string\", maxLength: EMAIL.maxBody },",
      explain: "The answer must be an object with a subject of at most 78 characters and a body of at most 1200 characters. Anything else is refused by schemaProblems_() in Gemini.gs and the row fails with the reason.",
      why: "A fixed shape goes straight into two columns, and the limits keep emails short.",
      input: "A 98-character subject", output: "answer.subject is longer than 78 characters",
      methods: ["schemaProblems_() in Gemini.gs"], concepts: ["structured output"],
      risks: "Without limits a model may return a long letter where a note was asked for.",
      modify: "A shorter subject limit (Exercise 2)." },
    { id: "h3", title: "Nothing new: placeholders, links and addresses", file: "Code.gs", start: "function checkEmail(data, source) {", end: "    if (source.indexOf(a) < 0) issues.push(\"address not in the request: \" + a);",
      explain: "The subject and body are searched for template leftovers such as [Your name] or {{name}}, for links and for email addresses. A link or address that does not appear in the purpose or key points is reported, because the request never asked for it.",
      why: "A wrong payment link or an extra address in an email is a real risk. Comparing with the request is simple and catches the most harmful additions.",
      input: "[Your name] and a calendar link", output: CHECK_103,
      methods: ["String.prototype.match()", "String.prototype.indexOf()"], concepts: ["grounding", "verification"],
      risks: "Removing the link check lets an invented link reach a draft (Exercise 4).",
      modify: "Also flag prices that are not in the request." },
    { id: "h4", title: "Approved rows become drafts, once", file: "Code.gs", start: "function createApprovedDrafts() {", end: "      sh.getRange(i + 2, 9).setValue(\"Draft not created: \" + e.message + \". Check Gmail Drafts, then set Approved again.\");",
      explain: "Only rows a person set to Approved are used, and only when the Draft ID column is empty. The draft's ID is written straight away. If createDraft() fails, the row says so and is not tried again on its own: the person checks Gmail Drafts first and approves again.",
      why: "Creating a draft or sending an email is a side effect. Running twice must not make two, and an error does not prove that nothing happened.",
      input: "One Approved row", output: DLOG1,
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()"], concepts: ["human in the loop", "idempotency"],
      risks: "Dropping the Draft ID check creates a second draft on every run (Investigation 3).",
      modify: "Write the approver's email address into a new column." },
    { id: "h5", title: "Leave reviewed rows alone", file: "Code.gs", start: "function needsText_(status) {", end: "  return status === \"\" || status === \"Rewrite\" || status.indexOf(\"Waiting\") === 0 || status.indexOf(\"Failed:\") === 0;",
      explain: "Only rows with an empty Status, Rewrite, a waiting pasted answer or a failure get new text. Rows that are ready, being checked, approved or drafted are skipped, so a second run never replaces text a person has read or edited.",
      why: "People edit the Body before they approve it. Overwriting their work would waste it, and could change an approved email.",
      input: "Statuses after the sample run", output: LOG2,
      methods: ["String.prototype.indexOf()"], concepts: ["workflow state", "idempotency"],
      risks: "Treating Check: rows as new would replace them silently on every run.",
      modify: "Add a Rejected status that is skipped forever." },
  ],
  buildSteps: [
    { title: "Look at the requests", action: "Open Email Requests.", control: "Data tab", data: "Five requests; one has a broken address; one is already approved.", expected: "Which row is already approved?", explain: "E-105", checkpoint: { label: "The requests are loaded", noCode: true, expect: [C("I6", "Approved")] } },
    { title: "Write one email", action: "Write writeRow_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Three emails written; E-104 fails without a request.", explain: "Validate, ask, write.", checkpoint: { label: "Emails are written for valid rows", cases: [{ dataset: "sample", run: "writeDrafts", expect: [C("G2", A101.subject), C("I5", BAD_TO), { type: "requestCount", count: 3 }] }] } },
    { title: "Check the text", action: "Write checkEmail(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "E-103 needs a check.", explain: "Nothing the request did not contain.", checkpoint: { label: "Placeholders and new links are reported", cases: [{ dataset: "sample", run: "writeDrafts", expect: [E_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Create approved drafts", action: "Write createApprovedDrafts(). Click Check Step.", control: "Check Step", code: "@solution", expected: "One draft for E-105; nothing sent.", explain: "A person approved it; the script only drafts.", checkpoint: { label: "One draft per approved row", cases: [{ dataset: "sample", run: "createApprovedDrafts", expect: [{ type: "draftCount", count: 1 }, { type: "draft", to: "lee.wong@example.com", subject: LEE_SUBJECT }, C("I6", "Draft created"), { type: "noSend" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Approve another email", start: "sample", predict: { question: "E-101 is written and approved. How many drafts does Create Gmail drafts make?", choices: ["2", "1", "0"], answer: "2" }, change: "Put the E-101 email into Subject and Body and set its Status to Approved.", ops: [setE("G2", A101.subject), setE("H2", A101.body), setE("I2", "Approved")], run: "createApprovedDrafts", expected: "Drafts for Maria Lopez and Lee Wong.", expect: [{ type: "draftCount", count: 2 }, { type: "draft", to: "maria.lopez@example.com", subject: A101.subject }, { type: "noSend" }], explain: "Approval is the only way in." },
    { id: "e2", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. What does AI Exchange hold?", choices: ["Three waiting prompts", "Four", "None"], answer: "Three waiting prompts" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "writeDrafts", expected: "Three prompts wait in AI Exchange; none contains an address.", expect: [{ type: "rowCount", sheet: "AI Exchange", rows: 4 }, { type: "requestCount", count: 0 }, { type: "log", includes: "3 waiting for a pasted answer" }], explain: "Read a prompt: the name is there, the address is not." },
    { id: "e3", title: "Already drafted", start: "sample", predict: { question: "E-105 already has a Draft ID. How many drafts are created?", choices: ["0", "1", "2"], answer: "0" }, change: "Type r-0050 in E-105's Draft ID (J6).", ops: [setE("J6", "r-0050")], run: "createApprovedDrafts", expected: "No new draft; 1 already created.", expect: [{ type: "log", includes: "Created 0 Gmail draft(s), 1 already created" }, { type: "draftCount", count: 0 }], explain: "The Draft ID makes the step safe to run again." },
    { id: "e4", title: "Gemini is overloaded", start: "sample", predict: { question: "Gemini answers 503 for E-101 every time. How many requests are made in total?", choices: ["4", "3", "6"], answer: "4" }, change: "Add a prepared 503 answer for E-101.", ops: [{ op: "addFixture", fixture: aiError(M.maria, 503) }], run: "writeDrafts", expected: "E-101 is tried twice and fails; the others are written.", expect: [{ type: "requestCount", count: 4 }, C("I2", "Failed: Gemini answered 503 for E-101: The model is overloaded. Please try again later."), { type: "log", includes: "2 failed" }], explain: "Asking again is safe for a request that changes nothing; it is not safe for creating drafts." },
    { id: "e5", title: "Shorter emails", start: "sample", predict: { question: "maxBody becomes 300. What happens to E-102's 431-character body?", choices: ["The row fails the schema", "It is cut to 300", "Nothing"], answer: "The row fails the schema" }, change: "Change EMAIL.maxBody to 300.", patches: [{ file: "Code.gs", find: "  maxBody: 1200,", replace: "  maxBody: 300," }], run: "writeDrafts", expected: "E-102: Failed: … answer.body is longer than 300 characters.", expect: [C("I3", "Failed: The answer for E-102 does not follow the schema: answer.body is longer than 300 characters.")], explain: "Limits are checked, not trusted: the request asked for 300 and the answer must prove it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain what happened.", instructions: "Run Write email text, read Email Requests, the Requests tab and the Gmail tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Which Status starts with Check?", "Look at the Gmail tab's sent list."], verify: { answers: [{ q: "How many requests were sent to Gemini?", accept: ["3", "three"] }, { q: "Which request needs a check?", accept: ["E-103", "e-103"] }, { q: "How many emails were sent?", accept: ["0", "none", "zero"] }] }, solution: { text: "3; E-103; 0." }, explanation: "Writing text never sends anything." },
    { id: "x2", kind: "modify", title: "Shorter subjects", objective: "Tighten the schema.", instructions: "Allow at most 60 characters in a subject.", starter: { dataset: "sample", code: "solution" }, expected: "The request schema says maxLength 60 for subject.", hints: ["EMAIL.maxSubject.", "The schema reads it.", "60."], verify: { cases: [{ dataset: "sample", run: "writeDrafts", expect: [{ type: "request", payloadIncludes: "\"subject\":{\"type\":\"string\",\"maxLength\":60}" }, E_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxSubject: 78,", replace: "  maxSubject: 60," }] }, explanation: "All three subjects already fit." },
    { id: "x3", kind: "build", title: "The review queue", objective: "Help the reviewer.", instructions: "Add reviewQueue(): after the sample run it logs 3 email(s) to review: E-101, E-102, E-103 (Ready for review or Check: rows).", starter: { dataset: "sample", code: "solution" }, expected: "3 email(s) to review: E-101, E-102, E-103", hints: ["Status is column I (index 8).", "indexOf(\"Check:\") === 0.", "join(\", \")."], verify: { cases: [{ dataset: "sample", runs: ["writeDrafts", "reviewQueue"], expect: [{ type: "log", equals: "3 email(s) to review: E-101, E-102, E-103" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu: create one Gmail draft", replace: REVIEW_FN + "\n\n/** Menu: create one Gmail draft" }] }, explanation: "The sheet is the review list." },
    { id: "x4", kind: "test", title: "Test the link check", objective: "Protect the most important check.", instructions: "Add a test: a link that is not in the request is reported. Verify runs your tests on the real code and on a version that only reports links that do not start with http.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["checkEmail(email(\"Hello\", \"See https://other.example.com/x.\"), source).", "The trailing full stop is removed.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (source.indexOf(u) < 0) issues.push(\"link not in the request: \" + u);", replace: "    if (!/^https?:/.test(u)) issues.push(\"link not in the request: \" + u);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch invented links" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a new address is not a valid To\"", replace: LINK_TEST + "    test_(\"a new address is not a valid To\"" }] }, explanation: "A wrong payment link is the costliest mistake an email can make." },
    { id: "x5", kind: "extend", title: "A name is required", objective: "Refuse incomplete requests early.", instructions: "Fail rows with an empty Name before any request: Status Failed: Name is empty.", starter: { dataset: "larger", code: "solution" }, expected: "E-110 fails; two requests instead of three.", hints: ["name is already read in writeRow_().", "Check it after Purpose.", "Return count failed with empty Subject and Body."], verify: { cases: [{ dataset: "larger", run: "writeDrafts", expect: [C("I8", "Failed: Name is empty"), { type: "requestCount", count: 2 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!purpose) return { count: \"failed\", write: [\"\", \"\", \"Failed: Purpose is empty\"] };", replace: "  if (!purpose) return { count: \"failed\", write: [\"\", \"\", \"Failed: Purpose is empty\"] };\n  if (!name) return { count: \"failed\", write: [\"\", \"\", \"Failed: Name is empty\"] };" }] }, explanation: "A greeting without a name is a sign the request is incomplete." },
  ],
  investigations: [
    { id: "d1", title: "A subject that is too long", scenario: "E-101 shows Failed this morning, while E-102 and E-103 were written.", start: "invalid", expected: "E-101: Ready for review", actual: "Failed: " + SCHEMA_ERR, symptoms: ["The Requests tab shows a 200 answer", "Only one row failed", "The message mentions subject"], objective: "Decide what to do with an answer that breaks the schema.", hints: ["Count the subject's characters.", "What is maxSubject?", "Is the code wrong, or the answer?"], cause: { question: "What is the cause?", options: ["The model wrote a 98-character subject; the schema refused it and nothing was written", "The address is wrong", "The key is wrong", "E-102 caused it"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: "https://generativelanguage.googleapis.com/v1beta/interactions", method: "POST", payloadIncludes: M.maria, set: { body: fx101.body } }] }, verify: { cases: [{ useCurrentState: true, run: "writeDrafts", expect: [{ type: "log", equals: LOG1 }, C("I2", "Ready for review")] }] }, explanation: "Model answers vary: run again (here the prepared answer now fits). Failed rows get new text on the next run.", prevention: "Keep limits in the schema and state them in the instructions too." },
    { id: "d2", title: "An email was sent", scenario: "After a change, Create Gmail drafts reports a failure for E-105, but Lee Wong says she already received the email.", start: "sample", patches: [{ file: "Code.gs", find: "      const draft = GmailApp.createDraft(String(r[1]).trim(), r[6], r[7]);", replace: "      const draft = GmailApp.sendEmail(String(r[1]).trim(), r[6], r[7]);" }], expected: "Draft created; nothing sent", actual: "Draft not created: draft.getId is not a function … (and 1 message sent, simulated)", symptoms: ["The Gmail tab shows a simulated sent message", "No draft exists", "The Status says Draft not created"], objective: "Restore the draft-only rule and see why there is no automatic retry.", hints: ["Which GmailApp method is called?", "What does it return?", "What would a retry have done?"], cause: { question: "What is the cause?", options: ["sendEmail() sends at once and returns no draft, so the error came after the email had already gone", "The address is wrong", "Gmail is down", "The row was not approved"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createApprovedDrafts", expect: [{ type: "noSend" }, { type: "draftCount", count: 1 }, C("I6", "Draft created")] }] }, explanation: "An error after a side effect does not mean nothing happened. That is why the script never retries a draft or a send on its own.", prevention: "Only call createDraft(); review sends in Gmail." },
    { id: "d3", title: "Two drafts for Lee", scenario: "Lee Wong's welcome email appears twice in Gmail Drafts after Create Gmail drafts ran again.", start: "larger", patches: [{ file: "Code.gs", find: "    if (String(r[9]).trim()) {\n      counts.already++;\n      return;\n    }\n", replace: "" }], expected: "Created 1 Gmail draft(s), 1 already created", actual: "Created 2 Gmail draft(s), 0 already created", symptoms: ["E-105 already had Draft ID r-0042", "A second draft to lee.wong@example.com exists", "Its Draft ID changed"], objective: "Find why an approved row is drafted again.", hints: ["Which column records a draft?", "Where is it read?", "What should happen when it is filled?"], cause: { question: "What is the cause?", options: ["The Draft ID check was removed, so every Approved row is drafted on every run", "Gmail copies drafts", "The Status was wrong", "The model wrote it twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "createApprovedDrafts", expect: [{ type: "log", includes: "Created 1 Gmail draft(s), 1 already created" }, { type: "draftCount", to: "lee.wong@example.com", count: 1 }] }] }, explanation: "A side effect needs a record that it happened, checked before it happens again.", prevention: "Write the ID right after the side effect and check it first." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script create drafts instead of sending emails?", options: ["A person reads, edits and sends each email; the script never sends on its own", "Gmail cannot send from Apps Script", "Drafts are cheaper", "Gemini requires it"], answer: 0, explain: "Human in the loop.", misconception: "Apps Script can send email; this application chooses not to.", codeRef: "h4", concept: "Human in the loop" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the recipient's address not in the prompt?", options: ["The model does not need it to write the email, so it is not shared", "Gemini refuses addresses", "It would break the schema", "Addresses are too long"], answer: 0, explain: "Data minimization.", misconception: "Send only what the task needs.", codeRef: "h1", concept: "Privacy" },
    { id: "q3", category: "method", type: "mc", q: "What does GmailApp.createDraft(to, subject, body) do?", options: ["Creates a draft in Gmail Drafts without sending it", "Sends the email", "Schedules the email", "Opens Gmail"], answer: 0, explain: "Draft only.", misconception: "A draft is not sent until someone sends it.", codeRef: "h4", concept: "GmailApp" },
    { id: "q4", category: "method", type: "mc", q: "What does \"a b\".match(/x/g) return?", options: ["null", "[]", "\"\"", "false"], answer: 0, explain: "No match gives null, hence the || [].", misconception: "It is not an empty array.", codeRef: "h3", concept: "String.match" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample runs Write email text twice. How many requests does the second run send?", answer: "0", accept: ["0", "none", "zero"], explain: "Written rows are skipped; E-104 fails before a request.", misconception: "Failed rows are tried again, but E-104 never reaches Gemini.", codeRef: "h5", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "A body contains {{first_name}}. What does its Status start with?", answer: "Check:", accept: ["Check:", "Check", "check"], explain: "A template tag is a placeholder.", misconception: "It is not Ready for review.", codeRef: "h3", concept: "Verification" },
    { id: "q7", category: "debugging", type: "mc", q: "createDraft() failed for a row. Why is it not retried automatically?", options: ["A draft may exist even when an error came back; a person checks first", "Retries are not allowed in Apps Script", "The quota is gone", "The row is deleted"], answer: 0, explain: "Unknown side effect.", misconception: "Retrying side effects can duplicate them.", codeRef: "h4", concept: "Retries" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are writing the text and creating drafts two separate menu items?", options: ["A person must review and approve between them", "Apps Script cannot do both", "To use two keys", "Gmail requires a delay"], answer: 0, explain: "Approval step.", misconception: "Automation does not mean no review.", codeRef: "h4", concept: "Workflow" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check so only approved rows become drafts: if (String(r[8]).trim() !== \"____\") return;", answer: "Approved", accept: ["Approved"], explain: "Exact text.", misconception: "Not Ready for review.", codeRef: "h4", concept: "Workflow state" },
    { id: "q10", category: "transfer", type: "short", q: "Which emails would you draft this way, what would you check in the text, and who would approve them?", answer: "For example renewal reminders: check that the price and renewal date match the account sheet and that there is no placeholder; the account manager approves.", rubric: ["Names emails", "Names a check", "Names an approver"], explain: "Same pattern.", misconception: "Every generated email deserves a reader.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI email writing assistant", focus: "how the checks, the approval step and the Draft ID column work",
    planVars: { EMAILS: "thank-you notes, reminders and confirmations listed in a sheet" },
    planTask: "I want a Google Apps Script that writes {{EMAILS}} with the Gemini API, checks the text, waits for a person to approve each one and then creates Gmail drafts, never sending.",
    modifyVars: { FEATURES: "A price check against the request; an Approved by column; a Rejected status" },
    modifyTask: "Add these features: {{FEATURES}}. Keep drafts only, one draft per row, no automatic retries and no addresses in prompts.",
    modifyTitle: "Grow the assistant", modifyWhen: "When more people use it.",
    symptom: "An approved row was drafted twice",
    constraints: "Drafts only, never send; approval by a person; Draft ID column; no retries of drafts; no addresses in prompts; key in Script Properties",
  }),
  tests: [
    { id: "t1", name: "The sample is written and checked", kind: "local", dataset: "sample", run: "writeDrafts", expect: [E_CHECK, { type: "requestCount", count: 3 }, { type: "log", equals: LOG1 }, { type: "noSend" }], explain: "Three requests, one check, one failure." },
    { id: "t2", name: "A second run sends nothing", kind: "local", dataset: "sample", runs: ["writeDrafts", "writeDrafts"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 3 }], explain: "Written rows are skipped." },
    { id: "t3", name: "The key is a header; no address is sent", kind: "local", dataset: "sample", run: "writeDrafts", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "Recipient name: Maria Lopez" }, { type: "log", notIncludes: KEY }, { type: "draftCount", count: 0 }], explain: "Secrets and privacy." },
    { id: "t4", name: "One bad answer fails one row", kind: "local", dataset: "invalid", run: "writeDrafts", expect: [C("I2", "Failed: " + SCHEMA_ERR), C("G3", A102.subject), { type: "log", includes: "2 failed" }], explain: "Isolation." },
    { id: "t5", name: "Larger: reviewed rows are kept", kind: "local", dataset: "larger", run: "writeDrafts", expect: [{ type: "log", includes: "Wrote 3 email(s): 2 ready for review, 1 to check, 1 failed, 3 skipped" }, C("H3", A102.body), C("I6", "Check: address not in the request: catering@example.com"), C("I7", "Failed: Purpose is empty"), C("H2", A101.body)], explain: "Rewrite gets new text; reviewed and approved rows do not." },
    { id: "t6", name: "Drafts are created once", kind: "local", dataset: "larger", runs: ["createApprovedDrafts", "createApprovedDrafts"], expect: [{ type: "log", includes: "Created 0 Gmail draft(s), 1 already created" }, { type: "draftCount", count: 2 }, { type: "noSend" }], explain: "Draft IDs." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupEmailAssistant", "onOpen"], expect: [{ type: "menu", name: "AI Email", items: MENU }, { type: "cell", sheet: "Email Requests", a1: "A2", value: "E-001" }], explain: "Setup never approves anything." },
    { id: "t9", name: "Real drafts", kind: "manual", manual: "In a test spreadsheet run setupEmailAssistant and allow access; the practice request is addressed to you. Without a key, run writeDrafts and use AI Exchange; with your own key and a current GEMINI_MODEL, run it again after setting Status to Rewrite. Read the email, set Status to Approved and run createApprovedDrafts: one draft appears in Gmail Drafts and nothing is sent. Run it again: no second draft.", explain: "Checked with real Gmail." },
  ],
  extension: {
    title: "Approved by and Rejected",
    brief: "Record who approved each email and when, and let reviewers reject an email so it is never rewritten or drafted.",
    requirements: ["An Approved by column holds the reviewer's address, written by an onEdit trigger when Status becomes Approved.", "Rejected rows are skipped by both steps.", "Draft creation refuses rows without Approved by."],
    acceptance: ["Approving E-101 fills Approved by.", "A Rejected row stays unchanged after both menu items.", "All existing tests pass."],
    hints: ["An installable onEdit trigger can read the editor's address.", "Add Rejected to needsText_().", "Check the new column in createApprovedDrafts()."],
  },
  reflection: ["Which emails do you write again and again?", "Which details must never be invented in them?", "Who should approve them?", "What would you tell recipients about AI help, if anything?", "What happens in your team when an email goes out twice?"],
  reliability: {
    runTwice: "Write email text skips rows that already have text in review, approved or drafted, so a second run sends no requests. Create Gmail drafts skips rows with a Draft ID, so it never makes a second draft.",
    missingData: "Rows without an ID are ignored; a To that is not an address or an empty Purpose fails the row before any request; a missing Tone becomes Friendly.",
    serviceFails: "A failed request (after one retry for 429/5xx, which is safe because a request changes nothing) or an answer that breaks the schema marks that row Failed: and keeps the others going. A failed draft is never retried automatically.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts) and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Writes columns G–J of Email Requests and AI Exchange in paste mode. Creates Gmail drafts only for Approved rows. Sends names, purposes, key points and tones (never addresses) to the AI service you use.",
    recovery: "Fix the request and clear its Status (or set Rewrite) to write it again. After Draft not created, look in Gmail Drafts first; if there is no draft, set Approved again. Delete unwanted drafts in Gmail.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupEmailAssistant() for a practice request to your own address, or add your own rows: ID, To, Name, Purpose, Key points and Tone.",
    run: "writeDrafts, review the text, set Status to Approved, then createApprovedDrafts (or the AI Email menu after reloading).",
    verify: "Rows get a Subject, Body and Status; after approval one draft per row appears in Gmail Drafts; nothing is in Sent.",
    reset: "Clear columns G–J of Email Requests, delete AI Exchange, delete practice drafts in Gmail and remove your key from Script Properties when done.",
    permissions: ["Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts and never sends or deletes."],
    troubleshoot: [{ problem: "Draft not created: …", fix: "Look in Gmail Drafts first: a draft may exist. If there is none, fix the cause and set Status to Approved again." }],
  }),
  recording: {
    hook: "In this lesson we'll let Gemini write routine emails, check what it wrote, and keep a person in charge of every email that reaches Gmail.",
    objectives: ["No addresses in prompts", "Checking the text", "Approval", "Drafts once, never sent"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Routine emails.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The requests", show: "Email Requests.", click: "Run tab → Email Requests", type: "", highlight: "h1", explain: "One bad address, one approved row.", expected: "The sheet.", action: { tab: "run", sheet: "Email Requests" } },
      { title: "Write", show: "Run tab.", click: "Function menu → Write email text → Run", type: "", highlight: "h3", explain: "E-103 needs a check.", expected: "Subjects and bodies.", action: { tab: "run", run: "writeDrafts", sheet: "Email Requests" } },
      { title: "The checks", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Nothing new.", expected: "checkEmail highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Drafts", show: "Run tab.", click: "Function menu → Create Gmail drafts for Approved rows → Run", type: "", highlight: "h4", explain: "One draft, nothing sent.", expected: "The Gmail tab.", action: { tab: "run", run: "createApprovedDrafts", sheet: "Email Requests" } },
      { title: "Once only", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Draft ID and no retry.", expected: "createApprovedDrafts highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → An email was sent", type: "", highlight: "h4", explain: "Errors after side effects.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the assistant", type: "", highlight: "", explain: "Approved by.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Gemini writes, the code checks, a person approves and Gmail only gets drafts. Next, we'll pull structured information out of files in Drive.",
    optional: "Show the larger dataset: a Rewrite row, an approved row that already has a draft and an extra address in a body.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupEmailAssistant, then writeDrafts.", "Approve the practice row and run createApprovedDrafts; open Gmail Drafts."],
  },
  publication: {
    title: "Google Apps Script + Gemini Tutorial — AI Email Drafts With Human Approval (Never Auto-Send)",
    alt: "Write Emails With Gemini in Google Sheets, Check Them and Create Gmail Drafts Safely",
    thumbnail: "A sheet with email subjects, one row Check: [Your name], and a Gmail Drafts list, text \"You approve, it drafts\".",
    chapters: ["Emails nobody wants to write", "No addresses in prompts", "One schema", "Checking the text", "Review and approval", "Drafts once", "Never retry side effects", "Debug a sent email", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "GmailDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-draft" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Human in the loop", "A design where a person reviews and approves before an action takes effect."],
    ["Draft", "An email saved in Gmail Drafts that has not been sent."],
    ["Placeholder", "Template text such as [Your name] that should have been replaced."],
    ["Data minimization", "Sending only the data a task needs."],
    ["Side effect", "A change outside the script, such as a new draft or a sent email."],
    ["Idempotent", "Safe to run again: the second run changes nothing more."],
  ],
};
