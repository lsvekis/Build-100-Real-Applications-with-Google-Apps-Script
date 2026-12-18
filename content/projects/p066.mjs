// Project 66 — Multi-API Data Integration Application. Authored lesson content.
// Source code lives in collections/07-external-apis/project-066-multi-api-data-integration/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { GEO, METEO, FX, FX_RATES } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-066-multi-api-data-integration/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s66.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { todayWeather: S.todayWeather, briefingRow: S.briefingRow });
const STAGE3 = stubFunctions(SRC, { briefingRow: S.briefingRow });

// Sample responses in the documented shapes of Open-Meteo geocoding and forecast and Frankfurter.
const P = {
  Lisbon: { id: 2267057, name: "Lisbon", latitude: 38.71667, longitude: -9.13333, elevation: 45, feature_code: "PPLC", country_code: "PT", timezone: "Europe/Lisbon", population: 517802, country: "Portugal", admin1: "Lisbon", high: 17.8, rain: 0.4 },
  London: { id: 2643743, name: "London", latitude: 51.50853, longitude: -0.12574, elevation: 25, feature_code: "PPLC", country_code: "GB", timezone: "Europe/London", population: 8961989, country: "United Kingdom", admin1: "England", high: 11.2, rain: 3.6 },
  "New York": { id: 5128581, name: "New York", latitude: 40.71427, longitude: -74.00597, elevation: 10, feature_code: "PPL", country_code: "US", timezone: "America/New_York", population: 8804190, country: "United States", admin1: "New York", high: 7.5, rain: 0 },
  Halifax: { id: 6324729, name: "Halifax", latitude: 44.64533, longitude: -63.57239, elevation: 42, feature_code: "PPLA", country_code: "CA", timezone: "America/Halifax", population: 403131, country: "Canada", admin1: "Nova Scotia", high: 2.2, rain: 0 },
  "Paris FR": { id: 2988507, name: "Paris", latitude: 48.85341, longitude: 2.3488, elevation: 42, feature_code: "PPLC", country_code: "FR", timezone: "Europe/Paris", population: 2138551, country: "France", admin1: "Île-de-France", high: 13.1, rain: 1.2 },
  "Paris US": { id: 4717560, name: "Paris", latitude: 33.66094, longitude: -95.55551, elevation: 182, feature_code: "PPLA2", country_code: "US", timezone: "America/Chicago", population: 24782, country: "United States", admin1: "Texas", high: 21.4, rain: 0 },
};
const result = (p) => { const r = Object.assign({}, p); delete r.high; delete r.rain; return r; };
const geoFix = (key, query) => ({ url: GEO, query, body: { results: [result(P[key])], generationtime_ms: 0.6 }, note: "Open-Meteo geocoding (sample) for " + P[key].name });
const wxFix = (key) => ({ url: METEO, query: { latitude: String(P[key].latitude), longitude: String(P[key].longitude) }, body: { latitude: P[key].latitude, longitude: P[key].longitude, timezone: P[key].timezone, daily_units: { time: "iso8601", temperature_2m_max: "°C", precipitation_sum: "mm" }, daily: { time: ["2026-03-16"], temperature_2m_max: [P[key].high], precipitation_sum: [P[key].rain] } }, note: "Open-Meteo forecast (sample) for " + P[key].name });
const HTTP = [
  geoFix("Lisbon", { name: "Lisbon" }), geoFix("London", { name: "London" }), geoFix("New York", { name: "New York" }), geoFix("Halifax", { name: "Halifax" }),
  geoFix("Paris US", { name: "Paris", countryCode: "US" }), geoFix("Paris FR", { name: "Paris" }),
  { url: GEO, query: { name: "Atlantis" }, body: { generationtime_ms: 0.4 }, note: "Open-Meteo geocoding: no results" },
  wxFix("Lisbon"), wxFix("London"), wxFix("New York"), wxFix("Halifax"), wxFix("Paris FR"), wxFix("Paris US"),
  { url: FX + "/latest", query: { base: "CAD" }, body: { amount: 1, base: "CAD", date: "2026-03-13", rates: FX_RATES["2026-03-13"] }, note: "Frankfurter /latest (sample rates)" },
];
const CITIES = (rows) => [["City", "Country code", "Currency"]].concat(rows);
const SAMPLE = [["Lisbon", "PT", "EUR"], ["London", "GB", "GBP"], ["New York", "US", "USD"]];
const ds = (label, sheets) => ({ label, sheets, http: HTTP });
const BRIEFING = [["City", "Country", "Latitude", "Longitude", "Time zone", "High °C", "Rain mm", "Currency", "1 CAD =", "Status"],
  ["Lisbon", "Portugal", 38.71667, -9.13333, "Europe/Lisbon", 17.8, 0.4, "EUR", 0.6428, "OK"],
  ["London", "United Kingdom", 51.50853, -0.12574, "Europe/London", 11.2, 3.6, "GBP", 0.5402, "OK"],
  ["New York", "United States", 40.71427, -74.00597, "America/New_York", 7.5, 0, "USD", 0.6991, "OK"]];
