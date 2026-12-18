/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call an API. Run runAllTests.
 */
function runAllTests() {
  const src = { keyField: "id", rules: parseRules("id:number, name:text"), mapping: parseMapping("ID=id; City=address.city") };
  const head = ["Name", "Enabled", "URL", "Records Path", "Key Field", "Rules", "Mapping", "Target Sheet", "Cache Minutes", "Auth"];
  const row = (patch) => Object.assign(["Users", true, "https://example.com/users", "", "id", "id:number", "ID=id", "Users", 10, "none"], patch || {});
  const results = [
    test_("mapping turns paths into columns", () => {
      assertEqual_(transform([{ id: 1, address: { city: "Toronto" } }, { id: 2 }], src.mapping), [["ID", "City"], [1, "Toronto"], [2, ""]]);
    }),
    test_("records that break a rule are skipped", () => {
      const c = checkRecords([{ id: 1, name: "A" }, { id: 2, name: 5 }], src);
      assertEqual_([c.valid.length, c.problems], [1, ["Record 2: name should be text but is number"]]);
    }),
    test_("a repeated key stops the source", () => {
      assertThrows_(() => checkRecords([{ id: 1, name: "A" }, { id: 1, name: "B" }], src), "Duplicate id 1");
    }),
    test_("a missing key is a problem, not a crash", () => {
      assertEqual_(checkRecords([{ name: "A" }], src).problems, ["Record 1: id is missing"]);
    }),
    test_("sources are read and checked", () => {
      const s = readSources([head, row()])[0];
      assertEqual_([s.name, s.enabled, s.cacheMinutes, s.authHeader, s.mapping.length], ["Users", true, 10, "", 1]);
    }),
    test_("a source cannot overwrite the report", () => {
      assertThrows_(() => readSources([head, row({ 7: "Platform Report" })]), "cannot be Platform Report");
    }),
    test_("auth is a header name", () => {
      assertEqual_([parseAuth("none"), parseAuth("header:X-Api-Key"), keyProperty("Open Orders")], ["", "X-Api-Key", "API_KEY_OPEN_ORDERS"]);
    }),
    test_("cache time is capped at six hours", () => {
      assertEqual_([cacheSeconds(10), cacheSeconds(360), cacheSeconds(1000)], [600, 21600, 21600]);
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
