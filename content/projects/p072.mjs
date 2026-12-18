// Project 72 — AI Spreadsheet Insights Generator. Authored lesson content.
// Source code lives in collections/08-gemini-ai/project-072-ai-spreadsheet-insights-generator/.
import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, gsFunctions, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/08-gemini-ai/project-072-ai-spreadsheet-insights-generator/";
const CODE_URL = new URL(DIR + "solution/Code.gs", import.meta.url), GEM_URL = new URL(DIR + "solution/Gemini.gs", import.meta.url);
const SRC = fs.readFileSync(CODE_URL, "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s72.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkInsight: S.checkInsight, factsUnchanged_: S.factsUnchanged_ });
const STAGE3 = stubFunctions(SRC, { factsUnchanged_: S.factsUnchanged_ });
const G = gsFunctions([GEM_URL, CODE_URL], ["buildFacts", "promptId_"]);

// Sample sales (fictional): [units, revenue] for East Starter, East Team, West Starter, West Team, North Starter, North Team.
const MONTHS = {
  "2026-01": [[40, 2000], [12, 3600], [30, 1500], [10, 3000], [20, 1000], [5, 1500]],
  "2026-02": [[38, 1900], [13, 3900], [28, 1400], [9, 2700], [22, 1100], [6, 1800]],
  "2026-03": [[45, 2250], [16, 4800], [25, 1250], [7, 2100], [30, 1500], [9, 2700]],
};
const APRIL = { "2026-04": [[48, 2400], [17, 5100], [24, 1200], [6, 1800], [34, 1700], [10, 3000]] };
const REG = ["East", "East", "West", "West", "North", "North"];
const toRows = (months) => Object.keys(months).flatMap(m => months[m].map((x, i) => ({ month: m, region: REG[i], product: i % 2 ? "Team plan" : "Starter plan", units: x[0], revenue: x[1] })));
const HEAD = ["Month", "Region", "Product", "Units", "Revenue"];
const sheetOf = (rows) => [HEAD].concat(rows.map(r => ["'" + r.month, r.region, r.product, r.units, r.revenue]));
const ROWS = toRows(MONTHS), ROWS4 = toRows(Object.assign({}, MONTHS, APRIL));
const FACTS = G.buildFacts(ROWS), FACTS4 = G.buildFacts(ROWS4);
const factsText = (f) => f.map(x => x.id + ": " + x.label + " = " + x.value).join("\n");
const FACTS_TABLE = (f) => [["ID", "Fact", "Value"]].concat(f.map(x => [x.id, x.label, "'" + x.value]));
const ins = (kind, title, text, evidence) => ({ kind, title, text, evidence });
const ANSWER = [
  ins("trend", "March was the strongest month", "Revenue rose 14.1% from February to March, reaching 14600.", ["F2", "F3"]),
  ins("comparison", "East leads every region", "East brought in 18450, 46.1% of all revenue.", ["F4"]),
  ins("risk", "West is shrinking", "West revenue fell 25.6% between January and March.", ["F7"]),
  ins("opportunity", "North is growing fastest", "North grew 68% from January to March, the fastest of any region.", ["F7"]),
  ins("comparison", "The Team plan carries the business", "The Team plan earned 65% of revenue, almost twice the Starter plan.", ["F5"]),
];
const STATUS = ["Supported", "Supported", "Supported", "Supported", "Check: 65 not found in F5"];
const table = (list, status) => [["#", "Kind", "Title", "Insight", "Evidence", "Status"]].concat(list.map((i, n) => [n + 1, i.kind, i.title, i.text, i.evidence.join(", "), status[n]]));
const AFTER = table(ANSWER, STATUS);
const ANSWER4 = [
  ins("trend", "April set a new high", "Revenue reached 15200 in 2026-04, up 4.1% on March.", ["F2", "F3"]),
  ins("risk", "West keeps falling", "West fell 33.3% from January to April.", ["F7"]),
  ins("opportunity", "Grow the Team plan in North", "North Team plan sales reached 3000 in April.", ["F9"]),
];
const MATCH = ["F1:", "East: 18450"];
const fx = ai(MATCH, { insights: ANSWER }, { input: 380 });
const fx4 = ai(["2026-04: 15200"], { insights: ANSWER4 }, { input: 395 });
const TOK = fx.body.usage.total_tokens;
const LOG1 = "Wrote 5 insight(s) from 7 facts: 4 supported, 1 to check (" + TOK + " tokens, Gemini).";
const UP = "Insights are up to date: the facts have not changed since the last run.";
const ERR = "Sales row 8: Revenue is not a number. Fix the data before asking for insights.";
const INVALID = sheetOf(ROWS).map((r, i) => (i === 7 ? r.slice(0, 4).concat(["TBC"]) : r));

const ds = (label, sheets, http, props) => Object.assign({ label, sheets, http }, props ? { props: { script: props } } : {});
const I = (a1, value) => ({ type: "cell", sheet: "Insights", a1, value });
const I_CHECK = { type: "sheetValues", sheet: "Insights", values: AFTER };
const MENU = ["Generate insights→generateInsights", "Ask again (ignore saved facts)→refreshInsights"];
const SUMMARY_FN = `/** Logs how many insights are Supported, to Check and Rejected. */
function insightSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INSIGHTS.insightsSheet).getDataRange().getValues().slice(1);
  const count = (word) => rows.filter(r => String(r[5]).indexOf(word) === 0).length;
  const text = "Supported: " + count("Supported") + ", Check: " + count("Check") + ", Rejected: " + count("Rejected");
  console.log(text);
  return text;
}`;
const ROUND_PATCH = [{ file: "Code.gs", find: "  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0);", replace: "  const rounded = source.map(n => String(Math.round(Number(n))));\n  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0 && rounded.indexOf(n) < 0);" }];
const TRACE = JSON.stringify([
  ["readSales", "18 rows", "every Units and Revenue value is a number"],
  ["buildFacts", "totals, shares, changes", "7 facts, F1–F7, written to Facts"],
  ["factsUnchanged_", "Script Property insightsFacts", "different: ask for insights"],
  ["askGemini_", "only the 7 facts are sent, never the rows", "5 insights with evidence IDs"],
  ["checkInsight", "IDs exist; numbers appear in the cited facts", "4 Supported, 1 Check (65)"],
  ["Insights + Script Properties", "one setValues; remember the facts", "a second run sends nothing"],
]);

export default {
  number: 72,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 25,
  description: "An insights generator that writes short, checkable observations about a sales table. The script calculates the facts itself (totals, shares and changes) and lists them with IDs in a Facts sheet. Only those facts, never the raw rows, are sent to Gemini, which must cite the fact IDs behind every insight. Each insight is checked: unknown fact IDs are rejected and numbers that do not appear in the cited facts are flagged. When the data has not changed, no request is sent at all.",
  problem: "Every month someone writes a paragraph about the sales numbers for the team meeting. It takes an hour, and sometimes a number in the paragraph does not match the sheet.",
  audience: "Anyone who summarizes spreadsheet numbers for other people.",
  value: "A first draft of the commentary in seconds, with every claim traceable to a calculated fact, and numbers that do not match flagged before anyone reads them.",
  preview: "With the sample data the script calculates seven facts from 18 sales rows and asks for insights. Four are Supported; the fifth says the Team plan earned 65% of revenue, while the fact says 65.3%, so it is marked Check. Running again sends nothing because the facts have not changed.",
  prerequisites: ["Project 71 (Gemini.gs, schemas, bring-your-own-AI mode).", "Project 07 or another dashboard project, helpful."],
  services: ["Gemini API", "UrlFetchApp", "PropertiesService", "SpreadsheetApp"],
  learningObjectives: [
    "Let code calculate the numbers and let the AI only describe them.",
    "Send summarized facts instead of raw rows to protect data and reduce cost.",
    "Require evidence references in a schema and check them against the facts.",
    "Detect numbers in generated text that are not supported by the evidence.",
    "Skip the request when the inputs have not changed.",
    "Refuse to analyse data that is not clean.",
  ],
  concepts: {
    js: [
      { name: "Grouping with filter and reduce", text: "sum(rows.filter(r => r.region === k)) totals one group." },
      { name: "Distinct values", text: "filter((v, i, a) => a.indexOf(v) === i) keeps the first of each." },
      { name: "Regular expressions", text: "numbersIn() finds every number in a sentence." },
      { name: "Rounding", text: "Math.round(x * 10) / 10 gives one decimal place." },
      { name: "Fingerprints", text: "promptId_(factsText) tells whether the facts changed." },
    ],
    services: [
      { name: "Gemini Interactions API", text: "Structured insights with evidence IDs." },
      { name: "PropertiesService.getScriptProperties()", text: "Remembers the fingerprint of the last facts (insightsFacts)." },
      { name: "Range.setNumberFormat(\"@\")", text: "Keeps fact values as text." },
    ],
    classes: [
      { name: "Fact", text: "{ id: \"F4\", label, value } calculated by the script." },
      { name: "Insight", text: "{ kind, title, text, evidence: [\"F4\"] } from the AI, plus a status." },
    ],
    methods: [
      { name: "Properties.setProperty(key, value)", returns: "Properties", params: "String, String", text: "Stores the facts fingerprint.", context: "Any", doc: "https://developers.google.com/apps-script/reference/properties/properties#setProperty(String,String)" },
      { name: "Properties.deleteProperty(key)", returns: "Properties", params: "String", text: "Ask again forgets the fingerprint.", context: "Any", doc: "https://developers.google.com/apps-script/reference/properties/properties#deleteProperty(String)" },
      { name: "Range.setNumberFormat(numberFormat)", returns: "Range", params: "String", text: "\"@\" means plain text.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String)" },
      { name: "Sheet.clearContents()", returns: "Sheet", params: "", text: "Facts and Insights are rebuilt each time.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Through askGemini_() in Gemini.gs.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
    ],
    mistakes: [
      "Asking the AI to add up numbers; language models are not calculators.",
      "Sending every row when a few totals would do.",
      "Accepting an insight without checking where its numbers came from.",
      "Calling the API every time the menu is clicked, even when nothing changed.",
      "Analysing a sheet with typing mistakes such as TBC in a number column.",
    ],
    limitations: [
      "The number check catches numbers that do not appear in the evidence; it cannot tell whether a sentence draws the right conclusion.",
      "Rounded numbers (65 for 65.3) are flagged on purpose; Exercise 5 relaxes that.",
      "Facts are only as good as the data: the script refuses rows that are not numbers but cannot spot a wrong number.",
      "In the lesson every answer is prepared in the documented response format; no model runs.",
      "Insights are a draft for a person to read and edit, not a report to send automatically.",
    ],
  },
  requirements: [
    "generateInsights(): read and check Sales, calculate facts, write Facts, skip when the facts are unchanged, ask for insights, check each one, write Insights, remember the facts.",
    "Facts are calculated by the script and are the only data sent.",
    "Each insight cites one or more fact IDs; unknown IDs → Rejected; numbers not in the cited facts → Check; otherwise Supported.",
    "A non-numeric Units or Revenue stops the run before any request.",
    "refreshInsights() forgets the saved facts and asks again.",
  ],
  entry: "generateInsights",
  functions: [
    { name: "generateInsights", label: "Generate insights", file: "Code.gs" },
    { name: "refreshInsights", label: "Ask again (ignore saved facts)", file: "Code.gs" },
    { name: "onOpen", label: "Add the AI Insights menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInsights", label: "Create a practice Sales sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Facts, prompt, evidence checks and output" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Project 71)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice Sales sheet" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sales",
  outputSheet: "Insights",
  datasets: {
    sample: ds("Sample (18 sales rows, January to March)", { Sales: sheetOf(ROWS) }, [fx, fx4], AI_PROPS),
    larger: ds("Larger (April added; the March insights are already in the sheet)", { Sales: sheetOf(ROWS4), Facts: FACTS_TABLE(FACTS), Insights: AFTER }, [fx, fx4], Object.assign({ insightsFacts: G.promptId_(factsText(FACTS)) }, AI_PROPS)),
    invalid: ds("Invalid (one Revenue cell says TBC)", { Sales: INVALID }, [fx], AI_PROPS),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Insights after generateInsights", dataset: "sample", run: "generateInsights", table: AFTER, expect: [I_CHECK] },
    { label: "Execution log of generateInsights", dataset: "sample", run: "generateInsights", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Sales (Month | Region | Product | Units | Revenue; Month as yyyy-MM text)", "Facts (ID | Fact | Value, rebuilt every run)", "Insights (# | Kind | Title | Insight | Evidence | Status)"],
    values: [{ key: "maxInsights", value: "5", note: "INSIGHTS: the schema's maxItems" }, { key: "instructions", value: "4 lines", note: "INSIGHTS: the editable prompt" }],
    scriptProperties: [{ key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }, { key: "insightsFacts", value: "set by the script", note: "Fingerprint of the facts behind the current insights" }],
    folderIds: [],
    api: "Gemini Interactions API with a JSON schema; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "facts", label: "Calculate facts", kind: "data", highlight: "h1", input: "Sales rows", output: "Facts F1–F7", methods: ["Range.getValues()"], text: "Code does the arithmetic.", errors: ERR },
      { id: "skip", label: "Skip when unchanged", kind: "process", highlight: "h4", input: "Facts text", output: "Ask or skip", methods: ["PropertiesService.getScriptProperties()"], text: "A fingerprint of the facts.", errors: "" },
      { id: "ask", label: "Ask for insights", kind: "process", highlight: "h2", input: "Facts only", output: "Insights with evidence", methods: ["UrlFetchApp.fetch()"], text: "Schema with evidence IDs.", errors: "has more than 5 items" },
      { id: "check", label: "Check and write", kind: "output", highlight: "h3", input: "Insights", output: "Insights sheet", methods: ["Range.setValues()"], text: "Supported, Check or Rejected.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Code calculates, AI describes", file: "Code.gs", start: "function buildFacts(rows) {", end: "  add(\"Total units\", rows.reduce((n, r) => n + r.units, 0));",
      explain: "The script adds up revenue by month, region and product, works out shares and changes, and numbers each fact F1, F2 and so on. These facts are written to the Facts sheet and are the only data the AI sees.",
      why: "Arithmetic in code is exact and testable; the AI's job is only to put the facts into words.",
      input: "18 rows", output: "F1 Total revenue = 40000 …",
      methods: ["Array.prototype.filter()", "Array.prototype.reduce()"], concepts: ["separation of concerns", "data minimization"],
      risks: "Sending raw rows would share more data than needed and invite the model to calculate.",
      modify: "Add a fact for the best-selling product in the last month." },
    { id: "h2", title: "Evidence is part of the schema", file: "Code.gs", start: "function insightSchema() {", end: "            evidence: { type: \"array\", minItems: 1, items: { type: \"string\" } },",
      explain: "Each insight must have a kind from a fixed list, a short title, a text of at most 300 characters and at least one evidence ID. maxItems limits the answer to five insights.",
      why: "Asking for evidence makes every claim traceable, and the schema makes the request fail loudly when the format is wrong.",
      input: "5 insights", output: "accepted",
      methods: ["schemaProblems_() in Gemini.gs"], concepts: ["structured output"],
      risks: "Without minItems an insight could cite nothing.",
      modify: "Shorter titles (Exercise 2)." },
    { id: "h3", title: "Check every claim", file: "Code.gs", start: "function checkInsight(insight, byId) {", end: "  if (missing.length) return \"Check: \" + missing.join(\", \") + \" not found in \" + insight.evidence.join(\", \");",
      explain: "An insight that cites a fact ID that does not exist is rejected. Otherwise every number in its text must appear in the cited facts; any that does not is listed in a Check status for a person to look at.",
      why: "Generated text can sound right while quoting a number that is not in your data. This check catches the most common slip.",
      input: "65% with F5 = 65.3%", output: "Check: 65 not found in F5",
      methods: ["Array.prototype.filter()"], concepts: ["grounding", "verification"],
      risks: "Building the evidence from the labels alone would flag everything (Investigation 2).",
      modify: "Accept rounded numbers (Exercise 5)." },
    { id: "h4", title: "Nothing changed, nothing sent", file: "Code.gs", start: "function factsUnchanged_(ss, factsText) {", end: "  return !!last && last === promptId_(factsText) && !!ss.getSheetByName(INSIGHTS.insightsSheet);",
      explain: "After a successful run the script stores a fingerprint of the facts in Script Properties. If the next run calculates exactly the same facts and the Insights sheet is still there, it stops without a request.",
      why: "Clicking the menu twice should not cost twice. When the data changes, the fingerprint changes and new insights are requested.",
      input: "Same 18 rows", output: "Insights are up to date",
      methods: ["Properties.getProperty()"], concepts: ["caching", "idempotency"],
      risks: "Ignoring the fingerprint leaves old insights after new data arrives (Investigation 3).",
      modify: "Show the date of the last insights in the log." },
    { id: "h5", title: "Clean data first", file: "Code.gs", start: "function readSales(values) {", end: "    if (typeof r[4] !== \"number\" || r[4] < 0) throw new Error(where + \"Revenue is not a number. Fix the data before asking for insights.\");",
      explain: "Every non-empty row needs a month, region and product, and Units and Revenue must be numbers that are not negative. The first problem stops the run with the row number.",
      why: "Insights about wrong data are worse than none; better to stop and say which cell to fix.",
      input: "Revenue TBC in row 8", output: ERR,
      methods: ["Range.getValues()", "typeof"], concepts: ["validation"],
      risks: "Skipping bad rows silently would change the totals without anyone knowing.",
      modify: "Report every bad row at once instead of the first." },
  ],
  buildSteps: [
    { title: "Look at the data", action: "Open Sales.", control: "Data tab", data: "Three months, three regions, two plans.", expected: "Which region had the most revenue in March?", explain: "East (7050)", checkpoint: { label: "Sales is loaded", noCode: true, expect: [{ type: "cell", sheet: "Sales", a1: "B14", value: "East" }] } },
    { title: "Calculate the facts", action: "Write buildFacts(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Seven facts in the Facts sheet.", explain: "Code does the arithmetic.", checkpoint: { label: "Facts are calculated", cases: [{ dataset: "sample", run: "generateInsights", expect: [{ type: "sheetValues", sheet: "Facts", values: FACTS_TABLE(FACTS) }] }] } },
    { title: "Check the claims", action: "Write checkInsight(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Insight 5 is marked Check.", explain: "Numbers must come from the evidence.", checkpoint: { label: "Unsupported numbers are flagged", cases: [{ dataset: "sample", run: "generateInsights", expect: [I_CHECK, { type: "log", equals: LOG1 }] }] } },
    { title: "Skip when nothing changed", action: "Write factsUnchanged_(). Click Check Step: it runs twice.", control: "Check Step", code: "@solution", expected: "The second run sends nothing.", explain: "A fingerprint of the facts.", checkpoint: { label: "No request when the facts are the same", cases: [{ dataset: "sample", runs: ["generateInsights", "generateInsights"], expect: [{ type: "log", equals: UP }, { type: "requestCount", count: 1 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Fewer insights", start: "sample", predict: { question: "maxInsights becomes 3 but the answer has 5. What happens?", choices: ["The schema check stops the run", "Only 3 are written", "All 5 are written"], answer: "The schema check stops the run" }, change: "Change INSIGHTS.maxInsights to 3.", patches: [{ file: "Code.gs", find: "  maxInsights: 5,", replace: "  maxInsights: 3," }], run: "generateInsights", expected: "Error: … answer.insights has more than 3 items.", expect: [{ type: "throws", message: "has more than 3 items" }, { type: "sheetExists", sheet: "Insights", not: true }], explain: "In live mode the schema is sent with the request, so the model is asked for at most 3; the check still protects you." },
    { id: "e2", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. What happens?", choices: ["The prompt waits in AI Exchange", "An error", "Insights are written anyway"], answer: "The prompt waits in AI Exchange" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "generateInsights", expected: "No request; AI Exchange waits; Facts are written.", expect: [{ type: "requestCount", count: 0 }, { type: "cell", sheet: "AI Exchange", a1: "B2", value: "insights on 7 facts" }, { type: "sheetExists", sheet: "Facts" }], explain: "Paste the facts prompt into any AI assistant you may use." },
    { id: "e3", title: "A missing number", start: "sample", predict: { question: "Sales!E8 is cleared. What happens?", choices: ["The run stops before any request", "The total is lower", "The AI guesses"], answer: "The run stops before any request" }, change: "Clear Sales!E8.", ops: [{ op: "setCell", sheet: "Sales", a1: "E8", value: "" }], run: "generateInsights", expected: ERR, expect: [{ type: "throws", message: "Sales row 8: Revenue is not a number" }, { type: "requestCount", count: 0 }], explain: "Clean data first." },
    { id: "e4", title: "Rate limited", start: "sample", predict: { question: "Gemini answers 429 twice. What is in the spreadsheet afterwards?", choices: ["Facts, but no Insights", "Nothing at all", "Old insights"], answer: "Facts, but no Insights" }, change: "Add a prepared 429 answer.", ops: [{ op: "addFixture", fixture: aiError(MATCH, 429) }], run: "generateInsights", expected: "Two requests, then an error; Facts exists, Insights does not.", expect: [{ type: "throws", message: "Gemini answered 429" }, { type: "sheetExists", sheet: "Facts" }, { type: "sheetExists", sheet: "Insights", not: true }], explain: "The facts are useful on their own; try the insights later." },
    { id: "e5", title: "A made-up fact", start: "sample", predict: { question: "One insight cites F9, which does not exist. Its status?", choices: ["Rejected: cites unknown fact F9", "Supported", "The run stops"], answer: "Rejected: cites unknown fact F9" }, change: "Add a prepared answer whose first insight cites F9.", ops: [{ op: "addFixture", fixture: ai(MATCH, { insights: [ins("trend", "Steady growth", "Revenue grew every month.", ["F9"])].concat(ANSWER.slice(1)) }, { input: 380 }) }], run: "generateInsights", expected: "Row 1: Rejected: cites unknown fact F9.", expect: [I("F2", "Rejected: cites unknown fact F9"), { type: "log", includes: "3 supported, 2 to check" }], explain: "Evidence IDs make invented sources easy to catch." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the insights", objective: "Explain one run.", instructions: "Run Generate insights, look at Facts, Insights and the request body in the Requests tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the rows in Facts.", "Which insight is not Supported?", "Search the request body for a single sales row."], verify: { answers: [{ q: "How many facts were sent?", accept: ["7", "seven"] }, { q: "Which insight number needs checking?", accept: ["5", "five", "#5"] }, { q: "Are the individual Sales rows sent to Gemini? (yes or no)", accept: ["no", "No"] }] }, solution: { text: "7; 5; no." }, explanation: "Facts only, checked claims." },
    { id: "x2", kind: "modify", title: "Shorter titles", objective: "Tighten the schema.", instructions: "Limit insight titles to 40 characters.", starter: { dataset: "sample", code: "solution" }, expected: "The request schema says maxLength 40 for title.", hints: ["insightSchema().", "title: { type: \"string\", maxLength: … }.", "40."], verify: { cases: [{ dataset: "sample", run: "generateInsights", expect: [{ type: "request", payloadIncludes: "\"title\":{\"type\":\"string\",\"maxLength\":40}" }, I_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "            title: { type: \"string\", maxLength: 60 },", replace: "            title: { type: \"string\", maxLength: 40 }," }] }, explanation: "The schema travels with the request." },
    { id: "x3", kind: "build", title: "An insight summary", objective: "Count statuses.", instructions: "Add insightSummary(): after the sample run it logs Supported: 4, Check: 1, Rejected: 0.", starter: { dataset: "sample", code: "solution" }, expected: "Supported: 4, Check: 1, Rejected: 0", hints: ["Status is column F (index 5).", "Statuses start with a word.", "indexOf(word) === 0."], verify: { cases: [{ dataset: "sample", runs: ["generateInsights", "insightSummary"], expect: [{ type: "log", equals: "Supported: 4, Check: 1, Rejected: 0" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu: forget the last facts", replace: SUMMARY_FN + "\n\n/** Menu: forget the last facts" }] }, explanation: "A quick health check of the draft." },
    { id: "x4", kind: "test", title: "Test thousands separators", objective: "Protect numbersIn().", instructions: "Add a test: numbersIn(\"18,450 and 2.5\") gives [\"18450\", \"2.5\"]. Verify runs your tests on the real code and on a version that keeps the commas.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(numbersIn(…), […]).", "Strings, not numbers.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return (String(text).match(/\\d+(?:[.,]\\d+)*/g) || []).map(s => s.replace(/,(?=\\d{3}\\b)/g, \"\"));", replace: "  return String(text).match(/\\d+(?:[.,]\\d+)*/g) || [];" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch numbers that keep their commas" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an unknown fact is rejected\"", replace: "    test_(\"thousands separators are removed\", () => {\n      assertEqual_(numbersIn(\"18,450 and 2.5\"), [\"18450\", \"2.5\"]);\n    }),\n    test_(\"an unknown fact is rejected\"" }] }, explanation: "Generated text often writes 18,450 while the facts say 18450." },
    { id: "x5", kind: "extend", title: "Accept rounding", objective: "Relax the number check on purpose.", instructions: "Accept a whole number in the text when a cited number rounds to it (65 for 65.3), so insight 5 becomes Supported.", starter: { dataset: "sample", code: "solution" }, expected: "5 supported, 0 to check.", hints: ["Make a list of the cited numbers rounded with Math.round().", "A text number is fine if it is in either list.", "Change only checkInsight()."], verify: { cases: [{ dataset: "sample", run: "generateInsights", expect: [I("F6", "Supported"), { type: "log", includes: "5 supported, 0 to check" }] }] }, solution: { patches: ROUND_PATCH }, explanation: "Decide deliberately how strict the check should be." },
  ],
  investigations: [
    { id: "d1", title: "TBC", scenario: "The monthly insights failed this morning; nobody can see what is wrong with the AI.", start: "invalid", expected: LOG1, actual: "Error: " + ERR, symptoms: ["No request in the Requests tab", "No Facts sheet", "The message names row 8"], objective: "Find the real problem.", hints: ["Was Gemini even called?", "Open Sales row 8.", "What should Revenue contain?"], cause: { question: "What is the cause?", options: ["Row 8's Revenue is the text TBC, so the script refuses to calculate facts", "Gemini is down", "The key expired", "The schema is wrong"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Sales", a1: "E8", value: 1900 }] }, verify: { cases: [{ useCurrentState: true, run: "generateInsights", expect: [{ type: "log", equals: LOG1 }] }] }, explanation: "The AI was never the problem: validation stopped bad data at the door.", prevention: "Add data validation (Project 04) to the Revenue column." },
    { id: "d2", title: "Everything needs checking", scenario: "After a refactor, every insight says Check, even 'Revenue rose 14.1% … reaching 14600'.", start: "sample", patches: [{ file: "Code.gs", find: "  const source = numbersIn(insight.evidence.map(id => byId[id].label + \" \" + byId[id].value).join(\" \"));", replace: "  const source = numbersIn(insight.evidence.map(id => byId[id].label).join(\" \"));" }], expected: "4 supported, 1 to check", actual: "Wrote 5 insight(s) from 7 facts: 0 supported, 5 to check", symptoms: ["Insight 1 says Check: 14.1, 14600 not found", "The Facts sheet is right", "The answer is the same as before"], objective: "Find why correct numbers are not found.", hints: ["Which text is searched for numbers?", "Look at how source is built.", "Where do the numbers live in a fact?"], cause: { question: "What is the cause?", options: ["The evidence text is built from the fact labels only, so the values with the numbers are missing", "The AI made up numbers", "numbersIn() is wrong", "The facts are out of date"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateInsights", expect: [I("F2", "Supported"), { type: "log", equals: LOG1 }] }] }, explanation: "A checker that flags everything is ignored as quickly as one that flags nothing.", prevention: "Keep a test with a supported insight (Tests.gs)." },
    { id: "d3", title: "April is missing", scenario: "April's sales were added, but the Insights sheet still talks about March.", start: "larger", patches: [{ file: "Code.gs", find: "  return !!last && last === promptId_(factsText) && !!ss.getSheetByName(INSIGHTS.insightsSheet);", replace: "  return !!last && !!ss.getSheetByName(INSIGHTS.insightsSheet);" }], expected: "Wrote 3 insight(s) from 7 facts", actual: UP, symptoms: ["Facts shows 2026-04", "No request was sent", "Insights still mention March as the newest month"], objective: "Find why new data does not trigger new insights.", hints: ["Compare Facts with Insights.", "When does the script skip the request?", "What should the fingerprint be compared with?"], cause: { question: "What is the cause?", options: ["factsUnchanged_() only checks that a fingerprint exists, not that it matches the new facts", "The AI ignores April", "The cache expired", "April rows are invalid"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "generateInsights", expect: [{ type: "log", includes: "Wrote 3 insight(s) from 7 facts" }, I("F4", "Rejected: cites unknown fact F9")] }] }, explanation: "A cache must be invalidated when its inputs change.", prevention: "Keep the larger-data test (Tests tab, t5)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script calculate the totals instead of asking Gemini to?", options: ["Code arithmetic is exact and testable; language models can make calculation mistakes", "Gemini cannot read numbers", "It is required by Apps Script", "It makes the prompt longer"], answer: 0, explain: "Separation of concerns.", misconception: "Fluent text is not proof of correct arithmetic.", codeRef: "h1", concept: "Grounding" },
    { id: "q2", category: "concept", type: "mc", q: "Why are only the facts sent, not the 18 rows?", options: ["Less data is shared and the prompt is smaller and cheaper", "Rows cannot be sent", "Facts are encrypted", "Gemini refuses tables"], answer: 0, explain: "Data minimization.", misconception: "More data is not always better.", codeRef: "h1", concept: "Privacy" },
    { id: "q3", category: "method", type: "mc", q: "Which schema keyword limits the number of insights?", options: ["maxItems", "maxLength", "maximum", "limit"], answer: 0, explain: "Arrays use maxItems.", misconception: "maxLength is for strings.", codeRef: "h2", concept: "Schemas" },
    { id: "q4", category: "method", type: "mc", q: "Where does the script remember the facts behind the current insights?", options: ["Script Properties (insightsFacts)", "CacheService", "The Facts sheet only", "A cookie"], answer: 0, explain: "A fingerprint in Script Properties.", misconception: "The cache could expire.", codeRef: "h4", concept: "State" },
    { id: "q5", category: "prediction", type: "predict", q: "numbersIn(\"East: 18,450 (46.1%)\") returns which numbers?", answer: "18450, 46.1", accept: ["18450, 46.1", "[\"18450\", \"46.1\"]", "18450 and 46.1"], explain: "Commas removed.", misconception: "Not 18 and 450.", codeRef: "h3", concept: "Regular expressions" },
    { id: "q6", category: "prediction", type: "predict", q: "An insight says 'West fell 25.6%' and cites F7 (West: -25.6%). Its status?", answer: "Supported", accept: ["Supported"], explain: "25.6 appears in F7.", misconception: "The minus sign is not a number.", codeRef: "h3", concept: "Verification" },
    { id: "q7", category: "debugging", type: "mc", q: "New data was added but the insights did not change. What do you check first?", options: ["Whether the run skipped because it thought the facts were unchanged", "The model name", "The key", "The menu"], answer: 0, explain: "Look at the log line.", misconception: "The AI is not ignoring you.", codeRef: "h4", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is insight 5 written with a Check status instead of being dropped?", options: ["A person decides; hiding it would lose a possibly useful observation", "Dropping is not possible", "The schema requires it", "It is supported"], answer: 0, explain: "Flag, don't hide.", misconception: "Automation should not silently filter.", codeRef: "h3", concept: "Human review" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the evidence rule: evidence: { type: \"array\", ________: 1, items: { type: \"string\" } }", answer: "minItems", accept: ["minItems"], explain: "At least one ID.", misconception: "Not minLength.", codeRef: "h2", concept: "Schemas" },
    { id: "q10", category: "transfer", type: "short", q: "Which report do you write by hand, which facts would the script calculate, and what would you check before sharing the text?", answer: "For example a monthly support report: tickets per category, average response time and change from last month; check every number against the facts.", rubric: ["Names a report", "Lists calculated facts", "Describes a check"], explain: "Same pattern.", misconception: "The AI should not do the counting.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "AI spreadsheet insights generator", focus: "why code calculates the facts, how evidence IDs are checked and when the request is skipped",
    planVars: { DATA: "a monthly sales table in Google Sheets" },
    planTask: "I want a Google Apps Script that calculates facts from {{DATA}}, sends only those facts to the Gemini API, asks for 3–5 insights that cite fact IDs, and checks every number against the cited facts.",
    modifyVars: { FEATURES: "A fact for the top product each month; a Google Doc with the supported insights; a weekly trigger that only asks when the data changed" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the calculations in code, facts-only prompts, the evidence check and the fingerprint.",
    modifyTitle: "Grow the insights", modifyWhen: "When the team reads the insights every month.",
    symptom: "Every insight is marked Check",
    constraints: "Calculations in code; only facts sent; evidence IDs in the schema; number check; skip when unchanged; key in Script Properties; human reads before sharing",
  }),
  tests: [
    { id: "t1", name: "The sample insights are checked", kind: "local", dataset: "sample", run: "generateInsights", expect: [I_CHECK, { type: "log", equals: LOG1 }], explain: "Four supported, one flagged." },
    { id: "t2", name: "Facts are calculated by the script", kind: "local", dataset: "sample", run: "generateInsights", expect: [{ type: "sheetValues", sheet: "Facts", values: FACTS_TABLE(FACTS) }, { type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "F7: Change by region" }, { type: "log", notIncludes: KEY }], explain: "Facts only." },
    { id: "t3", name: "A second run sends nothing", kind: "local", dataset: "sample", runs: ["generateInsights", "generateInsights"], expect: [{ type: "log", equals: UP }, { type: "requestCount", count: 1 }], explain: "Fingerprint." },
    { id: "t4", name: "Bad data stops the run", kind: "local", dataset: "invalid", run: "generateInsights", expect: [{ type: "throws", message: ERR }, { type: "requestCount", count: 0 }, { type: "sheetExists", sheet: "Insights", not: true }], explain: "Clean data first." },
    { id: "t5", name: "Larger: new month, new insights", kind: "local", dataset: "larger", run: "generateInsights", expect: [{ type: "sheetValues", sheet: "Facts", values: FACTS_TABLE(FACTS4) }, I("F4", "Rejected: cites unknown fact F9"), { type: "log", includes: "2 supported, 1 to check" }], explain: "The fingerprint changed." },
    { id: "t6", name: "Ask again sends a new request", kind: "local", dataset: "sample", runs: ["generateInsights", "refreshInsights"], expect: [{ type: "requestCount", count: 2 }, { type: "log", equals: LOG1 }], explain: "A manual refresh." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupInsights", "onOpen"], expect: [{ type: "menu", name: "AI Insights", items: MENU }, { type: "cell", sheet: "Sales", a1: "C2", value: "Starter plan" }], explain: "Setup never stores a key." },
    { id: "t9", name: "Real Gemini or bring your own AI", kind: "manual", manual: "In a test spreadsheet run setupInsights (or paste the sample Sales rows). Without a key, run generateInsights, paste the AI Exchange prompt into an AI assistant you may use, paste the JSON answer back and run again. With your own key and a current GEMINI_MODEL, run it and allow access. Read every insight against the Facts sheet before you share it.", explain: "Checked with a real model." },
  ],
  extension: {
    title: "Insights in a Google Doc",
    brief: "Write the Supported insights into a Google Doc (Project 11) with the facts table underneath, ready for a person to edit before the meeting.",
    requirements: ["Only Supported insights go into the Doc.", "Each paragraph ends with its evidence IDs.", "A new Doc per month, never overwriting an edited one."],
    acceptance: ["The Doc lists 4 insights for the sample.", "Running twice does not create a second Doc for the same facts.", "All existing tests pass."],
    hints: ["Store the Doc ID with the facts fingerprint.", "Use DocumentApp.create().", "Copy the facts as a table."],
  },
  reflection: ["Which numbers do you describe in words every month?", "Which facts could code calculate?", "Which claim would hurt most if it were wrong?", "Who reads the draft before it is shared?", "What data should never leave the sheet?"],
  reliability: {
    runTwice: "When the facts are unchanged and Insights exists, the second run sends no request and logs Insights are up to date; Ask again forces a new request.",
    missingData: "A row with a missing month, region or product, or Units or Revenue that is not a number, stops the run before any request; an empty Sales sheet is refused.",
    serviceFails: "429 and 5xx are retried once; then, or on any other error or schema problem, the run stops after writing Facts and before changing Insights.",
    permissions: "The current spreadsheet and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Rebuilds Facts and Insights; stores the insightsFacts fingerprint in Script Properties; AI Exchange only without a key. Sends only the calculated facts.",
    recovery: "Fix the data or key and run again; Ask again forgets the fingerprint; delete Facts and Insights to start over.",
  },
  install: aiInstall({
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupInsights() for a small practice sheet, or use your own Sales sheet with the same columns (Month as yyyy-MM text).",
    run: "generateInsights (or AI Insights → Generate insights after reloading).",
    verify: "Facts lists the calculated facts; each insight cites fact IDs and has a status; a second run says Insights are up to date.",
    reset: "Delete Facts, Insights and AI Exchange, and delete insightsFacts (and your key when done) in Project Settings → Script Properties.",
  }),
  recording: {
    hook: "In this lesson we'll let Gemini write about the numbers in a sheet, while the script does the maths and checks every number the AI uses.",
    objectives: ["Facts in code", "Evidence IDs", "Number checks", "Skip when unchanged"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Monthly commentary.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Sales.", click: "Run tab → Sales", type: "", highlight: "h5", explain: "18 rows.", expected: "The sheet.", action: { tab: "run", sheet: "Sales" } },
      { title: "Generate", show: "Run tab.", click: "Function menu → Generate insights → Run", type: "", highlight: "h3", explain: "4 supported, 1 check.", expected: "Insights.", action: { tab: "run", run: "generateInsights", sheet: "Insights" } },
      { title: "The facts", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Code does the maths.", expected: "buildFacts highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The check", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "65 vs 65.3.", expected: "checkInsight highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "A made-up fact", show: "Experiment 5.", click: "Experiments → A made-up fact", type: "", highlight: "h3", explain: "Rejected.", expected: "F9 caught.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → April is missing", type: "", highlight: "h4", explain: "A stale fingerprint.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the insights", type: "", highlight: "", explain: "A Doc for the meeting.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our insights are drafts with receipts. Next, we'll summarize whole documents.",
    optional: "Show the larger dataset: April arrives and the fingerprint changes.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupInsights and generateInsights without a key, then follow AI Exchange.", "Optionally add your own key and model and run again."],
  },
  publication: {
    title: "Google Apps Script + Gemini Tutorial — Evidence-Based Insights from Google Sheets Data",
    alt: "Let Gemini Explain Your Spreadsheet Numbers, with Every Claim Checked",
    thumbnail: "A Facts sheet with IDs and an insight marked Check, text \"Insights with receipts\".",
    chapters: ["Commentary by hand", "Code calculates the facts", "Facts only", "Evidence in the schema", "Checking numbers", "Skip when unchanged", "Clean data first", "Debug stale insights", "Extend with AI"],
  },
  officialReferences: [
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
    { label: "Properties", url: "https://developers.google.com/apps-script/reference/properties/properties" },
    { label: "Range.setNumberFormat()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String)" },
  ],
  glossary: [
    ["Insight", "A short observation about data that a reader can act on."],
    ["Evidence", "The facts an insight relies on, cited by ID."],
    ["Grounding", "Keeping generated text tied to supplied facts."],
    ["Data minimization", "Sending only the data a task needs."],
    ["Fingerprint", "A short value computed from inputs, used to tell whether they changed."],
    ["Hallucination", "Generated text that states something not supported by the input."],
  ],
};
