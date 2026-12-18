# Project 66 — Multi-API Data Integration Application

A City Briefing that combines three documented services: Open-Meteo geocoding turns city names into coordinates and time zones, the Open-Meteo forecast gives today's high and rain for those coordinates, and Frankfurter gives the reference rate from Canadian dollars to each city's currency. Requests of one kind are sent together with UrlFetchApp.fetchAll(), the output of one service becomes the input of the next, and a city or service that fails gets an explained status instead of stopping the briefing.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/66-multi-api-data-integration/

## Application overview

**Problem.** Before trips or calls with offices abroad, someone looks up the weather, the time zone and the exchange rate in three different places for every city.

**Who uses it.** Travel coordinators, distributed teams and developers who need to join data from more than one API.

**Value.** One click gives a joined, explained table; when one service is down the rest of the briefing still arrives.

Difficulty: Advanced · Learning time: 65 min · Video: 10 min quick / 25 min complete

## Learning objectives

- Chain APIs: use one service's output (coordinates) as another's input.
- Send several requests at once with UrlFetchApp.fetchAll() and match results by position.
- Design for partial failure: explain what is missing per row instead of failing the whole run.
- Disambiguate names with documented filters (countryCode).
- Count and limit the requests a run sends.
- Join results from different sources into one table by a shared key.

## Required services

- UrlFetchApp (fetch and fetchAll)
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Three services, fetchAll, joining and statuses
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Cities
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist for three hosts
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupCities() once: it creates Cities with Lisbon, London and New York.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **buildBriefing (or Briefing → Build city briefing after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: City Briefing has three rows with today's weather, time zones and rates.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Cities**

```csv
City,Country code,Currency
Lisbon,PT,EUR
London,GB,GBP
New York,US,USD
```

## Expected output

**City Briefing after buildBriefing** (`buildBriefing()` on the sample data)

```csv
City,Country,Latitude,Longitude,Time zone,High °C,Rain mm,Currency,1 CAD =,Status
Lisbon,Portugal,38.71667,-9.13333,Europe/Lisbon,17.8,0.4,EUR,0.6428,OK
London,United Kingdom,51.50853,-0.12574,Europe/London,11.2,3.6,GBP,0.5402,OK
New York,United States,40.71427,-74.00597,America/New_York,7.5,0,USD,0.6991,OK
```

Execution log:

```
Briefing for 3 city(ies): 3 found, 0 not found; 7 request(s).
```

**Execution log of buildBriefing** (`buildBriefing()` on the sample data)

Execution log:

```
Briefing for 3 city(ies): 3 found, 0 not found; 7 request(s).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The briefing is right — locally verified in the academy simulator
- Seven requests with the documented parameters — locally verified in the academy simulator
- A failed forecast stays local — locally verified in the academy simulator
- A bad currency stops before any request — locally verified in the academy simulator
- Larger: base currency and a missing city — locally verified in the academy simulator
- Rates down, weather still there — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real APIs: Open-Meteo and Frankfurter — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run rewrites City Briefing with current data; running twice gives the same layout.
- **data is missing:** Codes are checked first; a city that is not found, a failed forecast or a missing rate is explained in Status.
- **a service fails:** Each service and each city fails on its own; the other rows are complete.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to the three documented hosts.
- **resources created or modified:** Rewrites City Briefing. Sends only city names, coordinates and currency codes; no spreadsheet data.
- **recovery:** Add a country code or wait for the service, then build again.

## Exercises

See `exercises/README.md`: Count the phases; Rename the output; A summary line; Test the base currency; Population.

## AI prompts

See `prompts/README.md`: Plan multi-api city briefing for your data; Explain the multi-api city briefing code; Grow the briefing; Debug the multi-api city briefing; Refactor the multi-api city briefing for production.

## Troubleshooting

- **Place not found** — Check the spelling and add the two-letter country code.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the City Briefing and Cities sheets.

## Extension idea

**Local time and working hours.** Add a Local time column (Utilities.formatDate with each place's time zone) and a Working hours? column (09:00–17:00 on a weekday).

- Use the time zone from geocoding.
- No extra request.
- Explain in a note that the time is when the briefing was built.

## Official documentation

- [UrlFetchApp.fetchAll](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object))
- [HTTPResponse](https://developers.google.com/apps-script/reference/url-fetch/http-response)
- [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo forecast API](https://open-meteo.com/en/docs)
- [Frankfurter documentation](https://frankfurter.dev)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
