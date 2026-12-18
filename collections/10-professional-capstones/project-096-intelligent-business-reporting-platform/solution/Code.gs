/**
 * Project 96 — Intelligent Business Reporting Platform.
 *
 * The script calculates every number in the weekly report from the Sales
 * sheet, using the metrics defined in the Metrics sheet: this week, the week
 * before, the change and the target. Gemini only writes a short summary of
 * those numbers, and code withholds the summary if it quotes any number that
 * is not in the tables. One report Doc per week, recorded in the Reports
 * sheet; a weekly trigger builds it on Monday morning. Nothing is sent.
 */
const REPORT = {
  salesSheet: "Sales",
  metricsSheet: "Metrics",
  reportsSheet: "Reports",
  aggregates: ["sum", "average", "count"],
  instructions: "You write a short weekly business summary for managers. Use only the numbers below; do not calculate new numbers and do not write dates. " +
    "Write a summary of at most three sentences, up to three highlights and up to three things to watch. Quote numbers exactly as given.",
};

/** Menu and weekly trigger: builds the report for the seven days before today, once per week. */
function buildWeeklyReport() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("Another report run is busy. Nothing was changed.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tz = Session.getScriptTimeZone();
    const days = daysBefore_(new Date(), 1, 7, tz);
    const prevDays = daysBefore_(new Date(), 8, 14, tz);
    const week = days[0] + " to " + days[6];
    const log = ss.getSheetByName(REPORT.reportsSheet);
    const logRows = log.getDataRange().getValues();
    // Sheets may turn the week key into a date, so compare day keys.
    const at = logRows.findIndex((r, i) => i > 0 && dayKey_(r[0], tz) === days[0]);
    if (at > 0 && !/^(Waiting|Failed)/.test(String(logRows[at][2]))) {
      console.log("The report for " + week + " is already built (" + logRows[at][1] + "). Nothing was changed.");
      return logRows[at][1];
    }
    const metrics = readMetrics_(ss);
    const sales = cleanRows_(ss.getSheetByName(REPORT.salesSheet).getDataRange().getValues(), metrics, tz);
    const table = metricsFor_(sales.rows, metrics, days, prevDays);
    const regions = regionTotals_(sales.rows, days);
    const summary = summary_(week, table, regions);
    const docId = writeReport_(week, days[0], table, regions, summary, sales.skipped);
    const row = [days[0], docId, summary.status, summary.tokens, new Date()];
    if (at > 0) log.getRange(at + 1, 1, 1, 5).setValues([row]);
    else log.appendRow(row);
    console.log("Report for " + week + ": " + table.length + " metric(s), " + sales.skipped + " row(s) skipped, AI summary " + summary.status + " (" + summary.tokens + " tokens). Nothing was sent.");
    return docId;
  } finally {
    lock.releaseLock();
  }
}

/** Day keys (yyyy-MM-dd) from `to` days ago up to `from` days ago, oldest first. */
function daysBefore_(now, from, to, tz) {
  const out = [];
  for (let k = to; k >= from; k--) out.push(Utilities.formatDate(new Date(now.getTime() - k * 86400000), tz, "yyyy-MM-dd"));
  return out;
}

function dayKey_(v, tz) {
  return v instanceof Date ? Utilities.formatDate(v, tz, "yyyy-MM-dd") : String(v).trim();
}

/** Metrics as [{ id, label, column, aggregate, target }]; a wrong aggregate stops the run. */
function readMetrics_(ss) {
  return ss.getSheetByName(REPORT.metricsSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).map(r => {
    const m = { id: String(r[0]).trim(), label: String(r[1]).trim(), column: String(r[2]).trim(), aggregate: String(r[3]).trim().toLowerCase(), target: r[4] === "" ? null : Number(r[4]) };
    if (REPORT.aggregates.indexOf(m.aggregate) < 0) throw new Error("Metrics: " + m.id + " has the aggregate " + r[3] + ". Use sum, average or count.");
    return m;
  });
}

/** Sales rows as { day, region, values }, skipping rows without a date or with a non-number in a metric column. */
function cleanRows_(values, metrics, tz) {
  const head = values[0].map(h => String(h).trim());
  const need = metrics.map(m => m.column).filter((c, i, a) => a.indexOf(c) === i);
  need.forEach(c => {
    if (head.indexOf(c) < 0) throw new Error("Metrics: the column " + c + " is not in " + REPORT.salesSheet + ".");
  });
  const rows = [];
  let skipped = 0;
  values.slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const date = r[head.indexOf("Date")];
    const bad = !(date instanceof Date) || need.some(c => typeof r[head.indexOf(c)] !== "number");
    if (bad) {
      skipped++;
      return;
    }
    const v = {};
    need.forEach(c => { v[c] = r[head.indexOf(c)]; });
    rows.push({ day: Utilities.formatDate(date, tz, "yyyy-MM-dd"), region: String(r[head.indexOf("Region")]), values: v });
  });
  return { rows: rows, skipped: skipped };
}

/** One line per metric: value, previous, change %, target and status. */
function metricsFor_(rows, metrics, days, prevDays) {
  return metrics.map(m => {
    const value = aggregate_(rows.filter(r => days.indexOf(r.day) >= 0).map(r => r.values[m.column]), m.aggregate);
    const previous = aggregate_(rows.filter(r => prevDays.indexOf(r.day) >= 0).map(r => r.values[m.column]), m.aggregate);
    const change = previous ? Math.round((value - previous) / previous * 100) : null;
    const status = m.target === null ? "" : value >= m.target ? "On target" : "Below target";
    return { id: m.id, label: m.label, value: value, previous: previous, change: change, target: m.target, status: status };
  });
}

