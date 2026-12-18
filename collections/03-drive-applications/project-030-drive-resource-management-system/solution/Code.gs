/**
 * Project 30 — Complete Drive Resource Management System
 * One spreadsheet that manages a shared folder (MANAGER_ROOT_ID):
 *   buildInventory()      every file with its category and target folder, plus a dashboard
 *   searchInventory()     filters the inventory sheet by text and category (no Drive calls)
 *   planOrganization()    proposes moves into the category folders; Drive is not changed
 *   applyApprovedPlan()   creates missing folders and moves approved, unchanged files; logs each move
 * The Drive Manager menu runs them. Nothing is ever trashed, deleted or shared.
 */
const MANAGER_CONFIG = {
  categoriesSheet: "Categories",
  settingsSheet: "Manager Settings",
  inventorySheet: "Inventory",
  dashboardSheet: "Dashboard",
  resultsSheet: "Search Results",
  planSheet: "Organization Plan",
  logSheet: "Manager Log",
  categoryHeaders: ["Category", "Type", "Name Contains", "Target Folder"],
  inventoryHeaders: ["Name", "Type", "Folder", "Modified", "Size (KB)", "Category", "Target Folder", "In Place", "ID"],
  planHeaders: ["File", "From", "To", "Category", "Approve", "Status", "File ID", "Modified"],
  rootProperty: "MANAGER_ROOT_ID",
  maxFiles: 2000,
  dateFormat: "yyyy-mm-dd hh:mm"
};

const MANAGER_TYPES = {
  "Google Docs": "application/vnd.google-apps.document",
  "Google Sheets": "application/vnd.google-apps.spreadsheet",
  "Google Slides": "application/vnd.google-apps.presentation",
  "PDF": "application/pdf",
  "Word": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "Excel": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "Image": "image/"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Drive Manager")
    .addItem("1. Build inventory", "buildInventory")
    .addItem("2. Search inventory", "searchInventory")
    .addItem("3. Plan organization (no changes)", "planOrganization")
    .addSeparator()
    .addItem("4. Apply approved plan", "applyApprovedPlan")
    .addToUi();
}

function buildInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const categories = readCategories(readTable_(ss, MANAGER_CONFIG.categoriesSheet));
  const root = DriveApp.getFolderById(requireProperty_(MANAGER_CONFIG.rootProperty));
  const items = listFiles_(root).map(f => {
    const category = categorize(f, categories);
    return Object.assign(f, { category: category ? category.name : "Uncategorized", target: category ? category.target : "" });
  });
  items.sort((a, b) => a.path.toLowerCase() < b.path.toLowerCase() ? -1 : a.path.toLowerCase() > b.path.toLowerCase() ? 1 : (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1));

  const rows = items.map(f => [f.name, typeName(f.mimeType), f.path, f.updated, Math.round(f.size / 1024 * 10) / 10, f.category, f.target, f.target ? (f.relPath === f.target ? "Yes" : "No") : "", f.id]);
  writeTable_(ss, MANAGER_CONFIG.inventorySheet, [MANAGER_CONFIG.inventoryHeaders].concat(rows));
  if (rows.length) ss.getSheetByName(MANAGER_CONFIG.inventorySheet).getRange(2, 4, rows.length, 1).setNumberFormat(MANAGER_CONFIG.dateFormat);
  writeTable_(ss, MANAGER_CONFIG.dashboardSheet, dashboardRows(rows, categories));
  const toMove = rows.filter(r => r[7] === "No").length;
  console.log("Inventory: " + rows.length + " files, " + toMove + " not in their category folder.");
  return items;
}

function searchInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(readTable_(ss, MANAGER_CONFIG.settingsSheet));
  const values = readTable_(ss, MANAGER_CONFIG.inventorySheet);
  const results = searchRows(values, settings.searchText, settings.category);
  writeTable_(ss, MANAGER_CONFIG.resultsSheet, [values[0]].concat(results));
  if (results.length) ss.getSheetByName(MANAGER_CONFIG.resultsSheet).getRange(2, 4, results.length, 1).setNumberFormat(MANAGER_CONFIG.dateFormat);
  console.log("Search \"" + settings.searchText + "\"" + (settings.category ? " in " + settings.category : "") + ": " + results.length + " of " + (values.length - 1) + " files.");
  return results.length;
}

function planOrganization() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const approvals = previousApprovals_(ss);
  const items = buildInventory();
  const rows = items.filter(f => f.target && f.relPath !== f.target).map(f => {
    const kept = approvals.get(f.id);
    return [f.name, f.relPath || "(top)", f.target, f.category, kept && kept.modified === f.updated.getTime() ? kept.value : "", "Proposed", f.id, f.updated];
  });
  writeTable_(ss, MANAGER_CONFIG.planSheet, [MANAGER_CONFIG.planHeaders].concat(rows));
  if (rows.length) ss.getSheetByName(MANAGER_CONFIG.planSheet).getRange(2, 8, rows.length, 1).setNumberFormat(MANAGER_CONFIG.dateFormat);
  const folders = new Set(rows.map(r => r[2])).size;
  console.log("Proposed " + rows.length + " moves into " + folders + " folders. Drive was not changed.");
  return rows.length;
}

function applyApprovedPlan() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const values = readTable_(ss, MANAGER_CONFIG.planSheet);
  const cols = findColumns(values[0], MANAGER_CONFIG.planHeaders, MANAGER_CONFIG.planSheet);
  const root = DriveApp.getFolderById(requireProperty_(MANAGER_CONFIG.rootProperty));
  const stamp = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm");
  const created = [];
  const log = [];
  const counts = { moved: 0, skipped: 0, waiting: 0 };

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[cols.Status] !== "Proposed") continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the plan";
      counts.skipped++;
      continue;
    }
    const target = ensurePath_(root, String(row[cols.To]), created);
    file.moveTo(target);
    row[cols.Status] = "Moved " + stamp;
    log.push([stamp, row[cols["File ID"]], row[cols.File], row[cols.From], row[cols.To]]);
    counts.moved++;
  }

  if (values.length > 1) {
    ss.getSheetByName(MANAGER_CONFIG.planSheet).getRange(2, cols.Status + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [r[cols.Status]]));
  }
  if (log.length) {
    const logSheet = ss.getSheetByName(MANAGER_CONFIG.logSheet) || ss.insertSheet(MANAGER_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "File ID", "File", "From", "To"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 5).setValues(log);
  }
  console.log("Moved " + counts.moved + ", skipped " + counts.skipped + ", waiting for approval " + counts.waiting + " · created " + created.length + " folder(s)" + (created.length ? ": " + created.join(", ") : "") + ". Nothing was deleted.");
  return counts;
}

/** Categories (Category | Type | Name Contains | Target Folder) → rules in order. Every problem names its row. */
function readCategories(values) {
  const cols = findColumns(values[0], MANAGER_CONFIG.categoryHeaders, MANAGER_CONFIG.categoriesSheet);
  const rules = [];
  values.slice(1).forEach((r, i) => {
    const name = String(r[cols.Category]).trim();
    if (!name) return;
    const where = MANAGER_CONFIG.categoriesSheet + " row " + (i + 2) + ": ";
    const type = String(r[cols.Type]).trim();
    if (type && !MANAGER_TYPES[type]) throw new Error(where + "unknown Type \"" + type + "\".");
    const target = String(r[cols["Target Folder"]]).split("/").map(p => p.trim()).filter(Boolean).join(" / ");
    if (!target) throw new Error(where + "Target Folder is empty.");
    rules.push({ name: name, mimeType: type ? MANAGER_TYPES[type] : "", nameContains: String(r[cols["Name Contains"]]).trim().toLowerCase(), target: target });
  });
  return rules;
}

