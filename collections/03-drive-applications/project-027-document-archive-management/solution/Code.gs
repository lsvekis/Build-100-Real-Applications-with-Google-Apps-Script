/**
 * Project 27 — Document Archive Management Application
 * previewArchive(): applies the rules in Archive Rules (folder, type, name and
 * how long a file has not been modified) to every file below the folder in
 * ARCHIVE_ROOT_ID, and lists the files to archive with their target folder.
 * Starred files are protected. Drive is not changed. applyApprovedArchive():
 * moves only approved files that are unchanged since the preview into the
 * Archive folder, creating year folders as needed, and logs every move.
 * Nothing is trashed, deleted or shared.
 */
const ARCHIVE_CONFIG = {
  rulesSheet: "Archive Rules",
  previewSheet: "Archive Preview",
  logSheet: "Archive Log",
  ruleHeaders: ["Rule", "Folder", "Type", "Name Contains", "Not Modified For (Days)", "Archive To"],
  previewHeaders: ["File", "Folder", "Modified", "Age (Days)", "Rule", "Archive To", "Approve", "Status", "File ID"],
  rootProperty: "ARCHIVE_ROOT_ID",
  archiveFolderName: "Archive",
  maxFiles: 2000,
  dateFormat: "yyyy-mm-dd"
};

const ARCHIVE_TYPES = {
  "Google Docs": "application/vnd.google-apps.document",
  "Google Sheets": "application/vnd.google-apps.spreadsheet",
  "Google Slides": "application/vnd.google-apps.presentation",
  "PDF": "application/pdf",
  "Word": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "Excel": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "Image": "image/"
};

function previewArchive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const rules = readRules(readTable_(ss, ARCHIVE_CONFIG.rulesSheet));
  const root = DriveApp.getFolderById(requireProperty_(ARCHIVE_CONFIG.rootProperty));
  const approvals = previousApprovals_(ss);
  const now = new Date();

  const rows = [];
  const counts = { proposed: 0, protected: 0 };
  listFiles_(root).forEach(f => {
    const age = Math.floor((now.getTime() - f.updated.getTime()) / 86400000);
    const rule = matchRule(Object.assign({ age: age }, f), rules);
    if (!rule) return;
    const target = archivePath(rule, f, tz);
    if (f.starred) {
      counts.protected++;
      rows.push([f.name, f.path, f.updated, age, rule.name, target, "", "Protected (starred)", f.id]);
      return;
    }
    const kept = approvals.get(f.id);
    counts.proposed++;
    rows.push([f.name, f.path, f.updated, age, rule.name, target, kept && kept.modified === f.updated.getTime() ? kept.value : "", "Proposed", f.id]);
  });
  rows.sort((a, b) => a[2].getTime() - b[2].getTime());

  const sheet = ss.getSheetByName(ARCHIVE_CONFIG.previewSheet) || ss.insertSheet(ARCHIVE_CONFIG.previewSheet);
  sheet.clearContents();
  const out = [ARCHIVE_CONFIG.previewHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 3, rows.length, 1).setNumberFormat(ARCHIVE_CONFIG.dateFormat);
  console.log("Proposed " + counts.proposed + " files for the archive, " + counts.protected + " protected by a star. Drive was not changed.");
  return counts;
}

function applyApprovedArchive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const values = readTable_(ss, ARCHIVE_CONFIG.previewSheet);
  const cols = findColumns(values[0], ARCHIVE_CONFIG.previewHeaders, ARCHIVE_CONFIG.previewSheet);
  const root = DriveApp.getFolderById(requireProperty_(ARCHIVE_CONFIG.rootProperty));
  const stamp = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm");
  const archive = childFolder_(root, ARCHIVE_CONFIG.archiveFolderName);
  const log = [];
  const counts = { archived: 0, skipped: 0, waiting: 0 };

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[cols.Status] !== "Proposed") continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.isStarred() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the preview";
      counts.skipped++;
      continue;
    }
    const target = ensurePath_(archive, String(row[cols["Archive To"]]));
    file.moveTo(target);
    row[cols.Status] = "Archived " + stamp;
    log.push([stamp, row[cols["File ID"]], row[cols.File], row[cols.Folder], ARCHIVE_CONFIG.archiveFolderName + " / " + row[cols["Archive To"]], row[cols.Rule]]);
    counts.archived++;
  }

  if (values.length > 1) {
    ss.getSheetByName(ARCHIVE_CONFIG.previewSheet).getRange(2, cols.Status + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [r[cols.Status]]));
  }
  if (log.length) {
    const logSheet = ss.getSheetByName(ARCHIVE_CONFIG.logSheet) || ss.insertSheet(ARCHIVE_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "File ID", "File", "From Folder", "Archived To", "Rule"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 6).setValues(log);
  }
  console.log("Archived " + counts.archived + ", skipped " + counts.skipped + ", waiting for approval " + counts.waiting + ". Nothing was deleted.");
  return counts;
}

