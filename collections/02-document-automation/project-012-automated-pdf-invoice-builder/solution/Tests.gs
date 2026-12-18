/**
 * Tests for calculateInvoice(), formatMoney(), addDays_(), parseSettings() and
 * groupItems() in Code.gs. They use plain values and never create files.
 * Run runAllTests; results appear in the execution log.
 */
const INV_HEAD = ["Invoice #", "Client", "Issue Date", "Due Days", "Total", "Status", "PDF URL"];
const INV_COLS = { "Invoice #": 0, Client: 1, "Issue Date": 2, "Due Days": 3, Total: 4, Status: 5, "PDF URL": 6 };

function runAllTests() {
  const tz = "America/Toronto";
  const row = ["INV-1", "Acme Co", new Date(2026, 2, 2), 30, "", "", ""];
  const results = [
    test_("lines, subtotal, tax and total are calculated", () => {
      const inv = calculateInvoice("INV-1", row, INV_COLS, [["Design", 1, 1200], ["Hosting", 12, 15]], 0.13, tz);
      assertEqual_([inv.subtotal, inv.tax, inv.total], [1380, 179.4, 1559.4]);
    }),
    test_("the due date counts calendar days across daylight saving", () => {
      const inv = calculateInvoice("INV-1", row, INV_COLS, [["Design", 1, 100]], 0.13, tz);
      assertEqual_(inv.due, "April 1, 2026");
    }),
    test_("an invoice without line items is rejected", () => {
      assertEqual_(calculateInvoice("INV-1", row, INV_COLS, [], 0.13, tz).problem, "no line items");
    }),
    test_("a quantity typed as text is rejected", () => {
      assertEqual_(calculateInvoice("INV-1", row, INV_COLS, [["Design", "two", 100]], 0.13, tz).problem, "line 1 is invalid");
    }),
    test_("rounding to cents handles 1.005", () => {
      assertEqual_([round2_(1.005), round2_(115.245), round2_(119.97000000000001)], [1.01, 115.25, 119.97]);
    }),
    test_("money is formatted with separators and cents", () => {
      assertEqual_([formatMoney(1559.4, "$"), formatMoney(86.5, "€")], ["$1,559.40", "€86.50"]);
    }),
    test_("a tax rate typed as 13% is rejected", () => {
      let message = "";
      try { parseSettings({ "Tax Rate": "13%" }); } catch (e) { message = e.message; }
      assertEqual_(message, "Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).");
    }),
    test_("line items are grouped by trimmed, upper-case invoice number", () => {
      const map = groupItems([["Invoice #", "Description", "Qty", "Unit Price"], [" inv-1 ", "A", 1, 2], ["INV-1", "B", 3, 4]], { "Invoice #": 0, Description: 1, Qty: 2, "Unit Price": 3 });
      assertEqual_(map.get("INV-1").length, 2);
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
