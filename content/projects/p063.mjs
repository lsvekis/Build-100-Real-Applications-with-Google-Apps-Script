// Project 63 — Public Weather Data Dashboard. Authored lesson content.
// Source code lives in collections/07-external-apis/project-063-public-weather-data-dashboard/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { METEO, meteo } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-063-public-weather-data-dashboard/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s63.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { forecastRows: S.forecastRows, describeCode: S.describeCode, alertFor: S.alertFor });
const STAGE3 = stubFunctions(SRC, { describeCode: S.describeCode, alertFor: S.alertFor });

const DAYS = ["2026-03-16", "2026-03-17", "2026-03-18"];
const d3 = (rows) => rows.map((r, i) => [DAYS[i]].concat(r));
const PLACES = {
  Toronto: [43.6532, -79.3832, d3([[4.1, -2.5, 0, 3], [6.3, 0.4, 12.4, 63], [2.0, -3.1, 1.2, 71]])],
  Halifax: [44.6488, -63.5752, d3([[2.2, -4.0, 0, 1], [3.0, -1.2, 0.6, 51], [5.5, 0.3, 15.8, 65]])],
  Calgary: [51.0447, -114.0719, d3([[8.4, -6.3, 0, 0], [10.2, -2.0, 0, 2], [-1.5, -8.4, 4.0, 73]])],
  Vancouver: [49.2827, -123.1207, d3([[11.2, 5.1, 22.0, 65], [12.0, 6.4, 8.5, 80], [10.5, 4.2, 3.1, 61]])],
  Montreal: [45.5019, -73.5674, d3([[3.5, -3.0, 0.2, 3], [5.1, -0.8, 9.9, 63], [1.2, -5.5, 2.4, 71]])],
};
const LOC = (names) => [["Name", "Latitude", "Longitude"]].concat(names.map(n => [n, PLACES[n][0], PLACES[n][1]]));
const FIX = (names) => names.map(n => meteo(PLACES[n][0], PLACES[n][1], PLACES[n][2]));
const SAMPLE = ["Toronto", "Halifax", "Calgary"];
const LARGER = SAMPLE.concat(["Vancouver", "Montreal"]);
const ds = (label, sheets, http) => ({ label, sheets, http });
const DASH = [["Location", "Date", "High °C", "Low °C", "Rain mm", "Conditions", "Alert"],
  ["Toronto", "'2026-03-16", 4.1, -2.5, 0, "Overcast", ""],
  ["Toronto", "'2026-03-17", 6.3, 0.4, 12.4, "Rain", "Heavy rain"],
  ["Toronto", "'2026-03-18", 2, -3.1, 1.2, "Light snow", ""],
  ["Halifax", "'2026-03-16", 2.2, -4, 0, "Mainly clear", ""],
  ["Halifax", "'2026-03-17", 3, -1.2, 0.6, "Light drizzle", ""],
  ["Halifax", "'2026-03-18", 5.5, 0.3, 15.8, "Heavy rain", "Heavy rain"],
  ["Calgary", "'2026-03-16", 8.4, -6.3, 0, "Clear sky", ""],
  ["Calgary", "'2026-03-17", 10.2, -2, 0, "Partly cloudy", ""],
  ["Calgary", "'2026-03-18", -1.5, -8.4, 4, "Snow", ""]];
const LOG = "Weather for 3 location(s), 3 day(s) each: 9 row(s), 2 alert(s).";
const DASH_CHECK = { type: "sheetValues", sheet: "Weather Dashboard", values: DASH };
const W = (a1, value) => ({ type: "cell", sheet: "Weather Dashboard", a1, value });
const setL = (a1, value) => ({ op: "setCell", sheet: "Locations", a1, value });
const fail429 = { op: "setFixture", url: METEO, query: { latitude: "44.6488" }, set: { status: 429, body: { error: true, reason: "Too many requests" } } };
const MENU = ["Refresh forecast→refreshWeather"];
const SUMMARY_FN = `/** Logs the wettest and the warmest day on the dashboard. */
function summarizeWeather() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(WEATHER.dashboardSheet).getDataRange().getValues().slice(1);
  if (!rows.length) throw new Error("The dashboard is empty. Refresh the forecast first.");
  const wettest = rows.reduce((a, b) => (b[4] > a[4] ? b : a));
  const warmest = rows.reduce((a, b) => (b[2] > a[2] ? b : a));
  const text = "Wettest: " + wettest[0] + " " + wettest[1] + " " + wettest[4] + " mm; Warmest: " + warmest[0] + " " + warmest[1] + " " + warmest[2] + " °C";
  console.log(text);
  return text;
}`;
const SNOW_PATCH = [
  { file: "Code.gs", find: "    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain)];", replace: "    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain, d.weather_code[i])];" },
  { file: "Code.gs", find: "function alertFor(high, rain) {\n  const alerts = [];", replace: "function alertFor(high, rain, code) {\n  const alerts = [];\n  if ([71, 73, 75].indexOf(code) >= 0) alerts.push(\"Snow\");" },
];
const TRACE = JSON.stringify([
  ["Locations", "3 rows", "Toronto, Halifax, Calgary with coordinates"],
  ["forecastUrl(Toronto)", "latitude, longitude, daily, timezone, forecast_days=3", "one documented address"],
  ["UrlFetchApp.fetch × 3", "GET api.open-meteo.com/v1/forecast", "200, daily arrays of 3 days"],
  ["forecastRows", "time[i], max[i], min[i], rain[i], code[i]", "3 rows per place"],
  ["describeCode / alertFor", "63, 12.4 mm", "Rain, Heavy rain"],
  ["Weather Dashboard", "rewritten", "header + 9 rows, 2 alerts"],
]);

