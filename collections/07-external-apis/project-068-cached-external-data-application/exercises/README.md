# Project 68 — Guided exercises

## 1. Watch the cache (understand)

**Objective:** Measure the effect of caching.

**Instructions:** Run Fill in coordinates twice, look at the logs, the Source column and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the second log.
2. ttlFound is in seconds.
3. Which Cache method reads many keys?

<details><summary>Solution</summary>

0; 6; getAll.

**Why:** Hits replace requests.

</details>

## 2. Remember 'not found' for an hour (modify)

**Objective:** Change a TTL.

**Instructions:** Keep not-found places for one hour.

**Starting point:** the complete solution with the `sample` data

**Expected result:** cache.put(… 3600 s) for Atlantis.

**Hints:**

1. CACHE.ttlMissing.
2. Seconds.
3. 3600.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  ttlMissing: 600,
```

with:

```javascript
  ttlMissing: 3600,
```

**Why:** Longer saves requests but hides fixes longer.

</details>

## 3. A cache report (build)

**Objective:** Inspect the cache.

**Instructions:** Add cacheReport(): it logs how many of the sheet's unique places are cached, like Cached: 3 of 3 place(s).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Cached: 3 of 3 place(s).

**Hints:**

1. readPlaces() and unique().
2. getAll(keys).
3. Object.keys(…).length.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function unique(list) {
```

with:

```javascript
/** Logs how many of the sheet's places are in the cache right now. */
function cacheReport() {
  const rows = readPlaces(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CACHE.placesSheet).getDataRange().getValues());
  const keys = unique(rows.map(r => r.key));
  const present = Object.keys(CacheService.getScriptCache().getAll(keys)).length;
  const text = "Cached: " + present + " of " + keys.length + " place(s).";
  console.log(text);
  return present;
}

function unique(list) {
```

**Why:** See what the cache holds without changing it.

</details>

## 4. Test spacing (test)

**Objective:** Protect key normalization.

**Instructions:** Add a test: cacheKey("  New   York ", "us") is geo:new york|US. Verify runs your tests on the real code and on a version that does not collapse spaces.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(cacheKey("  New   York ", "us"), "geo:new york|US").
2. Several spaces become one.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("rows get keys and repeated places share one"
```

with:

```javascript
    test_("spaces are collapsed", () => {
      assertEqual_(cacheKey("  New   York ", "us"), "geo:new york|US");
    }),
    test_("rows get keys and repeated places share one"
```

**Why:** Keys decide whether the cache helps at all.

</details>

## 5. Refresh one place (extend)

**Objective:** Let people bypass the cache.

**Instructions:** When a row's Source cell says Refresh, ignore the cached entry for that place and request it again (then cache the new answer).

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Toronto cached and F2 = Refresh, 3 requests and F2 = API.

**Hints:**

1. Read column F (r[5]) in readPlaces().
2. Remove those keys from cached before counting misses.
3. Compare in lower case.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    rows.push({ name, country, key: cacheKey(name, country) });
```

with:

```javascript
    rows.push({ name, country, key: cacheKey(name, country), refresh: String(r[5]).trim().toLowerCase() === "refresh" });
```

In `Code.gs` replace:

```javascript
  const cached = keys.length ? cache.getAll(keys) : {};
```

with:

```javascript
  const cached = keys.length ? cache.getAll(keys) : {};
  rows.filter(r => r.refresh).forEach(r => { delete cached[r.key]; });
```

**Why:** People need a way to say 'I know this changed'.

</details>

## Debugging investigations

### Paris, Texas is in France

After a "simpler" cache key, the Texas office shows Europe/Paris whenever Paris, France was looked up first.

**Expected:** E8 is America/Chicago

**Actual:** E8 is Europe/Paris

**Symptoms:**

- Both Paris rows have the same coordinates
- Only 3 + 1 + 1 requests were sent
- The country codes are different

**Hints:**

1. Look at the cache keys in the trace.
2. What makes the two Parises different?
3. Compare cacheKey() with the original.

<details><summary>Cause and fix</summary>

The key no longer includes the country, so both Parises share one cache entry

A key must contain everything that changes the answer.

**Prevention:** Keep a test with two places of the same name.

</details>

### Cached rows are empty

After a change to fromCacheValue(), rows answered from the cache have no coordinates, while fresh rows are fine.

**Expected:** C2 is 43.70011 (from the cache)

**Actual:** C2 is empty; F2 says Cache

**Symptoms:**

- Only Cache rows are empty
- API rows are fine
- The cached text looks right in the trace

**Hints:**

1. What type is a cached value?
2. What does text.lat give?
3. Compare with toCacheValue().

<details><summary>Cause and fix</summary>

The cached text is no longer parsed, so .lat on a string is undefined

What goes in as JSON text must come out through JSON.parse().

**Prevention:** Keep the round-trip test.

</details>

### The cache never helps

After a refactor, every run sends three requests, although the trace shows answers being put into the cache.

**Expected:** 3 requests for two runs

**Actual:** 6 requests for two runs

**Symptoms:**

- cache.put appears in the trace
- The second log says 3 from cache and 3 requested
- Source still says API

**Hints:**

1. Compare hits and requests in the second log.
2. Which keys are requested?
3. Look at how misses is built.

<details><summary>Cause and fix</summary>

misses is every key instead of only the keys missing from the cache

A cache that is written but not used costs time and helps nobody.

**Prevention:** Keep the run-twice request count as a test.

</details>

## Experiments

1. **Toronto is already cached** — Put Toronto in the cache before the run. Predict: An earlier run cached Toronto. How many requests does this run send? Expected: 2 requests; F2 is Cache.
2. **Five hours later** — Cache all three places, then move the clock forward 5 hours. Predict: Everything was cached 5 hours ago with a 6-hour TTL. How many requests? Expected: 0 requests; Source Cache. (Move it 7 hours instead and all three are requested again.)
3. **Remembering 'not found'** — Add Atlantis to row 7. Predict: Atlantis is added. Is anything cached for it? Expected: F7 Not found; geo:atlantis| is cached.
4. **A rate limit** — Make London's prepared response answer 429. Predict: London's request answers 429. Is London cached? Expected: F5 Lookup failed (HTTP 429); nothing cached for London.
5. **Clearing a full cache** — Cache the three places, then run Clear cached places. Predict: All three places are cached. What does Clear cached places log? Expected: Removed 3 cached place(s).
