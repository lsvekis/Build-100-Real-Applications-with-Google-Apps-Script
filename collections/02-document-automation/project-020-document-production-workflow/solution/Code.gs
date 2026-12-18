/**
 * Project 20 — Complete Document Production Workflow
 * Moves each request in the Requests sheet through a review workflow:
 *   New or Invalid → validated → draft created → In review
 *   Changes requested → a new version of the draft → In review
 *   Approved (with a reviewer) → PDF exported → Exported
 * People approve or request changes by editing Status and Reviewer; the
 * script never approves anything itself. Every change of status is written
 * to the Audit Log. Templates are never changed and nothing is sent.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sheet = ss.getSheetByName(FLOW_CONFIG.requestsSheet);
  if (!sheet) throw new Error(FLOW_CONFIG.requestsSheet + " sheet not found.");
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], FLOW_CONFIG.columns, FLOW_CONFIG.requestsSheet);
  const templates = readTemplates(readTable_(ss, FLOW_CONFIG.templatesSheet));
  const drafts = DriveApp.getFolderById(requireProperty_(FLOW_CONFIG.draftsProperty));
  const exports = DriveApp.getFolderById(requireProperty_(FLOW_CONFIG.exportsProperty));
  const now = new Date();
  const today = Utilities.formatDate(now, tz, "yyyy-MM-dd");
  const S = FLOW_CONFIG.status;

  const audit = [];
  const counts = { drafted: 0, invalid: 0, exported: 0, returned: 0, unchanged: 0 };
  const rows = values.slice(1).map(r => r.slice());
  rows.forEach(row => {
    if (row.every(v => v === "")) return;
    const id = String(row[cols["Request ID"]]).trim();
    const from = String(row[cols.Status]).trim() || "New";
    const log = (action, to, details) => audit.push([Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm"), id, action, from, to, details]);

    if (from === "New" || from === S.invalid) {
      const problem = validateRequest(row, cols, templates, today, tz);
      if (problem) {
        counts.invalid++;
        if (from !== S.invalid || row[cols.Notes] !== problem) log("Validation failed", S.invalid, problem);
        row[cols.Status] = S.invalid;
        row[cols.Notes] = problem;
        return;
      }
      const doc = createDraft_(row, cols, templates, drafts, 1, tz);
      counts.drafted++;
      setDraft_(row, cols, doc, 1, "");
      log("Draft created", S.review, doc.getName());
    } else if (from === S.changes) {
      const version = (Number(row[cols.Version]) || 1) + 1;
      const doc = createDraft_(row, cols, templates, drafts, version, tz);
      counts.drafted++;
      setDraft_(row, cols, doc, version, "Version " + version + " created after changes were requested");
      log("New version", S.review, doc.getName());
    } else if (from === S.approved) {
      const reviewer = String(row[cols.Reviewer]).trim();
      if (!reviewer) {
        counts.returned++;
        row[cols.Status] = S.review;
        row[cols.Notes] = "Approval needs a reviewer name";
        log("Approval returned", S.review, "reviewer name is required");
        return;
      }
      const doc = DocumentApp.openByUrl(String(row[cols["Document URL"]]));
      const pdf = exports.createFile(doc.getAs(MimeType.PDF));
      counts.exported++;
      row[cols.Status] = S.exported;
      row[cols["PDF URL"]] = pdf.getUrl();
      row[cols.Notes] = "Approved by " + reviewer;
      log("Exported", S.exported, pdf.getName() + " (approved by " + reviewer + ")");
    } else {
      counts.unchanged++;
    }
  });

  if (rows.length) {
    sheet.getRange(2, 1, rows.length, values[0].length).setValues(rows);
  }
  if (audit.length) {
    const log = getOrCreateSheet_(ss, FLOW_CONFIG.auditSheet, FLOW_CONFIG.auditHeaders);
    log.getRange(log.getLastRow() + 1, 1, audit.length, FLOW_CONFIG.auditHeaders.length).setValues(audit);
  }
  console.log("Drafted " + counts.drafted + ", invalid " + counts.invalid + ", exported " + counts.exported + ", returned " + counts.returned + ", unchanged " + counts.unchanged);
  return counts;
}

/** Returns "" when the request can be drafted, otherwise the first problem. */
function validateRequest(row, cols, templates, today, tz) {
  if (!String(row[cols["Request ID"]]).trim()) return "request ID is missing";
  const type = String(row[cols.Type]).trim();
  if (!templates.has(type)) return "unknown document type " + (type || "(empty)");
  if (!String(row[cols.Client]).trim()) return "client is missing";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(row[cols.Email]).trim())) return "email address is not valid";
  const amount = row[cols.Amount];
  if (typeof amount !== "number" || amount <= 0) return "amount must be a number above 0";
  const due = row[cols["Due Date"]];
  if (!(due instanceof Date)) return "due date is not a date";
  if (Utilities.formatDate(due, tz, "yyyy-MM-dd") < today) return "due date is in the past";
  return "";
}

/** Templates sheet → Map { "Quote" → template ID }. */
function readTemplates(values) {
  const cols = findColumns(values[0], FLOW_CONFIG.templateColumns, FLOW_CONFIG.templatesSheet);
  const map = new Map();
  values.slice(1).forEach(r => {
    const type = String(r[cols.Type]).trim();
    if (type) map.set(type, String(r[cols["Template ID"]]).trim());
  });
  return map;
}

/** 5445 → "$5,445.00" */
function formatMoney(n) {
  return FLOW_CONFIG.currency + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Copies the request type's template into Drafts as "<Type> <ID> - <Client> v<version>" and fills it. */
function createDraft_(row, cols, templates, folder, version, tz) {
  const type = String(row[cols.Type]).trim();
  const id = String(row[cols["Request ID"]]).trim();
  const client = String(row[cols.Client]).trim();
  const copy = DriveApp.getFileById(templates.get(type)).makeCopy(type + " " + id + " - " + client + " v" + version, folder);
  const doc = DocumentApp.openById(copy.getId());
  const fields = {
    "Request ID": id, Type: type, Client: client, Version: String(version),
    Amount: formatMoney(row[cols.Amount]),
    "Due Date": Utilities.formatDate(row[cols["Due Date"]], tz, FLOW_CONFIG.dateFormat)
  };
  Object.keys(fields).forEach(key => doc.getBody().replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  doc.saveAndClose();
  return doc;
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
