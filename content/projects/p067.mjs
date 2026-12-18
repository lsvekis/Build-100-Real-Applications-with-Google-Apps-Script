// Project 67 — API Response Validation and Error Reporter. Authored lesson content.
// Source code lives in collections/07-external-apis/project-067-api-response-validation-reporter/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { JP, USERS, TODOS } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-067-api-response-validation-reporter/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s67.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { validateResponse: S.validateResponse, logProblems_: S.logProblems_ });
const STAGE3 = stubFunctions(SRC, { logProblems_: S.logProblems_ });

// api.example.com and status.example.com are fictional internal services on reserved example domains.
const ORDERS_URL = "https://api.example.com/v1/orders";
const INV_URL = "https://api.example.com/v1/inventory";
const ORDERS = [{ id: 101, customer: "Ana Silva", total: 42.5, paid: true }, { id: 102, customer: "Ben Okafor", paid: false }, { id: 103, customer: "Keiko Tanaka", total: "12.50", paid: true }];
const POST1 = { userId: 1, id: 1, title: "Sample post title", body: "Sample post body for the lesson." };
const HTTP = [
  { url: JP + "/users", body: USERS, note: "JSONPlaceholder /users (sample values)" },
  { url: JP + "/todos", body: TODOS, note: "JSONPlaceholder /todos (sample values)" },
  { url: ORDERS_URL + "?archived=true", body: [], note: "fictional orders API: no archived orders" },
  { url: ORDERS_URL, body: ORDERS, note: "fictional orders API with two faulty records" },
  { url: INV_URL, status: 500, body: "Internal Server Error", contentType: "text/plain", note: "fictional inventory API: server error" },
  { url: "https://status.example.com/api", body: "<html><body>Scheduled maintenance</body></html>", contentType: "text/html", note: "fictional status API answering with a web page" },
  { url: JP + "/posts/1", body: POST1, note: "JSONPlaceholder /posts/1 (sample values)" },
];
const F_USERS = "id:number, name:text, email:text, address.city:text";
const F_TODOS = "id:number, title:text, completed:boolean";
const F_ORDERS = "id:number, customer:text, total:number, paid:boolean";
const ROWS = [["Users", JP + "/users", "list", F_USERS], ["Todos", JP + "/todos", "list", F_TODOS], ["Orders", ORDERS_URL, "list", F_ORDERS], ["Inventory", INV_URL, "list", "sku:text, quantity:number"]];
const MORE = [["Status page", "https://status.example.com/api", "object", "status:text"], ["Archived orders", ORDERS_URL + "?archived=true", "list", F_ORDERS], ["First post", JP + "/posts/1", "object", "id:number, title:text, body:text"]];
const EP = (rows) => [["Name", "URL", "Shape", "Fields"]].concat(rows);
const ds = (label, sheets) => ({ label, sheets, http: HTTP });
const REPORT = [["Endpoint", "Result", "HTTP", "Records", "Problems", "Details"],
  ["Users", "Passed", 200, 5, 0, ""],
  ["Todos", "Passed", 200, 8, 0, ""],
  ["Orders", "Failed", 200, 3, 2, "Record 2: total is missing; Record 3: total should be number but is text"],
  ["Inventory", "Failed", 500, "", 1, "HTTP 500"]];
const LOG = "Checked 4 endpoint(s): 2 passed, 2 failed (3 problem(s)).";
const R_CHECK = { type: "sheetValues", sheet: "Validation Report", values: REPORT };
const V = (a1, value) => ({ type: "cell", sheet: "Validation Report", a1, value });
const setE = (a1, value) => ({ op: "setCell", sheet: "Endpoints", a1, value });
const MENU = ["Check endpoints→checkEndpoints"];
const EVENTS = { url: "https://api.example.com/v1/events", body: [{ id: 1, day: "2026-03-16" }, { id: 2, day: "16/03/2026" }], note: "fictional events API" };
const DATE_PATCH = [
  { file: "Code.gs", find: "  types: [\"number\", \"text\", \"boolean\", \"list\", \"object\", \"any\"],", replace: "  types: [\"number\", \"text\", \"boolean\", \"list\", \"object\", \"any\", \"date\"]," },
  { file: "Code.gs", find: "    if (f.type !== \"any\" && typeName(v) !== f.type)", replace: "    if (f.type === \"date\") {\n      if (typeof v !== \"string\" || !/^\\d{4}-\\d{2}-\\d{2}/.test(v)) problems.push(\"Record \" + n + \": \" + f.path + \" should be date but is \" + (typeof v === \"string\" ? \"text in another format\" : typeName(v)));\n      return;\n    }\n    if (f.type !== \"any\" && typeName(v) !== f.type)" },
];
const MIN_PATCH = [
  { file: "Code.gs", find: "    return { name, url, shape, fields: parseSchema(String(r[3]), where) };", replace: "    return { name, url, shape, fields: parseSchema(String(r[3]), where), minRecords: Number(r[4]) || 0 };" },
  { file: "Code.gs", find: "  if (!records.length) out.warnings.push(\"No records\");", replace: "  if (!records.length) out.warnings.push(\"No records\");\n  if (endpoint.minRecords && records.length < endpoint.minRecords) out.problems.push(\"Expected at least \" + endpoint.minRecords + \" records but got \" + records.length);" },
];
const TRACE = JSON.stringify([
  ["Endpoints", "4 rows with field rules", "rules parsed: id:number, total:number …"],
  ["fetchAll × 4", "Accept: application/json", "200, 200, 200, 500"],
  ["Users, Todos", "status, type, JSON, shape, fields", "Passed"],
  ["Orders", "record 2 has no total; record 3 has \"12.50\"", "Failed, 2 problems"],
  ["Inventory", "HTTP 500", "Failed, 1 problem"],
  ["Report and Error Log", "4 rows; 3 problems logged with the time", "2 passed, 2 failed"],
]);

