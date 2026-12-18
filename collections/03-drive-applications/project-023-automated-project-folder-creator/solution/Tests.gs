/**
 * Tests for parseTemplates(), buildTree(), validateProject() and folderName()
 * in Code.gs. They use plain values and never touch Drive.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const templates = parseTemplates([["Template", "Path"], ["Standard", "01 Admin"], ["Standard", " 02 Design / Drafts "], ["Marketing", "Briefs"], ["", "ignored"]]);
  const results = [
    test_("template paths are grouped and trimmed", () => {
      assertEqual_(templates.get("Standard"), ["01 Admin", "02 Design/Drafts"]);
    }),
    test_("rows without a template name are ignored", () => {
      assertEqual_(Array.from(templates.keys()), ["Standard", "Marketing"]);
    }),
    test_("parent folders are added before their children", () => {
      assertEqual_(buildTree(["02 Design/Drafts", "01 Admin", "02 Design/Final"]), ["01 Admin", "02 Design", "02 Design/Drafts", "02 Design/Final"]);
    }),
    test_("a path listed twice appears once", () => {
      assertEqual_(buildTree(["A/B", "A/B", "A"]), ["A", "A/B"]);
    }),
    test_("project codes must look like P-123", () => {
      assertEqual_(validateProject("P-10", "Typo", "Standard", templates), "code must look like P-123");
      assertEqual_(validateProject("P-101", "Website", "Standard", templates), "");
    }),
    test_("unknown templates and empty names are reported", () => {
      assertEqual_(validateProject("P-104", "Report", "Unknown", templates), "unknown template Unknown");
      assertEqual_(validateProject("P-105", " ", "Standard", templates), "project name is empty");
    }),
    test_("folder names join code and name and replace slashes", () => {
      assertEqual_(folderName(" P-101 ", "Website / App"), "P-101 Website - App");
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
