/**
 * Project 67 — API Response Validation and Error Reporter.
 *
 * Checks that the APIs you depend on still answer the way your scripts
 * expect. For each endpoint in the Endpoints sheet it checks the status
 * code, the content type, the JSON, the shape (a list or one object) and
 * the fields every record must have, with their types. The Validation
 * Report shows one row per endpoint; every problem is also added to the
 * Error Log with the time, so you can see when an API changed.
 */
const VALIDATE = {
  endpointsSheet: "Endpoints",
  reportSheet: "Validation Report",
  logSheet: "Error Log",
  maxEndpoints: 15,
  maxProblemsPerEndpoint: 10,
  types: ["number", "text", "boolean", "list", "object", "any"],
};

/** Menu: check every endpoint and rebuild the report. */
function checkEndpoints() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const endpoints = readEndpoints(ss.getSheetByName(VALIDATE.endpointsSheet).getDataRange().getValues());
  const responses = UrlFetchApp.fetchAll(endpoints.map(e => ({ url: e.url, muteHttpExceptions: true, headers: { Accept: "application/json" } })));
  const results = endpoints.map((e, i) => {
    const r = responses[i];
    return Object.assign({ name: e.name, url: e.url }, validateResponse(r.getResponseCode(), contentTypeOf(r), r.getContentText(), e));
  });
  writeReport_(ss, results);
  logProblems_(ss, results);
  const failed = results.filter(r => r.result === "Failed").length;
  const problems = results.reduce((n, r) => n + r.problems.length, 0);
  const message = "Checked " + results.length + " endpoint(s): " + (results.length - failed) + " passed, " + failed + " failed (" + problems + " problem(s)).";
  console.log(message);
  return failed;
}

/** Name | URL | Shape | Fields rows, checked before any request. */
function readEndpoints(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim() || String(r[1]).trim());
  if (!rows.length) throw new Error("Endpoints: add at least one row (Name | URL | Shape | Fields).");
  if (rows.length > VALIDATE.maxEndpoints) throw new Error("Endpoints: at most " + VALIDATE.maxEndpoints + " rows per check.");
  return rows.map((r, i) => {
    const where = "Endpoints row " + (i + 2) + ": ";
    const name = String(r[0]).trim(), url = String(r[1]).trim();
    if (!name) throw new Error(where + "Name is empty.");
    if (!/^https:\/\/\S+$/.test(url)) throw new Error(where + "URL must be a full https address.");
    const shape = (String(r[2]).trim() || "list").toLowerCase();
    if (shape !== "list" && shape !== "object") throw new Error(where + "Shape must be list or object.");
    return { name, url, shape, fields: parseSchema(String(r[3]), where) };
  });
}

/** "id:number, title:text, note?:text" → [{ path, type, optional }]. */
function parseSchema(text, where) {
  return text.split(",").map(s => s.trim()).filter(Boolean).map(part => {
    const m = part.match(/^([A-Za-z0-9_.]+)(\?)?\s*:\s*([a-z]+)$/);
    if (!m) throw new Error((where || "") + "cannot read the field rule \"" + part + "\". Use path:type, for example id:number.");
    if (VALIDATE.types.indexOf(m[3]) < 0) throw new Error((where || "") + "unknown type " + m[3] + ". Use one of: " + VALIDATE.types.join(", ") + ".");
    return { path: m[1], type: m[3], optional: !!m[2] };
  });
}

/** Everything that is wrong with one response, as { result, http, records, problems, warnings }. */
function validateResponse(code, contentType, text, endpoint) {
  const out = { result: "Passed", http: code, records: "", problems: [], warnings: [] };
  const fail = (p) => { out.problems.push(p); out.result = "Failed"; return out; };
  if (code !== 200) return fail("HTTP " + code);
  if (contentType && contentType.indexOf("json") < 0) return fail("Not JSON (" + contentType.split(";")[0] + ")");
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return fail("The body is not valid JSON");
  }
  let records;
  if (endpoint.shape === "list") {
    if (!Array.isArray(data)) return fail("Expected a list but got " + typeName(data));
    records = data;
  } else {
    if (typeName(data) !== "object") return fail("Expected an object but got " + typeName(data));
    records = [data];
  }
  out.records = records.length;
  if (!records.length) out.warnings.push("No records");
  records.forEach((rec, i) => validateRecord(rec, endpoint.fields, i + 1).forEach(p => out.problems.push(p)));
  if (out.problems.length) out.result = "Failed";
  return out;
}

/** Problems with one record: missing required fields and wrong types. */
function validateRecord(rec, fields, n) {
  const problems = [];
  fields.forEach(f => {
    const v = getPath(rec, f.path);
    if (v === undefined || v === null) {
      if (!f.optional) problems.push("Record " + n + ": " + f.path + " is missing");
      return;
    }
    if (f.type !== "any" && typeName(v) !== f.type) problems.push("Record " + n + ": " + f.path + " should be " + f.type + " but is " + typeName(v));
  });
  return problems;
}

/** The type names used in field rules. */
function typeName(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "list";
  if (typeof v === "string") return "text";
  return typeof v;
}

/** Reads a dotted path such as "address.city"; missing parts give undefined. */
function getPath(obj, path) {
  return path.split(".").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);
}

/** The Content-Type header, whatever its letter case. */
function contentTypeOf(response) {
  const h = response.getHeaders() || {};
  const key = Object.keys(h).filter(k => k.toLowerCase() === "content-type")[0];
  return key ? String(h[key]) : "";
}

/** The first few problems in words, then how many more. */
function summarize(problems, limit) {
  if (problems.length <= limit) return problems.join("; ");
  return problems.slice(0, limit).join("; ") + "; … and " + (problems.length - limit) + " more";
}

function writeReport_(ss, results) {
  const sh = ss.getSheetByName(VALIDATE.reportSheet) || ss.insertSheet(VALIDATE.reportSheet);
  sh.clearContents();
  const table = [["Endpoint", "Result", "HTTP", "Records", "Problems", "Details"]].concat(results.map(r =>
    [r.name, r.result, r.http, r.records, r.problems.length, summarize(r.problems.concat(r.warnings), 3)]));
  sh.getRange(1, 1, table.length, 6).setValues(table);
  sh.setFrozenRows(1);
}

/** Adds one Error Log row per problem (at most maxProblemsPerEndpoint per endpoint). */
function logProblems_(ss, results) {
  const rows = [];
  const when = new Date();
  results.forEach(r => r.problems.slice(0, VALIDATE.maxProblemsPerEndpoint).forEach(p => rows.push([when, r.name, r.url, p])));
  if (!rows.length) return 0;
  let sh = ss.getSheetByName(VALIDATE.logSheet);
  if (!sh) {
    sh = ss.insertSheet(VALIDATE.logSheet);
    sh.getRange(1, 1, 1, 4).setValues([["When", "Endpoint", "URL", "Problem"]]);
  }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 4).setValues(rows);
  return rows.length;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("API Checks")
    .addItem("Check endpoints", "checkEndpoints")
    .addToUi();
}
