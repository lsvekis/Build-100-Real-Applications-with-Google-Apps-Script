/**
 * Project 38 — Email Classification and Labeling Assistant
 * Sorts the inbox with rules from a sheet, in two steps:
 *   previewLabels()          classifies each thread and writes the proposed
 *                            label and archive decision to Label Plan.
 *                            Gmail is not changed.
 *   applyApprovedLabels()    applies only the rows marked Yes and records
 *                            each change in Label Log.
 * Nothing is ever deleted, sent or marked as spam.
 */
const LABEL_CONFIG = {
  planSheet: "Label Plan",
  logSheet: "Label Log",
  settingsSheet: "Label Settings",
  rulesSheet: "Label Rules",
  planHeaders: ["Apply?", "Thread ID", "Date", "From", "Subject", "Rule", "Label", "Archive", "Status"],
  prefix: ""
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Labels")
    .addItem("Preview labels", "previewLabels")
    .addItem("Apply approved labels", "applyApprovedLabels")
    .addToUi();
}

/** Classifies the threads from the search and writes Label Plan. Changes nothing in Gmail. */
function previewLabels() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(table_(ss, LABEL_CONFIG.settingsSheet));
  const rules = readRules(table_(ss, LABEL_CONFIG.rulesSheet));
  const keep = earlierApprovals_(ss);
  const counts = { Proposed: 0, "No rule": 0, "No change": 0 };
  const rows = GmailApp.search(settings.search, 0, settings.maxThreads).map(thread => {
    const f = threadFields(thread);
    const rule = matchRule(f, rules);
    let status = "No rule", label = "", archive = "";
    if (rule) {
      label = LABEL_CONFIG.prefix + rule.label;
      archive = rule.archive ? "Yes" : "No";
      const has = thread.getLabels().some(l => l.getName() === label);
      status = has && (!rule.archive || !thread.isInInbox()) ? "No change" : "Proposed";
    }
    counts[status]++;
    return [status === "Proposed" ? (keep[thread.getId()] || "") : "", thread.getId(), f.date, f.from, f.subject, rule ? rule.row : "", label, archive, status];
  });
  rows.sort((a, b) => a[2] - b[2]);
  writePlan_(ss, rows);
  console.log("Proposed " + counts.Proposed + " label change(s) for " + rows.length + " threads (" + counts["No rule"] + " without a rule, " + counts["No change"] + " already done). Nothing was changed in Gmail.");
  return counts;
}

/** Applies the Proposed rows marked Yes: adds the label and, if set, archives. */
function applyApprovedLabels() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const plan = ss.getSheetByName(LABEL_CONFIG.planSheet);
  if (!plan) throw new Error("Run Preview labels first.");
  const log = ss.getSheetByName(LABEL_CONFIG.logSheet);
  if (!log) throw new Error("Missing sheet: " + LABEL_CONFIG.logSheet);
  const values = plan.getDataRange().getValues();
  let labelled = 0, archived = 0, created = 0, waiting = 0;
  const statuses = values.slice(1).map(r => {
    if (r[8] !== "Proposed") return [r[8]];
    if (String(r[0]).trim().toLowerCase() !== "yes") { waiting++; return [r[8]]; }
    const thread = GmailApp.getThreadById(String(r[1]));
    if (!thread) return ["Thread not found"];
    let label = GmailApp.getUserLabelByName(String(r[6]));
    if (!label) { label = GmailApp.createLabel(String(r[6])); created++; }
    thread.addLabel(label);
    labelled++;
    if (r[7] === "Yes" && thread.isInInbox()) {
      thread.moveToArchive();
      archived++;
    }
    log.appendRow([new Date(), r[1], r[4], r[6], r[7] === "Yes" ? "Archived" : "Kept in inbox"]);
    return ["Applied"];
  });
  if (statuses.length) plan.getRange(2, 9, statuses.length, 1).setValues(statuses);
  console.log("Applied " + labelled + " change(s): " + labelled + " labelled, " + archived + " archived, " + created + " new label(s); " + waiting + " waiting for approval. Nothing was deleted or sent.");
  return labelled;
}

/** The sender, subject and body of the thread's first message, plus its date. */
function threadFields(thread) {
  const first = thread.getMessages()[0];
  return { from: emailOf(first.getFrom()), subject: thread.getFirstMessageSubject(), body: first.getPlainBody(), date: first.getDate() };
}

/** The first rule whose filled-in conditions all match (case-insensitive). */
function matchRule(fields, rules) {
  const f = { from: String(fields.from).toLowerCase(), subject: String(fields.subject).toLowerCase(), body: String(fields.body).toLowerCase() };
  return rules.find(r => [["from", r.from], ["subject", r.subject], ["body", r.body]]
    .filter(c => c[1])
    .every(c => f[c[0]].indexOf(c[1]) >= 0)) || null;
}

function emailOf(s) {
  const m = /<([^>]+)>/.exec(String(s));
  return (m ? m[1] : String(s)).trim().toLowerCase();
}

function readSettings(values) {
  const map = {};
  values.forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const search = String(map["Search"] || "").trim();
  if (!search) throw new Error("Label Settings: Search is empty. Example: in:inbox newer_than:14d");
  const max = map["Max Threads"] === undefined || map["Max Threads"] === "" ? 100 : Number(map["Max Threads"]);
  if (!(max >= 1 && max <= 500)) throw new Error("Label Settings: Max Threads must be between 1 and 500.");
  return { search, maxThreads: Math.floor(max) };
}

function readRules(values) {
  return values.map((r, i) => {
    const rule = { label: String(r[0]).trim(), from: String(r[1]).trim().toLowerCase(), subject: String(r[2]).trim().toLowerCase(), body: String(r[3]).trim().toLowerCase(), archive: String(r[4]).trim().toLowerCase() === "yes", row: i + 2 };
    if (!rule.label) throw new Error(LABEL_CONFIG.rulesSheet + " row " + rule.row + ": Label is empty.");
    if (!rule.from && !rule.subject && !rule.body) throw new Error(LABEL_CONFIG.rulesSheet + " row " + rule.row + ": give at least one of From Contains, Subject Contains or Body Contains.");
    return rule;
  });
}

/** Apply? values from the previous plan, by Thread ID. */
function earlierApprovals_(ss) {
  const sheet = ss.getSheetByName(LABEL_CONFIG.planSheet);
  const out = {};
  if (!sheet || sheet.getLastRow() < 2) return out;
  sheet.getDataRange().getValues().slice(1).forEach(r => { if (r[0] !== "") out[String(r[1])] = r[0]; });
  return out;
}

function writePlan_(ss, rows) {
  let sheet = ss.getSheetByName(LABEL_CONFIG.planSheet);
  if (!sheet) sheet = ss.insertSheet(LABEL_CONFIG.planSheet);
  sheet.clearContents();
  const out = [LABEL_CONFIG.planHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 3, rows.length, 1).setNumberFormat("yyyy-mm-dd hh:mm");
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
