# Project 67 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll check that the APIs our scripts depend on still answer the way we expect, and log every problem with Apps Script.

**Learning objectives**

- Layered validation
- Field rules
- Problems in words
- An append-only log

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 67
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Check endpoints checks two JSONPlaceholder endpoints and two fictional internal APIs. Users and Todos pass. Orders fails: record 2 has no total and record 3's total is the text "12.50". Inventory fails with HTTP 500. The Error Log gets three rows.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Quiet breakage. Expected: The preview paragraph.
2. **Rules** — Show: Endpoints. Click: Run tab → Endpoints. Highlight: card 1. Explain: path:type. Expected: Four rows.
3. **Check** — Show: Run tab. Click: Function menu → Check endpoints → Run. Highlight: card 5. Explain: Two pass, two fail. Expected: Validation Report.
4. **Layers** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Cheapest first. Expected: validateResponse highlighted.
5. **Records** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Record 3: total should be number. Expected: validateRecord highlighted.
6. **The log** — Show: Error Log. Click: Run tab → Error Log. Highlight: card 4. Explain: Times and problems. Expected: Three rows.
7. **Maintenance page** — Show: Experiment 3. Click: Experiments → A maintenance page. Highlight: card 2. Explain: 200 is not data. Expected: Not JSON.
8. **Debug** — Show: Investigation 2. Click: Debugging → Everything fails. Highlight: card 3. Explain: Suspect the checker. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the validator. Explain: Dates and alerts. Expected: The prompt with your code.

**Closing takeaway.** We catch API changes early now. Next, we'll cache responses so we call APIs less often.

**Optional extension.** Show the larger dataset: HTML, empty and object endpoints.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll check that the APIs our scripts depend on still answer the way we expect, and log every problem with Apps Script.
- Problem: Scripts that import API data break quietly: a field is renamed, a number arrives as text, the service returns a maintenance page. Days later someone notices wrong totals.
- Who uses it: Developers and analysts who maintain integrations and want early warning when an API changes.

### Architecture — Learn tab, about 2 min

- Click the Read endpoints and rules stage: Rules checked before any request.
- Click the Fetch together stage: muteHttpExceptions per request.
- Click the Validate in layers stage: Status, type, JSON, shape, fields.
- Click the Report and log stage: Words, counts and times.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Endpoints sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupEndpoints() once: it creates three JSONPlaceholder checks. Add your own APIs as new rows.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the rules: Open Endpoints and the Requests tab. Expected: Which type must total have?
- Step 2 — Record checks: Write validateRecord(). Click Check Step: it checks the three endpoints that answer 200. Expected: Orders fails with two problems.
- Step 3 — Layers: Finish validateResponse(). Click Check Step: it includes the endpoint that answers 500. Expected: Inventory fails with HTTP 500.
- Step 4 — The error log: Write logProblems_(). Click Check Step: it checks twice. Expected: Header + 6 rows.

### Code explanation — Code tab, about 5 min

- Card 1 A tiny, checked rule language (Code.gs lines 55–60): People can maintain rules in a sheet without touching code, and the checker never runs text from cells.
- Card 2 Layers, cheapest first (Code.gs lines 65–86): A 500 or an HTML page would otherwise produce dozens of confusing field problems.
- Card 3 Record problems in words (Code.gs lines 92–100): "Record 3: total should be number but is text" tells the API owner exactly what to fix.
- Card 4 An append-only error log (Code.gs lines 141–151): The log answers "when did this start?", which the latest report cannot.
- Card 5 All endpoints at once (Code.gs lines 21–30): A health check should finish quickly and check everything, even when some services are down.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Check endpoints checks two JSONPlaceholder endpoints and two fictional internal APIs. Users and Todos pass. Orders fails: record 2 has no total and record 3's total is the text "12.50". Inventory fails with HTTP 500. The Error Log gets three rows.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The report is right — Two pass, two fail.
- Four requests asking for JSON — One fetchAll.
- Problems are logged — One row per problem.
- A bad rule stops before any request — Fail fast.

### Debugging — Debug tab, about 3 min

- Open Integer is not a type. Scenario: A developer wrote the Users rules from habit. The check stops before sending anything.
- Click Run the Broken Application. Actual: Error: Endpoints row 2: unknown type integer. Use one of: number, text, boolean, list, object, any.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Copy rules from Setup.gs or the lesson.

### Independent extension — Overview tab, about 1 min

- Alert the owner: Add an Owner column and an hourly trigger. When an endpoint changes from Passed to Failed, create a Gmail draft to its owner with the problems (do not send automatically).
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupEndpoints and checkEndpoints, and allow access.
6. Break a rule on purpose and check again.

## Publication resources

**Video title:** Google Apps Script Tutorial — Validate API Responses and Log Errors in Google Sheets

**Alternative title:** API Health Checks with Apps Script: Status, JSON, Shape and Field Rules

**Thumbnail concept:** A report with green Passed and red Failed rows, text "Is the API OK?".

**YouTube description:**

```text
A checker for the APIs your scripts depend on. For each endpoint in an Endpoints sheet it checks the status code, the content type, the JSON, the shape (a list or one object) and simple field rules such as id:number or total?:number. The Validation Report shows one row per endpoint with the number of records and the problems in words, and every problem is added to an Error Log with the time, so you can see when an API changed its behaviour.

In this lesson you will:
• Layered validation
• Field rules
• Problems in words
• An append-only log

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/67-api-response-validation-reporter/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-067-api-response-validation-reporter

Chapters (add timestamps after recording):
00:00 Quiet breakage
00:00 Layers
00:00 A rule language
00:00 Records in words
00:00 Warnings vs failures
00:00 fetchAll
00:00 The error log
00:00 Debug a checker bug
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: API Response Validation and Error Reporter. Scripts that import API data break quietly: a field is renamed, a number arrives as text, the service returns a maintenance page. In about 9 minutes you will layered validation and an append-only log. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/67-api-response-validation-reporter/ #GoogleAppsScript #Automation
```

