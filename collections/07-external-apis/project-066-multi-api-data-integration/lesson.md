# Project 66 — Multi-API Data Integration Application

A City Briefing that combines three documented services: Open-Meteo geocoding turns city names into coordinates and time zones, the Open-Meteo forecast gives today's high and rain for those coordinates, and Frankfurter gives the reference rate from Canadian dollars to each city's currency. Requests of one kind are sent together with UrlFetchApp.fetchAll(), the output of one service becomes the input of the next, and a city or service that fails gets an explained status instead of stopping the briefing.

## Architecture

- **Read the cities** — Codes checked first. (input: Cities; output: [{ name, country, currency }])
- **Geocode together** — One fetchAll; results by position. (input: Names; output: Places)
- **Forecast and rates** — Only found places; one rates request. (input: Coordinates, currencies; output: Weather, rates)
- **Join and explain** — Status says what is missing. (input: Place + weather + rate; output: City Briefing)

## Code walkthrough

### 1. Codes checked before seven requests (Code.gs lines 45–53)

```javascript
function readCities(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Cities: add at least one city (City | Country code | Currency).");
  if (rows.length > BRIEF.maxCities) throw new Error("Cities: at most " + BRIEF.maxCities + " cities per briefing.");
  return rows.map((r, i) => {
    const country = String(r[1]).trim().toUpperCase(), currency = String(r[2]).trim().toUpperCase();
    if (country && !/^[A-Z]{2}$/.test(country)) throw new Error("Cities row " + (i + 2) + ": Country code must be two letters, such as PT.");
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Cities row " + (i + 2) + ": Currency must be a three-letter code, such as EUR.");
    return { name: String(r[0]).trim(), country, currency };
```

Country codes are optional but must be two letters (ISO 3166-1 such as PT); currencies must be three letters (EUR). A name like Euro stops the run before any request, with the row number.

- **Why:** Seven requests for three cities add up; mistakes in the sheet should cost none.
- **Input:** Lisbon | PT | Euro
- **Output:** Cities row 2: Currency must be a three-letter code, such as EUR.
- **Watch out:** Without a country, a common name can match the wrong city (Investigation 1).
- **Modify it:** Make the country code required.

### 2. Several requests at once (Code.gs lines 102–111)

```javascript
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
```

fetchAll() takes a list of request objects, each with its own options, and returns the responses in the same order. Every response is turned into { data } or { error }, so a 503 for one city does not throw for all of them.

- **Why:** Sending requests together is faster than one by one, and result objects keep failures local.
- **Input:** 3 geocoding addresses
- **Output:** [{ data }, { data }, { data }]
- **Watch out:** Without muteHttpExceptions in each request object, one error throws for the whole batch (Investigation 2).
- **Modify it:** Add a retry for 429 (Project 69).

### 3. One service feeds the next (Code.gs lines 71–76)

```javascript
function pickPlace(city, geo) {
  const base = { city: city.name, currency: city.currency, found: false, status: "" };
  if (geo.error) return Object.assign(base, { status: "Place lookup failed (" + geo.error + ")" });
  const r = (geo.data.results || [])[0];
  if (!r) return Object.assign(base, { status: "Place not found" });
  return Object.assign(base, { found: true, country: r.country, lat: r.latitude, lng: r.longitude, timezone: r.timezone, status: "OK" });
```

The first geocoding result gives the coordinates and the time zone that forecastUrl() needs. A failed lookup or an empty result becomes found: false with a reason, and such places get no forecast request.

- **Why:** Chaining is the heart of integration: the output shape of one API must be checked before it becomes the input of the next.
- **Input:** Atlantis
- **Output:** found: false, status Place not found
- **Watch out:** results is absent when nothing is found; reading results[0] without a check would throw.
- **Modify it:** Keep the population (Exercise 5).

### 4. A row that explains itself (Code.gs lines 88–98)

```javascript
function briefingRow(p, rates) {
  if (!p.found) return [p.city, "", "", "", "", "", "", p.currency, "", p.status];
  const notes = [];
  const w = p.weather || {};
  if (w.status) notes.push(w.status);
  let rate = "";
  if (p.currency === BRIEF.base) rate = 1;
  else if (rates.error) notes.push("Rate unavailable (" + rates.error + ")");
  else if (typeof rates.data.rates[p.currency] === "number") rate = rates.data.rates[p.currency];
  else notes.push("Rate unavailable for " + p.currency);
  return [p.city, p.country, p.lat, p.lng, p.timezone, w.high === undefined ? "" : w.high, w.rain === undefined ? "" : w.rain, p.currency, rate, notes.length ? notes.join("; ") : "OK"];
```

Each part is checked separately: the weather may have a status, the base currency always has rate 1, a failed rates request or a missing currency adds a note. Status is OK only when everything arrived.

- **Why:** People can act on 'Weather unavailable (HTTP 503)'; an empty cell with no explanation looks like a bug.
- **Input:** London, weather 503
- **Output:** … | 0.5402 | Weather unavailable (HTTP 503)
- **Watch out:** 0 rain is a real value; only undefined becomes empty.
- **Modify it:** Colour rows that are not OK.

### 5. Three phases, seven requests (Code.gs lines 22–36)

```javascript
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
```

Phase 1 geocodes every city together. Phase 2 sends forecasts only for places that were found, again together; forecasts[i] belongs to found[i]. Phase 3 sends one rates request for all distinct currencies except the base. The log counts the requests.

- **Why:** Planning the phases keeps the request count predictable: cities + found + 1.
- **Input:** 3 cities
- **Output:** 3 + 3 + 1 = 7 requests
- **Watch out:** Mixing up found and places indexes would attach weather to the wrong city.
- **Modify it:** Skip the rates phase when every city uses the base currency.

## Guided build

1. **Look at the cities** — Open Cities and the Requests tab. Expected: Which currency does London use? Checkpoint: Cities are loaded
2. **Places from geocoding** — Write pickPlace(). Click Check Step. Expected: Coordinates and time zones; forecasts are requested. Checkpoint: Places are found
3. **Today's weather** — Write todayWeather(). Click Check Step. Expected: Highs and rain. Checkpoint: Weather is joined
4. **Rates and statuses** — Finish briefingRow(). Click Check Step. Expected: Rates and OK statuses. Checkpoint: The briefing is right

## Reflection

- Which questions need data from more than one source?
- What connects those sources?
- Which source fails most often?
- What should a row say when one part is missing?
- How many requests can you afford per day?

