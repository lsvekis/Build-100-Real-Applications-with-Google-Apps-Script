/**
 * Project 22 — Intelligent File Organizer (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const ORG_CONFIG = {
  rulesSheet: "Organizer Rules",
  planSheet: "Organization Plan",
  logSheet: "Organizer Log",
  ruleColumns: ["Keyword", "Type", "Target Folder"],
  planHeaders: ["File", "Type", "Proposed Folder", "Rule", "Approve", "Status", "File ID"],
  inboxProperty: "ORGANIZER_INBOX_ID",
  rootProperty: "ORGANIZER_ROOT_ID",
  noMatch: "No match",
  dateFormat: "yyyy-MM-dd HH:mm"
};

const TYPE_NAMES = {
  "application/vnd.google-apps.document": "Google Docs",
  "application/vnd.google-apps.spreadsheet": "Google Sheets",
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel",
  "text/csv": "CSV",
  "text/plain": "Text",
  "image/png": "PNG image",
  "image/jpeg": "JPEG image"
};

/** Writes the proposed plan. Approve values already typed for a file are kept. */
function planOrganization() {
  // TODO Step 2: read the rules and match each Inbox file with matchRule().
  // TODO Step 3: write the plan (keep earlier approvals) without changing Drive.
}

/** Moves the approved files, after checking each one is still in the Inbox. */
function applyApprovedMoves() {
  // TODO Step 4: move approved files that are still in the Inbox, and log every action.
}

/** Organizer Rules → [{ keyword, type, target }], in sheet order. Rows without a target are ignored. */
function readRules(values) {
  // TODO Step 2
  return [];
}

/** The first rule whose keyword (if any) is in the name and whose type (if any) matches. */
function matchRule(file, rules) {
  // TODO Step 2
  return null;
}

function describeRule(rule) {
  const parts = [];
  if (rule.keyword) parts.push("keyword \"" + rule.keyword + "\"");
  if (rule.type) parts.push("type " + rule.type);
  return parts.join(", ");
}

/** Yes, Y, TRUE or a ticked checkbox count as approval. */
function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true"].includes(String(value).trim().toLowerCase());
}

function typeLabel(mimeType) {
  return TYPE_NAMES[mimeType] || mimeType;
}

function isInFolder_(file, folderId) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) return true;
  }
  return false;
}

function getOrCreateFolder_(parent, name) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

function subfolderNames_(folder) {
  return new Set(collect_(folder.getFolders()).map(f => f.getName()));
}

function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(ORG_CONFIG.planSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], ORG_CONFIG.planHeaders, ORG_CONFIG.planSheet);
  values.slice(1).forEach(r => { if (r[cols.Approve] !== "") map.set(String(r[cols["File ID"]]), r[cols.Approve]); });
  return map;
}

function collect_(iterator) {
  const items = [];
  while (iterator.hasNext()) items.push(iterator.next());
  return items;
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
    throw new Error("Script Property " + key + " is missing. Run setupOrganizer() first.");
  }
  return value;
}
