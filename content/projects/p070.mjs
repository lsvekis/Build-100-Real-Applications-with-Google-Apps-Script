// Project 70 — Complete External Data Integration Platform. Authored lesson content.
// Source code lives in collections/07-external-apis/project-070-external-data-integration-platform/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { JP, GEO, USERS, MORE_USERS, TODOS } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-070-external-data-integration-platform/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s70.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { checkRecords: S.checkRecords, fetchSource_: S.fetchSource_ });
const STAGE3 = stubFunctions(SRC, { fetchSource_: S.fetchSource_ });

const USERS_URL = JP + "/users", TODOS_URL = JP + "/todos";
const PLACES_URL = GEO + "?name=Toronto&count=3";
// Fictional service on a reserved example domain: the shape is invented for the lesson.
const ORDERS_URL = "https://api.example.com/v1/orders";
const ORDERS = { data: [
  { id: 101, customer: { name: "Ana Silva" }, total: 42.5, status: "paid" },
  { id: 102, customer: { name: "Ben Okafor" }, total: 18, status: "paid" },
  { id: 103, customer: { name: "Keiko Tanaka" }, total: "12.50", status: "pending" },
], page: 1, pages: 1 };
// Open-Meteo geocoding response shape (https://open-meteo.com/en/docs/geocoding-api); sample ids and values.
const place = (id, name, latitude, longitude, country, country_code, admin1) => ({ id, name, latitude, longitude, elevation: 100, feature_code: "PPL", country_code, timezone: "America/Toronto", country, admin1 });
const PLACES = { results: [
  place(5001, "Toronto", 43.70011, -79.4163, "Canada", "CA", "Ontario"),
  place(5002, "Toronto", 40.46423, -80.60091, "United States", "US", "Ohio"),
  place(5003, "Toronto", 37.79893, -95.94916, "United States", "US", "Kansas"),
], generationtime_ms: 0.4 };

const HEAD = ["Name", "Enabled", "URL", "Records Path", "Key Field", "Rules", "Mapping", "Target Sheet", "Cache Minutes", "Auth"];
const R_USERS = ["Users", true, USERS_URL, "", "id", "id:number, name:text, email:text", "ID=id; Name=name; City=address.city", "Users", 60, "none"];
const R_TODOS = ["Todos", true, TODOS_URL, "", "id", "id:number, title:text, completed:boolean", "ID=id; Task=title; Done=completed", "Todos", 30, "none"];
const R_PLACES = ["Places", false, PLACES_URL, "results", "id", "id:number, name:text, latitude:number, longitude:number", "ID=id; Place=name; Lat=latitude; Lng=longitude; Country=country", "Places", 360, "none"];
const R_ORDERS = ["Orders", true, ORDERS_URL, "data", "id", "id:number, customer.name:text, total:number", "Order=id; Customer=customer.name; Total=total", "Orders", 0, "header:X-Api-Key"];
const SOURCES = [HEAD, R_USERS, R_TODOS, R_PLACES, R_ORDERS];
const KEY = "practice-key-not-real";

const fx = {
  users: (list) => ({ url: USERS_URL, body: list || USERS, note: "JSONPlaceholder /users (sample values)" }),
  todos: () => ({ url: TODOS_URL, body: TODOS, note: "JSONPlaceholder /todos (sample values)" }),
  places: () => ({ url: GEO, query: { name: "Toronto", count: "3" }, body: PLACES, note: "Open-Meteo geocoding (sample values)" }),
  orders: () => ({ url: ORDERS_URL, body: ORDERS, note: "FICTIONAL orders API on api.example.com (invented for the lesson)" }),
};
const ds = (label, sheets, http, props) => Object.assign({ label, sheets, http }, props ? { props: { script: props } } : {});

const USERS_SHEET = [["ID", "Name", "City"]].concat(USERS.map(u => [u.id, u.name, u.address.city]));
const ORDERS_SHEET = [["Order", "Customer", "Total"], [101, "Ana Silva", 42.5], [102, "Ben Okafor", 18]];
const TODOS_SHEET = [["ID", "Task", "Done"]].concat(TODOS.map(t => [t.id, t.title, t.completed]));
const REPORT_HEAD = ["Source", "Result", "From", "Records", "Problems", "Target", "Details"];
const PROBLEM = "Record 3: total should be number but is text";
const REPORT = [REPORT_HEAD,
  ["Users", "OK", "API", 5, 0, "Users", ""],
  ["Todos", "OK", "API", 8, 0, "Todos", ""],
  ["Places", "Skipped", "", 0, 0, "Places", "Disabled"],
  ["Orders", "Partial", "API", 2, 1, "Orders", PROBLEM]];
const LOG1 = "Platform run: 3 source(s) run, 1 skipped; 15 record(s) written, 1 problem(s); 3 request(s), 0 from cache.";
const LOG2 = "Platform run: 3 source(s) run, 1 skipped; 15 record(s) written, 1 problem(s); 1 request(s), 2 from cache.";
const R_CHECK = { type: "sheetValues", sheet: "Platform Report", values: REPORT };
const cell = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const setS = (a1, value) => ({ op: "setCell", sheet: "Sources", a1, value });
const down = (url, status) => ({ op: "setFixture", url, set: { status, body: "Service Unavailable", contentType: "text/plain" } });
const MENU = ["Run all sources→runPlatform", "Clear cached responses→clearPlatformCache", "Install daily run→installDailyRun", "Remove daily run→removeDailyRun"];
const SUMMARY_FN = `/** Logs how many sources ended OK, Partial, Failed and Skipped in the last run. */
function sourceSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLATFORM.reportSheet).getDataRange().getValues().slice(1);
  const count = (result) => rows.filter(r => r[1] === result).length;
  const text = "OK: " + count("OK") + ", Partial: " + count("Partial") + ", Failed: " + count("Failed") + ", Skipped: " + count("Skipped");
  console.log(text);
  return text;
}`;
const TARGET_PATCH = [
  { file: "Code.gs", find: "  const names = {};\n  const own", replace: "  const names = {}, targets = {};\n  const own" },
  { file: "Code.gs", find: "    if (own.indexOf(target) >= 0) throw new Error(where + \"Target Sheet cannot be \" + target + \".\");", replace: "    if (own.indexOf(target) >= 0) throw new Error(where + \"Target Sheet cannot be \" + target + \".\");\n    if (targets[target]) throw new Error(where + \"Target Sheet \" + target + \" is already used by \" + targets[target] + \".\");\n    targets[target] = name;" },
];
const TRACE = JSON.stringify([
  ["LockService.getScriptLock().tryLock", "5000 ms", "acquired: no other run is in progress"],
  ["readSources", "4 rows", "every row checked before any request"],
  ["Users", "cache miss → GET /users", "5 records, OK, cached 60 min"],
  ["Todos", "cache miss → GET /todos", "8 records, OK, cached 30 min"],
  ["Places", "Enabled is FALSE", "Skipped"],
  ["Orders", "GET api.example.com (X-Api-Key from Script Properties)", "2 written, record 3 skipped: Partial"],
  ["Platform Report + Run Log", "one row per source; one log row", "15 written, 1 problem, 3 requests"],
]);

