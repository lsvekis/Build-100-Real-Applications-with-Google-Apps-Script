/**
 * Project 70 — Complete External Data Integration Platform.
 *
 * One spreadsheet that brings several APIs together. Every source is one
 * row of the Sources sheet: where to fetch, where the records are in the
 * response, the rules each record must follow, which fields to keep and
 * which sheet to write. One run (from the menu or a daily trigger):
 *   - takes a script lock so two runs never overlap;
 *   - fetches each enabled source, or reuses a cached response;
 *   - sends an API key only as a header, read from Script Properties;
 *   - skips records that break the rules and refuses duplicate keys;
 *   - writes each target sheet in one go;
 *   - reports every source in Platform Report and appends to Run Log.
 * One failing source never stops the others.
 */
const PLATFORM = {
  sourcesSheet: "Sources",
  reportSheet: "Platform Report",
  logSheet: "Run Log",
  maxSources: 10,
  maxRecords: 500,
  maxCacheMinutes: 360,
  dailyHour: 6,
  keyPrefix: "API_KEY_",
  types: ["number", "text", "boolean", "list", "object", "any"],
};

/** Menu and daily trigger: run every enabled source and rebuild the report. */
function runPlatform() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    console.log("Another platform run is in progress; this one was skipped.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(PLATFORM.sourcesSheet);
    if (!sheet) throw new Error("There is no Sources sheet. Run setupPlatform() first.");
    const sources = readSources(sheet.getDataRange().getValues());
    const results = sources.map(src => (src.enabled ? runSource_(ss, src) : skipped_(src, "Disabled")));
    writeReport_(ss, results);
    const t = totals(results);
    logRun_(ss, [new Date(), t.run, t.skipped, t.written, t.problems, t.failed, t.requests, t.cached]);
    const message = "Platform run: " + t.run + " source(s) run, " + t.skipped + " skipped; " + t.written + " record(s) written, " + t.problems + " problem(s); " + t.requests + " request(s), " + t.cached + " from cache.";
    console.log(message);
    return t;
  } finally {
    lock.releaseLock();
  }
}

/** Name | Enabled | URL | Records Path | Key Field | Rules | Mapping | Target Sheet | Cache Minutes | Auth rows, checked before any request. */
function readSources(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Sources: add at least one row.");
  if (rows.length > PLATFORM.maxSources) throw new Error("Sources: at most " + PLATFORM.maxSources + " rows.");
  const names = {};
  const own = [PLATFORM.sourcesSheet, PLATFORM.reportSheet, PLATFORM.logSheet];
  return rows.map((r, i) => {
    const where = "Sources row " + (i + 2) + ": ";
    const name = String(r[0]).trim();
    if (names[name.toLowerCase()]) throw new Error(where + "the name " + name + " is used twice.");
    names[name.toLowerCase()] = true;
    const url = String(r[2]).trim();
    if (!/^https:\/\/\S+$/.test(url)) throw new Error(where + "URL must be a full https address.");
    const keyField = String(r[4]).trim();
    if (!keyField) throw new Error(where + "Key Field is empty.");
    const target = String(r[7]).trim();
    if (!target) throw new Error(where + "Target Sheet is empty.");
    if (own.indexOf(target) >= 0) throw new Error(where + "Target Sheet cannot be " + target + ".");
    const minutes = r[8] === "" ? 0 : Number(r[8]);
    if (isNaN(minutes) || minutes < 0 || minutes > PLATFORM.maxCacheMinutes) throw new Error(where + "Cache Minutes must be a number from 0 to " + PLATFORM.maxCacheMinutes + ".");
    return {
      name, url, keyField, target,
      enabled: r[1] === true || /^(true|yes)$/i.test(String(r[1]).trim()),
      recordsPath: String(r[3]).trim(),
      rules: parseRules(String(r[5]), where),
      mapping: parseMapping(String(r[6]), where),
      cacheMinutes: minutes,
      authHeader: parseAuth(String(r[9]), where),
    };
  });
}

/** "id:number, name:text, note?:text" → [{ path, type, optional }]. */
function parseRules(text, where) {
  return text.split(",").map(s => s.trim()).filter(Boolean).map(part => {
    const m = part.match(/^([A-Za-z0-9_.]+)(\?)?\s*:\s*([a-z]+)$/);
    if (!m) throw new Error((where || "") + "cannot read the rule \"" + part + "\". Use path:type, for example id:number.");
    if (PLATFORM.types.indexOf(m[3]) < 0) throw new Error((where || "") + "unknown type " + m[3] + ". Use one of: " + PLATFORM.types.join(", ") + ".");
    return { path: m[1], type: m[3], optional: !!m[2] };
  });
}

