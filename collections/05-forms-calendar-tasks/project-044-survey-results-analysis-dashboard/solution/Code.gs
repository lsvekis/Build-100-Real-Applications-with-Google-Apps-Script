/**
 * Project 44 — Survey Results Analysis Dashboard
 * Reads every response of a Google Form, calculates statistics per question
 * (responses, average, top-2-box %, most common answer) and per category
 * (from the Question Map sheet), and writes two dashboard sheets. Questions
 * with too few answers are flagged instead of over-interpreted.
 * Read-only for the form: nothing in Google Forms is changed.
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
  const questions = {};
  form.getItems().forEach(item => {
    const type = String(item.getType());
    if (type === "SECTION_HEADER" || type === "PAGE_BREAK" || type === "IMAGE" || type === "VIDEO") return;
    const q = { type: type, values: [] };
    if (type === "SCALE") {
      const scale = item.asScaleItem();
      q.lower = scale.getLowerBound();
      q.upper = scale.getUpperBound();
    }
    questions[item.getTitle()] = q;
  });
  const responses = form.getResponses();
  responses.forEach(resp => resp.getItemResponses().forEach(ir => {
    const q = questions[ir.getItem().getTitle()];
    if (q) q.values.push(ir.getResponse());
  }));
  return { total: responses.length, questions: questions };
}

/** Statistics for one mapped question. q is undefined when the form has no question with that title. */
function questionStats(m, q) {
  const out = { category: m.category, question: m.question, type: "Missing", responses: 0, average: "", top2: "", top: "", note: "", scores: [], upper: 0 };
  if (!q) { out.note = "Not found in the form"; return out; }
  const values = q.values.filter(v => Array.isArray(v) ? v.length > 0 : String(v).trim() !== "");
  out.type = typeLabel(q.type);
  out.responses = values.length;
  if (q.type === "SCALE" && values.length) {
    out.scores = values.map(Number);
    out.upper = q.upper;
    out.average = round2(out.scores.reduce((a, b) => a + b, 0) / out.scores.length);
    out.top2 = Math.round(100 * topCount(out.scores, q.upper) / out.scores.length);
  }
  const counts = {};
  const order = [];
  values.forEach(v => [].concat(v).forEach(x => {
    const key = String(x).trim();
    if (!(key in counts)) { counts[key] = 0; order.push(key); }
    counts[key]++;
  }));
  const best = order.reduce((b, k) => (b === null || counts[k] > counts[b] ? k : b), null);
  if (best !== null) out.top = best + " (" + counts[best] + " of " + values.length + ")";
  return out;
}

/** One row per category, in the order of the Question Map. Scores are pooled across the category's scale questions. */
function categorySummary(stats, minResponses) {
  const order = [], byCat = {};
  stats.forEach(s => {
    if (!byCat[s.category]) { byCat[s.category] = []; order.push(s.category); }
    byCat[s.category].push(s);
  });
  return order.map(category => {
    const list = byCat[category];
    const scores = [].concat(...list.map(s => s.scores));
    if (!scores.length) return { category: category, questions: list.length, n: 0, average: "", top2: "", status: "Not scored" };
    const top = list.reduce((n, s) => n + topCount(s.scores, s.upper), 0);
    const average = round2(scores.reduce((a, b) => a + b, 0) / scores.length);
    return { category: category, questions: list.length, n: scores.length, average: average, top2: Math.round(100 * top / scores.length), status: statusFor(average, scores.length, minResponses) };
  });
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
