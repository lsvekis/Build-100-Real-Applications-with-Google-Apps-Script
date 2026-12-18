# Project 68 — Cached External Data Application

A place lookup that remembers. It fills in latitude, longitude and time zone for every row of a Places sheet with the Open-Meteo geocoding API, but first asks the script cache (CacheService). Repeated places in the sheet share one request, a second run within six hours sends none, places that are not found are remembered for ten minutes, and failed requests are never cached. A Source column shows where each answer came from.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/68-cached-external-data-application/

## Application overview

**Problem.** A sheet looks up the same handful of cities hundreds of times a day. Every run repeats the same requests: it is slow, it uses quota and it can hit the provider's rate limits.

**Who uses it.** Developers whose scripts call the same API repeatedly from menus, triggers or custom functions.

**Value.** Fewer requests, faster runs and kinder use of free services, with the same results.

Difficulty: Advanced · Learning time: 55 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Cache API answers with CacheService and choose a time to live (TTL).
- Build stable cache keys from normalized input.
- Read and write many entries at once with getAll() and put().
- Cache 'not found' briefly (negative caching) but never cache failures.
- Treat the cache as a speed-up that can lose entries at any time.
- Measure the effect: hits, misses and requests per run.

## Required services

- CacheService
- UrlFetchApp (fetchAll)
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Keys, cache, requests for misses, Source column
- `solution/Tests.gs` — Unit tests (no requests, no cache)
- `setup/Setup.gs` — Optional: creates Places
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupPlaces() once: it creates Places with five rows.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **enrichPlaces twice (or Places → Fill in coordinates after reloading); compare the logs in Executions.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: The first run requests 3 places; the second requests none and Source says Cache.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Places**

```csv
Place,Country code,Latitude,Longitude,Time zone,Source
Toronto,CA,,,,
Lisbon,PT,,,,
Toronto,CA,,,,
London,GB,,,,
Lisbon,PT,,,,
```

## Expected output

**Places after enrichPlaces** (`enrichPlaces()` on the sample data)

```csv
Place,Country code,Latitude,Longitude,Time zone,Source
Toronto,CA,43.70011,-79.4163,America/Toronto,API
Lisbon,PT,38.71667,-9.13333,Europe/Lisbon,API
Toronto,CA,43.70011,-79.4163,America/Toronto,API
London,GB,51.50853,-0.12574,Europe/London,API
Lisbon,PT,38.71667,-9.13333,Europe/Lisbon,API
```

Execution log:

```
Enriched 5 row(s): 3 unique place(s), 0 from cache, 3 requested, 0 not found.
```

**Execution log of the first run** (`enrichPlaces()` on the sample data)

Execution log:

```
Enriched 5 row(s): 3 unique place(s), 0 from cache, 3 requested, 0 not found.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The first run fills every row — locally verified in the academy simulator
- The second run sends nothing — locally verified in the academy simulator
- Answers are cached for six hours — locally verified in the academy simulator
- A bad country code stops before any request — locally verified in the academy simulator
- Larger: two Parises and a missing place — locally verified in the academy simulator
- Entries expire after six hours — locally verified in the academy simulator
- Failures are not cached — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real cache and API — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The second run within six hours reads every answer from the cache and sends no requests; the sheet ends up with the same values and Source = Cache.
- **data is missing:** Country codes are checked first; places that are not found say so and are remembered for ten minutes.
- **a service fails:** Failed lookups are reported per row and never cached, so the next run tries again.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to https://geocoding-api.open-meteo.com/.
- **resources created or modified:** Writes columns C–F of Places and uses the script cache (at most six hours per entry). Sends only place names and country codes.
- **recovery:** Clear cached places, then fill in coordinates again.

## Exercises

See `exercises/README.md`: Watch the cache; Remember 'not found' for an hour; A cache report; Test spacing; Refresh one place.

## AI prompts

See `prompts/README.md`: Plan cached place lookup for your data; Explain the cached place lookup code; Grow the cache; Debug the cached place lookup; Refactor the cached place lookup for production.

## Troubleshooting

- **Every run still sends requests** — Check Executions: if the second run says 0 from cache, the cache may have been cleared; run twice within a few minutes.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Run clearPlaceCache, then delete the Places sheet.

## Extension idea

**A cached custom function.** Write =TIMEZONE_OF(place, country) as a custom function that uses the same key and cache, so a sheet with hundreds of formulas sends only a few requests.

- Same cacheKey().
- Return the time zone or "Not found".
- No writes to the sheet from the custom function.

## Official documentation

- [CacheService](https://developers.google.com/apps-script/reference/cache/cache-service)
- [Cache](https://developers.google.com/apps-script/reference/cache/cache)
- [UrlFetchApp.fetchAll](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object))
- [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
