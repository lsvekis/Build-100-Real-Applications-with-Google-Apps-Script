/**
 * Project 68 — Cached External Data Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const CACHE = {
  placesSheet: "Places",
  geocodeApi: "https://geocoding-api.open-meteo.com/v1/search",
  ttlFound: 21600,
  ttlMissing: 600,
  maxRows: 200,
};

/** Menu: fill Latitude, Longitude, Time zone and Source for every row. */
function enrichPlaces() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CACHE.placesSheet);
  const values = sh.getDataRange().getValues();
  const rows = readPlaces(values);
  const keys = unique(rows.map(r => r.key));
  const found = lookupMany_(keys, rows);
  const out = rows.map(r => {
    const hit = found.results[r.key];
    if (!hit) return ["", "", "", found.errors[r.key] || "Not found"];
    return [hit.place.lat, hit.place.lng, hit.place.tz, hit.source];
  });
  if (out.length) sh.getRange(2, 3, out.length, 4).setValues(out);
  const notFound = keys.filter(k => !found.results[k]).length;
  const message = "Enriched " + rows.length + " row(s): " + keys.length + " unique place(s), " + found.hits + " from cache, " + found.requests + " requested, " + notFound + " not found.";
  console.log(message);
  return found.requests;
}

/** Menu: forget the cached answers for the places in the sheet. */
function clearPlaceCache() {
  // Step 4: remove the cache entries for the current rows (removeAll) and log how many were present.
  console.log("Removed 0 cached place(s).");
  return 0;
}

/** Place | Country code rows; every row gets its cache key. */
function readPlaces(values) {
  const rows = [];
  values.slice(1).forEach((r, i) => {
    const name = String(r[0]).trim();
    if (!name) return;
    const country = String(r[1]).trim().toUpperCase();
    if (country && !/^[A-Z]{2}$/.test(country)) throw new Error("Places row " + (i + 2) + ": Country code must be two letters, such as CA.");
    if (name.length > 100) throw new Error("Places row " + (i + 2) + ": the place name is too long.");
    rows.push({ name, country, key: cacheKey(name, country) });
  });
  if (rows.length > CACHE.maxRows) throw new Error("Places: at most " + CACHE.maxRows + " rows per run.");
  return rows;
}

/** The same place always gives the same key, whatever the spacing or letter case. */
function cacheKey(name, country) {
  return "geo:" + name.trim().toLowerCase().replace(/\s+/g, " ") + "|" + country.toUpperCase();
}

/** Cached answers first; one request per unique miss; results go back into the cache. */
function lookupMany_(keys, rows) {
  // Step 3: read cache.getAll(keys) first; request only the misses with fetchAll(); put each answer back with the right TTL; never cache a failed request.
  const results = {}, errors = {};
  const byKey = {};
  rows.forEach(r => { byKey[r.key] = r; });
  const responses = UrlFetchApp.fetchAll(keys.map(k => ({ url: geocodeUrl(byKey[k]), muteHttpExceptions: true })));
  responses.forEach((res, i) => {
    const place = res.getResponseCode() === 200 ? placeFromResponse(JSON.parse(res.getContentText())) : null;
    if (place) results[keys[i]] = { place, source: "API" };
  });
  return { results, errors, hits: 0, requests: responses.length };
}

/** Open-Meteo geocoding: the best match, limited to a country when one is given. */
function geocodeUrl(row) {
  return CACHE.geocodeApi + "?name=" + encodeURIComponent(row.name) + "&count=1&language=en&format=json" + (row.country ? "&countryCode=" + row.country : "");
}

/** { lat, lng, tz } from the first result, or null when nothing was found. */
function placeFromResponse(data) {
  // Step 2: { lat, lng, tz } from data.results[0], or null when there are no results.
  return null;
}

/** Compact text for the cache; a place that was not found is stored too. */
function toCacheValue(place) {
  return JSON.stringify(place || { none: true });
}

/** The cached text back as a place, or null for "not found". */
function fromCacheValue(text) {
  const v = JSON.parse(text);
  return v && !v.none ? v : null;
}

function unique(list) {
  return list.filter((x, i) => list.indexOf(x) === i);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Places")
    .addItem("Fill in coordinates", "enrichPlaces")
    .addItem("Clear cached places", "clearPlaceCache")
    .addToUi();
}
