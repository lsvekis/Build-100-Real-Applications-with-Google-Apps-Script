/**
 * Project 68 — Cached External Data Application.
 *
 * Fills in coordinates and time zones for the places in the Places sheet
 * with the Open-Meteo geocoding API, and remembers every answer in the
 * script cache (CacheService). Repeated places and repeated runs within
 * six hours need no request at all. Places that are not found are
 * remembered for ten minutes; failed requests are never cached.
 *
 * The cache is a speed-up, not storage: Apps Script may drop entries
 * early, so the code always works when an entry is missing.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = readPlaces(ss.getSheetByName(CACHE.placesSheet).getDataRange().getValues());
  const keys = unique(rows.map(r => r.key));
  const cache = CacheService.getScriptCache();
  const present = Object.keys(cache.getAll(keys)).length;
  cache.removeAll(keys);
  console.log("Removed " + present + " cached place(s).");
  return present;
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
  const cache = CacheService.getScriptCache();
  const cached = keys.length ? cache.getAll(keys) : {};
  const results = {}, errors = {};
  let hits = 0;
  keys.forEach(k => {
    if (cached[k] === undefined) return;
    hits++;
    const place = fromCacheValue(cached[k]);
    if (place) results[k] = { place, source: "Cache" };
  });
  const misses = keys.filter(k => cached[k] === undefined);
  const byKey = {};
  rows.forEach(r => { byKey[r.key] = r; });
  const responses = misses.length ? UrlFetchApp.fetchAll(misses.map(k => ({ url: geocodeUrl(byKey[k]), muteHttpExceptions: true }))) : [];
  responses.forEach((res, i) => {
    const k = misses[i];
    const code = res.getResponseCode();
    if (code !== 200) { errors[k] = "Lookup failed (HTTP " + code + ")"; return; }
    let place;
    try {
      place = placeFromResponse(JSON.parse(res.getContentText()));
    } catch (e) {
      errors[k] = "Lookup failed (not JSON)";
      return;
    }
    cache.put(k, toCacheValue(place), place ? CACHE.ttlFound : CACHE.ttlMissing);
    if (place) results[k] = { place, source: "API" };
  });
  return { results, errors, hits, requests: responses.length };
}

/** Open-Meteo geocoding: the best match, limited to a country when one is given. */
function geocodeUrl(row) {
  return CACHE.geocodeApi + "?name=" + encodeURIComponent(row.name) + "&count=1&language=en&format=json" + (row.country ? "&countryCode=" + row.country : "");
}

/** { lat, lng, tz } from the first result, or null when nothing was found. */
function placeFromResponse(data) {
  const r = data && data.results && data.results[0];
  return r ? { lat: r.latitude, lng: r.longitude, tz: r.timezone } : null;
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
