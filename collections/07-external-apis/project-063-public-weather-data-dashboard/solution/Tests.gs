/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call the API. Run runAllTests.
 */
function runAllTests() {
  const daily = { time: ["2026-03-16", "2026-03-17"], temperature_2m_max: [4.1, 31], temperature_2m_min: [-2.5, 18], precipitation_sum: [0, 12.4], weather_code: [3, 95] };
  const results = [
    test_("locations are read and checked", () => {
      assertEqual_(readLocations([["Name", "Latitude", "Longitude"], ["Here", "43.5", -79], ["", "", ""]]), [{ name: "Here", lat: 43.5, lng: -79 }]);
    }),
    test_("a latitude out of range is refused", () => {
      assertThrows_(() => readLocations([["Name", "Latitude", "Longitude"], ["X", 95, 0]]), "Latitude must be a number between -90 and 90");
    }),
    test_("an empty longitude is refused", () => {
      assertThrows_(() => readLocations([["Name", "Latitude", "Longitude"], ["X", 1, ""]]), "Longitude must be");
    }),
    test_("the address has the documented parameters", () => {
      const url = forecastUrl({ lat: 43.65, lng: -79.38 });
      assertEqual_(url.indexOf(WEATHER.api + "?latitude=43.65&longitude=-79.38&daily=temperature_2m_max%2Ctemperature_2m_min") === 0 && url.indexOf("timezone=America%2FToronto") > 0, true);
    }),
    test_("daily arrays become one row per day", () => {
      assertEqual_(forecastRows({ name: "Here" }, { daily }), [["Here", "2026-03-16", 4.1, -2.5, 0, "Overcast", ""], ["Here", "2026-03-17", 31, 18, 12.4, "Thunderstorm", "Heavy rain, Heat"]]);
    }),
    test_("a response without daily data is refused", () => {
      assertThrows_(() => forecastRows({ name: "Here" }, { error: true, reason: "x" }), "has no daily data");
    }),
    test_("unknown codes are shown as numbers", () => {
      assertEqual_([describeCode(0), describeCode(63), describeCode(7)], ["Clear sky", "Rain", "Code 7"]);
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
