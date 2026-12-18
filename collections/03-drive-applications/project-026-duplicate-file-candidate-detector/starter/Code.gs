/**
 * Project 26 — Duplicate File Candidate Detector (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const DUP_CONFIG = {
  sheet: "Duplicate Candidates",
  logSheet: "Duplicate Log",
  headers: ["Group", "Name", "Folder", "Size (KB)", "Created", "Modified", "Match", "Suggestion", "Move to Review", "Status", "File ID"],
  folderProperty: "DUPLICATE_FOLDER_ID",
  reviewFolderName: "Duplicates Review",
  maxFiles: 2000,
  dateFormat: "yyyy-mm-dd hh:mm"
};

function findDuplicateCandidates() {
  // Step 2: list the files with listFiles_() and group them with groupCandidates(); log each group.
  // Step 3: write Duplicate Candidates with matchType(), Keep (oldest) / Review and kept decisions.
  //         Never change Drive here.
}

function moveApprovedToReview() {
  // Step 4: for approved Candidate rows, skip groups where every copy is marked and files changed
  //         since the list; move the rest to the Duplicates Review folder and log each move.
  //         Never trash or delete.
}

/** "Copy of Budget 2026 (1).XLSX" → "budget 2026". Google files have no extension to remove. */
function normalizeName(name, isGoogleFile) {
  // Step 2: lower case, remove the extension, a leading "Copy of" and a trailing (1).
  return String(name);
}

/** Groups of two or more files with the same cleaned name and type, oldest first, groups sorted by name. */
function groupCandidates(files) {
  // Step 2: group files by type + normalized name; keep groups of two or more, oldest first.
  return [];
}

/** How strong the match is. Google Docs, Sheets and Slides report size 0, so their content must be compared by a person. */
function matchType(group) {
  // Step 3: same size → "Same name, type and size"; Google files and different sizes need a person.
  return "";
}

/** Group numbers where every file is marked to move, which would leave no copy in place. */
function groupsMovingEveryCopy(rows, cols) {
  // Step 4: group numbers where every row is marked to move.
  return new Set();
}

/** Every file in the folder tree, except the review folder, as plain metadata. */
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, path: root.getName() }];
  while (queue.length && files.length < DUP_CONFIG.maxFiles) {
    const next = queue.shift();
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < DUP_CONFIG.maxFiles) {
      const f = it.next();
      files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), size: f.getSize(), created: f.getDateCreated(), updated: f.getLastUpdated(), path: next.path });
    }
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      if (sub.getName() === DUP_CONFIG.reviewFolderName) continue;
      queue.push({ folder: sub, path: next.path + " / " + sub.getName() });
    }
  }
  return files;
}

function reviewFolder_(root) {
  const existing = root.getFoldersByName(DUP_CONFIG.reviewFolderName);
  return existing.hasNext() ? existing.next() : root.createFolder(DUP_CONFIG.reviewFolderName);
}

function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true", "move"].includes(String(value).trim().toLowerCase());
}

/** Decisions from the last list, kept by File ID with the Modified time they were made for. */
function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(DUP_CONFIG.sheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], DUP_CONFIG.headers, DUP_CONFIG.sheet);
  values.slice(1).forEach(r => {
    if (r[cols["Move to Review"]] !== "" && r[cols.Modified] instanceof Date) {
      map.set(r[cols["File ID"]], { value: r[cols["Move to Review"]], modified: r[cols.Modified].getTime() });
    }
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
    throw new Error("Script Property " + key + " is missing. Run setupDuplicates() first.");
  }
  return value;
}
