# Project 70 — Complete External Data Integration Platform

The capstone of the collection: one spreadsheet that brings several APIs together. Every source is a row of the Sources sheet (address, where the records are, rules, field mapping, target sheet, cache time and how to send a key). One run takes a lock, fetches each enabled source or reuses its cached response, sends keys only as headers from Script Properties, skips records that break the rules, refuses duplicate keys, writes each target sheet once and reports every source. One failing source never stops the others, and one menu item installs a single daily run.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/70-external-data-integration-platform/

## Application overview

**Problem.** A team has five small scripts, one per API, each with its own copy of the fetch code, a key pasted into the code and no record of what failed. When one API is down, the script stops halfway and nobody notices for a week.

**Who uses it.** Developers who look after several API imports and want one configurable, observable place for them.

**Value.** Adding a source is a new row instead of a new script; keys stay out of the code; problems are visible per source; cached responses keep request counts low.

Difficulty: Advanced · Learning time: 80 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Describe each integration as configuration (a row) instead of code.
- Validate configuration before any request and records before any write.
- Keep API keys in Script Properties and send them only as request headers.
- Isolate failures so one source cannot stop the others.
- Use CacheService with a per-source lifetime to reduce requests.
- Report every source and keep a run history for an unattended job.

## Required services

- UrlFetchApp
- CacheService
- PropertiesService
- LockService
- ScriptApp (triggers)
- SpreadsheetApp

## Files

- `solution/Code.gs` — Sources, fetch and cache, checks, mapping, report, log and trigger
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Sources (never stores a key)
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupPlatform() to create Sources with Users, Todos, Places (disabled) and the fictional Orders example (disabled).
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: API_KEY_<NAME> for each source whose Auth is header:…, for example API_KEY_ORDERS. Use your own key for your own API; the lesson's practice value is not a real key.
6. Advanced services: None.
7. Choose **runPlatform twice (or Integrations → Run all sources after reloading). Run installDailyRun only if you want it every day.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Users has 10 rows and Todos 200; the second run's Run Log row shows 0 requests.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sources**

```csv
Name,Enabled,URL,Records Path,Key Field,Rules,Mapping,Target Sheet,Cache Minutes,Auth
Users,true,https://jsonplaceholder.typicode.com/users,,id,"id:number, name:text, email:text",ID=id; Name=name; City=address.city,Users,60,none
Todos,true,https://jsonplaceholder.typicode.com/todos,,id,"id:number, title:text, completed:boolean",ID=id; Task=title; Done=completed,Todos,30,none
Places,false,https://geocoding-api.open-meteo.com/v1/search?name=Toronto&count=3,results,id,"id:number, name:text, latitude:number, longitude:number",ID=id; Place=name; Lat=latitude; Lng=longitude; Country=country,Places,360,none
Orders,true,https://api.example.com/v1/orders,data,id,"id:number, customer.name:text, total:number",Order=id; Customer=customer.name; Total=total,Orders,0,header:X-Api-Key
```

## Expected output

**Platform Report after runPlatform** (`runPlatform()` on the sample data)

```csv
Source,Result,From,Records,Problems,Target,Details
Users,OK,API,5,0,Users,
Todos,OK,API,8,0,Todos,
Places,Skipped,,0,0,Places,Disabled
Orders,Partial,API,2,1,Orders,Record 3: total should be number but is text
```

Execution log:

```
Platform run: 3 source(s) run, 1 skipped; 15 record(s) written, 1 problem(s); 3 request(s), 0 from cache.
```

**Execution log of runPlatform** (`runPlatform()` on the sample data)

Execution log:

```
Platform run: 3 source(s) run, 1 skipped; 15 record(s) written, 1 problem(s); 3 request(s), 0 from cache.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample run is reported correctly — locally verified in the academy simulator
- A second run uses the cache — locally verified in the academy simulator
- Target sheets hold the mapped records — locally verified in the academy simulator
- The key is sent as a header and never logged — locally verified in the academy simulator
- Larger: one failing API does not stop the others — locally verified in the academy simulator
- A missing key skips the source without a request — locally verified in the academy simulator
- Clearing the cache sends fresh requests — locally verified in the academy simulator
- One daily trigger, removed again — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real APIs and a real trigger — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each target sheet is replaced with the same records, so a second run gives the same sheets; cached sources send no request; installDailyRun never adds a second trigger.
- **data is missing:** Configuration mistakes stop the run before any request; records with a missing key or a broken rule are skipped and reported; a repeated key fails that source without writing.
- **a service fails:** Any error for one source (HTTP code, invalid JSON, wrong Records Path) is reported as Failed for that source; its sheet keeps its previous data and the other sources still run.
- **permissions:** The current spreadsheet, external requests (limited by urlFetchWhitelist to JSONPlaceholder, Open-Meteo geocoding and api.example.com) and managing this script's triggers.
- **resources created or modified:** Rewrites each target sheet and Platform Report, appends to Run Log, stores responses in the script cache for at most six hours, and creates at most one trigger. Sends only GET requests and never stores a key.
- **recovery:** Fix the Sources row or the Script Property and run again; Clear cached responses forces fresh data; Remove daily run stops the schedule.

## Exercises

See `exercises/README.md`: Read the platform; A later daily run; A source summary; Test optional fields; One sheet, one source.

## AI prompts

See `prompts/README.md`: Plan external data integration platform for your data; Explain the external data integration platform code; Grow the platform; Debug the external data integration platform; Refactor the external data integration platform for production.

## Troubleshooting

- **Skipped: Missing Script Property API_KEY_…** — Add the key in Project Settings → Script Properties with exactly that name; never paste it into the code or the sheet.
- **Failed: HTTP 404** — Check the URL in Sources against the API's documentation.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Run removeDailyRun and clearPlatformCache, then delete the target sheets, Platform Report and Run Log.

## Extension idea

**Paged sources.** Many APIs return one page at a time. Add a Paging column (for example page=1..5 or a next-link path) and fetch every page with fetchAll() before checking the records, still counting each page as a request.

- Read the paging rule from Sources and check it before any request.
- Stop at a page limit so a broken API cannot loop forever.
- Cache the combined result, not each page, and only when it fits in 100 KB.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [CacheService](https://developers.google.com/apps-script/reference/cache/cache-service)
- [Properties service guide](https://developers.google.com/apps-script/guides/properties)
- [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder)
- [URL allowlist (urlFetchWhitelist)](https://developers.google.com/apps-script/manifest/allowlist-url)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
