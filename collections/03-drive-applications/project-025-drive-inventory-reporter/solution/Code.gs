/**
 * Project 25 — Google Drive Inventory Reporter
 * runInventory(): reads the filters in Inventory Search, turns them into one
 * Drive search query, and writes every matching file to Drive Inventory with
 * its folder path, owner, modified date, size, age, status and link.
 * Inventory Summary lists every folder with its matching and stale files. It only reads Drive:
 * appsscript.json asks for read-only Drive access.
 */
const INVENTORY_CONFIG = {
  searchSheet: "Inventory Search",
  sheet: "Drive Inventory",
  summarySheet: "Inventory Summary",
  headers: ["Name", "Type", "Folder", "Owner", "Modified", "Size (KB)", "Age (Days)", "Status", "Link", "ID"],
  maxItems: 2000,
  defaultStaleDays: 180,
  dateFormat: "yyyy-mm-dd"
};

const INVENTORY_TYPES = {
  "Google Docs": "application/vnd.google-apps.document",
  "Google Sheets": "application/vnd.google-apps.spreadsheet",
  "Google Slides": "application/vnd.google-apps.presentation",
  "PDF": "application/pdf",
  "Word": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "Excel": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "CSV": "text/csv",
  "Text": "text/plain",
  "PNG image": "image/png",
  "JPEG image": "image/jpeg"
};

function runInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const search = readSearch(readTable_(ss, INVENTORY_CONFIG.searchSheet));
  const query = buildQuery(search);
  console.log("Query: " + query);

  const now = new Date();
  const paths = new Map();
  const found = collectItems_(search, query);
  const rows = found.files.map(file => {
    const owner = file.getOwner();
    const parents = file.getParents();
    return inventoryRow({
      name: file.getName(),
      mimeType: file.getMimeType(),
      folder: parents.hasNext() ? pathOf_(parents.next(), paths) : "(no folder)",
      owner: owner ? owner.getEmail() : "",
      updated: file.getLastUpdated(),
      size: file.getSize(),
      url: file.getUrl(),
      id: file.getId()
    }, now, search.staleDays);
  });
  rows.sort((a, b) => b[4].getTime() - a[4].getTime() || (a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1));

  const sheet = ss.getSheetByName(INVENTORY_CONFIG.sheet) || ss.insertSheet(INVENTORY_CONFIG.sheet);
  sheet.clearContents();
  const out = [INVENTORY_CONFIG.headers].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 5, rows.length, 1).setNumberFormat(INVENTORY_CONFIG.dateFormat);
  sheet.setFrozenRows(1);

  const folderPaths = found.folders.map(folder => pathOf_(folder, paths));
  const folders = summarizeFolders(rows, folderPaths);
  const summary = ss.getSheetByName(INVENTORY_CONFIG.summarySheet) || ss.insertSheet(INVENTORY_CONFIG.summarySheet);
  summary.clearContents();
  const sumRows = [["Folder", "Files", "Stale", "Size (KB)"]].concat(folders);
  summary.getRange(1, 1, sumRows.length, 4).setValues(sumRows);

  const stale = rows.filter(r => r[7] === "Stale").length;
  let message = "Inventory: " + rows.length + " files in " + folders.length + " folders · " + stale + " stale";
  if (found.stopped) message += " · stopped after " + INVENTORY_CONFIG.maxItems + " items";
  console.log(message);
  return { files: rows.length, stale: stale };
}

/** Inventory Search (Setting | Value) → the filters, checked before Drive is searched. */
function readSearch(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const type = String(map.Type || "").trim();
  if (type && !INVENTORY_TYPES[type]) {
    throw new Error("Inventory Search: unknown Type \"" + type + "\". Use one of: " + Object.keys(INVENTORY_TYPES).join(", ") + ".");
  }
  const after = map["Modified After"];
  if (after !== "" && after !== undefined && !(after instanceof Date)) {
    throw new Error("Inventory Search: Modified After must be a date.");
  }
  const days = map["Stale After Days"] === "" || map["Stale After Days"] === undefined ? INVENTORY_CONFIG.defaultStaleDays : Number(map["Stale After Days"]);
  if (!(days > 0)) {
    throw new Error("Inventory Search: Stale After Days must be a positive number.");
  }
  return {
    nameContains: String(map["Name Contains"] || "").trim(),
    mimeType: type ? INVENTORY_TYPES[type] : "",
    modifiedAfter: after instanceof Date ? after : null,
    folderId: String(map["Folder ID"] || "").trim(),
    staleDays: days
  };
}

