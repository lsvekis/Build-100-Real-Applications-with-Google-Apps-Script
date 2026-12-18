/**
 * Tests for emailOf(), domainOf(), senderCounts(), summarize() and
 * readSettings() in Code.gs. They use plain rows and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  // Thread Data rows: ID, Subject, From, Domain, Received, Weekday, Messages, Unread, Attachments, First Reply (h), Status
  const rows = [
    ["a", "A", "x@one.example", "one.example", "", "Monday", 2, "No", 0, 2, "Answered"],
    ["b", "B", "y@two.example", "two.example", "", "Monday", 1, "Yes", 1, "", "Waiting"],
    ["c", "C", "z@one.example", "one.example", "", "Friday", 3, "No", 0, 5, "Answered"]];
  const S = (extra) => [["Setting", "Value"], ["Query", "label:support"], ["Team Domain", "@Team.example"]].concat(extra || []);
  const results = [
    test_("emailOf takes the address inside < > in lower case", () => {
      assertEqual_(emailOf("Ben Okafor <BEN@Lakeside.example>"), "ben@lakeside.example");
    }),
    test_("domainOf works without a display name", () => {
      assertEqual_(domainOf("george@li.example"), "li.example");
    }),
    test_("senders are sorted by threads, then by name", () => {
      assertEqual_(senderCounts(rows), [["Domain", "Threads"], ["one.example", 2], ["two.example", 1]]);
    }),
    test_("the average first reply uses answered threads only", () => {
      assertEqual_(summarize(rows)[7], ["Average first reply (hours)", 3.5]);
    }),
    test_("the busiest weekday has the most threads", () => {
      assertEqual_(summarize(rows)[8], ["Busiest weekday", "Monday (2)"]);
    }),
    test_("Max Threads is never more than 500", () => {
      assertEqual_(readSettings(S([["Max Threads", 2000]])).maxThreads, 500);
    }),
    test_("the team domain is cleaned", () => {
      assertEqual_(readSettings(S()).teamDomain, "team.example");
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
