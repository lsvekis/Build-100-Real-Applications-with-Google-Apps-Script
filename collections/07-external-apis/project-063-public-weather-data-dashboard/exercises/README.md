# Project 63 — Guided exercises

## 1. Read the requests (understand)

**Objective:** Connect the code to the API documentation.

**Instructions:** Refresh the forecast, open the Requests tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Which parameter sets the number of days?
3. Look at describeCode().

<details><summary>Solution</summary>

3; forecast_days; Rain.

**Why:** One request per place.

</details>

## 2. Rename the dashboard (modify)

**Objective:** Change configuration.

**Instructions:** Write the dashboard to a sheet called Forecast.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Forecast sheet.

**Hints:**

1. Top of Code.gs.
2. dashboardSheet.
3. "Forecast".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dashboardSheet: "Weather Dashboard",
```

with:

```javascript
  dashboardSheet: "Forecast",
```

**Why:** One name, one place.

</details>

## 3. A summary line (build)

**Objective:** Read the dashboard back.

**Instructions:** Add summarizeWeather(): it logs the wettest and warmest day: Wettest: Halifax 2026-03-18 15.8 mm; Warmest: Calgary 2026-03-17 10.2 °C

**Starting point:** the complete solution with the `sample` data

**Expected result:** Wettest: Halifax 2026-03-18 15.8 mm; Warmest: Calgary 2026-03-17 10.2 °C

**Hints:**

1. getDataRange().getValues().slice(1).
2. reduce() keeps the larger row.
3. Rain is column E (index 4), high is column C (index 2).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function writeDashboard_(ss, rows) {
```

with:

```javascript
/** Logs the wettest and the warmest day on the dashboard. */
function summarizeWeather() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(WEATHER.dashboardSheet).getDataRange().getValues().slice(1);
  if (!rows.length) throw new Error("The dashboard is empty. Refresh the forecast first.");
  const wettest = rows.reduce((a, b) => (b[4] > a[4] ? b : a));
  const warmest = rows.reduce((a, b) => (b[2] > a[2] ? b : a));
  const text = "Wettest: " + wettest[0] + " " + wettest[1] + " " + wettest[4] + " mm; Warmest: " + warmest[0] + " " + warmest[1] + " " + warmest[2] + " °C";
  console.log(text);
  return text;
}

function writeDashboard_(ss, rows) {
```

**Why:** Fetch, then analyse.

</details>

## 4. Test the boundary (test)

**Objective:** Protect the threshold with a test.

**Instructions:** Add a test: alertFor(5, 10) is "Heavy rain" (exactly the threshold). Verify runs your tests on the real code and on a version that uses > instead of >=.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(alertFor(5, 10), "Heavy rain").
2. Boundaries are where bugs hide.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("unknown codes are shown as numbers"
```

with:

```javascript
    test_("exactly the threshold is an alert", () => {
      assertEqual_(alertFor(5, 10), "Heavy rain");
    }),
    test_("unknown codes are shown as numbers"
```

**Why:** Test the edge, not just the middle.

</details>

## 5. A snow alert (extend)

**Objective:** Use the weather code in alerts.

**Instructions:** Add a Snow alert for codes 71, 73 and 75 (it comes first when there are several alerts). Pass the code to alertFor().

**Starting point:** the complete solution with the `sample` data

**Expected result:** Toronto's and Calgary's third days show Snow.

**Hints:**

1. Add a code parameter to alertFor().
2. Pass d.weather_code[i] in forecastRows().
3. [71, 73, 75].indexOf(code) >= 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain)];
```

with:

```javascript
    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain, d.weather_code[i])];
```

In `Code.gs` replace:

```javascript
function alertFor(high, rain) {
  const alerts = [];
```

with:

```javascript
function alertFor(high, rain, code) {
  const alerts = [];
  if ([71, 73, 75].indexOf(code) >= 0) alerts.push("Snow");
```

**Why:** More data, better alerts.

</details>

## Debugging investigations

### Calgary is refused

Someone added Calgary by copying the coordinates from a map site. Now the refresh stops before any request.

**Expected:** A dashboard with Toronto and Calgary

**Actual:** Error: Locations row 3: Latitude must be a number between -90 and 90.

**Symptoms:**

- No requests in the Requests tab
- Row 3 is Calgary
- -114 is not a possible latitude

**Hints:**

1. Read the two numbers.
2. Which one can be -114?
3. Map sites often show lng, lat.

<details><summary>Cause and fix</summary>

Latitude and longitude are swapped

Latitude is north–south (-90 to 90), longitude east–west (-180 to 180).

**Prevention:** Keep the range checks.

</details>

### Highs below lows

After a refactor, the High column is lower than the Low column... except it is exactly the Low column.

**Expected:** C2 is 4.1

**Actual:** C2 is -2.5, the same as D2

**Symptoms:**

- High equals Low on every row
- No error
- Heat alerts never appear

**Hints:**

1. Compare columns C and D.
2. Look at forecastRows().
3. Which array is read for high?

<details><summary>Cause and fix</summary>

high reads temperature_2m_min instead of temperature_2m_max

Parallel arrays look alike; the names matter.

**Prevention:** Keep the forecastRows test with different highs and lows.

</details>

### A confusing message

Someone changed the status check to stop only on server errors. When the API limits requests, the message now says Halifax has no daily data.

**Expected:** The weather API answered 429 for Halifax …

**Actual:** Error: The forecast for Halifax has no daily data.

**Symptoms:**

- The Requests tab shows 429
- The message talks about data
- It happens only when many refreshes run

**Hints:**

1. Look at the status in the Requests tab.
2. Which codes does fetchJson_() stop on now?
3. 429 is a 4xx code.

<details><summary>Cause and fix</summary>

The check stops only on 5xx codes, so the 429 error body is treated as a forecast

Any code other than 200 is an error, and the message should name it.

**Prevention:** Refresh less often and keep the 429 experiment as a test.

</details>

## Experiments

1. **A lower rain threshold** — Change WEATHER.rainAlertMm to 1. Predict: rainAlertMm becomes 1. Does Toronto's third day (1.2 mm) get an alert? Expected: G4 is Heavy rain.
2. **A heat test** — Change WEATHER.heatAlertC to 8. Predict: heatAlertC becomes 8. Which place gets Heat on 16 March? Expected: G8 is Heat.
3. **Too many requests** — Make Halifax's prepared response answer 429. Predict: Halifax's request answers 429. What happens to the dashboard? Expected: Error: The weather API answered 429 for Halifax …
4. **A place without coordinates** — Add Ottawa to Locations row 5 with no coordinates. Predict: Ottawa is added with an empty latitude. How many requests are sent? Expected: Error: Locations row 5: Latitude …
5. **One place fewer** — Clear Locations!A4. Predict: Calgary's name is cleared. How many rows (with the header)? Expected: 7 rows, 2 requests.
