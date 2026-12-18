/**
 * Project 28 — Batch Document Conversion Utility
 * previewConversions(): lists the files in the upload folder (CONVERT_SOURCE_ID)
 * and shows which Google format each supported type would be converted to.
 * Drive is not changed. convertApproved(): for approved rows whose file is
 * unchanged since the preview, makes a converted copy in the Converted folder
 * with the advanced Drive service (Drive.Files.copy with a Google mimeType).
 * The original file is never changed, moved or deleted. One failed file does
 * not stop the batch; each result is written to its row and the log.
 * Needs the Drive API advanced service (v3), listed in appsscript.json.
 */
const CONVERT_CONFIG = {
  previewSheet: "Conversion Queue",
  logSheet: "Conversion Log",
  headers: ["File", "Type", "Converts To", "New Name", "Approve", "Status", "File ID", "Modified"],
  sourceProperty: "CONVERT_SOURCE_ID",
  outputFolderName: "Converted",
  maxPerRun: 20,
  dateFormat: "yyyy-mm-dd hh:mm"
};

/** Uploaded type → [label, Google type it converts to, label of that type]. Only documented import conversions. */
const CONVERSIONS = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["Word", "application/vnd.google-apps.document", "Google Docs"],
  "application/rtf": ["Rich Text", "application/vnd.google-apps.document", "Google Docs"],
  "text/html": ["HTML", "application/vnd.google-apps.document", "Google Docs"],
  "text/plain": ["Text", "application/vnd.google-apps.document", "Google Docs"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["Excel", "application/vnd.google-apps.spreadsheet", "Google Sheets"],
  "text/csv": ["CSV", "application/vnd.google-apps.spreadsheet", "Google Sheets"]
};

function previewConversions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = DriveApp.getFolderById(requireProperty_(CONVERT_CONFIG.sourceProperty));
  const existing = outputNames_(source);
  const approvals = previousApprovals_(ss);

  const files = [];
  const it = source.getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort((a, b) => a.getName().toLowerCase() < b.getName().toLowerCase() ? -1 : 1);

  const counts = { proposed: 0, done: 0, unsupported: 0, conflicts: 0 };
  const claimed = new Map();
  const rows = files.map(file => {
    const plan = conversionPlan(file.getName(), file.getMimeType());
    const updated = file.getLastUpdated();
    if (!plan) {
      counts.unsupported++;
      return [file.getName(), file.getMimeType(), "", "", "", "Not supported: kept as it is", file.getId(), updated];
    }
    if (existing.has(plan.newName.toLowerCase())) {
      counts.done++;
      return [file.getName(), plan.label, plan.targetLabel, plan.newName, "", "Already converted", file.getId(), updated];
    }
    const key = plan.newName.toLowerCase();
    if (claimed.has(key)) {
      counts.conflicts++;
      return [file.getName(), plan.label, plan.targetLabel, plan.newName, "", "Conflict: " + claimed.get(key) + " gets the same name", file.getId(), updated];
    }
    claimed.set(key, file.getName());
    counts.proposed++;
    const kept = approvals.get(file.getId());
    return [file.getName(), plan.label, plan.targetLabel, plan.newName, kept && kept.modified === updated.getTime() ? kept.value : "", "Proposed", file.getId(), updated];
  });

  const sheet = ss.getSheetByName(CONVERT_CONFIG.previewSheet) || ss.insertSheet(CONVERT_CONFIG.previewSheet);
  sheet.clearContents();
  const out = [CONVERT_CONFIG.headers].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 8, rows.length, 1).setNumberFormat(CONVERT_CONFIG.dateFormat);
  console.log("Proposed " + counts.proposed + " conversions, " + counts.done + " already converted, " + counts.unsupported + " not supported" + (counts.conflicts ? ", " + counts.conflicts + " name conflict(s)" : "") + ". Drive was not changed.");
  return counts;
}

function convertApproved() {
  if (typeof Drive === "undefined") {
    throw new Error("The Drive API advanced service is not enabled. In the editor choose Services (+), add Drive API v3 with the identifier Drive.");
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sheet = ss.getSheetByName(CONVERT_CONFIG.previewSheet);
  if (!sheet) {
    throw new Error(CONVERT_CONFIG.previewSheet + " sheet not found. Run previewConversions() first.");
  }
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], CONVERT_CONFIG.headers, CONVERT_CONFIG.previewSheet);
  const source = DriveApp.getFolderById(requireProperty_(CONVERT_CONFIG.sourceProperty));
  const stamp = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm");
  let output = null;
  const log = [];
  const counts = { converted: 0, failed: 0, skipped: 0, waiting: 0, left: 0 };

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[cols.Status] !== "Proposed") continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    if (counts.converted + counts.failed >= CONVERT_CONFIG.maxPerRun) { counts.left++; continue; }
    const id = String(row[cols["File ID"]]);
    const file = DriveApp.getFileById(id);
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the preview";
      counts.skipped++;
      continue;
    }
    const plan = conversionPlan(file.getName(), file.getMimeType());
    output = output || outputFolder_(source);
    try {
      const copy = Drive.Files.copy({ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()] }, id);
      row[cols.Status] = "Converted " + stamp;
      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel]);
      counts.converted++;
    } catch (e) {
      row[cols.Status] = "Failed: " + e.message;
      counts.failed++;
    }
  }

  if (values.length > 1) {
    sheet.getRange(2, cols.Status + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [r[cols.Status]]));
  }
  if (log.length) {
    const logSheet = ss.getSheetByName(CONVERT_CONFIG.logSheet) || ss.insertSheet(CONVERT_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "Original ID", "Original", "New File ID", "New Name", "Format"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 6).setValues(log);
  }
  let message = "Converted " + counts.converted + ", failed " + counts.failed + ", skipped " + counts.skipped + ", waiting for approval " + counts.waiting + ". Originals were not changed.";
  if (counts.left) message += " " + counts.left + " approved file(s) left for the next run.";
  console.log(message);
  return counts;
}

/** What a file becomes: "Proposal.docx" (Word) → Google Docs named "Proposal". null if the type is not supported. */
function conversionPlan(name, mimeType) {
  const c = CONVERSIONS[mimeType];
  if (!c) return null;
  return { label: c[0], targetType: c[1], targetLabel: c[2], newName: String(name).replace(/\.[A-Za-z0-9]{2,5}$/, "").trim() };
}

/** Lower-case names of the files already in the Converted folder, so a file is never converted twice. */
function outputNames_(source) {
  const names = new Set();
  const folders = source.getFoldersByName(CONVERT_CONFIG.outputFolderName);
  if (!folders.hasNext()) return names;
  const it = folders.next().getFiles();
  while (it.hasNext()) names.add(it.next().getName().toLowerCase());
  return names;
}

function outputFolder_(source) {
  const folders = source.getFoldersByName(CONVERT_CONFIG.outputFolderName);
  return folders.hasNext() ? folders.next() : source.createFolder(CONVERT_CONFIG.outputFolderName);
}

function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true"].includes(String(value).trim().toLowerCase());
}

/** Approvals from the last preview, kept by File ID with the Modified time they were given for. */
function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(CONVERT_CONFIG.previewSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], CONVERT_CONFIG.headers, CONVERT_CONFIG.previewSheet);
  values.slice(1).forEach(r => {
    if (r[cols.Approve] !== "" && r[cols.Modified] instanceof Date) map.set(r[cols["File ID"]], { value: r[cols.Approve], modified: r[cols.Modified].getTime() });
  });
  return map;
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

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupConversion() first.");
  }
  return value;
}
