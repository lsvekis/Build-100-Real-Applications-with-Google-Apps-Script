/**
 * Project 61 — External API Data Importer.
 *
 * Imports a list of records from a documented JSON API into a sheet. The
 * settings sheet says which address to call and which fields become
 * columns; nested fields use dots (address.city). The practice API is
 * JSONPlaceholder (https://jsonplaceholder.typicode.com), a free fake REST
 * API for learning: it needs no key and its data is fictional.
 *
 * Every import replaces the target sheet with the latest records and adds
 * one row to the Import Log, so you can see what was fetched and when.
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
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: "application/json" } });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The API answered " + code + " for " + url + ". Nothing was imported.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The response from " + url + " is not valid JSON. Nothing was imported.");
  }
}

/** The list of records: the data itself, or the array found at a dotted path such as "data.items". */
function recordsAt(data, path) {
  const list = path ? getPath(data, path) : data;
  if (!Array.isArray(list)) throw new Error("Expected a list of records" + (path ? " at " + path : "") + ", but the response is " + (list === null ? "null" : typeof list) + ".");
  return list;
}

/** Reads a dotted path such as "address.city"; missing parts give undefined. */
function getPath(obj, path) {
  return path.split(".").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);
}

/** A header row of column paths followed by one row per record (at most maxRecords). */
function toTable(records, columns) {
  const rows = records.slice(0, IMPORT.maxRecords).map(rec => columns.map(c => cellValue(getPath(rec, c))));
  return [columns].concat(rows);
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
