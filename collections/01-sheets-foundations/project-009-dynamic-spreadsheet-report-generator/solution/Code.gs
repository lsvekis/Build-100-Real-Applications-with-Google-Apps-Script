/**
 * Project 09 — Dynamic Spreadsheet Report Generator
 * Reads report criteria (date range, regions, categories, minimum amount,
 * grouping) from a Report Settings sheet, filters the Sales data and writes
 * a Filtered Report plus a grouped Report Summary. Sales is never changed.
 *
 * @OnlyCurrentDoc
 */
const REPORT_CONFIG = {
  dataSheet: "Sales",
  settingsSheet: "Report Settings",
  reportSheet: "Filtered Report",
  summarySheet: "Report Summary",
  columns: ["Date", "Region", "Category", "Rep", "Amount"],
  groupable: ["Region", "Category", "Rep"]
};

function generateReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = readTable_(ss, REPORT_CONFIG.dataSheet);
  const settings = readSettings(readTable_(ss, REPORT_CONFIG.settingsSheet));
  const criteria = parseCriteria(settings);

  const result = buildReport(data, criteria);
  writeTable_(ss, REPORT_CONFIG.reportSheet, [data[0]].concat(result.rows));
  writeTable_(ss, REPORT_CONFIG.summarySheet, [[criteria.groupBy, "Count", "Total", "Average"]].concat(result.summary));

  console.log(describeCriteria(criteria, ss.getSpreadsheetTimeZone()) + " → " + result.rows.length + " rows");
}

/** Turns a two-column Setting | Value table into an object. */
function readSettings(values) {
  const settings = {};
  values.slice(1).forEach(([name, value]) => {
    const key = String(name).trim();
    if (key) settings[key] = value;
  });
  return settings;
}

/** Validates the settings and returns the criteria object used by the filter. */
function parseCriteria(settings) {
  const start = dateSetting_(settings, "Start Date");
  const end = dateSetting_(settings, "End Date");
  if (start && end && start > end) {
    throw new Error("Report Settings: Start Date is after End Date.");
  }

  const min = settings["Min Amount"];
  if (min !== undefined && min !== "" && typeof min !== "number") {
    throw new Error("Report Settings: Min Amount must be a number.");
  }

  const groupBy = String(settings["Group By"] || "Category").trim();
  if (!REPORT_CONFIG.groupable.includes(groupBy)) {
    throw new Error("Report Settings: Group By must be one of " + REPORT_CONFIG.groupable.join(", ") + ".");
  }

  return {
    start,
    end,
    regions: list_(settings.Region),
    categories: list_(settings.Category),
    minAmount: typeof min === "number" ? min : null,
    groupBy
  };
}

/** True if one data row meets every criterion. Rows without a date or amount never match; blank criteria match everything. */
function matches(row, cols, c) {
  const date = row[cols.Date];
  if (!(date instanceof Date) || typeof row[cols.Amount] !== "number") return false;
  if (c.start && date < c.start) return false;
  if (c.end && date > c.end) return false;
  if (c.regions.length && !c.regions.includes(String(row[cols.Region]).trim().toLowerCase())) return false;
  if (c.categories.length && !c.categories.includes(String(row[cols.Category]).trim().toLowerCase())) return false;
  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;
  return true;
}

/** Pure: filters, sorts and groups. Returns { rows, summary }. */
function buildReport(data, criteria) {
  const cols = findColumns(data[0], REPORT_CONFIG.columns);
  const keep = data.slice(1).filter(row => matches(row, cols, criteria));
  keep.sort((a, b) => a[cols.Date] - b[cols.Date]);

  const groups = new Map();
  keep.forEach(row => {
    const key = String(row[cols[criteria.groupBy]]).trim();
    const g = groups.get(key) || { count: 0, total: 0 };
    g.count++;
    g.total = round2_(g.total + row[cols.Amount]);
    groups.set(key, g);
  });

  const summary = Array.from(groups, ([key, g]) => [key, g.count, g.total, round2_(g.total / g.count)])
    .sort((a, b) => b[2] - a[2]);
  const total = round2_(keep.reduce((sum, row) => sum + row[cols.Amount], 0));
  summary.push(["Total", keep.length, total, keep.length ? round2_(total / keep.length) : ""]);

  return { rows: keep, summary };
}

function describeCriteria(c, tz) {
  const day = d => d ? Utilities.formatDate(d, tz, "yyyy-MM-dd") : "any";
  const all = list => list.length ? list.join(", ") : "all";
  return day(c.start) + " to " + day(c.end) + "; region " + all(c.regions) + "; category " + all(c.categories) +
    "; min " + (c.minAmount === null ? "none" : c.minAmount) + "; by " + c.groupBy;
}

function dateSetting_(settings, name) {
  const value = settings[name];
  if (value === undefined || value === "") return null;
  if (!(value instanceof Date)) {
    throw new Error("Report Settings: " + name + " must be a date.");
  }
  return value;
}

/** "East, West" → ["east", "west"]; blank → [] (meaning all). */
function list_(value) {
  return String(value === undefined ? "" : value).split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
}

function findColumns(header, names) {
  const clean = header.map(h => String(h).trim());
  const cols = {};
  names.forEach(name => {
    const index = clean.indexOf(name);
    if (index === -1) {
      throw new Error("Missing column in " + REPORT_CONFIG.dataSheet + ": " + name);
    }
    cols[name] = index;
  });
  return cols;
}

function round2_(n) {
  return Math.round(n * 100) / 100;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}

function writeTable_(ss, name, table) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, table.length, table[0].length).setValues(table);
  sheet.getRange(1, 1, 1, table[0].length).setFontWeight("bold");
}