/** "ID=id; City=address.city" → [{ title, path }]. */
function parseMapping(text, where) {
  const pairs = text.split(";").map(s => s.trim()).filter(Boolean).map(part => {
    const m = part.match(/^([^=]+?)\s*=\s*([A-Za-z0-9_.]+)$/);
    if (!m) throw new Error((where || "") + "cannot read the mapping \"" + part + "\". Use Title=path, for example City=address.city.");
    return { title: m[1].trim(), path: m[2] };
  });
  if (!pairs.length) throw new Error((where || "") + "Mapping is empty.");
  return pairs;
}

/** "none" (or empty) → ""; "header:X-Api-Key" → "X-Api-Key". */
function parseAuth(text, where) {
  const t = text.trim();
  if (!t || t.toLowerCase() === "none") return "";
  const m = t.match(/^header:\s*([A-Za-z0-9-]+)$/i);
  if (!m) throw new Error((where || "") + "Auth must be none or header:Header-Name.");
  return m[1];
}

/** Fetch (or reuse), check, transform and write one source. Never throws. */
function runSource_(ss, src) {
  let key = "";
  if (src.authHeader) {
    key = PropertiesService.getScriptProperties().getProperty(keyProperty(src.name));
    if (!key) return skipped_(src, "Missing Script Property " + keyProperty(src.name));
  }
  try {
    const fetched = fetchSource_(src, key);
    const records = src.recordsPath ? getPath(fetched.data, src.recordsPath) : fetched.data;
    if (!Array.isArray(records)) throw new Error("Records Path \"" + (src.recordsPath || "(whole response)") + "\" is not a list.");
    if (records.length > PLATFORM.maxRecords) throw new Error("More than " + PLATFORM.maxRecords + " records. Nothing was written.");
    const checked = checkRecords(records, src);
    const table = transform(checked.valid, src.mapping);
    writeTarget_(ss, src.target, table);
    return { name: src.name, result: checked.problems.length ? "Partial" : "OK", from: fetched.from, records: checked.valid.length, problems: checked.problems, target: src.target };
  } catch (e) {
    return { name: src.name, result: "Failed", from: "", records: 0, problems: [e.message], target: src.target };
  }
}

/** The response as data, from the script cache when it is fresh enough. */
function fetchSource_(src, key) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "src:" + src.name;
  if (src.cacheMinutes > 0) {
    const hit = cache.get(cacheKey);
    if (hit) return { data: JSON.parse(hit), from: "cache" };
  }
  const headers = { Accept: "application/json" };
  if (src.authHeader) headers[src.authHeader] = key;
  const res = UrlFetchApp.fetch(src.url, { muteHttpExceptions: true, headers: headers });
  const code = res.getResponseCode();
  if (code !== 200) throw new Error("HTTP " + code + ". Nothing was written.");
  const text = res.getContentText();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error("The response is not JSON. Nothing was written.");
  }
  if (src.cacheMinutes > 0 && text.length < 90000) cache.put(cacheKey, text, cacheSeconds(src.cacheMinutes));
  return { data: data, from: "API" };
}

/** Minutes → seconds, never more than the 6 hours CacheService allows. */
function cacheSeconds(minutes) {
  return Math.min(Math.round(minutes * 60), 21600);
}

/** Splits records into valid ones and problems; a repeated key stops the source. */
function checkRecords(records, src) {
  const valid = [], problems = [], seen = {};
  records.forEach((rec, i) => {
    const n = i + 1;
    const key = getPath(rec, src.keyField);
    if (key === undefined || key === null || key === "") {
      problems.push("Record " + n + ": " + src.keyField + " is missing");
      return;
    }
    if (seen[String(key)]) throw new Error("Duplicate " + src.keyField + " " + key + ". Nothing was written.");
    seen[String(key)] = true;
    const broken = validateRecord(rec, src.rules, n);
    if (broken.length) {
      broken.forEach(p => problems.push(p));
      return;
    }
    valid.push(rec);
  });
  return { valid, problems };
}

