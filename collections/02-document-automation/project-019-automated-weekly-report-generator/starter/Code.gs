/**
 * Project 19 — Automated Weekly Report Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read the Metrics configuration and the Daily Metrics data.
  // TODO Step 3: work out the report weeks and split the rows.
  // TODO Step 4: aggregate, compare and build the report document.
  // TODO Step 5: record the report in Report Log and skip weeks already reported.
}

/** Metrics sheet → [{ name, column, aggregation, format, higherIsBetter }]. */
function readMetrics(values) {
  // TODO
  return [];
}

/** The last full Monday–Sunday week before today, and the week before it, as "yyyy-MM-dd" keys. */
function reportWeeks(today, tz) {
  // TODO
  return null;
}

/** Sorts data rows into this week, last week and skipped (invalid date or a metric that is not a number). */
function splitRows(rows, cols, metrics, weeks, tz) {
  // TODO
  return { current: [], previous: [], skipped: 0 };
}

/** sum or average of numbers; null when there are none. */
function aggregate(values, how) {
  // TODO
  return null;
}

/** Percentage change and whether it is good, bad or flat. */
function compare(now, before, higherIsBetter) {
  // TODO
  return { change: null, verdict: "new" };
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
  // TODO
  return null;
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
