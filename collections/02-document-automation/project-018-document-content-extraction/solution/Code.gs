/**
 * Project 18 — Document Content Extraction Application
 * Reads every Google Doc in a source folder and writes one row per document
 * to the Extracted sheet: metadata (ID, last updated, title, words, tables)
 * and the fields listed in the Fields sheet, found in "Label: value"
 * paragraphs or two-column table rows. Documents that have not changed since
 * the last run are not read again. Documents are only read, never changed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const fields = readFields(readTable_(ss, EXT_CONFIG.fieldsSheet));
  const header = EXT_CONFIG.fixedColumns.concat(fields.map(f => f.field), ["Status"]);
  const previous = readPrevious_(ss);
  const folder = DriveApp.getFolderById(requireProperty_(EXT_CONFIG.folderProperty));

  const rows = [];
  const seen = new Set();
  const counts = { extracted: 0, unchanged: 0, removed: 0, skipped: 0 };
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const id = file.getId();
    seen.add(id);
    if (file.getMimeType() !== MimeType.GOOGLE_DOCS) {
      counts.skipped++;
      rows.push(rowFor_(header, { Document: file.getName(), "Document ID": id, "Last Updated": file.getLastUpdated(), Status: "Skipped: not a Google Doc" }));
      continue;
    }
    const before = previous.get(id);
    if (before && before["Last Updated"] instanceof Date && before["Last Updated"].getTime() === file.getLastUpdated().getTime()) {
      counts.unchanged++;
      rows.push(rowFor_(header, Object.assign({}, before, { Status: EXT_CONFIG.unchanged })));
      continue;
    }
    const elements = readBody_(DocumentApp.openById(id).getBody());
    const summary = summarize(elements);
    const found = extractFields(elements, fields);
    counts.extracted++;
    rows.push(rowFor_(header, Object.assign({
      Document: file.getName(), "Document ID": id, "Last Updated": file.getLastUpdated(),
      Title: summary.title, Words: summary.words, Tables: summary.tables,
      Status: found.issues.length ? "Extracted with issues: " + found.issues.join("; ") : "Extracted"
    }, found.values)));
  }
  previous.forEach((record, id) => {
    if (seen.has(id)) return;
    counts.removed++;
    rows.push(rowFor_(header, Object.assign({}, record, { Status: EXT_CONFIG.removed })));
  });
  rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

  let sheet = ss.getSheetByName(EXT_CONFIG.outputSheet);
  if (!sheet) sheet = ss.insertSheet(EXT_CONFIG.outputSheet);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length + 1, header.length).setValues([header].concat(rows));
  console.log("Extracted " + counts.extracted + ", unchanged " + counts.unchanged + ", removed " + counts.removed + ", skipped " + counts.skipped);
  return counts;
}

/** Fields sheet → [{ field, label, type }]. Type is text, number or date. */
function readFields(values) {
  const cols = findColumns(values[0], EXT_CONFIG.fieldColumns, EXT_CONFIG.fieldsSheet);
  return values.slice(1)
    .filter(r => String(r[cols.Field]).trim())
    .map(r => ({
      field: String(r[cols.Field]).trim(),
      label: String(r[cols.Label]).trim().toLowerCase(),
      type: String(r[cols.Type]).trim().toLowerCase() || "text"
    }));
}

/**
 * The body as plain records: paragraphs and list items with their text,
 * tables with their rows of cell text. Other elements are ignored.
 */
function readBody_(body) {
  const out = [];
  for (let i = 0; i < body.getNumChildren(); i++) {
    const el = body.getChild(i);
    const type = el.getType();
    if (type === DocumentApp.ElementType.PARAGRAPH) {
      out.push({ type: "PARAGRAPH", heading: String(el.asParagraph().getHeading()), text: el.asParagraph().getText() });
    } else if (type === DocumentApp.ElementType.LIST_ITEM) {
      out.push({ type: "LIST_ITEM", text: el.asListItem().getText() });
    } else if (type === DocumentApp.ElementType.TABLE) {
      const table = el.asTable();
      const rows = [];
      for (let r = 0; r < table.getNumRows(); r++) {
        const row = table.getRow(r);
        const cells = [];
        for (let c = 0; c < row.getNumCells(); c++) cells.push(row.getCell(c).getText());
        rows.push(cells);
      }
      out.push({ type: "TABLE", rows });
    }
  }
  return out;
}

/** Title (the TITLE paragraph, or the first non-empty one), word count and table count. */
function summarize(elements) {
  const texts = [];
  elements.forEach(e => {
    if (e.type === "TABLE") e.rows.forEach(r => r.forEach(c => texts.push(c)));
    else texts.push(e.text);
  });
  const titled = elements.find(e => e.heading === "TITLE" && e.text.trim());
  const first = elements.find(e => e.type !== "TABLE" && e.text.trim());
  return {
    title: (titled || first || { text: "" }).text.trim(),
    words: texts.join(" ").split(/\s+/).filter(Boolean).length,
    tables: elements.filter(e => e.type === "TABLE").length
  };
}

/**
 * Finds each field's value in "Label: value" paragraphs or list items, or in
 * table rows whose first cell is the label. The first match wins. Values are
 * converted by type; values that cannot be converted are left empty and reported.
 */
function extractFields(elements, fields) {
  const pairs = [];
  elements.forEach(e => {
    if (e.type === "TABLE") {
      e.rows.forEach(r => { if (r.length >= 2) pairs.push([r[0], r[1]]); });
    } else {
      const i = e.text.indexOf(":");
      if (i > 0) pairs.push([e.text.slice(0, i), e.text.slice(i + 1)]);
    }
  });
  const values = {};
  const issues = [];
  fields.forEach(f => {
    const pair = pairs.find(p => p[0].trim().toLowerCase() === f.label);
    if (!pair) { values[f.field] = ""; issues.push(f.field + " not found"); return; }
    const converted = convertValue(pair[1].trim(), f.type);
    values[f.field] = converted === null ? "" : converted;
    if (converted === null) issues.push(f.field + " is not a " + (f.type === "date" ? "date (yyyy-mm-dd)" : f.type));
  });
  return { values, issues };
}

/** "$12,000.00" → 12000 for numbers; "2026-04-01" → a Date for dates; null when it cannot be converted. */
function convertValue(text, type) {
  if (type === "number") {
    const clean = text.replace(/[$€£,\s]/g, "");
    return clean !== "" && !isNaN(Number(clean)) ? Number(clean) : null;
  }
  if (type === "date") {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }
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
