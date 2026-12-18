/**
 * Project 17 — Document Template Management System
 * Audits a library of reusable Google Docs templates. For every registered
 * template it lists the {{placeholders}} it contains, checks the placeholders
 * its category requires, finds unbalanced braces and missing documents, and
 * records the result. Google Docs in the Templates folder that are not in the
 * library are added for review. Templates are only read, never changed,
 * moved or shared.
 */
const TPL_CONFIG = {
  librarySheet: "Template Library",
  categoriesSheet: "Categories",
  libraryColumns: ["Name", "Category", "Document ID", "Status", "Placeholders", "Issues", "Last Checked"],
  categoryColumns: ["Category", "Required"],
  folderProperty: "TEMPLATES_FOLDER_ID",
  retiredStatus: "Retired",
  newStatus: "Needs review",
  okText: "OK"
};

function auditTemplates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const values = readTable_(ss, TPL_CONFIG.librarySheet);
  const cols = findColumns(values[0], TPL_CONFIG.libraryColumns, TPL_CONFIG.librarySheet);
  const required = readRequired(readTable_(ss, TPL_CONFIG.categoriesSheet));
  const folder = DriveApp.getFolderById(requireProperty_(TPL_CONFIG.folderProperty));
  const today = today_(tz);

  const registered = new Set();
  const out = [];
  const counts = { checked: 0, issues: 0, retired: 0, unregistered: 0 };
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const keep = [row[cols.Placeholders], row[cols.Issues], row[cols["Last Checked"]]];
    const id = String(row[cols["Document ID"]]).trim();
    if (!id) { out.push(keep); continue; }
    const duplicate = registered.has(id);
    registered.add(id);
    if (row[cols.Status] === TPL_CONFIG.retiredStatus) { counts.retired++; out.push(keep); continue; }

    const scan = scanDocument_(id);
    const issues = templateIssues(scan, required.get(String(row[cols.Category]).trim()));
    if (duplicate) issues.push("registered twice");
    counts.checked++;
    if (issues.length) counts.issues++;
    out.push([scan ? scan.names.join(", ") : "", issues.length ? issues.join("; ") : TPL_CONFIG.okText, today]);
  }

  const newRows = findUnregistered_(folder, registered, today);
  counts.unregistered = newRows.length;

  const sheet = ss.getSheetByName(TPL_CONFIG.librarySheet);
  if (out.length) {
    sheet.getRange(2, cols.Placeholders + 1, out.length, 3).setValues(out);
  }
  if (newRows.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, TPL_CONFIG.libraryColumns.length).setValues(newRows);
  }
  console.log("Checked " + counts.checked + ", with issues " + counts.issues + ", retired " + counts.retired + ", unregistered " + counts.unregistered);
  return counts;
}

/** Categories sheet → Map { "Invoices" → ["Client", "ITEMS", "Total"] }. */
function readRequired(values) {
  const cols = findColumns(values[0], TPL_CONFIG.categoryColumns, TPL_CONFIG.categoriesSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Category]).trim();
    if (name) map.set(name, String(row[cols.Required]).split(/[;,]/).map(s => s.trim()).filter(Boolean));
  });
  return map;
}

/**
 * Lists the placeholder names in order of first appearance, without
 * duplicates, and says whether every {{ has a matching }}.
 */
function scanPlaceholders(text) {
  const names = [];
  const re = /\{\{\s*([^{}]+?)\s*\}\}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (names.indexOf(m[1]) < 0) names.push(m[1]);
  }
  const opens = (text.match(/\{\{/g) || []).length;
  const closes = (text.match(/\}\}/g) || []).length;
  return { names, balanced: opens === closes };
}

/** Issues for one template: not found, unknown category, missing required placeholders, unbalanced braces. */
function templateIssues(scan, required) {
  if (!scan) return ["document not found"];
  const issues = [];
  if (!required) {
    issues.push("unknown category");
  } else {
    required.filter(name => scan.names.indexOf(name) < 0).forEach(name => issues.push("missing {{" + name + "}}"));
  }
  if (!scan.balanced) issues.push("unbalanced braces");
  return issues;
}

/** Opens a document and scans its body; returns null when the document cannot be opened. */
function scanDocument_(id) {
  try {
    return scanPlaceholders(DocumentApp.openById(id).getBody().getText());
  } catch (e) {
    return null;
  }
}

/** Google Docs in the Templates folder that are not in the library, as new rows sorted by name. */
function findUnregistered_(folder, registered, today) {
  const rows = [];
  const files = folder.getFilesByType(MimeType.GOOGLE_DOCS);
  while (files.hasNext()) {
    const file = files.next();
    if (registered.has(file.getId())) continue;
    const scan = scanDocument_(file.getId());
    rows.push([file.getName(), "", file.getId(), TPL_CONFIG.newStatus, scan ? scan.names.join(", ") : "", "not registered", today]);
  }
  return rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
}

/** Today at midnight in the given time zone. */
function today_(tz) {
  const [y, m, d] = Utilities.formatDate(new Date(), tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d);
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
    throw new Error("Script Property " + key + " is missing. Run setupTemplateLibrary() first.");
  }
  return value;
}
