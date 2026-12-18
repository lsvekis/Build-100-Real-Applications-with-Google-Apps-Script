/**
 * Project 61 — External API Data Importer (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const IMPORT = {
  settingsSheet: "Import Settings",
  logSheet: "Import Log",
  maxRecords: 500,
};

/** Menu: fetch the API and rebuild the target sheet. */
function importData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(ss.getSheetByName(IMPORT.settingsSheet).getDataRange().getValues());
  const data = fetchJson_(settings.url);
  const records = recordsAt(data, settings.recordsPath);
  const table = toTable(records, settings.columns);
  writeTable_(ss, settings.sheet, table);
  const rows = table.length - 1;
  logImport_(ss, settings, rows);
  const message = "Imported " + rows + " record(s) from " + settings.url + " into " + settings.sheet + " (" + settings.columns.length + " columns).";
  console.log(message);
  return rows;
}

/** Reads the Setting | Value rows and checks them before anything is fetched. */
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = String(r[1]).trim(); });
  const url = map["Source URL"] || "";
  if (!/^https:\/\//.test(url)) throw new Error("Import Settings: Source URL must start with https://");
  const sheet = map["Target Sheet"] || "";
  if (!sheet) throw new Error("Import Settings: Target Sheet is empty.");
  if (sheet === IMPORT.settingsSheet || sheet === IMPORT.logSheet) throw new Error("Import Settings: Target Sheet cannot be " + sheet + ".");
  const columns = (map["Columns"] || "").split(",").map(c => c.trim()).filter(Boolean);
  if (!columns.length) throw new Error("Import Settings: list at least one column, separated by commas.");
  return { url, sheet, columns, recordsPath: map["Records Path"] || "" };
}

/** Calls the API and returns the parsed JSON, or stops with a clear reason. */
function fetchJson_(url) {
  // Step 3: use muteHttpExceptions, stop with a clear message when the code is not 200 or the text is not JSON.
  return JSON.parse(UrlFetchApp.fetch(url).getContentText());
}

/** The list of records: the data itself, or the array found at a dotted path such as "data.items". */
function recordsAt(data, path) {
  // Step 4: when Records Path is set, return the list found at that path; refuse anything that is not a list.
  return data;
}

/** Reads a dotted path such as "address.city"; missing parts give undefined. */
function getPath(obj, path) {
  // Step 2: follow a dotted path such as "address.city" through nested objects; return undefined when a part is missing.
  return undefined;
}

/** A header row of column paths followed by one row per record (at most maxRecords). */
function toTable(records, columns) {
  // Step 2: a header row (the column paths) and one row per record, at most IMPORT.maxRecords, using getPath() and cellValue().
  return [columns];
}

/** Sheet-friendly values: missing values become empty cells, objects and lists become JSON text. */
function cellValue(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return v;
}

function writeTable_(ss, name, table) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  sh.setFrozenRows(1);
}

function logImport_(ss, settings, rows) {
  const sh = ss.getSheetByName(IMPORT.logSheet) || ss.insertSheet(IMPORT.logSheet);
  if (sh.getLastRow() === 0) sh.appendRow(["When", "Source URL", "Target Sheet", "Records"]);
  sh.appendRow([new Date(), settings.url, settings.sheet, rows]);
}

/** Adds the Import menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Import")
    .addItem("Import data now", "importData")
    .addToUi();
}
