/**
 * Tests for checklistItems(), firstName(), addDays_(), readDepartments() and
 * findColumns() in Code.gs. They use plain values and never create files.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const results = [
    test_("checklist items are split on semicolons and trimmed", () => {
      assertEqual_(checklistItems(" Set up laptop ; Read handbook;"), ["Set up laptop", "Read handbook"]);
    }),
    test_("an empty checklist gives no items", () => {
      assertEqual_(checklistItems(""), []);
    }),
    test_("the first name is the first word", () => {
      assertEqual_(firstName("  Ana  Maria Silva "), "Ana");
    }),
    test_("seven days before a Monday start is the previous Monday", () => {
      assertEqual_(Utilities.formatDate(addDays_(new Date(2026, 2, 23), -7, tz), tz, "yyyy-MM-dd"), "2026-03-16");
    }),
    test_("adding days crosses a month end", () => {
      assertEqual_(Utilities.formatDate(addDays_(new Date(2026, 3, 3), -7, tz), tz, "yyyy-MM-dd"), "2026-03-27");
    }),
    test_("departments are read into a map", () => {
      const map = readDepartments([["Department", "Buddy", "Checklist"], [" Sales ", "Omar Haddad", "CRM training; Shadow a call"]]);
      assertEqual_(map.get("Sales"), { name: "Sales", buddy: "Omar Haddad", checklist: ["CRM training", "Shadow a call"] });
    }),
    test_("a missing column is reported by name", () => {
      let message = "";
      try { findColumns(["Department", "Buddy"], ONB_CONFIG.departmentColumns, "Departments"); } catch (e) { message = e.message; }
      assertEqual_(message, "Missing column in Departments: Checklist");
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
