// Project 68 — Cached External Data Application. Authored lesson content.
// Source code lives in collections/07-external-apis/project-068-cached-external-data-application/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { GEO } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-068-cached-external-data-application/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s68.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { lookupMany_: S.lookupMany_, clearPlaceCache: S.clearPlaceCache });
const STAGE3 = stubFunctions(SRC, { clearPlaceCache: S.clearPlaceCache });

// Sample Open-Meteo geocoding results (documented shape; values for the lesson).
const P = {
  Toronto: { q: { name: "Toronto", countryCode: "CA" }, r: { id: 6167865, name: "Toronto", latitude: 43.70011, longitude: -79.4163, elevation: 175, feature_code: "PPLA", country_code: "CA", timezone: "America/Toronto", population: 2600000, country: "Canada", admin1: "Ontario" } },
  Lisbon: { q: { name: "Lisbon", countryCode: "PT" }, r: { id: 2267057, name: "Lisbon", latitude: 38.71667, longitude: -9.13333, elevation: 45, feature_code: "PPLC", country_code: "PT", timezone: "Europe/Lisbon", population: 517802, country: "Portugal", admin1: "Lisbon" } },
  London: { q: { name: "London", countryCode: "GB" }, r: { id: 2643743, name: "London", latitude: 51.50853, longitude: -0.12574, elevation: 25, feature_code: "PPLC", country_code: "GB", timezone: "Europe/London", population: 8961989, country: "United Kingdom", admin1: "England" } },
  ParisUS: { q: { name: "Paris", countryCode: "US" }, r: { id: 4717560, name: "Paris", latitude: 33.66094, longitude: -95.55551, elevation: 182, feature_code: "PPLA2", country_code: "US", timezone: "America/Chicago", population: 24782, country: "United States", admin1: "Texas" } },
  ParisFR: { q: { name: "Paris", countryCode: "FR" }, r: { id: 2988507, name: "Paris", latitude: 48.85341, longitude: 2.3488, elevation: 42, feature_code: "PPLC", country_code: "FR", timezone: "Europe/Paris", population: 2138551, country: "France", admin1: "Île-de-France" } },
};
const HTTP = Object.keys(P).map(k => ({ url: GEO, query: P[k].q, body: { results: [P[k].r], generationtime_ms: 0.6 }, note: "Open-Meteo geocoding (sample) for " + P[k].r.name }))
  .concat([{ url: GEO, query: { name: "Atlantis" }, body: { generationtime_ms: 0.4 }, note: "Open-Meteo geocoding: no results" }]);
const HEAD = ["Place", "Country code", "Latitude", "Longitude", "Time zone", "Source"];
const row = (n, c) => [n, c, "", "", "", ""];
const SAMPLE = [row("Toronto", "CA"), row("Lisbon", "PT"), row("Toronto", "CA"), row("London", "GB"), row("Lisbon", "PT")];
const ds = (label, rows) => ({ label, sheets: { Places: [HEAD].concat(rows) }, http: HTTP });
const out = (n, c, k, src) => [n, c, P[k].r.latitude, P[k].r.longitude, P[k].r.timezone, src];
const FIRST = [HEAD, out("Toronto", "CA", "Toronto", "API"), out("Lisbon", "PT", "Lisbon", "API"), out("Toronto", "CA", "Toronto", "API"), out("London", "GB", "London", "API"), out("Lisbon", "PT", "Lisbon", "API")];
const SECOND = FIRST.map((r, i) => (i ? r.slice(0, 5).concat(["Cache"]) : r));
const LOG1 = "Enriched 5 row(s): 3 unique place(s), 0 from cache, 3 requested, 0 not found.";
const LOG2 = "Enriched 5 row(s): 3 unique place(s), 3 from cache, 0 requested, 0 not found.";
const F_CHECK = { type: "sheetValues", sheet: "Places", values: FIRST };
const C = (a1, value) => ({ type: "cell", sheet: "Places", a1, value });
const setP = (a1, value) => ({ op: "setCell", sheet: "Places", a1, value });
const seed = (key, k) => ({ op: "putCache", key, value: JSON.stringify({ lat: P[k].r.latitude, lng: P[k].r.longitude, tz: P[k].r.timezone }), seconds: 21600 });
const SEED_ALL = [seed("geo:toronto|CA", "Toronto"), seed("geo:lisbon|PT", "Lisbon"), seed("geo:london|GB", "London")];
const MENU = ["Fill in coordinates→enrichPlaces", "Clear cached places→clearPlaceCache"];
const REPORT_FN = `/** Logs how many of the sheet's places are in the cache right now. */
function cacheReport() {
  const rows = readPlaces(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CACHE.placesSheet).getDataRange().getValues());
  const keys = unique(rows.map(r => r.key));
  const present = Object.keys(CacheService.getScriptCache().getAll(keys)).length;
  const text = "Cached: " + present + " of " + keys.length + " place(s).";
  console.log(text);
  return present;
}`;
const REFRESH_PATCH = [
  { file: "Code.gs", find: "    rows.push({ name, country, key: cacheKey(name, country) });", replace: "    rows.push({ name, country, key: cacheKey(name, country), refresh: String(r[5]).trim().toLowerCase() === \"refresh\" });" },
  { file: "Code.gs", find: "  const cached = keys.length ? cache.getAll(keys) : {};", replace: "  const cached = keys.length ? cache.getAll(keys) : {};\n  rows.filter(r => r.refresh).forEach(r => { delete cached[r.key]; });" },
];
const TRACE = JSON.stringify([
  ["Places", "5 rows, 3 unique keys", "geo:toronto|CA, geo:lisbon|PT, geo:london|GB"],
  ["cache.getAll(keys)", "first run", "nothing cached: 3 misses"],
  ["UrlFetchApp.fetchAll × 3", "one request per unique place", "coordinates and time zones"],
  ["cache.put × 3", "{\"lat\":…,\"lng\":…,\"tz\":…}", "kept for 21600 s (6 hours)"],
  ["Second run", "cache.getAll(keys)", "3 hits, 0 requests; Source = Cache"],
  ["Seven hours later", "entries expired", "3 requests again"],
]);

