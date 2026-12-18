/**
 * Project 25 — Google Drive Inventory Reporter (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const INVENTORY_CONFIG = {
  searchSheet: "Inventory Search",
  sheet: "Drive Inventory",
  summarySheet: "Inventory Summary",
  headers: ["Name", "Type", "Folder", "Owner", "Modified", "Size (KB)", "Age (Days)", "Status", "Link", "ID"],
  maxItems: 2000,
  defaultStaleDays: 180,
  dateFormat: "yyyy-MM-dd"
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
  // Step 2: read the filters with readSearch() and log the query from buildQuery().
  // Step 3: collect the files with collectItems_(), turn each into a row with inventoryRow(),
  //         sort newest first and write Drive Inventory.
  // Step 4: write Inventory Summary with summarizeFolders() and log the totals.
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
  // Step 2: start with "trashed = false" and add title, mimeType and modifiedDate terms.
  return "";
}

/** Values in a query are inside single quotes, so quotes and backslashes in them are escaped. */
function quote_(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/** One inventory row from plain metadata, so it can be tested without Drive. */
function inventoryRow(info, now, staleDays, tz) {
  // Step 3: return [Name, Type, Folder, Owner, Modified, Size (KB), Age (Days), Status, Link, ID].
  return [];
}

function typeName(mimeType) {
  for (const name in INVENTORY_TYPES) {
    if (INVENTORY_TYPES[name] === mimeType) return name;
  }
  return mimeType;
}

/** [[Folder, Files, Stale, Size (KB)]] sorted by folder path. Folders without matching files show 0. */
function summarizeFolders(rows, folderPaths) {
  // Step 4: count files, stale files and size per folder path.
  return [];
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
