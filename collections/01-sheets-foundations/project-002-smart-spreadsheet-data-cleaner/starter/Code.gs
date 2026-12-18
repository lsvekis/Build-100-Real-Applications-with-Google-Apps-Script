/**
 * Project 02 — Smart Spreadsheet Data Cleaner (starter)
 * Follow the Build tab. Each TODO matches one build step.
 *
 * @OnlyCurrentDoc
 */
const CLEAN_CONFIG = {
  sourceSheet: "Raw Data",
  outputSheet: "Clean Data",
  reportSheet: "Cleaning Report",
  required: ["Name", "Email"],
  titleCase: ["Name", "City"],
  lowerCase: ["Email"]
};

function cleanData() {
  // TODO Step 2: get the "Raw Data" sheet. Throw "Raw Data sheet not found." if it is missing.

  // TODO Step 3: read all values, take the header row and pass the records to cleanRows().

  // TODO Step 6: write Clean Data and the Cleaning Report, then log the stats.
}

function cleanRows(headers, records, config) {
  const stats = { rowsRead: records.length, blankRows: 0, trimmed: 0, recased: 0, missingRows: 0 };
  const rows = [];
  // TODO Step 3: skip rows where every cell is blank.
  // TODO Step 4: trim and normalize every text cell, counting changes.
  // TODO Step 5: flag missing required values in an extra Missing column.
  return { rows, stats };
}

function toTitleCase(text) {
  return text.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

function writeSheet_(ss, name, values) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  return sheet;
}
