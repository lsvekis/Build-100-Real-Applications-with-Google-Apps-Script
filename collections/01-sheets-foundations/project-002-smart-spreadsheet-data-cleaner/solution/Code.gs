/**
 * Project 02 — Smart Spreadsheet Data Cleaner
 * Reads the Raw Data sheet, trims and normalizes text, removes blank rows,
 * flags missing required values and writes Clean Data plus a Cleaning Report.
 * The Raw Data sheet is never changed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getSheetByName(CLEAN_CONFIG.sourceSheet);

  if (!source) {
    throw new Error("Raw Data sheet not found.");
  }

  const rows = source.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const result = cleanRows(headers, rows.slice(1), CLEAN_CONFIG);

  writeSheet_(ss, CLEAN_CONFIG.outputSheet, [headers.concat("Missing")].concat(result.rows));
  writeSheet_(ss, CLEAN_CONFIG.reportSheet, [
    ["Metric", "Count"],
    ["Rows read", result.stats.rowsRead],
    ["Blank rows removed", result.stats.blankRows],
    ["Cells trimmed", result.stats.trimmed],
    ["Cells re-cased", result.stats.recased],
    ["Rows with missing values", result.stats.missingRows],
    ["Rows written", result.rows.length]
  ]);

  console.log(JSON.stringify(result.stats));
}

/**
 * Pure cleaning step: no spreadsheet calls, so it can be unit tested.
 * Returns { rows, stats }. Each output row ends with a Missing column.
 */
function cleanRows(headers, records, config) {
  const stats = { rowsRead: records.length, blankRows: 0, trimmed: 0, recased: 0, missingRows: 0 };
  const rows = [];

  for (const record of records) {
    if (record.every(value => String(value).trim() === "")) {
      stats.blankRows++;
      continue;
    }

    const clean = record.map((value, i) => {
      if (typeof value !== "string") {
        return value;
      }
      const text = value.trim().replace(/\s+/g, " ");
      if (text !== value) stats.trimmed++;

      let cased = text;
      if (config.lowerCase.includes(headers[i])) cased = text.toLowerCase();
      if (config.titleCase.includes(headers[i])) cased = toTitleCase(text);
      if (cased !== text) stats.recased++;
      return cased;
    });

    const missing = headers.filter((header, i) => config.required.includes(header) && clean[i] === "");
    if (missing.length) stats.missingRows++;
    rows.push(clean.concat(missing.join(", ")));
  }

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
