/**
 * Project 19 — Automated Weekly Report Generator
 * Every Monday (from a time-driven trigger, see Triggers.gs) this builds a
 * Google Docs report for the last full week (Monday to Sunday) from the
 * Daily Metrics sheet. The Metrics sheet says which columns to report, how
 * to combine them (sum or average), how to format them and whether higher
 * is better. The report compares each metric with the week before, breaks
 * it down by team and lists highlights. Report Log prevents a second report
 * for the same week.
 */
const WEEK_CONFIG = {
  dataSheet: "Daily Metrics",
  metricsSheet: "Metrics",
  logSheet: "Report Log",
  metricColumns: ["Metric", "Column", "Aggregation", "Format", "Higher Is Better"],
  logHeaders: ["Week Start", "Week End", "Document URL", "Status"],
  dateColumn: "Date",
  groupColumn: "Team",
  folderProperty: "WEEKLY_REPORTS_FOLDER_ID",
  currency: "$",
  headerColor: "#e8eaed"
};
const DAYS_ = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function generateWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const metrics = readMetrics(readTable_(ss, WEEK_CONFIG.metricsSheet));
  const data = readTable_(ss, WEEK_CONFIG.dataSheet);
  const cols = findColumns(data[0], [WEEK_CONFIG.dateColumn, WEEK_CONFIG.groupColumn].concat(metrics.map(m => m.column)), WEEK_CONFIG.dataSheet);
  const weeks = reportWeeks(new Date(), tz);

  const log = getOrCreateSheet_(ss, WEEK_CONFIG.logSheet, WEEK_CONFIG.logHeaders);
  const done = log.getDataRange().getValues().slice(1).some(r => r[0] instanceof Date && dayKey_(r[0], tz) === weeks.current.start);
  if (done) {
    console.log("Report for the week of " + weeks.current.start + " already exists.");
    return "skipped";
  }

  const split = splitRows(data.slice(1), cols, metrics, weeks, tz);
  const summary = metrics.map(m => {
    const now = aggregate(split.current.map(r => r[cols[m.column]]), m.aggregation);
    const before = aggregate(split.previous.map(r => r[cols[m.column]]), m.aggregation);
    return Object.assign({ now, before }, compare(now, before, m.higherIsBetter), { metric: m });
  });
  const teams = groupBy_(split.current, cols[WEEK_CONFIG.groupColumn]);

  const folder = DriveApp.getFolderById(requireProperty_(WEEK_CONFIG.folderProperty));
  const doc = buildReport_(folder, weeks, summary, teams, metrics, cols, split.skipped, tz);
  log.appendRow([parseDay_(weeks.current.start), parseDay_(weeks.current.end), doc.getUrl(), "Created"]);
  console.log("Created report for " + weeks.current.start + " to " + weeks.current.end + " · " + split.current.length + " rows this week, " + split.previous.length + " last week, " + split.skipped + " skipped");
  return "created";
}

/** Metrics sheet → [{ name, column, aggregation, format, higherIsBetter }]. */
function readMetrics(values) {
  const cols = findColumns(values[0], WEEK_CONFIG.metricColumns, WEEK_CONFIG.metricsSheet);
  return values.slice(1).filter(r => String(r[cols.Metric]).trim()).map(r => {
    const aggregation = String(r[cols.Aggregation]).trim().toLowerCase();
    if (aggregation !== "sum" && aggregation !== "average") {
      throw new Error("Aggregation for " + r[cols.Metric] + " must be sum or average.");
    }
    return {
      name: String(r[cols.Metric]).trim(),
      column: String(r[cols.Column]).trim(),
      aggregation,
      format: String(r[cols.Format]).trim().toLowerCase() || "number",
      higherIsBetter: String(r[cols["Higher Is Better"]]).trim().toLowerCase() !== "no"
    };
  });
}

/** The last full Monday–Sunday week before today, and the week before it, as "yyyy-MM-dd" keys. */
function reportWeeks(today, tz) {
  const weekday = DAYS_.indexOf(Utilities.formatDate(today, tz, "EEE"));
  const monday = addDays_(today, -weekday, tz);
  const key = days => dayKey_(addDays_(monday, days, tz), tz);
  return {
    current: { start: key(-7), end: key(-1) },
    previous: { start: key(-14), end: key(-8) }
  };
}

/** Sorts data rows into this week, last week and skipped (invalid date or a metric that is not a number). */
function splitRows(rows, cols, metrics, weeks, tz) {
  const out = { current: [], previous: [], skipped: 0 };
  rows.forEach(r => {
    if (r.every(v => v === "")) return;
    const date = r[cols[WEEK_CONFIG.dateColumn]];
    if (!(date instanceof Date) || metrics.some(m => typeof r[cols[m.column]] !== "number")) {
      out.skipped++;
      return;
    }
    const day = dayKey_(date, tz);
    if (day >= weeks.current.start && day <= weeks.current.end) out.current.push(r);
    else if (day >= weeks.previous.start && day <= weeks.previous.end) out.previous.push(r);
  });
  return out;
}

