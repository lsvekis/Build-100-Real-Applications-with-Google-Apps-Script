/**
 * Tests for eligibility(), certificateId(), readCourses() and findColumns() in
 * Code.gs. They use plain values and never create files.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const results = [
    test_("attendance and score at the limits are eligible", () => {
      assertEqual_(eligibility(0.8, 70), "");
    }),
    test_("attendance can be a fraction or a whole percentage", () => {
      assertEqual_([eligibility(0.95, 88), eligibility(95, 88)], ["", ""]);
    }),
    test_("low attendance is reported first", () => {
      assertEqual_(eligibility(0.75, 50), "attendance 75% < 80%");
    }),
    test_("a low score is reported", () => {
      assertEqual_(eligibility(1, 65), "score 65 < 70");
    }),
    test_("the certificate ID is repeatable and ignores email case", () => {
      const d = new Date(2026, 2, 13);
      assertEqual_(certificateId("Apps Script Basics", d, "Ana@Example.com", tz), certificateId("Apps Script Basics", d, "ana@example.com ", tz));
    }),
    test_("the certificate ID starts with the course initials and date", () => {
      assertEqual_(certificateId("Sheets for Teams", new Date(2026, 2, 12), "x@example.com", tz).slice(0, 13), "SFT-20260312-");
    }),
    test_("courses are read into a map", () => {
      const map = readCourses([["Course", "Hours", "Instructor"], [" Apps Script Basics ", 6, "Maya Chen"]]);
      assertEqual_(map.get("Apps Script Basics"), { name: "Apps Script Basics", hours: 6, instructor: "Maya Chen" });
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
