/**
 * Project 07 — Student Grade and Performance Calculator (starter)
 * Follow the Build tab. Each TODO matches one build step.
 *
 * @OnlyCurrentDoc
 */
const GRADE_CONFIG = {
  scoresSheet: "Scores",
  reportSheet: "Grade Report",
  summarySheet: "Grade Summary",
  // Column header → weight in percent. The weights must add up to 100.
  weights: { Assignments: 30, Quizzes: 20, Midterm: 20, Final: 30 },
  // Minimum grade for each letter, highest first.
  letters: [[90, "A"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]]
};

const PERFORMANCE = { A: "Excellent", B: "On track", C: "On track", D: "At risk", F: "At risk" };

function calculateGrades() {
  // TODO Step 2: read the Scores sheet and find the weighted columns by header.
  // TODO Step 5: write the Grade Report and Grade Summary sheets.
}

function gradeStudents(values, config) {
  // TODO Step 3: check the weights and calculate each student's weighted grade.
  // TODO Step 4: add letters, performance categories and the class summary.
  return { rows: [], summary: [], stats: {} };
}

function weightedScore(scores, weights) {
  // TODO Step 3: sum score × weight for each component, divide by 100, round to 1 decimal.
}

function letterFor(grade, letters) {
  // TODO Step 4: return the first letter whose minimum the grade reaches.
}

function findColumns(header, names) {
  const clean = header.map(h => String(h).trim());
  const cols = {};
  names.forEach(name => {
    const index = clean.indexOf(name);
    if (index === -1) {
      throw new Error("Missing column in Scores: " + name);
    }
    cols[name] = index;
  });
  return cols;
}
