/**
 * Project 62 — JSON Data Exploration and Transformation Tool.
 *
 * Two steps for working with an unfamiliar JSON API. Explore lists every
 * field path found in the first records, with its type and an example, so
 * you can see the shape of the data. Transform uses a Mapping sheet
 * (Title | Path | Transform) to turn each record into one clean row.
 * The practice API is JSONPlaceholder (https://jsonplaceholder.typicode.com),
 * a free fake REST API with fictional data; no key is needed.
 */
const TOOL = {
  settingsSheet: "Transform Settings",
  mappingSheet: "Mapping",
  pathsSheet: "JSON Paths",
  sampleSize: 3,
  transforms: ["text", "number", "upper", "lower", "domain", "yesno"],
};

/** Menu: list every field path in the first records of the response. */
function exploreJson() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readToolSettings(ss.getSheetByName(TOOL.settingsSheet).getDataRange().getValues());
  const records = asList_(fetchJson_(settings.url));
  const paths = collectPaths(records.slice(0, TOOL.sampleSize));
  const table = [["Path", "Type", "Example"]].concat(paths.map(p => [p.path, p.type, p.example]));
  writeSheet_(ss, TOOL.pathsSheet, table);
  const message = "Found " + paths.length + " path(s) in " + Math.min(records.length, TOOL.sampleSize) + " record(s) from " + settings.url + ".";
  console.log(message);
  return paths.length;
}

/** Menu: turn every record into one row using the Mapping sheet. */
function transformJson() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readToolSettings(ss.getSheetByName(TOOL.settingsSheet).getDataRange().getValues());
  const mapping = readMapping(ss.getSheetByName(TOOL.mappingSheet).getDataRange().getValues());
  const records = asList_(fetchJson_(settings.url));
  const table = [mapping.map(m => m.title)].concat(records.map(rec => transformRecord(rec, mapping)));
  writeSheet_(ss, settings.output, table);
  const message = "Transformed " + records.length + " record(s) into " + settings.output + " (" + mapping.length + " columns).";
  console.log(message);
  return records.length;
}

/** Source URL and Output Sheet from the Setting | Value rows. */
function readToolSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = String(r[1]).trim(); });
  const url = map["Source URL"] || "";
  if (!/^https:\/\//.test(url)) throw new Error("Transform Settings: Source URL must start with https://");
  const output = map["Output Sheet"] || "";
  if (!output || [TOOL.settingsSheet, TOOL.mappingSheet, TOOL.pathsSheet].indexOf(output) >= 0) throw new Error("Transform Settings: choose an Output Sheet other than the tool's own sheets.");
  return { url, output };
}

/** Mapping rows: Title | Path | Transform (empty Transform means text). */
function readMapping(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim() || String(r[1]).trim());
  if (!rows.length) throw new Error("Mapping: add at least one row (Title | Path | Transform).");
  return rows.map((r, i) => {
    const title = String(r[0]).trim(), path = String(r[1]).trim();
    const transform = String(r[2] || "text").trim().toLowerCase() || "text";
    if (!title || !path) throw new Error("Mapping row " + (i + 2) + ": Title and Path are both needed.");
    if (TOOL.transforms.indexOf(transform) < 0) throw new Error("Mapping row " + (i + 2) + ": unknown transform \"" + transform + "\". Use one of: " + TOOL.transforms.join(", ") + ".");
    return { title, path, transform };
  });
}

/** Every leaf path in the records, in order of first appearance, with a type and an example. */
function collectPaths(records) {
  const seen = {}, out = [];
  const visit = (value, path) => {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.keys(value).forEach(k => visit(value[k], path ? path + "." + k : k));
      return;
    }
    if (seen[path]) return;
    seen[path] = true;
    out.push({ path, type: typeOf(value), example: exampleOf(value) });
  };
  records.forEach(rec => visit(rec, ""));
  return out;
}

/** "text", "number", "boolean", "list", "empty". */
function typeOf(value) {
  if (value === null || value === undefined) return "empty";
  if (Array.isArray(value)) return "list";
  if (typeof value === "string") return "text";
  return typeof value;
}

/** A short example for the JSON Paths sheet. */
function exampleOf(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.length + " item(s)";
  return value;
}

/** One row for one record. */
function transformRecord(rec, mapping) {
  return mapping.map(m => applyTransform(getPath(rec, m.path), m.transform));
}

/** Applies one named transform; missing values stay empty. */
function applyTransform(value, name) {
  if (value === null || value === undefined) return "";
  switch (name) {
    case "number": {
      const n = Number(value);
      return isNaN(n) ? "" : n;
    }
    case "upper": return String(value).toUpperCase();
    case "lower": return String(value).toLowerCase();
    case "domain": {
      const s = String(value);
      return s.indexOf("@") >= 0 ? s.split("@").pop().toLowerCase() : s.replace(/^https?:\/\//, "").split("/")[0].toLowerCase();
    }
    case "yesno": return value === true ? "Yes" : value === false ? "No" : "";
    default: return typeof value === "object" ? JSON.stringify(value) : String(value);
  }
}

/** Reads a dotted path such as "address.city"; missing parts give undefined. */
function getPath(obj, path) {
  return path.split(".").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);
}

/** The response must be a list (or a single object, treated as a list of one). */
function asList_(data) {
  if (Array.isArray(data)) return data;
  if (data !== null && typeof data === "object") return [data];
  throw new Error("Expected JSON objects, but the response is " + (data === null ? "null" : typeof data) + ".");
}

/** Calls the API and returns the parsed JSON, or stops with a clear reason. */
function fetchJson_(url) {
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: "application/json" } });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The API answered " + code + " for " + url + ". Nothing was changed.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The response from " + url + " is not valid JSON. Nothing was changed.");
  }
}

function writeSheet_(ss, name, table) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  sh.setFrozenRows(1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("JSON Tool")
    .addItem("Explore paths", "exploreJson")
    .addItem("Transform records", "transformJson")
    .addToUi();
}
