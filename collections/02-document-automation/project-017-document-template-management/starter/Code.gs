/**
 * Project 17 — Document Template Management System (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read the Template Library and the required placeholders.
  // TODO Step 3: scan each template for placeholders and issues.
  // TODO Step 4: find Google Docs in the Templates folder that are not registered.
  // TODO Step 5: write Placeholders, Issues and Last Checked, and append new rows.
}

/** Categories sheet → Map { "Invoices" → ["Client", "ITEMS", "Total"] }. */
function readRequired(values) {
  // TODO
  return new Map();
}

/**
 * Lists the placeholder names in order of first appearance, without
 * duplicates, and says whether every {{ has a matching }}.
 */
function scanPlaceholders(text) {
  // TODO
  return { names: [], balanced: true };
}

/** Issues for one template: not found, unknown category, missing required placeholders, unbalanced braces. */
function templateIssues(scan, required) {
  // TODO
  return [];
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
  // TODO
  return [];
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
