/**
 * Project 07 — Student Grade and Performance Calculator
 * Calculates a weighted grade, a letter and a performance category for each
 * student, then writes a Grade Report and a Grade Summary for the class.
 * The Scores sheet is never changed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(GRADE_CONFIG.scoresSheet);
  if (!sheet) {
    throw new Error(GRADE_CONFIG.scoresSheet + " sheet not found.");
  }
  const values = sheet.getDataRange().getValues();

  const result = gradeStudents(values, GRADE_CONFIG);
  writeTable_(ss, GRADE_CONFIG.reportSheet, [["Student ID", "Name", "Weighted Grade", "Letter", "Performance"]].concat(result.rows));
  writeTable_(ss, GRADE_CONFIG.summarySheet, [["Metric", "Value"]].concat(result.summary));

  console.log(JSON.stringify(result.stats));
}

/**
 * Pure calculation. values is the Scores table including its header row.
 * Returns { rows, summary, stats }.
 */
function gradeStudents(values, config) {
  checkWeights(config.weights);
  const names = Object.keys(config.weights);
  const cols = findColumns(values[0], names);

  const rows = [];
  const grades = [];
  const letterCounts = {};
  config.letters.forEach(([min, letter]) => { letterCounts[letter] = 0; });
  const stats = { students: 0, graded: 0, incomplete: 0, invalid: 0 };

  for (const row of values.slice(1)) {
    const id = String(row[0]).trim();
    if (!id) continue;
    stats.students++;

    const scores = {};
    names.forEach(name => { scores[name] = row[cols[name]]; });
    const list = names.map(name => scores[name]);

    if (list.some(score => score === "")) {
      stats.incomplete++;
      rows.push([id, row[1], "", "INC", "Incomplete"]);
      continue;
    }
    if (list.some(score => typeof score !== "number" || score < 0 || score > 100)) {
      stats.invalid++;
      rows.push([id, row[1], "", "", "Check scores"]);
      continue;
    }

    const grade = weightedScore(scores, config.weights);
    const letter = letterFor(grade, config.letters);
    stats.graded++;
    grades.push(grade);
    letterCounts[letter]++;
    rows.push([id, row[1], grade, letter, PERFORMANCE[letter]]);
  }

  const average = grades.length ? round1_(grades.reduce((a, b) => a + b, 0) / grades.length) : "";
  stats.average = average;
  const summary = [
    ["Students", stats.students],
    ["Graded", stats.graded],
    ["Class average", average],
    ["Highest", grades.length ? Math.max(...grades) : ""],
    ["Lowest", grades.length ? Math.min(...grades) : ""],
    ["At risk", rows.filter(r => r[4] === "At risk").length],
    ["Incomplete", stats.incomplete],
    ["Check scores", stats.invalid]
  ].concat(config.letters.map(([min, letter]) => ["Letter " + letter, letterCounts[letter]]));

  return { rows, summary, stats };
}

/** Weighted grade out of 100, rounded to one decimal. */
function weightedScore(scores, weights) {
  const total = Object.keys(weights).reduce((sum, name) => sum + scores[name] * weights[name], 0);
  return round1_(total / 100);
}

/** First letter whose minimum the grade reaches. letters must be sorted highest first. */
function letterFor(grade, letters) {
  return letters.find(([min]) => grade >= min)[1];
}

function checkWeights(weights) {
  const total = Object.keys(weights).reduce((sum, name) => sum + weights[name], 0);
  if (total !== 100) {
    throw new Error("Weights must add up to 100 (now " + total + ").");
  }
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

function round1_(n) {
  return Math.round(n * 10) / 10;
}

function writeTable_(ss, name, table) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, table.length, table[0].length).setValues(table);
  sheet.getRange(1, 1, 1, table[0].length).setFontWeight("bold");
}
