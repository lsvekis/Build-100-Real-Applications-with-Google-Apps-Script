# Project 66 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll combine three free APIs in one Google Sheet with Apps Script, and keep the briefing useful even when one of them fails.

**Learning objectives**

- Chain APIs
- fetchAll()
- Partial failure
- Joining by key

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 66
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Build city briefing sends three geocoding requests together, then three forecast requests together, then one rates request: seven in all. Lisbon shows Portugal, Europe/Lisbon, 17.8 °C and 1 CAD = 0.6428 EUR. If London's forecast fails, London's row still has its place and rate, and its status says the weather is unavailable.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Three lookups per city. Expected: The preview paragraph.
2. **Cities** — Show: Cities. Click: Run tab → Cities. Highlight: card 1. Explain: Names and codes. Expected: Three cities.
3. **Three phases** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: 3 + 3 + 1. Expected: buildBriefing highlighted.
4. **Build** — Show: Run tab. Click: Function menu → Build city briefing → Run. Highlight: card 4. Explain: Joined table. Expected: City Briefing.
5. **Requests** — Show: Requests tab. Click: Run tab → Requests. Highlight: card 2. Explain: Seven requests. Expected: The request list.
6. **fetchAll** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Results by position. Expected: fetchAllJson_ highlighted.
7. **A failure** — Show: Experiment 2. Click: Experiments → London's forecast fails. Highlight: card 4. Explain: Local status. Expected: Weather unavailable.
8. **Debug** — Show: Investigation 1. Click: Debugging → The Paris office is in France. Highlight: card 1. Explain: Ambiguous names. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the briefing. Explain: Population and summaries. Expected: The prompt with your code.

**Closing takeaway.** We can combine services safely. Next, we'll validate API responses and report every problem we find.

**Optional extension.** Show the larger dataset: Halifax at rate 1 and Atlantis not found.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll combine three free APIs in one Google Sheet with Apps Script, and keep the briefing useful even when one of them fails.
- Problem: Before trips or calls with offices abroad, someone looks up the weather, the time zone and the exchange rate in three different places for every city.
- Who uses it: Travel coordinators, distributed teams and developers who need to join data from more than one API.

### Architecture — Learn tab, about 3 min

- Click the Read the cities stage: Codes checked first.
- Click the Geocode together stage: One fetchAll; results by position.
- Click the Forecast and rates stage: Only found places; one rates request.
- Click the Join and explain stage: Status says what is missing.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Cities sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupCities() once: it creates Cities with Lisbon, London and New York.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the cities: Open Cities and the Requests tab. Expected: Which currency does London use?
- Step 2 — Places from geocoding: Write pickPlace(). Click Check Step. Expected: Coordinates and time zones; forecasts are requested.
- Step 3 — Today's weather: Write todayWeather(). Click Check Step. Expected: Highs and rain.
- Step 4 — Rates and statuses: Finish briefingRow(). Click Check Step. Expected: Rates and OK statuses.

### Code explanation — Code tab, about 5 min

- Card 1 Codes checked before seven requests (Code.gs lines 45–53): Seven requests for three cities add up; mistakes in the sheet should cost none.
- Card 2 Several requests at once (Code.gs lines 102–111): Sending requests together is faster than one by one, and result objects keep failures local.
- Card 3 One service feeds the next (Code.gs lines 71–76): Chaining is the heart of integration: the output shape of one API must be checked before it becomes the input of the next.
- Card 4 A row that explains itself (Code.gs lines 88–98): People can act on 'Weather unavailable (HTTP 503)'; an empty cell with no explanation looks like a bug.
- Card 5 Three phases, seven requests (Code.gs lines 22–36): Planning the phases keeps the request count predictable: cities + found + 1.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Build city briefing sends three geocoding requests together, then three forecast requests together, then one rates request: seven in all. Lisbon shows Portugal, Europe/Lisbon, 17.8 °C and 1 CAD = 0.6428 EUR. If London's forecast fails, London's row still has its place and rate, and its status says the weather is unavailable.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The briefing is right — Three services joined.
- Seven requests with the documented parameters — 3 + 3 + 1.
- A failed forecast stays local — Partial failure.
- A bad currency stops before any request — Fail fast.

### Debugging — Debug tab, about 3 min

- Open The Paris office is in France. Scenario: The company's Paris office is in Texas. The briefing shows Europe/Paris and 13.1 °C, and the team scheduled a call at the wrong hour.
- Click Run the Broken Application. Actual: Paris | France | … | Europe/Paris
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Make the country code required for important places.

### Independent extension — Overview tab, about 1 min

- Local time and working hours: Add a Local time column (Utilities.formatDate with each place's time zone) and a Working hours? column (09:00–17:00 on a weekday).
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupCities and buildBriefing, and allow access.
6. Add a city of your own with its country code.

## Publication resources

**Video title:** Google Apps Script Tutorial — Combine Several APIs in Google Sheets with UrlFetchApp.fetchAll

**Alternative title:** Geocoding + Weather + Exchange Rates in One Sheet with Apps Script

**Thumbnail concept:** Three API icons flowing into one table, text "3 APIs → 1 Sheet".

**YouTube description:**

```text
A City Briefing that combines three documented services: Open-Meteo geocoding turns city names into coordinates and time zones, the Open-Meteo forecast gives today's high and rain for those coordinates, and Frankfurter gives the reference rate from Canadian dollars to each city's currency. Requests of one kind are sent together with UrlFetchApp.fetchAll(), the output of one service becomes the input of the next, and a city or service that fails gets an explained status instead of stopping the briefing.

In this lesson you will:
• Chain APIs
• fetchAll()
• Partial failure
• Joining by key

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/66-multi-api-data-integration/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-066-multi-api-data-integration

Chapters (add timestamps after recording):
00:00 Three lookups per city
00:00 Planning the phases
00:00 Geocoding
00:00 fetchAll and order
00:00 Forecasts by coordinates
00:00 One rates request
00:00 Explained rows
00:00 Partial failure
00:00 Debug the wrong Paris
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Multi-API Data Integration Application. Before trips or calls with offices abroad, someone looks up the weather, the time zone and the exchange rate in three different places for every city.. In about 10 minutes you will chain APIs and joining by key. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/66-multi-api-data-integration/ #GoogleAppsScript #Automation
```