/** One Drive search query from the filters. Trashed files are always left out. The folder filter is applied by collectItems_(). */
function buildQuery(search) {
  const parts = ["trashed = false"];
  if (search.nameContains) parts.push("title contains '" + quote_(search.nameContains) + "'");
  if (search.mimeType) parts.push("mimeType = '" + search.mimeType + "'");
  if (search.modifiedAfter) parts.push("modifiedDate > '" + Utilities.formatDate(search.modifiedAfter, "UTC", "yyyy-MM-dd'T'HH:mm:ss") + "'");
  return parts.join(" and ");
}

/** Values in a query are inside single quotes, so quotes and backslashes in them are escaped. */
function quote_(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/** One inventory row from plain metadata, so it can be tested without Drive. Modified stays a Date so the column sorts and filters as dates. */
function inventoryRow(info, now, staleDays) {
  const age = Math.floor((now.getTime() - info.updated.getTime()) / 86400000);
  return [
    info.name,
    typeName(info.mimeType),
    info.folder,
    info.owner || "(shared drive)",
    info.updated,
    Math.round(info.size / 1024 * 10) / 10,
    age,
    age >= staleDays ? "Stale" : "Active",
    info.url,
    info.id
  ];
}

function typeName(mimeType) {
  for (const name in INVENTORY_TYPES) {
    if (INVENTORY_TYPES[name] === mimeType) return name;
  }
  return mimeType;
}

/** [[Folder, Files, Stale, Size (KB)]] sorted by folder path. Folders without matching files show 0. */
function summarizeFolders(rows, folderPaths) {
  const byFolder = new Map();
  (folderPaths || []).forEach(path => byFolder.set(path, [0, 0, 0]));
  rows.forEach(r => {
    const t = byFolder.get(r[2]) || [0, 0, 0];
    t[0]++;
    if (r[7] === "Stale") t[1]++;
    t[2] = Math.round((t[2] + r[5]) * 10) / 10;
    byFolder.set(r[2], t);
  });
  return Array.from(byFolder, ([folder, t]) => [folder, t[0], t[1], t[2]])
    .sort((a, b) => a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1);
}

/**
 * The matching files and the folders they were searched in. With a Folder
 * ID, that folder and every folder below it are searched one by one with
 * Folder.searchFiles(); otherwise DriveApp searches the whole Drive.
 */
function collectItems_(search, query) {
  const found = { files: [], folders: [], stopped: false };
  const full = () => found.files.length + found.folders.length >= INVENTORY_CONFIG.maxItems;
  if (!search.folderId) {
    const files = DriveApp.searchFiles(query);
    while (files.hasNext() && !(found.stopped = full())) found.files.push(files.next());
    const folders = DriveApp.searchFolders("trashed = false");
    while (folders.hasNext() && !(found.stopped = full())) found.folders.push(folders.next());
    return found;
  }
  const queue = [DriveApp.getFolderById(search.folderId)];
  while (queue.length && !(found.stopped = full())) {
    const folder = queue.shift();
    found.folders.push(folder);
    const files = folder.searchFiles(query);
    while (files.hasNext() && !(found.stopped = full())) found.files.push(files.next());
    const subs = folder.getFolders();
    while (subs.hasNext()) queue.push(subs.next());
  }
  return found;
}

/** "My Drive / Clients / Northwind" for a folder, walking up its first parents. Cached by folder ID. */
function pathOf_(folder, cache) {
  const id = folder.getId();
  if (!cache.has(id)) {
    const names = [];
    let current = folder;
    while (current) {
      names.unshift(current.getName());
      const up = current.getParents();
      current = up.hasNext() ? up.next() : null;
    }
    cache.set(id, names.join(" / "));
  }
  return cache.get(id);
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found. Run setupInventory() first.");
  }
  return sheet.getDataRange().getValues();
}
