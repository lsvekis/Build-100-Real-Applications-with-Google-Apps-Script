/**
 * Tests for can(), roleFor(), pageFor(), validateOrder(), priceOrder(), money() and nextOrderId() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const users = [{ email: "ana@example.com", role: "admin" }, { email: "ben@example.com", role: "viewer" }];
  const products = [{ code: "P-100", name: "Logo design", price: 450 }];
  const results = [
    test_("permissions grow from viewer to staff to admin", () => {
      assertEqual_([can("viewer", "orders"), can("staff", "orders"), can("staff", "settings"), can("admin", "settings"), can("none", "dashboard"), can("constructor", "dashboard")], [false, true, false, true, false, false]);
    }),
    test_("roles come from Users in any capitals; unknown people have none", () => {
      assertEqual_([roleFor(" Ana@Example.com ", users), roleFor("dana@example.com", users), roleFor("", users)], ["admin", "none", "none"]);
    }),
    test_("pages the role may not use are denied", () => {
      const ev = p => ({ parameter: { page: p } });
      assertEqual_([pageFor(ev("orders"), "viewer"), pageFor(ev("ORDERS"), "staff"), pageFor(ev("admin"), "staff"), pageFor(undefined, "none")], ["denied", "orders", "dashboard", "noaccess"]);
    }),
    test_("orders need a customer, an active product and a sensible quantity", () => {
      assertEqual_(validateOrder({ product: "P-900", qty: "0" }, products).errors, ["Customer is required.", "Choose an active product.", "Quantity must be a whole number from 1 to " + APP.maxQty + "."]);
    }),
    test_("the price comes from the product, never the form", () => {
      const v = validateOrder({ customer: "Lakeside Café", product: "p-100", qty: "2", price: "1" }, products).value;
      assertEqual_([v.product.price, v.qty, v.product.code], [450, 2, "P-100"]);
    }),
    test_("tax and totals are rounded to cents", () => {
      assertEqual_([priceOrder(3, 120, 0.13), priceOrder(1, 19.99, 0.13)], [{ subtotal: 360, tax: 46.8, total: 406.8 }, { subtotal: 19.99, tax: 2.6, total: 22.59 }]);
    }),
    test_("money and order numbers", () => {
      assertEqual_([money(1254.3, "$"), money(0, "€"), nextOrderId(["O-1001", "O-1003"]), nextOrderId([])], ["$1,254.30", "€0.00", "O-1004", "O-1001"]);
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