/** The first category whose type and name match the file, or null. */
function categorize(file, rules) {
  for (const rule of rules) {
    if (rule.mimeType && (rule.mimeType.slice(-1) === "/" ? file.mimeType.indexOf(rule.mimeType) !== 0 : file.mimeType !== rule.mimeType)) continue;
    if (rule.nameContains && file.name.toLowerCase().indexOf(rule.nameContains) < 0) continue;
    return rule;
  }
  return null;
}

/** Inventory rows whose name or folder contains the text, optionally in one category. Header row excluded. */
function searchRows(values, text, category) {
  const cols = findColumns(values[0], MANAGER_CONFIG.inventoryHeaders, MANAGER_CONFIG.inventorySheet);
  const needle = String(text || "").trim().toLowerCase();
  return values.slice(1).filter(r =>
    (!needle || String(r[cols.Name]).toLowerCase().indexOf(needle) >= 0 || String(r[cols.Folder]).toLowerCase().indexOf(needle) >= 0) &&
    (!category || r[cols.Category] === category));
}

/** Dashboard: one row per category with files, files in place and files to move, then a total. */
function dashboardRows(rows, categories) {
  const names = categories.map(c => c.name).concat(["Uncategorized"]);
  const out = [["Category", "Files", "In Place", "To Move"]];
  names.forEach(name => {
    const mine = rows.filter(r => r[5] === name);
    out.push([name, mine.length, mine.filter(r => r[7] === "Yes").length, mine.filter(r => r[7] === "No").length]);
  });
  out.push(["Total", rows.length, rows.filter(r => r[7] === "Yes").length, rows.filter(r => r[7] === "No").length]);
  return out;
}

function typeName(mimeType) {
  for (const name in MANAGER_TYPES) {
    if (MANAGER_TYPES[name] === mimeType) return name;
  }
  return mimeType.indexOf("image/") === 0 ? "Image" : mimeType;
}

/** Every file below the root, with its display path and its path relative to the root. */
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, relPath: "" }];
  while (queue.length && files.length < MANAGER_CONFIG.maxFiles) {
    const next = queue.shift();
    const path = root.getName() + (next.relPath ? " / " + next.relPath : "");
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < MANAGER_CONFIG.maxFiles) {
      const f = it.next();
      files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), size: f.getSize(), updated: f.getLastUpdated(), path: path, relPath: next.relPath });
    }
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      queue.push({ folder: sub, relPath: next.relPath ? next.relPath + " / " + sub.getName() : sub.getName() });
    }
  }
  return files;
}

/** Opens or creates each folder of "Library / Finance / Invoices" below the root, noting what it created. */
function ensurePath_(root, path, created) {
  let folder = root;
  let sofar = "";
  path.split(" / ").forEach(name => {
    sofar = sofar ? sofar + " / " + name : name;
    const it = folder.getFoldersByName(name);
    if (it.hasNext()) {
      folder = it.next();
    } else {
      folder = folder.createFolder(name);
      created.push(sofar);
    }
  });
  return folder;
}

function readSettings_(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  return { searchText: String(map["Search Text"] || "").trim(), category: String(map.Category || "").trim() };
}

function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true"].includes(String(value).trim().toLowerCase());
}

/** Approvals from the last plan, kept by File ID with the Modified time they were given for. */
function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(MANAGER_CONFIG.planSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], MANAGER_CONFIG.planHeaders, MANAGER_CONFIG.planSheet);
  values.slice(1).forEach(r => {
    if (r[cols.Approve] !== "" && r[cols.Modified] instanceof Date) map.set(r[cols["File ID"]], { value: r[cols.Approve], modified: r[cols.Modified].getTime() });
  });
  return map;
}

function writeTable_(ss, name, rows) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.setFrozenRows(1);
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
    throw new Error(name + " sheet not found. Run setupManager() first, or build the inventory.");
  }
  return sheet.getDataRange().getValues();
}

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupManager() first.");
  }
  return value;
}
