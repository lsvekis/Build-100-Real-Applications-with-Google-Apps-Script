/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never fetch anything. Run runAllTests.
 */
function runAllTests() {
  const robots = "User-agent: *\nDisallow: /private/\nAllow: /private/press/\n\nUser-agent: BadBot\nDisallow: /\n";
  const results = [
    test_("only the * group is read", () => {
      assertEqual_(parseRobots(robots), [{ allow: false, path: "/private/" }, { allow: true, path: "/private/press/" }]);
    }),
    test_("the longest rule wins", () => {
      const rules = parseRobots(robots);
      assertEqual_([isAllowed(rules, "/"), isAllowed(rules, "/private/x"), isAllowed(rules, "/private/press/kit")], [true, false, true]);
    }),
    test_("an empty Disallow allows everything", () => {
      assertEqual_(isAllowed(parseRobots("User-agent: *\nDisallow:\n"), "/any"), true);
    }),
    test_("addresses are split into origin and path", () => {
      assertEqual_(readPages([["URL"], ["https://Shop.example.org/a?b=1"], ["www.example.com"]]), [{ url: "https://Shop.example.org/a?b=1", origin: "https://shop.example.org", path: "/a?b=1" }, { url: "www.example.com", error: "Invalid address (use a full https address)" }]);
    }),
    test_("meta tags are read in any attribute order", () => {
      const m = extractMeta("<html lang='fr'><title> A &amp; B </title><meta content=\"Hello\" name=\"Description\"><link href=\"https://x.example/\" rel=\"canonical\"><h1>X</h1><h1 class=\"y\">Y</h1>");
      assertEqual_([m.title, m.description, m.canonical, m.h1Count, m.lang], ["A & B", "Hello", "https://x.example/", 2, "fr"]);
    }),
    test_("issues are described in words", () => {
      assertEqual_(findIssues({ title: "", description: "", h1Count: 2 }), ["No title", "No meta description", "2 H1 headings"]);
    }),
    test_("header names ignore letter case", () => {
      assertEqual_(headerValue({ "content-type": "text/html" }, "Content-Type"), "text/html");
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
