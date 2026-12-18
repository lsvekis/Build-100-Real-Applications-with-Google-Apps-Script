/**
 * Project 37 — Automated Weekly Email Report Builder
 * Summarises last week's rows of the Sales sheet and prepares a report email
 * as a Gmail draft (plain text and HTML):
 *   previewWeeklyReport()       writes the report text to Report Preview only
 *   createWeeklyReportDraft()   creates one draft per week and logs it
 * Triggers.gs can run createWeeklyReportDraft every Monday morning.
 * Nothing is ever sent: you review the draft and click Send yourself.
 */
const REPORT_CONFIG = {
  dataSheet: "Sales",
  settingsSheet: "Report Settings",
  logSheet: "Report Log",
  previewSheet: "Report Preview",
  headers: ["Date", "Region", "Rep", "Product", "Amount", "Status"],
  currency: "$"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Weekly Report")
    .addItem("Preview last week's report", "previewWeeklyReport")
    .addItem("Create report draft", "createWeeklyReportDraft")
    .addToUi();
}

/** Writes the report text to Report Preview. Creates no draft. */
function previewWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const report = buildReport_(ss);
  let sheet = ss.getSheetByName(REPORT_CONFIG.previewSheet);
  if (!sheet) sheet = ss.insertSheet(REPORT_CONFIG.previewSheet);
  sheet.clearContents();
  const lines = [["Subject: " + report.subject]].concat(report.text.split("\n").map(l => [l]));
  sheet.getRange(1, 1, lines.length, 1).setValues(lines);
  console.log("Preview for the week of " + report.week + ": " + report.summary.orders + " orders, " + money(report.summary.total) + ". No draft was created.");
  return report.summary;
}

/** Creates the report draft for last week, once. */
function createWeeklyReportDraft() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const report = buildReport_(ss);
  const log = ss.getSheetByName(REPORT_CONFIG.logSheet);
  if (!log) throw new Error("Missing sheet: " + REPORT_CONFIG.logSheet);
  const tz = ss.getSpreadsheetTimeZone();
  const earlier = log.getDataRange().getValues().slice(1).find(r => weekKey_(r[0], tz) === report.week);
  if (earlier) {
    console.log("A draft for the week of " + report.week + " already exists (" + earlier[1] + "). Delete its row in Report Log to make a new one.");
    return null;
  }
  if (!report.summary.orders && report.settings.skipEmpty) {
    console.log("No sales in the week of " + report.week + ": no draft was created.");
    return null;
  }
  const draft = GmailApp.createDraft(report.settings.recipients.join(", "), report.subject, report.text, { htmlBody: report.html });
  log.appendRow([report.week, draft.getId(), new Date(), report.summary.total]);
  console.log("Created draft " + draft.getId() + " to " + report.settings.recipients.join(", ") + " for the week of " + report.week + ". Nothing was sent.");
  return draft.getId();
}

/** Reads settings and data and builds the subject, text and HTML for the week. */
function buildReport_(ss) {
  const tz = ss.getSpreadsheetTimeZone();
  const settings = readSettings(table_(ss, REPORT_CONFIG.settingsSheet), tz);
  const sheet = ss.getSheetByName(REPORT_CONFIG.dataSheet);
  if (!sheet) throw new Error("Missing sheet: " + REPORT_CONFIG.dataSheet);
  const values = sheet.getDataRange().getValues();
  if (values[0].join("|") !== REPORT_CONFIG.headers.join("|")) throw new Error(REPORT_CONFIG.dataSheet + " headers must be: " + REPORT_CONFIG.headers.join(", "));
  const rows = values.slice(1).filter(r => r[0] instanceof Date);
  const range = settings.weekOf ? weekStarting(settings.weekOf) : weekRange(new Date(), tz);
  const before = weekStarting(new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() - 7));
  const summary = summarize(rows, range.start, range.end);
  const previous = summarize(rows, before.start, before.end);
  const week = Utilities.formatDate(range.start, tz, "yyyy-MM-dd");
  const subject = settings.subject.replace(/\{\{Week\}\}/g, week);
  const when = Utilities.formatDate(range.start, tz, "EEEE d MMMM") + " to " + Utilities.formatDate(new Date(range.end.getTime() - 1), tz, "EEEE d MMMM yyyy");
  return { week, subject, settings, summary, text: reportText(summary, previous, settings.greeting, when), html: reportHtml(summary, previous, settings.greeting, when) };
}

/** Monday 00:00 of last week and of this week, in the time zone. */
function weekRange(today, tz) {
  const p = Utilities.formatDate(today, tz, "yyyy-M-d-u").split("-").map(Number);
  const monday = p[2] - (p[3] - 1);
  return { start: new Date(p[0], p[1] - 1, monday - 7), end: new Date(p[0], p[1] - 1, monday) };
}

/** The week that starts on the given Monday. */
function weekStarting(monday) {
  return { start: new Date(monday.getFullYear(), monday.getMonth(), monday.getDate()), end: new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7) };
}

