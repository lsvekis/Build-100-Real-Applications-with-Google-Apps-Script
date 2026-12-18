/**
 * Tests for validateExpense(), findDuplicate() and sameDay() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const today = new Date(2026, 2, 16);
  const cats = ["Travel", "Meals", "Supplies"];
  const good = { date: "2026-03-12", employee: "  Ana   Silva ", category: "Meals", amount: "42.50", description: " Client lunch ", receipt: "yes" };
  const results = [
    test_("a complete form is accepted and tidied", () => {
      const c = validateExpense(good, cats, today);
      assertEqual_([c.errors, c.value.employee, c.value.amount, c.value.description, c.value.receipt, c.value.date.getDate()], [[], "Ana Silva", 42.5, "Client lunch", true, 12]);
    }),
    test_("an empty form lists every problem", () => {
      assertEqual_(validateExpense({}, cats, today).errors, ["Date is required.", "Employee is required.", "Choose a category from the list.", "Amount must be a number with up to 2 decimals.", "Description is required."]);
    }),
    test_("future and old dates are refused", () => {
      const f = validateExpense(Object.assign({}, good, { date: "2026-03-17" }), cats, today).errors;
      const o = validateExpense(Object.assign({}, good, { date: "2026-01-01" }), cats, today).errors;
      assertEqual_([f, o], [["Date cannot be in the future."], ["Date must be within the last " + DE.maxAgeDays + " days."]]);
    }),
    test_("a category that is not in the list is refused", () => {
      assertEqual_(validateExpense(Object.assign({}, good, { category: "Gifts" }), cats, today).errors, ["Choose a category from the list."]);
    }),
    test_("amounts: format, zero and the maximum", () => {
      const e = a => validateExpense(Object.assign({}, good, { amount: a }), cats, today).errors;
      assertEqual_([e("12,50"), e("0"), e("5000.01"), e("5000")], [["Amount must be a number with up to 2 decimals."], ["Amount must be more than 0."], ["Amount must be at most " + DE.maxAmount + "."], []]);
    }),
    test_("a receipt is required only over the limit", () => {
      const e = a => validateExpense(Object.assign({}, good, { amount: a, receipt: undefined }), cats, today).errors;
      assertEqual_([e("75"), e("75.01")], [[], ["A receipt is required over " + DE.receiptOver + "."]]);
    }),
    test_("duplicates match day, employee (any capitals) and amount", () => {
      const rows = [[new Date(2026, 2, 12), "ana silva", "Meals", 42.5], [new Date(2026, 2, 12), "Ben", "Meals", 42.5]];
      const v = validateExpense(good, cats, today).value;
      assertEqual_([findDuplicate(rows, v), findDuplicate(rows.slice(1), v)], [2, 0]);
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
