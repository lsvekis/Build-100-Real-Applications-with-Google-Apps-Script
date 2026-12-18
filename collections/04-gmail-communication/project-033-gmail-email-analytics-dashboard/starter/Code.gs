/**
 * Project 33 — Gmail Email Analytics Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const ANALYTICS_CONFIG = {
  settingsSheet: "Analytics Settings",
  dataSheet: "Thread Data",
  metricsSheet: "Email Metrics",
  sendersSheet: "Senders",
  dataHeaders: ["Thread ID", "Subject", "From", "Domain", "Received", "Weekday", "Messages", "Unread", "Attachments", "First Reply (h)", "Status"],
  defaultMaxThreads: 100,
  dateFormat: "yyyy-mm-dd hh:mm"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Email Analytics")
    .addItem("Refresh dashboard", "analyzeMailbox")
    .addToUi();
}

/** Searches Gmail, then writes Thread Data, Email Metrics and Senders. */
function analyzeMailbox() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(table_(ss, ANALYTICS_CONFIG.settingsSheet));
  const tz = ss.getSpreadsheetTimeZone();
  const threads = GmailApp.search(settings.query, 0, settings.maxThreads);
  const rows = threads.map(t => threadRow(t, settings.teamDomain, tz)).filter(r => r.length);
  rows.sort((a, b) => a[4] - b[4]);
  const data = write_(ss, ANALYTICS_CONFIG.dataSheet, [ANALYTICS_CONFIG.dataHeaders].concat(rows));
  if (rows.length) data.getRange(2, 5, rows.length, 1).setNumberFormat(ANALYTICS_CONFIG.dateFormat);
  write_(ss, ANALYTICS_CONFIG.metricsSheet, summarize(rows));
  write_(ss, ANALYTICS_CONFIG.sendersSheet, senderCounts(rows));
  const messages = rows.reduce((n, r) => n + r[6], 0);
  console.log("Analyzed " + rows.length + " threads (" + messages + " messages) for \"" + settings.query + "\"" + (threads.length === settings.maxThreads ? " · stopped at Max Threads" : "") + ". Gmail was not changed.");
  return rows.length;
}

/**
 * One row per thread from metadata only. The first message from outside the
 * team is the request; the first later message from the team domain is the
 * reply. Threads started by the team are left out (empty array).
 */
function threadRow(thread, teamDomain, tz) {
  // Step 2: return one row of metadata for the thread (or [] if the team started it).
  return [];
}

/** Metric rows for the dashboard. */
function summarize(rows) {
  // Step 4: return the metric rows for the dashboard.
  return [["Metric", "Value"]];
}

/** Threads per sender domain, most first, then by name. */
function senderCounts(rows) {
  // Step 3: count threads per sender domain, most first.
  return [["Domain", "Threads"]];
}

function emailOf(from) {
  const m = /<([^>]+)>/.exec(String(from));
  return (m ? m[1] : String(from)).trim().toLowerCase();
}

function domainOf(from) {
  return emailOf(from).split("@").pop();
}

/** Query and Team Domain are required; Max Threads defaults to 100 and is at most 500. */
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (r[0] !== "") map[String(r[0]).trim()] = String(r[1]).trim(); });
  if (!map.Query) throw new Error(ANALYTICS_CONFIG.settingsSheet + ": Query is empty. Use a Gmail search such as label:support newer_than:30d.");
  if (!map["Team Domain"]) throw new Error(ANALYTICS_CONFIG.settingsSheet + ": Team Domain is empty.");
  const max = Number(map["Max Threads"]);
  return { query: map.Query, teamDomain: map["Team Domain"].toLowerCase().replace(/^@/, ""), maxThreads: max > 0 ? Math.min(Math.floor(max), 500) : ANALYTICS_CONFIG.defaultMaxThreads };
}

function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues();
}

function write_(ss, name, rows) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  return sheet;
}
