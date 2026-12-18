/**
 * Tests for cleanRows() and toTitleCase() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const results = [
    test_("trims and collapses spaces, then title-cases names", () => {
      const r = cleanRows(["Name"], [["  ada   lovelace "]], CLEAN_CONFIG);
      assertEqual_(r.rows[0][0], "Ada Lovelace");
      assertEqual_(r.stats.trimmed, 1);
    }),
    test_("lower-cases email addresses", () => {
      const r = cleanRows(["Email"], [["ADA@Example.COM"]], CLEAN_CONFIG);
      assertEqual_(r.rows[0][0], "ada@example.com");
    }),
    test_("removes rows that are entirely blank", () => {
      const r = cleanRows(["Name", "Email"], [["", "  "], ["Ada", "ada@example.com"]], CLEAN_CONFIG);
      assertEqual_(r.rows.length, 1);
      assertEqual_(r.stats.blankRows, 1);
    }),
    test_("flags missing required values", () => {
      const r = cleanRows(["Name", "Email"], [["Ada", ""]], CLEAN_CONFIG);
      assertEqual_(r.rows[0][2], "Email");
      assertEqual_(r.stats.missingRows, 1);
    }),
    test_("leaves numbers unchanged", () => {
      const r = cleanRows(["Name", "Score"], [["Ada", 42]], CLEAN_CONFIG);
      assertEqual_(r.rows[0][1], 42);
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