/** Archive Rules → rule objects, in order. Every problem names its row. */
function readRules(values) {
  const cols = findColumns(values[0], ARCHIVE_CONFIG.ruleHeaders, ARCHIVE_CONFIG.rulesSheet);
  const rules = [];
  values.slice(1).forEach((r, i) => {
    const name = String(r[cols.Rule]).trim();
    if (!name) return;
    const where = ARCHIVE_CONFIG.rulesSheet + " row " + (i + 2) + ": ";
    const days = Number(r[cols["Not Modified For (Days)"]]);
    if (r[cols["Not Modified For (Days)"]] === "" || !(days > 0)) {
      throw new Error(where + "Not Modified For (Days) must be a positive number.");
    }
    const type = String(r[cols.Type]).trim();
    if (type && !ARCHIVE_TYPES[type]) {
      throw new Error(where + "unknown Type \"" + type + "\".");
    }
    const target = String(r[cols["Archive To"]]).trim();
    if (!target) {
      throw new Error(where + "Archive To is empty.");
    }
    rules.push({
      name: name,
      folder: String(r[cols.Folder]).trim() || "*",
      mimeType: type ? ARCHIVE_TYPES[type] : "",
      nameContains: String(r[cols["Name Contains"]]).trim().toLowerCase(),
      days: days,
      target: target
    });
  });
  return rules;
}

/** The first rule whose folder, type, name and age all match, or null. */
function matchRule(file, rules) {
  for (const rule of rules) {
    if (rule.folder !== "*" && file.relPath !== rule.folder && file.relPath.indexOf(rule.folder + " / ") !== 0) continue;
    if (rule.mimeType && (rule.mimeType.slice(-1) === "/" ? file.mimeType.indexOf(rule.mimeType) !== 0 : file.mimeType !== rule.mimeType)) continue;
    if (rule.nameContains && file.name.toLowerCase().indexOf(rule.nameContains) < 0) continue;
    if (file.age < rule.days) continue;
    return rule;
  }
  return null;
}

/** "Contracts / {year}" → "Contracts / 2023", using the year the file was last modified. {folder} is the file's folder name. */
function archivePath(rule, file, tz) {
  const year = Utilities.formatDate(file.updated, tz, "yyyy");
  const folderName = file.relPath ? file.relPath.split(" / ").pop() : "Top";
  return rule.target.split("/").map(p => p.trim()).filter(Boolean)
    .map(p => p.replace("{year}", year).replace("{folder}", folderName))
    .join(" / ");
}

/** Every file below the root as plain metadata. The Archive folder is not searched. */
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, relPath: "" }];
  while (queue.length && files.length < ARCHIVE_CONFIG.maxFiles) {
    const next = queue.shift();
    const path = root.getName() + (next.relPath ? " / " + next.relPath : "");
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < ARCHIVE_CONFIG.maxFiles) {
      const f = it.next();
      files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), updated: f.getLastUpdated(), starred: f.isStarred(), path: path, relPath: next.relPath });
    }
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      if (!next.relPath && sub.getName() === ARCHIVE_CONFIG.archiveFolderName) continue;
      queue.push({ folder: sub, relPath: next.relPath ? next.relPath + " / " + sub.getName() : sub.getName() });
    }
  }
  return files;
}

/** Opens or creates each folder of "Contracts / 2023" inside the archive folder. */
function ensurePath_(base, path) {
  let folder = base;
  path.split(" / ").forEach(name => { folder = childFolder_(folder, name); });
  return folder;
}

function childFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true"].includes(String(value).trim().toLowerCase());
}

/** Approvals from the last preview, kept by File ID with the Modified time they were given for. */
function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(ARCHIVE_CONFIG.previewSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], ARCHIVE_CONFIG.previewHeaders, ARCHIVE_CONFIG.previewSheet);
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
    throw new Error("Script Property " + key + " is missing. Run setupArchive() first.");
  }
  return value;
}