function aggregate_(list, how) {
  if (how === "count") return list.length;
  const sum = list.reduce((s, x) => s + x, 0);
  if (how === "sum") return sum;
  return list.length ? Math.round(sum / list.length) : 0;
}

/** Revenue this week per region, largest first. */
function regionTotals_(rows, days) {
  const out = {};
  rows.filter(r => days.indexOf(r.day) >= 0 && typeof r.values.Revenue === "number").forEach(r => { out[r.region] = (out[r.region] || 0) + r.values.Revenue; });
  return Object.keys(out).map(k => ({ region: k, revenue: out[k] })).sort((a, b) => b.revenue - a.revenue);
}

/** Asks Gemini for a summary of the numbers and withholds it if it quotes a number that is not in them. */
function summary_(week, table, regions) {
  const lines = ["Week: " + week].concat(table.map(t => t.id + " " + t.label + ": " + t.value + " (previous week " + t.previous + (t.change === null ? "" : ", change " + t.change + "%") + (t.target === null ? "" : ", target " + t.target + ", " + t.status) + ")"))
    .concat(regions.map(g => "Region " + g.region + " revenue: " + g.revenue));
  const schema = {
    type: "object", required: ["summary", "highlights", "watch"],
    properties: { summary: { type: "string", maxLength: 600 }, highlights: { type: "array", maxItems: 3, items: { type: "string", maxLength: 200 } }, watch: { type: "array", maxItems: 3, items: { type: "string", maxLength: 200 } } },
  };
  let answer;
  try {
    answer = askGemini_(buildPrompt_(REPORT.instructions, lines.join("\n")), schema, "the summary for " + week);
  } catch (e) {
    return { status: "Failed: " + e.message, tokens: 0, data: null };
  }
  if (!answer) return { status: "Waiting for the AI answer (see AI Exchange)", tokens: 0, data: null };
  const allowed = allowedNumbers_(table, regions);
  const unknown = numbersNotIn_([answer.data.summary].concat(answer.data.highlights, answer.data.watch), allowed);
  if (unknown.length) return { status: "Withheld: quoted " + unknown.join(", ") + ", which is not in the tables", tokens: answer.tokens, data: null };
  return { status: "Checked", tokens: answer.tokens, data: answer.data };
}

/** Every number the tables show. */
function allowedNumbers_(table, regions) {
  const out = [];
  table.forEach(t => [t.value, t.previous, t.change, t.target].forEach(n => { if (n !== null) out.push(Math.abs(n)); }));
  regions.forEach(g => out.push(g.revenue));
  return out;
}

/** The numbers in the texts (commas and a leading $ ignored) that are not allowed. */
function numbersNotIn_(texts, allowed) {
  const found = [];
  texts.forEach(t => (String(t).match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || []).forEach(s => {
    const n = Number(s.replace(/,/g, ""));
    if (allowed.indexOf(n) < 0 && found.indexOf(s) < 0) found.push(s);
  }));
  return found;
}

/** Writes (or rewrites) the week's report Doc in the reports folder. */
function writeReport_(week, startDay, table, regions, summary, skipped) {
  const folder = DriveApp.getFolderById(folderId_());
  const name = "Weekly report " + startDay;
  const found = folder.getFilesByName(name);
  let doc;
  if (found.hasNext()) {
    doc = DocumentApp.openById(found.next().getId());
    doc.getBody().clear();
  } else {
    doc = DocumentApp.create(name);
    DriveApp.getFileById(doc.getId()).moveTo(folder);
  }
  const H = DocumentApp.ParagraphHeading;
  const body = doc.getBody();
  body.appendParagraph("Weekly business report: " + week).setHeading(H.TITLE);
  body.appendParagraph("Numbers are calculated by the script from the " + REPORT.salesSheet + " sheet. " + skipped + " row(s) were skipped because of missing or invalid values.");
  body.appendParagraph("Metrics").setHeading(H.HEADING1);
  body.appendTable([["Metric", "This week", "Previous week", "Change", "Target", "Status"]].concat(table.map(t => [t.label, fmt_(t.value), fmt_(t.previous), t.change === null ? "" : (t.change > 0 ? "+" : "") + t.change + "%", t.target === null ? "" : fmt_(t.target), t.status])));
  body.appendParagraph("Revenue by region").setHeading(H.HEADING1);
  body.appendTable([["Region", "Revenue"]].concat(regions.map(g => [g.region, fmt_(g.revenue)])));
  body.appendParagraph("AI-assisted summary").setHeading(H.HEADING1);
  if (summary.data) {
    body.appendParagraph("Drafted by AI from the numbers above and checked: every number it quotes is in the tables.");
    body.appendParagraph(summary.data.summary);
    summary.data.highlights.forEach(h => body.appendListItem("Highlight: " + h));
    summary.data.watch.forEach(w => body.appendListItem("Watch: " + w));
  } else {
    body.appendParagraph("No AI summary in this report. " + summary.status + ".");
  }
  doc.saveAndClose();
  return doc.getId();
}

function fmt_(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function folderId_() {
  const id = PropertiesService.getScriptProperties().getProperty("REPORT_FOLDER_ID");
  if (!id) throw new Error("Add REPORT_FOLDER_ID in Script Properties: the ID of the folder for reports.");
  return id;
}

/** Menu: exactly one weekly trigger, Monday at about 07:00. */
function installWeeklyTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "buildWeeklyReport").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("buildWeeklyReport").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
  console.log("buildWeeklyReport() will run every Monday at about 07:00.");
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Reports")
    .addItem("Build this week's report", "buildWeeklyReport")
    .addItem("Install the weekly trigger", "installWeeklyTrigger")
    .addToUi();
}
