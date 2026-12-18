# Project 62 — JSON Data Exploration and Transformation Tool

A two-step tool for unfamiliar JSON. Explore lists every field path in the first records of an API response, with its type and an example, so you can see the shape of the data before you use it. Transform reads a Mapping sheet (Title | Path | Transform) and turns each record into a clean row: numbers become numbers, email addresses become domains, true and false become Yes and No. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/62-json-data-transformation-tool/

## Application overview

**Problem.** API responses are nested and full of fields nobody needs. People guess at field names, copy the wrong ones, and end up with text where numbers should be.

**Who uses it.** Analysts and developers who receive JSON from an API and need tidy spreadsheet records from it.

**Value.** You see every available field in one sheet, and you choose titles and conversions without editing code.

Difficulty: Intermediate · Learning time: 55 min · Video: 9 min quick / 21 min complete

## Learning objectives

- Discover the structure of an unknown JSON response by walking it recursively.
- Describe each field by a dotted path, a type and an example value.
- Keep field choices and conversions in a mapping sheet instead of code.
- Convert values safely: text to numbers, booleans to Yes/No, emails to domains.
- Check a mapping before sending any request.
- Leave missing values empty instead of stopping the run.

## Required services

- UrlFetchApp
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Explore, mapping, transforms and the request
- `solution/Tests.gs` — Unit tests for paths, transforms and the mapping (no requests)
- `setup/Setup.gs` — Optional: creates the settings and a mapping for JSONPlaceholder /users
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupTransform() once: it creates Transform Settings for https://jsonplaceholder.typicode.com/users and a four-row Mapping.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **exploreJson, then transformJson (or the JSON Tool menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: JSON Paths lists the fields of the real response; Contacts has 10 fictional people.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Transform Settings**

```csv
Setting,Value
Source URL,https://jsonplaceholder.typicode.com/users
Output Sheet,Contacts
```

**Mapping**

```csv
Title,Path,Transform
Name,name,text
Email domain,email,domain
City,address.city,upper
Latitude,address.geo.lat,number
```

## Expected output

**Contacts after transformJson** (`transformJson()` on the sample data)

```csv
Name,Email domain,City,Latitude
Ana Silva,example.com,TORONTO,43.6532
Ben Okafor,example.org,OTTAWA,45.4215
Keiko Tanaka,example.net,MONTREAL,45.5019
Dana Roy,example.com,HALIFAX,44.6488
Omar Haddad,example.org,CALGARY,51.0447
```

Execution log:

```
Transformed 5 record(s) into Contacts (4 columns).
```

**Execution log of exploreJson** (`exploreJson()` on the sample data)

Execution log:

```
Found 15 path(s) in 3 record(s) from https://jsonplaceholder.typicode.com/users.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Contacts is right — locally verified in the academy simulator
- Explore lists 15 paths — locally verified in the academy simulator
- One GET per run — locally verified in the academy simulator
- An unknown transform stops before any request — locally verified in the academy simulator
- Larger: todos with Yes and No — locally verified in the academy simulator
- A 404 stops the transform — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real API: JSONPlaceholder /users — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Explore and Transform rewrite their sheets each time, so running twice gives the same result.
- **data is missing:** Settings and mapping are checked before any request; missing fields become empty cells; values that are not numbers become empty with number.
- **a service fails:** A code other than 200 or text that is not JSON stops the run before any sheet is written.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to https://jsonplaceholder.typicode.com/.
- **resources created or modified:** Rewrites JSON Paths and the Output Sheet. Sends only GET requests; no spreadsheet data leaves Google.
- **recovery:** Fix the mapping and run again.

## Exercises

See `exercises/README.md`: Read the shape; Explore five records; An initials transform; Test No; Filter records.

## AI prompts

See `prompts/README.md`: Plan json exploration and transformation tool for your data; Explain the json exploration and transformation tool code; Grow the transformer; Debug the json exploration and transformation tool; Refactor the json exploration and transformation tool for production.

## Troubleshooting

- **Mapping row N: unknown transform** — Use one of text, number, upper, lower, domain or yesno.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the JSON Paths, Contacts, Mapping and Transform Settings sheets.

## Extension idea

**Lists become rows.** Add an Explode Path setting: when a record holds a list (for example a list of items), write one row per list item, repeating the record's other mapped fields.

- Paths inside the list use the item as their root (item.name).
- Records with an empty list still give one row.
- The existing mapping keeps working without the setting.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [HTTPResponse](https://developers.google.com/apps-script/reference/url-fetch/http-response)
- [Range.setValues](https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object))
- [JSONPlaceholder guide](https://jsonplaceholder.typicode.com/guide)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
