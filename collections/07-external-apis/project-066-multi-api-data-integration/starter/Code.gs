/**
 * Project 66 — Multi-API Data Integration Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const BRIEF = {
  citiesSheet: "Cities",
  outputSheet: "City Briefing",
  base: "CAD",
  geocodeApi: "https://geocoding-api.open-meteo.com/v1/search",
  forecastApi: "https://api.open-meteo.com/v1/forecast",
  ratesApi: "https://api.frankfurter.dev/v1/latest",
  maxCities: 10,
};

/** Menu: geocode, forecast and convert for every city, then rebuild the briefing. */
function buildBriefing() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cities = readCities(ss.getSheetByName(BRIEF.citiesSheet).getDataRange().getValues());

  const geo = fetchAllJson_(cities.map(geocodeUrl));
  const places = cities.map((c, i) => pickPlace(c, geo[i]));

  const found = places.filter(p => p.found);
  const forecasts = fetchAllJson_(found.map(forecastUrl));
  found.forEach((p, i) => { p.weather = todayWeather(forecasts[i]); });

  const currencies = unique(cities.map(c => c.currency).filter(c => c !== BRIEF.base));
  const rates = currencies.length ? fetchAllJson_([BRIEF.ratesApi + "?base=" + BRIEF.base + "&symbols=" + encodeURIComponent(currencies.join(","))])[0] : { data: { rates: {} } };

  const rows = places.map(p => briefingRow(p, rates));
  writeBriefing_(ss, rows);
  const requests = cities.length + found.length + (currencies.length ? 1 : 0);
  const message = "Briefing for " + cities.length + " city(ies): " + found.length + " found, " + (cities.length - found.length) + " not found; " + requests + " request(s).";
  console.log(message);
  return rows.length;
}

/** City | Country code | Currency rows, checked before any request. */
function readCities(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Cities: add at least one city (City | Country code | Currency).");
  if (rows.length > BRIEF.maxCities) throw new Error("Cities: at most " + BRIEF.maxCities + " cities per briefing.");
  return rows.map((r, i) => {
    const country = String(r[1]).trim().toUpperCase(), currency = String(r[2]).trim().toUpperCase();
    if (country && !/^[A-Z]{2}$/.test(country)) throw new Error("Cities row " + (i + 2) + ": Country code must be two letters, such as PT.");
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Cities row " + (i + 2) + ": Currency must be a three-letter code, such as EUR.");
    return { name: String(r[0]).trim(), country, currency };
  });
}

/** Open-Meteo geocoding: the best match for a name, limited to a country when one is given. */
function geocodeUrl(city) {
  const params = { name: city.name, count: 1, language: "en", format: "json" };
  if (city.country) params.countryCode = city.country;
  return BRIEF.geocodeApi + "?" + Object.keys(params).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
}

/** Today's forecast at the place, in the place's own time zone. */
function forecastUrl(place) {
  return BRIEF.forecastApi + "?latitude=" + place.lat + "&longitude=" + place.lng +
    "&daily=temperature_2m_max,precipitation_sum&timezone=" + encodeURIComponent(place.timezone) + "&forecast_days=1";
}

/** The geocoding result for one city, or the reason there is none. */
function pickPlace(city, geo) {
  // Step 2: the first geocoding result as { city, currency, found: true, country, lat, lng, timezone, status: "OK" }; explain a failed lookup or no results in status.
  return { city: city.name, currency: city.currency, found: false, status: "Place not found" };
}

/** High and rain for the first day, or the reason they are missing. */
function todayWeather(res) {
  // Step 3: { high, rain } from the first day of daily data, or { status } saying why the weather is missing.
  return { status: "Weather unavailable" };
}

/** One briefing row; every missing part is explained in Status. */
function briefingRow(p, rates) {
  // Step 4: add the rate (1 for the base currency) and a Status that explains anything missing.
  const w = p.weather || {};
  return [p.city, p.country || "", p.lat || "", p.lng || "", p.timezone || "", w.high === undefined ? "" : w.high, w.rain === undefined ? "" : w.rain, p.currency, "", p.status];
}

/** Sends the requests together; each result is { data } or { error }. */
function fetchAllJson_(urls) {
  if (!urls.length) return [];
  const responses = UrlFetchApp.fetchAll(urls.map(url => ({ url: url, muteHttpExceptions: true })));
  return responses.map(r => {
    const code = r.getResponseCode();
    if (code !== 200) return { error: "HTTP " + code };
    try {
      return { data: JSON.parse(r.getContentText()) };
    } catch (e) {
      return { error: "not JSON" };
    }
  });
}

function unique(list) {
  return list.filter((x, i) => list.indexOf(x) === i);
}

function writeBriefing_(ss, rows) {
  const sh = ss.getSheetByName(BRIEF.outputSheet) || ss.insertSheet(BRIEF.outputSheet);
  sh.clearContents();
  const table = [["City", "Country", "Latitude", "Longitude", "Time zone", "High °C", "Rain mm", "Currency", "1 " + BRIEF.base + " =", "Status"]].concat(rows);
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  sh.setFrozenRows(1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Briefing")
    .addItem("Build city briefing", "buildBriefing")
    .addToUi();
}
