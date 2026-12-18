# Project 61 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll bring data from a web API into Google Sheets with Apps Script and UrlFetchApp, checking every response before it touches the sheet.

**Learning objectives**

- Call an API with UrlFetchApp
- Check status and JSON
- Flatten nested data
- Configure imports in a sheet

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 61
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data the settings point at JSONPlaceholder's /users list. Import data now fetches five fictional users and writes id, name, email, city and company name into a Users sheet, then adds a row to the Import Log. If the API answers anything other than 200, or the text is not JSON, the import stops with a clear message and the existing sheet is left alone.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copy and paste every week. Expected: The preview paragraph.
2. **Settings** — Show: Import Settings. Click: Run tab → Import Settings. Explain: Address and columns. Expected: The settings sheet.
3. **The request** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Status, then JSON. Expected: fetchJson_ highlighted.
4. **Import** — Show: Run tab. Click: Function menu → Import data now → Run. Highlight: card 5. Explain: Users appears. Expected: Users.
5. **Requests tab** — Show: Requests tab. Click: Run tab → Requests. Explain: One GET, 200. Expected: The request list.
6. **Dotted paths** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: address.city. Expected: getPath highlighted.
7. **The API is down** — Show: Experiment 3. Click: Experiments → The API is down. Highlight: card 5. Explain: Nothing written. Expected: The error.
8. **Debug** — Show: Investigation 2. Click: Debugging → One user breaks the import. Highlight: card 3. Explain: null in the data. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the importer. Explain: Sort and titles. Expected: The prompt with your code.

**Closing takeaway.** We've imported API data safely. Next, we'll explore and reshape nested JSON in more depth.

**Optional extension.** Show the larger dataset: an object column written as JSON text.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll bring data from a web API into Google Sheets with Apps Script and UrlFetchApp, checking every response before it touches the sheet.
- Problem: Someone copies data from a web service into a spreadsheet by hand every week: open the page, copy, paste, fix the columns. It is slow, mistakes creep in, and nobody knows when the sheet was last refreshed.
- Who uses it: Analysts, operations staff and teachers who want public or internal API data in a Google Sheet.

### Architecture — Learn tab, about 2 min

- Click the Read the settings stage: Checked before any request.
- Click the Request and check stage: Only a 200 with valid JSON continues.
- Click the Records to rows stage: Dotted paths, empty cells for missing values.
- Click the Write and log stage: The sheet is replaced only after a good response.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Import Settings sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupImport() once: it creates Import Settings pointing at https://jsonplaceholder.typicode.com/users with six columns.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the settings and the API: Open Import Settings and the Requests tab. Expected: Which address will be called?
- Step 2 — Records to rows: Write getPath() and toTable(). Click Check Step: it runs importData. Expected: Users has five rows with cities.
- Step 3 — Check the response: Finish fetchJson_(). Click Check Step: it imports from a mistyped address. Expected: The API answered 404 … Nothing was imported.
- Step 4 — Records inside an object: Write recordsAt(). Click Check Step: the API now wraps the list in { data: [...] }. Expected: Records Path data finds the list.

### Code explanation — Code tab, about 4 min

- Card 1 Settings checked first (Code.gs lines 35–45): Checking settings before the request means a typo never costs a call to the API, and the message names the setting to fix.
- Card 2 The request and its two checks (Code.gs lines 49–56): An API can answer with an error page, a rate-limit message or maintenance HTML. Checking the code and the JSON separately tells you which one happened.
- Card 3 Dotted paths into nested objects (Code.gs lines 68–69): APIs nest related data. Paths let the settings sheet pick any field without new code.
- Card 4 Records become a table (Code.gs lines 73–81): A sheet can only hold plain values; a cell that says “object Object” helps nobody.
- Card 5 Write only after a good response (Code.gs lines 20–28): People keep working with yesterday's data when today's request fails; an empty sheet would be worse.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the settings point at JSONPlaceholder's /users list. Import data now fetches five fictional users and writes id, name, email, city and company name into a Users sheet, then adds a row to the Import Log. If the API answers anything other than 200, or the text is not JSON, the import stops with a clear message and the existing sheet is left alone.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Users is right — Five records, five columns.
- One GET request with Accept: application/json — No extra calls.
- The Import Log records the import — Rerunning replaces the data and adds a log row.
- A 404 stops the import — Nothing written.

### Debugging — Debug tab, about 3 min

- Open The import refuses the address. Scenario: A colleague pasted the address from an old bookmark. Now every import stops before anything is fetched.
- Click Run the Broken Application. Actual: Error: Import Settings: Source URL must start with https://
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Copy addresses from the API's documentation, not from history.

### Independent extension — Overview tab, about 1 min

- Import several resources: Let Import Settings list several sources (one per row: URL, Target Sheet, Columns) and import them all with one click.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Show appsscript.json and paste the manifest.
5. Run setupImport, then importData, and allow access.
6. Open Users and Import Log.
7. Change Columns and import again.

## Publication resources

**Video title:** Google Apps Script Tutorial — Import API Data into Google Sheets with UrlFetchApp

**Alternative title:** Import JSON from a Web API into Sheets with Apps Script (Status Checks and Nested Fields)

**Thumbnail concept:** A JSON list on the left, a clean Google Sheet on the right, text "API → Sheet".

**YouTube description:**

```text
An importer that calls a documented JSON API with UrlFetchApp and turns the list of records it returns into a sheet. A settings sheet names the address, the target sheet and the columns; nested fields are written as dotted paths such as address.city. The importer checks the response code and the JSON before it touches the sheet, and logs every import. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

In this lesson you will:
• Call an API with UrlFetchApp
• Check status and JSON
• Flatten nested data
• Configure imports in a sheet

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/61-external-api-data-importer/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-061-external-api-data-importer

Chapters (add timestamps after recording):
00:00 Copying by hand
00:00 What an API request is
00:00 UrlFetchApp.fetch
00:00 Status codes
00:00 Parsing JSON safely
00:00 Dotted paths
00:00 Writing safely
00:00 The Import Log
00:00 Debug a null company
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: External API Data Importer. Someone copies data from a web service into a spreadsheet by hand every week: open the page, copy, paste, fix the columns. In about 9 minutes you will call an API with UrlFetchApp and configure imports in a sheet. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/61-external-api-data-importer/ #GoogleAppsScript #Automation
```