export default {
  number: 70,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "The capstone of the collection: one spreadsheet that brings several APIs together. Every source is a row of the Sources sheet (address, where the records are, rules, field mapping, target sheet, cache time and how to send a key). One run takes a lock, fetches each enabled source or reuses its cached response, sends keys only as headers from Script Properties, skips records that break the rules, refuses duplicate keys, writes each target sheet once and reports every source. One failing source never stops the others, and one menu item installs a single daily run.",
  problem: "A team has five small scripts, one per API, each with its own copy of the fetch code, a key pasted into the code and no record of what failed. When one API is down, the script stops halfway and nobody notices for a week.",
  audience: "Developers who look after several API imports and want one configurable, observable place for them.",
  value: "Adding a source is a new row instead of a new script; keys stay out of the code; problems are visible per source; cached responses keep request counts low.",
  preview: "With the sample data the Sources sheet lists Users and Todos (JSONPlaceholder), Places (Open-Meteo geocoding, disabled) and a fictional Orders API that needs a key. Run all sources writes 15 records to three sheets, skips Places and reports that order 103 has a total written as text. A second run sends only one request, because Users and Todos come from the cache.",
  prerequisites: ["Projects 61–69 (UrlFetchApp, transformation, validation, caching, triggers, locks).", "Project 67 (field rules), especially."],
  services: ["UrlFetchApp", "CacheService", "PropertiesService", "LockService", "ScriptApp (triggers)", "SpreadsheetApp"],
  learningObjectives: [
    "Describe each integration as configuration (a row) instead of code.",
    "Validate configuration before any request and records before any write.",
    "Keep API keys in Script Properties and send them only as request headers.",
    "Isolate failures so one source cannot stop the others.",
    "Use CacheService with a per-source lifetime to reduce requests.",
    "Report every source and keep a run history for an unattended job.",
  ],
  concepts: {
    js: [
      { name: "Configuration as data", text: "readSources() turns each row into an object the rest of the code uses." },
      { name: "try … catch per item", text: "runSource_() turns any error into a Failed result instead of stopping the run." },
      { name: "Dotted paths", text: "getPath(rec, \"customer.name\") reads nested values for rules and mappings." },
      { name: "Small parsers", text: "parseRules(), parseMapping() and parseAuth() read short text formats with regular expressions." },
      { name: "Counting with reduce-like loops", text: "totals() sums the results for the log line." },
    ],
    services: [
      { name: "CacheService.getScriptCache()", text: "get/put with a lifetime in seconds (at most 6 hours)." },
      { name: "PropertiesService.getScriptProperties()", text: "Holds API keys such as API_KEY_ORDERS outside the code." },
      { name: "UrlFetchApp.fetch(url, params)", text: "headers carry the key; muteHttpExceptions lets the code read error codes." },
      { name: "LockService.getScriptLock()", text: "One run at a time." },
      { name: "ScriptApp.newTrigger().timeBased().everyDays(1).atHour(6)", text: "One daily run." },
    ],
    classes: [
      { name: "Source", text: "{ name, enabled, url, recordsPath, keyField, rules, mapping, target, cacheMinutes, authHeader }." },
      { name: "Result", text: "{ name, result: OK | Partial | Failed | Skipped, from: API | cache, records, problems, target }." },
    ],
    methods: [
      { name: "CacheService.getScriptCache()", returns: "Cache", params: "", text: "A cache shared by every user of the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache-service#getScriptCache()" },
      { name: "Cache.put(key, value, expirationInSeconds)", returns: "void", params: "String, String, Integer", text: "At most 21600 seconds; values up to 100 KB.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache#put(String,String,Integer)" },
      { name: "Cache.removeAll(keys)", returns: "void", params: "String[]", text: "Forgets several cached values at once.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache#removeAll(String)" },
      { name: "Properties.getProperty(key)", returns: "String", params: "String", text: "null when the property is not set.", context: "Any", doc: "https://developers.google.com/apps-script/reference/properties/properties#getProperty(String)" },
      { name: "ClockTriggerBuilder.atHour(hour)", returns: "ClockTriggerBuilder", params: "Integer", text: "The hour (0–23) at which a daily trigger runs, approximately.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#atHour(Integer)" },
    ],
    mistakes: [
      "Pasting an API key into the code or the Sources sheet, where anyone with edit access can read it.",
      "Putting a key in the URL, where it ends up in logs and the request history.",
      "Letting one failing API stop every other import.",
      "Writing records before they are checked, then finding half a sheet of bad data.",
      "Caching longer than the data stays useful, or longer than the six hours CacheService allows.",
    ],
    limitations: [
      "Only GET requests that return JSON; paging, POST bodies and OAuth are left for the extension.",
      "Each target sheet is replaced on every run (use Project 69's upsert when history matters).",
      "Responses larger than about 90 KB are not cached (CacheService values are limited to 100 KB).",
      "The simulator records the trigger but never runs it, and its lock is always free.",
      "In the lesson every API answers from prepared responses; Orders is a fictional service on api.example.com.",
    ],
  },
  requirements: [
    "Sources rows: Name | Enabled | URL | Records Path | Key Field | Rules | Mapping | Target Sheet | Cache Minutes | Auth; every row is checked before any request.",
    "runPlatform(): lock; for each enabled source fetch (or reuse the cache), find the records, check them, map them and replace the target sheet.",
    "Records that break a rule or have no key are skipped and reported (Partial); a repeated key fails the source without writing.",
    "Keys come from Script Property API_KEY_<NAME> and are sent only as the named header; a missing key skips the source.",
    "A failing source is reported as Failed and the others still run; Platform Report has one row per source; Run Log gets one row per run.",
    "installDailyRun() creates one daily trigger; removeDailyRun() removes it; clearPlatformCache() forgets cached responses.",
  ],
  entry: "runPlatform",
  functions: [
    { name: "runPlatform", label: "Run all sources", file: "Code.gs" },
    { name: "clearPlatformCache", label: "Clear cached responses", file: "Code.gs" },
    { name: "installDailyRun", label: "Install daily run", file: "Code.gs" },
    { name: "removeDailyRun", label: "Remove daily run", file: "Code.gs" },
    { name: "onOpen", label: "Add the Integrations menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPlatform", label: "Create the Sources sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Sources, fetch and cache, checks, mapping, report, log and trigger" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Sources (never stores a key)" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sources",
  outputSheet: "Platform Report",
  datasets: {
    sample: ds("Sample (four sources: Users, Todos, Places disabled, fictional Orders with a practice key)", { Sources: SOURCES }, [fx.users(), fx.todos(), fx.places(), fx.orders()], { API_KEY_ORDERS: KEY }),
    larger: ds("Larger (Places enabled, eight users, and the Todos API answers 503)", { Sources: [HEAD, R_USERS, R_TODOS, Object.assign([], R_PLACES, { 1: true }), R_ORDERS] }, [fx.users(USERS.concat(MORE_USERS)), Object.assign(fx.todos(), { status: 503, body: "Service Unavailable", contentType: "text/plain", note: "JSONPlaceholder /todos: unavailable (prepared failure)" }), fx.places(), fx.orders()], { API_KEY_ORDERS: KEY }),
    invalid: ds("Invalid (the API_KEY_ORDERS Script Property was never added)", { Sources: SOURCES }, [fx.users(), fx.todos(), fx.places(), fx.orders()]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Platform Report after runPlatform", dataset: "sample", run: "runPlatform", table: REPORT, expect: [R_CHECK] },
    { label: "Execution log of runPlatform", dataset: "sample", run: "runPlatform", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Sources (one row per API)", "Platform Report (one row per source, rebuilt every run)", "Run Log (one row per run)", "One target sheet per source (Users, Todos, Orders …)"],
    values: [{ key: "maxSources", value: "10", note: "PLATFORM: rows read from Sources" }, { key: "maxRecords", value: "500", note: "PLATFORM: records per source" }, { key: "maxCacheMinutes", value: "360", note: "PLATFORM: the CacheService limit is 6 hours" }, { key: "dailyHour", value: "6", note: "PLATFORM: hour of the daily run (approximate)" }],
    scriptProperties: [{ key: "API_KEY_ORDERS", value: "your key (never in the code)", note: "Only for a source whose Auth is header:…; the lesson uses a practice value, never a real key" }],
    folderIds: [],
    api: "JSONPlaceholder (/users, /todos; free practice API, no key), Open-Meteo geocoding (free for non-commercial use, no key) and a FICTIONAL orders API on api.example.com that shows how a key is sent.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Read the sources", kind: "data", highlight: "h1", input: "Sources sheet", output: "Source objects", methods: ["Range.getValues()"], text: "Every row is checked before any request.", errors: "Sources row 3: URL must be a full https address." },
      { id: "fetch", label: "Fetch or reuse", kind: "data", highlight: "h3", input: "Source", output: "Response data", methods: ["CacheService.getScriptCache()", "UrlFetchApp.fetch()", "PropertiesService.getScriptProperties()"], text: "Keys as headers; cached responses reused.", errors: "Missing Script Property API_KEY_ORDERS" },
      { id: "check", label: "Check and map", kind: "process", highlight: "h4", input: "Records", output: "Rows", methods: ["JSON.parse()"], text: "Skip bad records; refuse duplicate keys; map fields to columns.", errors: "Duplicate id 3. Nothing was written." },
      { id: "isolate", label: "Isolate failures", kind: "process", highlight: "h2", input: "One source", output: "Result", methods: [], text: "Any error becomes a Failed result for that source only.", errors: "HTTP 503. Nothing was written." },
      { id: "report", label: "Write, report, schedule", kind: "output", highlight: "h5", input: "Results", output: "Target sheets, Platform Report, Run Log, trigger", methods: ["Range.setValues()", "Sheet.appendRow()", "ScriptApp.newTrigger()"], text: "One write per sheet; one daily trigger.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Configuration is checked first", file: "Code.gs", start: "function readSources(values) {", end: "      authHeader: parseAuth(String(r[9]), where),",
      explain: "Each Sources row becomes a source object. Names must be unique, URLs must be https, the key field and target sheet are required, a source can never write over the report or the log, and the rules, mapping and auth text are parsed. Any mistake names the row and stops the run before a single request is sent.",
      why: "Mistakes in configuration are the most common failure of a configurable tool; finding them early gives a clear message instead of a half-finished run.",
      input: "Sources rows", output: "[{ name: \"Users\", url, rules, mapping, … }]",
      methods: ["Array.prototype.map()", "String.prototype.match()"], concepts: ["configuration as data", "preconditions"],
      risks: "A typo in one row stops the whole run (on purpose); Exercise 5 adds one more check.",
      modify: "Refuse two sources that write to the same sheet (Exercise 5)." },
    { id: "h2", title: "One source cannot stop the others", file: "Code.gs", start: "function runSource_(ss, src) {", end: "    return { name: src.name, result: \"Failed\", from: \"\", records: 0, problems: [e.message], target: src.target };",
      explain: "A source that needs a key is skipped when the Script Property is missing. Everything else happens inside try: fetch, find the records with the Records Path, check, map and write. Any error is caught and becomes a Failed result for this source only; the target sheet is written last, so a failure never leaves it half-written.",
      why: "When five APIs are imported together, one of them will be down some day. The others should still arrive, and the report should say which one failed.",
      input: "Todos answers 503", output: "Todos: Failed (HTTP 503); Users and Orders still written",
      methods: ["try … catch"], concepts: ["failure isolation"],
      risks: "Re-throwing inside catch would bring back the all-or-nothing behaviour (Investigation 2).",
      modify: "Record each failure in an Error Log sheet with the time." },
    { id: "h3", title: "Cache, key and fetch", file: "Code.gs", start: "function fetchSource_(src, key) {", end: "  if (src.cacheMinutes > 0 && text.length < 90000) cache.put(cacheKey, text, cacheSeconds(src.cacheMinutes));",
      explain: "Each source has its own cache entry, \"src:\" plus its name. A fresh entry is used instead of a request. Otherwise the request carries Accept and, when the source has Auth header:X-Api-Key, that header with the key read from Script Properties. Only a 200 answer with valid JSON is used, and it is cached for Cache Minutes (at most six hours).",
      why: "The cache keeps request counts low for data that changes slowly; the header keeps the key out of the URL, the code and the sheet.",
      input: "Users (60 min), second run", output: "from: cache, no request",
      methods: ["CacheService.getScriptCache()", "Cache.get()", "Cache.put()", "UrlFetchApp.fetch()"], concepts: ["caching", "secrets"],
      risks: "A cache key shared by every source would serve one API's data to another (Investigation 3).",
      modify: "Add a Last fetched column to the report." },
    { id: "h4", title: "Skip bad records, refuse duplicate keys", file: "Code.gs", start: "function checkRecords(records, src) {", end: "    valid.push(rec);",
      explain: "Each record needs a key. A key seen twice stops the source with nothing written, because it means the API sent something the target sheet cannot represent. A record that breaks a rule (missing field or wrong type) is skipped and its problems reported; the rest are kept.",
      why: "Most problems affect one record; skipping it keeps the rest of the data flowing while the report says exactly what was wrong.",
      input: "order 103 total \"12.50\"", output: "2 valid; Record 3: total should be number but is text",
      methods: ["Array.prototype.forEach()"], concepts: ["validation", "partial success"],
      risks: "Converting \"12.50\" silently would hide a change in the API.",
      modify: "Allow optional fields with a ? in the rule (tested in Exercise 4)." },
    { id: "h5", title: "Report and history", file: "Code.gs", start: "    writeReport_(ss, results);", end: "    console.log(message);",
      explain: "Platform Report is rebuilt with one row per source: result, where the data came from, records written, number of problems, target and details. Run Log gets one row per run with the totals, including how many requests were sent and how many sources came from the cache.",
      why: "A job that runs while nobody watches must leave a clear record of what happened.",
      input: "results", output: "Report rows and a Run Log row",
      methods: ["Range.setValues()", "Sheet.appendRow()"], concepts: ["observability"],
      risks: "A report that only says 'done' hides partial failures.",
      modify: "Add a sourceSummary() function (Exercise 3)." },
  ],
  buildSteps: [
    { title: "Read the Sources sheet", action: "Open Sources and the Requests tab.", control: "Data tab", data: "Four sources; Places is disabled; Orders needs a key.", expected: "Which header does Orders use for its key?", explain: "X-Api-Key", checkpoint: { label: "Sources are loaded", noCode: true, expect: [cell("Sources", "J5", "header:X-Api-Key")] } },
    { title: "Map records to columns", action: "Write transform(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Users has ID, Name and City for five users.", explain: "Paths become columns.", checkpoint: { label: "Users are mapped", cases: [{ dataset: "sample", run: "runPlatform", expect: [{ type: "sheetValues", sheet: "Users", values: USERS_SHEET }] }] } },
    { title: "Check records", action: "Write checkRecords(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Orders has two rows; the report shows Partial.", explain: "Skip bad records; refuse duplicate keys.", checkpoint: { label: "Bad records are skipped", cases: [{ dataset: "sample", run: "runPlatform", expect: [{ type: "sheetValues", sheet: "Orders", values: ORDERS_SHEET }, R_CHECK] }] } },
    { title: "Cache responses", action: "Finish fetchSource_(). Click Check Step: the platform runs twice.", control: "Check Step", code: "@solution", expected: "The second run sends one request; two sources come from the cache.", explain: "Per-source cache lifetime.", checkpoint: { label: "Responses are reused", cases: [{ dataset: "sample", runs: ["runPlatform", "runPlatform"], expect: [{ type: "log", equals: LOG2 }, { type: "requestCount", count: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Something is already cached", start: "sample", predict: { question: "A response for Users with one user is already in the cache. What does the Users sheet hold after the run?", choices: ["One user", "Five users", "Nothing"], answer: "One user" }, change: "Put a one-user response in the cache under src:Users for ten minutes.", ops: [{ op: "putCache", key: "src:Users", value: JSON.stringify([USERS[0]]), seconds: 600 }], run: "runPlatform", expected: "Users has one row; the log says 2 request(s), 1 from cache.", expect: [{ type: "rowCount", sheet: "Users", rows: 2 }, { type: "log", includes: "2 request(s), 1 from cache" }], explain: "A cache answers until it expires; Clear cached responses forces fresh data." },
    { id: "e2", title: "One API is down", start: "sample", predict: { question: "The Todos API answers 503. What happens to Users and Orders?", choices: ["They are still written", "Nothing is written", "The run stops at Todos"], answer: "They are still written" }, change: "Make the Todos API answer 503.", ops: [down(TODOS_URL, 503)], run: "runPlatform", expected: "Todos: Failed (HTTP 503. Nothing was written.); Users and Orders written.", expect: [cell("Platform Report", "B3", "Failed"), { type: "sheetValues", sheet: "Orders", values: ORDERS_SHEET }], explain: "Failures are isolated per source." },
    { id: "e3", title: "Turn on Places", start: "sample", predict: { question: "Places is enabled. How many rows does the new Places sheet have, header included?", choices: ["4", "3", "1"], answer: "4" }, change: "Set Sources!B4 (Places, Enabled) to TRUE.", ops: [setS("B4", true)], run: "runPlatform", expected: "Places: three Torontos with latitude and longitude.", expect: [{ type: "rowCount", sheet: "Places", rows: 4 }, cell("Places", "E3", "United States")], explain: "A new source is a row, not new code." },
    { id: "e4", title: "Loosen a rule", start: "sample", predict: { question: "The rule total:number becomes total:any. What happens to order 103?", choices: ["It is written with the text 12.50", "It is still skipped", "The run fails"], answer: "It is written with the text 12.50" }, change: "Change Sources!F5 to id:number, customer.name:text, total:any.", ops: [setS("F5", "id:number, customer.name:text, total:any")], run: "runPlatform", expected: "Orders has three rows and the report says OK.", expect: [{ type: "rowCount", sheet: "Orders", rows: 4 }, cell("Platform Report", "B5", "OK")], explain: "Rules decide what counts as a problem; looser rules let surprises through." },
    { id: "e5", title: "A new column", start: "sample", predict: { question: "Company=company.name is added to the Users mapping. What is in Users!D2?", choices: ["Northwind Studio", "company.name", "Nothing"], answer: "Northwind Studio" }, change: "Change Sources!G2 to ID=id; Name=name; City=address.city; Company=company.name.", ops: [setS("G2", "ID=id; Name=name; City=address.city; Company=company.name")], run: "runPlatform", expected: "Users gets a Company column.", expect: [cell("Users", "D1", "Company"), cell("Users", "D2", "Northwind Studio")], explain: "Mappings are configuration too." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the platform", objective: "Explain what one run did.", instructions: "Run all sources, look at Platform Report, Run Log, the Requests tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the log line.", "Which row of the report says Skipped?", "Where does getProperty() read from?"], verify: { answers: [{ q: "How many records were written in total?", accept: ["15", "fifteen"] }, { q: "Which source was skipped?", accept: ["Places"] }, { q: "Where is the Orders API key kept?", accept: ["Script Properties", "script properties", "PropertiesService", "API_KEY_ORDERS"] }] }, solution: { text: "15; Places; Script Properties (API_KEY_ORDERS)." }, explanation: "Records, sources and secrets." },
    { id: "x2", kind: "modify", title: "A later daily run", objective: "Change the trigger time.", instructions: "Make the daily run happen at about 7:00 instead of 6:00.", starter: { dataset: "sample", code: "solution" }, expected: "A trigger every day at about 7:00.", hints: ["PLATFORM.dailyHour.", "Hours go from 0 to 23.", "7."], verify: { cases: [{ dataset: "sample", run: "installDailyRun", expect: [{ type: "trigger", fn: "runPlatform", everyIncludes: "at about 07:00" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dailyHour: 6,", replace: "  dailyHour: 7," }] }, explanation: "atHour() runs within about an hour of the time you choose." },
    { id: "x3", kind: "build", title: "A source summary", objective: "Read the report.", instructions: "Add sourceSummary(): it logs OK: 2, Partial: 1, Failed: 0, Skipped: 1 after the sample run.", starter: { dataset: "sample", code: "solution" }, expected: "OK: 2, Partial: 1, Failed: 0, Skipped: 1", hints: ["Result is column B (index 1) of Platform Report.", "filter() and length for each result.", "Skip the header row."], verify: { cases: [{ dataset: "sample", runs: ["runPlatform", "sourceSummary"], expect: [{ type: "log", equals: "OK: 2, Partial: 1, Failed: 0, Skipped: 1" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function logRun_(ss, row) {", replace: SUMMARY_FN + "\n\nfunction logRun_(ss, row) {" }] }, explanation: "The report is data other scripts can use." },
    { id: "x4", kind: "test", title: "Test optional fields", objective: "Protect the ? in rules.", instructions: "Add a test: with the rule note?:text, a record without note has no problems. Verify runs your tests on the real code and on a version where optional fields are treated as required.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["parseRules(\"id:number, note?:text\").", "validateRecord({ id: 1 }, rules, 1) should be [].", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "      if (!f.optional) problems.push(\"Record \" + n + \": \" + f.path + \" is missing\");", replace: "      problems.push(\"Record \" + n + \": \" + f.path + \" is missing\");" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch rules that ignore ?" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a repeated key stops the source\"", replace: "    test_(\"an optional field may be missing\", () => {\n      assertEqual_(validateRecord({ id: 1 }, parseRules(\"id:number, note?:text\"), 1), []);\n    }),\n    test_(\"a repeated key stops the source\"" }] }, explanation: "Small parsers need small tests." },
    { id: "x5", kind: "extend", title: "One sheet, one source", objective: "Add a configuration check.", instructions: "readSources() must refuse two sources with the same Target Sheet: Sources row 3: Target Sheet Users is already used by Users.", starter: { dataset: "sample", code: "solution" }, expected: "With Todos pointing at Users, the run stops before any request.", hints: ["Keep an object of targets already seen.", "Check after the own-sheet check.", "Remember the source name for the message."], verify: { cases: [{ dataset: "sample", ops: [setS("H3", "Users")], run: "runPlatform", expect: [{ type: "throws", message: "Target Sheet Users is already used by Users" }, { type: "requestCount", count: 0 }] }, { dataset: "sample", run: "runPlatform", expect: [R_CHECK] }] }, solution: { patches: TARGET_PATCH }, explanation: "Two sources writing one sheet would overwrite each other on every run." },
  ],
  investigations: [
    { id: "d1", title: "Orders never arrive", scenario: "The platform was copied to a new spreadsheet. Users and Todos arrive every morning, but the Orders sheet is never created.", start: "invalid", expected: "Orders: Partial, 2 records", actual: "Orders: Skipped (Missing Script Property API_KEY_ORDERS)", symptoms: ["No request to api.example.com in the Requests tab", "The report says Skipped", "The run itself succeeds"], objective: "Find why one source is skipped.", hints: ["Read the Details column.", "Script Properties belong to the script project, not the spreadsheet.", "Project Settings → Script Properties."], cause: { question: "What is the cause?", options: ["The API key was never added to the new project's Script Properties, so the source is skipped on purpose", "The Orders API is down", "The rule for total is wrong", "The cache is stale"], answer: 0 }, fix: { solution: false, ops: [{ op: "setProp", key: "API_KEY_ORDERS", value: KEY }] }, verify: { cases: [{ useCurrentState: true, run: "runPlatform", expect: [{ type: "log", equals: LOG1 }] }] }, explanation: "Keys are not copied with the code; that is what keeps them secret.", prevention: "List the Script Properties a copy needs in the README." },
    { id: "d2", title: "One outage stops everything", scenario: "After a refactor, a Todos outage left Orders and the report unchanged since yesterday.", start: "sample", ops: [down(TODOS_URL, 503)], patches: [{ file: "Code.gs", find: "    return { name: src.name, result: \"Failed\", from: \"\", records: 0, problems: [e.message], target: src.target };", replace: "    throw e;" }], expected: "Todos: Failed; Users and Orders still written", actual: "Error: HTTP 503. Nothing was written.", symptoms: ["The run ends with an error", "Platform Report is not rebuilt", "Orders is never fetched"], objective: "Restore failure isolation.", hints: ["Which function runs one source?", "What does its catch do now?", "A failure should become a result."], cause: { question: "What is the cause?", options: ["runSource_() re-throws the error instead of returning a Failed result", "The Todos API is broken for good", "The lock was not released", "Cache Minutes is too short"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [down(TODOS_URL, 503)], run: "runPlatform", expect: [cell("Platform Report", "B3", "Failed"), { type: "sheetValues", sheet: "Orders", values: ORDERS_SHEET }] }] }, explanation: "Catch per source, report per source.", prevention: "Keep a test where one source fails (Tests tab, t5)." },
    { id: "d3", title: "Todos full of users", scenario: "After someone shortened the cache code, the Todos sheet is empty and the report lists many problems such as title is missing.", start: "sample", patches: [{ file: "Code.gs", find: "  const cacheKey = \"src:\" + src.name;", replace: "  const cacheKey = \"src\";" }], expected: "Todos: OK, 8 records", actual: "Todos: Partial, 0 records, 10 problems (title is missing …)", symptoms: ["Only two requests in the Requests tab", "Todos problems mention title and completed", "Users looks fine"], objective: "Find why Todos receives the wrong data.", hints: ["Which requests were sent?", "Where did Todos get its data?", "Look at the cache key."], cause: { question: "What is the cause?", options: ["Every source uses the same cache key, so Todos is given the cached Users response", "JSONPlaceholder changed its todos", "The mapping is wrong", "The rules are too strict"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runPlatform", expect: [{ type: "sheetValues", sheet: "Todos", values: TODOS_SHEET }] }] }, explanation: "A cache key must name exactly what is cached.", prevention: "Keep the check that every source sends its own request on the first run." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is each integration a row of Sources instead of its own script?", options: ["One tested engine handles every source; adding a source is configuration, not new code", "Sheets run faster than scripts", "Apps Script allows only one script", "Rows are encrypted"], answer: 0, explain: "Configuration as data.", misconception: "Copying fetch code per API multiplies bugs.", codeRef: "h1", concept: "Configuration" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the API key sent as a header from Script Properties?", options: ["It stays out of the code, the sheet and the URL that logs record", "Headers are faster", "Script Properties are public", "Keys only work in headers"], answer: 0, explain: "Secrets management.", misconception: "A key in a sheet is visible to every editor.", codeRef: "h3", concept: "Secrets" },
    { id: "q3", category: "method", type: "mc", q: "What is the longest time Cache.put() can keep a value?", options: ["21600 seconds (6 hours)", "1 day", "1 hour", "Forever"], answer: 0, explain: "Documented limit.", misconception: "CacheService is not storage.", codeRef: "h3", concept: "Caching" },
    { id: "q4", category: "method", type: "mc", q: "Which builder creates a trigger that runs once a day at about 6:00?", options: ["timeBased().everyDays(1).atHour(6)", "timeBased().daily(6)", "timeBased().everyHours(24).at(6)", "onOpen().atHour(6)"], answer: 0, explain: "ClockTriggerBuilder.", misconception: "There is no daily() method.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "The sample platform runs twice in a row. How many requests does the second run send?", answer: "1", accept: ["1", "one"], explain: "Users and Todos are cached; Orders has Cache Minutes 0.", misconception: "Not 0: Orders is never cached.", codeRef: "h3", concept: "Caching" },
    { id: "q6", category: "prediction", type: "predict", q: "cacheSeconds(1000) returns what?", answer: "21600", accept: ["21600"], explain: "Capped at six hours.", misconception: "Not 60000.", codeRef: "h3", concept: "Limits" },
    { id: "q7", category: "debugging", type: "mc", q: "One source shows another source's data. What do you check first?", options: ["The cache key: each source needs its own", "The trigger time", "The lock", "The report columns"], answer: 0, explain: "Shared keys mix data.", misconception: "The API is rarely the cause.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does runSource_() catch errors instead of letting them stop runPlatform()?", options: ["So one failing API does not stop the others, and the report shows which one failed", "Errors are slow", "Apps Script cannot throw", "The lock requires it"], answer: 0, explain: "Failure isolation.", misconception: "Catching does not hide the error: it is reported.", codeRef: "h2", concept: "Isolation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that reads the key: PropertiesService.getScriptProperties().________(keyProperty(src.name))", answer: "getProperty", accept: ["getProperty"], explain: "Properties.getProperty().", misconception: "Not getValue.", codeRef: "h2", concept: "Secrets" },
    { id: "q10", category: "transfer", type: "short", q: "Which three APIs would you put in Sources for your team, what is each one's key field, and how long would you cache each?", answer: "For example a ticket system (ticket id, 15 minutes), a product catalogue (SKU, 6 hours), public holidays (date, 6 hours).", rubric: ["Names three sources", "Names a key field for each", "Chooses cache times that match how often the data changes"], explain: "Same platform.", misconception: "Cache time depends on the data, not on the API.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "external data integration platform", focus: "how sources are configured, how keys and caching work and how failures are isolated",
    planVars: { API: "two or three documented JSON APIs" },
    planTask: "I want a Google Apps Script that imports {{API}} into Google Sheets from a Sources sheet: rules, field mappings, per-source cache, keys from Script Properties, a report per source and one daily trigger.",
    modifyVars: { FEATURES: "Paging for APIs that return pages; an Error Log sheet; a draft email (never sent automatically) when a source fails twice" },
    modifyTask: "Add these features: {{FEATURES}}. Keep configuration checks before requests, keys only in headers from Script Properties, failure isolation per source, the cache and one trigger.",
    modifyTitle: "Grow the platform", modifyWhen: "When more teams add sources.",
    symptom: "One source shows data that belongs to another source",
    constraints: "Sources sheet as configuration; validate before requests and before writes; keys only from Script Properties and only in headers; catch per source; CacheService at most 6 hours; LockService; one daily trigger; urlFetchWhitelist; never invent API endpoints",
  }),
  tests: [
    { id: "t1", name: "The sample run is reported correctly", kind: "local", dataset: "sample", run: "runPlatform", expect: [R_CHECK, { type: "log", equals: LOG1 }], explain: "Every source reported." },
    { id: "t2", name: "A second run uses the cache", kind: "local", dataset: "sample", runs: ["runPlatform", "runPlatform"], expect: [{ type: "log", equals: LOG2 }, { type: "cacheHas", key: "src:Users" }, { type: "cacheHas", key: "src:Orders", not: true }], explain: "Per-source cache lifetime." },
    { id: "t3", name: "Target sheets hold the mapped records", kind: "local", dataset: "sample", run: "runPlatform", expect: [{ type: "sheetValues", sheet: "Users", values: USERS_SHEET }, { type: "sheetValues", sheet: "Todos", values: TODOS_SHEET }, { type: "sheetValues", sheet: "Orders", values: ORDERS_SHEET }, { type: "sheetExists", sheet: "Places", not: true }], explain: "Mapping and skipping." },
    { id: "t4", name: "The key is sent as a header and never logged", kind: "local", dataset: "sample", run: "runPlatform", expect: [{ type: "request", method: "GET", urlIncludes: "api.example.com", header: "X-Api-Key" }, { type: "request", urlIncludes: "/users", noHeader: "X-Api-Key" }, { type: "log", notIncludes: KEY }], explain: "Secrets stay secret." },
    { id: "t5", name: "Larger: one failing API does not stop the others", kind: "local", dataset: "larger", run: "runPlatform", expect: [cell("Platform Report", "B3", "Failed"), cell("Platform Report", "G3", "HTTP 503. Nothing was written."), { type: "rowCount", sheet: "Users", rows: 9 }, { type: "rowCount", sheet: "Places", rows: 4 }], explain: "Failure isolation." },
    { id: "t6", name: "A missing key skips the source without a request", kind: "local", dataset: "invalid", run: "runPlatform", expect: [cell("Platform Report", "G5", "Missing Script Property API_KEY_ORDERS"), { type: "requestCount", count: 0, urlIncludes: "api.example.com" }], explain: "No key, no request." },
    { id: "t7", name: "Clearing the cache sends fresh requests", kind: "local", dataset: "sample", runs: ["runPlatform", "clearPlatformCache", "runPlatform"], expect: [{ type: "log", includes: "3 request(s), 0 from cache" }, { type: "requestCount", count: 6 }], explain: "A way to force fresh data." },
    { id: "t8", name: "One daily trigger, removed again", kind: "local", dataset: "sample", runs: ["installDailyRun", "installDailyRun", "removeDailyRun"], expect: [{ type: "triggerCount", count: 0 }, { type: "log", equals: "Removed 1 trigger(s)." }], explain: "Install once, remove cleanly." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without requests." },
    { id: "t10", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupPlatform", "onOpen"], expect: [{ type: "menu", name: "Integrations", items: MENU }, cell("Sources", "A5", "Orders"), cell("Sources", "B5", false)], explain: "Setup never enables the fictional source." },
    { id: "t11", name: "Real APIs and a real trigger", kind: "manual", manual: "In a test spreadsheet run setupPlatform, then runPlatform, and allow access: Users has 10 rows and Todos 200, Orders stays Skipped (it is disabled and fictional). Run it again: the Run Log shows 0 requests. Enable Places and run once more. Install the daily run, check the Triggers page shows one daily trigger, then remove it.", explain: "Checked with the real APIs and trigger." },
  ],
  extension: {
    title: "Paged sources",
    brief: "Many APIs return one page at a time. Add a Paging column (for example page=1..5 or a next-link path) and fetch every page with fetchAll() before checking the records, still counting each page as a request.",
    requirements: ["Read the paging rule from Sources and check it before any request.", "Stop at a page limit so a broken API cannot loop forever.", "Cache the combined result, not each page, and only when it fits in 100 KB."],
    acceptance: ["A paged fictional source on api.example.com with three prepared pages writes every record once.", "A page that fails marks the source Failed and writes nothing.", "All existing tests pass."],
    hints: ["Build the list of requests first, then use UrlFetchApp.fetchAll().", "Join the pages' records before checkRecords().", "Check the real API's documentation for its paging parameters; do not guess them."],
  },
  reflection: ["Which imports does your team maintain by hand or in separate scripts?", "Which of them need a key, and who owns it?", "How fresh must each one be?", "What should happen when one source fails?", "Who reads the report?"],
  reliability: {
    runTwice: "Each target sheet is replaced with the same records, so a second run gives the same sheets; cached sources send no request; installDailyRun never adds a second trigger.",
    missingData: "Configuration mistakes stop the run before any request; records with a missing key or a broken rule are skipped and reported; a repeated key fails that source without writing.",
    serviceFails: "Any error for one source (HTTP code, invalid JSON, wrong Records Path) is reported as Failed for that source; its sheet keeps its previous data and the other sources still run.",
    permissions: "The current spreadsheet, external requests (limited by urlFetchWhitelist to JSONPlaceholder, Open-Meteo geocoding and api.example.com) and managing this script's triggers.",
    resources: "Rewrites each target sheet and Platform Report, appends to Run Log, stores responses in the script cache for at most six hours, and creates at most one trigger. Sends only GET requests and never stores a key.",
    recovery: "Fix the Sources row or the Script Property and run again; Clear cached responses forces fresh data; Remove daily run stops the schedule.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPlatform() to create Sources with Users, Todos, Places (disabled) and the fictional Orders example (disabled).",
    run: "runPlatform twice (or Integrations → Run all sources after reloading). Run installDailyRun only if you want it every day.",
    verify: "Users has 10 rows and Todos 200; the second run's Run Log row shows 0 requests.",
    troubleshoot: [{ problem: "Skipped: Missing Script Property API_KEY_…", fix: "Add the key in Project Settings → Script Properties with exactly that name; never paste it into the code or the sheet." }, { problem: "Failed: HTTP 404", fix: "Check the URL in Sources against the API's documentation." }],
    reset: "Run removeDailyRun and clearPlatformCache, then delete the target sheets, Platform Report and Run Log.",
    apis: [
      { name: "JSONPlaceholder", docs: "https://jsonplaceholder.typicode.com/guide", endpoint: USERS_URL, terms: "A free fake REST API for testing and learning; data is fictional." },
      { name: "Open-Meteo Geocoding API", docs: "https://open-meteo.com/en/docs/geocoding-api", endpoint: PLACES_URL, terms: "Free for non-commercial use without a key; commercial use needs a paid plan. Check the current terms before relying on it." },
      { name: "Orders (fictional)", docs: "https://www.example.com/", endpoint: ORDERS_URL, terms: "Does not exist: api.example.com is a reserved example domain. Replace it with your own API and its documented key header." },
    ],
    triggers: true,
    scriptProperties: "API_KEY_<NAME> for each source whose Auth is header:…, for example API_KEY_ORDERS. Use your own key for your own API; the lesson's practice value is not a real key.",
  }),
  recording: {
    hook: "In this lesson we'll bring several APIs into one Google Sheet with one engine: sources as rows, keys kept secret, cached responses, and a report that shows exactly what happened.",
    objectives: ["Sources as configuration", "Keys in headers", "Cache per source", "Failure isolation"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Five scripts, five copies.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sources", show: "Sources.", click: "Run tab → Sources", type: "", highlight: "h1", explain: "One row per API.", expected: "The sheet.", action: { tab: "run", sheet: "Sources" } },
      { title: "Run", show: "Run tab.", click: "Function menu → Run all sources → Run", type: "", highlight: "h2", explain: "15 records, one problem.", expected: "Platform Report.", action: { tab: "run", run: "runPlatform", sheet: "Platform Report" } },
      { title: "Cache and key", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Header from Script Properties.", expected: "fetchSource_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Again", show: "Run tab.", click: "Run again", type: "", highlight: "h3", explain: "One request, two from cache.", expected: "Run Log.", action: { tab: "run", run: "runPlatform", sheet: "Run Log" } },
      { title: "Checks", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Skip, refuse, report.", expected: "checkRecords highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "An API is down", show: "Experiment 2.", click: "Experiments → One API is down", type: "", highlight: "h2", explain: "The others still arrive.", expected: "Failed for Todos only.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Todos full of users", type: "", highlight: "h3", explain: "A shared cache key.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the platform", type: "", highlight: "", explain: "Paging and alerts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "That completes the external data collection: one platform that imports, checks, caches and reports. Next, we'll look at how Apps Script projects talk to Google's own advanced services.",
    optional: "Show the larger dataset: Places enabled and the Todos API down.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupPlatform, then runPlatform twice and allow access.", "Install the daily run, check the Triggers page, then remove it."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an API Integration Platform in Google Sheets (Config, Cache, Keys, Reports)",
    alt: "Import Several APIs into Google Sheets with One Apps Script Engine",
    thumbnail: "A Sources sheet with four rows, arrows into Users, Todos and Orders sheets, text \"One engine, many APIs\".",
    chapters: ["Five scripts, five problems", "Sources as rows", "Check the configuration", "Keys in headers", "Cache per source", "Skip bad records", "Isolate failures", "Report and history", "Debug a shared cache key", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "CacheService", url: "https://developers.google.com/apps-script/reference/cache/cache-service" },
    { label: "Properties service guide", url: "https://developers.google.com/apps-script/guides/properties" },
    { label: "ClockTriggerBuilder", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder" },
    { label: "URL allowlist (urlFetchWhitelist)", url: "https://developers.google.com/apps-script/manifest/allowlist-url" },
    { label: "Open-Meteo Geocoding API", url: "https://open-meteo.com/en/docs/geocoding-api" },
  ],
  glossary: [
    ["Integration platform", "One program that imports data from several services the same way."],
    ["Configuration as data", "Describing behaviour in a table instead of in code."],
    ["Failure isolation", "Making sure one failing part cannot stop the others."],
    ["Cache key", "The name a cached value is stored under; it must identify exactly what is cached."],
    ["API key header", "A request header, such as X-Api-Key, that carries a secret key."],
    ["Partial success", "Some records were written and some were skipped with a reason."],
  ],
};
