/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call any API. Run runAllTests.
 */
function runAllTests() {
  const place = { city: "Lisbon", currency: "EUR", found: true, country: "Portugal", lat: 38.7, lng: -9.1, timezone: "Europe/Lisbon", status: "OK" };
  const results = [
    test_("cities are read and upper-cased", () => {
      assertEqual_(readCities([["City", "Country code", "Currency"], ["Lisbon", "pt", "eur"], ["", "", ""]]), [{ name: "Lisbon", country: "PT", currency: "EUR" }]);
    }),
    test_("a currency name is refused", () => {
      assertThrows_(() => readCities([["City", "Country code", "Currency"], ["Lisbon", "PT", "Euro"]]), "Currency must be a three-letter code");
    }),
    test_("the geocoding address limits the country", () => {
      assertEqual_(geocodeUrl({ name: "New York", country: "US" }), BRIEF.geocodeApi + "?name=New%20York&count=1&language=en&format=json&countryCode=US");
    }),
    test_("no results means not found", () => {
      assertEqual_(pickPlace({ name: "Atlantis", currency: "EUR" }, { data: { generationtime_ms: 0.4 } }).status, "Place not found");
    }),
    test_("a failed lookup says why", () => {
      assertEqual_(pickPlace({ name: "X", currency: "EUR" }, { error: "HTTP 429" }).status, "Place lookup failed (HTTP 429)");
    }),
    test_("a row joins place, weather and rate", () => {
      const p = Object.assign({}, place, { weather: { high: 19.2, rain: 0 } });
      assertEqual_(briefingRow(p, { data: { rates: { EUR: 0.64 } } }), ["Lisbon", "Portugal", 38.7, -9.1, "Europe/Lisbon", 19.2, 0, "EUR", 0.64, "OK"]);
    }),
    test_("missing parts are explained, not hidden", () => {
      const p = Object.assign({}, place, { weather: { status: "Weather unavailable (HTTP 503)" } });
      assertEqual_(briefingRow(p, { error: "HTTP 500" })[9], "Weather unavailable (HTTP 503); Rate unavailable (HTTP 500)");
    }),
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return passed === results.length;
}
function test_(name, fn) {
  try {
    fn();
    console.log("PASS " + name);
    return true;
  } catch (e) {
    console.log("FAIL " + name + ": " + e.message);
    return false;
  }
}

function assertEqual_(actual, expected) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}

function assertThrows_(fn, includes) {
  try {
    fn();
  } catch (e) {
    if (String(e.message).indexOf(includes) >= 0) return;
    throw new Error("Expected an error containing \"" + includes + "\" but got: " + e.message);
  }
  throw new Error("Expected an error containing \"" + includes + "\" but nothing was thrown.");
}
