/**
 * Project 63 — Public Weather Data Dashboard.
 *
 * Reads a list of places from the Locations sheet, asks the Open-Meteo
 * forecast API for a short daily forecast for each one, and writes a
 * dashboard: highs, lows, rain, conditions in words and simple alerts.
 * Open-Meteo (https://open-meteo.com) is free for non-commercial use
 * without a key; check its terms before using it for anything else.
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
  const params = {
    latitude: loc.lat,
    longitude: loc.lng,
    daily: WEATHER.daily.join(","),
    timezone: WEATHER.timezone,
    forecast_days: WEATHER.days,
  };
  return WEATHER.api + "?" + Object.keys(params).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
}

/** One row per day: Location, Date, High, Low, Rain, Conditions, Alert. */
function forecastRows(loc, data) {
  const d = data && data.daily;
  if (!d || !Array.isArray(d.time)) throw new Error("The forecast for " + loc.name + " has no daily data.");
  return d.time.map((date, i) => {
    const high = d.temperature_2m_max[i], low = d.temperature_2m_min[i], rain = d.precipitation_sum[i];
    return [loc.name, date, high, low, rain, describeCode(d.weather_code[i]), alertFor(high, rain)];
  });
}

/** WMO weather codes (as listed in the Open-Meteo documentation) in words. */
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
  return alerts.join(", ");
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
