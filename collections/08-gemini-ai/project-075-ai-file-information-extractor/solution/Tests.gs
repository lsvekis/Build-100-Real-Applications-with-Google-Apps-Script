/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini or open a file. Run runAllTests.
 */
function runAllTests() {
  const fields = [
    { name: "Vendor", type: "text", required: true, description: "Company" },
    { name: "Value", type: "number", required: true, description: "Total" },
    { name: "Start", type: "date", required: false, description: "yyyy-mm-dd" },
  ];
  const text = "Agreement with Northwind Cleaning Ltd. Total: 18,000 dollars. Starts 2026-04-01.";
  const results = [
    test_("values that are in the file are kept", () => {
      assertEqual_(checkValues(fields, { Vendor: "Northwind Cleaning Ltd.", Value: 18000, Start: "2026-04-01" }, text), { values: ["Northwind Cleaning Ltd.", 18000, "2026-04-01"], issues: [] });
    }),
    test_("a vendor that is not in the file is removed", () => {
      assertEqual_(checkValues(fields, { Vendor: "Contoso", Value: 18000 }, text), { values: ["", 18000, ""], issues: ["Vendor is not in the file"] });
    }),
    test_("a missing required field is reported, a missing optional one is not", () => {
      assertEqual_(checkValues(fields, { Vendor: "northwind cleaning ltd." }, text).issues, ["Value is missing"]);
    }),
    test_("an impossible date is refused", () => {
      assertEqual_([realDate_("2026-04-01"), realDate_("2026-02-30"), realDate_("April 1")], [true, false, false]);
    }),
    test_("the schema follows the Fields sheet", () => {
      assertEqual_(fieldSchema(fields), { type: "object", required: ["Vendor", "Value"], properties: { Vendor: { type: "string", description: "Company" }, Value: { type: "number", description: "Total" }, Start: { type: "string", description: "yyyy-mm-dd" } } });
    }),
    test_("a field is described on one line", () => {
      assertEqual_(describe_(fields[0]), "- Vendor (text, required): Company");
    }),
    test_("times are compared to the second", () => {
      assertEqual_([sameSecond_(new Date(1000), new Date(1999)), sameSecond_(new Date(1000), new Date(2000)), sameSecond_("", new Date(0))], [true, false, false]);
    }),
    test_("a missing required key breaks the schema", () => {
      assertEqual_(schemaProblems_({ Value: 1 }, fieldSchema(fields), "answer"), ["answer.Vendor is missing"]);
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
