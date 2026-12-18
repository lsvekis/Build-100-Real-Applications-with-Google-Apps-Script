# Project 63 — Public Weather Data Dashboard

A weather dashboard in Google Sheets. A Locations sheet lists places by latitude and longitude; the script asks the Open-Meteo forecast API for a three-day daily forecast for each place and writes one row per day with the high, the low, the rain total, the conditions in words and simple alerts. Open-Meteo is free for non-commercial use without a key; the lesson runs on prepared responses in Open-Meteo's documented format.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/63-public-weather-data-dashboard/

## Application overview

**Problem.** A team checks the weather for several sites every morning in different apps and copies the numbers into an email. It takes time and nobody sees all the sites side by side.

**Who uses it.** Facilities, events and field teams; teachers using real data in class.

**Value.** One refresh shows every site side by side with alerts you choose, in a sheet you can sort, chart and share.

Difficulty: Intermediate · Learning time: 50 min · Video: 8 min quick / 20 min complete

## Learning objectives

- Build a documented API address with query parameters and encodeURIComponent().
- Read column-shaped (parallel array) JSON and turn it into rows.
- Translate codes from a documented table into words.
- Keep thresholds in a configuration object and derive alerts from them.
- Check coordinates before sending any request.
- Read an API's terms: free for some uses does not mean free for every use.

## Required services

- UrlFetchApp
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Locations, the address, rows, codes and alerts
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Locations with three cities
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupLocations() once: it creates Locations with Toronto, Halifax and Calgary.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **refreshWeather (or Weather → Refresh forecast after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Weather Dashboard has nine rows with today's real forecast.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Locations**

```csv
Name,Latitude,Longitude
Toronto,43.6532,-79.3832
Halifax,44.6488,-63.5752
Calgary,51.0447,-114.0719
```

## Expected output

**Weather Dashboard after refreshWeather** (`refreshWeather()` on the sample data)

```csv
Location,Date,High °C,Low °C,Rain mm,Conditions,Alert
Toronto,2026-03-16,4.1,-2.5,0,Overcast,
Toronto,2026-03-17,6.3,0.4,12.4,Rain,Heavy rain
Toronto,2026-03-18,2,-3.1,1.2,Light snow,
Halifax,2026-03-16,2.2,-4,0,Mainly clear,
Halifax,2026-03-17,3,-1.2,0.6,Light drizzle,
Halifax,2026-03-18,5.5,0.3,15.8,Heavy rain,Heavy rain
Calgary,2026-03-16,8.4,-6.3,0,Clear sky,
Calgary,2026-03-17,10.2,-2,0,Partly cloudy,
Calgary,2026-03-18,-1.5,-8.4,4,Snow,
```

Execution log:

```
Weather for 3 location(s), 3 day(s) each: 9 row(s), 2 alert(s).
```

**Execution log of refreshWeather** (`refreshWeather()` on the sample data)

Execution log:

```
Weather for 3 location(s), 3 day(s) each: 9 row(s), 2 alert(s).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The dashboard is right — locally verified in the academy simulator
- Three documented requests — locally verified in the academy simulator
- Swapped coordinates stop before any request — locally verified in the academy simulator
- Refreshing twice gives the same dashboard — locally verified in the academy simulator
- Larger: five places, three alerts — locally verified in the academy simulator
- Rate limit stops the refresh — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API: Open-Meteo forecast — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each refresh rewrites the dashboard with the latest forecast, so running twice gives the same layout with current values.
- **data is missing:** Locations are checked first; a response without daily data stops the refresh with the place's name.
- **a service fails:** Every place is fetched and checked before the dashboard is written; a failure leaves the previous dashboard.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to https://api.open-meteo.com/.
- **resources created or modified:** Rewrites Weather Dashboard. Sends only coordinates (no spreadsheet data) to Open-Meteo.
- **recovery:** Fix the place or wait for the rate limit, then refresh.

## Exercises

See `exercises/README.md`: Read the requests; Rename the dashboard; A summary line; Test the boundary; A snow alert.

## AI prompts

See `prompts/README.md`: Plan weather dashboard for your data; Explain the weather dashboard code; Grow the dashboard; Debug the weather dashboard; Refactor the weather dashboard for production.

## Troubleshooting

- **Locations row N: Latitude must be …** — Check the order: latitude first (-90 to 90), longitude second.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Weather Dashboard and Locations sheets.

## Extension idea

**Find places by name.** Let people type a city name without coordinates; look it up with Open-Meteo's geocoding API (documented at https://open-meteo.com/en/docs/geocoding-api) and fill in the latitude and longitude.

- Only rows with an empty latitude are looked up.
- The first result is used and its country is shown next to the name.
- A name with no result is reported, not guessed.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [Range.setNumberFormat](https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String))
- [Open-Meteo forecast API documentation](https://open-meteo.com/en/docs)
- [Open-Meteo terms](https://open-meteo.com/en/terms)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
