/**
 * Project 41 — Automated Google Form Builder
 * Builds a Google Form from a question table in this spreadsheet. Check questions
 * first: every row is validated and explained in Form Preview, and nothing is
 * created until every question is valid. The form is built once; its ID is
 * written back to Form Settings, so running the builder again never makes a copy.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settingsSheet = sheet_(ss, FORM_CONFIG.settingsSheet);
  const settings = readSettings(settingsSheet.getDataRange().getValues());
  if (settings.formId) {
    console.log("Already built: form " + settings.formId + ". Clear Form ID in " + FORM_CONFIG.settingsSheet + " to build a new form.");
    return settings.formId;
  }
  const checked = checkAll(readQuestions(sheet_(ss, FORM_CONFIG.questionsSheet).getDataRange().getValues()));
  const bad = checked.filter(q => q.problems.length);
  if (!checked.length) throw new Error(FORM_CONFIG.questionsSheet + ": add at least one question.");
  if (bad.length) throw new Error("Fix " + bad.length + " question(s) first: " + bad.map(q => "row " + q.row + ": " + q.problems.join("; ")).join(" | "));
  const form = FormApp.create(settings.title);
  form.setDescription(settings.description);
  if (settings.confirmation) form.setConfirmationMessage(settings.confirmation);
  form.setCollectEmail(settings.collectEmail);
  checked.forEach(q => addQuestion_(form, q));
  writeSetting_(settingsSheet, "Form ID", form.getId());
  writeSetting_(settingsSheet, "Edit URL", form.getEditUrl());
  writeSetting_(settingsSheet, "Published URL", form.getPublishedUrl());
  const log = ss.getSheetByName(FORM_CONFIG.logSheet) || ss.insertSheet(FORM_CONFIG.logSheet);
  if (log.getLastRow() === 0) log.appendRow(["Built At", "Form ID", "Title", "Questions"]);
  log.appendRow([new Date(), form.getId(), settings.title, checked.filter(q => q.kind !== "SECTION_HEADER").length]);
  console.log("Built \"" + settings.title + "\" with " + checked.length + " item(s): " + form.getEditUrl());
  return form.getId();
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
  const seen = {};
  return questions.map(q => {
    const kind = normalizeType(q.typeText);
    const out = Object.assign({}, q, { kind, choices: [], problems: [] });
    if (!q.title) out.problems.push("Question is empty");
    if (!kind) out.problems.push("Unknown type \"" + q.typeText + "\"");
    const key = q.title.toLowerCase();
    if (q.title && seen[key]) out.problems.push("Same question as row " + seen[key]);
    if (q.title) seen[key] = seen[key] || q.row;
    if (["MULTIPLE_CHOICE", "CHECKBOX", "LIST"].indexOf(kind) >= 0) {
      out.choices = parseChoices(q.choicesText);
      if (out.choices.length < 2) out.problems.push("Needs at least 2 choices");
      const dup = out.choices.find((c, i) => out.choices.findIndex(x => x.toLowerCase() === c.toLowerCase()) !== i);
      if (dup) out.problems.push("Choice \"" + dup + "\" is listed twice");
    }
    if (kind === "SCALE") {
      const b = parseScale(q.choicesText);
      if (!b) out.problems.push("Scale must look like 1-5 (from 0 or 1, up to 3 to 10)");
      else { out.lower = b.lower; out.upper = b.upper; out.choices = [b.lower + "-" + b.upper]; }
    }
    return out;
  });
}

/** "Multiple choice" → "MULTIPLE_CHOICE"; unknown words → "". */
function normalizeType(text) {
  return FORM_CONFIG.types[String(text).trim().toLowerCase().replace(/\s+/g, " ")] || "";
}

/** "Search; Friend ;; Event" → ["Search", "Friend", "Event"]. One choice per line also works. */
function parseChoices(text) {
  return String(text).split(/[;\n]/).map(s => s.trim()).filter(Boolean);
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
  let item;
  switch (q.kind) {
    case "TEXT": item = form.addTextItem(); break;
    case "PARAGRAPH_TEXT": item = form.addParagraphTextItem(); break;
    case "MULTIPLE_CHOICE": item = form.addMultipleChoiceItem().setChoiceValues(q.choices); break;
    case "CHECKBOX": item = form.addCheckboxItem().setChoiceValues(q.choices); break;
    case "LIST": item = form.addListItem().setChoiceValues(q.choices); break;
    case "SCALE": item = form.addScaleItem().setBounds(q.lower, q.upper); break;
    case "DATE": item = form.addDateItem(); break;
    case "SECTION_HEADER": return form.addSectionHeaderItem().setTitle(q.title).setHelpText(q.help);
  }
  item.setTitle(q.title).setHelpText(q.help).setRequired(q.required);
  return item;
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
