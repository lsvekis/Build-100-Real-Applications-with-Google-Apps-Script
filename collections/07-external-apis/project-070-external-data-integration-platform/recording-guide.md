# Project 70 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll bring several APIs into one Google Sheet with one engine: sources as rows, keys kept secret, cached responses, and a report that shows exactly what happened.

**Learning objectives**

- Sources as configuration
- Keys in headers
- Cache per source
- Failure isolation

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 70
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data the Sources sheet lists Users and Todos (JSONPlaceholder), Places (Open-Meteo geocoding, disabled) and a fictional Orders API that needs a key. Run all sources writes 15 records to three sheets, skips Places and reports that order 103 has a total written as text. A second run sends only one request, because Users and Todos come from the cache.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Five scripts, five copies. Expected: The preview paragraph.
2. **The sources** — Show: Sources. Click: Run tab → Sources. Highlight: card 1. Explain: One row per API. Expected: The sheet.
3. **Run** — Show: Run tab. Click: Function menu → Run all sources → Run. Highlight: card 2. Explain: 15 records, one problem. Expected: Platform Report.
4. **Cache and key** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Header from Script Properties. Expected: fetchSource_ highlighted.
5. **Again** — Show: Run tab. Click: Run again. Highlight: card 3. Explain: One request, two from cache. Expected: Run Log.
6. **Checks** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Skip, refuse, report. Expected: checkRecords highlighted.
7. **An API is down** — Show: Experiment 2. Click: Experiments → One API is down. Highlight: card 2. Explain: The others still arrive. Expected: Failed for Todos only.
8. **Debug** — Show: Investigation 3. Click: Debugging → Todos full of users. Highlight: card 3. Explain: A shared cache key. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the platform. Explain: Paging and alerts. Expected: The prompt with your code.

**Closing takeaway.** That completes the external data collection: one platform that imports, checks, caches and reports. Next, we'll look at how Apps Script projects talk to Google's own advanced services.

**Optional extension.** Show the larger dataset: Places enabled and the Todos API down.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this lesson we'll bring several APIs into one Google Sheet with one engine: sources as rows, keys kept secret, cached responses, and a report that shows exactly what happened.
- Problem: A team has five small scripts, one per API, each with its own copy of the fetch code, a key pasted into the code and no record of what failed. When one API is down, the script stops halfway and nobody notices for a week.
- Who uses it: Developers who look after several API imports and want one configurable, observable place for them.

### Architecture — Learn tab, about 3 min

- Click the Read the sources stage: Every row is checked before any request.
- Click the Fetch or reuse stage: Keys as headers; cached responses reused.
- Click the Check and map stage: Skip bad records; refuse duplicate keys; map fields to columns.
- Click the Isolate failures stage: Any error becomes a Failed result for that source only.
- Click the Write, report, schedule stage: One write per sheet; one daily trigger.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Sources sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupPlatform() to create Sources with Users, Todos, Places (disabled) and the fictional Orders example (disabled).

### Build it step by step — Build tab, about 7 min

- Step 1 — Read the Sources sheet: Open Sources and the Requests tab. Expected: Which header does Orders use for its key?
- Step 2 — Map records to columns: Write transform(). Click Check Step. Expected: Users has ID, Name and City for five users.
- Step 3 — Check records: Write checkRecords(). Click Check Step. Expected: Orders has two rows; the report shows Partial.
- Step 4 — Cache responses: Finish fetchSource_(). Click Check Step: the platform runs twice. Expected: The second run sends one request; two sources come from the cache.

### Code explanation — Code tab, about 6 min

- Card 1 Configuration is checked first (Code.gs lines 53–80): Mistakes in configuration are the most common failure of a configurable tool; finding them early gives a clear message instead of a half-finished run.
- Card 2 One source cannot stop the others (Code.gs lines 116–132): When five APIs are imported together, one of them will be down some day. The others should still arrive, and the report should say which one failed.
- Card 3 Cache, key and fetch (Code.gs lines 137–156): The cache keeps request counts low for data that changes slowly; the header keeps the key out of the URL, the code and the sheet.
- Card 4 Skip bad records, refuse duplicate keys (Code.gs lines 166–182): Most problems affect one record; skipping it keeps the rest of the data flowing while the report says exactly what was wrong.
- Card 5 Report and history (Code.gs lines 41–45): A job that runs while nobody watches must leave a clear record of what happened.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the Sources sheet lists Users and Todos (JSONPlaceholder), Places (Open-Meteo geocoding, disabled) and a fictional Orders API that needs a key. Run all sources writes 15 records to three sheets, skips Places and reports that order 103 has a total written as text. A second run sends only one request, because Users and Todos come from the cache.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- The sample run is reported correctly — Every source reported.
- A second run uses the cache — Per-source cache lifetime.
- Target sheets hold the mapped records — Mapping and skipping.
- The key is sent as a header and never logged — Secrets stay secret.

### Debugging — Debug tab, about 4 min

- Open Orders never arrive. Scenario: The platform was copied to a new spreadsheet. Users and Todos arrive every morning, but the Orders sheet is never created.
- Click Run the Broken Application. Actual: Orders: Skipped (Missing Script Property API_KEY_ORDERS)
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: List the Script Properties a copy needs in the README.

### Independent extension — Overview tab, about 2 min

- Paged sources: Many APIs return one page at a time. Add a Paging column (for example page=1..5 or a next-link path) and fetch every page with fetchAll() before checking the records, still counting each page as a request.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupPlatform, then runPlatform twice and allow access.
6. Install the daily run, check the Triggers page, then remove it.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an API Integration Platform in Google Sheets (Config, Cache, Keys, Reports)

**Alternative title:** Import Several APIs into Google Sheets with One Apps Script Engine

**Thumbnail concept:** A Sources sheet with four rows, arrows into Users, Todos and Orders sheets, text "One engine, many APIs".

**YouTube description:**

```text
The capstone of the collection: one spreadsheet that brings several APIs together. Every source is a row of the Sources sheet (address, where the records are, rules, field mapping, target sheet, cache time and how to send a key). One run takes a lock, fetches each enabled source or reuses its cached response, sends keys only as headers from Script Properties, skips records that break the rules, refuses duplicate keys, writes each target sheet once and reports every source. One failing source never stops the others, and one menu item installs a single daily run.

In this lesson you will:
• Sources as configuration
• Keys in headers
• Cache per source
• Failure isolation

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/70-external-data-integration-platform/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-070-external-data-integration-platform

Chapters (add timestamps after recording):
00:00 Five scripts, five problems
00:00 Sources as rows
00:00 Check the configuration
00:00 Keys in headers
00:00 Cache per source
00:00 Skip bad records
00:00 Isolate failures
00:00 Report and history
00:00 Debug a shared cache key
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete External Data Integration Platform. A team has five small scripts, one per API, each with its own copy of the fetch code, a key pasted into the code and no record of what failed. In about 12 minutes you will sources as configuration and failure isolation. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/70-external-data-integration-platform/ #GoogleAppsScript #Automation
```

