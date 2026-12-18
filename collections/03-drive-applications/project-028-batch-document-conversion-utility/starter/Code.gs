/**
 * Project 28 — Batch Document Conversion Utility (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: list the files in the upload folder and log conversionPlan() for each.
  // Step 3: write Conversion Queue: Proposed, Already converted or Not supported, keeping valid
  //         approvals. Never change Drive here.
}

function convertApproved() {
  // Step 4: for approved, unchanged rows, call Drive.Files.copy() with the Google mimeType and the
  //         Converted folder as parent. Catch errors per file and log every conversion.
  //         Never change, move or delete the original.
}

/** What a file becomes: "Proposal.docx" (Word) → Google Docs named "Proposal". null if the type is not supported. */
function conversionPlan(name, mimeType) {
  // Step 2: look up the type in CONVERSIONS and remove the extension from the name.
  return null;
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
