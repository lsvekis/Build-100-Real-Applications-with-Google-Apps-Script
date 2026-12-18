/**
 * Tests for Code.gs. They use plain values only: no Drive, no Gemini and no
 * spreadsheet. Run runAllTests.
 */
function runAllTests() {
  const types = typesFrom_([
    ["Invoice", "Vendor", "text", true], ["Invoice", "Total", "number", true], ["Invoice", "Due date", "date", true],
    ["Contract", "Party", "text", true], ["Contract", "End date", "date", false],
  ]);
  const text = "Invoice from Northwind Office Supplies. Total due: 1,240.50 dollars by 2026-04-15.";
  const results = [
    test_("complete fields have no problems", () => {
      assertEqual_(fieldProblems_({ "Vendor": "Northwind Office Supplies", "Total": 1240.5, "Due date": "2026-04-15" }, types.Invoice), []);
    }),
    test_("a missing required field is reported; a missing optional one is not", () => {
      assertEqual_(fieldProblems_({ "Party": "Contoso" }, types.Contract), []);
      assertEqual_(fieldProblems_({ "Vendor": "Northwind", "Total": 10 }, types.Invoice), ["Due date is missing"]);
    }),
    test_("an impossible date is refused", () => {
      assertEqual_(fieldProblems_({ "Vendor": "A", "Total": 1, "Due date": "2026-02-30" }, types.Invoice), ["Due date is not a real date"]);
    }),
    test_("a field of another type is reported", () => {
      assertEqual_(fieldProblems_({ "Vendor": "A", "Total": 1, "Due date": "2026-04-15", "Party": "B" }, types.Invoice), ["Party is not a field of this type"]);
    }),
    test_("numbers written with a thousands separator are found", () => {
      assertEqual_(notInText_({ "Vendor": "Northwind Office Supplies", "Total": 1240.5 }, types.Invoice, text), []);
    }),
    test_("a number that is not in the document is reported", () => {
      assertEqual_(notInText_({ "Vendor": "Northwind Office Supplies", "Total": 1420.5 }, types.Invoice, text), ["Total 1420.5 is not in the document"]);
    }),
    test_("part of a longer number does not count", () => {
      assertEqual_(notInText_({ "Total": 240.5 }, types.Invoice, text), ["Total 240.5 is not in the document"]);
    }),
    test_("the schema allows the types and Other only", () => {
      assertEqual_(docSchema(types).properties.type.enum, ["Invoice", "Contract", "Other"]);
    }),
    test_("a field with two kinds stops the run", () => {
      assertThrows_(() => typesFrom_([["Invoice", "Total", "number", true], ["Receipt", "Total", "text", true]]), "Total is both number and text");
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
