/**
 * Tests for Code.gs. They use plain values only: Gmail is not searched and
 * no drafts are created. Run runAllTests.
 */
function runAllTests() {
  const rules = [{ keyword: "invoice", category: "Billing" }, { keyword: "password", category: "Account" }, { keyword: "error", category: "Technical" }];
  const agents = [{ name: "Maya", categories: ["Billing"] }, { name: "Omar", categories: ["Technical", "Account"] }, { name: "Lena", categories: ["Technical", "General"] }];
  const ticket = (agent, status) => { const r = ["T-1", "th", "", "", "", "", "", "", "", "", "", "", ""]; r[TC.agent] = agent; r[TC.status] = status; return r; };
  const results = [
    test_("the first matching keyword sets the category", () => {
      assertEqual_(classify_("Error on my INVOICE page", rules), { category: "Billing", priority: "Normal" });
    }),
    test_("no keyword means General, low priority", () => {
      assertEqual_(classify_("A question about your opening hours", rules), { category: "General", priority: "Low" });
    }),
    test_("urgent words raise the priority", () => {
      assertEqual_(classify_("URGENT: password reset", rules).priority, "High");
    }),
    test_("the least busy agent is chosen", () => {
      assertEqual_(assign_("Technical", agents, [ticket("Omar", "Open"), ticket("Omar", "In progress"), ticket("Lena", "Open")]), "Lena");
    }),
    test_("a tie goes to the earlier agent", () => {
      assertEqual_(assign_("Technical", agents, []), "Omar");
    }),
    test_("nobody covers the category", () => {
      assertEqual_(assign_("Legal", agents, []), "");
    }),
    test_("the due time adds the SLA hours", () => {
      const due = dueDate_(new Date(2026, 2, 16, 9), "High");
      assertEqual_(Utilities.formatDate(due, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm"), "2026-03-16 13:00");
    }),
    test_("a short resolution is refused", () => {
      assertThrows_(() => resolveTicket("T-1", "Done"), "at least 10 characters");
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
