/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call the API or the cache. Run runAllTests.
 */
function runAllTests() {
  const results = [
    test_("a key ignores letter case", () => {
      assertEqual_(cacheKey("Toronto", "ca"), "geo:toronto|CA");
    }),
    test_("rows get keys and repeated places share one", () => {
      const rows = readPlaces([["Place", "Country code"], ["Lisbon", "PT"], ["", ""], ["LISBON", "pt"]]);
      assertEqual_(unique(rows.map(r => r.key)), ["geo:lisbon|PT"]);
    }),
    test_("a country name is refused", () => {
      assertThrows_(() => readPlaces([["Place", "Country code"], ["Lisbon", "Portugal"]]), "Country code must be two letters");
    }),
    test_("the first result becomes a compact place", () => {
      assertEqual_(placeFromResponse({ results: [{ latitude: 1.5, longitude: 2.5, timezone: "UTC", name: "X" }] }), { lat: 1.5, lng: 2.5, tz: "UTC" });
    }),
    test_("no results means null", () => {
      assertEqual_(placeFromResponse({ generationtime_ms: 0.4 }), null);
    }),
    test_("cache values round-trip", () => {
      const p = { lat: 1.5, lng: 2.5, tz: "UTC" };
      assertEqual_([fromCacheValue(toCacheValue(p)), fromCacheValue(toCacheValue(null))], [p, null]);
    }),
    test_("the address limits the country", () => {
      assertEqual_(geocodeUrl({ name: "St. John's", country: "CA" }), CACHE.geocodeApi + "?name=St.%20John's&count=1&language=en&format=json&countryCode=CA");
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
