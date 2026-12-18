/**
 * Project 24 — File Naming Standardization Tool (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read the settings and compute standardName() for each file.
  // TODO Step 3: sort, detect conflicts, keep approvals and write the preview.
}

function applyApprovedRenames() {
  // TODO Step 4: rename approved rows whose name is unchanged, and log each rename.
}

/** The standard name: date, cleaned words in the chosen case, then the extension in lower case. */
function standardName(name, created, isGoogleFile, settings, tz) {
  // TODO Step 2
  return name;
}

/** "Report.PDF" → { base: "Report", ext: ".pdf" }. Only 2–4 letters or digits after the last dot count. */
function splitExtension(name) {
  const m = /^(.*)(\.[A-Za-z0-9]{2,4})$/.exec(name);
  return m ? { base: m[1], ext: m[2].toLowerCase() } : { base: name, ext: "" };
}

/** Finds 2026-03-10, 2026_03_10 or 20260310 in the text and removes it. */
function findDate(text) {
  // TODO Step 2
  return { date: "", rest: text };
}

/** Splits into words, drops copy markers like (1) and the configured words or phrases. */
function cleanWords(text, removeWords) {
  // TODO Step 2
  return text.split(" ");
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
