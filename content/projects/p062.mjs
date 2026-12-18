// Project 62 — JSON Data Exploration and Transformation Tool. Authored lesson content.
// Source code lives in collections/07-external-apis/project-062-json-data-transformation-tool/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { JP, USERS, TODOS, fixture } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-062-json-data-transformation-tool/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s62.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { transformRecord: S.transformRecord, applyTransform: S.applyTransform });
const STAGE3 = stubFunctions(SRC, { applyTransform: S.applyTransform });

const URL_USERS = JP + "/users";
const URL_TODOS = JP + "/todos";
const SETTINGS = (url, out) => [["Setting", "Value"], ["Source URL", url], ["Output Sheet", out]];
const MAPPING = [["Title", "Path", "Transform"], ["Name", "name", "text"], ["Email domain", "email", "domain"], ["City", "address.city", "upper"], ["Latitude", "address.geo.lat", "number"]];
const TODO_MAP = [["Title", "Path", "Transform"], ["User", "userId", "number"], ["Task", "title", "text"], ["Done", "completed", "yesno"]];
const ds = (label, sheets, http) => ({ label, sheets, http });
const CONTACTS = [["Name", "Email domain", "City", "Latitude"],
  ["Ana Silva", "example.com", "TORONTO", 43.6532],
  ["Ben Okafor", "example.org", "OTTAWA", 45.4215],
  ["Keiko Tanaka", "example.net", "MONTREAL", 45.5019],
  ["Dana Roy", "example.com", "HALIFAX", 44.6488],
  ["Omar Haddad", "example.org", "CALGARY", 51.0447]];
const PATHS_TOP = [["Path", "Type", "Example"], ["id", "number", 1], ["name", "text", "Ana Silva"], ["username", "text", "anasilva"], ["email", "text", "ana@example.com"], ["address.street", "text", "11 Harbour Street"]];
const LOG_T = "Transformed 5 record(s) into Contacts (4 columns).";
const LOG_E = "Found 15 path(s) in 3 record(s) from " + URL_USERS + ".";
const TABLE_CHECK = { type: "sheetValues", sheet: "Contacts", values: CONTACTS };
const PATHS_CHECK = { type: "sheetValues", sheet: "JSON Paths", range: "A1:C6", values: PATHS_TOP };
const setM = (a1, value) => ({ op: "setCell", sheet: "Mapping", a1, value });
const setS = (a1, value) => ({ op: "setCell", sheet: "Transform Settings", a1, value });
const C = (a1, value) => ({ type: "cell", sheet: "Contacts", a1, value });
const MENU = ["Explore paths→exploreJson", "Transform records→transformJson"];
const INITIALS = [
  { file: "Code.gs", find: "  transforms: [\"text\", \"number\", \"upper\", \"lower\", \"domain\", \"yesno\"],", replace: "  transforms: [\"text\", \"number\", \"upper\", \"lower\", \"domain\", \"yesno\", \"initials\"]," },
  { file: "Code.gs", find: "    case \"yesno\":", replace: "    case \"initials\": return String(value).split(/\\s+/).filter(Boolean).map(w => w[0].toUpperCase()).join(\"\");\n    case \"yesno\":" },
];
const FILTER_PATCH = [
  { file: "Code.gs", find: "  return { url, output };", replace: "  return { url, output, filterPath: map[\"Filter Path\"] || \"\", filterValue: map[\"Filter Value\"] || \"\" };" },
  { file: "Code.gs", find: "  const records = asList_(fetchJson_(settings.url));\n  const table = [mapping", replace: "  const records = asList_(fetchJson_(settings.url)).filter(rec => !settings.filterPath || String(getPath(rec, settings.filterPath)) === settings.filterValue);\n  const table = [mapping" },
];
const TRACE = JSON.stringify([
  ["Transform Settings", "Source URL, Output Sheet", "/users → Contacts"],
  ["UrlFetchApp.fetch", "GET /users", "200, a list of 5 users"],
  ["collectPaths (Explore)", "first 3 records", "15 leaf paths such as address.geo.lat"],
  ["Mapping", "4 rows", "Name, Email domain, City, Latitude"],
  ["Ana Silva", "email domain, address.city upper, lat number", "example.com, TORONTO, 43.6532"],
  ["Contacts", "rewritten", "header + 5 rows"],
]);

