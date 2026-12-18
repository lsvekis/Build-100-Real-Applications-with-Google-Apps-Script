/**
 * Project 24 — File Naming Standardization Tool
 * previewNames(): proposes a standard name for every file in one folder,
 * "yyyy-MM-dd Title Words.ext", using a date found in the name or the file's
 * created date, and the settings in Naming Settings. Conflicts are reported,
 * and Drive is not changed. applyApprovedRenames(): renames only approved
 * rows whose current name is still the one in the preview, and logs each
 * rename with the old name so it can be undone by hand.
 */
const NAME_CONFIG = {
  settingsSheet: "Naming Settings",
  previewSheet: "Rename Preview",
  logSheet: "Rename Log",
  previewHeaders: ["Current Name", "Proposed Name", "Approve", "Status", "File ID"],
  folderProperty: "NAMING_FOLDER_ID",
  maxLength: 80,
  dateFormat: "yyyy-MM-dd HH:mm"
};

function previewNames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const settings = readSettings(readTable_(ss, NAME_CONFIG.settingsSheet));
  const folder = DriveApp.getFolderById(requireProperty_(NAME_CONFIG.folderProperty));
  const approvals = previousApprovals_(ss);

  const files = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    files.push({ id: f.getId(), name: f.getName(), created: f.getDateCreated(), google: f.getMimeType().indexOf("application/vnd.google-apps.") === 0 });
  }
  files.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);

  const proposals = files.map(f => standardName(f.name, f.created, f.google, settings, tz));
  const taken = new Map();
  files.forEach((f, i) => { if (proposals[i] === f.name) taken.set(f.name.toLowerCase(), f.name); });
  const counts = { proposed: 0, standard: 0, conflicts: 0 };
  const rows = files.map((f, i) => {
    const proposed = proposals[i];
    if (proposed === f.name) { counts.standard++; return [f.name, proposed, "", "Already standard", f.id]; }
    const key = proposed.toLowerCase();
    if (taken.has(key)) { counts.conflicts++; return [f.name, "", "", "Conflict: same name as " + taken.get(key), f.id]; }
    taken.set(key, f.name);
    counts.proposed++;
    return [f.name, proposed, approvals.get(f.id + "|" + f.name) || "", "Proposed", f.id];
  });

  const sheet = ss.getSheetByName(NAME_CONFIG.previewSheet) || ss.insertSheet(NAME_CONFIG.previewSheet);
  sheet.clearContents();
  const out = [NAME_CONFIG.previewHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  console.log("Proposed " + counts.proposed + " renames, " + counts.standard + " already standard, " + counts.conflicts + " conflict(s). Drive was not changed.");
  return counts;
}

function applyApprovedRenames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const values = readTable_(ss, NAME_CONFIG.previewSheet);
  const cols = findColumns(values[0], NAME_CONFIG.previewHeaders, NAME_CONFIG.previewSheet);
  const stamp = Utilities.formatDate(new Date(), tz, NAME_CONFIG.dateFormat);
  const log = [];
  const counts = { renamed: 0, skipped: 0, waiting: 0 };
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[cols.Status] !== "Proposed") continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    if (file.getName() !== row[cols["Current Name"]]) {
      row[cols.Status] = "Skipped: renamed since preview";
      counts.skipped++;
      continue;
    }
    file.setName(row[cols["Proposed Name"]]);
    row[cols.Status] = "Renamed " + stamp;
    log.push([stamp, row[cols["File ID"]], row[cols["Current Name"]], row[cols["Proposed Name"]]]);
    counts.renamed++;
  }
  if (values.length > 1) {
    ss.getSheetByName(NAME_CONFIG.previewSheet).getRange(2, cols.Status + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [r[cols.Status]]));
  }
  if (log.length) {
    const logSheet = ss.getSheetByName(NAME_CONFIG.logSheet) || ss.insertSheet(NAME_CONFIG.logSheet);
    if (logSheet.getLastRow() === 0) logSheet.appendRow(["Time", "File ID", "Old Name", "New Name"]);
    logSheet.getRange(logSheet.getLastRow() + 1, 1, log.length, 4).setValues(log);
  }
  console.log("Renamed " + counts.renamed + ", skipped " + counts.skipped + ", waiting for approval " + counts.waiting);
  return counts;
}

/** The standard name: date, cleaned words in the chosen case, then the extension in lower case. */
function standardName(name, created, isGoogleFile, settings, tz) {
  const parts = isGoogleFile ? { base: name, ext: "" } : splitExtension(name);
  const found = findDate(parts.base);
  const date = found.date || Utilities.formatDate(created, tz, "yyyy-MM-dd");
  const words = cleanWords(found.rest, settings.removeWords);
  const title = applyCase(words, settings.caseStyle).join(settings.separator);
  let result = date + (title ? " " + title : "");
  if (result.length > NAME_CONFIG.maxLength) result = result.slice(0, NAME_CONFIG.maxLength).trim();
  return result + parts.ext;
}

/** "Report.PDF" → { base: "Report", ext: ".pdf" }. Only 2–4 letters or digits after the last dot count. */
function splitExtension(name) {
  const m = /^(.*)(\.[A-Za-z0-9]{2,4})$/.exec(name);
  return m ? { base: m[1], ext: m[2].toLowerCase() } : { base: name, ext: "" };
}

/** Finds 2026-03-10, 2026_03_10 or 20260310 in the text and removes it. */
function findDate(text) {
  const m = /(\d{4})[-_]?(\d{2})[-_]?(\d{2})/.exec(text);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return { date: "", rest: text };
  return { date: m[1] + "-" + m[2] + "-" + m[3], rest: text.slice(0, m.index) + " " + text.slice(m.index + m[0].length) };
}

/** Splits into words, drops copy markers like (1) and the configured words or phrases. */
function cleanWords(text, removeWords) {
  let t = " " + text.replace(/[_]+/g, " ").replace(/\(\d+\)/g, " ").toLowerCase() + " ";
  removeWords.forEach(w => { t = t.split(" " + w + " ").join(" "); });
  return t.split(/[\s-]+/).filter(Boolean);
}

function applyCase(words, caseStyle) {
  if (caseStyle === "lower") return words;
  if (caseStyle === "upper") return words.map(w => w.toUpperCase());
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1));
}

/** Naming Settings (Setting | Value) → { caseStyle, separator, removeWords }. */
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = String(r[1]); });
  const caseStyle = (map.Case || "title").trim().toLowerCase();
  if (["title", "lower", "upper"].indexOf(caseStyle) < 0) {
    throw new Error("Naming Settings: Case must be Title, Lower or Upper.");
  }
  const separator = map.Separator === undefined || map.Separator === "" ? " " : map.Separator;
  const removeWords = String(map["Remove Words"] || "").split(";").map(w => w.trim().toLowerCase()).filter(Boolean);
  return { caseStyle, separator, removeWords };
}

function isApproved(value) {
  if (value === true) return true;
  return ["yes", "y", "true"].includes(String(value).trim().toLowerCase());
}

function previousApprovals_(ss) {
  const sheet = ss.getSheetByName(NAME_CONFIG.previewSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const cols = findColumns(values[0], NAME_CONFIG.previewHeaders, NAME_CONFIG.previewSheet);
  values.slice(1).forEach(r => { if (r[cols.Approve] !== "") map.set(r[cols["File ID"]] + "|" + r[cols["Current Name"]], r[cols.Approve]); });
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
    throw new Error("Script Property " + key + " is missing. Run setupNaming() first.");
  }
  return value;
}
