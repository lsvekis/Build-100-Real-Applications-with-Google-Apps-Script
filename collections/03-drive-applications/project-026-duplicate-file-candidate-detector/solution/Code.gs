/**
 * Project 26 — Duplicate File Candidate Detector
 * findDuplicateCandidates(): searches one folder and its subfolders, groups
 * files whose cleaned-up name and type are the same, compares their sizes,
 * and lists each group in Duplicate Candidates with the oldest file marked
 * Keep. Drive is not changed. moveApprovedToReview(): moves only the files a
 * person marked, and only if they are unchanged since the list was made and
 * at least one copy of the group stays, into a Duplicates Review folder.
 * Nothing is ever trashed or deleted; the person empties the review folder.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const root = DriveApp.getFolderById(requireProperty_(DUP_CONFIG.folderProperty));
  const approvals = previousApprovals_(ss);
  const files = listFiles_(root);
  const groups = groupCandidates(files);

  const rows = [];
  const counts = { strong: 0, check: 0 };
  groups.forEach((group, g) => {
    const match = matchType(group);
    if (match === "Same name, type and size") counts.strong++; else counts.check++;
    group.forEach((f, i) => {
      const kept = approvals.get(f.id);
      const approval = kept && kept.modified === f.updated.getTime() ? kept.value : "";
      rows.push([g + 1, f.name, f.path, Math.round(f.size / 1024 * 10) / 10, f.created, f.updated, match, i === 0 ? "Keep (oldest)" : "Review", approval, "Candidate", f.id]);
    });
  });

  const sheet = ss.getSheetByName(DUP_CONFIG.sheet) || ss.insertSheet(DUP_CONFIG.sheet);
  sheet.clearContents();
  const out = [DUP_CONFIG.headers].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 5, rows.length, 2).setNumberFormat(DUP_CONFIG.dateFormat);
  console.log("Found " + groups.length + " groups with " + rows.length + " files: " + counts.strong + " same name, type and size, " + counts.check + " to compare by hand. Drive was not changed.");
  return { groups: groups.length, files: rows.length };
}

function moveApprovedToReview() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(DUP_CONFIG.sheet);
  if (!sheet) {
    throw new Error(DUP_CONFIG.sheet + " sheet not found. Run findDuplicateCandidates() first.");
  }
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], DUP_CONFIG.headers, DUP_CONFIG.sheet);
  const tz = ss.getSpreadsheetTimeZone();
  const stamp = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm");
  const rows = values.slice(1);
  const blocked = groupsMovingEveryCopy(rows, cols);
  const root = DriveApp.getFolderById(requireProperty_(DUP_CONFIG.folderProperty));
  let review = null;
  const log = [];
  const counts = { moved: 0, skipped: 0, waiting: 0 };

  rows.forEach(row => {
    if (row[cols.Status] !== "Candidate") return;
    if (!isApproved(row[cols["Move to Review"]])) { if (row[cols.Suggestion] === "Review") counts.waiting++; return; }
    if (blocked.has(row[cols.Group])) { row[cols.Status] = "Skipped: would move every copy"; counts.skipped++; return; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the list was made";
      counts.skipped++;
      return;
    }
    review = review || reviewFolder_(root);
    file.moveTo(review);
    row[cols.Status] = "Moved to review " + stamp;
    log.push([stamp, row[cols["File ID"]], row[cols.Name], row[cols.Folder], root.getName() + " / " + DUP_CONFIG.reviewFolderName]);
    counts.moved++;
  });

  if (rows.length) {
    sheet.getRange(2, cols.Status + 1, rows.length, 1).setValues(rows.map(r => [r[cols.Status]]));
  }
  if (log.length) {
    const logSheet = ss.getSheetByName(DUP_CONFIG.logSheet) || ss.insertSheet(DUP_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "File ID", "Name", "From Folder", "Moved To"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 5).setValues(log);
  }
  console.log("Moved " + counts.moved + " to " + DUP_CONFIG.reviewFolderName + ", skipped " + counts.skipped + ", waiting for a decision " + counts.waiting + ". Nothing was deleted.");
  return counts;
}

/** "Copy of Budget 2026 (1).XLSX" → "budget 2026". Google files have no extension to remove. */
function normalizeName(name, isGoogleFile) {
  let base = String(name);
  if (!isGoogleFile) base = base.replace(/\.[A-Za-z0-9]{2,4}$/, "");
  return base.toLowerCase()
    .replace(/^(copy of\s+)+/, "")
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Groups of two or more files with the same cleaned name and type, oldest first, groups sorted by name. */
function groupCandidates(files) {
  const byKey = new Map();
  files.forEach(f => {
    const key = f.mimeType + "|" + normalizeName(f.name, f.mimeType.indexOf("application/vnd.google-apps.") === 0);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(f);
  });
  return Array.from(byKey.entries())
    .filter(([, group]) => group.length > 1)
    .sort((a, b) => a[0].split("|")[1] < b[0].split("|")[1] ? -1 : 1)
    .map(([, group]) => group.sort((a, b) => a.created.getTime() - b.created.getTime()));
}

/** How strong the match is. Google Docs, Sheets and Slides report size 0, so their content must be compared by a person. */
function matchType(group) {
  if (group[0].mimeType.indexOf("application/vnd.google-apps.") === 0) return "Same name and type (Google file: compare the content)";
  const sizes = new Set(group.map(f => f.size));
  return sizes.size === 1 && group[0].size > 0 ? "Same name, type and size" : "Same name and type, different size";
}

/** Group numbers where every file is marked to move, which would leave no copy in place. */
function groupsMovingEveryCopy(rows, cols) {
  const total = new Map(), marked = new Map();
  rows.forEach(r => {
    const g = r[cols.Group];
    total.set(g, (total.get(g) || 0) + 1);
    if (isApproved(r[cols["Move to Review"]])) marked.set(g, (marked.get(g) || 0) + 1);
  });
  return new Set(Array.from(marked.keys()).filter(g => marked.get(g) === total.get(g)));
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
