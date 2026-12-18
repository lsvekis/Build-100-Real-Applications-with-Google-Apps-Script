/**
 * Project 27 — Document Archive Management Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: read the rules with readRules(), list the files with listFiles_() and log the rule that matches each.
  // Step 3: write Archive Preview with the target folder from archivePath(), protect starred files,
  //         keep valid approvals, oldest first. Never change Drive here.
}

function applyApprovedArchive() {
  // Step 4: archive approved Proposed rows that are unchanged and not starred; create year folders
  //         with ensurePath_(), move with moveTo() and log. Never trash or delete.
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
  // Step 2: return the first rule whose folder, type, name and age match.
  return null;
}

/** "Contracts / {year}" → "Contracts / 2023", using the year the file was last modified. {folder} is the file's folder name. */
function archivePath(rule, file, tz) {
  // Step 3: replace {year} and {folder} in the rule's Archive To.
  return "";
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