/** Missing required fields and wrong types for one record. */
function validateRecord(rec, rules, n) {
  const problems = [];
  rules.forEach(f => {
    const v = getPath(rec, f.path);
    if (v === undefined || v === null) {
      if (!f.optional) problems.push("Record " + n + ": " + f.path + " is missing");
      return;
    }
    if (f.type !== "any" && typeName(v) !== f.type) problems.push("Record " + n + ": " + f.path + " should be " + f.type + " but is " + typeName(v));
  });
  return problems;
}

/** Header row of mapping titles, then one row per record. */
function transform(records, mapping) {
  const header = mapping.map(m => m.title);
  return [header].concat(records.map(rec => mapping.map(m => cellValue(getPath(rec, m.path)))));
}

/** A value a cell can hold: missing → "", lists and objects → JSON text. */
function cellValue(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return v;
}

/** The type names used in rules. */
function typeName(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "list";
  if (typeof v === "string") return "text";
  return typeof v;
}

/** Reads a dotted path such as "address.city"; missing parts give undefined. */
function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), obj);
}

/** "Orders" → "API_KEY_ORDERS". */
function keyProperty(name) {
  return PLATFORM.keyPrefix + name.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
}

/** Counts for the log line and the Run Log. */
function totals(results) {
  const t = { run: 0, skipped: 0, written: 0, problems: 0, failed: 0, requests: 0, cached: 0 };
  results.forEach(r => {
    if (r.result === "Skipped") { t.skipped++; return; }
    t.run++;
    t.written += r.records;
    t.problems += r.problems.length;
    if (r.result === "Failed") t.failed++;
    if (r.from === "API") t.requests++;
    if (r.from === "cache") t.cached++;
  });
  return t;
}

function skipped_(src, why) {
  return { name: src.name, result: "Skipped", from: "", records: 0, problems: [], target: src.target, note: why };
}

function writeTarget_(ss, name, table) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  sh.setFrozenRows(1);
}

function writeReport_(ss, results) {
  const sh = ss.getSheetByName(PLATFORM.reportSheet) || ss.insertSheet(PLATFORM.reportSheet);
  sh.clearContents();
  const table = [["Source", "Result", "From", "Records", "Problems", "Target", "Details"]].concat(results.map(r =>
    [r.name, r.result, r.from, r.records, r.problems.length, r.target, r.note || summarize(r.problems, 2)]));
  sh.getRange(1, 1, table.length, 7).setValues(table);
  sh.setFrozenRows(1);
}

/** The first few problems in words, then how many more. */
function summarize(problems, limit) {
  if (problems.length <= limit) return problems.join("; ");
  return problems.slice(0, limit).join("; ") + "; … and " + (problems.length - limit) + " more";
}

function logRun_(ss, row) {
  let sh = ss.getSheetByName(PLATFORM.logSheet);
  if (!sh) {
    sh = ss.insertSheet(PLATFORM.logSheet);
    sh.getRange(1, 1, 1, 8).setValues([["When", "Run", "Skipped", "Written", "Problems", "Failed", "Requests", "From cache"]]);
  }
  sh.appendRow(row);
}

/** Menu: one daily trigger for runPlatform (never a second one). */
function installDailyRun() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "runPlatform")) {
    console.log("A daily platform trigger already exists.");
    return 0;
  }
  ScriptApp.newTrigger("runPlatform").timeBased().everyDays(1).atHour(PLATFORM.dailyHour).create();
  console.log("Installed a trigger: runPlatform every day at about " + PLATFORM.dailyHour + ":00.");
  return 1;
}

/** Menu: remove the daily trigger. */
function removeDailyRun() {
  let removed = 0;
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === "runPlatform") { ScriptApp.deleteTrigger(t); removed++; }
  });
  console.log("Removed " + removed + " trigger(s).");
  return removed;
}

/** Menu: forget every cached response so the next run asks the APIs again. */
function clearPlatformCache() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const names = readSources(ss.getSheetByName(PLATFORM.sourcesSheet).getDataRange().getValues()).map(s => "src:" + s.name);
  CacheService.getScriptCache().removeAll(names);
  console.log("Cleared the cache for " + names.length + " source(s).");
  return names.length;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Integrations")
    .addItem("Run all sources", "runPlatform")
    .addItem("Clear cached responses", "clearPlatformCache")
    .addItem("Install daily run", "installDailyRun")
    .addItem("Remove daily run", "removeDailyRun")
    .addToUi();
}
