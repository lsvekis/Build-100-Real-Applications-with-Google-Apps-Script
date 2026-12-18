// Project 44 — Survey Results Analysis Dashboard. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-044-survey-results-analysis-dashboard/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-044-survey-results-analysis-dashboard/solution/Code.gs", import.meta.url), "utf8");
const S_COLLECT = "  // Step 2: one entry per answerable question title ({ type, values, lower, upper for scales }), then push every ItemResponse's answer into it.\n  return { total: 0, questions: {} };";
const S_STATS = "  // Step 3: responses (non-blank answers), average and top-2 % for scales, the most common answer, or \"Not found in the form\".\n  return { category: m.category, question: m.question, type: \"\", responses: 0, average: \"\", top2: \"\", top: \"\", note: \"\", scores: [], upper: 0 };";
const S_CATS = "  // Step 4: one row per category in map order: pooled scale scores, average, top-2 % and statusFor(), or Not scored.\n  return [];";
const STAGE2 = stubFunctions(SRC, { questionStats: S_STATS, categorySummary: S_CATS });
const STAGE3 = stubFunctions(SRC, { categorySummary: S_CATS });

const Q = { rel: "The content was relevant to my work", ex: "The examples were clear", pace: "The pace was right", qa: "Questions were answered well", venue: "The room and equipment worked", rec: "Would you recommend this workshop?", topics: "Topics for the next session", other: "Other comments" };
const scaleItem = (title, required) => ({ type: "SCALE", title, lower: 1, upper: 5, required: required !== false });
const ITEMS = [scaleItem(Q.rel), scaleItem(Q.ex), scaleItem(Q.pace), scaleItem(Q.qa), scaleItem(Q.venue, false),
  { type: "MULTIPLE_CHOICE", title: Q.rec, choices: ["Yes", "Maybe", "No"], required: true },
  { type: "CHECKBOX", title: Q.topics, choices: ["Formulas", "Apps Script", "Charts", "Pivot tables"] },
  { type: "PARAGRAPH_TEXT", title: Q.other }];
const at = (day, hh) => "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + 4).padStart(2, "0") + ":00:00Z";
let seq = 0;
const resp = (day, hh, rel, ex, pace, qa, venue, rec, topics, other) => {
  seq++;
  const a = { [Q.rel]: rel, [Q.ex]: ex, [Q.pace]: pace, [Q.qa]: qa, [Q.rec]: rec };
  if (venue) a[Q.venue] = venue;
  if (topics.length) a[Q.topics] = topics;
  if (other) a[Q.other] = other;
  return { id: "resp-" + String(seq).padStart(4, "0"), timestamp: at(day, hh), answers: a };
};
const RESPONSES = [
  resp(12, 10, 5, 4, 3, 5, "", "Yes", ["Formulas", "Apps Script"], "More breaks, please."),
  resp(12, 11, 4, 4, 2, 4, "", "Yes", ["Apps Script"]),
  resp(12, 13, 5, 5, 4, 5, 3, "Yes", ["Charts", "Apps Script"], "Great examples."),
  resp(12, 15, 3, 2, 2, 3, "", "Maybe", ["Formulas"], "Too fast after lunch."),
  resp(13, 9, 4, 5, 3, 4, "", "Yes", ["Apps Script", "Pivot tables"]),
  resp(13, 10, 2, 3, 1, 3, 2, "No", [], "The projector kept failing."),
  resp(13, 14, 5, 4, 4, 5, "", "Yes", ["Charts"]),
  resp(14, 9, 4, 4, 3, 4, "", "Yes", ["Apps Script", "Formulas"]),
];
const EXTRA = [
  resp(15, 9, 5, 5, 4, 5, 4, " Yes ", ["Apps Script"]),
  resp(15, 10, 4, 4, 3, 4, 5, "Yes", ["Charts", "Apps Script"]),
  resp(15, 11, 3, 4, 2, 4, 4, "Maybe", ["Formulas"]),
  resp(15, 12, 5, 5, 3, 5, "", "Yes", []),
];
const FORM_ID = "form-workshop-feedback";
const FORM = (responses) => [{ id: FORM_ID, title: "Spreadsheet Skills Workshop feedback", accepting: true, items: ITEMS, responses }];
const SET = [["Setting", "Value"], ["Survey Name", "Spreadsheet Skills Workshop feedback"], ["Minimum Responses", 3], ["Form ID", FORM_ID]];
const MAP = [["Question", "Category"], [Q.rel, "Content"], [Q.ex, "Content"], [Q.pace, "Delivery"], [Q.qa, "Delivery"], [Q.venue, "Venue"], [Q.rec, "Overall"], [Q.topics, "Next steps"]];
const ds = (label, sheets, forms) => ({ label, sheets, forms });
const BASE = { "Survey Settings": SET, "Question Map": MAP };
const DASH = [["Category", "Question", "Type", "Responses", "Average", "Top-2 %", "Top Answer", "Note"],
  ["Content", Q.rel, "Scale", 8, 4, 75, "5 (3 of 8)", ""],
  ["Content", Q.ex, "Scale", 8, 3.88, 75, "4 (4 of 8)", ""],
  ["Delivery", Q.pace, "Scale", 8, 2.75, 25, "3 (3 of 8)", ""],
  ["Delivery", Q.qa, "Scale", 8, 4.13, 75, "5 (3 of 8)", ""],
  ["Venue", Q.venue, "Scale", 2, 2.5, 0, "3 (1 of 2)", "Too few responses (2 of 3)"],
  ["Overall", Q.rec, "Choice", 8, "", "", "Yes (6 of 8)", ""],
  ["Next steps", Q.topics, "Checkbox", 7, "", "", "Apps Script (5 of 7)", ""]];
