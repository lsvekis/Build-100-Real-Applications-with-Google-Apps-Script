# Project 68 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll make an Apps Script integration faster and kinder to the API by caching answers with CacheService.

**Learning objectives**

- Cache keys
- getAll and put
- TTL and negative caching
- Never cache failures

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 68
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Fill in coordinates finds three unique places among five rows and sends three requests. Run it again: Source changes to Cache and the log says 3 from cache, 0 requested. Clear cached places makes the next run request them again.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: The same lookups again and again. Expected: The preview paragraph.
2. **Places** — Show: Places. Click: Run tab → Places. Highlight: card 1. Explain: Five rows, three places. Expected: The sheet.
3. **First run** — Show: Run tab. Click: Function menu → Fill in coordinates → Run. Highlight: card 5. Explain: 3 requested. Expected: Source API.
4. **Second run** — Show: Run tab. Click: Run again. Highlight: card 2. Explain: 0 requested. Expected: Source Cache.
5. **Keys** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Normalized. Expected: cacheKey highlighted.
6. **Failures** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Never cached. Expected: The put line.
7. **Expiry** — Show: Experiment 2. Click: Experiments → Seven hours later. Highlight: card 3. Explain: TTL. Expected: 3 requests.
8. **Debug** — Show: Investigation 1. Click: Debugging → Paris, Texas is in France. Highlight: card 1. Explain: A key collision. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the cache. Explain: Reports and refresh. Expected: The prompt with your code.

**Closing takeaway.** We call APIs only when we need to. Next, we'll synchronize data on a schedule without duplicates.

**Optional extension.** Show the larger dataset: two Parises and Atlantis.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll make an Apps Script integration faster and kinder to the API by caching answers with CacheService.
- Problem: A sheet looks up the same handful of cities hundreds of times a day. Every run repeats the same requests: it is slow, it uses quota and it can hit the provider's rate limits.
- Who uses it: Developers whose scripts call the same API repeatedly from menus, triggers or custom functions.

### Architecture — Learn tab, about 2 min

- Click the Rows to keys stage: Normalized, one per place.
- Click the Ask the cache stage: One call for all keys.
- Click the Request the misses stage: Answers go back into the cache.
- Click the Write with a source stage: Cache, API, Not found or Lookup failed.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Places sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupPlaces() once: it creates Places with five rows.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the places: Open Places and the Requests tab. Expected: How many requests should one run need?
- Step 2 — Read the answer: Write placeFromResponse(). Click Check Step. Expected: Coordinates for every row.
- Step 3 — Use the cache: Write lookupMany_(). Click Check Step: it runs twice. Expected: 3 requests in total; the second run comes from the cache.
- Step 4 — Clear on purpose: Write clearPlaceCache(). Click Check Step. Expected: Removed 3 cached place(s).

### Code explanation — Code tab, about 4 min

- Card 1 One key per place (Code.gs lines 69–70): A cache only helps if the same question always produces the same key.
- Card 2 Cache first, one call (Code.gs lines 74–85): One getAll() is faster than many get() calls, and the misses list is exactly what must be requested.
- Card 3 Store answers, not failures (Code.gs lines 89–100): Caching a failure would turn a one-minute outage into six hours of wrong results.
- Card 4 Small values (Code.gs lines 118–125): Cache values are text with a 100 KB limit; storing what you need keeps it fast and safe.
- Card 5 Every row says where its answer came from (Code.gs lines 22–34): Being able to see the cache working is the best way to trust it.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Fill in coordinates finds three unique places among five rows and sends three requests. Run it again: Source changes to Cache and the log says 3 from cache, 0 requested. Clear cached places makes the next run request them again.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The first run fills every row — One request per unique place.
- The second run sends nothing — Cache hits.
- Answers are cached for six hours — TTL.
- A bad country code stops before any request — Fail fast.

### Debugging — Debug tab, about 3 min

- Open Paris, Texas is in France. Scenario: After a "simpler" cache key, the Texas office shows Europe/Paris whenever Paris, France was looked up first.
- Click Run the Broken Application. Actual: E8 is Europe/Paris
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep a test with two places of the same name.

### Independent extension — Overview tab, about 1 min

- A cached custom function: Write =TIMEZONE_OF(place, country) as a custom function that uses the same key and cache, so a sheet with hundreds of formulas sends only a few requests.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupPlaces, then enrichPlaces twice; compare the logs in Executions.
6. Run clearPlaceCache and enrichPlaces again.

## Publication resources

**Video title:** Google Apps Script Tutorial — Cache API Responses with CacheService

**Alternative title:** Faster Apps Script Integrations: Cache Keys, TTL and Negative Caching

**Thumbnail concept:** Two runs side by side: 3 requests, then 0, text "Cache it".

**YouTube description:**

```text
A place lookup that remembers. It fills in latitude, longitude and time zone for every row of a Places sheet with the Open-Meteo geocoding API, but first asks the script cache (CacheService). Repeated places in the sheet share one request, a second run within six hours sends none, places that are not found are remembered for ten minutes, and failed requests are never cached. A Source column shows where each answer came from.

In this lesson you will:
• Cache keys
• getAll and put
• TTL and negative caching
• Never cache failures

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/68-cached-external-data-application/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-068-cached-external-data-application

Chapters (add timestamps after recording):
00:00 The same lookups
00:00 CacheService basics
00:00 Designing keys
00:00 getAll and misses
00:00 TTL
00:00 Not found vs failed
00:00 Small values
00:00 Debug a key collision
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Cached External Data Application. A sheet looks up the same handful of cities hundreds of times a day. In about 9 minutes you will cache keys and never cache failures. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/68-cached-external-data-application/ #GoogleAppsScript #Automation
```

