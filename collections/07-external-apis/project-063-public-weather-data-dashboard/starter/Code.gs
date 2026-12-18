/**
 * Project 63 — Public Weather Data Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const WEATHER = {
  locationsSheet: "Locations",
  dashboardSheet: "Weather Dashboard",
  api: "https://api.open-meteo.com/v1/forecast",
  daily: ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "weather_code"],
  days: 3,
  timezone: "America/Toronto",
  rainAlertMm: 10,
  heatAlertC: 30,
  maxLocations: 10,
};

/** Menu: fetch the forecast for every location and rebuild the dashboard. */
function refreshWeather() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const locations = readLocations(ss.getSheetByName(WEATHER.locationsSheet).getDataRange().getValues());
  let rows = [];
  locations.forEach(loc => {
    const data = fetchJson_(forecastUrl(loc), loc.name);
    rows = rows.concat(forecastRows(loc, data));
  });
  writeDashboard_(ss, rows);
  const alerts = rows.filter(r => r[6]).length;
  const message = "Weather for " + locations.length + " location(s), " + WEATHER.days + " day(s) each: " + rows.length + " row(s), " + alerts + " alert(s).";
  console.log(message);
  return rows.length;
}

/** Name | Latitude | Longitude rows, checked before any request. */
function readLocations(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Locations: add at least one place (Name | Latitude | Longitude).");
  if (rows.length > WEATHER.maxLocations) throw new Error("Locations: at most " + WEATHER.maxLocations + " places per refresh.");
  return rows.map((r, i) => {
    const lat = Number(r[1]), lng = Number(r[2]);
    if (String(r[1]).trim() === "" || isNaN(lat) || lat < -90 || lat > 90) throw new Error("Locations row " + (i + 2) + ": Latitude must be a number between -90 and 90.");
    if (String(r[2]).trim() === "" || isNaN(lng) || lng < -180 || lng > 180) throw new Error("Locations row " + (i + 2) + ": Longitude must be a number between -180 and 180.");
    return { name: String(r[0]).trim(), lat, lng };
  });
}

/** The documented forecast address with the parameters this dashboard needs. */
function forecastUrl(loc) {
  // Step 2: WEATHER.api + "?" + latitude, longitude, daily (joined with commas), timezone and forecast_days, each value encoded.
  return WEATHER.api;
}

/** One row per day: Location, Date, High, Low, Rain, Conditions, Alert. */
function forecastRows(loc, data) {
  // Step 3: check data.daily.time is a list; one row per day: name, date, high, low, rain, describeCode(code), alertFor(high, rain).
  return [];
}

/** WMO weather codes (as listed in the Open-Meteo documentation) in words. */
function describeCode(code) {
  // Step 4: WMO codes in words (0 Clear sky, 3 Overcast, 63 Rain …); unknown codes as "Code N".
  return "Code " + code;
}

/** Simple alerts from the thresholds in WEATHER. */
function alertFor(high, rain) {
  // Step 4: "Heavy rain" at WEATHER.rainAlertMm or more, "Heat" at WEATHER.heatAlertC or more, joined with ", ".
  return "";
}

/** Calls the API and returns the parsed JSON, or stops with a clear reason. */
function fetchJson_(url, label) {
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The weather API answered " + code + " for " + label + ". The dashboard was not changed.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The weather API sent text that is not JSON for " + label + ". The dashboard was not changed.");
  }
}

function writeDashboard_(ss, rows) {
  const sh = ss.getSheetByName(WEATHER.dashboardSheet) || ss.insertSheet(WEATHER.dashboardSheet);
  sh.clearContents();
  const table = [["Location", "Date", "High °C", "Low °C", "Rain mm", "Conditions", "Alert"]].concat(rows);
  sh.getRange(1, 2, table.length, 1).setNumberFormat("@");
  sh.getRange(1, 1, table.length, 7).setValues(table);
  sh.setFrozenRows(1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Weather")
    .addItem("Refresh forecast", "refreshWeather")
    .addToUi();
}
