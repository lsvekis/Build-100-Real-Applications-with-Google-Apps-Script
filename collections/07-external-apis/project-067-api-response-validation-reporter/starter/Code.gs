/**
 * Project 67 — API Response Validation and Error Reporter (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 3: check the code (200), the content type (json), the JSON and the shape before the records; fail with a clear problem.
  const data = JSON.parse(text);
  const records = Array.isArray(data) ? data : [data];
  const problems = [];
  records.forEach((rec, i) => validateRecord(rec, endpoint.fields, i + 1).forEach(p => problems.push(p)));
  return { result: problems.length ? "Failed" : "Passed", http: code, records: records.length, problems, warnings: [] };
}

/** Problems with one record: missing required fields and wrong types. */
function validateRecord(rec, fields, n) {
  // Step 2: for each field rule, "Record n: path is missing" (unless optional) or "Record n: path should be type but is …".
  return [];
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
  // Step 4: add one Error Log row per problem (When | Endpoint | URL | Problem), creating the sheet with a header the first time.
  return 0;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("API Checks")
    .addItem("Check endpoints", "checkEndpoints")
    .addToUi();
}
