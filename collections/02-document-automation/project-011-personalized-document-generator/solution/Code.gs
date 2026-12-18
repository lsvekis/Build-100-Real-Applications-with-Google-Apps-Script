/**
 * Project 11 — Personalized Document Generator
 * Copies a Google Docs template once per row of the Recipients sheet, fills in
 * the {{placeholders}} with that row's values and saves each letter in an
 * output folder. Status and Document URL columns record what was created, so
 * running it again never creates duplicates. The template is never changed.
 */
const DOC_CONFIG = {
  sheet: "Recipients",
  required: ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"],
  templateProperty: "TEMPLATE_ID",
  folderProperty: "OUTPUT_FOLDER_ID",
  namePattern: "Welcome Letter - {{Name}}",
  dateFormat: "MMMM d, yyyy",
  doneStatus: "Created"
};

function generateDocuments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sheet = ss.getSheetByName(DOC_CONFIG.sheet);
  if (!sheet) {
    throw new Error(DOC_CONFIG.sheet + " sheet not found.");
  }
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], DOC_CONFIG.required);
  const template = getTemplate_();
  const folder = getFolder_();
  const today = Utilities.formatDate(new Date(), tz, DOC_CONFIG.dateFormat);

  const results = [];
  const counts = { created: 0, skipped: 0, done: 0 };
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row.every(v => v === "")) {
      results.push([row[cols.Status], row[cols["Document URL"]]]);
      continue;
    }
    if (row[cols.Status] === DOC_CONFIG.doneStatus) {
      counts.done++;
      results.push([row[cols.Status], row[cols["Document URL"]]]);
      continue;
    }
    const fields = buildFields(values[0], row, tz, today);
    const problem = validateFields(fields);
    if (problem) {
      counts.skipped++;
      results.push(["Skipped: " + problem, ""]);
      continue;
    }
    const doc = createDocument_(template, folder, fields);
    counts.created++;
    results.push([doc.status, doc.url]);
  }

  if (results.length) {
    sheet.getRange(2, cols.Status + 1, results.length, 1).setValues(results.map(r => [r[0]]));
    sheet.getRange(2, cols["Document URL"] + 1, results.length, 1).setValues(results.map(r => [r[1]]));
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done);
  return counts;
}

/** Maps each required header to its column index, or stops with a clear message. */
function findColumns(headers, names) {
  const cols = {};
  names.forEach(name => {
    const i = headers.map(h => String(h).trim()).indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + DOC_CONFIG.sheet + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
}

/** Turns one row into { Name: "Ana Silva", "Start Date": "March 23, 2026", … } using every header. */
function buildFields(headers, row, tz, today) {
  const fields = { Today: today };
  headers.forEach((header, i) => {
    const key = String(header).trim();
    if (!key) return;
    const value = row[i];
    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();
  });
  return fields;
}

/** Returns "" when the row can be used, otherwise a short reason. */
function validateFields(fields) {
  if (!fields.Name) return "missing name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.Email)) return "invalid email";
  return "";
}

/** Copies the template into the folder, fills the placeholders and reports leftovers. */
function createDocument_(template, folder, fields) {
  const name = fillText(DOC_CONFIG.namePattern, fields);
  const copy = template.makeCopy(name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => {
    body.replaceText("\\{\\{" + escapeRegex_(key) + "\\}\\}", fields[key]);
  });
  const left = findPlaceholders(body.getText());
  doc.saveAndClose();
  return { url: doc.getUrl(), status: left.length ? "Review: " + left.join(", ") + " not filled" : DOC_CONFIG.doneStatus };
}

/** Replaces {{Key}} in a plain string, for the document name. */
function fillText(text, fields) {
  return String(text).replace(/\{\{([^}]+)\}\}/g, (match, key) => (key in fields ? fields[key] : match));
}

/** Lists the distinct {{placeholders}} still present in some text. */
function findPlaceholders(text) {
  const found = String(text).match(/\{\{[^}]+\}\}/g) || [];
  return Array.from(new Set(found));
}

function escapeRegex_(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getTemplate_() {
  const id = PropertiesService.getScriptProperties().getProperty(DOC_CONFIG.templateProperty);
  if (!id) {
    throw new Error("Script Property " + DOC_CONFIG.templateProperty + " is missing. Run setupDocumentGenerator() first.");
  }
  try {
    return DriveApp.getFileById(id);
  } catch (e) {
    throw new Error("Template not found. Check Script Property " + DOC_CONFIG.templateProperty + " (" + id + ").");
  }
}

function getFolder_() {
  const id = PropertiesService.getScriptProperties().getProperty(DOC_CONFIG.folderProperty);
  if (!id) {
    throw new Error("Script Property " + DOC_CONFIG.folderProperty + " is missing. Run setupDocumentGenerator() first.");
  }
  try {
    return DriveApp.getFolderById(id);
  } catch (e) {
    throw new Error("Output folder not found. Check Script Property " + DOC_CONFIG.folderProperty + " (" + id + ").");
  }
}
