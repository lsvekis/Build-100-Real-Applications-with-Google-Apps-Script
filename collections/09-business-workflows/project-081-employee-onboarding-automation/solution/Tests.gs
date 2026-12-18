/**
 * Tests for Code.gs. They use plain values only and never create folders,
 * documents, tasks or drafts. Run runAllTests.
 */
function runAllTests() {
  const start = new Date(2026, 2, 23);
  const row = (name, email, role, startDate) => ["E-1", name, email, role, "Sam Rivera", startDate, true, "", "", "", "", ""];
  const settings = { Company: "Northwind", "HR Contact": "Priya Nair, People Team" };
  const results = [
    test_("a complete row can be onboarded", () => {
      assertEqual_(checkEmployee_(row("Ana Silva", "ana@example.com", "Analyst", start)), "");
    }),
    test_("a missing name is reported first", () => {
      assertEqual_(checkEmployee_(row("", "x", "", "")), "missing name");
    }),
    test_("an email without @ is invalid", () => {
      assertEqual_(checkEmployee_(row("Keiko Sato", "keiko(at)example.com", "Designer", start)), "invalid email");
    }),
    test_("a start date typed as text is refused", () => {
      assertEqual_(checkEmployee_(row("Ben Okafor", "ben@example.com", "Support", "next Monday")), "start date is not a date");
    }),
    test_("due dates count from the start date", () => {
      assertEqual_([dueDate_(start, -3), dueDate_(start, 0), dueDate_(start, 30)], ["2026-03-20T00:00:00.000Z", "2026-03-23T00:00:00.000Z", "2026-04-22T00:00:00.000Z"]);
    }),
    test_("the first name is the first word", () => {
      assertEqual_(firstName_("  Maya   Chen "), "Maya");
    }),
    test_("the welcome email names the day, the role and the pack", () => {
      const body = welcomeBody_(row("Ana Silva", "ana@example.com", "Data Analyst", start), settings, "https://example.com/pack");
      assertEqual_([body.indexOf("Monday 23 March 2026") > 0, body.indexOf("as Data Analyst and work with Sam Rivera") > 0, body.indexOf("https://example.com/pack") > 0], [true, true, true]);
    }),
    test_("the email is signed by the HR contact", () => {
      const body = welcomeBody_(row("Ana Silva", "ana@example.com", "Data Analyst", start), settings, "u");
      assertEqual_(body.slice(-23), "Priya Nair, People Team");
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
