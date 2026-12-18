/**
 * Project 18 — Document Content Extraction Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const EXT_CONFIG = {
  fieldsSheet: "Fields",
  outputSheet: "Extracted",
  fieldColumns: ["Field", "Label", "Type"],
  fixedColumns: ["Document", "Document ID", "Last Updated", "Title", "Words", "Tables"],
  folderProperty: "SOURCE_FOLDER_ID",
  unchanged: "Unchanged",
  removed: "Removed from folder"
};

function extractDocuments() {
  // TODO Step 2: read the Fields sheet and the previous Extracted rows.
  // TODO Step 3: read each document's body into plain records.
  // TODO Step 4: summarize and extract the fields; keep unchanged documents.
  // TODO Step 5: write the Extracted sheet.
}

/** Fields sheet → [{ field, label, type }]. Type is text, number or date. */
function readFields(values) {
  // TODO
  return [];
}

/**
 * The body as plain records: paragraphs and list items with their text,
 * tables with their rows of cell text. Other elements are ignored.
 */
function readBody_(body) {
  // TODO
  return [];
}

/** Title (the TITLE paragraph, or the first non-empty one), word count and table count. */
function summarize(elements) {
  // TODO
  return { title: "", words: 0, tables: 0 };
}

/**
 * Finds each field's value in "Label: value" paragraphs or list items, or in
 * table rows whose first cell is the label. The first match wins. Values are
 * converted by type; values that cannot be converted are left empty and reported.
 */
function extractFields(elements, fields) {
  // TODO
  return { values: {}, issues: [] };
}

/** "$12,000.00" → 12000 for numbers; "2026-04-01" → a Date for dates; null when it cannot be converted. */
function convertValue(text, type) {
  // TODO
  return text;
}

/** Previous Extracted rows → Map { documentId → { header: value } }. */
function readPrevious_(ss) {
  const sheet = ss.getSheetByName(EXT_CONFIG.outputSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const header = values[0].map(h => String(h).trim());
  values.slice(1).forEach(row => {
    const record = {};
    header.forEach((h, i) => { record[h] = row[i]; });
    if (record["Document ID"]) map.set(String(record["Document ID"]), record);
  });
  return map;
}

/** Puts a record's values in header order; missing values become "". */
function rowFor_(header, record) {
  return header.map(h => record[h] === undefined ? "" : record[h]);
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
    throw new Error("Script Property " + key + " is missing. Run setupExtraction() first.");
  }
  return value;
}
