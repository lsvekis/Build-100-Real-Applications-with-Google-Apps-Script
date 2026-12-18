# Project 63 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a weather dashboard in Google Sheets from the free Open-Meteo API with Apps Script.

**Learning objectives**

- Build a documented API address
- Reshape parallel arrays
- Codes to words
- Thresholds and alerts

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 63
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Refresh forecast sends three requests (Toronto, Halifax and Calgary) and writes nine rows to Weather Dashboard. Toronto's second day shows 12.4 mm of rain and a Heavy rain alert; Halifax's third day too. Codes such as 63 are written as words (Rain).

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Many apps, one morning. Expected: The preview paragraph.
2. **Places** — Show: Locations. Click: Run tab → Locations. Highlight: card 1. Explain: Coordinates. Expected: Three places.
3. **The address** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Documented parameters. Expected: forecastUrl highlighted.
4. **Refresh** — Show: Run tab. Click: Function menu → Refresh forecast → Run. Highlight: card 5. Explain: Nine rows. Expected: Weather Dashboard.
5. **Requests** — Show: Requests tab. Click: Run tab → Requests. Explain: Three GETs. Expected: The request list.
6. **Parallel arrays** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: One index per day. Expected: forecastRows highlighted.
7. **Rate limit** — Show: Experiment 3. Click: Experiments → Too many requests. Highlight: card 5. Explain: All or nothing. Expected: The error.
8. **Debug** — Show: Investigation 1. Click: Debugging → Calgary is refused. Highlight: card 1. Explain: Swapped coordinates. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the dashboard. Explain: Snow and summaries. Expected: The prompt with your code.

**Closing takeaway.** We've built a live dashboard from a public API. Next, we'll track exchange rates over time.

**Optional extension.** Show the larger dataset: five places and Vancouver's rain.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a weather dashboard in Google Sheets from the free Open-Meteo API with Apps Script.
- Problem: A team checks the weather for several sites every morning in different apps and copies the numbers into an email. It takes time and nobody sees all the sites side by side.
- Who uses it: Facilities, events and field teams; teachers using real data in class.

### Architecture — Learn tab, about 2 min

- Click the Read the places stage: Checked before any request.
- Click the Build the address stage: Documented parameters only.
- Click the Fetch each forecast stage: Every response checked.
- Click the Rows, words and alerts stage: One row per place and day.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Locations sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupLocations() once: it creates Locations with Toronto, Halifax and Calgary.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the places: Open Locations and the Requests tab. Expected: What is Toronto's latitude?
- Step 2 — Build the address: Write forecastUrl(). Click Check Step: it refreshes and looks at the requests. Expected: Three requests with the documented parameters.
- Step 3 — Rows from arrays: Write forecastRows(). Click Check Step. Expected: Nine rows with highs and lows.
- Step 4 — Words and alerts: Write describeCode() and alertFor(). Click Check Step. Expected: Overcast, Rain and two Heavy rain alerts.

### Code explanation — Code tab, about 4 min

- Card 1 Coordinates checked first (Code.gs lines 39–47): Swapped or empty coordinates would ask for the wrong place's weather without any error from the API.
- Card 2 A documented address (Code.gs lines 52–60): An object of parameters is easier to read and change than one long string, and encoding prevents broken addresses.
- Card 3 Parallel arrays become rows (Code.gs lines 64–69): Column-shaped JSON is common in data APIs; spreadsheets need row-shaped data.
- Card 4 Codes in words, thresholds as alerts (Code.gs lines 74–88): People scan words and alerts faster than numbers and codes.
- Card 5 One checked request per place (Code.gs lines 23–31): A half-updated dashboard mixes today's and yesterday's forecasts without anyone noticing.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Refresh forecast sends three requests (Toronto, Halifax and Calgary) and writes nine rows to Weather Dashboard. Toronto's second day shows 12.4 mm of rain and a Heavy rain alert; Halifax's third day too. Codes such as 63 are written as words (Rain).
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The dashboard is right — Nine rows, two alerts.
- Three documented requests — One per place.
- Swapped coordinates stop before any request — Fail fast.
- Refreshing twice gives the same dashboard — Rebuilt, not appended.

### Debugging — Debug tab, about 2 min

- Open Calgary is refused. Scenario: Someone added Calgary by copying the coordinates from a map site. Now the refresh stops before any request.
- Click Run the Broken Application. Actual: Error: Locations row 3: Latitude must be a number between -90 and 90.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the range checks.

### Independent extension — Overview tab, about 1 min

- Find places by name: Let people type a city name without coordinates; look it up with Open-Meteo's geocoding API (documented at https://open-meteo.com/en/docs/geocoding-api) and fill in the latitude and longitude.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupLocations and refreshWeather, and allow access.
6. Add your own city and refresh.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Weather Dashboard in Google Sheets (Open-Meteo API)

**Alternative title:** Free Weather API to Google Sheets with Apps Script: Forecasts, Codes and Alerts

**Thumbnail concept:** A sheet with three cities, sun and rain icons, text "Weather → Sheets".

**YouTube description:**

```text
A weather dashboard in Google Sheets. A Locations sheet lists places by latitude and longitude; the script asks the Open-Meteo forecast API for a three-day daily forecast for each place and writes one row per day with the high, the low, the rain total, the conditions in words and simple alerts. Open-Meteo is free for non-commercial use without a key; the lesson runs on prepared responses in Open-Meteo's documented format.

In this lesson you will:
• Build a documented API address
• Reshape parallel arrays
• Codes to words
• Thresholds and alerts

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/63-public-weather-data-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-063-public-weather-data-dashboard

Chapters (add timestamps after recording):
00:00 Many apps, one morning
00:00 Choosing an API and its terms
00:00 Coordinates
00:00 Building the address
00:00 Parallel arrays
00:00 Codes to words
00:00 Alerts
00:00 Rate limits
00:00 Debug swapped coordinates
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Public Weather Data Dashboard. A team checks the weather for several sites every morning in different apps and copies the numbers into an email. In about 8 minutes you will build a documented API address and thresholds and alerts. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/63-public-weather-data-dashboard/ #GoogleAppsScript #Automation
```

