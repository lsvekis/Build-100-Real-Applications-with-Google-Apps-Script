# Project 67 — API Response Validation and Error Reporter

A checker for the APIs your scripts depend on. For each endpoint in an Endpoints sheet it checks the status code, the content type, the JSON, the shape (a list or one object) and simple field rules such as id:number or total?:number. The Validation Report shows one row per endpoint with the number of records and the problems in words, and every problem is added to an Error Log with the time, so you can see when an API changed its behaviour.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/67-api-response-validation-reporter/

## Application overview

**Problem.** Scripts that import API data break quietly: a field is renamed, a number arrives as text, the service returns a maintenance page. Days later someone notices wrong totals.

**Who uses it.** Developers and analysts who maintain integrations and want early warning when an API changes.

**Value.** One run tells you which APIs are healthy and exactly what is wrong with the others, and the log keeps the history.

Difficulty: Advanced · Learning time: 60 min · Video: 9 min quick / 24 min complete

## Learning objectives

- Validate a response in layers: status, content type, JSON, shape, then fields.
- Describe expectations as simple field rules (path:type, optional with ?).
- Report every problem in words with the record number.
- Keep an append-only error log with timestamps.
- Distinguish problems (failures) from warnings such as an empty list.
- Keep a rule language small and checked so it cannot run code.

## Required services

- UrlFetchApp (fetchAll)
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Rules, layered checks, report and log
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Endpoints for JSONPlaceholder
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist (add your own APIs)
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupEndpoints() once: it creates three JSONPlaceholder checks. Add your own APIs as new rows.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **checkEndpoints (or API Checks → Check endpoints after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Validation Report shows three passed endpoints.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Endpoints**

```csv
Name,URL,Shape,Fields
Users,https://jsonplaceholder.typicode.com/users,list,"id:number, name:text, email:text, address.city:text"
Todos,https://jsonplaceholder.typicode.com/todos,list,"id:number, title:text, completed:boolean"
Orders,https://api.example.com/v1/orders,list,"id:number, customer:text, total:number, paid:boolean"
Inventory,https://api.example.com/v1/inventory,list,"sku:text, quantity:number"
```

## Expected output

**Validation Report after checkEndpoints** (`checkEndpoints()` on the sample data)

```csv
Endpoint,Result,HTTP,Records,Problems,Details
Users,Passed,200,5,0,
Todos,Passed,200,8,0,
Orders,Failed,200,3,2,Record 2: total is missing; Record 3: total should be number but is text
Inventory,Failed,500,,1,HTTP 500
```

Execution log:

```
Checked 4 endpoint(s): 2 passed, 2 failed (3 problem(s)).
```

**Execution log of checkEndpoints** (`checkEndpoints()` on the sample data)

Execution log:

```
Checked 4 endpoint(s): 2 passed, 2 failed (3 problem(s)).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The report is right — locally verified in the academy simulator
- Four requests asking for JSON — locally verified in the academy simulator
- Problems are logged — locally verified in the academy simulator
- A bad rule stops before any request — locally verified in the academy simulator
- Larger: HTML, an empty list and an object — locally verified in the academy simulator
- A healthy run logs nothing — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API: JSONPlaceholder — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The report is rebuilt each run; the Error Log gets new rows for problems that are still there, with the time of each run.
- **data is missing:** Rules are checked before any request; missing fields are problems unless marked optional; empty lists are warnings.
- **a service fails:** Every endpoint is checked independently; an error code or a non-JSON answer is a reported problem, not a crash.
- **permissions:** The current spreadsheet and external requests; add your APIs to urlFetchWhitelist.
- **resources created or modified:** Rewrites Validation Report and appends to Error Log. Sends only GET requests; no spreadsheet data.
- **recovery:** Fix the rule or wait for the API, then check again; the log keeps the history.

## Exercises

See `exercises/README.md`: Read the report; Shorter details; A date type; Test lists; A minimum count.

## AI prompts

See `prompts/README.md`: Plan api response validator for your data; Explain the api response validator code; Grow the validator; Debug the api response validator; Refactor the api response validator for production.

## Troubleshooting

- **Endpoints row N: unknown type …** — Use number, text, boolean, list, object or any.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Validation Report, Error Log and Endpoints sheets.

## Extension idea

**Alert the owner.** Add an Owner column and an hourly trigger. When an endpoint changes from Passed to Failed, create a Gmail draft to its owner with the problems (do not send automatically).

- Only on a change of result, not every hour.
- Remember the last result in Script Properties.
- One trigger only.

## Official documentation

- [UrlFetchApp.fetchAll](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetchAll(Object))
- [HTTPResponse](https://developers.google.com/apps-script/reference/url-fetch/http-response)
- [Sheet.getLastRow](https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow())
- [JSONPlaceholder guide](https://jsonplaceholder.typicode.com/guide)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
