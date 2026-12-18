// Project 78 — AI Personal Study Assistant. Authored lesson content.
// Source code lives in collections/08-gemini-ai/project-078-ai-personal-study-assistant/.
import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, gsFunctions, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/08-gemini-ai/project-078-ai-personal-study-assistant/";
const CODE_URL = new URL(DIR + "solution/Code.gs", import.meta.url), GEM_URL = new URL(DIR + "solution/Gemini.gs", import.meta.url);
const SRC = fs.readFileSync(CODE_URL, "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s78.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkQuestion: S.checkQuestion, scoreQuiz: S.scoreQuiz });
const STAGE3 = stubFunctions(SRC, { scoreQuiz: S.scoreQuiz });
const G = gsFunctions([GEM_URL, CODE_URL], ["promptId_"]);

const SEC = {
  photo: ["Photosynthesis", ["Photosynthesis happens in the chloroplasts of plant cells.", "It uses light energy, water and carbon dioxide to make glucose and oxygen.", "The green pigment chlorophyll absorbs mostly red and blue light."]],
  resp: ["Cell respiration", ["Cell respiration releases energy from glucose.", "It happens mainly in the mitochondria.", "Aerobic respiration needs oxygen and produces carbon dioxide and water."]],
  water: ["The water cycle", ["Water evaporates from oceans and lakes when the sun heats it.", "Water vapour cools and condenses into clouds.", "Precipitation returns water to the ground as rain, snow or hail."]],
  eco: ["Ecosystems", ["An ecosystem is a community of living things and their environment.", "Producers such as plants make their own food.", "Decomposers break down dead material and return nutrients to the soil."]],
};
const docOf = (keys) => ["! Biology notes", "Spring term, unit 2"].concat(...keys.map(k => ["# " + SEC[k][0]].concat(SEC[k][1]))).join("\n");
const FP = (k) => G.promptId_(SEC[k][1].join("\n"));
const DOC_ID = "virtual-doc-biology-notes";
const Q = (question, choices, answer, explanation, sourceQuote) => ({ question, choices, answer, explanation, sourceQuote });
const QS = {
  photo: [
    Q("Where in plant cells does photosynthesis happen?", ["In the chloroplasts", "In the mitochondria", "In the nucleus", "In the cell wall"], 0, "The notes say photosynthesis happens in the chloroplasts.", "Photosynthesis happens in the chloroplasts of plant cells."),
    Q("Which gas does photosynthesis produce?", ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], 1, "Photosynthesis makes glucose and oxygen.", "It uses light energy, water and carbon dioxide to make glucose and oxygen."),
    Q("Why do leaves look green?", ["Chlorophyll reflects green light", "Leaves contain green water", "Glucose is green", "Oxygen is green"], 0, "Chlorophyll reflects green light.", "Chlorophyll reflects green light, so leaves look green."),
  ],
  resp: [
    Q("Where does cell respiration mainly happen?", ["In the mitochondria", "In the chloroplasts", "In the cell membrane", "In the nucleus"], 0, "The notes say it happens mainly in the mitochondria.", "It happens mainly in the mitochondria."),
    Q("What does cell respiration release from glucose?", ["Water", "Energy", "Light", "Chlorophyll"], 1, "Cell respiration releases energy from glucose.", "Cell respiration releases energy from glucose."),
    Q("What does aerobic respiration produce?", ["Carbon dioxide and water", "Oxygen and glucose", "carbon dioxide and water", "Light and heat"], 0, "It produces carbon dioxide and water.", "Aerobic respiration needs oxygen and produces carbon dioxide and water."),
  ],
  water: [
    Q("What makes water evaporate from oceans and lakes?", ["The sun heating it", "The moon", "Wind only", "Clouds"], 0, "Water evaporates when the sun heats it.", "Water evaporates from oceans and lakes when the sun heats it."),
    Q("What happens when water vapour cools?", ["It evaporates", "It condenses into clouds", "It freezes into hail", "It disappears"], 1, "Cooling vapour condenses into clouds.", "Water vapour cools and condenses into clouds."),
    Q("Which of these is a form of precipitation?", ["Evaporation", "Condensation", "Snow", "Vapour"], 2, "Rain, snow and hail are precipitation.", "Precipitation returns water to the ground as rain, snow or hail."),
  ],
  eco: [
    Q("What do decomposers do?", ["Break down dead material", "Make their own food", "Hunt other animals", "Absorb sunlight"], 0, "Decomposers break down dead material.", "Decomposers break down dead material and return nutrients to the soil."),
    Q("Which of these is a form of precipitation?", ["Producers", "Snow", "Soil", "Plants"], 1, "Snow is precipitation.", "Producers such as plants make their own food."),
  ],
};
const M = (k) => ["Topic: " + SEC[k][0]];
const FX = {};
Object.keys(QS).forEach(k => { FX[k] = ai(M(k), { questions: QS[k] }, { input: 330 }); });
const tok = (keys) => keys.reduce((n, k) => n + FX[k].body.usage.total_tokens, 0);
const L = ["A", "B", "C", "D"];
const qrow = (k, i, mine, result) => [SEC[k][0], QS[k][i].question].concat(QS[k][i].choices, [L[QS[k][i].answer], QS[k][i].explanation, QS[k][i].sourceQuote, mine || "", result || ""]);
const TOPICS_HEAD = ["Topic", "Fingerprint", "Questions", "Status"];
const Q_HEAD = ["Topic", "Question", "A", "B", "C", "D", "Correct", "Explanation", "Source", "My answer", "Result"];
const REJ_PHOTO = "quote not in the notes for \"Why do leaves look green?\"";
const REJ_RESP = "choices repeat in \"What does aerobic respiration produce?\"";
const T_AFTER = [TOPICS_HEAD, ["Photosynthesis", FP("photo"), 2, "2 question(s); rejected: " + REJ_PHOTO], ["Cell respiration", FP("resp"), 2, "2 question(s); rejected: " + REJ_RESP], ["The water cycle", FP("water"), 3, "3 question(s)"]];
const Q_AFTER = [Q_HEAD, qrow("photo", 0), qrow("photo", 1), qrow("resp", 0), qrow("resp", 1), qrow("water", 0), qrow("water", 1), qrow("water", 2)];
const LOG1 = "Made 7 question(s) for 3 topic(s): 2 rejected, 0 unchanged, 0 changed (" + tok(["photo", "resp", "water"]) + " tokens).";
const LOG2 = "Made 0 question(s) for 3 topic(s): 0 rejected, 3 unchanged, 0 changed (0 tokens).";
const SCHEMA_ERR = "The answer for Photosynthesis does not follow the schema: answer.questions[1].answer is above 3.";
const CHANGED = "Notes changed: delete this topic's old questions if you want, then clear its Fingerprint to make new ones";
const L_TOPICS = [TOPICS_HEAD, T_AFTER[1], ["Cell respiration", "P0ld", 2, "2 question(s); rejected: " + REJ_RESP]];
const L_QUESTIONS = [Q_HEAD, qrow("photo", 0, "A"), qrow("photo", 1, "c"), qrow("resp", 0, "A"), qrow("resp", 1, "maybe")];
const SCORE_L = [["Topic", "Answered", "Correct", "Score %"], ["Cell respiration", 1, 1, 100], ["Photosynthesis", 2, 1, 50]];
const PROPS = Object.assign({ STUDY_DOC_ID: DOC_ID }, AI_PROPS);
const ds = (label, sheets, keys, http) => ({ label, sheets, http, drive: { files: [{ id: DOC_ID, name: "Biology notes", updated: "2026-03-13T18:00:00Z", doc: docOf(keys) }] }, props: { script: PROPS } });
const EMPTY_SHEETS = { Topics: [TOPICS_HEAD], Questions: [Q_HEAD] };
const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const T_CHECK = { type: "sheetValues", sheet: "Topics", values: T_AFTER };
const Q_CHECK = { type: "sheetValues", sheet: "Questions", values: Q_AFTER };
const MENU = ["Make questions for new topics→makeQuestions", "Mark my answers→scoreQuiz"];
const TOPIC_FN = `/** Logs each topic with its number of questions. */
function topicList() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STUDY.topicsSheet).getDataRange().getValues().slice(1);
  const text = rows.length + " topic(s): " + rows.map(r => r[0] + " (" + r[2] + ")").join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["readSections_", "Biology notes: 3 headings", "3 topics with their sentences"],
  ["Photosynthesis", "no fingerprint yet", "one request, 3 questions"],
  ["checkQuestion", "Why do leaves look green? quotes a sentence that is not in the notes", "rejected"],
  ["Cell respiration", "two choices are the same text", "rejected"],
  ["The water cycle", "3 grounded questions", "3 kept"],
  ["Questions", "7 rows", "Correct as a letter"],
  ["Topics", "fingerprints stored", "next run: 3 unchanged"],
]);

export default {
  number: 78,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 25,
  description: "A study assistant that turns your notes (one Google Doc, one heading per topic) into multiple-choice practice questions. Every question must quote the sentence of your notes that proves its answer; questions whose quote is not in the notes, whose choices repeat or that were already asked are rejected and reported. You answer in the sheet and the code marks your answers and keeps a score per topic. Unchanged topics cost nothing; when notes change you are told, and old questions are never deleted for you.",
  problem: "Re-reading notes feels like studying but tests little. Practice questions help, but writing them takes time, and AI-written questions can drift away from what you actually learned.",
  audience: "Students, trainers and anyone preparing for a test from their own notes.",
  value: "Practice questions that stay inside your notes, with a quote for every answer and a score that shows which topics need work.",
  preview: "With the sample notes three topics become seven questions. One proposed question asks why leaves look green, but its quote is not in the notes, so it is rejected. Another has the same choice twice and is rejected too. Run again and nothing is sent, because no topic changed.",
  prerequisites: ["Project 71 (Gemini.gs and schemas).", "Project 73 (reading Docs), helpful."],
  services: ["Gemini API", "DocumentApp", "UrlFetchApp", "SpreadsheetApp"],
  learningObjectives: [
    "Split a Google Doc into topics by its headings.",
    "Ask for multiple-choice questions with a strict schema (four choices, an answer index from 0 to 3).",
    "Require a source quote and check that it is really in the notes.",
    "Reject repeated choices and duplicate questions with normalized text.",
    "Mark answers and calculate scores in code.",
    "Detect changed notes without deleting the learner's work.",
  ],
  concepts: {
    js: [
      { name: "Normalizing text", text: "norm_() lowers case, collapses spaces and drops a final full stop before comparing." },
      { name: "Finding duplicates", text: "choices.filter((c, i) => choices.indexOf(c) === i) keeps the first of each." },
      { name: "Index to letter", text: "LETTERS[q.answer] turns 1 into B." },
      { name: "Grouping into sections", text: "A heading starts a new object; other paragraphs join the last one." },
      { name: "Math.round()", text: "Scores as whole percentages." },
    ],
    services: [
      { name: "Body.getParagraphs()", text: "Every paragraph and list item, in order." },
      { name: "Paragraph.getHeading()", text: "HEADING1 or HEADING2 marks a topic." },
      { name: "Gemini Interactions API", text: "One request per topic." },
    ],
    classes: [
      { name: "Topics row", text: "Topic | Fingerprint | Questions | Status." },
      { name: "Questions row", text: "Topic | Question | A | B | C | D | Correct | Explanation | Source | My answer | Result." },
      { name: "Question answer", text: "{ question, choices[4], answer 0–3, explanation, sourceQuote }." },
    ],
    methods: [
      { name: "Body.getParagraphs()", returns: "Paragraph[]", params: "", text: "Read in document order.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#getParagraphs()" },
      { name: "Paragraph.getHeading()", returns: "ParagraphHeading", params: "", text: "Compared as text: HEADING1, HEADING2.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/paragraph#getHeading()" },
      { name: "DocumentApp.openById(id)", returns: "Document", params: "String", text: "The notes are only read.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/document-app#openById(String)" },
      { name: "Sheet.getLastRow()", returns: "Integer", params: "", text: "New questions go below the last row.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
      { name: "Range.setValue(value)", returns: "Range", params: "Object", text: "Writes each Result.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValue(Object)" },
    ],
    mistakes: [
      "Accepting questions about things the notes never say.",
      "Trusting the answer index without a schema limit of 0 to 3.",
      "Comparing text without normalizing case and spaces.",
      "Deleting a topic's old questions (and the learner's answers) when the notes change.",
      "Letting the model mark answers instead of comparing letters in code.",
    ],
    limitations: [
      "The quote check proves the sentence is in the notes, not that the answer follows from it; review new questions once.",
      "Duplicates are found only when the wording is the same after normalizing; reworded repeats are not caught.",
      "Topics come from Heading 1 and Heading 2 paragraphs; notes without headings give no topics.",
      "In the lesson every answer is prepared in the documented response format; no model runs.",
    ],
  },
  requirements: [
    "makeQuestions(): read STUDY_DOC_ID, split the Doc by Heading 1 and 2, and ask for up to 3 questions for each topic without a fingerprint.",
    "Each kept question has 4 different choices, a quote found in the notes and a question not asked before; others are rejected with a reason in Topics.",
    "Unchanged topics are skipped; changed topics are reported and their old questions are kept.",
    "scoreQuiz(): mark each My answer as Correct, Wrong: the answer is X, or Use A, B, C or D, and rebuild Score per topic.",
    "The notes Doc is never changed.",
  ],
  entry: "makeQuestions",
  functions: [
    { name: "makeQuestions", label: "Make questions for new topics", file: "Code.gs" },
    { name: "scoreQuiz", label: "Mark my answers", file: "Code.gs" },
    { name: "onOpen", label: "Add the AI Study menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupStudy", label: "Create practice notes and save their ID", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Topics, questions, checks and marking" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Project 71)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates practice notes and sets STUDY_DOC_ID" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (including Docs) and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Topics",
  outputSheet: "Questions",
  datasets: {
    sample: ds("Sample (notes with three topics)", EMPTY_SHEETS, ["photo", "resp", "water"], [FX.photo, FX.resp, FX.water]),
    larger: ds("Larger (one topic unchanged, one changed, two new; answers to mark)", { Topics: L_TOPICS, Questions: L_QUESTIONS }, ["photo", "resp", "water", "eco"].map(k => k), [FX.photo, FX.resp, FX.water, FX.eco]),
    invalid: ds("Invalid (one Photosynthesis question has answer index 4)", EMPTY_SHEETS, ["photo", "resp", "water"], [ai(M("photo"), { questions: [QS.photo[0], Object.assign({}, QS.photo[1], { answer: 4 }), QS.photo[2]] }, { input: 330, note: "Prepared Gemini answer with an answer index out of range (written for the lesson)" }), FX.resp, FX.water]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Questions after makeQuestions", dataset: "sample", run: "makeQuestions", table: Q_AFTER, expect: [Q_CHECK] },
    { label: "Topics after makeQuestions", dataset: "sample", run: "makeQuestions", table: T_AFTER, expect: [T_CHECK] },
    { label: "Execution log of makeQuestions", dataset: "sample", run: "makeQuestions", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Topics, Questions and Score (made by the script when missing)"],
    values: [{ key: "perTopic", value: "3", note: "STUDY: questions per topic" }, { key: "instructions", value: "4 lines + the topic", note: "STUDY: the editable prompt" }],
    scriptProperties: [{ key: "STUDY_DOC_ID", value: "your notes Doc's ID", note: "From the Doc's address" }, { key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [],
    api: "Gemini Interactions API with a JSON schema; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read the notes", kind: "data", highlight: "h1", input: "STUDY_DOC_ID", output: "Topics with text", methods: ["Body.getParagraphs()", "Paragraph.getHeading()"], text: "One topic per heading.", errors: "Add STUDY_DOC_ID" },
      { id: "new", label: "Find new topics", kind: "process", highlight: "h5", input: "Topics sheet", output: "Topics to ask about", methods: ["promptId_()"], text: "Unchanged skipped; changed reported.", errors: "" },
      { id: "ask", label: "Ask for questions", kind: "process", highlight: "h2", input: "Topic text", output: "Up to 3 questions", methods: ["UrlFetchApp.fetch()"], text: "Four choices, index 0–3.", errors: "is above 3" },
      { id: "check", label: "Check each question", kind: "process", highlight: "h3", input: "Question", output: "Kept or rejected", methods: ["norm_()"], text: "Quote, choices, duplicates.", errors: "" },
      { id: "mark", label: "Mark answers", kind: "output", highlight: "h4", input: "My answer", output: "Result and Score", methods: ["Range.setValue()"], text: "Code compares letters.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Headings make topics", file: "Code.gs", start: "function readSections_(body) {", end: "  return sections.filter(s => s.lines.length).map(s => ({ topic: s.topic, text: s.lines.join(\"\\n\") }));",
      explain: "Paragraphs are read in order. A Heading 1 or Heading 2 starts a new topic; every other non-empty paragraph is added to the current topic. Text before the first heading (such as the title) is ignored, and topics without text are left out.",
      why: "Your notes already have structure. Using it keeps each request small and each question tied to one topic.",
      input: "Biology notes", output: "Photosynthesis, Cell respiration, The water cycle",
      methods: ["Body.getParagraphs()", "Paragraph.getHeading()"], concepts: ["document structure"],
      risks: "Sending the whole document at once mixes topics and makes the quote check weaker.",
      modify: "Also accept Heading 3 as a topic." },
    { id: "h2", title: "A strict question shape", file: "Code.gs", start: "function questionSchema() {", end: "            answer: { type: \"integer\", minimum: 0, maximum: 3 },",
      explain: "At most three questions per topic, each with exactly four choices and an integer answer from 0 to 3, plus an explanation and the source quote.",
      why: "An answer index of 4 or a question with three choices would break the quiz. The schema refuses them before anything is written.",
      input: "answer: 4", output: "answer.questions[1].answer is above 3",
      methods: ["schemaProblems_() in Gemini.gs"], concepts: ["structured output"],
      risks: "Without minItems and maxItems the A–D columns would not line up.",
      modify: "Ask for 2 questions per topic (Experiment 1)." },
    { id: "h3", title: "Every question must stay in the notes", file: "Code.gs", start: "function checkQuestion(q, notes, asked) {", end: "  if (asked.indexOf(norm_(q.question)) >= 0) return \"duplicate question \\\"\" + q.question + \"\\\"\";",
      explain: "After normalizing, the four choices must be different, the source quote must be found in the topic's notes, and the question must not have been asked before. The first problem found is the reason it is rejected.",
      why: "A practice question about something you never studied wastes time and can teach something wrong. The quote ties each question to a sentence you wrote.",
      input: "Why do leaves look green?", output: REJ_PHOTO,
      methods: ["String.prototype.indexOf()", "Array.prototype.filter()"], concepts: ["grounding", "deduplication"],
      risks: "Dropping the quote check lets questions from outside the notes in (Investigation 2).",
      modify: "Also reject questions longer than 150 characters." },
    { id: "h4", title: "The code marks the answers", file: "Code.gs", start: "function scoreQuiz() {", end: "  const table = Object.keys(per).sort().map(t => [t, per[t].answered, per[t].correct, Math.round(100 * per[t].correct / per[t].answered)]);",
      explain: "Each My answer is upper-cased and compared with the Correct letter. Anything other than A to D gets a hint instead of a mark. Answered and correct counts are kept per topic and turned into whole percentages.",
      why: "Marking is exact work. Code compares letters reliably, for free, and the same way every time.",
      input: "My answer c for a B question", output: "Wrong: the answer is B",
      methods: ["String.prototype.toUpperCase()", "Math.round()"], concepts: ["deterministic computation"],
      risks: "Counting invalid entries as answered would lower the score unfairly.",
      modify: "Point to the source sentence when an answer is wrong (Exercise 5)." },
    { id: "h5", title: "New, unchanged or changed", file: "Code.gs", start: "    const fingerprint = promptId_(s.text);", end: "      topics.getRange(k.row, 4).setValue(\"Notes changed: delete this topic's old questions if you want, then clear its Fingerprint to make new ones\");",
      explain: "Each topic's text gets a fingerprint. The same fingerprint means nothing to do. A different one means you edited the notes: the topic is reported, but its old questions and your answers stay until you decide.",
      why: "Your answers are your progress. The script must not delete them because a sentence changed.",
      input: "Cell respiration with an older fingerprint", output: CHANGED,
      methods: ["promptId_() in Gemini.gs", "Range.setValue()"], concepts: ["idempotency", "user data safety"],
      risks: "Treating every known topic as unchanged hides edits (Investigation 3).",
      modify: "Add a menu item that archives a topic's questions to another sheet." },
  ],
  buildSteps: [
    { title: "Look at the notes", action: "Open the Drive tab and the Biology notes Doc.", control: "Data tab", data: "Three headings with three sentences each.", expected: "How many topics will there be?", explain: "3", checkpoint: { label: "The sheets are ready", noCode: true, expect: [C("Topics", "A1", "Topic")] } },
    { title: "Read the topics", action: "Write readSections_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Three requests; every proposed question is written (no checks yet).", explain: "Headings make topics.", checkpoint: { label: "Each topic is asked about", cases: [{ dataset: "sample", run: "makeQuestions", expect: [{ type: "requestCount", count: 3 }, { type: "request", payloadIncludes: "Topic: The water cycle" }, C("Topics", "A4", "The water cycle")] }] } },
    { title: "Check each question", action: "Write checkQuestion(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Seven questions kept, two rejected.", explain: "Quote, choices, duplicates.", checkpoint: { label: "Only grounded questions are kept", cases: [{ dataset: "sample", run: "makeQuestions", expect: [Q_CHECK, T_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Mark the answers", action: "Write scoreQuiz(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Photosynthesis 50%, Cell respiration 100%.", explain: "Code marks.", checkpoint: { label: "Answers are marked and scored", cases: [{ dataset: "larger", run: "scoreQuiz", expect: [{ type: "sheetValues", sheet: "Score", values: SCORE_L }, C("Questions", "K3", "Wrong: the answer is B")] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Two questions per topic", start: "sample", predict: { question: "perTopic becomes 2, but the prepared answers have 3 questions. What happens?", choices: ["Every topic fails the schema", "Only 2 are kept", "Nothing changes"], answer: "Every topic fails the schema" }, change: "Change STUDY.perTopic to 2.", patches: [{ file: "Code.gs", find: "  perTopic: 3,", replace: "  perTopic: 2," }], run: "makeQuestions", expected: "Failed: … has more than 2 items, for each topic.", expect: [C("Topics", "D2", "Failed: The answer for Photosynthesis does not follow the schema: answer.questions has more than 2 items."), { type: "log", includes: "3 failed" }], explain: "The request now says maxItems 2; a real model would follow it. The prepared answers do not, so the schema refuses them and no fingerprint is stored: the next run tries again." },
    { id: "e2", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. How many prompts wait in AI Exchange?", choices: ["3", "1", "9"], answer: "3" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "makeQuestions", expected: "One prompt per topic waits.", expect: [{ type: "rowCount", sheet: "AI Exchange", rows: 4 }, { type: "log", includes: "3 waiting for a pasted answer" }, C("Topics", "D2", "Waiting for a pasted answer in AI Exchange")], explain: "Paste any assistant's JSON answer; the same checks run." },
    { id: "e3", title: "Ask again about a topic", start: "larger", predict: { question: "Cell respiration's fingerprint is cleared. How many of its new questions are kept?", choices: ["0", "2", "3"], answer: "0" }, change: "Clear the Fingerprint of Cell respiration (Topics B3).", ops: [{ op: "setCell", sheet: "Topics", a1: "B3", value: "" }], run: "makeQuestions", expected: "Two duplicates and one with repeated choices: all rejected.", expect: [C("Topics", "D3", "0 question(s); rejected: duplicate question \"Where does cell respiration mainly happen?\"; duplicate question \"What does cell respiration release from glucose?\"; " + REJ_RESP)], explain: "The duplicate check keeps your question bank clean." },
    { id: "e4", title: "Fix an answer", start: "larger", predict: { question: "My answer maybe becomes B. What is the overall result?", choices: ["3 of 4 correct (75%)", "2 of 3 (67%)", "4 of 4"], answer: "3 of 4 correct (75%)" }, change: "Type B in My answer for the second Cell respiration question (J5).", ops: [{ op: "setCell", sheet: "Questions", a1: "J5", value: "B" }], run: "scoreQuiz", expected: "Answered 4 of 4: 3 correct (75%).", expect: [{ type: "log", equals: "Answered 4 of 4: 3 correct (75%)." }, C("Questions", "K5", "Correct")], explain: "Marking runs again without any request." },
    { id: "e5", title: "One topic fails", start: "sample", predict: { question: "Gemini answers 503 for Cell respiration every time. What happens to the other topics?", choices: ["They get their questions", "They fail", "The run stops"], answer: "They get their questions" }, change: "Add a prepared 503 answer for Cell respiration.", ops: [{ op: "addFixture", fixture: aiError(M("resp"), 503) }], run: "makeQuestions", expected: "Cell respiration: Failed; the others as before.", expect: [C("Topics", "D3", "Failed: Gemini answered 503 for Cell respiration: The model is overloaded. Please try again later."), C("Topics", "C4", 3), { type: "requestCount", count: 4 }], explain: "A failed topic has no fingerprint, so the next run asks again." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain what happened.", instructions: "Run Make questions for new topics, read Topics, Questions and the Requests tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the rows in Questions.", "Read the Status of Photosynthesis.", "Count the requests."], verify: { answers: [{ q: "How many questions were kept?", accept: ["7", "seven"] }, { q: "Which question was rejected because its quote is not in the notes?", accept: ["Why do leaves look green?", "Why do leaves look green", "why do leaves look green?"] }, { q: "How many requests were sent?", accept: ["3", "three"] }] }, solution: { text: "7; Why do leaves look green?; 3." }, explanation: "Checks in action." },
    { id: "x2", kind: "modify", title: "Better distractors", objective: "Edit the prompt.", instructions: "Add the line Make the wrong choices believable. to the end of STUDY.instructions.", starter: { dataset: "sample", code: "solution" }, expected: "Every request contains the new line.", hints: ["instructions is an array of lines.", "Add one string at the end.", "Keep the full stop."], verify: { cases: [{ dataset: "sample", run: "makeQuestions", expect: [{ type: "request", payloadIncludes: "Do not ask about anything the notes do not say.\\nMake the wrong choices believable." }, Q_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "    \"Do not ask about anything the notes do not say.\",", replace: "    \"Do not ask about anything the notes do not say.\",\n    \"Make the wrong choices believable.\"," }] }, explanation: "The prepared answers do not change; a real model would." },
    { id: "x3", kind: "build", title: "List the topics", objective: "Read the Topics sheet.", instructions: "Add topicList(): after the sample run it logs 3 topic(s): Photosynthesis (2), Cell respiration (2), The water cycle (3).", starter: { dataset: "sample", code: "solution" }, expected: "3 topic(s): Photosynthesis (2), Cell respiration (2), The water cycle (3)", hints: ["Topics columns A and C.", "map() each row to text.", "join(\", \")."], verify: { cases: [{ dataset: "sample", runs: ["makeQuestions", "topicList"], expect: [{ type: "log", equals: "3 topic(s): Photosynthesis (2), Cell respiration (2), The water cycle (3)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** A sheet by name, created", replace: TOPIC_FN + "\n\n/** A sheet by name, created" }] }, explanation: "A quick overview of your question bank." },
    { id: "x4", kind: "test", title: "Test reworded case", objective: "Protect the duplicate check.", instructions: "Add a test: WHERE does  photosynthesis happen? is a duplicate of where does photosynthesis happen?. Verify runs your tests on the real code and on a version that compares the raw text.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["The asked list holds normalized questions.", "checkQuestion(q(four, \"It uses light energy.\", \"WHERE does  photosynthesis happen?\"), notes, [norm_(\"Where does photosynthesis happen?\")]).", "Expect the duplicate reason."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (asked.indexOf(norm_(q.question)) >= 0)", replace: "  if (asked.indexOf(q.question) >= 0)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch case and spacing" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"quotes match without case", replace: "    test_(\"a duplicate in other case and spacing is found\", () => {\n      assertEqual_(checkQuestion(q(four, \"It uses light energy.\", \"WHERE does  photosynthesis happen?\"), notes, [norm_(\"Where does photosynthesis happen?\")]), \"duplicate question \\\"WHERE does  photosynthesis happen?\\\"\");\n    }),\n    test_(\"quotes match without case" }] }, explanation: "Normalizing on both sides is what makes the comparison fair." },
    { id: "x5", kind: "extend", title: "Point to the notes", objective: "Make mistakes useful.", instructions: "When an answer is wrong, add the source sentence: Wrong: the answer is B. See: <Source>.", starter: { dataset: "larger", code: "solution" }, expected: "The wrong answer points to its sentence.", hints: ["Source is column I (index 8).", "Change only the wrong case.", "Keep the full stop after the letter."], verify: { cases: [{ dataset: "larger", run: "scoreQuiz", expect: [C("Questions", "K3", "Wrong: the answer is B. See: " + QS.photo[1].sourceQuote), C("Questions", "K2", "Correct")] }] }, solution: { patches: [{ file: "Code.gs", find: "      result = ok ? \"Correct\" : \"Wrong: the answer is \" + r[6];", replace: "      result = ok ? \"Correct\" : \"Wrong: the answer is \" + r[6] + \". See: \" + r[8];" }] }, explanation: "The quote sends you back to your own notes." },
  ],
  investigations: [
    { id: "d1", title: "An answer index of 4", scenario: "Photosynthesis shows Failed this morning; the other topics have questions.", start: "invalid", expected: "Photosynthesis: 2 question(s)", actual: "Failed: " + SCHEMA_ERR, symptoms: ["The Requests tab shows a 200 answer", "Only one topic failed", "The message says above 3"], objective: "Decide what to do with an out-of-range answer.", hints: ["Read the second question's answer.", "How many choices are there?", "Is the code wrong, or the answer?"], cause: { question: "What is the cause?", options: ["The model gave answer 4 for a question with choices 0 to 3; the schema refused the topic", "The notes are empty", "The key is wrong", "Another topic caused it"], answer: 0 }, fix: { solution: false, ops: [{ op: "setFixture", url: "https://generativelanguage.googleapis.com/v1beta/interactions", method: "POST", payloadIncludes: M("photo"), set: { body: FX.photo.body } }] }, verify: { cases: [{ useCurrentState: true, run: "makeQuestions", expect: [{ type: "log", equals: LOG1 }, T_CHECK] }] }, explanation: "Run again (here the prepared answer now fits). A failed topic has no fingerprint, so it is asked again.", prevention: "Keep minimum and maximum on every index in a schema." },
    { id: "d2", title: "A question from nowhere", scenario: "After a change, the quiz asks why leaves look green. The notes never mention it.", start: "sample", patches: [{ file: "Code.gs", find: "  if (norm_(notes).indexOf(norm_(q.sourceQuote)) < 0) return \"quote not in the notes for \\\"\" + q.question + \"\\\"\";\n", replace: "" }], expected: "2 question(s); rejected: " + REJ_PHOTO, actual: "3 question(s) for Photosynthesis, including Why do leaves look green?", symptoms: ["Questions has 8 rows", "The Source of one question is not in the Doc", "Only repeated choices are still rejected"], objective: "Restore the grounding check.", hints: ["Search the Doc for the Source text.", "Which check compares the quote with the notes?", "Read checkQuestion() line by line."], cause: { question: "What is the cause?", options: ["The quote check was removed, so questions with invented quotes are kept", "The model changed the notes", "The topic is wrong", "The Doc is long"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "makeQuestions", expect: [Q_CHECK, C("Topics", "D2", T_AFTER[1][3])] }] }, explanation: "The quote is only useful if the code checks it.", prevention: "Keep a test with a quote that is not in the notes." },
    { id: "d3", title: "Edits are ignored", scenario: "You rewrote the Cell respiration notes, but the sheet still says nothing changed.", start: "larger", patches: [{ file: "Code.gs", find: "    if (k && k.fingerprint === fingerprint) {", replace: "    if (k) {" }], expected: "1 unchanged, 1 changed", actual: "2 unchanged, 0 changed", symptoms: ["Cell respiration's Status is unchanged", "Its stored fingerprint differs from the new one", "No message about changed notes"], objective: "Find why changes are not detected.", hints: ["Compare the stored Fingerprint with a new one.", "Read the first if in the loop.", "What is compared?"], cause: { question: "What is the cause?", options: ["Any known topic counts as unchanged; the fingerprints are never compared", "The Doc did not save", "promptId_() is random", "The heading changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "makeQuestions", expect: [{ type: "log", includes: "1 unchanged, 1 changed" }, C("Topics", "D3", CHANGED)] }] }, explanation: "A cache needs a real comparison, or it hides change.", prevention: "Test with one changed topic." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why must every question include a source quote?", options: ["So the code can check that the question comes from your notes", "Gemini needs it", "It makes questions harder", "Sheets requires it"], answer: 0, explain: "Grounding.", misconception: "A quote alone proves nothing until it is checked.", codeRef: "h3", concept: "Grounding" },
    { id: "q2", category: "concept", type: "mc", q: "Why are old questions kept when the notes change?", options: ["They hold your answers and progress; you decide what to delete", "They cannot be deleted", "To save tokens", "Gemini needs them"], answer: 0, explain: "User data safety.", misconception: "Automatic deletion loses work.", codeRef: "h5", concept: "Safety" },
    { id: "q3", category: "method", type: "mc", q: "How does the script know where a topic starts?", options: ["A paragraph whose getHeading() is HEADING1 or HEADING2", "Bold text", "A blank line", "The word Topic"], answer: 0, explain: "Document structure.", misconception: "Formatting like bold is not a heading.", codeRef: "h1", concept: "Docs" },
    { id: "q4", category: "method", type: "mc", q: "What does norm_(\"  Water  Cycle. \") return?", options: ["\"water cycle\"", "\"Water Cycle\"", "\"water  cycle.\"", "\"watercycle\""], answer: 0, explain: "Lower case, single spaces, no final full stop.", misconception: "Inner spaces become one.", codeRef: "h3", concept: "Normalizing" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample runs twice. How many requests does the second run send?", answer: "0", accept: ["0", "none", "zero"], explain: "All three fingerprints match.", misconception: "Not 3.", codeRef: "h5", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "A learner types b for a question whose Correct is B. What is the Result?", answer: "Correct", accept: ["Correct", "correct"], explain: "Answers are upper-cased.", misconception: "Case does not matter.", codeRef: "h4", concept: "Marking" },
    { id: "q7", category: "debugging", type: "mc", q: "makeQuestions finds 0 topics in your notes. What do you check first?", options: ["That topic titles use Heading 1 or Heading 2", "The key", "The model", "The Score sheet"], answer: 0, explain: "No headings, no topics.", misconception: "Large bold text is not a heading.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the code, not Gemini, mark the answers?", options: ["Comparing letters is exact, free and repeatable", "Gemini cannot read letters", "It needs no sheet", "To use fewer rows"], answer: 0, explain: "Use AI for language, code for logic.", misconception: "Not every step needs AI.", codeRef: "h4", concept: "Architecture" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the schema: answer: { type: \"integer\", minimum: 0, maximum: __ }", answer: "3", accept: ["3"], explain: "Four choices: 0 to 3.", misconception: "Not 4.", codeRef: "h2", concept: "Schemas" },
    { id: "q10", category: "transfer", type: "short", q: "Which notes or documents would you turn into practice questions, and what would you check before using a question?", answer: "For example onboarding guides for new staff: check that each question quotes the guide, that choices differ and that no question repeats.", rubric: ["Names documents", "Names checks"], explain: "Same pattern.", misconception: "Generated questions need checks too.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI personal study assistant", focus: "how topics, quotes, duplicate checks and marking work",
    planVars: { NOTES: "my study notes in a Google Doc with one heading per topic" },
    planTask: "I want a Google Apps Script that turns {{NOTES}} into multiple-choice questions with the Gemini API, keeps only questions whose quote is in the notes, and marks my answers in a sheet.",
    modifyVars: { FEATURES: "A study-next suggestion for the weakest topic; Heading 3 topics; an archive for old questions" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the quote check, duplicate check, read-only notes and marking in code.",
    modifyTitle: "Grow the study assistant", modifyWhen: "When you study every week.",
    symptom: "A question is about something my notes never say",
    constraints: "Notes Doc read-only; one request per topic; quote must be in the notes; four different choices; no duplicates; marking in code; never delete questions automatically; key in Script Properties",
  }),
  tests: [
    { id: "t1", name: "The sample becomes seven checked questions", kind: "local", dataset: "sample", run: "makeQuestions", expect: [Q_CHECK, T_CHECK, { type: "requestCount", count: 3 }, { type: "log", equals: LOG1 }, { type: "docUnchanged", doc: "Biology notes" }], explain: "Two rejected; the notes are not changed." },
    { id: "t2", name: "A second run sends nothing", kind: "local", dataset: "sample", runs: ["makeQuestions", "makeQuestions"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 3 }, { type: "rowCount", sheet: "Questions", rows: 8 }], explain: "Fingerprints." },
    { id: "t3", name: "The key is a header, not in the log", kind: "local", dataset: "sample", run: "makeQuestions", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "Topic: Photosynthesis" }, { type: "log", notIncludes: KEY }], explain: "Secrets." },
    { id: "t4", name: "One bad answer fails one topic", kind: "local", dataset: "invalid", run: "makeQuestions", expect: [C("Topics", "D2", "Failed: " + SCHEMA_ERR), C("Topics", "C4", 3), { type: "log", includes: "1 failed" }], explain: "Isolation." },
    { id: "t5", name: "Larger: unchanged, changed, new and a duplicate", kind: "local", dataset: "larger", run: "makeQuestions", expect: [{ type: "log", includes: "Made 4 question(s) for 4 topic(s): 1 rejected, 1 unchanged, 1 changed" }, C("Topics", "D3", CHANGED), C("Topics", "D5", "1 question(s); rejected: duplicate question \"Which of these is a form of precipitation?\""), { type: "requestCount", count: 2 }, { type: "rowCount", sheet: "Questions", rows: 9 }], explain: "Old questions and answers are kept." },
    { id: "t6", name: "Marking and scores", kind: "local", dataset: "larger", run: "scoreQuiz", expect: [{ type: "sheetValues", sheet: "Score", values: SCORE_L }, C("Questions", "K5", "Use A, B, C or D"), { type: "log", equals: "Answered 3 of 4: 2 correct (67%)." }, { type: "requestCount", count: 0 }], explain: "No AI involved." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupStudy", "onOpen"], expect: [{ type: "menu", name: "AI Study", items: MENU }, { type: "docExists", doc: "Practice study notes" }], explain: "Setup never stores a key." },
    { id: "t9", name: "Real notes", kind: "manual", manual: "In a test spreadsheet run setupStudy and allow access. Without a key, run makeQuestions and use AI Exchange; with your own key and a current GEMINI_MODEL, run it again on a copy. Check each Source against the Doc, answer a few questions and run scoreQuiz. Open the notes Doc: it is unchanged.", explain: "Checked with real Docs." },
  ],
  extension: {
    title: "Study next",
    brief: "After marking, suggest the topic to study next: the lowest score with at least two answers, with its unanswered questions listed.",
    requirements: ["Ties go to the topic with more wrong answers.", "Topics without answers are suggested first.", "No request is made."],
    acceptance: ["With the larger data, Photosynthesis (50%) is suggested.", "The log lists its unanswered questions.", "All existing tests pass."],
    hints: ["Read Score and Questions.", "Sort by score, then wrong answers.", "Filter Questions by topic and empty My answer."],
  },
  reflection: ["How do you study today?", "Which notes would make good questions?", "How would you check a question before trusting it?", "What does your score per topic tell you?", "When should AI not write your practice questions?"],
  reliability: {
    runTwice: "Topics with the same fingerprint are skipped, so a second run sends nothing and adds no questions. Marking can run any number of times.",
    missingData: "A missing STUDY_DOC_ID stops the run before any request. Notes without headings give no topics. Empty My answer cells are not marked; anything other than A to D gets a hint.",
    serviceFails: "Each topic is one request: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that topic Failed: without a fingerprint, so the next run asks again.",
    permissions: "The current spreadsheet, Google Docs (to read the notes; nothing is edited) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Creates and writes Topics, Questions, Score and AI Exchange. Setup creates one practice Doc. Sends each topic's notes to the AI service you use.",
    recovery: "Fix the Doc ID, key or model and run again. To get new questions for a changed topic, delete its old questions if you want, then clear its Fingerprint.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupStudy() for practice notes, or save your own notes Doc's ID as STUDY_DOC_ID. Use Heading 1 or Heading 2 for each topic.",
    run: "makeQuestions, answer in My answer (A to D), then scoreQuiz (or the AI Study menu after reloading).",
    verify: "Questions has rows with a Source from your notes; Topics lists any rejected questions; Score shows a percentage per topic.",
    reset: "Delete Topics, Questions, Score and AI Exchange, the practice Doc and the STUDY_DOC_ID property, and remove your key when done.",
    resourceIds: "STUDY_DOC_ID in Script Properties (the notes Doc's ID from its address).",
    permissions: ["See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads your notes (Setup creates one practice Doc)."],
  }),
  recording: {
    hook: "In this lesson we'll turn study notes into practice questions with Gemini, and keep only the questions your notes can actually answer.",
    objectives: ["Topics from headings", "Quotes that must be in the notes", "Duplicates", "Marking in code"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Re-reading is not practice.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The notes", show: "Drive tab.", click: "Run tab → Drive → Biology notes", type: "", highlight: "h1", explain: "Headings make topics.", expected: "The Doc.", action: { tab: "run", sheet: "Topics" } },
      { title: "Make questions", show: "Run tab.", click: "Function menu → Make questions for new topics → Run", type: "", highlight: "h3", explain: "Two rejected.", expected: "Questions and Topics.", action: { tab: "run", run: "makeQuestions", sheet: "Questions" } },
      { title: "The checks", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Quote, choices, duplicates.", expected: "checkQuestion highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Marking", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Code marks.", expected: "scoreQuiz highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Duplicates", show: "Experiment 3.", click: "Experiments → Ask again about a topic", type: "", highlight: "h3", explain: "All rejected.", expected: "Topics status.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → A question from nowhere", type: "", highlight: "h3", explain: "Unchecked quotes.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the study assistant", type: "", highlight: "", explain: "Study next.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our questions stay inside the notes, and the score is honest. Next, we'll answer questions from a knowledge base, with citations we can check.",
    optional: "Show the larger dataset: an unchanged topic, a changed one, a duplicate and answers to mark.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupStudy, then makeQuestions.", "Answer a few questions and run scoreQuiz."],
  },
  publication: {
    title: "Google Apps Script + Gemini Tutorial — Practice Questions From Your Own Notes (Quoted, Checked, Scored)",
    alt: "AI Quiz Generator From Google Docs Notes With Grounding Checks",
    thumbnail: "A notes Doc beside a quiz sheet with one question rejected, text \"Only what you studied\".",
    chapters: ["Re-reading is not practice", "Topics from headings", "A strict question schema", "Quotes from the notes", "Repeats and duplicates", "Marking in code", "Changed notes", "Debug a question from nowhere", "Extend with AI"],
  },
  officialReferences: [
    { label: "Body.getParagraphs", url: "https://developers.google.com/apps-script/reference/document/body#getParagraphs()" },
    { label: "Paragraph.getHeading", url: "https://developers.google.com/apps-script/reference/document/paragraph#getHeading()" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Multiple-choice question", "A question with several choices, one of them correct."],
    ["Distractor", "A wrong choice that looks plausible."],
    ["Source quote", "The sentence from the notes that proves the answer."],
    ["Normalizing", "Making text comparable by ignoring case, spacing and final punctuation."],
    ["Retrieval practice", "Learning by recalling answers instead of re-reading."],
    ["Fingerprint", "A short value computed from text to tell whether it changed."],
  ],
};
