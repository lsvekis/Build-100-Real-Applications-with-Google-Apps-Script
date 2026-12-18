/**
 * Project 09 — Dynamic Spreadsheet Report Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read Sales and Report Settings; turn the settings into an object.
  // TODO Step 3: validate the settings with parseCriteria().
  // TODO Step 5: write the Filtered Report and Report Summary sheets.
}

function readSettings(values) {
  // TODO Step 2: return { "Start Date": …, "Region": …, … } from the Setting | Value rows.
  return {};
}

function parseCriteria(settings) {
  // TODO Step 3: check dates, Min Amount and Group By; return the criteria object.
}

function matches(row, cols, c) {
  // TODO Step 4: return false as soon as one criterion fails; blank criteria match everything.
}

function buildReport(data, criteria) {
  // TODO Step 4: filter with matches(), sort by date and group by criteria.groupBy.
  return { rows: [], summary: [] };
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
