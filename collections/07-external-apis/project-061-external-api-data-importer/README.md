# Project 61 — External API Data Importer

An importer that calls a documented JSON API with UrlFetchApp and turns the list of records it returns into a sheet. A settings sheet names the address, the target sheet and the columns; nested fields are written as dotted paths such as address.city. The importer checks the response code and the JSON before it touches the sheet, and logs every import. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/61-external-api-data-importer/

## Application overview

**Problem.** Someone copies data from a web service into a spreadsheet by hand every week: open the page, copy, paste, fix the columns. It is slow, mistakes creep in, and nobody knows when the sheet was last refreshed.

**Who uses it.** Analysts, operations staff and teachers who want public or internal API data in a Google Sheet.

**Value.** One click (or later a trigger) refreshes the sheet with exactly the columns you chose, and the log shows when and from where.

Difficulty: Intermediate · Learning time: 55 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Call a documented HTTP API with UrlFetchApp.fetch() and read the response code and text.
- Use muteHttpExceptions to handle unsuccessful responses yourself.
- Parse JSON safely and refuse responses that are not what you expect.
- Turn a list of nested objects into rows with dotted paths.
- Keep the address and the columns in a settings sheet instead of in code.
- Restrict where a script may connect with the urlFetchWhitelist manifest setting.

## Required services

- UrlFetchApp
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Settings, the request, JSON checks and the table
- `solution/Tests.gs` — Unit tests for settings, paths and the table (no requests)
- `setup/Setup.gs` — Optional: creates Import Settings for JSONPlaceholder /users
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupImport() once: it creates Import Settings pointing at https://jsonplaceholder.typicode.com/users with six columns.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **importData (or Import → Import data now after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: A Users sheet with 10 fictional people and one row in Import Log.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Import Settings**

```csv
Setting,Value
Source URL,https://jsonplaceholder.typicode.com/users
Target Sheet,Users
Columns,"id, name, email, address.city, company.name"
Records Path,
```

## Expected output

**Users after importData** (`importData()` on the sample data)

```csv
id,name,email,address.city,company.name
1,Ana Silva,ana@example.com,Toronto,Northwind Studio
2,Ben Okafor,ben@example.org,Ottawa,Contoso Supplies
3,Keiko Tanaka,keiko@example.net,Montreal,Fabrikam Labs
4,Dana Roy,dana@example.com,Halifax,Northwind Studio
5,Omar Haddad,omar@example.org,Calgary,Tailspin Toys
```

Execution log:

```
Imported 5 record(s) from https://jsonplaceholder.typicode.com/users into Users (5 columns).
```

**Execution log of importData** (`importData()` on the sample data)

Execution log:

```
Imported 5 record(s) from https://jsonplaceholder.typicode.com/users into Users (5 columns).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Users is right — locally verified in the academy simulator
- One GET request with Accept: application/json — locally verified in the academy simulator
- The Import Log records the import — locally verified in the academy simulator
- A 404 stops the import — locally verified in the academy simulator
- Larger data: a null company and an object column — locally verified in the academy simulator
- Bad settings stop before any request — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API: JSONPlaceholder /users — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each import replaces the target sheet with the latest records and adds a log row, so running twice gives the same table and two log rows.
- **data is missing:** Settings are checked first; a code other than 200, text that is not JSON or a response that is not a list stops the run with a message; missing fields become empty cells.
- **a service fails:** Nothing is written until the response has been checked, so a failed request leaves the previous data in place.
- **permissions:** The current spreadsheet and external requests (script.external_request), limited by urlFetchWhitelist to https://jsonplaceholder.typicode.com/.
- **resources created or modified:** Rewrites the target sheet and appends to Import Log. Sends only GET requests; no spreadsheet data leaves Google.
- **recovery:** Fix the setting and import again; the log shows the last successful import.

## Exercises

See `exercises/README.md`: Read the request; Two records only; Count by company; Test missing values; Sort By.

## AI prompts

See `prompts/README.md`: Plan api data importer for your data; Explain the api data importer code; Grow the importer; Debug the api data importer; Refactor the api data importer for production.

## Troubleshooting

- **Import Settings: Source URL must start with https://** — Copy the address from the API documentation; it must begin with https://.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Users, Import Log and Import Settings sheets.

## Extension idea

**Import several resources.** Let Import Settings list several sources (one per row: URL, Target Sheet, Columns) and import them all with one click.

- One request per source.
- A failed source does not stop the others; its error goes into the Import Log.
- Each target sheet is replaced only after its own response is checked.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [HTTPResponse](https://developers.google.com/apps-script/reference/url-fetch/http-response)
- [Manifest: urlFetchWhitelist](https://developers.google.com/apps-script/manifest/allowlist-url)
- [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)
- [JSONPlaceholder guide](https://jsonplaceholder.typicode.com/guide)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