const CATS = [["Category", "Questions", "Scored Answers", "Average", "Top-2 %", "Status"],
  ["Content", 2, 16, 3.94, 75, "Good"],
  ["Delivery", 2, 16, 3.44, 50, "Needs attention"],
  ["Venue", 1, 2, 2.5, 0, "Too few responses"],
  ["Overall", 1, 0, "", "", "Not scored"],
  ["Next steps", 1, 0, "", "", "Not scored"]];
const LOG = "Spreadsheet Skills Workshop feedback: 8 responses, 7 questions in 5 categories. Lowest: Delivery 3.44. Not on the map: Other comments.";
const MENU = ["Build dashboard→buildSurveyDashboard"];
const setCell = (sheet, a1, value) => ({ op: "setCell", sheet, a1, value });
const D_CELL = (a1, value) => ({ type: "cell", sheet: "Survey Dashboard", a1, value });
const C_CELL = (a1, value) => ({ type: "cell", sheet: "Category Summary", a1, value });
const SPREAD_FN = `/** Logs how many answers each point of one scale question received. */
function scaleSpread(title) {
  const form = FormApp.openById(readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SURVEY_CONFIG.settingsSheet).getDataRange().getValues()).formId);
  const q = collectAnswers(form).questions[title || "The pace was right"];
  const counts = [];
  for (let p = q.lower; p <= q.upper; p++) counts.push(p + ": " + q.values.filter(v => Number(v) === p).length);
  console.log(counts.join(", "));
  return counts;
}`;
const TRACE = JSON.stringify(DASH.slice(1).map(r => [r[1], r[0] + " · " + r[2] + " · " + r[3] + " responses", r[4] !== "" ? "average " + r[4] + ", top-2 " + r[5] + "%" : r[6]]));