export default {
  number: 62,
  difficulty: "Intermediate",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 21,
  description: "A two-step tool for unfamiliar JSON. Explore lists every field path in the first records of an API response, with its type and an example, so you can see the shape of the data before you use it. Transform reads a Mapping sheet (Title | Path | Transform) and turns each record into a clean row: numbers become numbers, email addresses become domains, true and false become Yes and No. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.",
  problem: "API responses are nested and full of fields nobody needs. People guess at field names, copy the wrong ones, and end up with text where numbers should be.",
  audience: "Analysts and developers who receive JSON from an API and need tidy spreadsheet records from it.",
  value: "You see every available field in one sheet, and you choose titles and conversions without editing code.",
  preview: "With the sample data, Explore paths writes 15 paths from JSONPlaceholder's /users into JSON Paths, from id to company.bs. Transform records uses four mapping rows and writes a Contacts sheet: name, email domain, the city in capitals and the latitude as a number.",
  prerequisites: ["Project 61 (UrlFetchApp and checking responses).", "Objects, recursion and switch statements in JavaScript."],
  services: ["UrlFetchApp", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Discover the structure of an unknown JSON response by walking it recursively.",
    "Describe each field by a dotted path, a type and an example value.",
    "Keep field choices and conversions in a mapping sheet instead of code.",
    "Convert values safely: text to numbers, booleans to Yes/No, emails to domains.",
    "Check a mapping before sending any request.",
    "Leave missing values empty instead of stopping the run.",
  ],
  concepts: {
    js: [
      { name: "Recursion", text: "visit() calls itself for every nested object, building the path as it goes." },
      { name: "switch", text: "One case per transform name keeps the conversions in one place." },
      { name: "typeof and Array.isArray()", text: "Tell text, numbers, booleans and lists apart." },
      { name: "Number() and isNaN()", text: "A value that is not a number becomes an empty cell instead of NaN." },
      { name: "Lookup object", text: "seen[path] lists each path once, in the order it first appears." },
    ],
    services: [
      { name: "UrlFetchApp.fetch(url, params)", text: "Fetches the JSON; the same checked helper as Project 61." },
      { name: "Range.setValues()", text: "Writes the paths and the transformed table in one call each." },
    ],
    classes: [
      { name: "Path entry", text: "{ path: \"address.geo.lat\", type: \"text\", example: \"43.6532\" }." },
      { name: "Mapping row", text: "{ title, path, transform } where transform is text, number, upper, lower, domain or yesno." },
    ],
    methods: [
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Makes the request.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
      { name: "HTTPResponse.getContentText()", returns: "String", params: "", text: "The JSON text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getContentText()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes a table.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Sheet.setFrozenRows(rows)", returns: "void", params: "Integer", text: "Keeps the header visible.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#setFrozenRows(Integer)" },
    ],
    mistakes: [
      "Guessing a field name instead of exploring the response first.",
      "Writing \"43.6532\" as text when you need to calculate with it.",
      "Letting one record with a missing field stop the whole run.",
      "Hard-coding titles and conversions in the code.",
      "Exploring only one record and missing fields that appear later.",
    ],
    limitations: [
      "Lists inside records are shown as one path with an item count; turning a list into several rows is an extension.",
      "Explore looks at the first three records by default (TOOL.sampleSize).",
      "Transforms are a fixed list; add new ones in applyTransform().",
      "In the lesson the API answers from prepared responses; the real API's data differs.",
    ],
  },
  requirements: [
    "Transform Settings: Source URL (https only) and Output Sheet (not one of the tool's own sheets).",
    "exploreJson(): JSON Paths with Path, Type and Example for every leaf path in the first sampleSize records.",
    "Mapping: Title | Path | Transform; an empty transform means text; unknown transforms are refused before any request.",
    "transformJson(): one row per record with missing values left empty.",
  ],
  entry: "transformJson",
  functions: [
    { name: "transformJson", label: "Transform records", file: "Code.gs" },
    { name: "exploreJson", label: "Explore paths", file: "Code.gs" },
    { name: "onOpen", label: "Add the JSON Tool menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTransform", label: "Create Transform Settings and Mapping", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Explore, mapping, transforms and the request" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for paths, transforms and the mapping (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the settings and a mapping for JSONPlaceholder /users" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Mapping",
  outputSheet: "Contacts",
  datasets: {
    sample: ds("Sample (JSONPlaceholder /users, 5 records, 4 mapping rows)", { "Transform Settings": SETTINGS(URL_USERS, "Contacts"), Mapping: MAPPING }, [fixture(URL_USERS, USERS, { note: "JSONPlaceholder /users (sample values)" })]),
    larger: ds("Larger (JSONPlaceholder /todos, 8 records with true/false)", { "Transform Settings": SETTINGS(URL_TODOS, "Contacts"), Mapping: TODO_MAP }, [fixture(URL_TODOS, TODOS, { note: "JSONPlaceholder /todos (sample values)" })]),
    invalid: ds("Invalid (a mapping row asks for a transform that does not exist)", { "Transform Settings": SETTINGS(URL_USERS, "Contacts"), Mapping: MAPPING.concat([["Joined", "joined", "date"]]) }, [fixture(URL_USERS, USERS, { note: "JSONPlaceholder /users (sample values)" })]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Contacts after transformJson", dataset: "sample", run: "transformJson", table: CONTACTS, expect: [TABLE_CHECK] },
    { label: "Execution log of exploreJson", dataset: "sample", run: "exploreJson", text: LOG_E, expect: [{ type: "log", equals: LOG_E }] },
  ],
  config: {
    sheets: ["Transform Settings (Setting | Value)", "Mapping (Title | Path | Transform)", "JSON Paths (written by Explore)", "Contacts (written by Transform)"],
    values: [{ key: "sampleSize", value: "3", note: "TOOL: records Explore looks at" }, { key: "transforms", value: "text, number, upper, lower, domain, yesno", note: "TOOL: allowed Transform names" }],
    scriptProperties: [],
    folderIds: [{ key: "Source URL", note: "Transform Settings; an https address from the API's documentation" }],
    api: "JSONPlaceholder (https://jsonplaceholder.typicode.com/guide): a free fake REST API for learning; no key; its data is fictional.",
  },
  architecture: {
    stages: [
      { id: "fetch", label: "Fetch the JSON", kind: "data", highlight: "h1", input: "Source URL", output: "A list of records", methods: ["UrlFetchApp.fetch()"], text: "Checked status and JSON, as in Project 61.", errors: "The API answered 500 …" },
      { id: "explore", label: "Explore the paths", kind: "process", highlight: "h2", input: "First 3 records", output: "JSON Paths", methods: ["recursion"], text: "Every leaf path with a type and an example.", errors: "" },
      { id: "mapping", label: "Read the mapping", kind: "data", highlight: "h3", input: "Mapping sheet", output: "[{ title, path, transform }]", methods: ["Range.getValues()"], text: "Checked before the request.", errors: "unknown transform" },
      { id: "transform", label: "Transform and write", kind: "output", highlight: "h4", input: "Records + mapping", output: "Contacts", methods: ["Range.setValues()"], text: "One row per record.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One checked request", file: "Code.gs", start: "function fetchJson_(url) {", end: "    throw new Error(\"The response from \" + url + \" is not valid JSON. Nothing was changed.\");",
      explain: "The same pattern as Project 61: muteHttpExceptions lets the code read the status itself, only a 200 continues, and a parse error becomes a clear message. asList_() then accepts a list, or a single object as a list of one.",
      why: "Both menu items depend on the response being real JSON; checking it once in a helper keeps them consistent.",
      input: "GET /users", output: "A list of 5 users",
      methods: ["UrlFetchApp.fetch()", "HTTPResponse.getResponseCode()", "JSON.parse()"], concepts: ["status codes", "reuse"],
      risks: "Without the status check an HTML error page becomes a confusing parse error.",
      modify: "Accept 203 as well as 200." },
    { id: "h2", title: "Walking the JSON", file: "Code.gs", start: "function collectPaths(records) {", end: "  records.forEach(rec => visit(rec, \"\"));",
      explain: "visit() looks at one value. If it is a plain object it calls itself for every key, adding .key to the path. Anything else (text, number, boolean, list or null) is a leaf: its path is added once, with typeOf() and exampleOf(). Visiting several records finds fields that only some records have.",
      why: "Reading raw JSON by eye is slow and error-prone. A list of paths is exactly what the mapping needs.",
      input: "{ address: { geo: { lat: \"43.6532\" } } }", output: "address.geo.lat | text | 43.6532",
      methods: ["Object.keys()", "recursion"], concepts: ["tree walking", "schema discovery"],
      risks: "Very deep or very large responses take longer; sampleSize keeps it small.",
      modify: "Count in how many records each path appears." },
    { id: "h3", title: "The mapping is checked first", file: "Code.gs", start: "function readMapping(values) {", end: "    return { title, path, transform };",
      explain: "Blank rows are skipped. Every other row needs a Title and a Path, and the Transform must be one of the names in TOOL.transforms (an empty Transform means text). The message names the row to fix.",
      why: "transformJson() reads the mapping before calling the API, so a typo costs no request and changes no data.",
      input: "Joined | joined | date", output: "Mapping row 6: unknown transform \"date\"",
      methods: ["Array.prototype.filter()", "Array.prototype.map()"], concepts: ["validation", "configuration"],
      risks: "Silently treating unknown names as text would hide mistakes.",
      modify: "Allow a default value column." },
    { id: "h4", title: "Named transforms", file: "Code.gs", start: "function applyTransform(value, name) {", end: "    case \"yesno\": return value === true ? \"Yes\" : value === false ? \"No\" : \"\";",
      explain: "Missing values stay empty whatever the transform. number uses Number() and writes an empty cell instead of NaN. domain takes the part after @ in an email, or the host of a web address. yesno turns true and false into words people read easily.",
      why: "APIs send numbers as text and flags as true/false; the sheet needs values people can sort, filter and calculate with.",
      input: "\"43.6532\", number", output: "43.6532",
      methods: ["Number()", "String.prototype.split()"], concepts: ["type conversion"],
      risks: "false and 0 are real values; only null and undefined become empty.",
      modify: "Add initials (Exercise 3)." },
    { id: "h5", title: "Transform: mapping first, then the request", file: "Code.gs", start: "function transformJson() {", end: "  writeSheet_(ss, settings.output, table);",
      explain: "Settings and mapping are read and checked, then the API is called, then every record becomes a row. The header is the mapping's titles, so people choose the column names.",
      why: "The order means a bad mapping never triggers a request and never clears the output sheet.",
      input: "5 records, 4 mapping rows", output: "Contacts with 6 rows",
      methods: ["Range.setValues()"], concepts: ["safe ordering"],
      risks: "Writing before checking would leave half a table on error.",
      modify: "Filter records by a setting (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the settings", action: "Open Transform Settings and Mapping.", control: "Data tab", data: "One address and four mapping rows.", expected: "Which path holds the latitude?", explain: "address.geo.lat", checkpoint: { label: "Settings are loaded", noCode: true, expect: [{ type: "cell", sheet: "Mapping", a1: "B5", value: "address.geo.lat" }] } },
    { title: "Explore the paths", action: "Write collectPaths(). Click Check Step: it runs exploreJson.", control: "Check Step", code: STAGE2, expected: "JSON Paths lists 15 paths.", explain: "Recursion over nested objects.", checkpoint: { label: "JSON Paths is right", cases: [{ dataset: "sample", run: "exploreJson", expect: [PATHS_CHECK, { type: "rowCount", sheet: "JSON Paths", rows: 16 }] }] } },
    { title: "One row per record", action: "Write transformRecord(). Click Check Step: it transforms with text-only mapping rows.", control: "Check Step", code: STAGE3, expected: "Names and emails.", explain: "getPath() for each mapping row.", checkpoint: { label: "Rows are built", cases: [{ dataset: "sample", ops: [setM("C3", "text"), setM("C4", "text"), setM("A5", ""), setM("B5", "")], run: "transformJson", expect: [C("B2", "ana@example.com"), C("C6", "Calgary")] }] } },
    { title: "Transforms", action: "Write applyTransform(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Domains, capitals and numbers.", explain: "One case per transform.", checkpoint: { label: "Contacts is right", cases: [{ dataset: "sample", run: "transformJson", expect: [TABLE_CHECK, { type: "log", equals: LOG_T }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Lower case", start: "sample", predict: { question: "City's transform becomes lower. What is in C2?", choices: ["toronto", "TORONTO", "Toronto"], answer: "toronto" }, change: "Set Mapping!C4 to lower.", ops: [setM("C4", "lower")], run: "transformJson", expected: "C2 is toronto.", expect: [C("C2", "toronto")], explain: "The conversion is configuration." },
    { id: "e2", title: "Another column", start: "sample", predict: { question: "A row Phone | phone | text is added. Where does it appear?", choices: ["Column E of Contacts", "Nowhere"], answer: "Column E of Contacts" }, change: "Add Phone | phone | text as row 6 of Mapping.", ops: [setM("A6", "Phone"), setM("B6", "phone"), setM("C6", "text")], run: "transformJson", expected: "E1 Phone, E2 416-555-0101.", expect: [C("E1", "Phone"), C("E2", "416-555-0101")], explain: "Explore showed the path; the mapping uses it." },
    { id: "e3", title: "Explore one record", start: "sample", predict: { question: "sampleSize becomes 1. What does the log say?", choices: ["Found 15 path(s) in 1 record(s)", "Found 1 path(s)", "Found 0 path(s)"], answer: "Found 15 path(s) in 1 record(s)" }, change: "Change TOOL.sampleSize to 1 and run Explore paths.", patches: [{ file: "Code.gs", find: "  sampleSize: 3,", replace: "  sampleSize: 1," }], run: "exploreJson", expected: "Found 15 path(s) in 1 record(s) …", expect: [{ type: "log", includes: "in 1 record(s)" }], explain: "These users all have the same fields; real APIs often do not, so look at more than one." },
    { id: "e4", title: "Server error", start: "sample", predict: { question: "The API answers 500. Is JSON Paths created?", choices: ["No", "Yes, empty"], answer: "No" }, change: "Make the prepared response answer 500, then run Explore paths.", ops: [{ op: "setFixture", url: URL_USERS, set: { status: 500, body: "Internal Server Error" } }], run: "exploreJson", expected: "Error: The API answered 500 …", expect: [{ type: "throws", message: "The API answered 500" }, { type: "sheetExists", sheet: "JSON Paths", not: true }], explain: "Nothing is written before the response is checked." },
    { id: "e5", title: "Longitude", start: "sample", predict: { question: "Latitude's path becomes address.geo.lng. What is D2?", choices: ["-79.3832", "43.6532", "empty"], answer: "-79.3832" }, change: "Set Mapping!B5 to address.geo.lng.", ops: [setM("B5", "address.geo.lng")], run: "transformJson", expected: "D2 is -79.3832.", expect: [C("D2", -79.3832)], explain: "Paths from the JSON Paths sheet." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the shape", objective: "Use Explore to describe the data.", instructions: "Run Explore paths and Transform records, look at JSON Paths and Contacts, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the rows under the header in JSON Paths.", "Which transform gives example.com?", "Which sheet does Explore write?"], verify: { answers: [{ q: "How many paths does Explore find?", accept: ["15", "fifteen"] }, { q: "Which transform turns ana@example.com into example.com?", accept: ["domain"] }, { q: "Which sheet does exploreJson write?", accept: ["JSON Paths", "json paths"] }] }, solution: { text: "15; domain; JSON Paths." }, explanation: "Explore first, map second." },
    { id: "x2", kind: "modify", title: "Explore five records", objective: "Change a limit in the configuration object.", instructions: "Make Explore look at five records.", starter: { dataset: "sample", code: "solution" }, expected: "Found 15 path(s) in 5 record(s) …", hints: ["Top of Code.gs.", "TOOL.sampleSize.", "5."], verify: { cases: [{ dataset: "sample", run: "exploreJson", expect: [{ type: "log", includes: "in 5 record(s)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  sampleSize: 3,", replace: "  sampleSize: 5," }] }, explanation: "More records find more optional fields." },
    { id: "x3", kind: "build", title: "An initials transform", objective: "Add a named transform.", instructions: "Add an initials transform: \"Ana Silva\" becomes AS. Then the mapping row Initials | name | initials works.", starter: { dataset: "sample", code: "solution" }, expected: "Contacts!E2 is AS.", hints: ["Add the name to TOOL.transforms.", "Add a case in applyTransform().", "split(/\\s+/) and the first letter of each word."], verify: { cases: [{ dataset: "sample", ops: [setM("A6", "Initials"), setM("B6", "name"), setM("C6", "initials")], run: "transformJson", expect: [C("E2", "AS"), C("E6", "OH")] }] }, solution: { patches: INITIALS }, explanation: "The allowed list and the switch grow together." },
    { id: "x4", kind: "test", title: "Test No", objective: "Protect yesno with a test.", instructions: "Add a test: applyTransform(false, \"yesno\") is \"No\". Verify runs your tests on the real code and on a version where false becomes empty.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(applyTransform(false, \"yesno\"), \"No\").", "false is a real value.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "value === false ? \"No\" : \"\";", replace: "\"\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a lost No" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"missing values stay empty\"", replace: "    test_(\"false becomes No\", () => {\n      assertEqual_(applyTransform(false, \"yesno\"), \"No\");\n    }),\n    test_(\"missing values stay empty\"" }] }, explanation: "false is easy to lose with a careless if (!value)." },
    { id: "x5", kind: "extend", title: "Filter records", objective: "Add settings that choose records.", instructions: "Support Filter Path and Filter Value in Transform Settings: only records whose value at Filter Path (as text) equals Filter Value are transformed. With company.name = Northwind Studio, Contacts has two people.", starter: { dataset: "sample", code: "solution" }, expected: "Contacts has 3 rows.", hints: ["Return the two settings from readToolSettings().", "filter() before building the table.", "Compare String(getPath(rec, path)) with the value."], verify: { cases: [{ dataset: "sample", ops: [setS("A4", "Filter Path"), setS("B4", "company.name"), setS("A5", "Filter Value"), setS("B5", "Northwind Studio")], run: "transformJson", expect: [{ type: "rowCount", sheet: "Contacts", rows: 3 }, C("A3", "Dana Roy")] }, { dataset: "sample", run: "transformJson", expect: [TABLE_CHECK] }] }, solution: { patches: FILTER_PATCH }, explanation: "Without a filter everything still works." },
  ],
  investigations: [
    { id: "d1", title: "The City column is empty", scenario: "After someone retyped the mapping, Contacts still has five people but no cities. There is no error.", start: "sample", ops: [setM("B4", "adress.city")], expected: "C2 is TORONTO", actual: "C2 to C6 are empty", symptoms: ["No error in the log", "Only the City column is empty", "Other columns are fine"], objective: "Find why one column is empty.", hints: ["Run Explore paths.", "Compare Mapping!B4 with JSON Paths.", "One letter."], cause: { question: "What is the cause?", options: ["The path is misspelled (adress.city), so every record gives undefined, which becomes an empty cell", "The API dropped the city field", "upper does not work on text", "The sheet is protected"], answer: 0 }, fix: { solution: false, ops: [setM("B4", "address.city")] }, verify: { cases: [{ useCurrentState: true, run: "transformJson", expect: [C("C2", "TORONTO")] }] }, explanation: "Missing values are allowed to be empty, so a misspelled path is silent. Explore shows the exact spelling.", prevention: "Copy paths from JSON Paths instead of typing them." },
    { id: "d2", title: "Domains are names", scenario: "After a refactor the Email domain column shows ana, ben and keiko instead of the domains.", start: "sample", patches: [{ file: "Code.gs", find: "s.split(\"@\").pop().toLowerCase()", replace: "s.split(\"@\")[0].toLowerCase()" }], expected: "B2 is example.com", actual: "B2 is ana", symptoms: ["Every email row is wrong", "Websites would still work", "The value is the part before @"], objective: "Find why the wrong half of the address is kept.", hints: ["Look at the domain case.", "What is [0] after split(\"@\")?", "pop() returns the last part."], cause: { question: "What is the cause?", options: ["split(\"@\")[0] takes the part before @ instead of after it", "The email field is missing", "toLowerCase() removes the domain", "The transform name is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "transformJson", expect: [C("B2", "example.com")] }] }, explanation: "A small index mistake changes every row.", prevention: "Keep the transforms test with an email address." },
    { id: "d3", title: "Upper is unknown", scenario: "A colleague typed Upper with a capital U in the mapping. Now Transform stops with: unknown transform \"Upper\". It used to work.", start: "sample", ops: [setM("C4", "Upper")], patches: [{ file: "Code.gs", find: "    const transform = String(r[2] || \"text\").trim().toLowerCase() || \"text\";", replace: "    const transform = String(r[2] || \"text\").trim() || \"text\";" }], expected: "Contacts with TORONTO", actual: "Error: Mapping row 4: unknown transform \"Upper\".", symptoms: ["The message names row 4", "upper in lower case works", "No request was sent"], objective: "Find why a capital letter is refused.", hints: ["Compare the names in TOOL.transforms with the cell.", "Look at how readMapping() cleans the value.", "Someone removed one call."], cause: { question: "What is the cause?", options: ["readMapping() no longer lower-cases the transform name, so Upper does not match upper", "The API is down", "upper was removed from the list", "Row 4 is empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [setM("C4", "Upper")], run: "transformJson", expect: [C("C2", "TORONTO")] }] }, explanation: "People type names in many ways; normalise them before comparing.", prevention: "Add a test with a capitalised transform name." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why explore an API response before writing the mapping?", options: ["To see the exact field paths and types instead of guessing", "Explore makes the request faster", "The mapping needs the JSON Paths sheet to run", "To cache the response"], answer: 0, explain: "A typo in a path is silent.", misconception: "Transform does not read JSON Paths.", codeRef: "h2", concept: "Schema discovery" },
    { id: "q2", category: "concept", type: "mc", q: "Why does transformJson() read the mapping before calling the API?", options: ["A bad mapping then costs no request and changes nothing", "UrlFetchApp needs the titles", "It is required by Sheets", "To sort the records"], answer: 0, explain: "Fail fast.", misconception: "Order matters.", codeRef: "h5", concept: "Safe ordering" },
    { id: "q3", category: "method", type: "mc", q: "Which call lists the keys of an object so visit() can walk into it?", options: ["Object.keys(value)", "value.keys()", "Array.from(value)", "JSON.keys(value)"], answer: 0, explain: "Object.keys returns an array of names.", misconception: "Plain objects have no keys() method.", codeRef: "h2", concept: "Objects" },
    { id: "q4", category: "method", type: "mc", q: "Which expression turns the text \"43.6532\" into a number?", options: ["Number(\"43.6532\")", "\"43.6532\".toNumber()", "parseJSON(\"43.6532\")", "String(43.6532)"], answer: 0, explain: "Number() or parseFloat().", misconception: "Strings have no toNumber().", codeRef: "h4", concept: "Conversion" },
    { id: "q5", category: "prediction", type: "predict", q: "applyTransform(\"abc\", \"number\") returns what?", answer: "\"\" (an empty string)", accept: ["\"\"", "empty", "an empty string", "''"], explain: "isNaN check.", misconception: "Not NaN.", codeRef: "h4", concept: "Conversion" },
    { id: "q6", category: "prediction", type: "predict", q: "collectPaths([{ a: { b: 1 } }]) gives which path?", answer: "a.b", accept: ["a.b"], explain: "Nested keys joined with dots.", misconception: "a itself is not a leaf.", codeRef: "h2", concept: "Recursion" },
    { id: "q7", category: "debugging", type: "mc", q: "One column is empty in every row and there is no error. What do you check first?", options: ["The path in Mapping against JSON Paths", "The API key", "The time zone", "The menu"], answer: 0, explain: "Missing paths give empty cells.", misconception: "Silence is not success.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why keep transforms as named options in a list instead of letting the mapping hold any code?", options: ["Names are safe to type in a sheet and easy to check; code in cells would be unsafe and hard to test", "Sheets cannot hold code", "It is faster", "UrlFetchApp requires it"], answer: 0, explain: "Allowlisted operations.", misconception: "Never eval text from a sheet.", codeRef: "h3", concept: "Safety" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the yesno case: return value === true ? \"Yes\" : value === ____ ? \"No\" : \"\";", answer: "false", accept: ["false"], explain: "Only real booleans.", misconception: "Not !value.", codeRef: "h4", concept: "Booleans" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a JSON source you use (or could use) and three mapping rows you would write for it.", answer: "For example an order API: Order | id | number; Customer | customer.name | text; Paid | paid | yesno.", rubric: ["Names a source", "Gives dotted paths", "Chooses suitable transforms"], explain: "Same tool, new mapping.", misconception: "Explore first.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "JSON exploration and transformation tool", focus: "how the recursive walk finds paths and how named transforms convert values",
    planVars: { API: "a documented JSON API" },
    planTask: "I want a Google Apps Script that explores the JSON from {{API}} (listing every field path with a type and example) and transforms records into rows using a Mapping sheet of Title, Path and Transform.",
    modifyVars: { FEATURES: "An initials transform; a record filter; a count of how many records contain each path" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the mapping check before the request and empty cells for missing values.",
    modifyTitle: "Grow the transformer", modifyWhen: "When you use the tool on more APIs.",
    symptom: "One mapped column is empty for every record",
    constraints: "UrlFetchApp with muteHttpExceptions; check the mapping before the request; named transforms only (no code from cells); no keys in code or cells",
  }),
  tests: [
    { id: "t1", name: "Contacts is right", kind: "local", dataset: "sample", run: "transformJson", expect: [TABLE_CHECK, { type: "log", equals: LOG_T }], explain: "Four transforms." },
    { id: "t2", name: "Explore lists 15 paths", kind: "local", dataset: "sample", run: "exploreJson", expect: [PATHS_CHECK, { type: "rowCount", sheet: "JSON Paths", rows: 16 }, { type: "log", equals: LOG_E }], explain: "In order of first appearance." },
    { id: "t3", name: "One GET per run", kind: "local", dataset: "sample", run: "transformJson", expect: [{ type: "requestCount", count: 1 }, { type: "request", method: "GET", urlIncludes: "/users", header: "Accept" }], explain: "No extra calls." },
    { id: "t4", name: "An unknown transform stops before any request", kind: "local", dataset: "invalid", run: "transformJson", expect: [{ type: "throws", message: "unknown transform \"date\"" }, { type: "requestCount", count: 0 }, { type: "sheetExists", sheet: "Contacts", not: true }], explain: "Fail fast." },
    { id: "t5", name: "Larger: todos with Yes and No", kind: "local", dataset: "larger", run: "transformJson", expect: [{ type: "rowCount", sheet: "Contacts", rows: 9 }, C("C2", "No"), C("C3", "Yes"), C("A9", 5)], explain: "Booleans and numbers." },
    { id: "t6", name: "A 404 stops the transform", kind: "local", dataset: "sample", ops: [{ op: "setFixture", url: URL_USERS, set: { status: 404, body: {} } }], run: "transformJson", expect: [{ type: "throws", message: "The API answered 404" }, { type: "sheetExists", sheet: "Contacts", not: true }], explain: "Nothing written." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupTransform", "setupTransform", "onOpen"], expect: [{ type: "menu", name: "JSON Tool", items: MENU }, { type: "rowCount", sheet: "Mapping", rows: 5 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real API: JSONPlaceholder /users", kind: "manual", manual: "In a test spreadsheet run setupTransform, exploreJson and transformJson, and allow the external request permission. JSON Paths lists the real fields and Contacts fills with 10 fictional people (the real values differ from the lesson's).", explain: "Checked against the real API." },
  ],
  extension: {
    title: "Lists become rows",
    brief: "Add an Explode Path setting: when a record holds a list (for example a list of items), write one row per list item, repeating the record's other mapped fields.",
    requirements: ["Paths inside the list use the item as their root (item.name).", "Records with an empty list still give one row.", "The existing mapping keeps working without the setting."],
    acceptance: ["A record with 3 items gives 3 rows.", "A record with 0 items gives 1 row with empty item columns.", "All existing tests pass."],
    hints: ["flatMap() over records.", "Merge { item } into a copy of the record.", "Explore already lists list paths."],
  },
  reflection: ["Which JSON have you struggled to read?", "Which fields do you really need from it?", "Which values need converting before you can use them?", "What should happen when a field is missing?", "Who else could maintain a mapping sheet?"],
  reliability: {
    runTwice: "Explore and Transform rewrite their sheets each time, so running twice gives the same result.",
    missingData: "Settings and mapping are checked before any request; missing fields become empty cells; values that are not numbers become empty with number.",
    serviceFails: "A code other than 200 or text that is not JSON stops the run before any sheet is written.",
    permissions: "The current spreadsheet and external requests, limited by urlFetchWhitelist to https://jsonplaceholder.typicode.com/.",
    resources: "Rewrites JSON Paths and the Output Sheet. Sends only GET requests; no spreadsheet data leaves Google.",
    recovery: "Fix the mapping and run again.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupTransform() once: it creates Transform Settings for https://jsonplaceholder.typicode.com/users and a four-row Mapping.",
    run: "exploreJson, then transformJson (or the JSON Tool menu after reloading).",
    verify: "JSON Paths lists the fields of the real response; Contacts has 10 fictional people.",
    troubleshoot: [{ problem: "Mapping row N: unknown transform", fix: "Use one of text, number, upper, lower, domain or yesno." }],
    reset: "Delete the JSON Paths, Contacts, Mapping and Transform Settings sheets.",
    apis: [{ name: "JSONPlaceholder", docs: "https://jsonplaceholder.typicode.com/guide", endpoint: URL_USERS, terms: "A free fake REST API for testing and learning; data is fictional." }],
  }),
  recording: {
    hook: "In this lesson we'll explore an unfamiliar JSON response with Apps Script and turn it into clean spreadsheet records with a mapping sheet.",
    objectives: ["Explore JSON paths", "Map fields to columns", "Convert values safely", "Check mappings first"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Nested JSON, guessed fields.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Explore", show: "Run tab.", click: "Function menu → Explore paths → Run", type: "", highlight: "h2", explain: "15 paths.", expected: "JSON Paths.", action: { tab: "run", run: "exploreJson", sheet: "JSON Paths" } },
      { title: "The walk", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Recursion.", expected: "collectPaths highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Mapping", show: "Mapping sheet.", click: "Run tab → Mapping", type: "", highlight: "h3", explain: "Title, path, transform.", expected: "Four rows.", action: { tab: "run", sheet: "Mapping" } },
      { title: "Transform", show: "Run tab.", click: "Function menu → Transform records → Run", type: "", highlight: "h4", explain: "Contacts.", expected: "Contacts.", action: { tab: "run", run: "transformJson", sheet: "Contacts" } },
      { title: "Transforms", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "number, domain, yesno.", expected: "applyTransform highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Requests", show: "Requests tab.", click: "Run tab → Requests", type: "", highlight: "", explain: "One GET.", expected: "The request list.", action: { tab: "run", sheet: "@web" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → The City column is empty", type: "", highlight: "h3", explain: "A silent typo.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the transformer", type: "", highlight: "", explain: "Initials and filters.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We can read any JSON now. Next, we'll build a weather dashboard from a real public API.",
    optional: "Show the larger dataset: todos with Yes and No.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupTransform, exploreJson and transformJson, and allow access.", "Add a mapping row from JSON Paths and transform again."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Explore and Transform JSON into Google Sheets",
    alt: "Turn Nested JSON into Clean Spreadsheet Rows with Apps Script (Paths and Mappings)",
    thumbnail: "A JSON tree with highlighted paths, arrows into neat columns, text \"JSON → Rows\".",
    chapters: ["Nested JSON", "Fetching once", "Walking the tree", "Paths, types, examples", "A mapping sheet", "Named transforms", "Checking first", "Debug a silent typo", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "HTTPResponse", url: "https://developers.google.com/apps-script/reference/url-fetch/http-response" },
    { label: "Range.setValues", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    { label: "JSONPlaceholder guide", url: "https://jsonplaceholder.typicode.com/guide" },
  ],
  glossary: [
    ["Leaf", "A value with no nested fields inside it: text, a number, a boolean, a list or null."],
    ["Path", "Keys joined with dots that lead to one value, such as address.geo.lat."],
    ["Mapping", "Rows that say which path becomes which column, and how it is converted."],
    ["Transform", "A named conversion such as number, upper or domain."],
    ["Recursion", "A function that calls itself for the nested parts of a value."],
    ["Schema", "The shape of the data: which fields exist and what types they hold."],
  ],
};
