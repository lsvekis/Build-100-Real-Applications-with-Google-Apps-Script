/**
 * Tests for Code.gs. They use plain values only: no sheets are read and no
 * drafts are created. Run runAllTests.
 */
function runAllTests() {
  const req = (amount, more) => {
    const r = ["R-1", "Purchase", "ana@example.com", "Laptop stand", amount, "", "", "", "", "", ""];
    Object.keys(more || {}).forEach(k => { r[RC[k]] = more[k]; });
    return r;
  };
  const rules = [{ field: "Title", rule: "required" }, { field: "Amount", rule: "number>0" }, { field: "Amount", rule: "max:5000" }];
  const steps = [{ role: "Manager", condition: "always" }, { role: "Finance", condition: "amount>1000" }, { role: "Director", condition: "amount>=5000" }];
  const results = [
    test_("a complete request passes", () => {
      assertEqual_(validate_(req(80), rules), []);
    }),
    test_("every problem is listed", () => {
      assertEqual_(validate_(req("", { title: " " }), rules), ["Title is required", "Amount must be a number above 0"]);
    }),
    test_("a maximum is enforced", () => {
      assertEqual_(validate_(req(6200), rules), ["Amount must be at most 5000"]);
    }),
    test_("an email rule", () => {
      assertEqual_(validate_(req(80, { requester: "ana at example" }), [{ field: "Requester", rule: "email" }]), ["Requester must be an email address"]);
    }),
    test_("conditions compare the amount", () => {
      assertEqual_([applies_("always", req(1)), applies_("amount>1000", req(1000)), applies_("amount>=5000", req(5000)), applies_("amount<100", req(50))], [true, false, true, true]);
    }),
    test_("small requests skip finance", () => {
      assertEqual_([nextStep_(steps, -1, req(80)), nextStep_(steps, 0, req(80))], [0, -1]);
    }),
    test_("large requests go through every step", () => {
      assertEqual_([nextStep_(steps, 0, req(6000)), nextStep_(steps, 1, req(6000)), nextStep_(steps, 2, req(6000))], [1, 2, -1]);
    }),
    test_("templates are filled", () => {
      assertEqual_(render_("{{ID}}: {{Title}} ({{Amount}}) {{Unknown}}", req(""), ""), "R-1: Laptop stand (no amount) {{Unknown}}");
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
