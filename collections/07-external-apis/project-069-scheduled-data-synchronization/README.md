# Project 69 — Scheduled Data Synchronization Application

A synchronization that is safe to run every hour from a trigger. It fetches a list from an API and brings the Todos sheet up to date by id: new records are added, changed records are updated in place, and records that disappeared are marked Removed instead of being deleted. A script lock prevents overlapping runs, 429 and 5xx answers are retried with growing pauses (or the server's Retry-After), and every run is recorded in a Sync Log. One menu item installs exactly one hourly trigger.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/69-scheduled-data-synchronization/

## Application overview

**Problem.** A team pastes an export from an online tool into a sheet every morning. Old rows are duplicated or lost, nobody knows what changed, and a failed export leaves a half-empty sheet.

**Who uses it.** Developers who keep a sheet in step with a system of record on a schedule.

**Value.** The sheet always reflects the source, changes are visible, history is kept, and a failing source never damages the data.

Difficulty: Advanced · Learning time: 65 min · Video: 10 min quick / 26 min complete

## Learning objectives

- Synchronize by a stable id: insert, update, mark removed, leave unchanged.
- Make a scheduled job idempotent so repeated runs change nothing.
- Retry only temporary failures (429, 5xx) with exponential backoff and Retry-After.
- Prevent overlapping runs with LockService.
- Validate the whole response before changing anything.
- Install exactly one time-based trigger and record each run.

## Required services

- UrlFetchApp
- ScriptApp (triggers)
- LockService
- PropertiesService
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Lock, retries, validation, plan by id, log and trigger
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: explains the first run
- `solution/appsscript.json` — Manifest: scopes (including triggers) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: None: the first syncNow() creates Todos.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: lastSync is written by the script (the time of the last successful sync; not secret).
6. Advanced services: None.
7. Choose **syncNow twice (or Sync → Sync now after reloading). Run installHourlySync only if you want it every hour.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Todos has 200 rows; the second run says 0 new, 0 updated.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Todos**

```csv
id,userId,title,completed,Status,Last changed
1,1,Order printer paper,false,Active,'2026-03-15 09:00
2,1,Book the training room,true,Active,'2026-03-15 09:00
3,2,Send the March invoice,true,Active,'2026-03-15 09:00
4,2,Update the price list,false,Active,'2026-03-15 09:00
5,3,Review the lab safety sheet,true,Active,'2026-03-15 09:00
6,3,Archive last year's reports,false,Active,'2026-03-15 09:00
7,4,Plan the team lunch,false,Active,'2026-03-15 09:00
8,5,Check the stock count,true,Active,'2026-03-15 09:00
```

## Expected output

**Todos after syncNow** (`syncNow()` on the sample data)

```csv
id,userId,title,completed,Status,Last changed
1,1,Order printer paper,false,Active,2026-03-15 09:00
2,1,Book the training room,true,Active,2026-03-15 09:00
3,2,Send the March invoice,true,Active,2026-03-15 09:00
4,2,Update the price list,true,Active,2026-03-16 09:00
5,3,Review the lab safety sheet,true,Active,2026-03-15 09:00
6,3,Archive last year's reports,false,Active,2026-03-15 09:00
7,4,Plan the team lunch,false,Removed,2026-03-16 09:00
8,5,Check the stock count,true,Active,2026-03-15 09:00
9,5,Order new badges,false,Active,2026-03-16 09:00
10,1,Renew the domain name,false,Active,2026-03-16 09:00
```

Execution log:

```
Sync: 2 new, 1 updated, 6 unchanged, 1 removed (attempts: 1).
```

**Execution log of syncNow** (`syncNow()` on the sample data)

Execution log:

```
Sync: 2 new, 1 updated, 6 unchanged, 1 removed (attempts: 1).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample sync is right — locally verified in the academy simulator
- A second sync changes nothing — locally verified in the academy simulator
- The run is logged and remembered — locally verified in the academy simulator
- Duplicate ids change nothing — locally verified in the academy simulator
- Larger: first sync after one 503 — locally verified in the academy simulator
- One trigger, removed again — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API and a real trigger — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Records are matched by id: a second run with the same source changes nothing and logs 0 new, 0 updated, 0 removed; installHourlySync never adds a second trigger.
- **data is missing:** A response that is not a list, a record without a numeric id or a repeated id stops the sync before any change.
- **a service fails:** 429 and 5xx are retried up to three times; after that, or on any other code, the sync stops and the sheet keeps its last good state.
- **permissions:** The current spreadsheet, external requests (limited to https://jsonplaceholder.typicode.com/) and managing this script's triggers.
- **resources created or modified:** Rewrites Todos (same rows, updated values), appends to Sync Log, sets the lastSync Script Property, and creates at most one trigger. Sends only GET requests.
- **recovery:** Fix the source or the address and run Sync now; remove the trigger with Remove hourly sync.

## Exercises

See `exercises/README.md`: Read the sync; Slower backoff; A sync summary; Test 'unchanged'; Restore what comes back.

## AI prompts

See `prompts/README.md`: Plan scheduled data sync for your data; Explain the scheduled data sync code; Grow the sync; Debug the scheduled data sync; Refactor the scheduled data sync for production.

## Troubleshooting

- **Another sync is running; this one was skipped.** — Wait for the other run (a trigger or another person) to finish, then try again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Run removeSyncTriggers, delete the Todos and Sync Log sheets, and delete lastSync in Project Settings → Script Properties.

## Extension idea

**Only what changed since.** Many APIs accept a 'modified since' parameter. Use lastSync to ask only for records changed since the last successful sync (with a fictional or your own API that documents such a parameter), and merge them with the same planSync().

- Read lastSync from Script Properties.
- Fall back to a full sync once a day.
- Removed records can only be detected by the full sync; say so in the log.

## Official documentation

- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [JSONPlaceholder guide](https://jsonplaceholder.typicode.com/guide)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
