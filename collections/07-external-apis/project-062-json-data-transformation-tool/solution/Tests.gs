/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call the API. Run runAllTests.
 */
function runAllTests() {
  const rec = { id: 1, name: "Ana", email: "Ana@Example.COM", address: { city: "Toronto", geo: { lat: "43.65" } }, tags: ["a", "b"], done: false, company: null };
  const results = [
    test_("paths are collected in order with types", () => {
      assertEqual_(collectPaths([rec]).map(p => p.path + ":" + p.type), ["id:number", "name:text", "email:text", "address.city:text", "address.geo.lat:text", "tags:list", "done:boolean", "company:empty"]);
    }),
    test_("a path seen in a later record is added once", () => {
      assertEqual_(collectPaths([{ a: 1 }, { a: 2, b: { c: 3 } }]).map(p => p.path + "=" + p.example), ["a=1", "b.c=3"]);
    }),
    test_("transforms change values", () => {
      assertEqual_([applyTransform("43.65", "number"), applyTransform("x", "number"), applyTransform("Toronto", "upper"), applyTransform("Ana@Example.COM", "domain"), applyTransform("https://Shop.example/x", "domain"), applyTransform(true, "yesno")], [43.65, "", "TORONTO", "example.com", "shop.example", "Yes"]);
    }),
    test_("missing values stay empty", () => {
      assertEqual_([applyTransform(undefined, "upper"), applyTransform(null, "number")], ["", ""]);
    }),
    test_("a record becomes a row", () => {
      assertEqual_(transformRecord(rec, [{ path: "name", transform: "upper" }, { path: "address.geo.lat", transform: "number" }, { path: "company.name", transform: "text" }]), ["ANA", 43.65, ""]);
    }),
    test_("mapping rows default to text", () => {
      assertEqual_(readMapping([["Title", "Path", "Transform"], ["Name", "name", ""]]), [{ title: "Name", path: "name", transform: "text" }]);
    }),
    test_("an unknown transform is refused", () => {
      assertThrows_(() => readMapping([["Title", "Path", "Transform"], ["Name", "name", "reverse"]]), "unknown transform");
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