export default {
  number: 63,
  difficulty: "Intermediate",
  learningMinutes: 50,
  quickVideoMinutes: 8,
  completeVideoMinutes: 20,
  description: "A weather dashboard in Google Sheets. A Locations sheet lists places by latitude and longitude; the script asks the Open-Meteo forecast API for a three-day daily forecast for each place and writes one row per day with the high, the low, the rain total, the conditions in words and simple alerts. Open-Meteo is free for non-commercial use without a key; the lesson runs on prepared responses in Open-Meteo's documented format.",
  problem: "A team checks the weather for several sites every morning in different apps and copies the numbers into an email. It takes time and nobody sees all the sites side by side.",
  audience: "Facilities, events and field teams; teachers using real data in class.",
  value: "One refresh shows every site side by side with alerts you choose, in a sheet you can sort, chart and share.",
  preview: "With the sample data, Refresh forecast sends three requests (Toronto, Halifax and Calgary) and writes nine rows to Weather Dashboard. Toronto's second day shows 12.4 mm of rain and a Heavy rain alert; Halifax's third day too. Codes such as 63 are written as words (Rain).",
  prerequisites: ["Project 61 (UrlFetchApp and checking responses).", "Building query strings (covered here)."],
  services: ["UrlFetchApp", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Build a documented API address with query parameters and encodeURIComponent().",
    "Read column-shaped (parallel array) JSON and turn it into rows.",
    "Translate codes from a documented table into words.",
    "Keep thresholds in a configuration object and derive alerts from them.",
    "Check coordinates before sending any request.",
    "Read an API's terms: free for some uses does not mean free for every use.",
  ],
  concepts: {
    js: [
      { name: "Query strings", text: "key=value pairs joined with &, each value encoded with encodeURIComponent()." },
      { name: "Parallel arrays", text: "daily.time[i] belongs with daily.temperature_2m_max[i]; one index, one day." },
      { name: "Lookup object", text: "{ 63: \"Rain\" } turns a code into words; || gives a fallback." },
      { name: "Number() and isNaN()", text: "Coordinates must be real numbers within range." },
      { name: "concat()", text: "Adds each place's rows to one table." },
    ],
    services: [
      { name: "UrlFetchApp.fetch(url, params)", text: "One GET request per place." },
      { name: "Range.setNumberFormat(\"@\")", text: "Keeps ISO dates such as 2026-03-16 as plain text." },
    ],
    classes: [
      { name: "Location", text: "{ name, lat, lng } from the Locations sheet." },
      { name: "Forecast response", text: "{ daily: { time: [...], temperature_2m_max: [...], … }, daily_units: { … } } as documented by Open-Meteo." },
    ],
    methods: [
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Makes the request.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
      { name: "HTTPResponse.getResponseCode()", returns: "Integer", params: "", text: "200 means OK; 429 means too many requests.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getResponseCode()" },
      { name: "Range.setNumberFormat(format)", returns: "Range", params: "String", text: "\"@\" means plain text.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String)" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes the dashboard.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Swapping latitude and longitude.",
      "Building the address by hand without encoding the time zone (America/Toronto contains a slash).",
      "Reading daily.time as a list of objects instead of parallel arrays.",
      "Assuming a free API is free for commercial use.",
      "Refreshing every minute and hitting rate limits; forecasts change a few times a day.",
    ],
    limitations: [
      "Daily values only; hourly forecasts need other parameters.",
      "Units are the API's defaults (°C and mm).",
      "Alerts are simple thresholds, not official weather warnings.",
      "In the lesson the API answers from prepared responses; real forecasts differ.",
    ],
  },
  requirements: [
    "Locations: Name | Latitude | Longitude, up to 10 places, checked before any request.",
    "refreshWeather(): one documented forecast request per place with daily, timezone and forecast_days.",
    "Weather Dashboard: Location, Date, High °C, Low °C, Rain mm, Conditions, Alert; one row per place and day.",
    "A code other than 200, text that is not JSON or a response without daily data stops the refresh and leaves the dashboard as it was.",
  ],
  entry: "refreshWeather",
  functions: [
    { name: "refreshWeather", label: "Refresh forecast", file: "Code.gs" },
    { name: "onOpen", label: "Add the Weather menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupLocations", label: "Create Locations", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Locations, the address, rows, codes and alerts" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Locations with three cities" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Locations",
  outputSheet: "Weather Dashboard",
  datasets: {
    sample: ds("Sample (3 places, 3 days each)", { Locations: LOC(SAMPLE) }, FIX(SAMPLE)),
    larger: ds("Larger (5 places, a very wet day in Vancouver)", { Locations: LOC(LARGER) }, FIX(LARGER)),
    invalid: ds("Invalid (latitude and longitude swapped for Calgary)", { Locations: [["Name", "Latitude", "Longitude"], ["Toronto", 43.6532, -79.3832], ["Calgary", -114.0719, 51.0447]] }, FIX(SAMPLE)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Weather Dashboard after refreshWeather", dataset: "sample", run: "refreshWeather", table: DASH, expect: [DASH_CHECK] },
    { label: "Execution log of refreshWeather", dataset: "sample", run: "refreshWeather", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Locations (Name | Latitude | Longitude)", "Weather Dashboard (rebuilt by every refresh)"],
    values: [{ key: "days", value: "3", note: "WEATHER: forecast_days" }, { key: "rainAlertMm", value: "10", note: "WEATHER: Heavy rain at this total or more" }, { key: "heatAlertC", value: "30", note: "WEATHER: Heat at this high or more" }, { key: "timezone", value: "America/Toronto", note: "WEATHER: dates are local days" }],
    scriptProperties: [],
    folderIds: [],
    api: "Open-Meteo forecast API (https://open-meteo.com/en/docs): free for non-commercial use without a key; commercial use needs a paid plan.",
  },
  architecture: {
    stages: [
      { id: "places", label: "Read the places", kind: "data", highlight: "h1", input: "Locations", output: "[{ name, lat, lng }]", methods: ["Range.getValues()"], text: "Checked before any request.", errors: "Latitude must be a number between -90 and 90" },
      { id: "url", label: "Build the address", kind: "process", highlight: "h2", input: "A place", output: "Forecast URL", methods: ["encodeURIComponent()"], text: "Documented parameters only.", errors: "" },
      { id: "fetch", label: "Fetch each forecast", kind: "data", highlight: "h5", input: "3 addresses", output: "3 responses", methods: ["UrlFetchApp.fetch()"], text: "Every response checked.", errors: "The weather API answered 429 …" },
      { id: "rows", label: "Rows, words and alerts", kind: "output", highlight: "h3", input: "Daily arrays", output: "Weather Dashboard", methods: ["Range.setValues()"], text: "One row per place and day.", errors: "has no daily data" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Coordinates checked first", file: "Code.gs", start: "function readLocations(values) {", end: "    return { name: String(r[0]).trim(), lat, lng };",
      explain: "Rows without a name are skipped. Latitude must be a number from -90 to 90 and longitude from -180 to 180; an empty cell is refused too, because Number(\"\") is 0, which is a real place in the ocean. The message names the row.",
      why: "Swapped or empty coordinates would ask for the wrong place's weather without any error from the API.",
      input: "Calgary | -114.0719 | 51.0447", output: "Locations row 3: Latitude must be a number between -90 and 90.",
      methods: ["Number()", "isNaN()"], concepts: ["validation"],
      risks: "Checking only isNaN would accept 0 for an empty cell.",
      modify: "Allow up to 20 places." },
    { id: "h2", title: "A documented address", file: "Code.gs", start: "function forecastUrl(loc) {", end: "  return WEATHER.api + \"?\" + Object.keys(params).map(k => k + \"=\" + encodeURIComponent(params[k])).join(\"&\");",
      explain: "The parameters are exactly the ones in Open-Meteo's documentation: latitude, longitude, daily (a comma-separated list of variables), timezone (needed when you ask for daily values) and forecast_days. encodeURIComponent() turns the slash in America/Toronto and the commas into safe characters.",
      why: "An object of parameters is easier to read and change than one long string, and encoding prevents broken addresses.",
      input: "Toronto (43.6532, -79.3832)", output: "…/forecast?latitude=43.6532&longitude=-79.3832&daily=temperature_2m_max%2C…&timezone=America%2FToronto&forecast_days=3",
      methods: ["encodeURIComponent()", "Array.prototype.join()"], concepts: ["query strings"],
      risks: "Inventing parameters the API does not document gives errors or silently ignored values.",
      modify: "Add precipitation_probability_max to daily." },
    { id: "h3", title: "Parallel arrays become rows", file: "Code.gs", start: "function forecastRows(loc, data) {", end: "    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain)];",
      explain: "Open-Meteo returns one array per variable: daily.time, daily.temperature_2m_max and so on, all the same length. map() over time gives the index i, which picks the matching value from every other array. A response without daily.time is refused.",
      why: "Column-shaped JSON is common in data APIs; spreadsheets need row-shaped data.",
      input: "time[1] 2026-03-17, max[1] 6.3, rain[1] 12.4, code[1] 63", output: "Toronto | 2026-03-17 | 6.3 | 0.4 | 12.4 | Rain | Heavy rain",
      methods: ["Array.prototype.map()"], concepts: ["reshaping data"],
      risks: "Using the wrong array (min for max) gives plausible but wrong numbers (Investigation 2).",
      modify: "Add a Snow alert (Exercise 5)." },
    { id: "h4", title: "Codes in words, thresholds as alerts", file: "Code.gs", start: "function describeCode(code) {", end: "  if (typeof high === \"number\" && high >= WEATHER.heatAlertC) alerts.push(\"Heat\");",
      explain: "The WMO weather codes listed in Open-Meteo's documentation are mapped to short words; an unknown code is shown as Code N rather than hidden. alertFor() compares the rain total and the high with thresholds from WEATHER.",
      why: "People scan words and alerts faster than numbers and codes.",
      input: "code 63, rain 12.4", output: "Rain, Heavy rain",
      methods: ["Array.prototype.join()"], concepts: ["lookup tables", "thresholds"],
      risks: "These alerts are not official warnings; say so when you share the dashboard.",
      modify: "Change rainAlertMm." },
    { id: "h5", title: "One checked request per place", file: "Code.gs", start: "function refreshWeather() {", end: "  writeDashboard_(ss, rows);",
      explain: "Every place's forecast is fetched and checked before anything is written. If one place fails (for example 429, too many requests), the whole refresh stops and the dashboard keeps the previous forecast.",
      why: "A half-updated dashboard mixes today's and yesterday's forecasts without anyone noticing.",
      input: "Halifax answers 429", output: "Error, dashboard unchanged",
      methods: ["UrlFetchApp.fetch()", "Sheet.clearContents()"], concepts: ["all or nothing"],
      risks: "Many places mean many requests; refresh a few times a day, not every minute.",
      modify: "Fetch all places at once with fetchAll() (Project 66)." },
  ],
  buildSteps: [
    { title: "Look at the places", action: "Open Locations and the Requests tab.", control: "Data tab", data: "Three places, three prepared forecasts.", expected: "What is Toronto's latitude?", explain: "43.6532", checkpoint: { label: "Places are loaded", noCode: true, expect: [{ type: "cell", sheet: "Locations", a1: "B2", value: 43.6532 }] } },
    { title: "Build the address", action: "Write forecastUrl(). Click Check Step: it refreshes and looks at the requests.", control: "Check Step", code: STAGE2, expected: "Three requests with the documented parameters.", explain: "Query strings and encoding.", checkpoint: { label: "The requests are right", cases: [{ dataset: "sample", run: "refreshWeather", expect: [{ type: "requestCount", count: 3 }, { type: "request", method: "GET", urlIncludes: ["latitude=43.6532", "longitude=-79.3832", "daily=temperature_2m_max%2C", "timezone=America%2FToronto", "forecast_days=3"] }] }] } },
    { title: "Rows from arrays", action: "Write forecastRows(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Nine rows with highs and lows.", explain: "One index per day.", checkpoint: { label: "Rows are built", cases: [{ dataset: "sample", run: "refreshWeather", expect: [{ type: "rowCount", sheet: "Weather Dashboard", rows: 10 }, W("C2", 4.1), W("E7", 15.8), W("A8", "Calgary")] }] } },
    { title: "Words and alerts", action: "Write describeCode() and alertFor(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Overcast, Rain and two Heavy rain alerts.", explain: "Lookup tables and thresholds.", checkpoint: { label: "The dashboard is right", cases: [{ dataset: "sample", run: "refreshWeather", expect: [DASH_CHECK, { type: "log", equals: LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A lower rain threshold", start: "sample", predict: { question: "rainAlertMm becomes 1. Does Toronto's third day (1.2 mm) get an alert?", choices: ["Yes", "No"], answer: "Yes" }, change: "Change WEATHER.rainAlertMm to 1.", patches: [{ file: "Code.gs", find: "  rainAlertMm: 10,", replace: "  rainAlertMm: 1," }], run: "refreshWeather", expected: "G4 is Heavy rain.", expect: [W("G4", "Heavy rain")], explain: "Thresholds are configuration." },
    { id: "e2", title: "A heat test", start: "sample", predict: { question: "heatAlertC becomes 8. Which place gets Heat on 16 March?", choices: ["Calgary", "Toronto", "None"], answer: "Calgary" }, change: "Change WEATHER.heatAlertC to 8.", patches: [{ file: "Code.gs", find: "  heatAlertC: 30,", replace: "  heatAlertC: 8," }], run: "refreshWeather", expected: "G8 is Heat.", expect: [W("G8", "Heat")], explain: "8.4 °C is not hot, but the rule works." },
    { id: "e3", title: "Too many requests", start: "sample", predict: { question: "Halifax's request answers 429. What happens to the dashboard?", choices: ["It is not created", "It has Toronto only", "It has an error row"], answer: "It is not created" }, change: "Make Halifax's prepared response answer 429.", ops: [fail429], run: "refreshWeather", expected: "Error: The weather API answered 429 for Halifax …", expect: [{ type: "throws", message: "answered 429 for Halifax" }, { type: "sheetExists", sheet: "Weather Dashboard", not: true }], explain: "All or nothing." },
    { id: "e4", title: "A place without coordinates", start: "sample", predict: { question: "Ottawa is added with an empty latitude. How many requests are sent?", choices: ["0", "3", "4"], answer: "0" }, change: "Add Ottawa to Locations row 5 with no coordinates.", ops: [setL("A5", "Ottawa")], run: "refreshWeather", expected: "Error: Locations row 5: Latitude …", expect: [{ type: "throws", message: "Locations row 5: Latitude" }, { type: "requestCount", count: 0 }], explain: "Checks before requests." },
    { id: "e5", title: "One place fewer", start: "sample", predict: { question: "Calgary's name is cleared. How many rows (with the header)?", choices: ["7", "10", "9"], answer: "7" }, change: "Clear Locations!A4.", ops: [setL("A4", "")], run: "refreshWeather", expected: "7 rows, 2 requests.", expect: [{ type: "rowCount", sheet: "Weather Dashboard", rows: 7 }, { type: "requestCount", count: 2 }], explain: "Rows without a name are skipped." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the requests", objective: "Connect the code to the API documentation.", instructions: "Refresh the forecast, open the Requests tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Which parameter sets the number of days?", "Look at describeCode()."], verify: { answers: [{ q: "How many requests does one refresh send?", accept: ["3", "three"] }, { q: "Which parameter sets the number of forecast days?", accept: ["forecast_days"] }, { q: "What does weather code 63 mean here?", accept: ["Rain", "rain"] }] }, solution: { text: "3; forecast_days; Rain." }, explanation: "One request per place." },
    { id: "x2", kind: "modify", title: "Rename the dashboard", objective: "Change configuration.", instructions: "Write the dashboard to a sheet called Forecast.", starter: { dataset: "sample", code: "solution" }, expected: "A Forecast sheet.", hints: ["Top of Code.gs.", "dashboardSheet.", "\"Forecast\"."], verify: { cases: [{ dataset: "sample", run: "refreshWeather", expect: [{ type: "sheetExists", sheet: "Forecast" }, { type: "cell", sheet: "Forecast", a1: "C2", value: 4.1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dashboardSheet: \"Weather Dashboard\",", replace: "  dashboardSheet: \"Forecast\"," }] }, explanation: "One name, one place." },
    { id: "x3", kind: "build", title: "A summary line", objective: "Read the dashboard back.", instructions: "Add summarizeWeather(): it logs the wettest and warmest day: Wettest: Halifax 2026-03-18 15.8 mm; Warmest: Calgary 2026-03-17 10.2 °C", starter: { dataset: "sample", code: "solution" }, expected: "Wettest: Halifax 2026-03-18 15.8 mm; Warmest: Calgary 2026-03-17 10.2 °C", hints: ["getDataRange().getValues().slice(1).", "reduce() keeps the larger row.", "Rain is column E (index 4), high is column C (index 2)."], verify: { cases: [{ dataset: "sample", runs: ["refreshWeather", "summarizeWeather"], expect: [{ type: "log", equals: "Wettest: Halifax 2026-03-18 15.8 mm; Warmest: Calgary 2026-03-17 10.2 °C" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function writeDashboard_(ss, rows) {", replace: SUMMARY_FN + "\n\nfunction writeDashboard_(ss, rows) {" }] }, explanation: "Fetch, then analyse." },
    { id: "x4", kind: "test", title: "Test the boundary", objective: "Protect the threshold with a test.", instructions: "Add a test: alertFor(5, 10) is \"Heavy rain\" (exactly the threshold). Verify runs your tests on the real code and on a version that uses > instead of >=.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(alertFor(5, 10), \"Heavy rain\").", "Boundaries are where bugs hide.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "rain >= WEATHER.rainAlertMm", replace: "rain > WEATHER.rainAlertMm" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch > instead of >=" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"unknown codes are shown as numbers\"", replace: "    test_(\"exactly the threshold is an alert\", () => {\n      assertEqual_(alertFor(5, 10), \"Heavy rain\");\n    }),\n    test_(\"unknown codes are shown as numbers\"" }] }, explanation: "Test the edge, not just the middle." },
    { id: "x5", kind: "extend", title: "A snow alert", objective: "Use the weather code in alerts.", instructions: "Add a Snow alert for codes 71, 73 and 75 (it comes first when there are several alerts). Pass the code to alertFor().", starter: { dataset: "sample", code: "solution" }, expected: "Toronto's and Calgary's third days show Snow.", hints: ["Add a code parameter to alertFor().", "Pass d.weather_code[i] in forecastRows().", "[71, 73, 75].indexOf(code) >= 0."], verify: { cases: [{ dataset: "sample", run: "refreshWeather", expect: [W("G4", "Snow"), W("G10", "Snow"), W("G3", "Heavy rain")] }] }, solution: { patches: SNOW_PATCH }, explanation: "More data, better alerts." },
  ],
  investigations: [
    { id: "d1", title: "Calgary is refused", scenario: "Someone added Calgary by copying the coordinates from a map site. Now the refresh stops before any request.", start: "invalid", expected: "A dashboard with Toronto and Calgary", actual: "Error: Locations row 3: Latitude must be a number between -90 and 90.", symptoms: ["No requests in the Requests tab", "Row 3 is Calgary", "-114 is not a possible latitude"], objective: "Find why the row is refused.", hints: ["Read the two numbers.", "Which one can be -114?", "Map sites often show lng, lat."], cause: { question: "What is the cause?", options: ["Latitude and longitude are swapped", "The API is down", "Calgary is not supported", "The time zone is wrong"], answer: 0 }, fix: { solution: false, ops: [setL("B3", 51.0447), setL("C3", -114.0719)] }, verify: { cases: [{ useCurrentState: true, run: "refreshWeather", expect: [W("A5", "Calgary"), W("C5", 8.4)] }] }, explanation: "Latitude is north–south (-90 to 90), longitude east–west (-180 to 180).", prevention: "Keep the range checks." },
    { id: "d2", title: "Highs below lows", scenario: "After a refactor, the High column is lower than the Low column... except it is exactly the Low column.", start: "sample", patches: [{ file: "Code.gs", find: "    const high = d.temperature_2m_max[i],", replace: "    const high = d.temperature_2m_min[i]," }], expected: "C2 is 4.1", actual: "C2 is -2.5, the same as D2", symptoms: ["High equals Low on every row", "No error", "Heat alerts never appear"], objective: "Find why highs are wrong.", hints: ["Compare columns C and D.", "Look at forecastRows().", "Which array is read for high?"], cause: { question: "What is the cause?", options: ["high reads temperature_2m_min instead of temperature_2m_max", "The API swapped the arrays", "The time zone shifts the days", "Numbers are stored as text"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "refreshWeather", expect: [W("C2", 4.1)] }] }, explanation: "Parallel arrays look alike; the names matter.", prevention: "Keep the forecastRows test with different highs and lows." },
    { id: "d3", title: "A confusing message", scenario: "Someone changed the status check to stop only on server errors. When the API limits requests, the message now says Halifax has no daily data.", start: "sample", ops: [fail429], patches: [{ file: "Code.gs", find: "  if (code !== 200) throw new Error(\"The weather API answered \"", replace: "  if (code >= 500) throw new Error(\"The weather API answered \"" }], expected: "The weather API answered 429 for Halifax …", actual: "Error: The forecast for Halifax has no daily data.", symptoms: ["The Requests tab shows 429", "The message talks about data", "It happens only when many refreshes run"], objective: "Find why a rate limit looks like bad data.", hints: ["Look at the status in the Requests tab.", "Which codes does fetchJson_() stop on now?", "429 is a 4xx code."], cause: { question: "What is the cause?", options: ["The check stops only on 5xx codes, so the 429 error body is treated as a forecast", "Halifax has no weather", "The address is wrong", "JSON.parse() fails"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [fail429], run: "refreshWeather", expect: [{ type: "throws", message: "answered 429 for Halifax" }] }] }, explanation: "Any code other than 200 is an error, and the message should name it.", prevention: "Refresh less often and keep the 429 experiment as a test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the time zone encoded with encodeURIComponent()?", options: ["America/Toronto contains a slash, which would otherwise be read as part of the path", "The API needs it secret", "To make it shorter", "Sheets requires it"], answer: 0, explain: "%2F is a slash inside a value.", misconception: "Encoding is not encryption.", codeRef: "h2", concept: "Query strings" },
    { id: "q2", category: "concept", type: "mc", q: "Open-Meteo is free without a key for non-commercial use. What should you do before using it in a business dashboard?", options: ["Read its terms and pricing; commercial use needs a paid plan", "Nothing, free means free", "Hide the requests", "Use a different time zone"], answer: 0, explain: "Terms differ by use.", misconception: "Free for one use is not free for all.", codeRef: "h5", concept: "Terms of use" },
    { id: "q3", category: "method", type: "mc", q: "Which call makes column B plain text so dates stay as written?", options: ["range.setNumberFormat(\"@\")", "range.setText()", "range.setFormat(\"text\")", "range.setPlain(true)"], answer: 0, explain: "@ is the text format.", misconception: "There is no setText().", codeRef: "h3", concept: "Formats" },
    { id: "q4", category: "method", type: "mc", q: "Which HTTPResponse method gives the status code?", options: ["getResponseCode()", "getStatus()", "status", "getCode()"], answer: 0, explain: "getResponseCode().", misconception: "Browser fetch uses status.", codeRef: "h5", concept: "HTTPResponse" },
    { id: "q5", category: "prediction", type: "predict", q: "alertFor(31, 12) returns what?", answer: "Heavy rain, Heat", accept: ["Heavy rain, Heat"], explain: "Both thresholds.", misconception: "Order follows the code.", codeRef: "h4", concept: "Thresholds" },
    { id: "q6", category: "prediction", type: "predict", q: "describeCode(99) returns what?", answer: "Code 99", accept: ["Code 99"], explain: "Not in the table.", misconception: "Unknown codes are shown, not hidden.", codeRef: "h4", concept: "Fallbacks" },
    { id: "q7", category: "debugging", type: "mc", q: "The dashboard shows a sunny desert for Calgary in March. What do you check first?", options: ["Whether latitude and longitude are swapped or mistyped", "The API key", "The menu", "The number format"], answer: 0, explain: "Wrong place, valid weather.", misconception: "The API cannot know you meant Calgary.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why fetch every place before writing anything?", options: ["So a failure leaves the previous dashboard instead of a mix of old and new", "It is faster", "UrlFetchApp requires it", "To use less memory"], answer: 0, explain: "All or nothing.", misconception: "A partial update can mislead.", codeRef: "h5", concept: "Consistency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the parameter for a 7-day forecast: forecast_days: ____", answer: "7", accept: ["7"], explain: "Documented range 0–16.", misconception: "days is not a parameter.", codeRef: "h2", concept: "Parameters" },
    { id: "q10", category: "transfer", type: "short", q: "Which outside data would help your team if it sat next to your own data in a sheet, and what are that source's terms?", answer: "For example weather for event sites, public holidays, transit alerts; check whether the API needs a key and what it allows.", rubric: ["Names a documented source", "Mentions terms or keys", "Explains the use"], explain: "Same pattern, other data.", misconception: "Check terms first.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "weather dashboard", focus: "how the documented forecast address is built and how parallel daily arrays become rows",
    planVars: { API: "the Open-Meteo forecast API" },
    planTask: "I want a Google Apps Script that reads places (name, latitude, longitude) from a sheet, asks {{API}} for a daily forecast for each, and writes a dashboard with highs, lows, rain, conditions and alerts.",
    modifyVars: { FEATURES: "A Snow alert; a summary line; a chart of highs" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the coordinate checks, the documented parameters and the all-or-nothing refresh.",
    modifyTitle: "Grow the dashboard", modifyWhen: "When the team relies on the dashboard daily.",
    symptom: "A place's forecast looks like a different climate",
    constraints: "UrlFetchApp with muteHttpExceptions; documented Open-Meteo parameters only; respect its terms (non-commercial free use); no keys in code; urlFetchWhitelist",
  }),
  tests: [
    { id: "t1", name: "The dashboard is right", kind: "local", dataset: "sample", run: "refreshWeather", expect: [DASH_CHECK, { type: "log", equals: LOG }], explain: "Nine rows, two alerts." },
    { id: "t2", name: "Three documented requests", kind: "local", dataset: "sample", run: "refreshWeather", expect: [{ type: "requestCount", count: 3 }, { type: "request", method: "GET", urlIncludes: ["latitude=51.0447", "longitude=-114.0719", "forecast_days=3"] }], explain: "One per place." },
    { id: "t3", name: "Swapped coordinates stop before any request", kind: "local", dataset: "invalid", run: "refreshWeather", expect: [{ type: "throws", message: "Locations row 3: Latitude" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t4", name: "Refreshing twice gives the same dashboard", kind: "local", dataset: "sample", runs: ["refreshWeather", "refreshWeather"], expect: [DASH_CHECK, { type: "requestCount", count: 6 }], explain: "Rebuilt, not appended." },
    { id: "t5", name: "Larger: five places, three alerts", kind: "local", dataset: "larger", run: "refreshWeather", expect: [{ type: "rowCount", sheet: "Weather Dashboard", rows: 16 }, W("G11", "Heavy rain"), { type: "log", includes: "15 row(s), 3 alert(s)" }], explain: "Vancouver's wet day." },
    { id: "t6", name: "Rate limit stops the refresh", kind: "local", dataset: "sample", ops: [fail429], run: "refreshWeather", expect: [{ type: "throws", message: "answered 429 for Halifax" }, { type: "sheetExists", sheet: "Weather Dashboard", not: true }], explain: "All or nothing." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupLocations", "setupLocations", "onOpen"], expect: [{ type: "menu", name: "Weather", items: MENU }, { type: "rowCount", sheet: "Locations", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real API: Open-Meteo forecast", kind: "manual", manual: "In a test spreadsheet run setupLocations and refreshWeather, and allow the external request permission. The dashboard fills with today's real forecast for the three cities. Use it only within Open-Meteo's terms.", explain: "Checked against the real API." },
  ],
  extension: {
    title: "Find places by name",
    brief: "Let people type a city name without coordinates; look it up with Open-Meteo's geocoding API (documented at https://open-meteo.com/en/docs/geocoding-api) and fill in the latitude and longitude.",
    requirements: ["Only rows with an empty latitude are looked up.", "The first result is used and its country is shown next to the name.", "A name with no result is reported, not guessed."],
    acceptance: ["Typing Ottawa fills 45.4 and -75.7 (approximately).", "An unknown name gives a clear message.", "All existing tests pass."],
    hints: ["https://geocoding-api.open-meteo.com/v1/search?name=…&count=1", "results[0].latitude.", "Project 66 combines both APIs."],
  },
  reflection: ["Which outside data would your team use daily?", "How often does that data really change?", "What does the provider's licence allow?", "What should an alert say, and who should see it?", "What happens when the provider is down?"],
  reliability: {
    runTwice: "Each refresh rewrites the dashboard with the latest forecast, so running twice gives the same layout with current values.",
    missingData: "Locations are checked first; a response without daily data stops the refresh with the place's name.",
    serviceFails: "Every place is fetched and checked before the dashboard is written; a failure leaves the previous dashboard.",
    permissions: "The current spreadsheet and external requests, limited by urlFetchWhitelist to https://api.open-meteo.com/.",
    resources: "Rewrites Weather Dashboard. Sends only coordinates (no spreadsheet data) to Open-Meteo.",
    recovery: "Fix the place or wait for the rate limit, then refresh.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupLocations() once: it creates Locations with Toronto, Halifax and Calgary.",
    run: "refreshWeather (or Weather → Refresh forecast after reloading).",
    verify: "Weather Dashboard has nine rows with today's real forecast.",
    troubleshoot: [{ problem: "Locations row N: Latitude must be …", fix: "Check the order: latitude first (-90 to 90), longitude second." }],
    reset: "Delete the Weather Dashboard and Locations sheets.",
    apis: [{ name: "Open-Meteo forecast API", docs: "https://open-meteo.com/en/docs", endpoint: METEO, terms: "Free for non-commercial use without an API key, with fair-use limits; commercial use needs a paid plan with a key. Attribution is requested; see open-meteo.com/en/terms." }],
  }),
  recording: {
    hook: "In this lesson we'll build a weather dashboard in Google Sheets from the free Open-Meteo API with Apps Script.",
    objectives: ["Build a documented API address", "Reshape parallel arrays", "Codes to words", "Thresholds and alerts"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Many apps, one morning.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Places", show: "Locations.", click: "Run tab → Locations", type: "", highlight: "h1", explain: "Coordinates.", expected: "Three places.", action: { tab: "run", sheet: "Locations" } },
      { title: "The address", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Documented parameters.", expected: "forecastUrl highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Refresh", show: "Run tab.", click: "Function menu → Refresh forecast → Run", type: "", highlight: "h5", explain: "Nine rows.", expected: "Weather Dashboard.", action: { tab: "run", run: "refreshWeather", sheet: "Weather Dashboard" } },
      { title: "Requests", show: "Requests tab.", click: "Run tab → Requests", type: "", highlight: "", explain: "Three GETs.", expected: "The request list.", action: { tab: "run", sheet: "@web" } },
      { title: "Parallel arrays", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "One index per day.", expected: "forecastRows highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Rate limit", show: "Experiment 3.", click: "Experiments → Too many requests", type: "", highlight: "h5", explain: "All or nothing.", expected: "The error.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → Calgary is refused", type: "", highlight: "h1", explain: "Swapped coordinates.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the dashboard", type: "", highlight: "", explain: "Snow and summaries.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a live dashboard from a public API. Next, we'll track exchange rates over time.",
    optional: "Show the larger dataset: five places and Vancouver's rain.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupLocations and refreshWeather, and allow access.", "Add your own city and refresh."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Weather Dashboard in Google Sheets (Open-Meteo API)",
    alt: "Free Weather API to Google Sheets with Apps Script: Forecasts, Codes and Alerts",
    thumbnail: "A sheet with three cities, sun and rain icons, text \"Weather → Sheets\".",
    chapters: ["Many apps, one morning", "Choosing an API and its terms", "Coordinates", "Building the address", "Parallel arrays", "Codes to words", "Alerts", "Rate limits", "Debug swapped coordinates", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "Range.setNumberFormat", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String)" },
    { label: "Open-Meteo forecast API documentation", url: "https://open-meteo.com/en/docs" },
    { label: "Open-Meteo terms", url: "https://open-meteo.com/en/terms" },
  ],
  glossary: [
    ["Query parameter", "A key=value pair after ? in an address, such as forecast_days=3."],
    ["Latitude", "North–south position, from -90 to 90."],
    ["Longitude", "East–west position, from -180 to 180."],
    ["WMO weather code", "A number for the weather type, such as 63 for rain, listed in the API documentation."],
    ["Rate limit", "The most requests a service accepts in a period; above it, 429 Too Many Requests."],
    ["Parallel arrays", "Several lists where the same position belongs together."],
  ],
};
