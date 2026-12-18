# Project 63 — Public Weather Data Dashboard

A weather dashboard in Google Sheets. A Locations sheet lists places by latitude and longitude; the script asks the Open-Meteo forecast API for a three-day daily forecast for each place and writes one row per day with the high, the low, the rain total, the conditions in words and simple alerts. Open-Meteo is free for non-commercial use without a key; the lesson runs on prepared responses in Open-Meteo's documented format.

## Architecture

- **Read the places** — Checked before any request. (input: Locations; output: [{ name, lat, lng }])
- **Build the address** — Documented parameters only. (input: A place; output: Forecast URL)
- **Fetch each forecast** — Every response checked. (input: 3 addresses; output: 3 responses)
- **Rows, words and alerts** — One row per place and day. (input: Daily arrays; output: Weather Dashboard)

## Code walkthrough

### 1. Coordinates checked first (Code.gs lines 39–47)

```javascript
function readLocations(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Locations: add at least one place (Name | Latitude | Longitude).");
  if (rows.length > WEATHER.maxLocations) throw new Error("Locations: at most " + WEATHER.maxLocations + " places per refresh.");
  return rows.map((r, i) => {
    const lat = Number(r[1]), lng = Number(r[2]);
    if (String(r[1]).trim() === "" || isNaN(lat) || lat < -90 || lat > 90) throw new Error("Locations row " + (i + 2) + ": Latitude must be a number between -90 and 90.");
    if (String(r[2]).trim() === "" || isNaN(lng) || lng < -180 || lng > 180) throw new Error("Locations row " + (i + 2) + ": Longitude must be a number between -180 and 180.");
    return { name: String(r[0]).trim(), lat, lng };
```

Rows without a name are skipped. Latitude must be a number from -90 to 90 and longitude from -180 to 180; an empty cell is refused too, because Number("") is 0, which is a real place in the ocean. The message names the row.

- **Why:** Swapped or empty coordinates would ask for the wrong place's weather without any error from the API.
- **Input:** Calgary | -114.0719 | 51.0447
- **Output:** Locations row 3: Latitude must be a number between -90 and 90.
- **Watch out:** Checking only isNaN would accept 0 for an empty cell.
- **Modify it:** Allow up to 20 places.

### 2. A documented address (Code.gs lines 52–60)

```javascript
function forecastUrl(loc) {
  const params = {
    latitude: loc.lat,
    longitude: loc.lng,
    daily: WEATHER.daily.join(","),
    timezone: WEATHER.timezone,
    forecast_days: WEATHER.days,
  };
  return WEATHER.api + "?" + Object.keys(params).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
```

The parameters are exactly the ones in Open-Meteo's documentation: latitude, longitude, daily (a comma-separated list of variables), timezone (needed when you ask for daily values) and forecast_days. encodeURIComponent() turns the slash in America/Toronto and the commas into safe characters.

- **Why:** An object of parameters is easier to read and change than one long string, and encoding prevents broken addresses.
- **Input:** Toronto (43.6532, -79.3832)
- **Output:** …/forecast?latitude=43.6532&longitude=-79.3832&daily=temperature_2m_max%2C…&timezone=America%2FToronto&forecast_days=3
- **Watch out:** Inventing parameters the API does not document gives errors or silently ignored values.
- **Modify it:** Add precipitation_probability_max to daily.

### 3. Parallel arrays become rows (Code.gs lines 64–69)

```javascript
function forecastRows(loc, data) {
  const d = data && data.daily;
  if (!d || !Array.isArray(d.time)) throw new Error("The forecast for " + loc.name + " has no daily data.");
  return d.time.map((date, i) => {
    const high = d.temperature_2m_max[i], low = d.temperature_2m_min[i], rain = d.precipitation_sum[i];
    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain)];
```

Open-Meteo returns one array per variable: daily.time, daily.temperature_2m_max and so on, all the same length. map() over time gives the index i, which picks the matching value from every other array. A response without daily.time is refused.

- **Why:** Column-shaped JSON is common in data APIs; spreadsheets need row-shaped data.
- **Input:** time[1] 2026-03-17, max[1] 6.3, rain[1] 12.4, code[1] 63
- **Output:** Toronto | 2026-03-17 | 6.3 | 0.4 | 12.4 | Rain | Heavy rain
- **Watch out:** Using the wrong array (min for max) gives plausible but wrong numbers (Investigation 2).
- **Modify it:** Add a Snow alert (Exercise 5).

### 4. Codes in words, thresholds as alerts (Code.gs lines 74–88)

```javascript
function describeCode(code) {
  const words = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog",
    51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 80: "Rain showers", 81: "Rain showers", 82: "Violent rain showers",
    95: "Thunderstorm",
  };
  return words[code] || "Code " + code;
}

/** Simple alerts from the thresholds in WEATHER. */
function alertFor(high, rain) {
  const alerts = [];
  if (typeof rain === "number" && rain >= WEATHER.rainAlertMm) alerts.push("Heavy rain");
  if (typeof high === "number" && high >= WEATHER.heatAlertC) alerts.push("Heat");
```

The WMO weather codes listed in Open-Meteo's documentation are mapped to short words; an unknown code is shown as Code N rather than hidden. alertFor() compares the rain total and the high with thresholds from WEATHER.

- **Why:** People scan words and alerts faster than numbers and codes.
- **Input:** code 63, rain 12.4
- **Output:** Rain, Heavy rain
- **Watch out:** These alerts are not official warnings; say so when you share the dashboard.
- **Modify it:** Change rainAlertMm.

### 5. One checked request per place (Code.gs lines 23–31)

```javascript
function refreshWeather() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const locations = readLocations(ss.getSheetByName(WEATHER.locationsSheet).getDataRange().getValues());
  let rows = [];
  locations.forEach(loc => {
    const data = fetchJson_(forecastUrl(loc), loc.name);
    rows = rows.concat(forecastRows(loc, data));
  });
  writeDashboard_(ss, rows);
```

Every place's forecast is fetched and checked before anything is written. If one place fails (for example 429, too many requests), the whole refresh stops and the dashboard keeps the previous forecast.

- **Why:** A half-updated dashboard mixes today's and yesterday's forecasts without anyone noticing.
- **Input:** Halifax answers 429
- **Output:** Error, dashboard unchanged
- **Watch out:** Many places mean many requests; refresh a few times a day, not every minute.
- **Modify it:** Fetch all places at once with fetchAll() (Project 66).

## Guided build

1. **Look at the places** — Open Locations and the Requests tab. Expected: What is Toronto's latitude? Checkpoint: Places are loaded
2. **Build the address** — Write forecastUrl(). Click Check Step: it refreshes and looks at the requests. Expected: Three requests with the documented parameters. Checkpoint: The requests are right
3. **Rows from arrays** — Write forecastRows(). Click Check Step. Expected: Nine rows with highs and lows. Checkpoint: Rows are built
4. **Words and alerts** — Write describeCode() and alertFor(). Click Check Step. Expected: Overcast, Rain and two Heavy rain alerts. Checkpoint: The dashboard is right

## Reflection

- Which outside data would your team use daily?
- How often does that data really change?
- What does the provider's licence allow?
- What should an alert say, and who should see it?
- What happens when the provider is down?