const LOG = "Briefing for 3 city(ies): 3 found, 0 not found; 7 request(s).";
const B_CHECK = { type: "sheetValues", sheet: "City Briefing", values: BRIEFING };
const B = (a1, value) => ({ type: "cell", sheet: "City Briefing", a1, value });
const setC = (a1, value) => ({ op: "setCell", sheet: "Cities", a1, value });
const wx503 = { op: "setFixture", url: METEO, query: { latitude: "51.50853" }, set: { status: 503, body: "Service Unavailable" } };
const MENU = ["Build city briefing→buildBriefing"];
const SUMMARY_FN = `/** Logs the warmest and the wettest city in the briefing. */
function briefingSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BRIEF.outputSheet).getDataRange().getValues().slice(1).filter(r => r[5] !== "");
  if (!rows.length) throw new Error("The briefing has no weather yet.");
  const warm = rows.reduce((a, b) => (b[5] > a[5] ? b : a));
  const wet = rows.reduce((a, b) => (b[6] > a[6] ? b : a));
  const text = "Warmest: " + warm[0] + " " + warm[5] + " °C; Wettest: " + wet[0] + " " + wet[6] + " mm";
  console.log(text);
  return text;
}`;
const POP_PATCH = [
  { file: "Code.gs", find: "timezone: r.timezone, status: \"OK\" });", replace: "timezone: r.timezone, population: r.population || \"\", status: \"OK\" });" },
  { file: "Code.gs", find: "  if (!p.found) return [p.city, \"\", \"\", \"\", \"\", \"\", \"\", p.currency, \"\", p.status];", replace: "  if (!p.found) return [p.city, \"\", \"\", \"\", \"\", \"\", \"\", p.currency, \"\", p.status, \"\"];" },
  { file: "Code.gs", find: "notes.length ? notes.join(\"; \") : \"OK\"];", replace: "notes.length ? notes.join(\"; \") : \"OK\", p.population];" },
  { file: "Code.gs", find: "\"Status\"]].concat(rows);", replace: "\"Status\", \"Population\"]].concat(rows);" },
];
const TRACE = JSON.stringify([
  ["Cities", "Lisbon PT EUR, London GB GBP, New York US USD", "checked codes"],
  ["fetchAll: geocoding × 3", "name, count=1, countryCode", "coordinates and time zones"],
  ["fetchAll: forecast × 3", "latitude, longitude, timezone=Europe/Lisbon …", "today's high and rain"],
  ["fetchAll: Frankfurter × 1", "base=CAD&symbols=EUR,GBP,USD", "three rates"],
  ["briefingRow", "join by city", "Lisbon | Portugal | … | 0.6428 | OK"],
  ["City Briefing", "rewritten", "3 rows, 7 requests"],
]);

