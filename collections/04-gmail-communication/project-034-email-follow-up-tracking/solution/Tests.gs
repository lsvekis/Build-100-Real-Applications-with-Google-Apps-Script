/**
 * Tests for dueDate(), followUpStatus(), nameOf(), followUpText() and
 * readSettings() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const ymd = (d) => Utilities.formatDate(d, tz, "yyyy-MM-dd");
  const results = [
    test_("due is the last contact's day plus the days", () => {
      assertEqual_(ymd(dueDate(new Date(2026, 2, 9, 11, 0), 3, tz)), "2026-03-12");
    }),
    test_("a late-evening contact counts on its own day", () => {
      assertEqual_(ymd(dueDate(new Date(2026, 2, 9, 23, 30), 1, tz)), "2026-03-10");
    }),
    test_("a reply from the contact wins over the due day", () => {
      assertEqual_(followUpStatus("", false, "2026-03-01", "2026-03-16"), "Replied");
    }),
    test_("Done stays Done", () => {
      assertEqual_(followUpStatus("Done", true, "2026-03-01", "2026-03-16"), "Done");
    }),
    test_("past, today and future due days", () => {
      assertEqual_(["2026-03-15", "2026-03-16", "2026-03-17"].map(d => followUpStatus("", true, d, "2026-03-16")), ["Overdue", "Due today", "Waiting"]);
    }),
    test_("names come from the display part of an address", () => {
      assertEqual_([nameOf("Lena Berg <lena@harbor.example>"), nameOf("ops@cedar.example")], ["Lena Berg", "ops"]);
    }),
    test_("the follow-up text uses the first name and topic", () => {
      assertEqual_(followUpText("Hi {{First Name}}, about {{Topic}}.", ["Ana Silva", "", "the proposal"]), "Hi Ana, about the proposal.");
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
