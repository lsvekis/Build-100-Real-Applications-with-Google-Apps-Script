/**
 * Project 21 — Google Drive File Explorer (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: open the folder from EXPLORER_FOLDER_ID and list its files into Drive Explorer.
  // TODO Step 3: walk the subfolders with listFolder_().
  // TODO Step 4: write the File Types summary and log the counts.
}

/**
 * Adds the files of one folder (sorted by name), then each subfolder (sorted
 * by name) followed by its own contents, until the depth or item limit.
 */
function listFolder_(folder, path, depth, state, tz) {
  // TODO Step 2: add a row for each file, sorted by name.
  // TODO Step 3: add each subfolder and call listFolder_() for it within maxDepth.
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
  // TODO Step 4
  return [];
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
