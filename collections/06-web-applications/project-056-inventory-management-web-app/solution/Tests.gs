/**
 * Tests for validateItem(), validateAdjustment(), applyChange(), wholeNumber() and toItem() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const results = [
    test_("a new item is tidied", () => {
      const c = validateItem({ sku: " hdm-120 ", name: " HDMI   cable ", qty: "15", reorder: "" });
      assertEqual_([c.errors, c.value.sku, c.value.name, c.value.qty, c.value.reorder], [[], "HDM-120", "HDMI cable", 15, 0]);
    }),
    test_("bad SKUs, names and numbers are explained together", () => {
      assertEqual_(validateItem({ sku: "HDMI120", qty: "-2", reorder: "1.5" }).errors, ["SKU must look like ABC-123.", "Name is required.", "Opening stock must be a whole number of 0 or more.", "Reorder level must be a whole number of 0 or more."]);
    }),
    test_("Sold and Damaged always remove, Received always adds", () => {
      const ch = (reason, change) => validateAdjustment({ sku: "x", reason: reason, change: change }).value.change;
      assertEqual_([ch("Sold", "3"), ch("Damaged", "-2"), ch("Received", "-5"), ch("Count correction", "-1")], [-3, -2, 5, -1]);
    }),
    test_("a movement needs a reason from the list and a whole number", () => {
      assertEqual_(validateAdjustment({ sku: "CBL-101", reason: "Lost", change: "0" }).errors, ["Choose a reason from the list.", "Change must be a whole number other than 0."]);
    }),
    test_("large movements are refused", () => {
      assertEqual_(validateAdjustment({ sku: "CBL-101", reason: "Received", change: String(INV.maxChange + 1) }).errors, ["Change must be at most " + INV.maxChange + " at a time."]);
    }),
    test_("stock never goes below zero", () => {
      let error = "";
      try { applyChange(3, -5); } catch (e) { error = e.message; }
      assertEqual_([applyChange(3, -3), applyChange(3, 4), error], [0, 7, "Only 3 in stock: cannot remove 5."]);
    }),
    test_("an item at its reorder level is low", () => {
      assertEqual_([toItem(["kbd-210", "Keyboard", "", 8, 8, ""]).low, toItem(["KBD-210", "Keyboard", "", 9, 8, ""]).low, toItem(["kbd-210", "", "", 1, 0, ""]).sku], [true, false, "KBD-210"]);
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
