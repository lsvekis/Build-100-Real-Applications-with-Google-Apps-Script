/**
 * Tests for buildFields(), validateFields(), fillText(), findPlaceholders() and
 * findColumns() in Code.gs. They use plain values, so they never touch Drive.
 * Run runAllTests; results appear in the execution log.
 */
const HEADERS = ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"];

function runAllTests() {
  const tz = "America/Toronto";
  const results = [
    test_("a row becomes fields keyed by header, with formatted dates", () => {
      const f = buildFields(HEADERS, [" Ana Silva ", "ana@example.com", "Silva Design", "Team", new Date(2026, 2, 23), "", ""], tz, "March 16, 2026");
      assertEqual_([f.Name, f["Start Date"], f.Today], ["Ana Silva", "March 23, 2026", "March 16, 2026"]);
    }),
    test_("a valid row has no problem", () => {
      assertEqual_(validateFields({ Name: "Ana", Email: "ana@example.com" }), "");
    }),
    test_("a missing name is reported", () => {
      assertEqual_(validateFields({ Name: "", Email: "ana@example.com" }), "missing name");
    }),
    test_("the document name is filled from the fields", () => {
      assertEqual_(fillText("Welcome Letter - {{Name}}", { Name: "Ana Silva" }), "Welcome Letter - Ana Silva");
    }),
    test_("unknown placeholders are left visible", () => {
      assertEqual_(fillText("{{Name}} {{Nickname}}", { Name: "Ana" }), "Ana {{Nickname}}");
    }),
    test_("leftover placeholders are listed once each", () => {
      assertEqual_(findPlaceholders("Dear {{Nme}}, {{Nme}} and {{Plan}}"), ["{{Nme}}", "{{Plan}}"]);
    }),
    test_("a missing column stops the run", () => {
      let message = "";
      try { findColumns(["Name", "Company"], ["Name", "Email"]); } catch (e) { message = e.message; }
      assertEqual_(message, "Missing column in Recipients: Email");
    })
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return { passed, failed: results.length - passed };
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
