/**
 * Project 20 — Complete Document Production Workflow (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const FLOW_CONFIG = {
  requestsSheet: "Requests",
  templatesSheet: "Templates",
  auditSheet: "Audit Log",
  columns: ["Request ID", "Type", "Client", "Email", "Amount", "Due Date", "Status", "Reviewer", "Version", "Document URL", "PDF URL", "Notes"],
  templateColumns: ["Type", "Template ID"],
  auditHeaders: ["Timestamp", "Request ID", "Action", "From", "To", "Details"],
  draftsProperty: "DRAFTS_FOLDER_ID",
  exportsProperty: "EXPORTS_FOLDER_ID",
  status: { review: "In review", invalid: "Invalid", approved: "Approved", changes: "Changes requested", exported: "Exported" },
  currency: "$",
  dateFormat: "MMMM d, yyyy"
};

function runWorkflow() {
  // TODO Step 2: read Requests and Templates.
  // TODO Step 3: validate new and invalid requests.
  // TODO Step 4: create drafts and new versions, and export approved requests.
  // TODO Step 5: write the rows back and append to the Audit Log.
}

/** Returns "" when the request can be drafted, otherwise the first problem. */
function validateRequest(row, cols, templates, today, tz) {
  // TODO
  return "";
}

/** Templates sheet → Map { "Quote" → template ID }. */
function readTemplates(values) {
  // TODO
  return new Map();
}

/** 5445 → "$5,445.00" */
function formatMoney(n) {
  return FLOW_CONFIG.currency + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Copies the request type's template into Drafts as "<Type> <ID> - <Client> v<version>" and fills it. */
function createDraft_(row, cols, templates, folder, version, tz) {
  // TODO
  return null;
}

function setDraft_(row, cols, doc, version, note) {
  row[cols.Status] = FLOW_CONFIG.status.review;
  row[cols.Version] = version;
  row[cols["Document URL"]] = doc.getUrl();
  row[cols["PDF URL"]] = "";
  row[cols.Notes] = note;
}

function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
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
    throw new Error("Script Property " + key + " is missing. Run setupWorkflow() first.");
  }
  return value;
}