export default {
  number: 44,
  difficulty: "Intermediate",
  learningMinutes: 55,
  quickVideoMinutes: 8,
  completeVideoMinutes: 20,
  description: "A survey dashboard built straight from a Google Form: for every question it counts responses, calculates the average and top-2-box percentage of rating scales and finds the most common choice; a Question Map groups questions into categories, which get a pooled score and a status. Questions with too few answers are flagged instead of over-interpreted.",
  problem: "Survey results sit in Google Forms' summary charts, one question at a time. Nobody can see at a glance which part of the workshop scored lowest, a question answered by two people looks as solid as one answered by everyone, and comparing categories means copying numbers by hand.",
  audience: "Trainers, HR teams, teachers, event organisers and anyone who runs feedback surveys.",
  value: "One click turns every response into two tidy sheets that show the weakest category first and say when there is not enough data to judge.",
  preview: "With the sample data the Spreadsheet Skills Workshop feedback form has eight responses to five rating questions, a recommendation question, a checkbox list of next topics and a comment box. Building the dashboard shows Content as Good (3.94), Delivery as Needs attention (3.44, dragged down by the pace question at 2.75), Venue as Too few responses because only two people answered it, and Apps Script as the most wanted next topic.",
  prerequisites: ["Project 41 (building forms).", "Project 17 or any project that summarises sheet data."],
  services: ["FormApp", "SpreadsheetApp"],
  learningObjectives: [
    "Read every response of a form with FormApp and group answers by question title.",
    "Read the bounds of a scale question to calculate top-box percentages correctly.",
    "Calculate averages, top-2-box percentages and the most common answer per question.",
    "Group questions into categories with a mapping sheet and pool their scores.",
    "Flag results based on too few responses instead of reporting them as solid.",
    "Rebuild a derived dashboard safely on every run without touching the form.",
  ],
  concepts: {
    js: [
      { name: "Objects as dictionaries", text: "questions[title] and counts[answer] collect values by name." },
      { name: "Array.prototype.reduce()", text: "Sums, pooled counts and the most common answer." },
      { name: "[].concat(value)", text: "Treats a single answer and a checkbox list the same way." },
      { name: "Number.isInteger()", text: "Validates Minimum Responses." },
      { name: "Math.round(n * 100) / 100", text: "Two decimals without turning the number into text." },
    ],
    services: [
      { name: "FormApp.openById()", text: "Opens the survey form, read-only." },
      { name: "Form.getItems() and ScaleItem.getUpperBound()", text: "Question titles, types and scale bounds." },
      { name: "Form.getResponses() and ItemResponse.getResponse()", text: "Every answer: text, or a list for checkboxes." },
      { name: "Sheet.clearContents() and Range.setValues()", text: "Rebuild the dashboard sheets." },
    ],
    classes: [
      { name: "Dashboard row", text: "Category, Question, Type, Responses, Average, Top-2 %, Top Answer, Note." },
      { name: "Category row", text: "Category, Questions, Scored Answers, Average, Top-2 %, Status." },
    ],
    methods: [
      { name: "Form.getItems()", returns: "Item[]", params: "", text: "Every question, in form order.", context: "Any (needs Forms authorization)", doc: "https://developers.google.com/apps-script/reference/forms/form#getItems()" },
      { name: "Item.asScaleItem()", returns: "ScaleItem", params: "", text: "Treats a SCALE item as a ScaleItem to read its bounds.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/item#asScaleItem()" },
      { name: "ScaleItem.getUpperBound()", returns: "Integer", params: "", text: "The highest point of the scale.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/scale-item#getUpperBound()" },
      { name: "Form.getResponses()", returns: "FormResponse[]", params: "", text: "Every submission.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
      { name: "ItemResponse.getResponse()", returns: "Object", params: "", text: "A String for scales and choices, a String[] for checkboxes.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/item-response#getResponse()" },
    ],
    mistakes: [
      "Averaging scale answers without converting the text \"4\" to a number.",
      "Counting an unanswered optional question as a zero.",
      "Assuming every scale runs from 1 to 5.",
      "Reporting a result from two responses as if it were reliable.",
      "Matching questions by position, so a new question shifts every category.",
    ],
    limitations: [
      "Categories pool scores from scale questions only; mixing 1–5 and 1–10 scales in one category is not meaningful.",
      "Text answers are not analysed; the most common text answer is shown only if you map a text question.",
      "Grid questions are not summarised.",
      "Ties for the most common answer go to the answer seen first.",
    ],
  },
  requirements: [
    "Survey Settings: Survey Name, Minimum Responses, Form ID.",
    "Question Map: Question (the exact title in the form) and Category.",
    "buildSurveyDashboard(): read all responses, write one Survey Dashboard row per mapped question and one Category Summary row per category, flag too few responses, and log the lowest category and unmapped questions.",
    "Never change the form or its responses.",
  ],
  entry: "buildSurveyDashboard",
  functions: [
    { name: "buildSurveyDashboard", label: "Build the dashboard", file: "Code.gs" },
    { name: "onOpen", label: "Add the Survey menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSurvey", label: "Create the sheets and a practice survey form", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Answers, statistics, categories and the dashboard sheets" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the statistics" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and a practice feedback form" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Question Map",
  outputSheet: "Category Summary",
  datasets: {
    sample: ds("Sample (8 responses, 7 mapped questions in 5 categories)", BASE, FORM(RESPONSES)),
    larger: ds("Larger (12 responses, extra spaces in a choice, more venue answers)", BASE, FORM(RESPONSES.concat(EXTRA))),
    invalid: ds("Invalid (a Question Map row has no category)", Object.assign({}, BASE, { "Question Map": MAP.map(r => r[0] === Q.pace ? [Q.pace, ""] : r) }), FORM(RESPONSES)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Category Summary after buildSurveyDashboard", dataset: "sample", run: "buildSurveyDashboard", table: CATS, expect: [{ type: "sheetValues", sheet: "Category Summary", range: "A1:F6", values: CATS }] },
    { label: "Execution log", dataset: "sample", run: "buildSurveyDashboard", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Survey Settings (name, Minimum Responses, Form ID)", "Question Map (exact question title → category)", "Survey Dashboard and Category Summary (rebuilt on every run)"],
    values: [{ key: "Minimum Responses", value: "3", note: "fewer answers are flagged Too few responses" }, { key: "topBox", value: "2", note: "SURVEY_CONFIG: the highest 2 points of each scale" }, { key: "strong / good", value: "4 / 3.5", note: "SURVEY_CONFIG thresholds for Strong and Good; below is Needs attention" }],
    scriptProperties: [],
    folderIds: [{ key: "Form ID", note: "Survey Settings; the part of the form's edit URL after /d/" }],
    api: "None. FormApp and SpreadsheetApp are built-in services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Settings and map", kind: "data", highlight: "h5", input: "Survey Settings, Question Map", output: "{ formId, minResponses }, [{ question, category }]", methods: ["Range.getValues()"], text: "Validated first.", errors: "Question Map row 4 has no category …" },
      { id: "collect", label: "Answers by title", kind: "process", highlight: "h1", input: "The form", output: "{ title: { type, values, upper } }", methods: ["Form.getItems()", "Form.getResponses()"], text: "Scale bounds included.", errors: "No item with the given ID could be found …" },
      { id: "stats", label: "Question statistics", kind: "process", highlight: "h2", input: "Answers", output: "Average, top-2 %, top answer", methods: ["ItemResponse.getResponse()"], text: "Blanks are not responses.", errors: "" },
      { id: "cats", label: "Category summary", kind: "process", highlight: "h3", input: "Question statistics", output: "Pooled score and status", methods: ["Array.prototype.reduce()"], text: "Too few responses are flagged.", errors: "" },
      { id: "write", label: "Dashboard sheets", kind: "output", highlight: "h4", input: "Rows", output: "Two sheets", methods: ["Sheet.clearContents()", "Range.setValues()"], text: "Rebuilt every run.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Every answer, by question title", file: "Code.gs", start: "function collectAnswers(form) {", end: "  return { total: responses.length, questions: questions };",
      explain: "First every answerable item becomes an entry keyed by its title, with its type and, for a scale, its bounds. Then each response's ItemResponses are added to the entry with the same title. Section headers have no answers and are skipped.",
      why: "Titles connect the form to the Question Map; bounds make top-box percentages right for any scale.",
      input: "8 responses", output: "questions[\"The pace was right\"].values = [\"3\", \"2\", \"4\", …]",
      methods: ["Form.getItems()", "Item.getType()", "Item.asScaleItem()", "ScaleItem.getUpperBound()", "Form.getResponses()", "ItemResponse.getResponse()"], concepts: ["grouping", "metadata"],
      risks: "Assuming 1–5 would give wrong percentages on a 1–10 scale.",
      modify: "Skip responses submitted before a given date." },
    { id: "h2", title: "Statistics for one question", file: "Code.gs", start: "function questionStats(m, q) {", end: "  if (best !== null) out.top = best + \" (\" + counts[best] + \" of \" + values.length + \")\";",
      explain: "Blank answers are dropped first, so an optional question is not dragged down by zeros. Scale answers arrive as text and are converted with Number before averaging. The top-2 box counts answers in the highest two points. Every type gets a most common answer; checkbox lists are counted per option.",
      why: "These are the three numbers people ask for: how many answered, how good, and what most people chose.",
      input: "Pace: 3, 2, 4, 2, 3, 1, 4, 3", output: "8 responses, 2.75, 25 %, 3 (3 of 8)",
      methods: ["Array.prototype.filter()", "Array.prototype.reduce()", "Number()"], concepts: ["descriptive statistics", "missing values"],
      risks: "Number(\"\") is 0: without the blank filter an unanswered question scores badly.",
      modify: "Add the median." },
    { id: "h3", title: "Categories and their status", file: "Code.gs", start: "function categorySummary(stats, minResponses) {", end: "  if (n < minResponses) return \"Too few responses\";",
      explain: "Questions are grouped by category in the order of the Question Map. The scale scores of a category are pooled, so a question answered by everyone counts more than one answered by two people. statusFor() turns the pooled average into Strong, Good or Needs attention, unless there are fewer scored answers than Minimum Responses.",
      why: "Managers read categories; the status words make the dashboard readable without a chart.",
      input: "Delivery: pace 2.75 and questions 4.13", output: "3.44, Needs attention",
      methods: ["Array.prototype.reduce()", "Array.prototype.concat()"], concepts: ["aggregation", "thresholds"],
      risks: "Averaging the two question averages instead of pooling hides how many people answered each.",
      modify: "Add a Weakest Question column." },
    { id: "h4", title: "Rebuild the dashboard", file: "Code.gs", start: "function writeTable_(ss, name, headers, rows) {", end: "  sh.setFrozenRows(1);",
      explain: "The dashboard sheets only contain results, so each run clears them and writes headers and rows again. The sheet is created on the first run.",
      why: "Derived data is safe to rebuild; the form and the map are the sources.",
      input: "7 rows", output: "Survey Dashboard rewritten",
      methods: ["Spreadsheet.insertSheet()", "Sheet.clearContents()", "Range.setValues()", "Sheet.setFrozenRows()"], concepts: ["derived data"],
      risks: "Typing notes into the dashboard loses them on the next run; keep notes elsewhere.",
      modify: "Add a run date above the table." },
    { id: "h5", title: "Check the settings first", file: "Code.gs", start: "function readSettings(values) {", end: "  return { name: String(map[\"Survey Name\"] || \"Survey\").trim(), formId: formId, minResponses: min };",
      explain: "Settings are read by name. A missing Form ID or a Minimum Responses that is not a whole number of 1 or more stops the run before anything is written.",
      why: "A wrong threshold would silently change every status.",
      input: "Minimum Responses: \"three\"", output: "Error: Minimum Responses must be a whole number of 1 or more.",
      methods: ["Number.isInteger()"], concepts: ["validation"],
      risks: "Treating a blank threshold as 0 would hide the Too few responses flag.",
      modify: "Read the Strong and Good thresholds from the sheet." },
  ],
  buildSteps: [
    { title: "Look at the survey", action: "Open Survey Settings, Question Map and the Forms tab.", control: "Data tab", data: "Eight responses, eight questions, seven of them mapped.", expected: "Which question is not on the map?", explain: "Other comments: text is not scored.", checkpoint: { label: "Settings and the map are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Question Map", rows: 8 }, { type: "rowCount", sheet: "Survey Settings", rows: 4 }] } },
    { title: "Collect the answers", action: "Write collectAnswers(). Click Check Step (it builds the dashboard; the statistics come next).", control: "Check Step", code: STAGE2, expected: "The log counts 8 responses and names Other comments.", explain: "Answers by title.", checkpoint: { label: "Every response is read", cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [{ type: "log", includes: "8 responses, 7 questions" }, { type: "log", includes: "Not on the map: Other comments." }] }] } },
    { title: "Question statistics", action: "Write questionStats(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Averages, top-2 % and top answers.", explain: "Blanks are not responses.", checkpoint: { label: "The dashboard is right", cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [{ type: "sheetValues", sheet: "Survey Dashboard", range: "A1:H8", values: DASH }] }] } },
    { title: "Categories", action: "Write categorySummary(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Content Good, Delivery Needs attention, Venue Too few responses.", explain: "Pooled scores.", checkpoint: { label: "Categories are right", cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [{ type: "sheetValues", sheet: "Category Summary", range: "A1:F6", values: CATS }, { type: "log", equals: LOG }] }] } },
    { title: "Run it again", action: "Click Check Step: it builds the dashboard twice.", control: "Check Step", code: "@solution", expected: "The same rows, the form unchanged.", explain: "Rebuilt, never appended.", checkpoint: { label: "Repeated runs give the same result", cases: [{ dataset: "sample", runs: ["buildSurveyDashboard", "buildSurveyDashboard"], expect: [{ type: "rowCount", sheet: "Survey Dashboard", rows: 8 }, { type: "rowCount", sheet: "Category Summary", rows: 6 }, { type: "formsUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Lower the bar", start: "sample", predict: { question: "Minimum Responses becomes 2. What is Venue's status?", choices: ["Needs attention", "Too few responses", "Good"], answer: "Needs attention" }, change: "Set Survey Settings!B3 to 2.", ops: [setCell("Survey Settings", "B3", 2)], run: "buildSurveyDashboard", expected: "Venue is judged on two answers: 2.5, Needs attention.", expect: [C_CELL("F4", "Needs attention"), D_CELL("H6", "")], explain: "The threshold decides when a number is trusted." },
    { id: "e2", title: "Move a question", start: "sample", predict: { question: "\"Questions were answered well\" moves to Content. What is Content's status?", choices: ["Strong", "Good", "Needs attention"], answer: "Strong" }, change: "Set Question Map!B5 to Content.", ops: [setCell("Question Map", "B5", "Content")], run: "buildSurveyDashboard", expected: "Content pools 24 answers (4.00, Strong); Delivery is the pace question alone (2.75).", expect: [C_CELL("B2", 3), C_CELL("D2", 4), C_CELL("F2", "Strong"), C_CELL("D3", 2.75)], explain: "Categories are data, not code." },
    { id: "e3", title: "Map the comments", start: "sample", predict: { question: "Other comments is mapped to a Comments category. Is Comments scored?", choices: ["No, text is not scored", "Yes"], answer: "No, text is not scored" }, change: "Add Other comments → Comments to the Question Map.", ops: [setCell("Question Map", "A9", Q.other), setCell("Question Map", "B9", "Comments")], run: "buildSurveyDashboard", expected: "A Text row with 4 responses; Comments is Not scored and nothing is left off the map.", expect: [D_CELL("C9", "Text"), D_CELL("D9", 4), C_CELL("F7", "Not scored"), { type: "log", notIncludes: "Not on the map" }], explain: "Text is counted, not averaged." },
    { id: "e4", title: "One enthusiastic response", start: "sample", predict: { question: "A ninth person answers 5 to everything, venue included. Which category is now lowest?", choices: ["Venue", "Delivery", "Content"], answer: "Venue" }, change: "Add a response with 5 for every scale.", ops: [{ op: "addResponse", form: FORM_ID, id: "resp-0099", timestamp: at(14, 12), answers: { [Q.rel]: 5, [Q.ex]: 5, [Q.pace]: 5, [Q.qa]: 5, [Q.venue]: 5, [Q.rec]: "Yes", [Q.topics]: ["Charts"] } }], run: "buildSurveyDashboard", expected: "Venue now has 3 answers (3.33) and is judged: it is the lowest.", expect: [{ type: "log", includes: "9 responses" }, { type: "log", includes: "Lowest: Venue 3.33." }], explain: "Reaching the threshold changes what is reported." },
    { id: "e5", title: "A very high bar", start: "sample", predict: { question: "Minimum Responses becomes 20. Does the log name a lowest category?", choices: ["No", "Yes"], answer: "No" }, change: "Set Survey Settings!B3 to 20.", ops: [setCell("Survey Settings", "B3", 20)], run: "buildSurveyDashboard", expected: "Every scored category is Too few responses; no lowest is named.", expect: [C_CELL("F2", "Too few responses"), { type: "log", notIncludes: "Lowest" }], explain: "Better no conclusion than a weak one." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the dashboard", objective: "Follow the numbers from answers to categories.", instructions: "Use the trace, the dashboard sheets and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Build the dashboard.", "Look at the pace question.", "How many answered the venue question?"], verify: { answers: [{ q: "What is the average for The pace was right?", accept: ["2.75"] }, { q: "How many people answered the venue question?", accept: ["2", "two"] }, { q: "Which topic do most people want next?", accept: ["Apps Script", "apps script"] }] }, solution: { text: "2.75; 2 (so it is flagged); Apps Script (5 of 7)." }, explanation: "Every number has a source you can find." },
    { id: "x2", kind: "modify", title: "Stricter thresholds", objective: "Change the status rules in the configuration.", instructions: "Make Good start at 3.95 by changing SURVEY_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Content (3.94) becomes Needs attention.", hints: ["Look at the top of Code.gs.", "good.", "3.95."], verify: { cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [C_CELL("F2", "Needs attention")] }] }, solution: { patches: [{ file: "Code.gs", find: "  good: 3.5,", replace: "  good: 3.95," }] }, explanation: "Thresholds are a policy decision; keep them in one place." },
    { id: "x3", kind: "build", title: "The spread of one scale", objective: "Write a report function.", instructions: "Add scaleSpread(title). For The pace was right it logs: 1: 1, 2: 2, 3: 3, 4: 2, 5: 0.", starter: { dataset: "sample", code: "solution" }, expected: "1: 1, 2: 2, 3: 3, 4: 2, 5: 0", hints: ["Reuse readSettings() and collectAnswers().", "Loop from q.lower to q.upper.", "Compare Number(v) with each point."], verify: { cases: [{ dataset: "sample", run: "scaleSpread", expect: [{ type: "log", equals: "1: 1, 2: 2, 3: 3, 4: 2, 5: 0" }] }, { dataset: "larger", run: "scaleSpread", expect: [{ type: "log", equals: "1: 1, 2: 3, 3: 5, 4: 3, 5: 0" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function statusFor(average, n, minResponses) {", replace: SPREAD_FN + "\n\nfunction statusFor(average, n, minResponses) {" }] }, explanation: "A distribution shows what an average hides." },
    { id: "x4", kind: "test", title: "Test the blank filter", objective: "Protect questionStats() with a test.", instructions: "Add a test: answers \"5\", \"\" and \"3\" give an average of 4. Verify runs your tests on the real code and on a version that keeps blanks.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use the scale() helper in runAllTests.", "questionStats(m(\"X\"), scale([5, \"\", 3])).average.", "Expect 4."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  const values = q.values.filter(v => Array.isArray(v) ? v.length > 0 : String(v).trim() !== \"\");", replace: "  const values = q.values.slice();" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches blanks counted as zero" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"blank answers are not responses\"", replace: "    test_(\"blank answers do not lower the average\", () => {\n      assertEqual_(questionStats(m(\"X\"), scale([5, \"\", 3])).average, 4);\n    }),\n    test_(\"blank answers are not responses\"" }] }, explanation: "The blank filter is one line that decides whether optional questions are fair." },
    { id: "x5", kind: "extend", title: "Name the weakest question", objective: "Add a column to the category summary.", instructions: "Add a \"Weakest Question\" header after Status. For scored categories write the scale question with the lowest average; otherwise leave it blank.", starter: { dataset: "sample", code: "solution" }, expected: "Delivery's weakest question is The pace was right.", hints: ["Add the header to categoryHeaders.", "In categorySummary(), sort the category's scale questions by average.", "Add c.weakest to the row in buildSurveyDashboard()."], verify: { cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [C_CELL("G1", "Weakest Question"), C_CELL("G3", Q.pace), C_CELL("G2", Q.ex), C_CELL("G5", "")] }] }, solution: { patches: [{ file: "Code.gs", find: "\"Average\", \"Top-2 %\", \"Status\"],", replace: "\"Average\", \"Top-2 %\", \"Status\", \"Weakest Question\"]," }, { file: "Code.gs", find: "cats.map(c => [c.category, c.questions, c.n, c.average, c.top2, c.status])", replace: "cats.map(c => [c.category, c.questions, c.n, c.average, c.top2, c.status, c.weakest || \"\"])" }, { file: "Code.gs", find: "    return { category: category, questions: list.length, n: scores.length, average: average,", replace: "    const weakest = list.filter(s => s.scores.length).sort((a, b) => a.average - b.average)[0].question;\n    return { weakest: weakest, category: category, questions: list.length, n: scores.length, average: average," }] }, explanation: "A category status is more useful with the question to fix first." },
  ],
  investigations: [
    { id: "d1", title: "A question went missing", scenario: "Someone shortened the pace question in the form to Pace. The next dashboard shows a Missing row and Delivery suddenly looks strong.", start: "sample", ops: [{ op: "addForm", id: FORM_ID, title: "Spreadsheet Skills Workshop feedback", items: ITEMS.map(i => i.title === Q.pace ? Object.assign({}, i, { title: "Pace" }) : i), responses: [] }].concat(RESPONSES.map(r => ({ op: "addResponse", form: FORM_ID, id: r.id, timestamp: r.timestamp, answers: Object.fromEntries(Object.entries(r.answers).map(([k, v]) => [k === Q.pace ? "Pace" : k, v])) }))), expected: "Delivery 3.44, Needs attention", actual: "Ran without an error, but the pace row says Missing / Not found in the form, Delivery shows 4.13 Strong and the log lists Pace as not on the map.", symptoms: ["A Missing row", "A category improved overnight", "The log lists an unmapped question"], objective: "Find why the pace answers are no longer counted.", hints: ["Look at the Forms tab: what is the question called?", "Compare it with the Question Map.", "Questions are matched by exact title."], cause: { question: "What is the cause?", options: ["The question was renamed in the form, so its title no longer matches the Question Map", "Minimum Responses is too high", "The pace answers are blank", "The form is closed"], answer: 0 }, fix: { solution: false, ops: [setCell("Question Map", "A4", "Pace")] }, verify: { cases: [{ useCurrentState: true, run: "buildSurveyDashboard", expect: [C_CELL("D3", 3.44), C_CELL("F3", "Needs attention")] }] }, explanation: "The Question Map is the contract between the form and the dashboard. When a title changes, update the map, not the code.", prevention: "Check the log's Not on the map list after every edit to the form." },
    { id: "d2", title: "Venue looks terrible", scenario: "After a refactor the venue question shows an average of 0.63 and 8 responses, although only two people answered it.", start: "sample", patches: [{ file: "Code.gs", find: "  const values = q.values.filter(v => Array.isArray(v) ? v.length > 0 : String(v).trim() !== \"\");", replace: "  const values = q.values.concat(Array(Math.max(0, 8 - q.values.length)).fill(\"\")).filter(v => !Array.isArray(v) || v.length > 0);" }], expected: "Venue: 2 responses, 2.5", actual: "Ran without an error, but every question shows 8 responses and the venue average is 0.63.", symptoms: ["An optional question scores very low", "Response counts are all 8", "Checkbox counts look right"], objective: "Find why unanswered questions count as zero.", hints: ["What does Number(\"\") return?", "Which answers does the new line keep?", "Compare with the original filter."], cause: { question: "What is the cause?", options: ["The new line pads every question to 8 answers with blanks and no longer drops them, so blanks become 0", "The venue question has a 1–10 scale", "Two people chose 0", "The Question Map is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [D_CELL("D6", 2), D_CELL("E6", 2.5)] }] }, explanation: "Missing is not zero. Dropping blanks before any calculation keeps optional questions fair.", prevention: "Keep the blank-answer test in Tests.gs." },
    { id: "d3", title: "Everything is in the top box", scenario: "After a change the top-2 percentage is 100 for every scale question, even the pace question with many 2s and 3s.", start: "sample", patches: [{ file: "Code.gs", find: "  return scores.filter(s => s > upper - SURVEY_CONFIG.topBox).length;", replace: "  return scores.filter(s => s > upper - SURVEY_CONFIG.topBox * 3).length;" }], expected: "Pace top-2: 25 %", actual: "Ran without an error, but every Top-2 % is 100 or close to it.", symptoms: ["Top-2 % is 100 almost everywhere", "Averages are right", "Statuses did not change"], objective: "Find why the top box counts almost every answer.", hints: ["On a 1–5 scale, which scores are in the top 2?", "Work out upper - topBox * 3.", "Compare with the original topCount()."], cause: { question: "What is the cause?", options: ["The cut-off became 5 - 6 = -1, so every score is above it", "The scale bounds are wrong", "Blank answers count", "Scores are text"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildSurveyDashboard", expect: [D_CELL("F4", 25), D_CELL("F2", 75)] }] }, explanation: "Top-2 means scores above upper - 2, so 4 and 5 on a 1–5 scale.", prevention: "Keep the top-2 test in Tests.gs and check one value by hand." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are blank answers removed before averaging?", options: ["Number(\"\") is 0, so unanswered optional questions would score badly", "Blanks are errors", "Forms does not allow blanks", "To save time"], answer: 0, explain: "Missing is not zero.", misconception: "A blank is not a low rating.", codeRef: "h2", concept: "Missing values" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the dashboard flag Too few responses?", options: ["A result from very few people is unreliable and should not be compared as if it were solid", "Google Forms needs it", "To hide bad results", "It makes the sheet shorter"], answer: 0, explain: "Sample size.", misconception: "2.5 from two people is not the same evidence as 2.5 from eight.", codeRef: "h3", concept: "Reliability" },
    { id: "q3", category: "method", type: "mc", q: "How does the script find the highest point of a rating scale?", options: ["item.asScaleItem().getUpperBound()", "item.getMax()", "Assume 5", "response.getScore()"], answer: 0, explain: "Read it from the form.", misconception: "Not every scale is 1–5.", codeRef: "h1", concept: "Scale items" },
    { id: "q4", category: "method", type: "mc", q: "What does ItemResponse.getResponse() return for a checkbox question?", options: ["An array of the chosen options", "One string with commas", "A number", "A Choice object"], answer: 0, explain: "A String[].", misconception: "Scales and choices return a string; checkboxes a list.", codeRef: "h2", concept: "Response types" },
    { id: "q5", category: "prediction", type: "predict", q: "Scale 1–5, answers 5, 4, 3, 2. What is the Top-2 %?", answer: "50", accept: ["50", "50%", "50 %"], explain: "4 and 5 are the top two: 2 of 4.", misconception: "Not 25: 4 counts too.", codeRef: "h2", concept: "Top box" },
    { id: "q6", category: "prediction", type: "predict", q: "Minimum Responses is 3 and a category has 2 scored answers averaging 4.5. What is its status?", answer: "Too few responses", accept: ["Too few responses", "too few responses"], explain: "The count is checked first.", misconception: "Not Strong.", codeRef: "h3", concept: "Thresholds" },
    { id: "q7", category: "debugging", type: "mc", q: "A category's score jumps after someone edits the form. What do you check first?", options: ["Whether a question title changed and now shows as Missing", "The Gmail drafts", "The time zone", "Minimum Responses"], answer: 0, explain: "Titles are the contract.", misconception: "The log names unmapped questions.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are the dashboard sheets cleared and rewritten on every run?", options: ["They only hold results derived from the form, which is the source of truth", "To save storage", "setValues() requires it", "To send a notification"], answer: 0, explain: "Derived data.", misconception: "Never type notes into a rebuilt sheet.", codeRef: "h4", concept: "Derived data" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the top-box filter: scores.filter(s => s > upper - ____)", answer: "SURVEY_CONFIG.topBox", accept: ["SURVEY_CONFIG.topBox", "2", "topBox"], explain: "Above upper - 2 means the top two points.", misconception: ">= upper - 2 would include three points.", codeRef: "h2", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "What other data could you summarise by category like this?", answer: "Course evaluations, customer satisfaction, employee engagement, audit checklists, product ratings.", rubric: ["Names a rating source", "Names the categories", "Says what the minimum count protects against"], explain: "Any rated data with groups.", misconception: "It is not only for workshops.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "survey results dashboard", focus: "how answers are grouped by question title, how blanks and scale bounds are handled and how categories get their status",
    planVars: { SURVEY: "a course evaluation survey" },
    planTask: "I want a Google Apps Script that reads all responses of {{SURVEY}} in Google Forms, calculates averages, top-2-box percentages and most common answers per question, groups questions into categories from a mapping sheet and flags results with too few responses.",
    modifyVars: { FEATURES: "A median column; a comparison with last term's results; a Weakest Question column" },
    modifyTask: "Add these features: {{FEATURES}}. Keep matching by question title, keep the too-few-responses flag and never change the form.",
    modifyTitle: "Grow the survey dashboard", modifyWhen: "When people ask more questions of the results.",
    symptom: "A category score changed after someone edited the form",
    constraints: "Answers by question title; blanks are not responses; scale bounds from the form; pooled category scores; too few responses flagged; the form is never changed",
  }),
  tests: [
    { id: "t1", name: "Question statistics are right", kind: "local", dataset: "sample", run: "buildSurveyDashboard", expect: [{ type: "sheetValues", sheet: "Survey Dashboard", range: "A1:H8", values: DASH }], explain: "Averages, top-2 %, top answers and the flag." },
    { id: "t2", name: "Categories and the log are right", kind: "local", dataset: "sample", run: "buildSurveyDashboard", expect: [{ type: "sheetValues", sheet: "Category Summary", range: "A1:F6", values: CATS }, { type: "log", equals: LOG }], explain: "Pooled scores and statuses." },
    { id: "t3", name: "Rebuilding gives the same result and leaves the form alone", kind: "local", dataset: "sample", runs: ["buildSurveyDashboard", "buildSurveyDashboard"], expect: [{ type: "rowCount", sheet: "Survey Dashboard", rows: 8 }, { type: "formsUnchanged" }], explain: "Derived sheets." },
    { id: "t4", name: "A map row without a category stops the run", kind: "local", dataset: "invalid", run: "buildSurveyDashboard", expect: [{ type: "throws", message: "Question Map row 4 has no category: The pace was right" }, { type: "sheetExists", sheet: "Survey Dashboard", not: true }], explain: "Fail before writing." },
    { id: "t5", name: "Larger data: trimmed choices and more venue answers", kind: "local", dataset: "larger", run: "buildSurveyDashboard", expect: [D_CELL("G7", "Yes (9 of 12)"), D_CELL("D6", 5), D_CELL("E6", 3.6), C_CELL("F4", "Good")], explain: "Extra spaces do not create a second Yes." },
    { id: "t6", name: "A missing question is flagged", kind: "local", dataset: "sample", ops: [setCell("Question Map", "A4", "Pace")], run: "buildSurveyDashboard", expect: [D_CELL("C4", "Missing"), D_CELL("H4", "Not found in the form"), { type: "log", includes: "Not on the map: The pace was right, Other comments." }], explain: "Visible, not silent." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupSurvey", "setupSurvey", "onOpen"], expect: [{ type: "menu", name: "Survey", items: MENU }, { type: "formCount", count: 1 }, { type: "rowCount", sheet: "Question Map", rows: 5 }], explain: "Idempotent setup creates one form." },
    { id: "t9", name: "Real Google Forms: answer your own survey", kind: "manual", manual: "Install the script, run setupSurvey, open the form's link from the log and answer it three or four times with different ratings, leaving some questions blank. Run buildSurveyDashboard and compare the numbers with the Responses tab in Google Forms. Delete the practice form afterwards.", explain: "Checked with a real form." },
  ],
  extension: {
    title: "Compare with the previous survey",
    brief: "Add a Previous Form ID setting. When it is set, add a Change column to Category Summary with the difference between this survey's and the previous survey's category averages.",
    requirements: ["Match categories by name.", "Leave Change blank when either side is not scored.", "Never change either form."],
    acceptance: ["A category that went from 3.2 to 3.6 shows +0.4.", "Without Previous Form ID the sheet looks as before.", "All existing tests pass."],
    hints: ["Run collectAnswers() on both forms.", "Reuse questionStats() and categorySummary().", "Round the difference with round2()."],
  },
  reflection: ["Which surveys do you summarise by hand today?", "What is your minimum number of responses before you trust a result?", "Who decides the categories?", "Would you show the dashboard to the people who answered?", "When is a median more honest than an average?"],
  reliability: {
    runTwice: "Both dashboard sheets are cleared and rebuilt from the form, so a second run gives the same rows; the form is only read.",
    missingData: "A missing Form ID, an invalid Minimum Responses or a map row without a category stops the run before writing; questions missing from the form get a Missing row; blank answers are not counted.",
    serviceFails: "Nothing is written until all statistics are calculated, so a failure while reading the form leaves the previous dashboard in place.",
    permissions: "The current spreadsheet and Google Forms (read responses). No Gmail, no Drive changes.",
    resources: "Writes Survey Dashboard and Category Summary. Never changes the form or its responses.",
    recovery: "Fix the Question Map or settings and build again; the dashboard sheets can be deleted at any time.",
  },
  install: workInstall({
    forms: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupSurvey() once: it creates Survey Settings, a Question Map and a practice feedback form, and writes the form's ID. Or paste the ID of your own form and type its exact question titles into the Question Map.",
    run: "buildSurveyDashboard (or Survey → Build dashboard after reloading).",
    verify: "Survey Dashboard has one row per mapped question and Category Summary one row per category; the log names the lowest category and any unmapped questions.",
    troubleshoot: [
      { problem: "No item with the given ID could be found", fix: "The Form ID in Survey Settings is wrong, or the form is not shared with you." },
      { problem: "A row says Missing / Not found in the form", fix: "The title in the Question Map differs from the form; copy the exact title." },
    ],
    reset: "Delete the Survey Dashboard and Category Summary sheets; they are rebuilt on the next run.",
  }),
  recording: {
    hook: "In this lesson we'll turn Google Form responses into a survey dashboard with Apps Script: averages, top-2-box scores, the most common answers and a status for each category.",
    objectives: ["Read every response", "Calculate question statistics", "Summarise categories", "Flag too few responses"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "One chart per question.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The survey", show: "Forms tab.", click: "Run tab → Forms", type: "", highlight: "", explain: "Eight responses.", expected: "The simulated form.", action: { tab: "run", sheet: "@forms" } },
      { title: "The Question Map", show: "Data tab.", click: "Data tab → Question Map", type: "", highlight: "", explain: "Titles to categories.", expected: "Seven rows.", action: { tab: "data" } },
      { title: "Collect the answers", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "By title, with bounds.", expected: "collectAnswers highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Question statistics", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Blanks dropped.", expected: "questionStats highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Build", show: "Run tab.", click: "Function menu → Build the dashboard → Run", type: "", highlight: "h3", explain: "Two sheets.", expected: "Category Summary.", action: { tab: "run", run: "buildSurveyDashboard", sheet: "Category Summary" } },
      { title: "Move a question", show: "Experiment 2.", click: "Experiments → Move a question", type: "", highlight: "h3", explain: "Categories are data.", expected: "Content becomes Strong.", action: { tab: "experiments" } },
      { title: "Too few responses", show: "Experiment 1.", click: "Experiments → Lower the bar", type: "", highlight: "h3", explain: "The threshold.", expected: "Venue judged.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Venue looks terrible", type: "", highlight: "h2", explain: "Missing is not zero.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the survey dashboard", type: "", highlight: "", explain: "Medians and comparisons.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a survey dashboard. Next, we'll find free appointment slots in Google Calendar and propose them without booking anything.",
    optional: "Show the larger dataset: \" Yes \" with spaces still counts as Yes.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupSurvey and complete the authorization.", "Answer the practice form a few times.", "Run buildSurveyDashboard.", "Compare with the form's Responses tab.", "Delete the practice form."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Survey Results Dashboard from Google Forms",
    alt: "Analyse Google Forms Survey Results by Category with Apps Script",
    thumbnail: "A feedback form beside a category table with Strong, Good and Needs attention tags, text \"Survey results in one click\".",
    chapters: ["Survey results by hand", "Answers by title", "Blanks and scale bounds", "Averages and top-2 box", "Categories", "Too few responses", "Rebuilding the dashboard", "Debug the terrible venue", "Extend with AI"],
  },
  officialReferences: [
    { label: "Form.getItems()", url: "https://developers.google.com/apps-script/reference/forms/form#getItems()" },
    { label: "ScaleItem class", url: "https://developers.google.com/apps-script/reference/forms/scale-item" },
    { label: "ItemResponse.getResponse()", url: "https://developers.google.com/apps-script/reference/forms/item-response#getResponse()" },
    { label: "Sheet.clearContents()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
  ],
  glossary: [
    ["Top-2 box", "The share of answers in the two highest points of a rating scale."],
    ["Scale bounds", "The lowest and highest points a rating question allows."],
    ["Question Map", "The sheet that assigns each question title to a category."],
    ["Pooled score", "The average of all answers in a category, not the average of question averages."],
    ["Minimum responses", "The number of answers below which a result is flagged instead of judged."],
    ["Derived sheet", "A sheet that only holds results calculated from other data and can be rebuilt."],
  ],
};
