/**
 * Tests for validateContact(), normalizeTags(), matches(), toItem() and nextId() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const row = ["C-3", "Keiko Tanaka", "keiko.t@example.org", "647 555 0199", "Fabrikam", "client, vip", new Date(2026, 2, 10)];
  const results = [
    test_("a complete form is accepted and tidied", () => {
      const c = validateContact({ name: "  Lee   Chen ", email: " LEE@Example.com ", phone: "+1 (416) 555-0142", tags: "Client, VIP, client" });
      assertEqual_([c.errors, c.value.name, c.value.email, c.value.tags, c.value.id], [[], "Lee Chen", "lee@example.com", "client, vip", ""]);
    }),
    test_("name and email are required", () => {
      assertEqual_(validateContact({}).errors, ["Name is required.", "Email is required."]);
    }),
    test_("emails and phones are checked", () => {
      const e = validateContact({ name: "a", email: "lee@example", phone: "555-12" }).errors;
      assertEqual_(e, ["Email must look like name@example.com.", "Phone must have at least 7 digits and no letters."]);
    }),
    test_("tags are trimmed, lower-cased and unique", () => {
      assertEqual_([normalizeTags(" VIP ,client,, vip"), normalizeTags(undefined)], ["vip, client", ""]);
    }),
    test_("search matches every word in any column, any capitals", () => {
      assertEqual_([matches(row, "keiko"), matches(row, "FABRIKAM vip"), matches(row, "keiko supplier"), matches(row, "")], [true, true, false, true]);
    }),
    test_("items are plain text values", () => {
      const it = toItem(row, "America/Toronto");
      assertEqual_([it.id, it.updated, typeof it.updated], ["C-3", "10 Mar 2026", "string"]);
    }),
    test_("the next ID follows the highest number", () => {
      assertEqual_([nextId(["C-1", "C-4", "C-2"]), nextId(["", "x"])], ["C-5", "C-1"]);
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
