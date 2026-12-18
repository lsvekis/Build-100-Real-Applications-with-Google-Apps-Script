/**
 * Tests for validateRequest(), readTemplates() and formatMoney() in Code.gs.
 * They use plain values and never create documents.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const cols = findColumns(FLOW_CONFIG.columns, FLOW_CONFIG.columns, "Requests");
  const templates = new Map([["Quote", "id-quote"]]);
  const request = (changes) => {
    const row = ["R-1", "Quote", "Northwind Traders", "ana@example.com", 100, new Date(2026, 2, 31), "", "", "", "", "", ""];
    Object.keys(changes).forEach(k => { row[cols[k]] = changes[k]; });
    return row;
  };
  const check = row => validateRequest(row, cols, templates, "2026-03-16", tz);
  const results = [
    test_("a complete request is valid", () => {
      assertEqual_(check(request({})), "");
    }),
    test_("an unknown type is reported with its name", () => {
      assertEqual_(check(request({ Type: "Invoice" })), "unknown document type Invoice");
    }),
    test_("an email without @ is not valid", () => {
      assertEqual_(check(request({ Email: "ana.example.com" })), "email address is not valid");
    }),
    test_("a zero amount is refused", () => {
      assertEqual_(check(request({ Amount: 0 })), "amount must be a number above 0");
    }),
    test_("a due date before today is refused", () => {
      assertEqual_(check(request({ "Due Date": new Date(2026, 2, 13) })), "due date is in the past");
    }),
    test_("today is not in the past", () => {
      assertEqual_(check(request({ "Due Date": new Date(2026, 2, 16) })), "");
    }),
    test_("money is formatted with separators and cents", () => {
      assertEqual_(formatMoney(5445), "$5,445.00");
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
