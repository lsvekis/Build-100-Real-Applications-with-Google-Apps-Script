/**
 * Project 21 — Google Drive File Explorer
 * Lists the files and folders inside one Drive folder, level by level, with
 * their type, size, last modified time, owner and ID, and summarizes the file
 * types it found. It only reads Drive: nothing is created, moved, renamed or
 * shared. appsscript.json asks for read-only Drive access.
 */
const EXPLORER_CONFIG = {
  sheet: "Drive Explorer",
  typesSheet: "File Types",
  folderProperty: "EXPLORER_FOLDER_ID",
  headers: ["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID"],
  maxDepth: 2,
  maxItems: 500,
  dateFormat: "yyyy-MM-dd HH:mm"
};

const TYPE_NAMES = {
  "application/vnd.google-apps.folder": "Folder",
  "application/vnd.google-apps.document": "Google Docs",
  "application/vnd.google-apps.spreadsheet": "Google Sheets",
  "application/vnd.google-apps.presentation": "Google Slides",
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel",
  "text/csv": "CSV",
  "text/plain": "Text",
  "image/png": "PNG image",
  "image/jpeg": "JPEG image"
};

function exploreDrive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const root = DriveApp.getFolderById(requireProperty_(EXPLORER_CONFIG.folderProperty));
  const state = { rows: [], files: 0, folders: 0, unopened: 0, stopped: false };
  listFolder_(root, root.getName(), 0, state, tz);

  const sheet = ss.getSheetByName(EXPLORER_CONFIG.sheet) || ss.insertSheet(EXPLORER_CONFIG.sheet);
  sheet.clearContents();
  const out = [EXPLORER_CONFIG.headers].concat(state.rows);
  sheet.getRange(1, 1, out.length, EXPLORER_CONFIG.headers.length).setValues(out);
  sheet.setFrozenRows(1);

  const types = summarizeTypes(state.rows);
  const typesSheet = ss.getSheetByName(EXPLORER_CONFIG.typesSheet) || ss.insertSheet(EXPLORER_CONFIG.typesSheet);
  typesSheet.clearContents();
  const typeRows = [["Type", "Files", "Size (KB)"]].concat(types);
  typesSheet.getRange(1, 1, typeRows.length, 3).setValues(typeRows);

  let message = "Listed " + state.files + " files and " + state.folders + " folders · " + types.length + " file types";
  if (state.unopened) message += " · " + state.unopened + " folder(s) below the depth limit not opened";
  if (state.stopped) message += " · stopped after " + EXPLORER_CONFIG.maxItems + " items";
  console.log(message);
  return { files: state.files, folders: state.folders };
}

/**
 * Adds the files of one folder (sorted by name), then each subfolder (sorted
 * by name) followed by its own contents, until the depth or item limit.
 */
function listFolder_(folder, path, depth, state, tz) {
  const files = collect_(folder.getFiles()).sort(byName_);
  for (const file of files) {
    if (state.rows.length >= EXPLORER_CONFIG.maxItems) { state.stopped = true; return; }
    state.rows.push(describeFile(fileInfo_(file), path, tz));
    state.files++;
  }
  const folders = collect_(folder.getFolders()).sort(byName_);
  for (const sub of folders) {
    if (state.rows.length >= EXPLORER_CONFIG.maxItems) { state.stopped = true; return; }
    state.rows.push(describeFile(fileInfo_(sub, true), path, tz));
    state.folders++;
    if (depth + 1 < EXPLORER_CONFIG.maxDepth) {
      listFolder_(sub, path + " / " + sub.getName(), depth + 1, state, tz);
    } else if (sub.getFiles().hasNext() || sub.getFolders().hasNext()) {
      state.unopened++;
    }
  }
}

/** Reads the metadata the report needs from a File or Folder into a plain object. */
function fileInfo_(item, isFolder) {
  const owner = item.getOwner();
  return {
    name: item.getName(),
    mimeType: isFolder ? "application/vnd.google-apps.folder" : item.getMimeType(),
    size: isFolder ? null : item.getSize(),
    updated: item.getLastUpdated(),
    owner: owner ? owner.getEmail() : "",
    id: item.getId()
  };
}

/** One report row from plain metadata, so it can be tested without Drive. */
function describeFile(info, path, tz) {
  return [
    path,
    info.name,
    typeLabel(info.mimeType),
    info.size === null ? "" : sizeKb(info.size),
    Utilities.formatDate(info.updated, tz, EXPLORER_CONFIG.dateFormat),
    info.owner || "(shared drive)",
    info.id
  ];
}

function typeLabel(mimeType) {
  return TYPE_NAMES[mimeType] || mimeType;
}

/** Bytes → kilobytes with one decimal. Google Docs, Sheets and Slides report 0. */
function sizeKb(bytes) {
  return Math.round(bytes / 1024 * 10) / 10;
}

/** [[Type, Files, Size (KB)]] for file rows (folders are not counted), most files first. */
function summarizeTypes(rows) {
  const byType = new Map();
  rows.forEach(row => {
    const type = row[2];
    if (type === "Folder") return;
    const t = byType.get(type) || [0, 0];
    t[0]++;
    t[1] = Math.round((t[1] + Number(row[3] || 0)) * 10) / 10;
    byType.set(type, t);
  });
  return Array.from(byType, ([type, t]) => [type, t[0], t[1]])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

function collect_(iterator) {
  const items = [];
  while (iterator.hasNext()) items.push(iterator.next());
  return items;
}

function byName_(a, b) {
  const x = a.getName().toLowerCase(), y = b.getName().toLowerCase();
  return x < y ? -1 : x > y ? 1 : 0;
}

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupExplorer() first.");
  }
  return value;
}
