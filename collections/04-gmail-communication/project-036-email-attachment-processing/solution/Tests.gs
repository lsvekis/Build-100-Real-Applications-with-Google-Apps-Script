/**
 * Tests for extensionOf(), matchRule(), saveAsName(), readSettings() and
 * readRules() in Code.gs. They use plain values and never touch Gmail or Drive.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const rules = [
    { extensions: ["pdf"], contains: "invoice", folderId: "f-inv" },
    { extensions: ["pdf", "png"], contains: "", folderId: "f-docs" }
  ];
  const results = [
    test_("the extension is lower case and may be missing", () => {
      assertEqual_([extensionOf("Scan.PDF"), extensionOf("README")], ["pdf", ""]);
    }),
    test_("the first matching rule wins", () => {
      assertEqual_(matchRule("Invoice-12.pdf", "pdf", rules).folderId, "f-inv");
    }),
    test_("an empty Name Contains matches any name of that type", () => {
      assertEqual_(matchRule("photo.png", "png", rules).folderId, "f-docs");
    }),
    test_("a type that no rule lists has no match", () => {
      assertEqual_(matchRule("data.csv", "csv", rules), null);
    }),
    test_("saved names start with the received day", () => {
      assertEqual_(saveAsName(new Date(2026, 2, 12, 23, 30), " Invoice.pdf ", "America/Toronto"), "2026-03-12 Invoice.pdf");
    }),
    test_("settings accept types with dots and turn MB into bytes", () => {
      const s = readSettings([["Search", "has:attachment"], ["Allowed Types", ".PDF, png"], ["Max Size MB", 2]]);
      assertEqual_([s.allowed, s.maxBytes], [["pdf", "png"], 2097152]);
    }),
    test_("a rule without a folder is rejected", () => {
      let message = "";
      try { readRules([["pdf", "invoice", ""]]); } catch (e) { message = e.message; }
      assertEqual_(message, "Attachment Rules row 2: Types and Folder ID are required.");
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
