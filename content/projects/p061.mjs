// Project 61 — External API Data Importer. Authored lesson content.
// Source code lives in collections/07-external-apis/project-061-external-api-data-importer/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { JP, USERS, MORE_USERS, fixture } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-061-external-api-data-importer/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s61.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { fetchJson_: S.fetchJson_, recordsAt: S.recordsAt });
const STAGE3 = stubFunctions(SRC, { recordsAt: S.recordsAt });

const URL_USERS = JP + "/users";
const SET = (url, cols, extra) => [["Setting", "Value"], ["Source URL", url], ["Target Sheet", "Users"], ["Columns", cols], ["Records Path", ""]].concat(extra || []);
const COLS = "id, name, email, address.city, company.name";
const HTTP = [fixture(URL_USERS, USERS, { note: "JSONPlaceholder /users (sample values)" })];
const ds = (label, sheets, http) => ({ label, sheets, http });
const USERS_TABLE = [["id", "name", "email", "address.city", "company.name"],
  [1, "Ana Silva", "ana@example.com", "Toronto", "Northwind Studio"],
  [2, "Ben Okafor", "ben@example.org", "Ottawa", "Contoso Supplies"],
  [3, "Keiko Tanaka", "keiko@example.net", "Montreal", "Fabrikam Labs"],
  [4, "Dana Roy", "dana@example.com", "Halifax", "Northwind Studio"],
  [5, "Omar Haddad", "omar@example.org", "Calgary", "Tailspin Toys"]];
const LOG = "Imported 5 record(s) from " + URL_USERS + " into Users (5 columns).";
const TABLE_CHECK = { type: "sheetValues", sheet: "Users", values: USERS_TABLE };
const setS = (a1, value) => ({ op: "setCell", sheet: "Import Settings", a1, value });
const U = (a1, value) => ({ type: "cell", sheet: "Users", a1, value });
const MENU = ["Import data now→importData"];
const COMPANY_FN = `/** Logs how many imported records belong to each company, in order of first appearance. */
function companyCounts() {
  const values = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users").getDataRange().getValues();
  const col = values[0].indexOf("company.name");
  if (col < 0) throw new Error("Users has no company.name column.");
  const counts = {};
  values.slice(1).forEach(r => { const c = String(r[col]) || "(none)"; counts[c] = (counts[c] || 0) + 1; });
  const text = "Companies: " + Object.keys(counts).map(c => c + " " + counts[c]).join(", ");
  console.log(text);
  return counts;
}`;
const SORT_PATCH = [
  { file: "Code.gs", find: "  return { url, sheet, columns, recordsPath: map[\"Records Path\"] || \"\" };", replace: "  return { url, sheet, columns, recordsPath: map[\"Records Path\"] || \"\", sortBy: map[\"Sort By\"] || \"\" };" },
  { file: "Code.gs", find: "  const records = recordsAt(data, settings.recordsPath);", replace: "  const records = recordsAt(data, settings.recordsPath).slice();\n  if (settings.sortBy) records.sort((a, b) => String(getPath(a, settings.sortBy)).localeCompare(String(getPath(b, settings.sortBy))));" },
];
const TRACE = JSON.stringify([
  ["Import Settings", "Source URL, Target Sheet, Columns", "checked: https, a sheet name, 5 columns"],
  ["UrlFetchApp.fetch", "GET /users with Accept: application/json", "200, a JSON list of 5 users"],
  ["recordsAt", "Records Path empty", "the list itself"],
  ["Ana Silva", "address.city, company.name", "Toronto, Northwind Studio"],
  ["Users sheet", "cleared and rewritten", "header + 5 rows"],
  ["Import Log", "one row per import", "when, URL, sheet, 5 records"],
]);

