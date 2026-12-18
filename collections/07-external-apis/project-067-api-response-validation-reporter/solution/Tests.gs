/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call any API. Run runAllTests.
 */
function runAllTests() {
  const list = { shape: "list", fields: parseSchema("id:number, title:text, note?:text") };
  const results = [
    test_("field rules are read", () => {
      assertEqual_(parseSchema("id:number, address.city : text, tag?:any"), [{ path: "id", type: "number", optional: false }, { path: "address.city", type: "text", optional: false }, { path: "tag", type: "any", optional: true }]);
    }),
    test_("an unknown type is refused", () => {
      assertThrows_(() => parseSchema("id:integer"), "unknown type integer");
    }),
    test_("a good list passes", () => {
      const r = validateResponse(200, "application/json", "[{\"id\":1,\"title\":\"A\"}]", list);
      assertEqual_([r.result, r.records, r.problems], ["Passed", 1, []]);
    }),
    test_("missing and wrong fields are listed", () => {
      const r = validateResponse(200, "application/json", "[{\"id\":\"1\",\"title\":\"A\"},{\"id\":2}]", list);
      assertEqual_(r.problems, ["Record 1: id should be number but is text", "Record 2: title is missing"]);
    }),
    test_("optional fields may be missing", () => {
      assertEqual_(validateRecord({ id: 1, title: "A", note: null }, list.fields, 1), []);
    }),
    test_("status, type and JSON are checked first", () => {
      assertEqual_([validateResponse(503, "", "", list).problems, validateResponse(200, "text/html", "<p>", list).problems, validateResponse(200, "", "{oops", list).problems], [["HTTP 503"], ["Not JSON (text/html)"], ["The body is not valid JSON"]]);
    }),
    test_("long problem lists are shortened", () => {
      assertEqual_(summarize(["a", "b", "c", "d", "e"], 3), "a; b; c; … and 2 more");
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
