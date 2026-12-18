/**
 * Project 41 — Automated Google Form Builder (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const FORM_CONFIG = {
  settingsSheet: "Form Settings",
  questionsSheet: "Questions",
  previewSheet: "Form Preview",
  logSheet: "Form Log",
  headers: ["Question", "Type", "Choices", "Required", "Help Text"],
  // Words people type in the Type column, and the Google Forms item each one becomes.
  types: {
    "short answer": "TEXT", "paragraph": "PARAGRAPH_TEXT", "multiple choice": "MULTIPLE_CHOICE",
    "checkboxes": "CHECKBOX", "dropdown": "LIST", "linear scale": "SCALE", "date": "DATE", "section": "SECTION_HEADER",
  },
  defaultScale: "1-5",
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Form Builder")
    .addItem("Check questions", "previewForm")
    .addItem("Build the form", "buildForm")
    .addToUi();
}

/** Validates every question and writes Form Preview. Creates nothing. */
function previewForm() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, FORM_CONFIG.settingsSheet).getDataRange().getValues());
  const questions = readQuestions(sheet_(ss, FORM_CONFIG.questionsSheet).getDataRange().getValues());
  const checked = checkAll(questions);
  const out = [["#", "Question", "Type", "Choices", "Required", "Check"]];
  checked.forEach((q, i) => out.push([i + 1, q.title, q.kind || q.typeText, q.choices.join(" / "), q.required ? "Yes" : "No", q.problems.length ? q.problems.join("; ") : "OK"]));
  const sh = ss.getSheetByName(FORM_CONFIG.previewSheet) || ss.insertSheet(FORM_CONFIG.previewSheet);
  sh.clearContents();
  sh.getRange(1, 1, out.length, out[0].length).setValues(out);
  const bad = checked.filter(q => q.problems.length).length;
  console.log("\"" + settings.title + "\": " + (checked.length - bad) + " question(s) ready, " + bad + " with problems. Nothing was created.");
  return bad;
}

/** Builds the form once, after every question passes the checks. */
function buildForm() {
  // Step 4: stop if Form ID is filled, check every question, create the form, add the items and write Form ID back.
  console.log("buildForm is not written yet.");
}

/** Turns the Setting/Value rows into an object. Title is required. */
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = r[1]; });
  const title = String(map["Title"] || "").trim();
  if (!title) throw new Error(FORM_CONFIG.settingsSheet + ": Title is empty.");
  return {
    title,
    description: String(map["Description"] || "").trim(),
    confirmation: String(map["Confirmation Message"] || "").trim(),
    collectEmail: isYes(map["Collect Email"]),
    formId: String(map["Form ID"] || "").trim(),
  };
}

/** One object per non-blank question row, with its sheet row number. */
function readQuestions(values) {
  const head = values[0].map(h => String(h).trim());
  FORM_CONFIG.headers.forEach(h => { if (head.indexOf(h) < 0) throw new Error(FORM_CONFIG.questionsSheet + ": missing column " + h + "."); });
  const col = name => head.indexOf(name);
  const out = [];
  values.slice(1).forEach((r, i) => {
    if (r.every(v => String(v).trim() === "")) return;
    out.push({
      row: i + 2,
      title: String(r[col("Question")]).trim(),
      typeText: String(r[col("Type")]).trim(),
      choicesText: String(r[col("Choices")]),
      required: isYes(r[col("Required")]),
      help: String(r[col("Help Text")]).trim(),
    });
  });
  return out;
}

/** Adds kind, choices, bounds and problems to every question. */
function checkAll(questions) {
  // Step 3: add the problems for each question (empty, unknown type, duplicate, choices, scale).
  return questions.map(q => Object.assign({}, q, { kind: normalizeType(q.typeText), choices: parseChoices(q.choicesText), problems: [] }));
}

/** "Multiple choice" → "MULTIPLE_CHOICE"; unknown words → "". */
function normalizeType(text) {
  // Step 2: look the trimmed, lower-case word up in FORM_CONFIG.types; unknown words give "".
  return "";
}

/** "Search; Friend ;; Event" → ["Search", "Friend", "Event"]. One choice per line also works. */
function parseChoices(text) {
  // Step 2: split on semicolons or new lines, trim each choice and drop blanks.
  return [];
}

/** "1-5" → { lower: 1, upper: 5 }. A blank cell uses the default scale. */
function parseScale(text) {
  const m = /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(String(text).trim() || FORM_CONFIG.defaultScale);
  if (!m) return null;
  const lower = Number(m[1]), upper = Number(m[2]);
  if ((lower !== 0 && lower !== 1) || upper < 3 || upper > 10) return null;
  return { lower, upper };
}

/** Yes, Y, True, X or a checked box all mean yes. */
function isYes(v) {
  return v === true || ["yes", "y", "true", "x"].indexOf(String(v).trim().toLowerCase()) >= 0;
}

/** Adds one checked question to the form with the matching FormApp method. */
function addQuestion_(form, q) {
  // Step 4: add the item with the FormApp method for q.kind, then set title, help text and required.
}

/** Writes a value next to its label in Form Settings, adding the row if needed. */
function writeSetting_(sheet, label, value) {
  const values = sheet.getDataRange().getValues();
  const i = values.findIndex(r => String(r[0]).trim() === label);
  if (i >= 0) sheet.getRange(i + 1, 2).setValue(value);
  else sheet.appendRow([label, value]);
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupFormBuilder() or add it.");
  return sh;
}