export default {
  number: 67,
  difficulty: "Advanced",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 24,
  description: "A checker for the APIs your scripts depend on. For each endpoint in an Endpoints sheet it checks the status code, the content type, the JSON, the shape (a list or one object) and simple field rules such as id:number or total?:number. The Validation Report shows one row per endpoint with the number of records and the problems in words, and every problem is added to an Error Log with the time, so you can see when an API changed its behaviour.",
  problem: "Scripts that import API data break quietly: a field is renamed, a number arrives as text, the service returns a maintenance page. Days later someone notices wrong totals.",
  audience: "Developers and analysts who maintain integrations and want early warning when an API changes.",
  value: "One run tells you which APIs are healthy and exactly what is wrong with the others, and the log keeps the history.",
  preview: "With the sample data, Check endpoints checks two JSONPlaceholder endpoints and two fictional internal APIs. Users and Todos pass. Orders fails: record 2 has no total and record 3's total is the text \"12.50\". Inventory fails with HTTP 500. The Error Log gets three rows.",
  prerequisites: ["Projects 61 and 66 (UrlFetchApp, fetchAll).", "JavaScript types: typeof, Array.isArray()."],
  services: ["UrlFetchApp (fetchAll)", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Validate a response in layers: status, content type, JSON, shape, then fields.",
    "Describe expectations as simple field rules (path:type, optional with ?).",
    "Report every problem in words with the record number.",
    "Keep an append-only error log with timestamps.",
    "Distinguish problems (failures) from warnings such as an empty list.",
    "Keep a rule language small and checked so it cannot run code.",
  ],
  concepts: {
    js: [
      { name: "Layered checks", text: "Each layer returns early on failure, so the message names the first real cause." },
      { name: "typeName()", text: "One function maps values to the words used in rules: text, number, boolean, list, object." },
      { name: "Regular expression parsing", text: "/^([A-Za-z0-9_.]+)(\\?)?\\s*:\\s*([a-z]+)$/ reads one rule." },
      { name: "Result objects", text: "{ result, http, records, problems, warnings } for each endpoint." },
      { name: "slice() for limits", text: "At most maxProblemsPerEndpoint rows per endpoint in the log." },
    ],
    services: [
      { name: "UrlFetchApp.fetchAll(requests)", text: "All endpoints at once, with muteHttpExceptions in each request." },
      { name: "HTTPResponse.getHeaders()", text: "The Content-Type, in any letter case." },
    ],
    classes: [
      { name: "Endpoint", text: "{ name, url, shape, fields: [{ path, type, optional }] }." },
      { name: "Problem", text: "Text such as \"Record 3: total should be number but is text\"." },
    ],
    methods: [
      { name: "UrlFetchApp.fetchAll(requests)", returns: "HTTPResponse[]", params: "Object[]", text: "Sends the checks together.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
      { name: "HTTPResponse.getHeaders()", returns: "Object", params: "", text: "Response headers.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getHeaders()" },
      { name: "HTTPResponse.getResponseCode()", returns: "Integer", params: "", text: "First layer.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getResponseCode()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes the report and log rows.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Checking only the status code; a 200 can still carry an HTML page or the wrong shape.",
      "Stopping at the first bad record instead of listing them all (with a limit).",
      "Treating an empty list as an error when it may be normal (a warning is better).",
      "Letting typeof say \"object\" for lists and null.",
      "Overwriting the log instead of appending to it.",
    ],
    limitations: [
      "Field rules check presence and type, not values (ranges, formats); Exercise 3 adds dates.",
      "Large responses are checked in full; very large ones may hit size or time limits.",
      "The checker does not page through results.",
      "In the lesson every API answers from prepared responses; the orders, inventory and status APIs are fictional.",
    ],
  },
  requirements: [
    "Endpoints: Name | URL (https) | Shape (list or object) | Fields (path:type rules; ? marks optional), at most 15 rows, checked before any request.",
    "Layers: status 200, a JSON content type, valid JSON, the shape, then each record's fields.",
    "Validation Report: Endpoint, Result, HTTP, Records, Problems, Details (first three problems and warnings).",
    "Error Log: When | Endpoint | URL | Problem appended for every problem (at most 10 per endpoint).",
  ],
  entry: "checkEndpoints",
  functions: [
    { name: "checkEndpoints", label: "Check endpoints", file: "Code.gs" },
    { name: "onOpen", label: "Add the API Checks menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupEndpoints", label: "Create Endpoints", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Rules, layered checks, report and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Endpoints for JSONPlaceholder" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist (add your own APIs)", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Endpoints",
  outputSheet: "Validation Report",
  datasets: {
    sample: ds("Sample (2 practice endpoints and 2 fictional internal APIs)", { Endpoints: EP(ROWS) }),
    larger: ds("Larger (7 endpoints: an HTML page, an empty list and a single object)", { Endpoints: EP(ROWS.concat(MORE)) }),
    invalid: ds("Invalid (a field rule with an unknown type)", { Endpoints: EP([["Users", JP + "/users", "list", "id:integer, name:text"]]) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Validation Report after checkEndpoints", dataset: "sample", run: "checkEndpoints", table: REPORT, expect: [R_CHECK] },
    { label: "Execution log of checkEndpoints", dataset: "sample", run: "checkEndpoints", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Endpoints (Name | URL | Shape | Fields)", "Validation Report (rebuilt)", "Error Log (appended)"],
    values: [{ key: "maxEndpoints", value: "15", note: "VALIDATE: rows per run" }, { key: "maxProblemsPerEndpoint", value: "10", note: "VALIDATE: log rows per endpoint" }, { key: "types", value: "number, text, boolean, list, object, any", note: "VALIDATE: allowed rule types" }],
    scriptProperties: [],
    folderIds: [],
    api: "JSONPlaceholder for practice; replace or add your own APIs (and their addresses in urlFetchWhitelist).",
  },
  architecture: {
    stages: [
      { id: "rules", label: "Read endpoints and rules", kind: "data", highlight: "h1", input: "Endpoints", output: "[{ url, shape, fields }]", methods: ["Range.getValues()"], text: "Rules checked before any request.", errors: "unknown type integer" },
      { id: "fetch", label: "Fetch together", kind: "data", highlight: "h5", input: "Addresses", output: "Responses", methods: ["UrlFetchApp.fetchAll()"], text: "muteHttpExceptions per request.", errors: "" },
      { id: "layers", label: "Validate in layers", kind: "process", highlight: "h2", input: "One response", output: "Result and problems", methods: ["JSON.parse()"], text: "Status, type, JSON, shape, fields.", errors: "Not JSON (text/html)" },
      { id: "report", label: "Report and log", kind: "output", highlight: "h4", input: "Results", output: "Validation Report, Error Log", methods: ["Range.setValues()"], text: "Words, counts and times.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A tiny, checked rule language", file: "Code.gs", start: "function parseSchema(text, where) {", end: "    return { path: m[1], type: m[3], optional: !!m[2] };",
      explain: "Each rule is path:type, with ? after the path for optional fields. A regular expression reads the parts, and the type must be one of VALIDATE.types. Mistakes are reported with the row number before any request.",
      why: "People can maintain rules in a sheet without touching code, and the checker never runs text from cells.",
      input: "id:integer", output: "Endpoints row 2: unknown type integer. Use one of: …",
      methods: ["String.prototype.match()"], concepts: ["schemas", "safe configuration"],
      risks: "A richer language (ranges, patterns) needs more tests; keep it small.",
      modify: "Add a date type (Exercise 3)." },
    { id: "h2", title: "Layers, cheapest first", file: "Code.gs", start: "function validateResponse(code, contentType, text, endpoint) {", end: "  records.forEach((rec, i) => validateRecord(rec, endpoint.fields, i + 1).forEach(p => out.problems.push(p)));",
      explain: "The status code is checked first, then the Content-Type, then whether the text is JSON, then the shape. Each failed layer returns at once with one clear problem. Only a well-formed list or object goes on to the record checks. An empty list is a warning, not a failure.",
      why: "A 500 or an HTML page would otherwise produce dozens of confusing field problems.",
      input: "500 Internal Server Error", output: "Failed: HTTP 500",
      methods: ["JSON.parse()", "Array.isArray()"], concepts: ["layered validation"],
      risks: "Some APIs send JSON with an unusual Content-Type; a missing header is allowed.",
      modify: "Accept 204 No Content as passed with a warning." },
    { id: "h3", title: "Record problems in words", file: "Code.gs", start: "function validateRecord(rec, fields, n) {", end: "    if (f.type !== \"any\" && typeName(v) !== f.type) problems.push(\"Record \" + n + \": \" + f.path + \" should be \" + f.type + \" but is \" + typeName(v));",
      explain: "Every rule is checked on every record. Missing or null values are problems unless the rule is optional. Otherwise the value's type name must match. The record number (from 1) makes the problem easy to find.",
      why: "\"Record 3: total should be number but is text\" tells the API owner exactly what to fix.",
      input: "{ id: 103, total: \"12.50\" }", output: "Record 3: total should be number but is text",
      methods: ["Array.prototype.forEach()"], concepts: ["type checking"],
      risks: "typeof says object for null and lists; typeName() fixes that.",
      modify: "Check a minimum record count (Exercise 5)." },
    { id: "h4", title: "An append-only error log", file: "Code.gs", start: "function logProblems_(ss, results) {", end: "  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 4).setValues(rows);",
      explain: "Every problem becomes a row with the time, the endpoint, its address and the problem, below the existing rows. The report is rebuilt each time; the log only grows. At most maxProblemsPerEndpoint rows per endpoint keep one broken API from flooding the sheet.",
      why: "The log answers \"when did this start?\", which the latest report cannot.",
      input: "3 problems", output: "3 new log rows",
      methods: ["Sheet.getLastRow()", "Range.setValues()"], concepts: ["audit log"],
      risks: "Writing at getLastRow() instead of getLastRow() + 1 overwrites the last row (Investigation 3).",
      modify: "Archive log rows older than 90 days." },
    { id: "h5", title: "All endpoints at once", file: "Code.gs", start: "function checkEndpoints() {", end: "  logProblems_(ss, results);",
      explain: "All endpoints are requested together with fetchAll(); each request object sets muteHttpExceptions and asks for JSON. Response i belongs to endpoint i. Then the report is rebuilt and the problems are logged.",
      why: "A health check should finish quickly and check everything, even when some services are down.",
      input: "4 endpoints", output: "2 passed, 2 failed (3 problems)",
      methods: ["UrlFetchApp.fetchAll()"], concepts: ["batching", "health checks"],
      risks: "Checking very often costs requests; once an hour or once a day is usually enough.",
      modify: "Run it on a trigger and email the owner when something fails (Project 70 builds a platform)." },
  ],
  buildSteps: [
    { title: "Look at the rules", action: "Open Endpoints and the Requests tab.", control: "Data tab", data: "Four endpoints with field rules.", expected: "Which type must total have?", explain: "number", checkpoint: { label: "Endpoints are loaded", noCode: true, expect: [{ type: "cell", sheet: "Endpoints", a1: "D4", value: F_ORDERS }] } },
    { title: "Record checks", action: "Write validateRecord(). Click Check Step: it checks the three endpoints that answer 200.", control: "Check Step", code: STAGE2, expected: "Orders fails with two problems.", explain: "Missing fields and wrong types.", checkpoint: { label: "Records are checked", cases: [{ dataset: "sample", ops: [setE("A5", ""), setE("B5", "")], run: "checkEndpoints", expect: [V("B2", "Passed"), V("F4", "Record 2: total is missing; Record 3: total should be number but is text")] }] } },
    { title: "Layers", action: "Finish validateResponse(). Click Check Step: it includes the endpoint that answers 500.", control: "Check Step", code: STAGE3, expected: "Inventory fails with HTTP 500.", explain: "Status first.", checkpoint: { label: "The report is right", cases: [{ dataset: "sample", run: "checkEndpoints", expect: [R_CHECK, { type: "log", equals: LOG }] }] } },
    { title: "The error log", action: "Write logProblems_(). Click Check Step: it checks twice.", control: "Check Step", code: "@solution", expected: "Header + 6 rows.", explain: "Append, never overwrite.", checkpoint: { label: "The log grows", cases: [{ dataset: "sample", runs: ["checkEndpoints", "checkEndpoints"], expect: [{ type: "rowCount", sheet: "Error Log", rows: 7 }, { type: "cell", sheet: "Error Log", a1: "D4", value: "HTTP 500" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "An optional total", start: "sample", predict: { question: "The rule becomes total?:number. How many problems does Orders have?", choices: ["1", "2", "0"], answer: "1" }, change: "Set Endpoints!D4 to id:number, customer:text, total?:number, paid:boolean.", ops: [setE("D4", "id:number, customer:text, total?:number, paid:boolean")], run: "checkEndpoints", expected: "E4 is 1: the missing total is allowed, the text total is not.", expect: [V("E4", 1)], explain: "Optional means may be missing, not may be any type." },
    { id: "e2", title: "A wrong expectation", start: "sample", predict: { question: "The rule says completed:text. How many problems does Todos have?", choices: ["8", "1", "0"], answer: "8" }, change: "Set Endpoints!D3 to id:number, title:text, completed:text.", ops: [setE("D3", "id:number, title:text, completed:text")], run: "checkEndpoints", expected: "E3 is 8 and Details ends with … and 5 more.", expect: [V("E3", 8), V("B3", "Failed")], explain: "A checker is only as right as its rules." },
    { id: "e3", title: "A maintenance page", start: "sample", predict: { question: "/users answers 200 with an HTML page. What does Details say?", choices: ["Not JSON (text/html)", "HTTP 200", "Record 1: id is missing"], answer: "Not JSON (text/html)" }, change: "Make the prepared /users response an HTML page.", ops: [{ op: "setFixture", url: JP + "/users", set: { body: "<html>Back soon</html>", contentType: "text/html" } }], run: "checkEndpoints", expected: "F2 is Not JSON (text/html).", expect: [V("F2", "Not JSON (text/html)"), V("B2", "Failed")], explain: "A 200 is not proof of data." },
    { id: "e4", title: "Fewer log rows", start: "sample", predict: { question: "maxProblemsPerEndpoint becomes 1. How many rows does Error Log have, with the header?", choices: ["3", "4", "2"], answer: "3" }, change: "Change VALIDATE.maxProblemsPerEndpoint to 1.", patches: [{ file: "Code.gs", find: "  maxProblemsPerEndpoint: 10,", replace: "  maxProblemsPerEndpoint: 1," }], run: "checkEndpoints", expected: "One row for Orders, one for Inventory.", expect: [{ type: "rowCount", sheet: "Error Log", rows: 3 }], explain: "The report still counts every problem." },
    { id: "e5", title: "The wrong shape", start: "sample", predict: { question: "Users' Shape becomes object. What happens?", choices: ["Failed: Expected an object but got list", "Passed", "HTTP 400"], answer: "Failed: Expected an object but got list" }, change: "Set Endpoints!C2 to object.", ops: [setE("C2", "object")], run: "checkEndpoints", expected: "F2 is Expected an object but got list.", expect: [V("F2", "Expected an object but got list")], explain: "Shape is checked before fields." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the report", objective: "Connect problems to records.", instructions: "Check the endpoints, open Validation Report and the Requests tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the Problems column.", "Read Orders' details.", "Look at the Code tab."], verify: { answers: [{ q: "How many problems are found in total?", accept: ["3", "three"] }, { q: "Which Orders record has no total?", accept: ["2", "record 2", "Record 2"] }, { q: "Which function checks the fields of one record?", accept: ["validateRecord", "validateRecord()"] }] }, solution: { text: "3; record 2; validateRecord." }, explanation: "Words, numbers and places." },
    { id: "x2", kind: "modify", title: "Shorter details", objective: "Change how much is shown.", instructions: "Show only the first problem in Details (and how many more).", starter: { dataset: "sample", code: "solution" }, expected: "Orders: Record 2: total is missing; … and 1 more", hints: ["Look at writeReport_().", "summarize(…, 3).", "1."], verify: { cases: [{ dataset: "sample", run: "checkEndpoints", expect: [V("F4", "Record 2: total is missing; … and 1 more")] }] }, solution: { patches: [{ file: "Code.gs", find: "summarize(r.problems.concat(r.warnings), 3)", replace: "summarize(r.problems.concat(r.warnings), 1)" }] }, explanation: "The log keeps the full list." },
    { id: "x3", kind: "build", title: "A date type", objective: "Extend the rule language.", instructions: "Add a date type: text that starts with yyyy-MM-dd. Anything else gives \"Record n: path should be date but is text in another format\" (or the type name for non-text). An Events endpoint is prepared for Verify.", starter: { dataset: "sample", code: "solution" }, expected: "Events fails: Record 2: day should be date but is text in another format", hints: ["Add date to VALIDATE.types.", "Handle it before the general type check.", "/^\\d{4}-\\d{2}-\\d{2}/.test(v)."], verify: { cases: [{ dataset: "sample", ops: [setE("A6", "Events"), setE("B6", EVENTS.url), setE("C6", "list"), setE("D6", "id:number, day:date"), { op: "addFixture", fixture: EVENTS }], run: "checkEndpoints", expect: [V("F6", "Record 2: day should be date but is text in another format")] }, { dataset: "sample", run: "checkEndpoints", expect: [R_CHECK] }] }, solution: { patches: DATE_PATCH }, explanation: "A small language grows one checked type at a time." },
    { id: "x4", kind: "test", title: "Test lists", objective: "Protect typeName() with a test.", instructions: "Add a test: a field rule tags:list passes for { tags: [1] }. Verify runs your tests on the real code and on a version where lists are called objects.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["validateRecord({ tags: [1] }, parseSchema(\"tags:list\"), 1).", "Expect [].", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (Array.isArray(v)) return \"list\";\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch lists reported as objects" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"optional fields may be missing\"", replace: "    test_(\"a list field passes a list rule\", () => {\n      assertEqual_(validateRecord({ tags: [1] }, parseSchema(\"tags:list\"), 1), []);\n    }),\n    test_(\"optional fields may be missing\"" }] }, explanation: "typeof [] is object; that is the trap." },
    { id: "x5", kind: "extend", title: "A minimum count", objective: "Check the size of the response.", instructions: "Support an optional fifth column, Min records. When there are fewer records, add the problem \"Expected at least N records but got M\" (before the record problems).", starter: { dataset: "sample", code: "solution" }, expected: "Users with Min records 10 fails.", hints: ["Read r[4] in readEndpoints().", "Check after counting records.", "Push the problem before forEach."], verify: { cases: [{ dataset: "sample", ops: [setE("E1", "Min records"), setE("E2", 10)], run: "checkEndpoints", expect: [V("F2", "Expected at least 10 records but got 5"), V("B2", "Failed")] }, { dataset: "sample", run: "checkEndpoints", expect: [R_CHECK] }] }, solution: { patches: MIN_PATCH }, explanation: "A suddenly short list is often the first sign of trouble." },
  ],
  investigations: [
    { id: "d1", title: "Integer is not a type", scenario: "A developer wrote the Users rules from habit. The check stops before sending anything.", start: "invalid", expected: "Users passes", actual: "Error: Endpoints row 2: unknown type integer. Use one of: number, text, boolean, list, object, any.", symptoms: ["No requests in the Requests tab", "The message lists the allowed types", "Only one rule is wrong"], objective: "Find and fix the rule.", hints: ["Read the message.", "Which type covers whole numbers in JSON?", "JSON has one number type."], cause: { question: "What is the cause?", options: ["JSON has one number type; the rule language calls it number, not integer", "The API is down", "The URL is wrong", "Shape should be object"], answer: 0 }, fix: { solution: false, ops: [setE("D2", "id:number, name:text")] }, verify: { cases: [{ useCurrentState: true, run: "checkEndpoints", expect: [V("B2", "Passed")] }] }, explanation: "The rule language matches JSON's types.", prevention: "Copy rules from Setup.gs or the lesson." },
    { id: "d2", title: "Everything fails", scenario: "After someone tidied typeName(), every endpoint fails with problems like \"name should be text but is string\".", start: "sample", patches: [{ file: "Code.gs", find: "  if (typeof v === \"string\") return \"text\";\n", replace: "" }], expected: "Users and Todos pass", actual: "Every text field: should be text but is string", symptoms: ["Even healthy APIs fail", "Numbers and booleans are fine", "The word string never appears in the rules"], objective: "Find why every text field fails.", hints: ["Compare the rule word with the reported type.", "What does typeof return for text?", "Look at typeName()."], cause: { question: "What is the cause?", options: ["typeName() no longer turns \"string\" into \"text\", so it never matches the rule word", "The APIs changed", "parseSchema() is wrong", "fetchAll() failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "checkEndpoints", expect: [V("B2", "Passed"), V("B3", "Passed")] }] }, explanation: "When everything fails at once, suspect the checker before the services.", prevention: "Keep a test with a passing text field." },
    { id: "d3", title: "The log lost its header", scenario: "After a change to logProblems_(), the Error Log's first row is a problem instead of the header, and each run seems to lose a row.", start: "sample", patches: [{ file: "Code.gs", find: "  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 4).setValues(rows);", replace: "  sh.getRange(sh.getLastRow(), 1, rows.length, 4).setValues(rows);" }], expected: "Header + 6 rows after two runs", actual: "No header; 5 rows after two runs", symptoms: ["A1 is a date", "Rows are overwritten", "The report is fine"], objective: "Find why rows are overwritten.", hints: ["Run Check endpoints twice.", "Where does the new block start?", "getLastRow() is the last used row, not the next empty one."], cause: { question: "What is the cause?", options: ["Writing starts at getLastRow() instead of getLastRow() + 1, so the last existing row is overwritten", "The log is cleared", "maxProblemsPerEndpoint is too small", "fetchAll() ran twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["checkEndpoints", "checkEndpoints"], expect: [{ type: "rowCount", sheet: "Error Log", rows: 7 }, { type: "cell", sheet: "Error Log", a1: "A1", value: "When" }] }] }, explanation: "Off-by-one errors are silent until you look at the data.", prevention: "Keep the run-twice check." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the status code checked before the fields?", options: ["An error response would produce many misleading field problems", "Fields are slower", "Sheets requires it", "It saves memory"], answer: 0, explain: "Layers, cheapest first.", misconception: "One clear cause beats twenty symptoms.", codeRef: "h2", concept: "Layers" },
    { id: "q2", category: "concept", type: "mc", q: "Why is an empty list a warning instead of a failure?", options: ["Empty can be normal (no archived orders); people decide", "Empty lists are invalid JSON", "Warnings are faster", "It cannot be detected"], answer: 0, explain: "Context matters.", misconception: "Not every surprise is an error.", codeRef: "h2", concept: "Warnings" },
    { id: "q3", category: "method", type: "mc", q: "What does typeof [] return in JavaScript?", options: ["\"object\"", "\"list\"", "\"array\"", "\"undefined\""], answer: 0, explain: "Use Array.isArray().", misconception: "typeof cannot tell lists from objects.", codeRef: "h3", concept: "Types" },
    { id: "q4", category: "method", type: "mc", q: "Which call checks many endpoints with one call?", options: ["UrlFetchApp.fetchAll(requests)", "UrlFetchApp.fetchMany()", "UrlFetchApp.batch()", "Promise.all()"], answer: 0, explain: "fetchAll.", misconception: "Promise.all with fetch is browser code.", codeRef: "h5", concept: "fetchAll" },
    { id: "q5", category: "prediction", type: "predict", q: "validateRecord({ id: 1 }, parseSchema(\"id:number, note?:text\"), 4) returns what?", answer: "[] (no problems)", accept: ["[]", "no problems", "an empty list"], explain: "note is optional.", misconception: "Optional fields may be missing.", codeRef: "h3", concept: "Optional" },
    { id: "q6", category: "prediction", type: "predict", q: "summarize([\"a\", \"b\"], 1) returns what?", answer: "a; … and 1 more", accept: ["a; … and 1 more", "a; ... and 1 more"], explain: "First, then a count.", misconception: "Nothing is lost; the log has all.", codeRef: "h4", concept: "Summaries" },
    { id: "q7", category: "debugging", type: "mc", q: "Every endpoint suddenly fails with the same kind of problem. What do you check first?", options: ["The checker's own code or rules", "Every API's documentation", "The network", "The menu"], answer: 0, explain: "Common cause.", misconception: "Unlikely that all services broke at once.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are the rules a small language in a sheet rather than JavaScript in cells?", options: ["Rules are checked and cannot run code, and non-developers can maintain them", "JavaScript is slower", "Sheets cannot hold code", "fetchAll() needs it"], answer: 0, explain: "Safe configuration.", misconception: "Never eval cell text.", codeRef: "h1", concept: "Safety" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the rule that makes total optional: total____:number", answer: "?", accept: ["?"], explain: "The question mark after the path.", misconception: "Not before the type.", codeRef: "h1", concept: "Rules" },
    { id: "q10", category: "transfer", type: "short", q: "Which API does your work depend on, and which three rules would protect you?", answer: "For example an orders API: id:number, total:number, status:text; or a CRM: email:text, owner?:text.", rubric: ["Names an API", "Writes rules", "Explains a failure it would catch"], explain: "Same checker.", misconception: "Start small.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "API response validator", focus: "how responses are validated in layers and how the rule language stays small and safe",
    planVars: { API: "the APIs my scripts depend on" },
    planTask: "I want a Google Apps Script that checks {{API}}: status, content type, JSON, shape and field rules from a sheet, writing a report and an append-only error log.",
    modifyVars: { FEATURES: "A date type; a minimum record count; an hourly trigger with an email on failure" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the layers, the checked rule language and the log limit.",
    modifyTitle: "Grow the validator", modifyWhen: "When several scripts depend on the same APIs.",
    symptom: "Every endpoint fails with the same kind of type problem",
    constraints: "UrlFetchApp.fetchAll() with muteHttpExceptions; rules are path:type only (never code); append-only log with limits; no keys in code or cells; urlFetchWhitelist",
  }),
  tests: [
    { id: "t1", name: "The report is right", kind: "local", dataset: "sample", run: "checkEndpoints", expect: [R_CHECK, { type: "log", equals: LOG }], explain: "Two pass, two fail." },
    { id: "t2", name: "Four requests asking for JSON", kind: "local", dataset: "sample", run: "checkEndpoints", expect: [{ type: "requestCount", count: 4 }, { type: "request", urlIncludes: "/v1/orders", header: "Accept" }], explain: "One fetchAll." },
    { id: "t3", name: "Problems are logged", kind: "local", dataset: "sample", run: "checkEndpoints", expect: [{ type: "sheetValues", sheet: "Error Log", range: "B1:D4", values: [["Endpoint", "URL", "Problem"], ["Orders", ORDERS_URL, "Record 2: total is missing"], ["Orders", ORDERS_URL, "Record 3: total should be number but is text"], ["Inventory", INV_URL, "HTTP 500"]] }], explain: "One row per problem." },
    { id: "t4", name: "A bad rule stops before any request", kind: "local", dataset: "invalid", run: "checkEndpoints", expect: [{ type: "throws", message: "unknown type integer" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "Larger: HTML, an empty list and an object", kind: "local", dataset: "larger", run: "checkEndpoints", expect: [V("F6", "Not JSON (text/html)"), V("B7", "Passed"), V("F7", "No records"), V("B8", "Passed"), V("D8", 1), { type: "log", equals: "Checked 7 endpoint(s): 4 passed, 3 failed (4 problem(s))." }], explain: "Every layer." },
    { id: "t6", name: "A healthy run logs nothing", kind: "local", dataset: "sample", ops: [setE("A4", ""), setE("B4", ""), setE("A5", ""), setE("B5", "")], run: "checkEndpoints", expect: [{ type: "sheetExists", sheet: "Error Log", not: true }, { type: "log", equals: "Checked 2 endpoint(s): 2 passed, 0 failed (0 problem(s))." }], explain: "No noise." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupEndpoints", "setupEndpoints", "onOpen"], expect: [{ type: "menu", name: "API Checks", items: MENU }, { type: "rowCount", sheet: "Endpoints", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real API: JSONPlaceholder", kind: "manual", manual: "In a test spreadsheet run setupEndpoints and checkEndpoints, and allow access. All three practice endpoints pass. Change one rule to a wrong type and check again: the report and the Error Log show the problem.", explain: "Checked against the real API." },
  ],
  extension: {
    title: "Alert the owner",
    brief: "Add an Owner column and an hourly trigger. When an endpoint changes from Passed to Failed, create a Gmail draft to its owner with the problems (do not send automatically).",
    requirements: ["Only on a change of result, not every hour.", "Remember the last result in Script Properties.", "One trigger only."],
    acceptance: ["A new failure creates one draft.", "A continuing failure creates no new draft.", "All existing tests pass."],
    hints: ["PropertiesService.getScriptProperties().", "Key: result:<name>.", "GmailApp.createDraft()."],
  },
  reflection: ["Which API change has hurt you before?", "What would you check first?", "Who should be told, and how fast?", "Which problems are normal for your data?", "How often should the check run?"],
  reliability: {
    runTwice: "The report is rebuilt each run; the Error Log gets new rows for problems that are still there, with the time of each run.",
    missingData: "Rules are checked before any request; missing fields are problems unless marked optional; empty lists are warnings.",
    serviceFails: "Every endpoint is checked independently; an error code or a non-JSON answer is a reported problem, not a crash.",
    permissions: "The current spreadsheet and external requests; add your APIs to urlFetchWhitelist.",
    resources: "Rewrites Validation Report and appends to Error Log. Sends only GET requests; no spreadsheet data.",
    recovery: "Fix the rule or wait for the API, then check again; the log keeps the history.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupEndpoints() once: it creates three JSONPlaceholder checks. Add your own APIs as new rows.",
    run: "checkEndpoints (or API Checks → Check endpoints after reloading).",
    verify: "Validation Report shows three passed endpoints.",
    troubleshoot: [{ problem: "Endpoints row N: unknown type …", fix: "Use number, text, boolean, list, object or any." }],
    reset: "Delete the Validation Report, Error Log and Endpoints sheets.",
    apis: [{ name: "JSONPlaceholder (practice)", docs: "https://jsonplaceholder.typicode.com/guide", endpoint: JP + "/users", terms: "A free fake REST API for testing and learning; data is fictional." }],
  }),
  recording: {
    hook: "In this lesson we'll check that the APIs our scripts depend on still answer the way we expect, and log every problem with Apps Script.",
    objectives: ["Layered validation", "Field rules", "Problems in words", "An append-only log"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Quiet breakage.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Rules", show: "Endpoints.", click: "Run tab → Endpoints", type: "", highlight: "h1", explain: "path:type.", expected: "Four rows.", action: { tab: "run", sheet: "Endpoints" } },
      { title: "Check", show: "Run tab.", click: "Function menu → Check endpoints → Run", type: "", highlight: "h5", explain: "Two pass, two fail.", expected: "Validation Report.", action: { tab: "run", run: "checkEndpoints", sheet: "Validation Report" } },
      { title: "Layers", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Cheapest first.", expected: "validateResponse highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Records", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Record 3: total should be number.", expected: "validateRecord highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "The log", show: "Error Log.", click: "Run tab → Error Log", type: "", highlight: "h4", explain: "Times and problems.", expected: "Three rows.", action: { tab: "run", sheet: "Error Log" } },
      { title: "Maintenance page", show: "Experiment 3.", click: "Experiments → A maintenance page", type: "", highlight: "h2", explain: "200 is not data.", expected: "Not JSON.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Everything fails", type: "", highlight: "h3", explain: "Suspect the checker.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the validator", type: "", highlight: "", explain: "Dates and alerts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We catch API changes early now. Next, we'll cache responses so we call APIs less often.",
    optional: "Show the larger dataset: HTML, empty and object endpoints.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupEndpoints and checkEndpoints, and allow access.", "Break a rule on purpose and check again."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Validate API Responses and Log Errors in Google Sheets",
    alt: "API Health Checks with Apps Script: Status, JSON, Shape and Field Rules",
    thumbnail: "A report with green Passed and red Failed rows, text \"Is the API OK?\".",
    chapters: ["Quiet breakage", "Layers", "A rule language", "Records in words", "Warnings vs failures", "fetchAll", "The error log", "Debug a checker bug", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp.fetchAll", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
    { label: "HTTPResponse", url: "https://developers.google.com/apps-script/reference/url-fetch/http-response" },
    { label: "Sheet.getLastRow", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow()" },
    { label: "JSONPlaceholder guide", url: "https://jsonplaceholder.typicode.com/guide" },
  ],
  glossary: [
    ["Validation", "Checking that data has the shape and types you expect."],
    ["Schema", "A description of expected fields and their types."],
    ["Health check", "A regular test that a service still works."],
    ["Content-Type", "The response header that says what kind of data was sent."],
    ["Append-only log", "A record that only grows, so history is never lost."],
    ["Off-by-one error", "A mistake of exactly one position, such as writing one row too high."],
  ],
};