/** sum or average of numbers; null when there are none. */
function aggregate(values, how) {
  if (!values.length) return null;
  const total = values.reduce((s, v) => s + v, 0);
  return how === "average" ? total / values.length : total;
}

/** Percentage change and whether it is good, bad or flat. */
function compare(now, before, higherIsBetter) {
  if (now === null || before === null || before === 0) return { change: null, verdict: "new" };
  const change = (now - before) / before;
  if (Math.abs(change) < 0.0005) return { change: 0, verdict: "flat" };
  return { change, verdict: (change > 0) === higherIsBetter ? "better" : "worse" };
}

/** Formats a value for the report: number (whole), decimal (one place) or money (whole, with currency). */
function formatValue(value, format) {
  if (value === null) return "no data";
  const withCommas = text => text.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (format === "decimal") return value.toFixed(1);
  if (format === "money") return WEEK_CONFIG.currency + withCommas(Math.round(value).toString());
  return withCommas(Math.round(value).toString());
}

/** +8.4% ▲, −3.1% ▼, 0.0% ■ or "new". */
function formatChange(change) {
  if (change === null) return "new";
  const sign = change > 0 ? "+" : change < 0 ? "-" : "";
  const arrow = change > 0 ? " ▲" : change < 0 ? " ▼" : " ■";
  return sign + Math.abs(change * 100).toFixed(1) + "%" + arrow;
}

/** One sentence per metric, largest change first. */
function highlights(summary) {
  return summary.slice()
    .sort((a, b) => Math.abs(b.change || 0) - Math.abs(a.change || 0))
    .map(s => s.verdict === "new" ? s.metric.name + ": no comparison with last week"
      : s.verdict === "flat" ? s.metric.name + " was unchanged"
        : s.metric.name + (s.verdict === "better" ? " improved" : " got worse") + " (" + formatChange(s.change).replace(/ .$/, "") + ")");
}

function buildReport_(folder, weeks, summary, teams, metrics, cols, skipped, tz) {
  const pretty = key => Utilities.formatDate(parseDay_(key), tz, "MMMM d");
  const doc = DocumentApp.create("Weekly Report " + weeks.current.start + " to " + weeks.current.end);
  const body = doc.getBody();
  const H1 = DocumentApp.ParagraphHeading.HEADING1;
  body.getParagraphs()[0].setText("Weekly Report").setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph(pretty(weeks.current.start) + " – " + pretty(weeks.current.end) + ", " + weeks.current.end.slice(0, 4) +
    " · compared with " + pretty(weeks.previous.start) + " – " + pretty(weeks.previous.end));

  body.appendParagraph("Summary").setHeading(H1);
  shadeHeader_(body.appendTable([["Metric", "This week", "Last week", "Change"]].concat(summary.map(s =>
    [s.metric.name, formatValue(s.now, s.metric.format), formatValue(s.before, s.metric.format), formatChange(s.change)]))));

  body.appendParagraph("By team").setHeading(H1);
  const teamRows = Array.from(teams.keys()).sort().map(team => [team].concat(metrics.map(m =>
    formatValue(aggregate(teams.get(team).map(r => r[cols[m.column]]), m.aggregation), m.format))));
  shadeHeader_(body.appendTable([["Team"].concat(metrics.map(m => m.name))].concat(teamRows)));

  body.appendParagraph("Highlights").setHeading(H1);
  highlights(summary).forEach(text => body.appendListItem(text).setGlyphType(DocumentApp.GlyphType.BULLET));

  body.appendParagraph("Data notes").setHeading(H1);
  body.appendParagraph(skipped ? skipped + " row(s) skipped because the date or a metric value was not valid." : "All rows were used.");
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
  return doc;
}

function shadeHeader_(table) {
  const header = table.getRow(0);
  for (let c = 0; c < header.getNumCells(); c++) {
    header.getCell(c).setBackgroundColor(WEEK_CONFIG.headerColor);
  }
}

function groupBy_(rows, col) {
  const map = new Map();
  rows.forEach(r => {
    const key = String(r[col]).trim() || "(none)";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(r);
  });
  return map;
}

function dayKey_(date, tz) {
  return Utilities.formatDate(date, tz, "yyyy-MM-dd");
}

function parseDay_(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays_(date, days, tz) {
  const [y, m, d] = Utilities.formatDate(date, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function findColumns(headers, names, sheetName) {
  const cols = {};
  const clean = headers.map(h => String(h).trim());
  names.forEach(name => {
    const i = clean.indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + sheetName + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupWeeklyReport() first.");
  }
  return value;
}
