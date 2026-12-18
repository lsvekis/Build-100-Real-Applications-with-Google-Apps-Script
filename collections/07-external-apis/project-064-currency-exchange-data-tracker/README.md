# Project 64 — Currency Exchange Data Tracker

A tracker that records daily reference exchange rates from the Frankfurter API into a Rate History sheet, without ever adding the same rate twice. It can backfill a week of history with one time-series request, build a summary with the latest rate, the change since the previous day and the low and high, and install one daily trigger so the history grows by itself. Frankfurter publishes central-bank reference rates and needs no key.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/64-currency-exchange-data-tracker/

## Application overview

**Problem.** A small business invoices in several currencies and looks up rates on a website when it needs them. There is no record of past rates, and nobody can say how much a rate moved this week.

**Who uses it.** Small businesses, finance and operations staff, and teachers who want real economic data in a sheet.

**Value.** A clean, duplicate-free history that builds itself every day, with a summary anyone can read.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 23 min complete

## Learning objectives

- Request the latest and a date range from a documented rates API.
- Prevent duplicates with a key built from date, base and currency.
- Understand why the latest date can be earlier than today (publication times and weekends).
- Summarize a time series: latest, previous, change, low and high.
- Install exactly one time-based trigger and remove it again.
- Explain the difference between reference rates and prices you can trade at.

## Required services

- UrlFetchApp
- SpreadsheetApp
- ScriptApp (triggers)
- Ui (menu)

## Files

- `solution/Code.gs` — Settings, requests, history without duplicates, summary and trigger
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates FX Settings
- `solution/appsscript.json` — Manifest: scopes (including triggers) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupFx() once, then change Backfill Start and End to last week's dates.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **backfillRates, recordRates and buildSummary (or the Exchange Rates menu after reloading). Run installDailyTrigger only if you want the history to grow by itself.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Rate History has one row per currency per working day; Rate Summary shows the changes.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**FX Settings**

```csv
Setting,Value
Base,CAD
Symbols,"USD, EUR, GBP"
Backfill Start,'2026-03-09
Backfill End,'2026-03-13
```

## Expected output

**Rate History after recordRates** (`recordRates()` on the sample data)

```csv
Date,Base,Currency,Rate
2026-03-13,CAD,USD,0.6991
2026-03-13,CAD,EUR,0.6428
2026-03-13,CAD,GBP,0.5402
```

Execution log:

```
Recorded 3 new rate(s) for 2026-03-13 (0 already recorded).
```

**Execution log of backfillRates** (`backfillRates()` on the sample data)

Execution log:

```
Backfilled 15 new rate(s) for 5 day(s) from 2026-03-09 to 2026-03-13 (0 already recorded).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Latest rates are recorded — locally verified in the academy simulator
- Running twice adds nothing — locally verified in the academy simulator
- Backfill and summary — locally verified in the academy simulator
- A bad code stops before any request — locally verified in the academy simulator
- Larger: existing history is respected — locally verified in the academy simulator
- One trigger, removed again — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API: Frankfurter — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rates are keyed by date, base and currency, so repeated runs (by hand or by the trigger) add nothing new; installDailyTrigger never adds a second trigger.
- **data is missing:** Settings are checked first; a response without a requested rate stops the run with the currency's name.
- **a service fails:** A code other than 200 or text that is not JSON stops the run before anything is written.
- **permissions:** The current spreadsheet, external requests (limited to https://api.frankfurter.dev/) and managing this script's triggers.
- **resources created or modified:** Appends to Rate History and rewrites Rate Summary. Creates at most one daily trigger. Sends only currency codes and dates to Frankfurter.
- **recovery:** Fix the settings and run again; remove the trigger with Remove daily trigger.

## Exercises

See `exercises/README.md`: Why Friday?; Add Swiss francs to new sheets; Big moves; Test the key; A history limit.

## AI prompts

See `prompts/README.md`: Plan exchange rate tracker for your data; Explain the exchange rate tracker code; Grow the tracker; Debug the exchange rate tracker; Refactor the exchange rate tracker for production.

## Troubleshooting

- **FX Settings: … is not a three-letter currency code** — Use ISO codes such as USD, EUR, GBP, JPY.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Run removeDailyTrigger, then delete the Rate History, Rate Summary and FX Settings sheets.

## Extension idea

**Convert invoice amounts.** Add an Invoices sheet (Date | Currency | Amount) and a Converted column that uses the recorded rate for that date (or the previous working day's rate if none).

- Rates come from Rate History, not new requests.
- A missing rate is reported, not guessed.
- Say on the sheet that reference rates are not the rate a bank charges.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [ScriptApp.newTrigger](https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String))
- [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [Frankfurter documentation](https://frankfurter.dev)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
