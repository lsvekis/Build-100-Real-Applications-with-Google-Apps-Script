# Project 68 — Cached External Data Application

A place lookup that remembers. It fills in latitude, longitude and time zone for every row of a Places sheet with the Open-Meteo geocoding API, but first asks the script cache (CacheService). Repeated places in the sheet share one request, a second run within six hours sends none, places that are not found are remembered for ten minutes, and failed requests are never cached. A Source column shows where each answer came from.

## Architecture

- **Rows to keys** — Normalized, one per place. (input: Places; output: Unique keys)
- **Ask the cache** — One call for all keys. (input: Keys; output: Hits and misses)
- **Request the misses** — Answers go back into the cache. (input: Misses; output: Places)
- **Write with a source** — Cache, API, Not found or Lookup failed. (input: Results; output: Columns C–F)

## Code walkthrough

### 1. One key per place (Code.gs lines 69–70)

```javascript
function cacheKey(name, country) {
  return "geo:" + name.trim().toLowerCase().replace(/\s+/g, " ") + "|" + country.toUpperCase();
```

The key starts with geo: (so other kinds of data can share the cache), then the name in lower case with single spaces, then the country code. Toronto, TORONTO and " toronto " all give geo:toronto|CA.

- **Why:** A cache only helps if the same question always produces the same key.
- **Input:** "  New   York ", "us"
- **Output:** geo:new york|US
- **Watch out:** Leaving out the country would give Paris, France and Paris, Texas the same key (Investigation 1).
- **Modify it:** Include the language parameter in the key.

### 2. Cache first, one call (Code.gs lines 74–85)

```javascript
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
```

getAll(keys) returns only the keys that are present. Each hit is turned back into a place (or into 'not found'), and counted. Everything else is a miss.

- **Why:** One getAll() is faster than many get() calls, and the misses list is exactly what must be requested.
- **Input:** 3 keys, all cached
- **Output:** 3 hits, 0 misses
- **Watch out:** Skipping the cache read makes the cache useless while still writing to it (Investigation 3).
- **Modify it:** Count hits per run in a sheet.

### 3. Store answers, not failures (Code.gs lines 89–100)

```javascript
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
```

Only the misses are requested, together. A failed request gets an error message and is not cached, so the next run tries again. A successful answer is cached: six hours for a place, ten minutes for 'not found'.

- **Why:** Caching a failure would turn a one-minute outage into six hours of wrong results.
- **Input:** London answers 429
- **Output:** Lookup failed (HTTP 429); nothing cached
- **Watch out:** A long TTL for not-found entries hides newly added places.
- **Modify it:** Change ttlMissing (Exercise 2).

### 4. Small values (Code.gs lines 118–125)

```javascript
function toCacheValue(place) {
  return JSON.stringify(place || { none: true });
}

/** The cached text back as a place, or null for "not found". */
function fromCacheValue(text) {
  const v = JSON.parse(text);
  return v && !v.none ? v : null;
```

Only latitude, longitude and time zone are stored, as compact JSON. 'Not found' is stored as {"none":true} so it can be told apart from 'not cached'.

- **Why:** Cache values are text with a 100 KB limit; storing what you need keeps it fast and safe.
- **Input:** { lat: 43.70011, lng: -79.4163, tz: "America/Toronto" }
- **Output:** {"lat":43.70011,"lng":-79.4163,"tz":"America/Toronto"}
- **Watch out:** Forgetting JSON.parse() when reading gives text where an object is expected (Investigation 2).
- **Modify it:** Also store the country name.

### 5. Every row says where its answer came from (Code.gs lines 22–34)

```javascript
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
```

Unique keys are looked up once; every row then takes its answer from results by key. The Source column says Cache or API, or why there is no answer. The log counts unique places, hits, requests and not-found places.

- **Why:** Being able to see the cache working is the best way to trust it.
- **Input:** Second run
- **Output:** Source = Cache; 0 requested
- **Watch out:** Writing coordinates only for API rows would leave cached rows blank.
- **Modify it:** Let a Source of Refresh skip the cache (Exercise 5).

## Guided build

1. **Look at the places** — Open Places and the Requests tab. Expected: How many requests should one run need? Checkpoint: Places are loaded
2. **Read the answer** — Write placeFromResponse(). Click Check Step. Expected: Coordinates for every row. Checkpoint: Coordinates are filled
3. **Use the cache** — Write lookupMany_(). Click Check Step: it runs twice. Expected: 3 requests in total; the second run comes from the cache. Checkpoint: The second run uses the cache
4. **Clear on purpose** — Write clearPlaceCache(). Click Check Step. Expected: Removed 3 cached place(s). Checkpoint: The cache can be cleared

## Reflection

- Which lookups do your scripts repeat?
- How fresh must the answer be?
- What makes two lookups 'the same'?
- What should happen when the service fails?
- Is the cached data personal?

