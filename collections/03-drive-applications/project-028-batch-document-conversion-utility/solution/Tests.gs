/**
 * Tests for conversionPlan() and isApproved() in Code.gs. They use plain
 * values and never touch Drive or the advanced Drive service. Run
 * runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const EXCEL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const results = [
    test_("Word files become Google Docs named without the extension", () => {
      const p = conversionPlan("Proposal.docx", WORD);
      assertEqual_([p.label, p.targetType, p.newName], ["Word", "application/vnd.google-apps.document", "Proposal"]);
    }),
    test_("Excel and CSV files become Google Sheets", () => {
      assertEqual_([conversionPlan("Budget.xlsx", EXCEL).targetLabel, conversionPlan("Prices.csv", "text/csv").targetLabel], ["Google Sheets", "Google Sheets"]);
    }),
    test_("PDF and images are not converted", () => {
      assertEqual_([conversionPlan("Brochure.pdf", "application/pdf"), conversionPlan("Logo.png", "image/png")], [null, null]);
    }),
    test_("only the last extension is removed", () => {
      assertEqual_(conversionPlan("Report v2.final.docx", WORD).newName, "Report v2.final");
    }),
    test_("a name without an extension is kept", () => {
      assertEqual_(conversionPlan("Notes", "text/plain").newName, "Notes");
    }),
    test_("HTML and Rich Text become Google Docs", () => {
      assertEqual_([conversionPlan("a.html", "text/html").targetLabel, conversionPlan("b.rtf", "application/rtf").targetLabel], ["Google Docs", "Google Docs"]);
    }),
    test_("Yes and true count as approval", () => {
      assertEqual_([isApproved(" yes "), isApproved(true), isApproved("no"), isApproved("")], [true, true, false, false]);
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
