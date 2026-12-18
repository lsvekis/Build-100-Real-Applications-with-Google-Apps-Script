/**
 * Tests for pageFrom(), pageTitle(), navLinks(), compareSessions() and toSession() in Code.gs.
 * They use plain values only (no web request). Run runAllTests.
 */
function runAllTests() {
  const url = "https://script.google.com/macros/s/EXAMPLE/exec";
  const results = [
    test_("no parameter means the home page", () => {
      assertEqual_([pageFrom(undefined), pageFrom({ parameter: {} })], ["home", "home"]);
    }),
    test_("page names ignore capitals and spaces", () => {
      assertEqual_([pageFrom({ parameter: { page: " Schedule " } }), pageFrom({ parameter: { page: "ABOUT" } })], ["schedule", "about"]);
    }),
    test_("unknown pages are not found, even object properties", () => {
      assertEqual_([pageFrom({ parameter: { page: "admin" } }), pageFrom({ parameter: { page: "constructor" } })], ["notfound", "notfound"]);
    }),
    test_("titles name the page and the app", () => {
      assertEqual_([pageTitle("schedule"), pageTitle("notfound")], ["Schedule · " + APP.title, "Page not found · " + APP.title]);
    }),
    test_("one link per page, the current one marked", () => {
      const links = navLinks("about", url);
      assertEqual_([links.length, links[0].href, links.filter(l => l.current).map(l => l.key)], [3, url + "?page=home", ["about"]]);
    }),
    test_("sessions sort by date, then time", () => {
      const rows = [[new Date(2026, 2, 17), "10:00"], [new Date(2026, 2, 16), "15:30"], [new Date(2026, 2, 17), "09:00"]];
      assertEqual_(rows.slice().sort(compareSessions).map(r => r[1]), ["15:30", "09:00", "10:00"]);
    }),
    test_("a session becomes plain text values", () => {
      const s = toSession([new Date(2026, 2, 17), " 10:00 ", "Design review", "", "Ben"], "America/Toronto");
      assertEqual_(s, { date: "Tue 17 Mar", time: "10:00", session: "Design review", room: "To be confirmed", host: "Ben" });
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