/** Orders, total, cancelled count, totals by region and the top rep for start <= date < end. */
function summarize(rows, start, end) {
  const s = { orders: 0, total: 0, cancelled: 0, regions: [], topRep: null };
  const regions = {}, reps = {};
  rows.forEach(r => {
    if (!(r[0] >= start && r[0] < end)) return;
    if (String(r[5]).trim().toLowerCase() === "cancelled") { s.cancelled++; return; }
    const amount = Number(r[4]) || 0;
    s.orders++;
    s.total += amount;
    const g = regions[r[1]] || (regions[r[1]] = { name: String(r[1]), total: 0, orders: 0 });
    g.total += amount;
    g.orders++;
    reps[r[2]] = (reps[r[2]] || 0) + amount;
  });
  s.regions = Object.keys(regions).map(k => regions[k]).sort((a, b) => b.total - a.total || (a.name < b.name ? -1 : 1));
  const top = Object.keys(reps).sort((a, b) => reps[b] - reps[a] || (a < b ? -1 : 1))[0];
  if (top) s.topRep = { name: top, total: reps[top] };
  return s;
}

/** The plain-text report. */
function reportText(s, prev, greeting, when) {
  const lines = [greeting, "", "Here is the sales summary for " + when + ".", ""];
  if (!s.orders) {
    lines.push("There were no sales this week.");
  } else {
    lines.push("Total sales: " + money(s.total) + " from " + s.orders + " orders (" + changeText(s.total, prev.total) + ").");
    if (s.cancelled) lines.push("Cancelled orders not counted: " + s.cancelled + ".");
    lines.push("", "By region:");
    s.regions.forEach(g => lines.push("- " + g.name + ": " + money(g.total) + " (" + g.orders + " orders)"));
    lines.push("", "Top rep: " + s.topRep.name + " (" + money(s.topRep.total) + ").");
  }
  lines.push("", "This draft was prepared by Apps Script from the Sales sheet. Please check it before sending.");
  return lines.join("\n");
}

/** The same report as HTML, with every value escaped. */
function reportHtml(s, prev, greeting, when) {
  const h = escapeHtml;
  let html = "<p>" + h(greeting) + "</p><p>Here is the sales summary for " + h(when) + ".</p>";
  if (!s.orders) return html + "<p>There were no sales this week.</p>";
  html += "<p><b>Total sales: " + h(money(s.total)) + "</b> from " + s.orders + " orders (" + h(changeText(s.total, prev.total)) + ").</p>";
  html += "<table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse\"><tr><th>Region</th><th>Sales</th><th>Orders</th></tr>";
  s.regions.forEach(g => { html += "<tr><td>" + h(g.name) + "</td><td align=\"right\">" + h(money(g.total)) + "</td><td align=\"right\">" + g.orders + "</td></tr>"; });
  html += "</table><p>Top rep: " + h(s.topRep.name) + " (" + h(money(s.topRep.total)) + ").</p>";
  return html + "<p><i>Prepared by Apps Script from the Sales sheet. Please check it before sending.</i></p>";
}

/** "+48.4% vs the previous week", or a note when there is nothing to compare with. */
function changeText(now, before) {
  if (!before) return "no sales in the previous week to compare with";
  const pct = Math.round((now - before) / before * 1000) / 10;
  return (pct >= 0 ? "+" : "") + pct.toFixed(1) + "% vs the previous week";
}

/** $1,234.50 */
function money(n) {
  const fixed = Math.abs(n).toFixed(2).split(".");
  return (n < 0 ? "-" : "") + REPORT_CONFIG.currency + fixed[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + fixed[1];
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function readSettings(values, tz) {
  const map = {};
  values.forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const recipients = String(map["Recipients"] || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!recipients.length) throw new Error("Report Settings: Recipients is empty.");
  recipients.forEach(a => { if (!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(a)) throw new Error("Report Settings: \"" + a + "\" is not an email address."); });
  const weekOf = map["Week Of"] instanceof Date ? map["Week Of"] : null;
  if (weekOf && Utilities.formatDate(weekOf, tz, "u") !== "1") throw new Error("Report Settings: Week Of must be a Monday (" + Utilities.formatDate(weekOf, tz, "yyyy-MM-dd") + " is a " + Utilities.formatDate(weekOf, tz, "EEEE") + "). Leave it empty for last week.");
  return {
    recipients,
    subject: String(map["Subject"] || "Weekly sales report — week of {{Week}}"),
    greeting: String(map["Greeting"] || "Hello,"),
    skipEmpty: String(map["Skip Empty Weeks"] || "Yes").trim().toLowerCase() === "yes",
    weekOf
  };
}

/** A Report Log week cell as yyyy-MM-dd, whether it holds a date or text. */
function weekKey_(v, tz) {
  return v instanceof Date ? Utilities.formatDate(v, tz, "yyyy-MM-dd") : String(v).trim();
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
