/**
 * Tests for gradeStudents(), weightedScore() and letterFor() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const S_HEAD = ["Student ID", "Name", "Assignments", "Quizzes", "Midterm", "Final"];

function runAllTests() {
  const results = [
    test_("weighted grade uses the configured weights", () => {
      assertEqual_(weightedScore({ Assignments: 95, Quizzes: 88, Midterm: 92, Final: 96 }, GRADE_CONFIG.weights), 93.3);
    }),
    test_("letter thresholds", () => {
      assertEqual_([93.3, 86.1, 76.6, 65, 59.5].map(g => letterFor(g, GRADE_CONFIG.letters)), ["A", "B", "C", "D", "F"]);
    }),
    test_("a blank score marks the student incomplete", () => {
      const r = gradeStudents([S_HEAD, ["S1", "Ann", 90, 90, "", 90]], GRADE_CONFIG);
      assertEqual_(r.rows[0], ["S1", "Ann", "", "INC", "Incomplete"]);
    }),
    test_("text and out-of-range scores are flagged", () => {
      const r = gradeStudents([S_HEAD, ["S1", "Ann", 105, 90, 90, 90], ["S2", "Bo", "88", 90, 90, 90]], GRADE_CONFIG);
      assertEqual_(r.stats.invalid, 2);
      assertEqual_(r.rows[1][4], "Check scores");
    }),
    test_("weights that do not add up to 100 are rejected", () => {
      let message = "";
      try { checkWeights({ A: 50, B: 40 }); } catch (e) { message = e.message; }
      assertEqual_(message, "Weights must add up to 100 (now 90).");
    }),
    test_("columns are found by header, in any order", () => {
      assertEqual_(findColumns(["Final", "Name", "Quizzes"], ["Quizzes", "Final"]), { Quizzes: 2, Final: 0 });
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
