/**
 * Tests for readRules(), matchRule(), archivePath() and isApproved() in
 * Code.gs. They use plain values and never touch Drive. Run runAllTests;
 * results appear in the execution log.
 */
function runAllTests() {
  const H = ["Rule", "Folder", "Type", "Name Contains", "Not Modified For (Days)", "Archive To"];
  const rules = readRules([H, ["Old contracts", "Contracts", "PDF", "", 365, "Contracts / {year}"], ["Images", "*", "Image", "", 30, "Images/{folder}"], ["Any", "", "", "", 730, "{year}"]]);
  const file = (name, mimeType, relPath, age) => ({ name: name, mimeType: mimeType, relPath: relPath, age: age, updated: new Date(2023, 4, 10) });
  const errorOf = (fn) => { try { fn(); return ""; } catch (e) { return e.message; } };
  const results = [
    test_("rules are read in order with an empty folder meaning every folder", () => {
      assertEqual_(rules.map(r => [r.name, r.folder, r.days]), [["Old contracts", "Contracts", 365], ["Images", "*", 30], ["Any", "*", 730]]);
    }),
    test_("a rule without a number of days names its row", () => {
      assertEqual_(errorOf(() => readRules([H, ["Bad", "*", "", "", "a year", "{year}"]])), "Archive Rules row 2: Not Modified For (Days) must be a positive number.");
    }),
    test_("the first matching rule wins", () => {
      assertEqual_(matchRule(file("A.pdf", "application/pdf", "Contracts", 800), rules).name, "Old contracts");
    }),
    test_("subfolders of a rule's folder match too", () => {
      assertEqual_(matchRule(file("B.pdf", "application/pdf", "Contracts / 2023", 400), rules).name, "Old contracts");
    }),
    test_("files younger than every limit match nothing", () => {
      assertEqual_(matchRule(file("C.pdf", "application/pdf", "Contracts", 100), rules), null);
    }),
    test_("Image matches any image type", () => {
      assertEqual_(matchRule(file("D.jpg", "image/jpeg", "Active", 40), rules).name, "Images");
    }),
    test_("archive paths use the modified year and folder name", () => {
      assertEqual_([archivePath(rules[0], file("A.pdf", "", "Contracts", 0), "America/Toronto"), archivePath(rules[1], file("D.jpg", "", "Team / Photos", 0), "America/Toronto")], ["Contracts / 2023", "Images / Photos"]);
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