export default {
  number: 66,
  difficulty: "Advanced",
  learningMinutes: 65,
  quickVideoMinutes: 10,
  completeVideoMinutes: 25,
  description: "A City Briefing that combines three documented services: Open-Meteo geocoding turns city names into coordinates and time zones, the Open-Meteo forecast gives today's high and rain for those coordinates, and Frankfurter gives the reference rate from Canadian dollars to each city's currency. Requests of one kind are sent together with UrlFetchApp.fetchAll(), the output of one service becomes the input of the next, and a city or service that fails gets an explained status instead of stopping the briefing.",
  problem: "Before trips or calls with offices abroad, someone looks up the weather, the time zone and the exchange rate in three different places for every city.",
  audience: "Travel coordinators, distributed teams and developers who need to join data from more than one API.",
  value: "One click gives a joined, explained table; when one service is down the rest of the briefing still arrives.",
  preview: "With the sample data, Build city briefing sends three geocoding requests together, then three forecast requests together, then one rates request: seven in all. Lisbon shows Portugal, Europe/Lisbon, 17.8 °C and 1 CAD = 0.6428 EUR. If London's forecast fails, London's row still has its place and rate, and its status says the weather is unavailable.",
  prerequisites: ["Projects 61, 63 and 64 (UrlFetchApp, Open-Meteo and Frankfurter).", "Arrays of objects and index-aligned results."],
  services: ["UrlFetchApp (fetch and fetchAll)", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Chain APIs: use one service's output (coordinates) as another's input.",
    "Send several requests at once with UrlFetchApp.fetchAll() and match results by position.",
    "Design for partial failure: explain what is missing per row instead of failing the whole run.",
    "Disambiguate names with documented filters (countryCode).",
    "Count and limit the requests a run sends.",
    "Join results from different sources into one table by a shared key.",
  ],
  concepts: {
    js: [
      { name: "Index alignment", text: "fetchAll() returns responses in the same order as the requests; forecasts[i] belongs to found[i]." },
      { name: "Object.assign()", text: "Builds a place from defaults plus the geocoding result." },
      { name: "filter() then map()", text: "Only found places get a forecast request." },
      { name: "Result objects", text: "{ data } or { error } instead of throwing, so one failure is local." },
      { name: "unique()", text: "One rates request for all distinct currencies." },
    ],
    services: [
      { name: "UrlFetchApp.fetchAll(requests)", text: "Sends several requests together; each request object can set muteHttpExceptions." },
      { name: "UrlFetchApp.fetch(url, params)", text: "Used by earlier projects; fetchAll takes the same options per request." },
    ],
    classes: [
      { name: "City", text: "{ name, country, currency } from the Cities sheet." },
      { name: "Place", text: "{ city, found, country, lat, lng, timezone, status, weather }." },
    ],
    methods: [
      { name: "UrlFetchApp.fetchAll(requests)", returns: "HTTPResponse[]", params: "Object[]", text: "Makes several requests; the responses are in the same order.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
      { name: "HTTPResponse.getResponseCode()", returns: "Integer", params: "", text: "Checked for each response separately.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getResponseCode()" },
      { name: "HTTPResponse.getContentText()", returns: "String", params: "", text: "Parsed per response.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getContentText()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes the joined table.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Looking up a city name without a country and getting a different city with the same name.",
      "Assuming fetchAll() responses come back in a different order, or losing the link between a response and its city.",
      "Letting one failed request throw and lose every other city's data.",
      "Requesting the rate once per city instead of once for all currencies.",
      "Forgetting muteHttpExceptions in each fetchAll() request object.",
    ],
    limitations: [
      "Takes the first geocoding result; ambiguous names need a country code.",
      "Today only; more days need forecast_days and more columns.",
      "fetchAll() still counts every request against your daily quota.",
      "In the lesson every API answers from prepared responses; real values differ.",
    ],
  },
  requirements: [
    "Cities: City | Country code (optional, two letters) | Currency (three letters), at most 10.",
    "Phase 1: geocode all cities with one fetchAll(). Phase 2: forecasts for found places with one fetchAll(). Phase 3: one rates request for all distinct currencies.",
    "City Briefing: City, Country, Latitude, Longitude, Time zone, High °C, Rain mm, Currency, 1 CAD =, Status.",
    "A city or service that fails gets an explanation in Status; the other rows are complete.",
  ],
  entry: "buildBriefing",
  functions: [
    { name: "buildBriefing", label: "Build city briefing", file: "Code.gs" },
    { name: "onOpen", label: "Add the Briefing menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupCities", label: "Create Cities", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Three services, fetchAll, joining and statuses" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Cities" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist for three hosts", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Cities",
  outputSheet: "City Briefing",
  datasets: {
    sample: ds("Sample (Lisbon, London, New York)", { Cities: CITIES(SAMPLE) }),
    larger: ds("Larger (5 cities: Halifax uses the base currency; Atlantis is not found)", { Cities: CITIES(SAMPLE.concat([["Halifax", "CA", "CAD"], ["Atlantis", "", "EUR"]])) }),
    invalid: ds("Invalid (a currency written as a name)", { Cities: CITIES([["Lisbon", "PT", "Euro"], ["London", "GB", "GBP"]]) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "City Briefing after buildBriefing", dataset: "sample", run: "buildBriefing", table: BRIEFING, expect: [B_CHECK] },
    { label: "Execution log of buildBriefing", dataset: "sample", run: "buildBriefing", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Cities (City | Country code | Currency)", "City Briefing (rebuilt)"],
    values: [{ key: "base", value: "CAD", note: "BRIEF: rates are 1 CAD = …" }, { key: "maxCities", value: "10", note: "BRIEF: at most 21 requests per run" }],
    scriptProperties: [],
    folderIds: [],
    api: "Open-Meteo geocoding and forecast (free for non-commercial use, no key) and Frankfurter (free, no key).",
  },
  architecture: {
    stages: [
      { id: "cities", label: "Read the cities", kind: "data", highlight: "h1", input: "Cities", output: "[{ name, country, currency }]", methods: ["Range.getValues()"], text: "Codes checked first.", errors: "Currency must be a three-letter code" },
      { id: "geo", label: "Geocode together", kind: "data", highlight: "h2", input: "Names", output: "Places", methods: ["UrlFetchApp.fetchAll()"], text: "One fetchAll; results by position.", errors: "Place not found" },
      { id: "wx", label: "Forecast and rates", kind: "process", highlight: "h3", input: "Coordinates, currencies", output: "Weather, rates", methods: ["UrlFetchApp.fetchAll()"], text: "Only found places; one rates request.", errors: "Weather unavailable (HTTP 503)" },
      { id: "join", label: "Join and explain", kind: "output", highlight: "h4", input: "Place + weather + rate", output: "City Briefing", methods: ["Range.setValues()"], text: "Status says what is missing.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Codes checked before seven requests", file: "Code.gs", start: "function readCities(values) {", end: "    return { name: String(r[0]).trim(), country, currency };",
      explain: "Country codes are optional but must be two letters (ISO 3166-1 such as PT); currencies must be three letters (EUR). A name like Euro stops the run before any request, with the row number.",
      why: "Seven requests for three cities add up; mistakes in the sheet should cost none.",
      input: "Lisbon | PT | Euro", output: "Cities row 2: Currency must be a three-letter code, such as EUR.",
      methods: ["RegExp.test()"], concepts: ["validation"],
      risks: "Without a country, a common name can match the wrong city (Investigation 1).",
      modify: "Make the country code required." },
    { id: "h2", title: "Several requests at once", file: "Code.gs", start: "function fetchAllJson_(urls) {", end: "      return { error: \"not JSON\" };",
      explain: "fetchAll() takes a list of request objects, each with its own options, and returns the responses in the same order. Every response is turned into { data } or { error }, so a 503 for one city does not throw for all of them.",
      why: "Sending requests together is faster than one by one, and result objects keep failures local.",
      input: "3 geocoding addresses", output: "[{ data }, { data }, { data }]",
      methods: ["UrlFetchApp.fetchAll()", "HTTPResponse.getResponseCode()", "JSON.parse()"], concepts: ["batching", "partial failure"],
      risks: "Without muteHttpExceptions in each request object, one error throws for the whole batch (Investigation 2).",
      modify: "Add a retry for 429 (Project 69)." },
    { id: "h3", title: "One service feeds the next", file: "Code.gs", start: "function pickPlace(city, geo) {", end: "  return Object.assign(base, { found: true, country: r.country, lat: r.latitude, lng: r.longitude, timezone: r.timezone, status: \"OK\" });",
      explain: "The first geocoding result gives the coordinates and the time zone that forecastUrl() needs. A failed lookup or an empty result becomes found: false with a reason, and such places get no forecast request.",
      why: "Chaining is the heart of integration: the output shape of one API must be checked before it becomes the input of the next.",
      input: "Atlantis", output: "found: false, status Place not found",
      methods: ["Object.assign()"], concepts: ["chaining", "joining"],
      risks: "results is absent when nothing is found; reading results[0] without a check would throw.",
      modify: "Keep the population (Exercise 5)." },
    { id: "h4", title: "A row that explains itself", file: "Code.gs", start: "function briefingRow(p, rates) {", end: "  return [p.city, p.country, p.lat, p.lng, p.timezone, w.high === undefined ? \"\" : w.high, w.rain === undefined ? \"\" : w.rain, p.currency, rate, notes.length ? notes.join(\"; \") : \"OK\"];",
      explain: "Each part is checked separately: the weather may have a status, the base currency always has rate 1, a failed rates request or a missing currency adds a note. Status is OK only when everything arrived.",
      why: "People can act on 'Weather unavailable (HTTP 503)'; an empty cell with no explanation looks like a bug.",
      input: "London, weather 503", output: "… | 0.5402 | Weather unavailable (HTTP 503)",
      methods: ["Array.prototype.join()"], concepts: ["partial results"],
      risks: "0 rain is a real value; only undefined becomes empty.",
      modify: "Colour rows that are not OK." },
    { id: "h5", title: "Three phases, seven requests", file: "Code.gs", start: "function buildBriefing() {", end: "  const rows = places.map(p => briefingRow(p, rates));",
      explain: "Phase 1 geocodes every city together. Phase 2 sends forecasts only for places that were found, again together; forecasts[i] belongs to found[i]. Phase 3 sends one rates request for all distinct currencies except the base. The log counts the requests.",
      why: "Planning the phases keeps the request count predictable: cities + found + 1.",
      input: "3 cities", output: "3 + 3 + 1 = 7 requests",
      methods: ["UrlFetchApp.fetchAll()", "Array.prototype.filter()"], concepts: ["orchestration"],
      risks: "Mixing up found and places indexes would attach weather to the wrong city.",
      modify: "Skip the rates phase when every city uses the base currency." },
  ],
  buildSteps: [
    { title: "Look at the cities", action: "Open Cities and the Requests tab.", control: "Data tab", data: "Three cities; prepared responses from three services.", expected: "Which currency does London use?", explain: "GBP", checkpoint: { label: "Cities are loaded", noCode: true, expect: [{ type: "cell", sheet: "Cities", a1: "C3", value: "GBP" }] } },
    { title: "Places from geocoding", action: "Write pickPlace(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Coordinates and time zones; forecasts are requested.", explain: "Chaining.", checkpoint: { label: "Places are found", cases: [{ dataset: "sample", run: "buildBriefing", expect: [B("C2", 38.71667), B("E3", "Europe/London"), { type: "requestCount", count: 7 }] }] } },
    { title: "Today's weather", action: "Write todayWeather(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Highs and rain.", explain: "The first day of daily data.", checkpoint: { label: "Weather is joined", cases: [{ dataset: "sample", run: "buildBriefing", expect: [B("F2", 17.8), B("G3", 3.6)] }] } },
    { title: "Rates and statuses", action: "Finish briefingRow(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Rates and OK statuses.", explain: "Explained rows.", checkpoint: { label: "The briefing is right", cases: [{ dataset: "sample", run: "buildBriefing", expect: [B_CHECK, { type: "log", equals: LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A city in the base currency", start: "sample", predict: { question: "Halifax (CA, CAD) is added. What is its rate?", choices: ["1", "Rate unavailable", "0.6991"], answer: "1" }, change: "Add Halifax | CA | CAD to Cities row 5.", ops: [setC("A5", "Halifax"), setC("B5", "CA"), setC("C5", "CAD")], run: "buildBriefing", expected: "I5 is 1.", expect: [B("I5", 1), B("J5", "OK")], explain: "No request is needed for the base currency." },
    { id: "e2", title: "London's forecast fails", start: "sample", predict: { question: "London's forecast answers 503. What happens to London's row?", choices: ["Place and rate stay; Status explains the weather", "The whole briefing fails", "London disappears"], answer: "Place and rate stay; Status explains the weather" }, change: "Make London's prepared forecast answer 503.", ops: [wx503], run: "buildBriefing", expected: "J3 is Weather unavailable (HTTP 503).", expect: [B("J3", "Weather unavailable (HTTP 503)"), B("I3", 0.5402), B("J2", "OK")], explain: "Partial failure stays local." },
    { id: "e3", title: "Rates service down", start: "sample", predict: { question: "Frankfurter answers 500. Do the weather columns still fill?", choices: ["Yes", "No"], answer: "Yes" }, change: "Make the prepared rates response answer 500.", ops: [{ op: "setFixture", url: FX + "/latest", query: { base: "CAD" }, set: { status: 500, body: "Internal Server Error" } }], run: "buildBriefing", expected: "Statuses say Rate unavailable (HTTP 500); highs are present.", expect: [B("J2", "Rate unavailable (HTTP 500)"), B("F2", 17.8)], explain: "Each service fails on its own." },
    { id: "e4", title: "A city that does not exist", start: "sample", predict: { question: "New York becomes Atlantis (no country). How many requests are sent?", choices: ["6", "7", "4"], answer: "6" }, change: "Set Cities!A4 to Atlantis and clear B4.", ops: [setC("A4", "Atlantis"), setC("B4", "")], run: "buildBriefing", expected: "J4 Place not found; 3 + 2 + 1 requests.", expect: [B("J4", "Place not found"), { type: "requestCount", count: 6 }], explain: "No coordinates, no forecast request." },
    { id: "e5", title: "A smaller limit", start: "sample", predict: { question: "maxCities becomes 2. How many requests are sent for three cities?", choices: ["0", "4", "7"], answer: "0" }, change: "Change BRIEF.maxCities to 2.", patches: [{ file: "Code.gs", find: "  maxCities: 10,", replace: "  maxCities: 2," }], run: "buildBriefing", expected: "Error: at most 2 cities.", expect: [{ type: "throws", message: "at most 2 cities" }, { type: "requestCount", count: 0 }], explain: "Limits are checked first." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Count the phases", objective: "Read how the services are combined.", instructions: "Build the briefing, open the Requests tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Which service returns time zones?", "How many times is fetchAll called?"], verify: { answers: [{ q: "How many requests does one briefing send for three cities?", accept: ["7", "seven"] }, { q: "Which service provides each city's time zone?", accept: ["geocoding", "Open-Meteo geocoding", "the geocoding API"] }, { q: "How many fetchAll() calls does one briefing make?", accept: ["3", "three"] }] }, solution: { text: "7; the geocoding API; 3." }, explanation: "Phases make the count predictable." },
    { id: "x2", kind: "modify", title: "Rename the output", objective: "Change configuration.", instructions: "Write the briefing to a sheet called Briefing.", starter: { dataset: "sample", code: "solution" }, expected: "A Briefing sheet.", hints: ["BRIEF.outputSheet.", "Top of Code.gs.", "\"Briefing\"."], verify: { cases: [{ dataset: "sample", run: "buildBriefing", expect: [{ type: "sheetExists", sheet: "Briefing" }, { type: "cell", sheet: "Briefing", a1: "I2", value: 0.6428 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  outputSheet: \"City Briefing\",", replace: "  outputSheet: \"Briefing\"," }] }, explanation: "One name, one place." },
    { id: "x3", kind: "build", title: "A summary line", objective: "Read the joined table.", instructions: "Add briefingSummary(): it logs Warmest: Lisbon 17.8 °C; Wettest: London 3.6 mm", starter: { dataset: "sample", code: "solution" }, expected: "Warmest: Lisbon 17.8 °C; Wettest: London 3.6 mm", hints: ["Skip rows without a high.", "reduce() keeps the larger row.", "High is column F (index 5), rain column G (index 6)."], verify: { cases: [{ dataset: "sample", runs: ["buildBriefing", "briefingSummary"], expect: [{ type: "log", equals: "Warmest: Lisbon 17.8 °C; Wettest: London 3.6 mm" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function unique(list) {", replace: SUMMARY_FN + "\n\nfunction unique(list) {" }] }, explanation: "Joined data answers new questions." },
    { id: "x4", kind: "test", title: "Test the base currency", objective: "Protect a special case.", instructions: "Add a test: a CAD place has rate 1 even when the rates service failed. Verify runs your tests on the real code and on a version without the base-currency rule.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["briefingRow(Object.assign({}, place, { currency: \"CAD\", weather: {} }), { error: \"HTTP 500\" })[8].", "It should be 1.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (p.currency === BRIEF.base) rate = 1;\n  else if (rates.error)", replace: "  if (rates.error)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a lost base-currency rule" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"missing parts are explained, not hidden\"", replace: "    test_(\"the base currency is always 1\", () => {\n      assertEqual_(briefingRow(Object.assign({}, place, { currency: \"CAD\", weather: {} }), { error: \"HTTP 500\" })[8], 1);\n    }),\n    test_(\"missing parts are explained, not hidden\"" }] }, explanation: "Special cases are easy to lose in a refactor." },
    { id: "x5", kind: "extend", title: "Population", objective: "Carry another field through the chain.", instructions: "Add a Population column after Status, from the geocoding result (empty when not found).", starter: { dataset: "sample", code: "solution" }, expected: "K1 Population, K2 517802.", hints: ["Keep population in pickPlace().", "Add it to both returns of briefingRow().", "Add the header."], verify: { cases: [{ dataset: "sample", run: "buildBriefing", expect: [B("K1", "Population"), B("K2", 517802), B("K4", 8804190)] }] }, solution: { patches: POP_PATCH }, explanation: "Every field you keep must be carried through each step." },
  ],
  investigations: [
    { id: "d1", title: "The Paris office is in France", scenario: "The company's Paris office is in Texas. The briefing shows Europe/Paris and 13.1 °C, and the team scheduled a call at the wrong hour.", start: "sample", ops: [setC("A2", "Paris"), setC("B2", ""), setC("C2", "USD")], expected: "Paris | United States | … | America/Chicago", actual: "Paris | France | … | Europe/Paris", symptoms: ["Status is OK", "The country is France", "Country code is empty in Cities"], objective: "Find why the wrong Paris was chosen.", hints: ["Look at the geocoding request.", "What does count=1 return for a common name?", "Which parameter limits the country?"], cause: { question: "What is the cause?", options: ["Without a country code the best-known Paris (France) is the first result", "The forecast API is wrong", "USD is not supported", "The time zone parameter is missing"], answer: 0 }, fix: { solution: false, ops: [setC("B2", "US")] }, verify: { cases: [{ useCurrentState: true, run: "buildBriefing", expect: [B("B2", "United States"), B("E2", "America/Chicago")] }] }, explanation: "Names are ambiguous; documented filters such as countryCode make them precise.", prevention: "Make the country code required for important places." },
    { id: "d2", title: "One failure stops everything", scenario: "After a cleanup of fetchAllJson_(), a single forecast error makes the whole briefing fail with an exception.", start: "sample", ops: [wx503], patches: [{ file: "Code.gs", find: "urls.map(url => ({ url: url, muteHttpExceptions: true }))", replace: "urls.map(url => ({ url: url }))" }], expected: "London's row says Weather unavailable (HTTP 503); others are OK", actual: "Exception: Request failed for https://api.open-meteo.com/v1/forecast?latitude=51.50853… returned code 503", symptoms: ["The whole run stops", "Only London's forecast failed", "The message suggests muteHttpExceptions"], objective: "Find why one error stops the batch.", hints: ["Read the exception's last words.", "Look at the request objects in fetchAllJson_().", "Each request needs its own option."], cause: { question: "What is the cause?", options: ["The request objects no longer set muteHttpExceptions, so fetchAll() throws on the first error code", "London does not exist", "fetchAll() cannot send three requests", "The rates service failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [wx503], run: "buildBriefing", expect: [B("J3", "Weather unavailable (HTTP 503)"), B("J2", "OK")] }] }, explanation: "In fetchAll() the options belong to each request object.", prevention: "Keep the 503 experiment as a test." },
    { id: "d3", title: "No highs anywhere", scenario: "After someone changed todayWeather() to use \"tomorrow\", every High and Rain cell is empty, but statuses say OK.", start: "sample", patches: [{ file: "Code.gs", find: "  return { high: d.temperature_2m_max[0], rain: d.precipitation_sum[0] };", replace: "  return { high: d.temperature_2m_max[1], rain: d.precipitation_sum[1] };" }], expected: "F2 is 17.8", actual: "F2 to G4 are empty; Status OK", symptoms: ["No error", "Statuses are OK", "The forecast asks for forecast_days=1"], objective: "Find why the weather is empty.", hints: ["How many days are requested?", "What is at index 1 of a one-element array?", "Compare with the request."], cause: { question: "What is the cause?", options: ["Index 1 does not exist when only one day is requested, so the values are undefined", "The forecast API failed", "The time zone is wrong", "The rates overwrote the weather"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildBriefing", expect: [B("F2", 17.8)] }] }, explanation: "The request and the reading code must agree; a mismatch is silent.", prevention: "Treat a missing value as a status, not an empty cell." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are forecasts requested only after geocoding?", options: ["The forecast needs the coordinates that geocoding returns", "The forecast API is slower", "fetchAll() requires it", "To save memory"], answer: 0, explain: "Chaining.", misconception: "Some steps cannot run in parallel.", codeRef: "h5", concept: "Chaining" },
    { id: "q2", category: "concept", type: "mc", q: "Why does each row have a Status instead of the run throwing?", options: ["So one failing city or service does not hide the rest", "Statuses are faster", "Sheets cannot show errors", "fetchAll() cannot throw"], answer: 0, explain: "Partial failure.", misconception: "All-or-nothing is not always right.", codeRef: "h4", concept: "Partial failure" },
    { id: "q3", category: "method", type: "mc", q: "In which order does UrlFetchApp.fetchAll() return the responses?", options: ["The same order as the requests", "The order they finish", "Alphabetical by address", "Random"], answer: 0, explain: "Index alignment.", misconception: "Do not sort the responses.", codeRef: "h2", concept: "fetchAll" },
    { id: "q4", category: "method", type: "mc", q: "Where does muteHttpExceptions go when you use fetchAll()?", options: ["In each request object", "In a second argument", "In the manifest", "It cannot be used"], answer: 0, explain: "{ url, muteHttpExceptions: true }.", misconception: "fetchAll() has no shared options argument.", codeRef: "h2", concept: "fetchAll" },
    { id: "q5", category: "prediction", type: "predict", q: "Four cities, one not found, two currencies other than the base. How many requests?", answer: "8", accept: ["8", "eight"], explain: "4 + 3 + 1.", misconception: "Rates are one request for all currencies.", codeRef: "h5", concept: "Request count" },
    { id: "q6", category: "prediction", type: "predict", q: "pickPlace({ name: \"X\", currency: \"EUR\" }, { data: {} }).status is what?", answer: "Place not found", accept: ["Place not found"], explain: "No results key.", misconception: "Not an exception.", codeRef: "h3", concept: "Empty results" },
    { id: "q7", category: "debugging", type: "mc", q: "A city shows a plausible but wrong country and time zone. What do you check first?", options: ["Whether a country code was given for that city", "The rates API", "The forecast days", "The menu"], answer: 0, explain: "Ambiguous names.", misconception: "Status OK does not mean correct.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is there one rates request instead of one per city?", options: ["Frankfurter accepts several symbols at once, so one request serves every city", "Rates change slowly", "fetchAll() limits it", "Cities share currencies"], answer: 0, explain: "Fewer requests, same data.", misconception: "Read the API docs for batch options.", codeRef: "h5", concept: "Efficiency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the geocoding parameter that limits results to one country: ____=PT", answer: "countryCode", accept: ["countryCode"], explain: "Documented by Open-Meteo.", misconception: "Not country=.", codeRef: "h1", concept: "Parameters" },
    { id: "q10", category: "transfer", type: "short", q: "Which two or three sources would you join for your own work, and what key connects them?", answer: "For example orders (customer id) + a CRM (customer id) + shipping (tracking number); or addresses + geocoding + weather.", rubric: ["Names sources", "Names the joining key", "Mentions partial failure"], explain: "Same pattern.", misconception: "The key decides correctness.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "multi-API city briefing", focus: "how three services are chained with fetchAll() and how partial failures are explained per row",
    planVars: { API: "Open-Meteo geocoding and forecast plus Frankfurter rates" },
    planTask: "I want a Google Apps Script that combines {{API}}: geocode each city, get today's weather for its coordinates, add the exchange rate, and write a joined table with a status for anything missing.",
    modifyVars: { FEATURES: "A population column; a summary line; required country codes" },
    modifyTask: "Add these features: {{FEATURES}}. Keep fetchAll() with muteHttpExceptions per request, partial-failure statuses and the request limit.",
    modifyTitle: "Grow the briefing", modifyWhen: "When the briefing is used before every trip.",
    symptom: "One failed request makes the whole briefing fail",
    constraints: "UrlFetchApp.fetchAll() with muteHttpExceptions in each request; documented parameters only; per-row statuses; at most 10 cities; no keys in code; urlFetchWhitelist for three hosts",
  }),
  tests: [
    { id: "t1", name: "The briefing is right", kind: "local", dataset: "sample", run: "buildBriefing", expect: [B_CHECK, { type: "log", equals: LOG }], explain: "Three services joined." },
    { id: "t2", name: "Seven requests with the documented parameters", kind: "local", dataset: "sample", run: "buildBriefing", expect: [{ type: "requestCount", count: 7 }, { type: "request", urlIncludes: ["name=New%20York", "countryCode=US"] }, { type: "request", urlIncludes: ["timezone=Europe%2FLisbon", "forecast_days=1"] }, { type: "request", urlIncludes: "symbols=EUR%2CGBP%2CUSD" }], explain: "3 + 3 + 1." },
    { id: "t3", name: "A failed forecast stays local", kind: "local", dataset: "sample", ops: [wx503], run: "buildBriefing", expect: [B("J3", "Weather unavailable (HTTP 503)"), B("F3", ""), B("J4", "OK")], explain: "Partial failure." },
    { id: "t4", name: "A bad currency stops before any request", kind: "local", dataset: "invalid", run: "buildBriefing", expect: [{ type: "throws", message: "Cities row 2: Currency must be a three-letter code" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "Larger: base currency and a missing city", kind: "local", dataset: "larger", run: "buildBriefing", expect: [B("I5", 1), B("J6", "Place not found"), { type: "requestCount", count: 10 }, { type: "log", equals: "Briefing for 5 city(ies): 4 found, 1 not found; 10 request(s)." }], explain: "5 + 4 + 1." },
    { id: "t6", name: "Rates down, weather still there", kind: "local", dataset: "sample", ops: [{ op: "setFixture", url: FX + "/latest", query: { base: "CAD" }, set: { status: 500, body: "x" } }], run: "buildBriefing", expect: [B("J4", "Rate unavailable (HTTP 500)"), B("F4", 7.5)], explain: "Independent failures." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupCities", "setupCities", "onOpen"], expect: [{ type: "menu", name: "Briefing", items: MENU }, { type: "rowCount", sheet: "Cities", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real APIs: Open-Meteo and Frankfurter", kind: "manual", manual: "In a test spreadsheet run setupCities and buildBriefing, and allow access. Check that Lisbon, London and New York have today's weather and rates, and that the time zones are right.", explain: "Checked against the real services." },
  ],
  extension: {
    title: "Local time and working hours",
    brief: "Add a Local time column (Utilities.formatDate with each place's time zone) and a Working hours? column (09:00–17:00 on a weekday).",
    requirements: ["Use the time zone from geocoding.", "No extra request.", "Explain in a note that the time is when the briefing was built."],
    acceptance: ["In mid-March Lisbon shows a time four hours ahead of Toronto (five after Europe changes its clocks on 29 March).", "Not-found cities stay empty.", "All existing tests pass."],
    hints: ["Utilities.formatDate(new Date(), p.timezone, \"HH:mm\").", "\"u\" gives the day of the week as a number.", "Keep it in briefingRow()."],
  },
  reflection: ["Which questions need data from more than one source?", "What connects those sources?", "Which source fails most often?", "What should a row say when one part is missing?", "How many requests can you afford per day?"],
  reliability: {
    runTwice: "Each run rewrites City Briefing with current data; running twice gives the same layout.",
    missingData: "Codes are checked first; a city that is not found, a failed forecast or a missing rate is explained in Status.",
    serviceFails: "Each service and each city fails on its own; the other rows are complete.",
    permissions: "The current spreadsheet and external requests, limited by urlFetchWhitelist to the three documented hosts.",
    resources: "Rewrites City Briefing. Sends only city names, coordinates and currency codes; no spreadsheet data.",
    recovery: "Add a country code or wait for the service, then build again.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupCities() once: it creates Cities with Lisbon, London and New York.",
    run: "buildBriefing (or Briefing → Build city briefing after reloading).",
    verify: "City Briefing has three rows with today's weather, time zones and rates.",
    troubleshoot: [{ problem: "Place not found", fix: "Check the spelling and add the two-letter country code." }],
    reset: "Delete the City Briefing and Cities sheets.",
    apis: [
      { name: "Open-Meteo geocoding API", docs: "https://open-meteo.com/en/docs/geocoding-api", endpoint: GEO, terms: "Free for non-commercial use without a key; commercial use needs a paid plan." },
      { name: "Open-Meteo forecast API", docs: "https://open-meteo.com/en/docs", endpoint: METEO, terms: "Free for non-commercial use without a key; commercial use needs a paid plan." },
      { name: "Frankfurter", docs: "https://frankfurter.dev", endpoint: FX + "/latest", terms: "Free and open source, no key; reference rates, not trading prices." },
    ],
  }),
  recording: {
    hook: "In this lesson we'll combine three free APIs in one Google Sheet with Apps Script, and keep the briefing useful even when one of them fails.",
    objectives: ["Chain APIs", "fetchAll()", "Partial failure", "Joining by key"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Three lookups per city.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Cities", show: "Cities.", click: "Run tab → Cities", type: "", highlight: "h1", explain: "Names and codes.", expected: "Three cities.", action: { tab: "run", sheet: "Cities" } },
      { title: "Three phases", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "3 + 3 + 1.", expected: "buildBriefing highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Build", show: "Run tab.", click: "Function menu → Build city briefing → Run", type: "", highlight: "h4", explain: "Joined table.", expected: "City Briefing.", action: { tab: "run", run: "buildBriefing", sheet: "City Briefing" } },
      { title: "Requests", show: "Requests tab.", click: "Run tab → Requests", type: "", highlight: "h2", explain: "Seven requests.", expected: "The request list.", action: { tab: "run", sheet: "@web" } },
      { title: "fetchAll", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Results by position.", expected: "fetchAllJson_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "A failure", show: "Experiment 2.", click: "Experiments → London's forecast fails", type: "", highlight: "h4", explain: "Local status.", expected: "Weather unavailable.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → The Paris office is in France", type: "", highlight: "h1", explain: "Ambiguous names.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the briefing", type: "", highlight: "", explain: "Population and summaries.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We can combine services safely. Next, we'll validate API responses and report every problem we find.",
    optional: "Show the larger dataset: Halifax at rate 1 and Atlantis not found.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupCities and buildBriefing, and allow access.", "Add a city of your own with its country code."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Combine Several APIs in Google Sheets with UrlFetchApp.fetchAll",
    alt: "Geocoding + Weather + Exchange Rates in One Sheet with Apps Script",
    thumbnail: "Three API icons flowing into one table, text \"3 APIs → 1 Sheet\".",
    chapters: ["Three lookups per city", "Planning the phases", "Geocoding", "fetchAll and order", "Forecasts by coordinates", "One rates request", "Explained rows", "Partial failure", "Debug the wrong Paris", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp.fetchAll", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
    { label: "HTTPResponse", url: "https://developers.google.com/apps-script/reference/url-fetch/http-response" },
    { label: "Open-Meteo geocoding API", url: "https://open-meteo.com/en/docs/geocoding-api" },
    { label: "Open-Meteo forecast API", url: "https://open-meteo.com/en/docs" },
    { label: "Frankfurter documentation", url: "https://frankfurter.dev" },
  ],
  glossary: [
    ["Geocoding", "Turning a place name into coordinates."],
    ["Chaining", "Using one service's output as another's input."],
    ["Batch request", "Several requests sent together, such as with fetchAll()."],
    ["Partial failure", "Some parts of a run fail while others succeed."],
    ["Join", "Combining records from different sources by a shared key."],
    ["Disambiguation", "Choosing the right one of several things with the same name."],
  ],
};
