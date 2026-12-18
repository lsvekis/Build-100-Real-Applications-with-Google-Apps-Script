/**
 * Project 31 — Personalized Gmail Draft Builder
 * Turns rows of the Recipients sheet into personalized Gmail drafts:
 *   previewDrafts()  writes every message to Draft Preview; Gmail is not touched
 *   createDrafts()   creates a draft for each valid row that has none yet and records it
 * Drafts wait in Gmail's Drafts folder. This script never sends email.
 */
const DRAFT_CONFIG = {
  recipientsSheet: "Recipients",
  settingsSheet: "Message Settings",
  previewSheet: "Draft Preview",
  required: ["Name", "Email", "Draft Status", "Draft ID"],
  previewHeaders: ["Row", "To", "Subject", "Body", "Problem"],
  defaultMaxDrafts: 20,
  dateFormat: "MMMM d, yyyy",
  stampFormat: "yyyy-MM-dd HH:mm"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Drafts")
    .addItem("Preview messages", "previewDrafts")
    .addItem("Create Gmail drafts", "createDrafts")
    .addToUi();
}

/** Writes the message for every row to Draft Preview without touching Gmail. */
function previewDrafts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const job = readJob_(ss);
  const rows = [DRAFT_CONFIG.previewHeaders];
  const seen = {};
  job.records.filter(rec => !rec._blank).forEach(rec => {
    const problem = validateRecipient(rec, seen);
    const msg = buildMessage(job.settings, rec, job.tz);
    rows.push([rec._row, rec.Email, msg.subject, msg.body, problem || msg.problem]);
  });
  let sheet = ss.getSheetByName(DRAFT_CONFIG.previewSheet);
  if (!sheet) sheet = ss.insertSheet(DRAFT_CONFIG.previewSheet);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  const problems = rows.slice(1).filter(r => r[4]).length;
  console.log("Preview: " + (rows.length - 1) + " messages, " + problems + " with a problem. No drafts were created.");
}

/** Creates one Gmail draft per valid row without a draft and writes its status and ID back. */
function createDrafts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const job = readJob_(ss);
  const seen = {};
  let created = 0, skipped = 0, already = 0;
  const out = job.records.map(rec => {
    if (rec._blank) return ["", ""];
    const problem = validateRecipient(rec, seen);
    if (String(rec["Draft Status"]).indexOf("Draft created") === 0) {
      already++;
      return [rec["Draft Status"], rec["Draft ID"]];
    }
    if (problem) {
      skipped++;
      return ["Skipped: " + problem, ""];
    }
    const msg = buildMessage(job.settings, rec, job.tz);
    if (msg.problem) {
      skipped++;
      return ["Skipped: " + msg.problem, ""];
    }
    if (created >= job.settings.maxDrafts) {
      return ["Waiting: limit of " + job.settings.maxDrafts + " drafts per run", ""];
    }
    const options = job.settings.cc ? { cc: job.settings.cc } : {};
    const draft = GmailApp.createDraft(rec.Email, msg.subject, msg.body, options);
    created++;
    return ["Draft created " + Utilities.formatDate(new Date(), job.tz, DRAFT_CONFIG.stampFormat), draft.getId()];
  });
  if (out.length) job.sheet.getRange(2, job.cols["Draft Status"] + 1, out.length, 1).setValues(out.map(r => [r[0]]));
  if (out.length) job.sheet.getRange(2, job.cols["Draft ID"] + 1, out.length, 1).setValues(out.map(r => [r[1]]));
  console.log("Created " + created + " drafts, skipped " + (skipped + already) + " (" + already + " already drafted). Nothing was sent.");
  return created;
}

/** Fills subject and body for one record; problem names any placeholder left unfilled. */
function buildMessage(settings, rec, tz) {
  const subject = fillTemplate(settings.subject, rec, tz);
  const body = fillTemplate(settings.body, rec, tz);
  const left = unfilledPlaceholders(subject + "\n" + body);
  return { subject: subject, body: body, problem: left.length ? "unknown placeholder " + left.join(", ") : "" };
}

/**
 * Replaces {{Column Name}} with the record's value. {{First Name}} is the first
 * word of Name. Dates are written as April 1, 2026. Unknown names are left as
 * they are so they can be reported.
 */
function fillTemplate(text, rec, tz) {
  return String(text).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (match, key) => {
    if (key === "First Name") return String(rec.Name || "").trim().split(/\s+/)[0];
    if (!(key in rec)) return match;
    const v = rec[key];
    if (v instanceof Date) return Utilities.formatDate(v, tz, DRAFT_CONFIG.dateFormat);
    return String(v);
  });
}

function unfilledPlaceholders(text) {
  return (String(text).match(/\{\{[^}]*\}\}/g) || []).filter((p, i, all) => all.indexOf(p) === i);
}

/** Returns a reason the row cannot get a draft, or "" when it can. seen collects emails. */
function validateRecipient(rec, seen) {
  const email = String(rec.Email || "").trim().toLowerCase();
  if (!String(rec.Name || "").trim()) return "Name is empty";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "invalid email address";
  if (seen[email]) return "duplicate of row " + seen[email];
  seen[email] = rec._row;
  return "";
}

/** Reads settings with defaults; Subject and Body are required. */
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (r[0] !== "") map[String(r[0]).trim()] = r[1]; });
  const subject = String(map.Subject || "").trim();
  const body = String(map.Body || "");
  if (!subject) throw new Error(DRAFT_CONFIG.settingsSheet + ": Subject is empty.");
  if (!body.trim()) throw new Error(DRAFT_CONFIG.settingsSheet + ": Body is empty.");
  const max = Number(map["Max Drafts"]);
  return { subject: subject, body: body, cc: String(map.CC || "").trim(), maxDrafts: max > 0 ? Math.floor(max) : DRAFT_CONFIG.defaultMaxDrafts };
}

function readJob_(ss) {
  const sheet = ss.getSheetByName(DRAFT_CONFIG.recipientsSheet);
  const settingsSheet = ss.getSheetByName(DRAFT_CONFIG.settingsSheet);
  if (!sheet) throw new Error("Missing sheet: " + DRAFT_CONFIG.recipientsSheet);
  if (!settingsSheet) throw new Error("Missing sheet: " + DRAFT_CONFIG.settingsSheet);
  const settings = readSettings(settingsSheet.getDataRange().getValues());
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], DRAFT_CONFIG.required);
  const records = values.slice(1).map((row, i) => {
    const rec = { _row: i + 2, _blank: row.every(v => v === "") };
    values[0].forEach((h, c) => { if (h !== "") rec[String(h).trim()] = row[c]; });
    return rec;
  });
  return { sheet: sheet, cols: cols, records: records, settings: settings, tz: ss.getSpreadsheetTimeZone() };
}

function findColumns(headers, required) {
  const cols = {};
  headers.forEach((h, i) => { cols[String(h).trim()] = i; });
  required.forEach(name => { if (!(name in cols)) throw new Error(DRAFT_CONFIG.recipientsSheet + ": missing column " + name); });
  return cols;
}