export default {
  number: 68,
  difficulty: "Advanced",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A place lookup that remembers. It fills in latitude, longitude and time zone for every row of a Places sheet with the Open-Meteo geocoding API, but first asks the script cache (CacheService). Repeated places in the sheet share one request, a second run within six hours sends none, places that are not found are remembered for ten minutes, and failed requests are never cached. A Source column shows where each answer came from.",
  problem: "A sheet looks up the same handful of cities hundreds of times a day. Every run repeats the same requests: it is slow, it uses quota and it can hit the provider's rate limits.",
  audience: "Developers whose scripts call the same API repeatedly from menus, triggers or custom functions.",
  value: "Fewer requests, faster runs and kinder use of free services, with the same results.",
  preview: "With the sample data, Fill in coordinates finds three unique places among five rows and sends three requests. Run it again: Source changes to Cache and the log says 3 from cache, 0 requested. Clear cached places makes the next run request them again.",
  prerequisites: ["Projects 61 and 66 (UrlFetchApp, fetchAll, geocoding).", "JSON.stringify() and JSON.parse()."],
  services: ["CacheService", "UrlFetchApp (fetchAll)", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Cache API answers with CacheService and choose a time to live (TTL).",
    "Build stable cache keys from normalized input.",
    "Read and write many entries at once with getAll() and put().",
    "Cache 'not found' briefly (negative caching) but never cache failures.",
    "Treat the cache as a speed-up that can lose entries at any time.",
    "Measure the effect: hits, misses and requests per run.",
  ],
  concepts: {
    js: [
      { name: "Normalization", text: "trim(), toLowerCase() and collapsing spaces make Toronto and  toronto  the same key." },
      { name: "JSON.stringify()", text: "The cache stores text only; objects are turned into compact JSON." },
      { name: "Lookup by key", text: "results[key] connects unique answers back to every row." },
      { name: "undefined vs null", text: "Not in the cache (undefined) is different from cached as not found." },
      { name: "Counting", text: "hits and requests are counted for the log." },
    ],
    services: [
      { name: "CacheService.getScriptCache()", text: "A cache shared by everyone who runs this script." },
      { name: "Cache.getAll(keys)", text: "Returns an object with the keys that are present." },
      { name: "Cache.put(key, value, seconds)", text: "Stores text for up to 21600 seconds (6 hours)." },
      { name: "Cache.removeAll(keys)", text: "Forgets entries on purpose." },
    ],
    classes: [
      { name: "Cache key", text: "geo:<name in lower case>|<COUNTRY>, such as geo:toronto|CA." },
      { name: "Cache value", text: "{\"lat\":43.70011,\"lng\":-79.4163,\"tz\":\"America/Toronto\"} or {\"none\":true}." },
    ],
    methods: [
      { name: "CacheService.getScriptCache()", returns: "Cache", params: "", text: "The script's cache.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache-service#getScriptCache()" },
      { name: "Cache.getAll(keys)", returns: "Object", params: "String[]", text: "Many entries at once.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache#getAll(String)" },
      { name: "Cache.put(key, value, expirationInSeconds)", returns: "void", params: "String, String, Integer", text: "Stores text; at most 21600 seconds.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache#put(String,String,Integer)" },
      { name: "Cache.removeAll(keys)", returns: "void", params: "String[]", text: "Removes entries.", context: "Any", doc: "https://developers.google.com/apps-script/reference/cache/cache#removeAll(String)" },
      { name: "UrlFetchApp.fetchAll(requests)", returns: "HTTPResponse[]", params: "Object[]", text: "Only the misses.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
    ],
    mistakes: [
      "Using the raw cell text as the key, so Toronto and toronto are cached twice.",
      "Caching an error response, so a short outage looks like a permanent problem.",
      "Assuming an entry is still there because its TTL has not passed (the cache can drop it).",
      "Storing large responses instead of the few fields you need (values are limited to 100 KB).",
      "Caching data that must never be shared between users in the script cache.",
    ],
    limitations: [
      "Six hours is the longest a cache entry can live; for longer, store results in a sheet or properties.",
      "The script cache is shared by all users of the script; use the user cache for personal data.",
      "Keys are limited to 250 characters; long names are refused here.",
      "In the lesson the API answers from prepared responses and the cache lives inside the simulator.",
    ],
  },
  requirements: [
    "Places: Place | Country code (optional) | Latitude | Longitude | Time zone | Source.",
    "One cache key per unique normalized place; getAll() first, then one request per unique miss.",
    "Found places cached for 21600 s, not-found places for 600 s; failed requests never cached.",
    "Source says Cache, API, Not found or Lookup failed (HTTP n).",
    "clearPlaceCache() removes the current rows' entries and says how many were present.",
  ],
  entry: "enrichPlaces",
  functions: [
    { name: "enrichPlaces", label: "Fill in coordinates", file: "Code.gs" },
    { name: "clearPlaceCache", label: "Clear cached places", file: "Code.gs" },
    { name: "onOpen", label: "Add the Places menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPlaces", label: "Create Places", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Keys, cache, requests for misses, Source column" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests, no cache)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Places" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Places",
  outputSheet: "Places",
  datasets: {
    sample: ds("Sample (5 rows, 3 unique places, empty cache)", SAMPLE),
    larger: ds("Larger (8 rows: two different Parises and a place that does not exist)", SAMPLE.concat([row("Paris", "FR"), row("Paris", "US"), row("Atlantis", "")])),
    invalid: ds("Invalid (a country written as a name)", [row("Lisbon", "Portugal"), row("London", "GB")]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Places after enrichPlaces", dataset: "sample", run: "enrichPlaces", table: FIRST, expect: [F_CHECK] },
    { label: "Execution log of the first run", dataset: "sample", run: "enrichPlaces", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Places (Place | Country code | Latitude | Longitude | Time zone | Source)"],
    values: [{ key: "ttlFound", value: "21600", note: "CACHE: seconds a found place is remembered (the maximum)" }, { key: "ttlMissing", value: "600", note: "CACHE: seconds a not-found place is remembered" }, { key: "maxRows", value: "200", note: "CACHE: rows per run" }],
    scriptProperties: [],
    folderIds: [],
    api: "Open-Meteo geocoding API (https://open-meteo.com/en/docs/geocoding-api): free for non-commercial use without a key.",
  },
  architecture: {
    stages: [
      { id: "keys", label: "Rows to keys", kind: "data", highlight: "h1", input: "Places", output: "Unique keys", methods: ["Range.getValues()"], text: "Normalized, one per place.", errors: "Country code must be two letters" },
      { id: "cache", label: "Ask the cache", kind: "process", highlight: "h2", input: "Keys", output: "Hits and misses", methods: ["Cache.getAll()"], text: "One call for all keys.", errors: "" },
      { id: "fetch", label: "Request the misses", kind: "data", highlight: "h3", input: "Misses", output: "Places", methods: ["UrlFetchApp.fetchAll()", "Cache.put()"], text: "Answers go back into the cache.", errors: "Lookup failed (HTTP 429)" },
      { id: "write", label: "Write with a source", kind: "output", highlight: "h5", input: "Results", output: "Columns C–F", methods: ["Range.setValues()"], text: "Cache, API, Not found or Lookup failed.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One key per place", file: "Code.gs", start: "function cacheKey(name, country) {", end: "  return \"geo:\" + name.trim().toLowerCase().replace(/\\s+/g, \" \") + \"|\" + country.toUpperCase();",
      explain: "The key starts with geo: (so other kinds of data can share the cache), then the name in lower case with single spaces, then the country code. Toronto, TORONTO and \" toronto \" all give geo:toronto|CA.",
      why: "A cache only helps if the same question always produces the same key.",
      input: "\"  New   York \", \"us\"", output: "geo:new york|US",
      methods: ["String.prototype.toLowerCase()", "String.prototype.replace()"], concepts: ["cache keys", "normalization"],
      risks: "Leaving out the country would give Paris, France and Paris, Texas the same key (Investigation 1).",
      modify: "Include the language parameter in the key." },
    { id: "h2", title: "Cache first, one call", file: "Code.gs", start: "function lookupMany_(keys, rows) {", end: "  const misses = keys.filter(k => cached[k] === undefined);",
      explain: "getAll(keys) returns only the keys that are present. Each hit is turned back into a place (or into 'not found'), and counted. Everything else is a miss.",
      why: "One getAll() is faster than many get() calls, and the misses list is exactly what must be requested.",
      input: "3 keys, all cached", output: "3 hits, 0 misses",
      methods: ["CacheService.getScriptCache()", "Cache.getAll()"], concepts: ["cache hits"],
      risks: "Skipping the cache read makes the cache useless while still writing to it (Investigation 3).",
      modify: "Count hits per run in a sheet." },
    { id: "h3", title: "Store answers, not failures", file: "Code.gs", start: "  responses.forEach((res, i) => {", end: "    cache.put(k, toCacheValue(place), place ? CACHE.ttlFound : CACHE.ttlMissing);",
      explain: "Only the misses are requested, together. A failed request gets an error message and is not cached, so the next run tries again. A successful answer is cached: six hours for a place, ten minutes for 'not found'.",
      why: "Caching a failure would turn a one-minute outage into six hours of wrong results.",
      input: "London answers 429", output: "Lookup failed (HTTP 429); nothing cached",
      methods: ["UrlFetchApp.fetchAll()", "Cache.put()"], concepts: ["negative caching", "TTL"],
      risks: "A long TTL for not-found entries hides newly added places.",
      modify: "Change ttlMissing (Exercise 2)." },
    { id: "h4", title: "Small values", file: "Code.gs", start: "function toCacheValue(place) {", end: "  return v && !v.none ? v : null;",
      explain: "Only latitude, longitude and time zone are stored, as compact JSON. 'Not found' is stored as {\"none\":true} so it can be told apart from 'not cached'.",
      why: "Cache values are text with a 100 KB limit; storing what you need keeps it fast and safe.",
      input: "{ lat: 43.70011, lng: -79.4163, tz: \"America/Toronto\" }", output: "{\"lat\":43.70011,\"lng\":-79.4163,\"tz\":\"America/Toronto\"}",
      methods: ["JSON.stringify()", "JSON.parse()"], concepts: ["serialization"],
      risks: "Forgetting JSON.parse() when reading gives text where an object is expected (Investigation 2).",
      modify: "Also store the country name." },
    { id: "h5", title: "Every row says where its answer came from", file: "Code.gs", start: "function enrichPlaces() {", end: "  if (out.length) sh.getRange(2, 3, out.length, 4).setValues(out);",
      explain: "Unique keys are looked up once; every row then takes its answer from results by key. The Source column says Cache or API, or why there is no answer. The log counts unique places, hits, requests and not-found places.",
      why: "Being able to see the cache working is the best way to trust it.",
      input: "Second run", output: "Source = Cache; 0 requested",
      methods: ["Range.setValues()"], concepts: ["observability"],
      risks: "Writing coordinates only for API rows would leave cached rows blank.",
      modify: "Let a Source of Refresh skip the cache (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the places", action: "Open Places and the Requests tab.", control: "Data tab", data: "Five rows, three unique places.", expected: "How many requests should one run need?", explain: "3 (one per unique place)", checkpoint: { label: "Places are loaded", noCode: true, expect: [C("A4", "Toronto")] } },
    { title: "Read the answer", action: "Write placeFromResponse(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Coordinates for every row.", explain: "The first result.", checkpoint: { label: "Coordinates are filled", cases: [{ dataset: "sample", run: "enrichPlaces", expect: [C("C2", 43.70011), C("E5", "Europe/London")] }] } },
    { title: "Use the cache", action: "Write lookupMany_(). Click Check Step: it runs twice.", control: "Check Step", code: STAGE3, expected: "3 requests in total; the second run comes from the cache.", explain: "getAll, misses, put.", checkpoint: { label: "The second run uses the cache", cases: [{ dataset: "sample", runs: ["enrichPlaces", "enrichPlaces"], expect: [{ type: "sheetValues", sheet: "Places", values: SECOND }, { type: "requestCount", count: 3 }, { type: "log", equals: LOG2 }] }] } },
    { title: "Clear on purpose", action: "Write clearPlaceCache(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Removed 3 cached place(s).", explain: "removeAll.", checkpoint: { label: "The cache can be cleared", cases: [{ dataset: "sample", runs: ["enrichPlaces", "clearPlaceCache"], expect: [{ type: "log", equals: "Removed 3 cached place(s)." }, { type: "cacheHas", key: "geo:toronto|CA", not: true }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Toronto is already cached", start: "sample", predict: { question: "An earlier run cached Toronto. How many requests does this run send?", choices: ["2", "3", "5"], answer: "2" }, change: "Put Toronto in the cache before the run.", ops: [seed("geo:toronto|CA", "Toronto")], run: "enrichPlaces", expected: "2 requests; F2 is Cache.", expect: [{ type: "requestCount", count: 2 }, C("F2", "Cache")], explain: "Only misses are requested." },
    { id: "e2", title: "Five hours later", start: "sample", predict: { question: "Everything was cached 5 hours ago with a 6-hour TTL. How many requests?", choices: ["0", "3"], answer: "0" }, change: "Cache all three places, then move the clock forward 5 hours.", ops: SEED_ALL.concat([{ op: "advanceClock", hours: 5 }]), run: "enrichPlaces", expected: "0 requests; Source Cache. (Move it 7 hours instead and all three are requested again.)", expect: [{ type: "requestCount", count: 0 }, C("F2", "Cache")], explain: "Within the TTL the cache answers; after it, the code simply requests again." },
    { id: "e3", title: "Remembering 'not found'", start: "sample", predict: { question: "Atlantis is added. Is anything cached for it?", choices: ["Yes, as not found, for 10 minutes", "No"], answer: "Yes, as not found, for 10 minutes" }, change: "Add Atlantis to row 7.", ops: [setP("A7", "Atlantis")], run: "enrichPlaces", expected: "F7 Not found; geo:atlantis| is cached.", expect: [C("F7", "Not found"), { type: "cacheHas", key: "geo:atlantis|" }], explain: "Negative caching avoids asking again and again for a typo." },
    { id: "e4", title: "A rate limit", start: "sample", predict: { question: "London's request answers 429. Is London cached?", choices: ["No", "Yes, as not found"], answer: "No" }, change: "Make London's prepared response answer 429.", ops: [{ op: "setFixture", url: GEO, query: { name: "London" }, set: { status: 429, body: { error: true, reason: "Too many requests" } } }], run: "enrichPlaces", expected: "F5 Lookup failed (HTTP 429); nothing cached for London.", expect: [C("F5", "Lookup failed (HTTP 429)"), { type: "cacheHas", key: "geo:london|GB", not: true }], explain: "Never cache failures." },
    { id: "e5", title: "Clearing a full cache", start: "sample", predict: { question: "All three places are cached. What does Clear cached places log?", choices: ["Removed 3 cached place(s).", "Removed 5 cached place(s).", "Removed 0 cached place(s)."], answer: "Removed 3 cached place(s)." }, change: "Cache the three places, then run Clear cached places.", ops: SEED_ALL, run: "clearPlaceCache", expected: "Removed 3 cached place(s).", expect: [{ type: "log", equals: "Removed 3 cached place(s)." }], explain: "Unique keys, not rows." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Watch the cache", objective: "Measure the effect of caching.", instructions: "Run Fill in coordinates twice, look at the logs, the Source column and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the second log.", "ttlFound is in seconds.", "Which Cache method reads many keys?"], verify: { answers: [{ q: "How many requests does the second run send?", accept: ["0", "none", "zero"] }, { q: "How many hours is a found place kept?", accept: ["6", "six"] }, { q: "Which Cache method reads many keys in one call?", accept: ["getAll", "getAll()", "cache.getAll"] }] }, solution: { text: "0; 6; getAll." }, explanation: "Hits replace requests." },
    { id: "x2", kind: "modify", title: "Remember 'not found' for an hour", objective: "Change a TTL.", instructions: "Keep not-found places for one hour.", starter: { dataset: "sample", code: "solution" }, expected: "cache.put(… 3600 s) for Atlantis.", hints: ["CACHE.ttlMissing.", "Seconds.", "3600."], verify: { cases: [{ dataset: "sample", ops: [setP("A7", "Atlantis")], run: "enrichPlaces", expect: [{ type: "traceIncludes", text: "geo:atlantis| (3600 s)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  ttlMissing: 600,", replace: "  ttlMissing: 3600," }] }, explanation: "Longer saves requests but hides fixes longer." },
    { id: "x3", kind: "build", title: "A cache report", objective: "Inspect the cache.", instructions: "Add cacheReport(): it logs how many of the sheet's unique places are cached, like Cached: 3 of 3 place(s).", starter: { dataset: "sample", code: "solution" }, expected: "Cached: 3 of 3 place(s).", hints: ["readPlaces() and unique().", "getAll(keys).", "Object.keys(…).length."], verify: { cases: [{ dataset: "sample", runs: ["enrichPlaces", "cacheReport"], expect: [{ type: "log", equals: "Cached: 3 of 3 place(s)." }] }] }, solution: { patches: [{ file: "Code.gs", find: "function unique(list) {", replace: REPORT_FN + "\n\nfunction unique(list) {" }] }, explanation: "See what the cache holds without changing it." },
    { id: "x4", kind: "test", title: "Test spacing", objective: "Protect key normalization.", instructions: "Add a test: cacheKey(\"  New   York \", \"us\") is geo:new york|US. Verify runs your tests on the real code and on a version that does not collapse spaces.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(cacheKey(\"  New   York \", \"us\"), \"geo:new york|US\").", "Several spaces become one.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: ".replace(/\\s+/g, \" \")", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch keys that keep extra spaces" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"rows get keys and repeated places share one\"", replace: "    test_(\"spaces are collapsed\", () => {\n      assertEqual_(cacheKey(\"  New   York \", \"us\"), \"geo:new york|US\");\n    }),\n    test_(\"rows get keys and repeated places share one\"" }] }, explanation: "Keys decide whether the cache helps at all." },
    { id: "x5", kind: "extend", title: "Refresh one place", objective: "Let people bypass the cache.", instructions: "When a row's Source cell says Refresh, ignore the cached entry for that place and request it again (then cache the new answer).", starter: { dataset: "sample", code: "solution" }, expected: "With Toronto cached and F2 = Refresh, 3 requests and F2 = API.", hints: ["Read column F (r[5]) in readPlaces().", "Remove those keys from cached before counting misses.", "Compare in lower case."], verify: { cases: [{ dataset: "sample", ops: [seed("geo:toronto|CA", "Toronto"), setP("F2", "Refresh")], run: "enrichPlaces", expect: [{ type: "requestCount", count: 3 }, C("F2", "API"), C("F4", "API")] }, { dataset: "sample", ops: [seed("geo:toronto|CA", "Toronto")], run: "enrichPlaces", expect: [{ type: "requestCount", count: 2 }] }] }, solution: { patches: REFRESH_PATCH }, explanation: "People need a way to say 'I know this changed'." },
  ],
  investigations: [
    { id: "d1", title: "Paris, Texas is in France", scenario: "After a \"simpler\" cache key, the Texas office shows Europe/Paris whenever Paris, France was looked up first.", start: "larger", patches: [{ file: "Code.gs", find: "  return \"geo:\" + name.trim().toLowerCase().replace(/\\s+/g, \" \") + \"|\" + country.toUpperCase();", replace: "  return \"geo:\" + name.trim().toLowerCase().replace(/\\s+/g, \" \");" }], expected: "E8 is America/Chicago", actual: "E8 is Europe/Paris", symptoms: ["Both Paris rows have the same coordinates", "Only 3 + 1 + 1 requests were sent", "The country codes are different"], objective: "Find why two places share an answer.", hints: ["Look at the cache keys in the trace.", "What makes the two Parises different?", "Compare cacheKey() with the original."], cause: { question: "What is the cause?", options: ["The key no longer includes the country, so both Parises share one cache entry", "The geocoding API is wrong", "The TTL is too long", "fetchAll() mixed up the order"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "enrichPlaces", expect: [C("E7", "Europe/Paris"), C("E8", "America/Chicago")] }] }, explanation: "A key must contain everything that changes the answer.", prevention: "Keep a test with two places of the same name." },
    { id: "d2", title: "Cached rows are empty", scenario: "After a change to fromCacheValue(), rows answered from the cache have no coordinates, while fresh rows are fine.", start: "sample", ops: [seed("geo:toronto|CA", "Toronto")], patches: [{ file: "Code.gs", find: "  const v = JSON.parse(text);", replace: "  const v = text;" }], expected: "C2 is 43.70011 (from the cache)", actual: "C2 is empty; F2 says Cache", symptoms: ["Only Cache rows are empty", "API rows are fine", "The cached text looks right in the trace"], objective: "Find why cached answers lose their values.", hints: ["What type is a cached value?", "What does text.lat give?", "Compare with toCacheValue()."], cause: { question: "What is the cause?", options: ["The cached text is no longer parsed, so .lat on a string is undefined", "The cache expired", "The key is wrong", "The API answered 404"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [seed("geo:toronto|CA", "Toronto")], run: "enrichPlaces", expect: [C("C2", 43.70011), C("F2", "Cache")] }] }, explanation: "What goes in as JSON text must come out through JSON.parse().", prevention: "Keep the round-trip test." },
    { id: "d3", title: "The cache never helps", scenario: "After a refactor, every run sends three requests, although the trace shows answers being put into the cache.", start: "sample", patches: [{ file: "Code.gs", find: "  const misses = keys.filter(k => cached[k] === undefined);", replace: "  const misses = keys.slice();" }], expected: "3 requests for two runs", actual: "6 requests for two runs", symptoms: ["cache.put appears in the trace", "The second log says 3 from cache and 3 requested", "Source still says API"], objective: "Find why hits still cause requests.", hints: ["Compare hits and requests in the second log.", "Which keys are requested?", "Look at how misses is built."], cause: { question: "What is the cause?", options: ["misses is every key instead of only the keys missing from the cache", "put() fails", "The TTL is zero", "getAll() is not called"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["enrichPlaces", "enrichPlaces"], expect: [{ type: "requestCount", count: 3 }] }] }, explanation: "A cache that is written but not used costs time and helps nobody.", prevention: "Keep the run-twice request count as a test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a failed request not cached?", options: ["So the next run tries again instead of repeating the failure for hours", "Errors are too large", "CacheService refuses errors", "To save quota"], answer: 0, explain: "Outages are temporary.", misconception: "Caching everything is not always faster.", codeRef: "h3", concept: "What to cache" },
    { id: "q2", category: "concept", type: "mc", q: "Why must the code still work when a cache entry is missing?", options: ["Apps Script can remove entries before their TTL", "Keys expire at midnight", "Only one user can read it", "Sheets clears it"], answer: 0, explain: "Best effort.", misconception: "A cache is not storage.", codeRef: "h2", concept: "Cache semantics" },
    { id: "q3", category: "method", type: "mc", q: "What is the longest time to live for a CacheService entry?", options: ["21600 seconds (6 hours)", "24 hours", "7 days", "Forever"], answer: 0, explain: "Documented maximum.", misconception: "Use a sheet or properties for longer.", codeRef: "h3", concept: "TTL" },
    { id: "q4", category: "method", type: "mc", q: "What can a cache value be?", options: ["Text (use JSON.stringify for objects)", "Any object", "A Range", "A Blob"], answer: 0, explain: "Strings only.", misconception: "Objects must be serialized.", codeRef: "h4", concept: "Values" },
    { id: "q5", category: "prediction", type: "predict", q: "cacheKey(\"LISBON\", \"pt\") returns what?", answer: "geo:lisbon|PT", accept: ["geo:lisbon|PT"], explain: "Lower-case name, upper-case country.", misconception: "Case would otherwise split the cache.", codeRef: "h1", concept: "Keys" },
    { id: "q6", category: "prediction", type: "predict", q: "Ten rows, four unique places, two already cached. How many requests?", answer: "2", accept: ["2", "two"], explain: "Unique misses only.", misconception: "Not one per row.", codeRef: "h2", concept: "Misses" },
    { id: "q7", category: "debugging", type: "mc", q: "Two different places show the same coordinates. What do you check first?", options: ["Whether the cache key includes everything that makes them different", "The API's documentation", "The TTL", "The menu"], answer: 0, explain: "Key collisions.", misconception: "The API answered correctly; the key did not.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "When should you use the user cache instead of the script cache?", options: ["When the cached data is personal to the user", "Always", "When the TTL is short", "Never"], answer: 0, explain: "The script cache is shared.", misconception: "Shared caches can leak data between users.", codeRef: "h2", concept: "Scope" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that stores a value for ten minutes: cache.put(key, value, ____)", answer: "600", accept: ["600"], explain: "Seconds.", misconception: "Not minutes.", codeRef: "h3", concept: "TTL" },
    { id: "q10", category: "transfer", type: "short", q: "Which repeated lookup in your work would a cache help, and what key and TTL would you choose?", answer: "For example product prices (key price:<sku>, 1 hour), user names from an API (user:<id>, 6 hours), exchange rates (rate:<date>|<pair>, 6 hours).", rubric: ["Names a lookup", "Designs a key", "Chooses and justifies a TTL"], explain: "Same pattern.", misconception: "TTL follows how often the data changes.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "cached place lookup", focus: "how cache keys, TTLs and negative caching reduce requests without changing results",
    planVars: { API: "the Open-Meteo geocoding API" },
    planTask: "I want a Google Apps Script that fills in coordinates for places in a sheet using {{API}}, caching answers with CacheService so repeated places and repeated runs send no requests.",
    modifyVars: { FEATURES: "A cache report; a Refresh option per row; storing the country name" },
    modifyTask: "Add these features: {{FEATURES}}. Keep normalized keys, never caching failures, and the 6-hour limit.",
    modifyTitle: "Grow the cache", modifyWhen: "When more scripts share the same lookups.",
    symptom: "Two different places show the same coordinates",
    constraints: "CacheService script cache; normalized keys that include every input that changes the answer; never cache failures; TTL at most 21600 s; fetchAll for misses only; no keys or personal data in the shared cache",
  }),
  tests: [
    { id: "t1", name: "The first run fills every row", kind: "local", dataset: "sample", run: "enrichPlaces", expect: [F_CHECK, { type: "log", equals: LOG1 }, { type: "requestCount", count: 3 }], explain: "One request per unique place." },
    { id: "t2", name: "The second run sends nothing", kind: "local", dataset: "sample", runs: ["enrichPlaces", "enrichPlaces"], expect: [{ type: "sheetValues", sheet: "Places", values: SECOND }, { type: "requestCount", count: 3 }, { type: "log", equals: LOG2 }], explain: "Cache hits." },
    { id: "t3", name: "Answers are cached for six hours", kind: "local", dataset: "sample", run: "enrichPlaces", expect: [{ type: "cacheHas", key: "geo:toronto|CA" }, { type: "traceIncludes", text: "geo:toronto|CA (21600 s)" }], explain: "TTL." },
    { id: "t4", name: "A bad country code stops before any request", kind: "local", dataset: "invalid", run: "enrichPlaces", expect: [{ type: "throws", message: "Places row 2: Country code must be two letters" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "Larger: two Parises and a missing place", kind: "local", dataset: "larger", run: "enrichPlaces", expect: [C("E7", "Europe/Paris"), C("E8", "America/Chicago"), C("F9", "Not found"), { type: "log", equals: "Enriched 8 row(s): 6 unique place(s), 0 from cache, 6 requested, 1 not found." }], explain: "Keys include the country." },
    { id: "t10", name: "Entries expire after six hours", kind: "local", dataset: "sample", ops: SEED_ALL.concat([{ op: "advanceClock", hours: 7 }]), run: "enrichPlaces", expect: [{ type: "requestCount", count: 3 }, C("F2", "API")], explain: "Expired entries are requested again." },
    { id: "t6", name: "Failures are not cached", kind: "local", dataset: "sample", ops: [{ op: "setFixture", url: GEO, query: { name: "London" }, set: { status: 503, body: "x" } }], run: "enrichPlaces", expect: [C("F5", "Lookup failed (HTTP 503)"), { type: "cacheHas", key: "geo:london|GB", not: true }, { type: "cacheHas", key: "geo:lisbon|PT" }], explain: "Only good answers." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupPlaces", "setupPlaces", "onOpen"], expect: [{ type: "menu", name: "Places", items: MENU }, { type: "rowCount", sheet: "Places", rows: 6 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real cache and API", kind: "manual", manual: "In a test spreadsheet run setupPlaces, then enrichPlaces twice, and allow access. Open Executions: the second run's log says 0 requested. Run clearPlaceCache and enrichPlaces again: 3 requested.", explain: "Checked with the real CacheService and API." },
  ],
  extension: {
    title: "A cached custom function",
    brief: "Write =TIMEZONE_OF(place, country) as a custom function that uses the same key and cache, so a sheet with hundreds of formulas sends only a few requests.",
    requirements: ["Same cacheKey().", "Return the time zone or \"Not found\".", "No writes to the sheet from the custom function."],
    acceptance: ["100 formulas for 3 places send at most 3 requests within six hours.", "An error returns a message, not a crash.", "All existing tests pass."],
    hints: ["Custom functions can use UrlFetchApp and CacheService.", "Use fetch() for one place.", "Project 10 covers custom functions."],
  },
  reflection: ["Which lookups do your scripts repeat?", "How fresh must the answer be?", "What makes two lookups 'the same'?", "What should happen when the service fails?", "Is the cached data personal?"],
  reliability: {
    runTwice: "The second run within six hours reads every answer from the cache and sends no requests; the sheet ends up with the same values and Source = Cache.",
    missingData: "Country codes are checked first; places that are not found say so and are remembered for ten minutes.",
    serviceFails: "Failed lookups are reported per row and never cached, so the next run tries again.",
    permissions: "The current spreadsheet and external requests, limited by urlFetchWhitelist to https://geocoding-api.open-meteo.com/.",
    resources: "Writes columns C–F of Places and uses the script cache (at most six hours per entry). Sends only place names and country codes.",
    recovery: "Clear cached places, then fill in coordinates again.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPlaces() once: it creates Places with five rows.",
    run: "enrichPlaces twice (or Places → Fill in coordinates after reloading); compare the logs in Executions.",
    verify: "The first run requests 3 places; the second requests none and Source says Cache.",
    troubleshoot: [{ problem: "Every run still sends requests", fix: "Check Executions: if the second run says 0 from cache, the cache may have been cleared; run twice within a few minutes." }],
    reset: "Run clearPlaceCache, then delete the Places sheet.",
    apis: [{ name: "Open-Meteo geocoding API", docs: "https://open-meteo.com/en/docs/geocoding-api", endpoint: GEO, terms: "Free for non-commercial use without a key; commercial use needs a paid plan. Caching reduces your use of the free service." }],
  }),
  recording: {
    hook: "In this lesson we'll make an Apps Script integration faster and kinder to the API by caching answers with CacheService.",
    objectives: ["Cache keys", "getAll and put", "TTL and negative caching", "Never cache failures"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "The same lookups again and again.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Places", show: "Places.", click: "Run tab → Places", type: "", highlight: "h1", explain: "Five rows, three places.", expected: "The sheet.", action: { tab: "run", sheet: "Places" } },
      { title: "First run", show: "Run tab.", click: "Function menu → Fill in coordinates → Run", type: "", highlight: "h5", explain: "3 requested.", expected: "Source API.", action: { tab: "run", run: "enrichPlaces", sheet: "Places" } },
      { title: "Second run", show: "Run tab.", click: "Run again", type: "", highlight: "h2", explain: "0 requested.", expected: "Source Cache.", action: { tab: "run", run: "enrichPlaces", sheet: "Places" } },
      { title: "Keys", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Normalized.", expected: "cacheKey highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Failures", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Never cached.", expected: "The put line.", action: { tab: "code", highlight: "h3" } },
      { title: "Expiry", show: "Experiment 2.", click: "Experiments → Seven hours later", type: "", highlight: "h3", explain: "TTL.", expected: "3 requests.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → Paris, Texas is in France", type: "", highlight: "h1", explain: "A key collision.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the cache", type: "", highlight: "", explain: "Reports and refresh.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We call APIs only when we need to. Next, we'll synchronize data on a schedule without duplicates.",
    optional: "Show the larger dataset: two Parises and Atlantis.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupPlaces, then enrichPlaces twice; compare the logs in Executions.", "Run clearPlaceCache and enrichPlaces again."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Cache API Responses with CacheService",
    alt: "Faster Apps Script Integrations: Cache Keys, TTL and Negative Caching",
    thumbnail: "Two runs side by side: 3 requests, then 0, text \"Cache it\".",
    chapters: ["The same lookups", "CacheService basics", "Designing keys", "getAll and misses", "TTL", "Not found vs failed", "Small values", "Debug a key collision", "Extend with AI"],
  },
  officialReferences: [
    { label: "CacheService", url: "https://developers.google.com/apps-script/reference/cache/cache-service" },
    { label: "Cache", url: "https://developers.google.com/apps-script/reference/cache/cache" },
    { label: "UrlFetchApp.fetchAll", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object)" },
    { label: "Open-Meteo geocoding API", url: "https://open-meteo.com/en/docs/geocoding-api" },
  ],
  glossary: [
    ["Cache", "A short-term memory for answers you may need again."],
    ["TTL (time to live)", "How long a cached entry is kept, in seconds."],
    ["Cache hit / miss", "The answer was / was not already in the cache."],
    ["Negative caching", "Remembering that something was not found, briefly."],
    ["Normalization", "Turning different spellings of the same input into one form."],
    ["Key collision", "Two different questions producing the same key."],
  ],
};
