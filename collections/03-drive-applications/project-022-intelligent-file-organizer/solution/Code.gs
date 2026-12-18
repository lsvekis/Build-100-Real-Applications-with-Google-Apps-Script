/**
 * Project 22 — Intelligent File Organizer
 * Step 1, planOrganization(): matches every file in an Inbox folder against
 * rules in the Organizer Rules sheet and writes a proposed plan. Drive is not
 * changed. Step 2, applyApprovedMoves(): moves only the files a person marked
 * Yes in the Approve column, checks each file is still in the Inbox, and
 * records every move in an Organizer Log. Nothing is ever deleted or shared.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(readTable_(ss, ORG_CONFIG.rulesSheet));
  const inbox = DriveApp.getFolderById(requireProperty_(ORG_CONFIG.inboxProperty));
  const root = DriveApp.getFolderById(requireProperty_(ORG_CONFIG.rootProperty));
  const existing = subfolderNames_(root);
  const approvals = previousApprovals_(ss);

  const files = collect_(inbox.getFiles()).map(f => ({ name: f.getName(), type: typeLabel(f.getMimeType()), id: f.getId() }));
  files.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);
  const counts = { proposed: 0, newFolders: new Set(), unmatched: 0 };
  const rows = files.map(file => {
    const rule = matchRule(file, rules);
    if (!rule) {
      counts.unmatched++;
      return [file.name, file.type, "", "", "", ORG_CONFIG.noMatch, file.id];
    }
    counts.proposed++;
    const isNew = !existing.has(rule.target);
    if (isNew) counts.newFolders.add(rule.target);
    return [file.name, file.type, rule.target, describeRule(rule), approvals.get(file.id) || "", isNew ? "Proposed · new folder" : "Proposed", file.id];
  });

  const sheet = ss.getSheetByName(ORG_CONFIG.planSheet) || ss.insertSheet(ORG_CONFIG.planSheet);
  sheet.clearContents();
  const out = [ORG_CONFIG.planHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, ORG_CONFIG.planHeaders.length).setValues(out);
  console.log("Proposed " + counts.proposed + " moves, " + counts.newFolders.size + " new folder(s), " + counts.unmatched + " without a rule. Drive was not changed.");
  return counts.proposed;
}

/** Moves the approved files, after checking each one is still in the Inbox. */
function applyApprovedMoves() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sheet = ss.getSheetByName(ORG_CONFIG.planSheet);
  if (!sheet) {
    throw new Error(ORG_CONFIG.planSheet + " sheet not found. Run planOrganization() first.");
  }
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], ORG_CONFIG.planHeaders, ORG_CONFIG.planSheet);
  const inboxId = requireProperty_(ORG_CONFIG.inboxProperty);
  const root = DriveApp.getFolderById(requireProperty_(ORG_CONFIG.rootProperty));
  const stamp = Utilities.formatDate(new Date(), tz, ORG_CONFIG.dateFormat);
  const log = [];
  const counts = { moved: 0, skipped: 0, waiting: 0 };

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (!String(row[cols.Status]).startsWith("Proposed")) continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    if (!isInFolder_(file, inboxId)) {
      row[cols.Status] = "Skipped: no longer in Inbox";
      counts.skipped++;
      log.push([stamp, row[cols.File], "", row[cols["Proposed Folder"]], "skipped: no longer in Inbox"]);
      continue;
    }
    const target = getOrCreateFolder_(root, String(row[cols["Proposed Folder"]]));
    file.moveTo(target);
    row[cols.Status] = "Moved " + stamp;
    counts.moved++;
    log.push([stamp, row[cols.File], "Inbox", target.getName(), "moved"]);
  }

  sheet.getRange(2, cols.Status + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [r[cols.Status]]));
  if (log.length) {
    const logSheet = ss.getSheetByName(ORG_CONFIG.logSheet) || ss.insertSheet(ORG_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "File", "From", "To", "Result"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 5).setValues(log);
  }
  console.log("Moved " + counts.moved + ", skipped " + counts.skipped + ", waiting for approval " + counts.waiting);
  return counts;
}

/** Organizer Rules → [{ keyword, type, target }], in sheet order. Rows without a target are ignored. */
function readRules(values) {
  const cols = findColumns(values[0], ORG_CONFIG.ruleColumns, ORG_CONFIG.rulesSheet);
  return values.slice(1)
    .map(r => ({ keyword: String(r[cols.Keyword]).trim().toLowerCase(), type: String(r[cols.Type]).trim(), target: String(r[cols["Target Folder"]]).trim() }))
    .filter(r => r.target && (r.keyword || r.type));
}

/** The first rule whose keyword (if any) is in the name and whose type (if any) matches. */
function matchRule(file, rules) {
  const name = file.name.toLowerCase();
  return rules.find(r => (!r.keyword || name.includes(r.keyword)) && (!r.type || r.type === file.type)) || null;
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
