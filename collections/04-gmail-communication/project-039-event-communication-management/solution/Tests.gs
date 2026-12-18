/**
 * Tests for decide(), fillTemplate(), whenText(), daysBetween() and
 * readTemplates() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const ev = { reminderDays: 2 };
  const row = (status, inv, conf, rem) => ["Ana Silva", "ana@example.com", status, inv || "", conf || "", rem || "", ""];
  const results = [
    test_("a new confirmation gets a confirmation draft", () => {
      assertEqual_(decide(row("Confirmed", "Draft 1"), ev, 10, true).type, "Confirmation");
    }),
    test_("a reminder is due only when the event is close", () => {
      assertEqual_([decide(row("Confirmed", "Draft 1", "Draft 2"), ev, 2, true).type, decide(row("Confirmed", "Draft 1", "Draft 2"), ev, 3, true).type], ["Reminder", ""]);
    }),
    test_("declined and invited people get nothing", () => {
      assertEqual_([decide(row("Declined", "Draft 1"), ev, 2, true).reason, decide(row("Invited", "Draft 1"), ev, 2, true).reason], ["Declined", "Waiting for a reply"]);
    }),
    test_("placeholders are filled and unknown ones stay visible", () => {
      assertEqual_(fillTemplate("Hi {{First Name}}, {{Nope}}", { "First Name": "Ana" }), "Hi Ana, {{Nope}}");
    }),
    test_("today and several days are written in words", () => {
      assertEqual_([whenText(0), whenText(5)], ["today", "in 5 days"]);
    }),
    test_("days are counted on the calendar, across the clock change", () => {
      assertEqual_(daysBetween(new Date(2026, 2, 7, 23, 0), new Date(2026, 2, 9, 0, 30), "America/Toronto"), 2);
    }),
    test_("an unknown placeholder in a template is rejected", () => {
      let message = "";
      try { readTemplates([["Invitation", "Hi", "Room {{Room}}"]]); } catch (e) { message = e.message; }
      assertEqual_(message.indexOf("Invitation uses {{Room}}") >= 0, true);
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
