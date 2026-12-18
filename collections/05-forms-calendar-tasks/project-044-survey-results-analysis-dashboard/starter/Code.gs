/**
 * Project 44 — Survey Results Analysis Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const SURVEY_CONFIG = {
  settingsSheet: "Survey Settings",
  mapSheet: "Question Map",
  dashboardSheet: "Survey Dashboard",
  categorySheet: "Category Summary",
  dashboardHeaders: ["Category", "Question", "Type", "Responses", "Average", "Top-2 %", "Top Answer", "Note"],
  categoryHeaders: ["Category", "Questions", "Scored Answers", "Average", "Top-2 %", "Status"],
  topBox: 2,
  strong: 4,
  good: 3.5,
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Survey")
    .addItem("Build dashboard", "buildSurveyDashboard")
    .addToUi();
}

/** Reads the form, calculates the statistics and rewrites both dashboard sheets. */
function buildSurveyDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, SURVEY_CONFIG.settingsSheet).getDataRange().getValues());
  const map = readMap(sheet_(ss, SURVEY_CONFIG.mapSheet).getDataRange().getValues());
  const form = FormApp.openById(settings.formId);
  const survey = collectAnswers(form);
  const stats = map.map(m => questionStats(m, survey.questions[m.question]));
  stats.forEach(s => { if (s.type !== "Missing" && s.responses < settings.minResponses) s.note = "Too few responses (" + s.responses + " of " + settings.minResponses + ")"; });
  const cats = categorySummary(stats, settings.minResponses);
  writeTable_(ss, SURVEY_CONFIG.dashboardSheet, SURVEY_CONFIG.dashboardHeaders, stats.map(s => [s.category, s.question, s.type, s.responses, s.average, s.top2, s.top, s.note]));
  writeTable_(ss, SURVEY_CONFIG.categorySheet, SURVEY_CONFIG.categoryHeaders, cats.map(c => [c.category, c.questions, c.n, c.average, c.top2, c.status]));
  const unmapped = Object.keys(survey.questions).filter(t => !map.some(m => m.question === t));
  const scored = cats.filter(c => c.average !== "" && c.status !== "Too few responses").sort((a, b) => a.average - b.average);
  console.log(settings.name + ": " + survey.total + " responses, " + map.length + " questions in " + cats.length + " categories." +
    (scored.length ? " Lowest: " + scored[0].category + " " + scored[0].average.toFixed(2) + "." : "") +
    (unmapped.length ? " Not on the map: " + unmapped.join(", ") + "." : ""));
  return cats;
}

/** Every answerable question of the form, by title, with all its answers. */
function collectAnswers(form) {
  // Step 2: one entry per answerable question title ({ type, values, lower, upper for scales }), then push every ItemResponse's answer into it.
  return { total: 0, questions: {} };
}

/** Statistics for one mapped question. q is undefined when the form has no question with that title. */
function questionStats(m, q) {
  // Step 3: responses (non-blank answers), average and top-2 % for scales, the most common answer, or "Not found in the form".
  return { category: m.category, question: m.question, type: "", responses: 0, average: "", top2: "", top: "", note: "", scores: [], upper: 0 };
}

/** One row per category, in the order of the Question Map. Scores are pooled across the category's scale questions. */
function categorySummary(stats, minResponses) {
  // Step 4: one row per category in map order: pooled scale scores, average, top-2 % and statusFor(), or Not scored.
  return [];
}

function statusFor(average, n, minResponses) {
  if (n < minResponses) return "Too few responses";
  if (average >= SURVEY_CONFIG.strong) return "Strong";
  if (average >= SURVEY_CONFIG.good) return "Good";
  return "Needs attention";
}

/** How many scores are in the top box: the highest SURVEY_CONFIG.topBox points of the scale. */
function topCount(scores, upper) {
  return scores.filter(s => s > upper - SURVEY_CONFIG.topBox).length;
}

function typeLabel(type) {
  return { SCALE: "Scale", MULTIPLE_CHOICE: "Choice", LIST: "Choice", CHECKBOX: "Checkbox", TEXT: "Text", PARAGRAPH_TEXT: "Text", DATE: "Date" }[type] || type;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const formId = String(map["Form ID"] || "").trim();
  if (!formId) throw new Error("Survey Settings needs a Form ID.");
  const min = Number(map["Minimum Responses"]);
  if (!Number.isInteger(min) || min < 1) throw new Error("Minimum Responses must be a whole number of 1 or more.");
  return { name: String(map["Survey Name"] || "Survey").trim(), formId: formId, minResponses: min };
}

function readMap(values) {
  const out = [];
  values.slice(1).forEach((r, i) => {
    const question = String(r[0]).trim();
    if (!question) return;
    const category = String(r[1]).trim();
    if (!category) throw new Error("Question Map row " + (i + 2) + " has no category: " + question);
    out.push({ question: question, category: category });
  });
  if (!out.length) throw new Error("The Question Map is empty.");
  return out;
}

function writeTable_(ss, name, headers, rows) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupSurvey() first.");
  return sh;
}
