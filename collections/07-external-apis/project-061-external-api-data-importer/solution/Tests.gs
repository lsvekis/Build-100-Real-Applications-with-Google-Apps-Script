/**
 * Tests for readSettings(), recordsAt(), getPath(), toTable() and cellValue() in Code.gs.
 * They use plain values only and never call the API. Run runAllTests.
 */
function runAllTests() {
  const settings = [["Setting", "Value"], ["Source URL", "https://api.example.test/items"], ["Target Sheet", "Items"], ["Columns", " id, name ,address.city,, "]];
  const results = [
    test_("settings are read and columns trimmed", () => {
      const s = readSettings(settings);
      assertEqual_([s.url, s.sheet, s.columns, s.recordsPath], ["https://api.example.test/items", "Items", ["id", "name", "address.city"], ""]);
    }),
    test_("an http:// address is refused", () => {
      assertThrows_(() => readSettings([["Setting", "Value"], ["Source URL", "http://api.example.test/items"], ["Target Sheet", "Items"], ["Columns", "id"]]), "must start with https://");
    }),
    test_("dotted paths read nested values", () => {
      const rec = { id: 1, address: { city: "Gwenborough", geo: { lat: "-37.3" } } };
      assertEqual_([getPath(rec, "address.city"), getPath(rec, "address.geo.lat"), getPath(rec, "company.name")], ["Gwenborough", "-37.3", undefined]);
    }),
    test_("a table has the paths as headers and one row per record", () => {
      assertEqual_(toTable([{ id: 1, name: "A" }, { id: 2 }], ["id", "name"]), [["id", "name"], [1, "A"], [2, ""]]);
    }),
    test_("objects become JSON text, null becomes empty", () => {
      assertEqual_([cellValue({ a: 1 }), cellValue([1, 2]), cellValue(null), cellValue(0), cellValue(false)], ["{\"a\":1}", "[1,2]", "", 0, false]);
    }),
    test_("records can be found inside a wrapper object", () => {
      assertEqual_(recordsAt({ data: { items: [{ id: 1 }] } }, "data.items"), [{ id: 1 }]);
    }),
    test_("a response that is not a list is refused", () => {
      assertThrows_(() => recordsAt({ error: "rate limited" }, ""), "Expected a list of records");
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