export default {
  number: 61,
  difficulty: "Intermediate",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "An importer that calls a documented JSON API with UrlFetchApp and turns the list of records it returns into a sheet. A settings sheet names the address, the target sheet and the columns; nested fields are written as dotted paths such as address.city. The importer checks the response code and the JSON before it touches the sheet, and logs every import. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.",
  problem: "Someone copies data from a web service into a spreadsheet by hand every week: open the page, copy, paste, fix the columns. It is slow, mistakes creep in, and nobody knows when the sheet was last refreshed.",
  audience: "Analysts, operations staff and teachers who want public or internal API data in a Google Sheet.",
  value: "One click (or later a trigger) refreshes the sheet with exactly the columns you chose, and the log shows when and from where.",
  preview: "With the sample data the settings point at JSONPlaceholder's /users list. Import data now fetches five fictional users and writes id, name, email, city and company name into a Users sheet, then adds a row to the Import Log. If the API answers anything other than 200, or the text is not JSON, the import stops with a clear message and the existing sheet is left alone.",
  prerequisites: ["Project 01 (reading and writing ranges).", "Objects and arrays in JavaScript (Project 05).", "What a URL, a request and a response are (covered in the walkthrough)."],
  services: ["UrlFetchApp", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Call a documented HTTP API with UrlFetchApp.fetch() and read the response code and text.",
    "Use muteHttpExceptions to handle unsuccessful responses yourself.",
    "Parse JSON safely and refuse responses that are not what you expect.",
    "Turn a list of nested objects into rows with dotted paths.",
    "Keep the address and the columns in a settings sheet instead of in code.",
    "Restrict where a script may connect with the urlFetchWhitelist manifest setting.",
  ],
  concepts: {
    js: [
      { name: "JSON.parse()", text: "Turns the response text into objects and arrays; throws on text that is not JSON." },
      { name: "reduce() over a path", text: "\"address.city\".split(\".\") walks one property at a time." },
      { name: "try … catch", text: "Turns a parse error into a message people understand." },
      { name: "Array.isArray()", text: "Checks that the response really is a list before mapping it." },
      { name: "typeof", text: "Objects and lists left in a cell are written as JSON text." },
    ],
    services: [
      { name: "UrlFetchApp.fetch(url, params)", text: "Sends an HTTP request from Google's servers and returns an HTTPResponse." },
      { name: "HTTPResponse", text: "getResponseCode() and getContentText() are the two parts you need most." },
      { name: "muteHttpExceptions", text: "With true, a 404 or 500 is returned instead of thrown, so your code decides what to do." },
    ],
    classes: [
      { name: "Import Settings", text: "Source URL, Target Sheet, Columns (comma-separated paths), Records Path." },
      { name: "Record", text: "One object of the API's list, for example { id, name, email, address: { city }, company: { name } }." },
    ],
    methods: [
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Makes the request. params can set method, headers, payload and muteHttpExceptions.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
      { name: "HTTPResponse.getResponseCode()", returns: "Integer", params: "", text: "200 means OK; 4xx and 5xx are errors.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getResponseCode()" },
      { name: "HTTPResponse.getContentText()", returns: "String", params: "", text: "The body as text, ready for JSON.parse().", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getContentText()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes the whole table in one call.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Sheet.clearContents()", returns: "Sheet", params: "", text: "Removes the previous import, keeping formatting.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
    ],
    mistakes: [
      "Calling JSON.parse() without checking the response code, so an error page becomes a confusing parse error.",
      "Clearing the sheet before the fetch, so a failed request leaves it empty.",
      "Writing a nested object into a cell so the cell shows the useless text “object Object” in brackets.",
      "Hard-coding the address and columns in the code.",
      "Putting an API key in a cell or in the code (Project 70 keeps keys in Script Properties).",
    ],
    limitations: [
      "Imports one list per run; paging through very long lists is covered in Project 69.",
      "Values are written as the API returns them; dates stay text.",
      "UrlFetchApp has daily quotas and a response size limit; check the Apps Script quotas page.",
      "In the lesson the API answers from prepared responses; the real API's data differs.",
    ],
  },
  requirements: [
    "Import Settings: Source URL (https only), Target Sheet (not the settings or log sheet), Columns (comma-separated dotted paths), Records Path (optional).",
    "importData(): fetch with muteHttpExceptions, stop on a code other than 200 or text that is not JSON, then rebuild the target sheet.",
    "Nested fields with dotted paths; missing values as empty cells; objects and lists as JSON text.",
    "Import Log: When, Source URL, Target Sheet, Records for every successful import.",
  ],
  entry: "importData",
  functions: [
    { name: "importData", label: "Import data now", file: "Code.gs" },
    { name: "onOpen", label: "Add the Import menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupImport", label: "Create Import Settings", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Settings, the request, JSON checks and the table" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for settings, paths and the table (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Import Settings for JSONPlaceholder /users" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Import Settings",
  outputSheet: "Users",
  datasets: {
    sample: ds("Sample (JSONPlaceholder /users, 5 records)", { "Import Settings": SET(URL_USERS, COLS) }, HTTP),
    larger: ds("Larger (8 records; one has no company or website; more columns)", { "Import Settings": SET(URL_USERS, COLS + ", website, address.geo") }, [fixture(URL_USERS, USERS.concat(MORE_USERS), { note: "JSONPlaceholder /users (sample values, 8 records)" })]),
    invalid: ds("Invalid (a mistyped address: the API answers 404)", { "Import Settings": SET(JP + "/userz", COLS) }, HTTP.concat([fixture(JP + "/userz", {}, { status: 404, note: "unknown resource" })])),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Users after importData", dataset: "sample", run: "importData", table: USERS_TABLE, expect: [TABLE_CHECK] },
    { label: "Execution log of importData", dataset: "sample", run: "importData", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Import Settings (Setting | Value)", "Users (rebuilt by every import)", "Import Log (one row per import)"],
    values: [{ key: "maxRecords", value: "500", note: "IMPORT: the most rows written" }, { key: "Columns", value: COLS, note: "dotted paths into each record" }, { key: "Records Path", value: "(empty)", note: "set it when the list is inside an object, for example data.items" }],
    scriptProperties: [],
    folderIds: [{ key: "Source URL", note: "Import Settings; an https address from the API's documentation" }],
    api: "JSONPlaceholder (https://jsonplaceholder.typicode.com/guide): a free fake REST API for learning; no key; its data is fictional and writes are not stored.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Read the settings", kind: "data", highlight: "h1", input: "Import Settings", output: "{ url, sheet, columns }", methods: ["Range.getValues()"], text: "Checked before any request.", errors: "Source URL must start with https://" },
      { id: "fetch", label: "Request and check", kind: "data", highlight: "h2", input: "Source URL", output: "Parsed JSON", methods: ["UrlFetchApp.fetch()", "getResponseCode()", "getContentText()"], text: "Only a 200 with valid JSON continues.", errors: "The API answered 404 …" },
      { id: "shape", label: "Records to rows", kind: "process", highlight: "h3", input: "List of objects", output: "Table", methods: ["JSON.parse()"], text: "Dotted paths, empty cells for missing values.", errors: "Expected a list of records" },
      { id: "write", label: "Write and log", kind: "output", highlight: "h5", input: "Table", output: "Users and Import Log", methods: ["Range.setValues()", "Sheet.appendRow()"], text: "The sheet is replaced only after a good response.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Settings checked first", file: "Code.gs", start: "function readSettings(values) {", end: "  return { url, sheet, columns, recordsPath: map[\"Records Path\"] || \"\" };",
      explain: "The settings rows become an object. The address must start with https://, the target sheet must not be the settings or log sheet, and at least one column must be listed. Columns are trimmed, and empty entries from a trailing comma are dropped.",
      why: "Checking settings before the request means a typo never costs a call to the API, and the message names the setting to fix.",
      input: "Columns \" id, name ,address.city,, \"", output: "[\"id\", \"name\", \"address.city\"]",
      methods: ["String.prototype.split()", "Array.prototype.filter()"], concepts: ["configuration", "fail fast"],
      risks: "Allowing http:// would send requests unencrypted; Apps Script also refuses some of them.",
      modify: "Add a Sort By setting (Exercise 5)." },
    { id: "h2", title: "The request and its two checks", file: "Code.gs", start: "function fetchJson_(url) {", end: "    throw new Error(\"The response from \" + url + \" is not valid JSON. Nothing was imported.\");",
      explain: "UrlFetchApp.fetch() sends a GET request and asks for JSON with the Accept header. muteHttpExceptions: true means a 404 or 500 is returned to the code instead of thrown, so the function can check getResponseCode() itself. Only a 200 continues; then the text is parsed, and a parse error becomes a clear message.",
      why: "An API can answer with an error page, a rate-limit message or maintenance HTML. Checking the code and the JSON separately tells you which one happened.",
      input: "GET https://jsonplaceholder.typicode.com/users", output: "200 and a list of 5 users",
      methods: ["UrlFetchApp.fetch()", "HTTPResponse.getResponseCode()", "HTTPResponse.getContentText()", "JSON.parse()"], concepts: ["status codes", "defensive parsing"],
      risks: "Without muteHttpExceptions the error message includes only the first part of the response.",
      modify: "Log the Content-Type header with getHeaders()." },
    { id: "h3", title: "Dotted paths into nested objects", file: "Code.gs", start: "function getPath(obj, path) {", end: "  return path.split(\".\").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);",
      explain: "\"address.city\" is split into [\"address\", \"city\"], and reduce() takes one step per part: record → record.address → record.address.city. If any step is missing or null the result is undefined instead of an error.",
      why: "APIs nest related data. Paths let the settings sheet pick any field without new code.",
      input: "{ address: { city: \"Toronto\" } }, \"address.city\"", output: "\"Toronto\"",
      methods: ["Array.prototype.reduce()"], concepts: ["nested objects", "null safety"],
      risks: "o[key] on null throws; the check before it keeps the import running (Investigation 2).",
      modify: "Support array indexes such as tags.0." },
    { id: "h4", title: "Records become a table", file: "Code.gs", start: "function toTable(records, columns) {", end: "  if (typeof v === \"object\") return JSON.stringify(v);",
      explain: "The header row is the list of column paths. Each record becomes one row by reading every path, and cellValue() turns missing values into empty cells and objects or lists into JSON text. At most maxRecords rows are written.",
      why: "A sheet can only hold plain values; a cell that says “object Object” helps nobody.",
      input: "{ id: 8, company: null }", output: "[8, \"\"]",
      methods: ["Array.prototype.map()", "JSON.stringify()"], concepts: ["flattening", "cell values"],
      risks: "0 and false are real values and must not become empty.",
      modify: "Write the header with friendly names instead of paths." },
    { id: "h5", title: "Write only after a good response", file: "Code.gs", start: "function importData() {", end: "  logImport_(ss, settings, rows);",
      explain: "The order matters: settings, request, records, table, and only then the sheet is cleared and rewritten. If anything before writeTable_() throws, the old data stays. The log row records when the data was fetched and from where.",
      why: "People keep working with yesterday's data when today's request fails; an empty sheet would be worse.",
      input: "A 503 from the API", output: "Error, Users unchanged",
      methods: ["Sheet.clearContents()", "Range.setValues()", "Sheet.appendRow()"], concepts: ["safe ordering", "audit log"],
      risks: "Clearing first and fetching second loses data on every failure.",
      modify: "Write the response code into the log too." },
  ],
  buildSteps: [
    { title: "Look at the settings and the API", action: "Open Import Settings and the Requests tab.", control: "Data tab", data: "One address and five columns; one prepared response.", expected: "Which address will be called?", explain: "https://jsonplaceholder.typicode.com/users", checkpoint: { label: "Settings are loaded", noCode: true, expect: [{ type: "cell", sheet: "Import Settings", a1: "B2", value: URL_USERS }] } },
    { title: "Records to rows", action: "Write getPath() and toTable(). Click Check Step: it runs importData.", control: "Check Step", code: STAGE2, expected: "Users has five rows with cities.", explain: "Dotted paths into nested objects.", checkpoint: { label: "Users is right", cases: [{ dataset: "sample", run: "importData", expect: [TABLE_CHECK] }] } },
    { title: "Check the response", action: "Finish fetchJson_(). Click Check Step: it imports from a mistyped address.", control: "Check Step", code: STAGE3, expected: "The API answered 404 … Nothing was imported.", explain: "Status code first, then JSON.", checkpoint: { label: "Errors stop the import", cases: [{ dataset: "invalid", run: "importData", expect: [{ type: "throws", message: "The API answered 404 for " + JP + "/userz" }, { type: "sheetExists", sheet: "Users", not: true }] }] } },
    { title: "Records inside an object", action: "Write recordsAt(). Click Check Step: the API now wraps the list in { data: [...] }.", control: "Check Step", code: "@solution", expected: "Records Path data finds the list.", explain: "Many APIs wrap lists.", checkpoint: { label: "Records Path works", cases: [{ dataset: "sample", ops: [{ op: "setFixture", url: URL_USERS, set: { body: { data: USERS, total: 5 } } }, setS("B5", "data")], run: "importData", expect: [TABLE_CHECK, { type: "log", equals: LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "One more column", start: "sample", predict: { question: "phone is added to Columns. Where does it appear?", choices: ["Column F of Users", "Nowhere until the code changes"], answer: "Column F of Users" }, change: "Set Import Settings!B4 to id, name, email, address.city, company.name, phone.", ops: [setS("B4", COLS + ", phone")], run: "importData", expected: "F1 is phone and F2 is 416-555-0101.", expect: [U("F1", "phone"), U("F2", "416-555-0101")], explain: "The columns are configuration." },
    { id: "e2", title: "A deeper path", start: "sample", predict: { question: "address.city becomes address.zipcode. What is in D2?", choices: ["M5V 1A1", "Toronto", "The text object Object"], answer: "M5V 1A1" }, change: "Set Import Settings!B4 to id, name, email, address.zipcode, company.name.", ops: [setS("B4", "id, name, email, address.zipcode, company.name")], run: "importData", expected: "D1 is address.zipcode and D2 is M5V 1A1.", expect: [U("D2", "M5V 1A1")], explain: "Any dotted path into the record becomes a column." },
    { id: "e3", title: "The API is down", start: "sample", predict: { question: "The API answers 503 Service Unavailable. What happens to the Users sheet?", choices: ["It is not created or changed", "It is cleared", "It gets an error row"], answer: "It is not created or changed" }, change: "Make the prepared response answer 503.", ops: [{ op: "setFixture", url: URL_USERS, set: { status: 503, body: "Service Unavailable" } }], run: "importData", expected: "Error: The API answered 503 … Nothing was imported.", expect: [{ type: "throws", message: "The API answered 503" }, { type: "sheetExists", sheet: "Users", not: true }], explain: "Nothing is written before the response is checked." },
    { id: "e4", title: "Maintenance page", start: "sample", predict: { question: "The API answers 200 with an HTML maintenance page. What does the import say?", choices: ["The response … is not valid JSON", "Imported 0 records", "The API answered 200"], answer: "The response … is not valid JSON" }, change: "Make the prepared response an HTML page with status 200.", ops: [{ op: "setFixture", url: URL_USERS, set: { body: "<html><body>Back soon</body></html>", contentType: "text/html" } }], run: "importData", expected: "Error: The response from … is not valid JSON.", expect: [{ type: "throws", message: "is not valid JSON" }], explain: "A 200 is not a promise of JSON." },
    { id: "e5", title: "Fewer records", start: "sample", predict: { question: "maxRecords becomes 3. How many rows does Users have, with the header?", choices: ["4", "6", "3"], answer: "4" }, change: "Change IMPORT.maxRecords to 3.", patches: [{ file: "Code.gs", find: "  maxRecords: 500,", replace: "  maxRecords: 3," }], run: "importData", expected: "Header + 3 rows.", expect: [{ type: "rowCount", sheet: "Users", rows: 4 }], explain: "A limit protects the sheet from huge responses." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the request", objective: "Explain what is sent and what comes back.", instructions: "Run Import data now, open the Requests tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the Requests tab.", "Which option returns errors instead of throwing?", "Count the rows."], verify: { answers: [{ q: "Which HTTP method does importData use?", accept: ["GET", "get"] }, { q: "Which fetch option makes a 404 come back as a response instead of an exception?", accept: ["muteHttpExceptions", "muteHttpExceptions: true"] }, { q: "How many records were imported?", accept: ["5", "five"] }] }, solution: { text: "GET; muteHttpExceptions; 5." }, explanation: "A request, a status code and a body." },
    { id: "x2", kind: "modify", title: "Two records only", objective: "Change a limit through configuration.", instructions: "Import at most 2 records by changing IMPORT only.", starter: { dataset: "sample", code: "solution" }, expected: "Users has 3 rows.", hints: ["Look at the top of Code.gs.", "maxRecords.", "2."], verify: { cases: [{ dataset: "sample", run: "importData", expect: [{ type: "rowCount", sheet: "Users", rows: 3 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxRecords: 500,", replace: "  maxRecords: 2," }] }, explanation: "One constant, one rule." },
    { id: "x3", kind: "build", title: "Count by company", objective: "Work with imported data.", instructions: "Add companyCounts(). It reads Users and logs: Companies: Northwind Studio 2, Contoso Supplies 1, Fabrikam Labs 1, Tailspin Toys 1", starter: { dataset: "sample", code: "solution" }, expected: "Companies: Northwind Studio 2, Contoso Supplies 1, Fabrikam Labs 1, Tailspin Toys 1", hints: ["Find the column whose header is company.name.", "Count with an object.", "Object.keys() keeps the order of first appearance."], verify: { cases: [{ dataset: "sample", runs: ["importData", "companyCounts"], expect: [{ type: "log", equals: "Companies: Northwind Studio 2, Contoso Supplies 1, Fabrikam Labs 1, Tailspin Toys 1" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function writeTable_(ss, name, table) {", replace: COMPANY_FN + "\n\nfunction writeTable_(ss, name, table) {" }] }, explanation: "Import first, analyse second." },
    { id: "x4", kind: "test", title: "Test missing values", objective: "Protect cellValue() with a test.", instructions: "Add a test: cellValue(undefined) is \"\". Verify runs your tests on the real code and on a version that only handles null.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(cellValue(undefined), \"\").", "Missing fields give undefined.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (v === null || v === undefined) return \"\";", replace: "  if (v === null) return \"\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch an undefined value" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"records can be found inside a wrapper object\"", replace: "    test_(\"a missing value becomes an empty cell\", () => {\n      assertEqual_(cellValue(undefined), \"\");\n    }),\n    test_(\"records can be found inside a wrapper object\"" }] }, explanation: "Missing fields are normal in API data." },
    { id: "x5", kind: "extend", title: "Sort By", objective: "Add a setting.", instructions: "Support a Sort By setting (a dotted path). When it is set, sort the records by that value as text before building the table. With Sort By = address.city, Calgary comes first.", starter: { dataset: "sample", code: "solution" }, expected: "Users!D2 is Calgary.", hints: ["Return sortBy from readSettings().", "Copy the records with slice() before sorting.", "String(a).localeCompare(String(b))."], verify: { cases: [{ dataset: "sample", ops: [setS("A6", "Sort By"), setS("B6", "address.city")], run: "importData", expect: [U("D2", "Calgary"), U("D6", "Toronto")] }, { dataset: "sample", run: "importData", expect: [TABLE_CHECK] }] }, solution: { patches: SORT_PATCH }, explanation: "Settings grow; the code reads them." },
  ],
  investigations: [
    { id: "d1", title: "The import refuses the address", scenario: "A colleague pasted the address from an old bookmark. Now every import stops before anything is fetched.", start: "sample", ops: [setS("B2", "http://jsonplaceholder.typicode.com/users")], expected: LOG, actual: "Error: Import Settings: Source URL must start with https://", symptoms: ["No request in the Requests tab", "The message names Source URL", "The address looks almost right"], objective: "Find why the settings are refused.", hints: ["Read the message.", "Compare the address with the documentation.", "One letter is missing."], cause: { question: "What is the cause?", options: ["The address uses http:// instead of https://", "The API is down", "The Columns setting is empty", "The sheet name is wrong"], answer: 0 }, fix: { solution: false, ops: [setS("B2", URL_USERS)] }, verify: { cases: [{ useCurrentState: true, run: "importData", expect: [{ type: "log", equals: LOG }] }] }, explanation: "Requests to APIs should be encrypted; the check stops the run before any call.", prevention: "Copy addresses from the API's documentation, not from history." },
    { id: "d2", title: "One user breaks the import", scenario: "After a refactor of getPath(), the larger import stops with a TypeError. The sample still works.", start: "larger", patches: [{ file: "Code.gs", find: "  return path.split(\".\").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);", replace: "  return path.split(\".\").reduce((o, key) => o[key], obj);" }], expected: "8 records imported; Lee Chen's company is empty", actual: "TypeError: Cannot read properties of null (reading 'name')", symptoms: ["Only the larger dataset fails", "The error mentions null and name", "Lee Chen has company: null"], objective: "Find why one record stops the import.", hints: ["Which record has company: null?", "What does o[key] do when o is null?", "Compare getPath() with the original."], cause: { question: "What is the cause?", options: ["getPath() no longer checks for null or undefined before reading the next property", "The API returned 404", "maxRecords is too small", "company.name is not a valid path"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "importData", expect: [{ type: "rowCount", sheet: "Users", rows: 9 }, U("E9", "")] }] }, explanation: "Real API data has gaps. A missing parent should give an empty cell, not stop everything.", prevention: "Keep the nested-path test with a missing part." },
    { id: "d3", title: "A confusing message", scenario: "Someone changed the status check. Now a mistyped address gives \"Expected a list of records\" instead of saying the API answered 404, and people think the API changed its format.", start: "invalid", patches: [{ file: "Code.gs", find: "  if (code !== 200) throw new Error(", replace: "  if (code >= 500) throw new Error(" }], expected: "The API answered 404 for … Nothing was imported.", actual: "Error: Expected a list of records, but the response is object.", symptoms: ["The Requests tab shows 404", "The message talks about the format", "Only unknown addresses are affected"], objective: "Find why a 404 is treated as data.", hints: ["Look at the status in the Requests tab.", "Which codes does fetchJson_() stop on now?", "4xx means the request was wrong."], cause: { question: "What is the cause?", options: ["The check stops only on 5xx codes, so the 404's body {} is parsed as data", "JSON.parse() fails", "The address is not https", "Records Path is set"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "invalid", run: "importData", expect: [{ type: "throws", message: "The API answered 404" }] }] }, explanation: "Treat every code other than the one you expect as an error, and say which code it was.", prevention: "Keep a test that imports from an unknown address." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is muteHttpExceptions set to true?", options: ["So the code can read the status code and decide what message to show", "To hide errors from the log", "To make requests faster", "To skip authorization"], answer: 0, explain: "The response comes back even for 404 or 500.", misconception: "Muting does not ignore errors; the code still checks.", codeRef: "h2", concept: "Error handling" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the Users sheet cleared only after the response is checked?", options: ["A failed request then leaves yesterday's data in place", "clearContents() needs the data first", "It is faster", "Sheets require it"], answer: 0, explain: "Safe ordering.", misconception: "Clearing first loses data on every failure.", codeRef: "h5", concept: "Safe ordering" },
    { id: "q3", category: "method", type: "mc", q: "Which call gives the body of the response as text?", options: ["response.getContentText()", "response.getBody()", "response.text()", "response.json()"], answer: 0, explain: "HTTPResponse.getContentText().", misconception: "text() and json() belong to the browser's fetch API.", codeRef: "h2", concept: "HTTPResponse" },
    { id: "q4", category: "method", type: "mc", q: "Which manifest setting limits the addresses a script may call?", options: ["urlFetchWhitelist", "oauthScopes", "allowedHosts", "webapp.access"], answer: 0, explain: "A list of https prefixes.", misconception: "Scopes say what kind of access, not which addresses.", codeRef: "h2", concept: "Manifest" },
    { id: "q5", category: "prediction", type: "predict", q: "getPath({ company: null }, \"company.name\") returns what?", answer: "undefined", accept: ["undefined"], explain: "The null check stops the walk.", misconception: "Not an error.", codeRef: "h3", concept: "Null safety" },
    { id: "q6", category: "prediction", type: "predict", q: "cellValue({ lat: \"1\" }) writes what text into the cell?", answer: "{\"lat\":\"1\"}", accept: ["{\"lat\":\"1\"}", "{ \"lat\": \"1\" }"], explain: "Objects become JSON.", misconception: "Not the text “object Object”.", codeRef: "h4", concept: "Flattening" },
    { id: "q7", category: "debugging", type: "mc", q: "The import fails with \"Unexpected token <\" in the log. What do you suspect first?", options: ["The API returned an HTML page (an error or login page) instead of JSON", "A column path is wrong", "The sheet is protected", "The time zone"], answer: 0, explain: "< is the start of HTML.", misconception: "Check the response before parsing.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are the address and columns in a sheet rather than in Code.gs?", options: ["People can change what is imported without editing code", "Sheets are faster", "UrlFetchApp needs it", "To hide them"], answer: 0, explain: "Configuration.", misconception: "Secrets do not belong in sheets (Project 70).", codeRef: "h1", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check: if (code !== ____) throw new Error(…);", answer: "200", accept: ["200"], explain: "Only OK continues.", misconception: "Not >= 500.", codeRef: "h2", concept: "Status codes" },
    { id: "q10", category: "transfer", type: "short", q: "Name another documented API whose list you could import with these settings, and which columns you would choose.", answer: "For example JSONPlaceholder /todos (userId, title, completed), an internal REST endpoint, a public open-data portal.", rubric: ["Names a documented API", "Gives dotted paths", "Mentions keys or terms if needed"], explain: "Same importer, new settings.", misconception: "Check the API's terms first.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "API data importer", focus: "how the request is checked before the sheet is touched and how dotted paths flatten nested JSON",
    planVars: { API: "a documented public JSON API" },
    planTask: "I want a Google Apps Script that imports a list of records from {{API}} into a Google Sheet, with the address and columns in a settings sheet, checking the status code and JSON before anything is written.",
    modifyVars: { FEATURES: "A Sort By setting; friendly column titles; the response code in the log" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the checks before writing, dotted paths, and the Import Log.",
    modifyTitle: "Grow the importer", modifyWhen: "When the import becomes part of a weekly routine.",
    symptom: "The import stops with Unexpected token < in JSON",
    constraints: "UrlFetchApp with muteHttpExceptions; check the code and the JSON before writing; settings in a sheet; no keys in code or cells; urlFetchWhitelist",
  }),
  tests: [
    { id: "t1", name: "Users is right", kind: "local", dataset: "sample", run: "importData", expect: [TABLE_CHECK, { type: "log", equals: LOG }], explain: "Five records, five columns." },
    { id: "t2", name: "One GET request with Accept: application/json", kind: "local", dataset: "sample", run: "importData", expect: [{ type: "requestCount", count: 1 }, { type: "request", method: "GET", urlIncludes: "/users", header: "Accept" }], explain: "No extra calls." },
    { id: "t3", name: "The Import Log records the import", kind: "local", dataset: "sample", runs: ["importData", "importData"], expect: [{ type: "sheetValues", sheet: "Import Log", range: "B1:D3", values: [["Source URL", "Target Sheet", "Records"], [URL_USERS, "Users", 5], [URL_USERS, "Users", 5]] }, TABLE_CHECK], explain: "Rerunning replaces the data and adds a log row." },
    { id: "t4", name: "A 404 stops the import", kind: "local", dataset: "invalid", run: "importData", expect: [{ type: "throws", message: "The API answered 404" }, { type: "sheetExists", sheet: "Users", not: true }], explain: "Nothing written." },
    { id: "t5", name: "Larger data: a null company and an object column", kind: "local", dataset: "larger", run: "importData", expect: [{ type: "rowCount", sheet: "Users", rows: 9 }, U("E9", ""), U("F9", ""), U("G2", "{\"lat\":\"43.6532\",\"lng\":\"-79.3832\"}")], explain: "Gaps and nested objects." },
    { id: "t6", name: "Bad settings stop before any request", kind: "local", dataset: "sample", ops: [setS("B4", " , ")], run: "importData", expect: [{ type: "throws", message: "list at least one column" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupImport", "setupImport", "onOpen"], expect: [{ type: "menu", name: "Import", items: MENU }, { type: "rowCount", sheet: "Import Settings", rows: 5 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real API: JSONPlaceholder /users", kind: "manual", manual: "In a test spreadsheet run setupImport and importData, and allow the external request permission. Users fills with 10 fictional people from JSONPlaceholder (the real values differ from the lesson's). Change Columns and import again.", explain: "Checked against the real API." },
  ],
  extension: {
    title: "Import several resources",
    brief: "Let Import Settings list several sources (one per row: URL, Target Sheet, Columns) and import them all with one click.",
    requirements: ["One request per source.", "A failed source does not stop the others; its error goes into the Import Log.", "Each target sheet is replaced only after its own response is checked."],
    acceptance: ["/users and /todos import into two sheets.", "A mistyped third source logs 404 and the other two still import.", "All existing tests pass."],
    hints: ["Turn readSettings() into a loop over rows.", "try … catch around each source.", "UrlFetchApp.fetchAll() can send them together (Project 66)."],
  },
  reflection: ["Which data do you copy from a website by hand today?", "Does that service have a documented API, and what do its terms allow?", "What should happen to the sheet when the API is down?", "Who needs to know when the data was last refreshed?", "Which fields do you really need?"],
  reliability: {
    runTwice: "Each import replaces the target sheet with the latest records and adds a log row, so running twice gives the same table and two log rows.",
    missingData: "Settings are checked first; a code other than 200, text that is not JSON or a response that is not a list stops the run with a message; missing fields become empty cells.",
    serviceFails: "Nothing is written until the response has been checked, so a failed request leaves the previous data in place.",
    permissions: "The current spreadsheet and external requests (script.external_request), limited by urlFetchWhitelist to https://jsonplaceholder.typicode.com/.",
    resources: "Rewrites the target sheet and appends to Import Log. Sends only GET requests; no spreadsheet data leaves Google.",
    recovery: "Fix the setting and import again; the log shows the last successful import.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupImport() once: it creates Import Settings pointing at https://jsonplaceholder.typicode.com/users with six columns.",
    run: "importData (or Import → Import data now after reloading).",
    verify: "A Users sheet with 10 fictional people and one row in Import Log.",
    troubleshoot: [{ problem: "Import Settings: Source URL must start with https://", fix: "Copy the address from the API documentation; it must begin with https://." }],
    reset: "Delete the Users, Import Log and Import Settings sheets.",
    apis: [{ name: "JSONPlaceholder", docs: "https://jsonplaceholder.typicode.com/guide", endpoint: URL_USERS, terms: "A free fake REST API for testing and learning; data is fictional and writes are not stored." }],
  }),
  recording: {
    hook: "In this lesson we'll bring data from a web API into Google Sheets with Apps Script and UrlFetchApp, checking every response before it touches the sheet.",
    objectives: ["Call an API with UrlFetchApp", "Check status and JSON", "Flatten nested data", "Configure imports in a sheet"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copy and paste every week.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Settings", show: "Import Settings.", click: "Run tab → Import Settings", type: "", highlight: "", explain: "Address and columns.", expected: "The settings sheet.", action: { tab: "run", sheet: "Import Settings" } },
      { title: "The request", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Status, then JSON.", expected: "fetchJson_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Import", show: "Run tab.", click: "Function menu → Import data now → Run", type: "", highlight: "h5", explain: "Users appears.", expected: "Users.", action: { tab: "run", run: "importData", sheet: "Users" } },
      { title: "Requests tab", show: "Requests tab.", click: "Run tab → Requests", type: "", highlight: "", explain: "One GET, 200.", expected: "The request list.", action: { tab: "run", sheet: "@web" } },
      { title: "Dotted paths", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "address.city.", expected: "getPath highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "The API is down", show: "Experiment 3.", click: "Experiments → The API is down", type: "", highlight: "h5", explain: "Nothing written.", expected: "The error.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → One user breaks the import", type: "", highlight: "h3", explain: "null in the data.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the importer", type: "", highlight: "", explain: "Sort and titles.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've imported API data safely. Next, we'll explore and reshape nested JSON in more depth.",
    optional: "Show the larger dataset: an object column written as JSON text.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Show appsscript.json and paste the manifest.", "Run setupImport, then importData, and allow access.", "Open Users and Import Log.", "Change Columns and import again."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Import API Data into Google Sheets with UrlFetchApp",
    alt: "Import JSON from a Web API into Sheets with Apps Script (Status Checks and Nested Fields)",
    thumbnail: "A JSON list on the left, a clean Google Sheet on the right, text \"API → Sheet\".",
    chapters: ["Copying by hand", "What an API request is", "UrlFetchApp.fetch", "Status codes", "Parsing JSON safely", "Dotted paths", "Writing safely", "The Import Log", "Debug a null company", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "HTTPResponse", url: "https://developers.google.com/apps-script/reference/url-fetch/http-response" },
    { label: "Manifest: urlFetchWhitelist", url: "https://developers.google.com/apps-script/manifest/allowlist-url" },
    { label: "Apps Script quotas", url: "https://developers.google.com/apps-script/guides/services/quotas" },
    { label: "JSONPlaceholder guide", url: "https://jsonplaceholder.typicode.com/guide" },
  ],
  glossary: [
    ["API", "A documented way for programs to ask a service for data or actions."],
    ["Endpoint", "One address of an API, such as /users."],
    ["Status code", "The number at the start of a response: 200 OK, 404 not found, 503 unavailable."],
    ["JSON", "Text that describes objects and lists; JSON.parse() turns it into JavaScript values."],
    ["Dotted path", "A way to name a nested field, such as address.city."],
    ["Allowlist", "A list of permitted addresses; urlFetchWhitelist in the manifest."],
  ],
};
