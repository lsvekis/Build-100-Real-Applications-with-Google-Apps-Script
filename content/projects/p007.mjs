// Project 07 — Student Grade and Performance Calculator. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-007-student-grade-performance-calculator/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-007-student-grade-performance-calculator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p007 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const MAIN_TAIL = between(SRC, "  const result = gradeStudents(values, GRADE_CONFIG);", "  console.log(JSON.stringify(result.stats));");
const LETTER_BLOCK = between(SRC, "    const grade = weightedScore(scores, config.weights);", "    rows.push([id, row[1], grade, letter, PERFORMANCE[letter]]);");
const LETTER_FN = between(SRC, "/** First letter whose minimum", "  return letters.find(([min]) => grade >= min)[1];\n}");
// Step 4: calculations without writing
const STAGE4 = swap(SRC, MAIN_TAIL, "  const result = gradeStudents(values, GRADE_CONFIG);\n  console.log(JSON.stringify(result.rows));");
// Step 3: weighted grades only
const STAGE3 = swap(swap(STAGE4, LETTER_BLOCK, "    const grade = weightedScore(scores, config.weights);\n    stats.graded++;\n    grades.push(grade);\n    rows.push([id, row[1], grade]);"), LETTER_FN, "");
// Step 2: read and find the columns
const STAGE2 = SRC.slice(0, SRC.indexOf("  const result = gradeStudents(")) + "  const cols = findColumns(values[0], Object.keys(GRADE_CONFIG.weights));\n  console.log((values.length - 1) + \" students; columns \" + JSON.stringify(cols));\n}\n\n" + SRC.slice(SRC.indexOf("function findColumns("));

const HEAD = ["Student ID", "Name", "Assignments", "Quizzes", "Midterm", "Final"];
const SCORES = [HEAD, ["S01", "Ada Lovelace", 95, 88, 92, 96], ["S02", "Ben Ortiz", 78, 85, 70, 74], ["S03", "Chen Wei", 62, 55, 58, 61], ["S04", "Dana Price", 88, 90, 81, 85], ["S05", "Eli Novak", 91, 80, "", 84]];
const REPORT = [["Student ID", "Name", "Weighted Grade", "Letter", "Performance"], ["S01", "Ada Lovelace", 93.3, "A", "Excellent"], ["S02", "Ben Ortiz", 76.6, "C", "On track"], ["S03", "Chen Wei", 59.5, "F", "At risk"], ["S04", "Dana Price", 86.1, "B", "On track"], ["S05", "Eli Novak", "", "INC", "Incomplete"]];
const SUMMARY = [["Metric", "Value"], ["Students", 5], ["Graded", 4], ["Class average", 78.9], ["Highest", 93.3], ["Lowest", 59.5], ["At risk", 1], ["Incomplete", 1], ["Check scores", 0], ["Letter A", 1], ["Letter B", 1], ["Letter C", 1], ["Letter D", 0], ["Letter F", 1]];
const LOG = '{"students":5,"graded":4,"incomplete":1,"invalid":0,"average":78.9}';
const LARGER = SCORES.concat([["S06", "Farah Khan", 100, 95, 98, 99], ["S07", "Gus Lee", 70, 65, 72, 68], ["S08", "Hana Ito", 105, 80, 80, 80], ["", "", "", "", "", ""], ["S09", "Ivan Petrov", 55, 60, "", 50], ["S10", "Jo Smith", 82, "absent", 79, 80]]);
const RANK_FN = `/** Writes graded students from highest to lowest grade with their rank. */
function rankStudents() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const values = ss.getSheetByName(GRADE_CONFIG.scoresSheet).getDataRange().getValues();
  const graded = gradeStudents(values, GRADE_CONFIG).rows
    .filter(row => row[2] !== "")
    .sort((a, b) => b[2] - a[2]);
  const output = [["Rank", "Name", "Grade"]].concat(graded.map((row, i) => [i + 1, row[1], row[2]]));
  writeTable_(ss, "Ranking", output);
}

/** Weighted grade out of 100, rounded to one decimal. */`;

export default {
  number: 7,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 7,
  completeVideoMinutes: 16,
  description: "Calculate a weighted grade for every student from a configurable set of weights, assign letters and performance categories, flag incomplete or invalid scores, and write a grade report plus a class summary.",
  problem: "Teachers and trainers recalculate weighted grades by hand or in fragile formulas: one wrong cell reference, a blank score treated as zero, or weights that quietly add up to 90% changes a student's result.",
  audience: "Teachers, trainers, course coordinators, tutors and anyone who scores people against weighted criteria.",
  value: "The weights and letter thresholds live in one configuration object, columns are found by their header, blank and invalid scores are flagged instead of counted as zero, and the class summary always agrees with the report.",
  preview: "After calculateGrades runs, Grade Report shows Ada 93.3 A Excellent, Ben 76.6 C On track, Chen 59.5 F At risk, Dana 86.1 B On track and Eli INC (missing midterm). Grade Summary shows a class average of 78.9 for the 4 graded students.",
  prerequisites: ["Projects 01 and 04 (reading tables, validation) are helpful."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Keep business rules (weights, letter thresholds) in a configuration object.",
    "Find columns by header name so the sheet's column order can change.",
    "Calculate a weighted average and round it consistently.",
    "Map a number to a category with an ordered threshold list.",
    "Treat blank and invalid scores differently from zero.",
    "Build a summary that is calculated from the same rows as the report.",
  ],
  concepts: {
    js: [
      { name: "Configuration objects", text: "GRADE_CONFIG.weights and GRADE_CONFIG.letters hold the rules; the code never hard-codes 30% or 90." },
      { name: "Object.keys and reduce", text: "Object.keys(weights).reduce(...) sums score × weight for every configured component." },
      { name: "Array.prototype.find", text: "letters.find(([min]) => grade >= min) returns the first band the grade reaches, so the order matters." },
      { name: "Array.prototype.some", text: "list.some(score => score === \"\") detects any missing score in one line." },
      { name: "Spread with Math.max", text: "Math.max(...grades) finds the highest grade in an array." },
      { name: "Validating configuration", text: "checkWeights() throws if the weights do not add up to 100, before any grade is calculated." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Scores and writes Grade Report and Grade Summary." }],
    classes: [{ name: "Range", text: "getValues() reads the scores; setValues() and setFontWeight() write the two tables." }],
    methods: [
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Blank cells come back as \"\" (empty string), not 0, which is how missing scores are detected.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Writes each table in one call.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Range.setFontWeight(fontWeight)", returns: "Range", params: "\"bold\" or \"normal\"", text: "Bolds the header row of each output table.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setFontWeight(String)" },
      { name: "Array.prototype.find()", returns: "element or undefined", params: "test function", text: "Returns the first matching band; letters must be sorted highest first.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find" },
      { name: "Array.prototype.indexOf()", returns: "number", params: "value", text: "Finds a header's column position, or −1 if it is missing.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf" },
    ],
    mistakes: [
      "Treating a blank score as 0: the student looks like they failed when the work is just not graded yet.",
      "Weights that add up to 90 or 110: every grade is off by the same factor and nobody notices.",
      "Sorting letter bands lowest first: find() then returns F for everybody.",
      "Hard-coding column numbers: inserting a column in Scores silently shifts every grade.",
      "Rounding each component before summing instead of rounding the final grade once.",
    ],
    limitations: [
      "Scores are percentages from 0 to 100; points out of another maximum must be converted first.",
      "Every student uses the same weights; dropped lowest quiz or excused work is an extension.",
      "Performance categories are fixed per letter in PERFORMANCE.",
    ],
  },
  requirements: [
    "Read Scores (Student ID, Name and one column per weighted component).",
    "Weights and letter thresholds come from GRADE_CONFIG; weights must add up to 100 or the run stops.",
    "Find each component column by its header; a missing header stops the run with its name.",
    "Weighted grade = Σ score × weight ÷ 100, rounded to one decimal; letter from the first threshold reached.",
    "A blank score gives INC / Incomplete; a text score or one outside 0–100 gives Check scores. Neither counts in the class statistics.",
    "Write Grade Report and Grade Summary (counts, average, highest, lowest, at risk, letter distribution) and log the counts.",
  ],
  entry: "calculateGrades",
  functions: [
    { name: "calculateGrades", label: "Calculate grades and write the report", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupScores", label: "Create the Scores sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, calculateGrades() and the pure gradeStudents()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for weights, letters and invalid scores" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Scores sheet with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Scores",
  outputSheet: "Grade Report",
  datasets: {
    sample: { label: "Sample (5 students)", sheets: { Scores: SCORES } },
    larger: { label: "Larger dataset (10 students, blank row, invalid scores)", sheets: { Scores: LARGER } },
    invalid: { label: "Renamed column (Final Exam)", sheets: { Scores: [["Student ID", "Name", "Assignments", "Quizzes", "Midterm", "Final Exam"]].concat(SCORES.slice(1)) } },
    empty: { label: "Header only", sheets: { Scores: [HEAD] } },
    noScores: { label: "Missing Scores sheet", hidden: true, sheets: { Sheet1: [["Notes"]] } },
  },
  expectedOutputs: [
    { label: "Grade Report sheet", dataset: "sample", run: "calculateGrades", table: REPORT, expect: [{ type: "sheetValues", sheet: "Grade Report", values: REPORT }] },
    { label: "Grade Summary sheet", dataset: "sample", run: "calculateGrades", table: SUMMARY, expect: [{ type: "sheetValues", sheet: "Grade Summary", values: SUMMARY }] },
    { label: "Execution log", dataset: "sample", run: "calculateGrades", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Scores (input)", "Grade Report (generated)", "Grade Summary (generated)"],
    values: [{ key: "GRADE_CONFIG.weights", value: "Assignments 30, Quizzes 20, Midterm 20, Final 30", note: "must add up to 100" }, { key: "GRADE_CONFIG.letters", value: "A 90, B 80, C 70, D 60, F 0", note: "highest first" }, { key: "PERFORMANCE", value: "A Excellent; B, C On track; D, F At risk", note: "category per letter" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read and map columns", kind: "data", highlight: "h1", input: "Scores sheet", output: "values + column positions by header", methods: ["getValues()", "indexOf()"], text: "Columns are found by header, so their order does not matter.", errors: "Missing column in Scores: Final" },
      { id: "check", label: "Check each student", kind: "validate", highlight: "h2", input: "One score row", output: "Incomplete, Check scores or valid", methods: ["some()"], text: "Blank and invalid scores are flagged, never treated as 0.", errors: "Weights must add up to 100" },
      { id: "weight", label: "Weighted grade", kind: "process", highlight: "h3", input: "Four scores + weights", output: "93.3", methods: ["Object.keys()", "reduce()"], text: "Σ score × weight ÷ 100, rounded once.", errors: "Weights not 100 → every grade wrong" },
      { id: "letter", label: "Letter and category", kind: "process", highlight: "h4", input: "Grade + thresholds", output: "A, Excellent", methods: ["find()"], text: "First band reached, highest first.", errors: "Bands in the wrong order → all F" },
      { id: "output", label: "Report and summary", kind: "output", highlight: "h5", input: "Rows and grades", output: "Grade Report and Grade Summary", methods: ["setValues()", "setFontWeight()"], text: "The summary is computed from the same graded rows.", errors: "Average over all students instead of graded ones" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Find columns by header", file: "Code.gs", start: "function findColumns(header, names) {", end: "    cols[name] = index;",
      explain: "findColumns receives the header row and the component names from the weights (Assignments, Quizzes, Midterm, Final). It trims each header and looks up its position with indexOf. If a header is missing it throws \"Missing column in Scores: Final\", naming the column so the user knows exactly what to fix. The result maps each name to its index: {\"Assignments\":2,\"Quizzes\":3,\"Midterm\":4,\"Final\":5}.",
      why: "Teachers insert and reorder columns. Looking columns up by name keeps grades correct when they do.",
      input: "[\"Student ID\", \"Name\", \"Assignments\", \"Quizzes\", \"Midterm\", \"Final\"]", output: "{ Assignments: 2, Quizzes: 3, Midterm: 4, Final: 5 }",
      methods: ["Array.prototype.indexOf()", "String.prototype.trim()"], concepts: ["header lookup", "fail fast"],
      risks: "A header typed as \"Final Exam\" no longer matches; the error says so instead of grading with the wrong column.",
      modify: "Accept aliases, such as \"Final Exam\" for Final, with a small lookup object." },
    { id: "h2", title: "Blank or invalid scores", file: "Code.gs", start: "    if (list.some(score => score === \"\")) {", end: "      rows.push([id, row[1], \"\", \"\", \"Check scores\"]);",
      explain: "getValues() returns \"\" for an empty cell. If any component is blank, the student is marked INC / Incomplete and the loop moves on with continue. Otherwise, any score that is not a number (text such as \"absent\" or '88) or is outside 0–100 marks the row Check scores. Neither kind of row is added to grades, so the class statistics only include students with a full set of valid scores.",
      why: "A missing score is not a zero. Counting it as 0 would give Eli an F for work that has not been graded yet.",
      input: "[\"S05\", \"Eli Novak\", 91, 80, \"\", 84]", output: "[\"S05\", \"Eli Novak\", \"\", \"INC\", \"Incomplete\"]",
      methods: ["Array.prototype.some()", "typeof"], concepts: ["missing vs zero", "validation", "continue"],
      risks: "A score typed with an apostrophe ('88) is text and is flagged, which surprises users (investigation 1).",
      modify: "Treat \"EX\" (excused) as a skipped component and re-weight the remaining ones." },
    { id: "h3", title: "The weighted grade", file: "Code.gs", start: "function weightedScore(scores, weights) {", end: "  return round1_(total / 100);",
      explain: "For each component name, the score is multiplied by its weight in percent and added to the running total. Ada: 95×30 + 88×20 + 92×20 + 96×30 = 9330; ÷ 100 = 93.3. round1_ rounds once, at the end, to one decimal. checkWeights() has already confirmed the weights add up to 100, so dividing by 100 is safe.",
      why: "Weights in whole percentages keep the arithmetic exact and easy to check by hand.",
      input: "{ Assignments: 95, Quizzes: 88, Midterm: 92, Final: 96 }", output: "93.3",
      methods: ["Object.keys()", "Array.prototype.reduce()", "Math.round()"], concepts: ["weighted average", "rounding once"],
      risks: "Rounding to whole numbers instead changes letters near a boundary: 59.5 becomes 60, a D instead of an F (exercise 2).",
      modify: "Add a Participation component: add its column to Scores and its weight to GRADE_CONFIG, keeping the total at 100." },
    { id: "h4", title: "Letter and performance category", file: "Code.gs", start: "function letterFor(grade, letters) {", end: "  return letters.find(([min]) => grade >= min)[1];",
      explain: "letters is [[90, \"A\"], [80, \"B\"], [70, \"C\"], [60, \"D\"], [0, \"F\"]]. find() checks each band from the top and returns the first one whose minimum the grade reaches: 86.1 is not ≥ 90 but is ≥ 80, so B. [1] takes the letter from the pair. PERFORMANCE then maps the letter to a category: B → On track.",
      why: "An ordered list of thresholds replaces a chain of if/else statements and can be edited as data.",
      input: "86.1", output: "\"B\" → \"On track\"",
      methods: ["Array.prototype.find()"], concepts: ["threshold bands", "lookup objects", "destructuring"],
      risks: "If the bands are listed lowest first, every grade reaches 0 first and everybody gets an F (investigation 3).",
      modify: "Add an A+ band: [97, \"A+\"] first, and PERFORMANCE[\"A+\"] = \"Excellent\"." },
    { id: "h5", title: "Class summary from the graded rows", file: "Code.gs", start: "  const average = grades.length", end: "  ].concat(config.letters.map(([min, letter]) => [\"Letter \" + letter, letterCounts[letter]]));",
      explain: "grades holds only the valid, complete grades. The average divides by grades.length (4), not by the number of students (5), and is blank when nobody is graded. Highest and lowest use Math.max/min with the spread operator. At risk is counted from the report rows, and the letter distribution comes from letterCounts, filled in the same loop. Because everything is calculated from one pass, the summary always matches the report.",
      why: "A summary that is recalculated separately can disagree with the report; one source of truth avoids that.",
      input: "grades [93.3, 76.6, 59.5, 86.1]", output: "Class average 78.9, Highest 93.3, Lowest 59.5",
      methods: ["Array.prototype.reduce()", "Math.max()", "Math.min()"], concepts: ["aggregation", "single source of truth"],
      risks: "Dividing by the number of students counts incomplete students as 0 and lowers the average (investigation 2).",
      modify: "Add a Median row: sort a copy of grades and take the middle value." },
  ],
  buildSteps: [
    { title: "Load the scores", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Scores for 5 students; Eli has no midterm score.", expected: "A Scores sheet with 6 rows.", explain: "Notice the blank cell in E6.", checkpoint: { label: "Scores is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Scores", rows: 6 }] } },
    { title: "Read and find the columns", action: "Read Scores and find each weighted column by its header. Click Check Step.", control: "Check Step", code: STAGE2, expected: "5 students; columns {\"Assignments\":2,…,\"Final\":5}. A renamed header stops the run.", explain: "Header lookup survives column changes.", checkpoint: { label: "Columns are found by header", cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "log", includes: '5 students; columns {"Assignments":2,"Quizzes":3,"Midterm":4,"Final":5}' }] }, { dataset: "invalid", run: "calculateGrades", expect: [{ type: "throws", message: "Missing column in Scores: Final" }] }] } },
    { title: "Calculate weighted grades", action: "Check the weights, flag blank or invalid scores and calculate each weighted grade. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Ada 93.3, Ben 76.6, Chen 59.5, Dana 86.1; Eli INC.", explain: "Missing is not zero.", checkpoint: { label: "Weighted grades are correct", cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "log", includes: '["S01","Ada Lovelace",93.3]' }, { type: "log", includes: '["S04","Dana Price",86.1]' }, { type: "log", includes: '["S05","Eli Novak","","INC","Incomplete"]' }] }] } },
    { title: "Add letters and categories", action: "Add letterFor() and the PERFORMANCE category. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Chen 59.5 F At risk; Dana 86.1 B On track.", explain: "Ordered thresholds turn a number into a category.", checkpoint: { label: "Letters and categories are correct", cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "log", includes: '["S03","Chen Wei",59.5,"F","At risk"]' }, { type: "log", includes: '["S04","Dana Price",86.1,"B","On track"]' }] }] } },
    { title: "Write the report and summary", action: "Write Grade Report and Grade Summary. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Both tables match; Scores is unchanged.", explain: "clearContents() makes the run repeatable.", checkpoint: { label: "Report and summary match", cases: [{ dataset: "sample", runs: ["calculateGrades", "calculateGrades"], expect: [{ type: "sheetValues", sheet: "Grade Report", values: REPORT }, { type: "sheetValues", sheet: "Grade Summary", values: SUMMARY }, { type: "unchanged", sheet: "Scores" }] }] } },
  ],
  trace: `function trace(sheets) {
  const S = sheets.Scores || [];
  const W = { Assignments: 30, Quizzes: 20, Midterm: 20, Final: 30 };
  const head = (S[0] || []).map(h => String(h).trim());
  const cols = {}; Object.keys(W).forEach(n => { cols[n] = head.indexOf(n); });
  const steps = [{ label: "Columns by header", detail: JSON.stringify(cols), state: "weights " + JSON.stringify(W) }];
  const grades = [];
  S.slice(1).forEach((r, i) => {
    if (!String(r[0]).trim()) { steps.push({ label: "Row " + (i + 2), detail: "blank ID → skipped", state: "" }); return; }
    const sc = Object.keys(W).map(n => r[cols[n]]);
    let detail;
    if (sc.some(s => s === "")) detail = "blank score → INC";
    else if (sc.some(s => typeof s !== "number" || s < 0 || s > 100)) detail = "invalid score → Check scores";
    else {
      const total = Object.keys(W).reduce((t, n, k) => t + sc[k] * W[n], 0); const g = Math.round(total / 100 * 10) / 10; grades.push(g);
      const letter = [[90, "A"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]].find(([m]) => g >= m)[1];
      detail = Object.keys(W).map((n, k) => sc[k] + "×" + W[n]).join(" + ") + " = " + total + " ÷ 100 = " + g + " → " + letter;
    }
    steps.push({ label: "Row " + (i + 2) + ": " + r[1], detail, state: "graded " + grades.length + (grades.length ? ", average " + Math.round(grades.reduce((a, b) => a + b, 0) / grades.length * 10) / 10 : "") });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Re-weight the final exam", start: "sample", predict: { question: "Change the weights to Assignments 20, Quizzes 20, Midterm 20, Final 40. What is Ada's grade?", choices: ["93.3", "93.4", "94.0", "92.8"], answer: "93.4" }, change: "Edit GRADE_CONFIG.weights.", patches: [{ file: "Code.gs", find: "weights: { Assignments: 30, Quizzes: 20, Midterm: 20, Final: 30 }", replace: "weights: { Assignments: 20, Quizzes: 20, Midterm: 20, Final: 40 }" }], run: "calculateGrades", expected: "Ada 93.4, Ben 76.2, Chen 59.4, Dana 85.8.", expect: [{ type: "cell", sheet: "Grade Report", a1: "C2", value: 93.4 }, { type: "cell", sheet: "Grade Report", a1: "C5", value: 85.8 }], explain: "Weights are data. Changing them changes every grade consistently, as long as they still add up to 100." },
    { id: "e2", title: "Enter a missing score", start: "sample", predict: { question: "Eli's midterm is graded: 85. What letter does Eli get?", choices: ["A", "B", "C", "INC"], answer: "B" }, change: "Set Scores!E6 to 85.", ops: [{ op: "setCell", sheet: "Scores", a1: "E6", value: 85 }], run: "calculateGrades", expected: "Eli 85.5 B On track; 5 graded students.", expect: [{ type: "sheetValues", sheet: "Grade Report", range: "C6:E6", values: [[85.5, "B", "On track"]] }, { type: "log", includes: '"graded":5' }], explain: "Incomplete students join the statistics as soon as their scores are complete." },
    { id: "e3", title: "Move a letter boundary", start: "sample", predict: { question: "Raise the B threshold from 80 to 87. What letter does Dana (86.1) get?", choices: ["A", "B", "C", "D"], answer: "C" }, change: "Edit GRADE_CONFIG.letters: [87, \"B\"].", patches: [{ file: "Code.gs", find: "[80, \"B\"]", replace: "[87, \"B\"]" }], run: "calculateGrades", expected: "Dana C On track; Letter B count 0.", expect: [{ type: "cell", sheet: "Grade Report", a1: "D5", value: "C" }, { type: "cell", sheet: "Grade Summary", a1: "B11", value: 0 }], explain: "Boundaries are policy decisions. Keeping them in configuration makes the policy visible." },
    { id: "e4", title: "Break the weights on purpose", start: "sample", predict: { question: "Lower the Midterm weight to 10 without changing the others. What happens?", choices: ["Grades drop by 10%", "The run stops: Weights must add up to 100 (now 90).", "Nothing changes", "Midterm is ignored"], answer: "The run stops: Weights must add up to 100 (now 90)." }, change: "Edit GRADE_CONFIG.weights: Midterm: 10.", patches: [{ file: "Code.gs", find: "Midterm: 20, Final: 30 }", replace: "Midterm: 10, Final: 30 }" }], run: "calculateGrades", expected: "Exception: Weights must add up to 100 (now 90).", expect: [{ type: "throws", message: "Weights must add up to 100 (now 90)." }, { type: "sheetExists", sheet: "Grade Report", not: true }], explain: "Validating configuration first stops a silent, class-wide error before anything is written." },
    { id: "e5", title: "Improve one score", start: "sample", predict: { question: "Chen retakes the final and scores 75 instead of 61. What letter does Chen get?", choices: ["F", "D", "C", "B"], answer: "D" }, change: "Set Scores!F4 to 75.", ops: [{ op: "setCell", sheet: "Scores", a1: "F4", value: 75 }], run: "calculateGrades", expected: "Chen 63.7 D, still At risk.", expect: [{ type: "sheetValues", sheet: "Grade Report", range: "C4:E4", values: [[63.7, "D", "At risk"]] }], explain: "The final is worth 30%, so 14 extra points add 4.2 to the grade." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the calculator", objective: "Follow the calculation for the sample data.", instructions: "Use the trace and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at Ada's row in Grade Report.", "Which cell in Eli's row is empty?", "Where do the 30, 20, 20, 30 live?"], verify: { answers: [{ q: "What is Ada's weighted grade?", accept: ["93.3"] }, { q: "Why is Eli marked INC?", accept: ["missing midterm", "blank midterm", "midterm is blank", "missing score", "blank score", "no midterm"] }, { q: "Which object holds the weights?", accept: ["GRADE_CONFIG", "GRADE_CONFIG.weights", "weights"] }] }, solution: { text: "93.3; his midterm score is blank; GRADE_CONFIG.weights." }, explanation: "The trace shows the arithmetic for every student." },
    { id: "x2", kind: "modify", title: "Report whole-number grades", objective: "Change a rounding rule and see its effect.", instructions: "The school reports whole numbers. Change weightedScore so the grade is rounded to the nearest whole number.", starter: { dataset: "sample", code: "solution" }, expected: "Ada 93, Chen 60 and now a D.", hints: ["Find the return line in weightedScore.", "Math.round(total / 100).", "Watch what happens to Chen's letter."], verify: { cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "cell", sheet: "Grade Report", a1: "C2", value: 93 }, { type: "sheetValues", sheet: "Grade Report", range: "C4:D4", values: [[60, "D"]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  return round1_(total / 100);", replace: "  return Math.round(total / 100);" }] }, explanation: "Rounding rules change letters near boundaries. Decide them on purpose and write them down." },
    { id: "x3", kind: "build", title: "Show the weakest component", objective: "Add a new output column.", instructions: "Add a Weakest column (F) naming the component with the lowest score for each graded student, blank otherwise.", starter: { dataset: "sample", code: "solution" }, expected: "F1 Weakest; Ada Quizzes, Ben Midterm, Chen Quizzes, Dana Midterm, Eli blank.", hints: ["names.reduce((a, b) => scores[b] < scores[a] ? b : a) finds the lowest.", "Push it as a sixth value for graded rows and \"\" for the other two kinds.", "Add \"Weakest\" to the header row."], verify: { cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "cell", sheet: "Grade Report", a1: "F1", value: "Weakest" }, { type: "cell", sheet: "Grade Report", a1: "F2", value: "Quizzes" }, { type: "cell", sheet: "Grade Report", a1: "F3", value: "Midterm" }, { type: "cell", sheet: "Grade Report", a1: "F6", value: "" }, { type: "cell", sheet: "Grade Summary", a1: "B4", value: 78.9, label: "Summary unchanged" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "      rows.push([id, row[1], \"\", \"INC\", \"Incomplete\"]);", replace: "      rows.push([id, row[1], \"\", \"INC\", \"Incomplete\", \"\"]);" },
      { file: "Code.gs", find: "      rows.push([id, row[1], \"\", \"\", \"Check scores\"]);", replace: "      rows.push([id, row[1], \"\", \"\", \"Check scores\", \"\"]);" },
      { file: "Code.gs", find: "    rows.push([id, row[1], grade, letter, PERFORMANCE[letter]]);", replace: "    const weakest = names.reduce((a, b) => scores[b] < scores[a] ? b : a);\n    rows.push([id, row[1], grade, letter, PERFORMANCE[letter], weakest]);" },
      { file: "Code.gs", find: '"Letter", "Performance"]]', replace: '"Letter", "Performance", "Weakest"]]' },
    ] }, explanation: "Every row must have the same number of columns, including the flagged ones, or setValues() rejects the table." },
    { id: "x4", kind: "test", title: "Test the exact boundary", objective: "Protect the ≥ comparison.", instructions: "Add a test: a grade of exactly 90 is an A and 89.9 is a B. Verify runs your tests on the real code and on a version that uses > instead of ≥.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails.", hints: ["Copy the letter thresholds test.", "assertEqual_([letterFor(90, GRADE_CONFIG.letters), letterFor(89.9, GRADE_CONFIG.letters)], [\"A\", \"B\"]);", "The broken version gives B for 90."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "letters.find(([min]) => grade >= min)", replace: "letters.find(([min]) => grade > min)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken boundary" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("a blank score marks the student incomplete"', replace: "    test_(\"exact boundary is inclusive\", () => {\n      assertEqual_([letterFor(90, GRADE_CONFIG.letters), letterFor(89.9, GRADE_CONFIG.letters)], [\"A\", \"B\"]);\n    }),\n    test_(\"a blank score marks the student incomplete\"" }] }, explanation: "Boundary values are where grading disputes happen. A test pins the rule down." },
    { id: "x5", kind: "extend", title: "Rank the class", objective: "Reuse gradeStudents() for a second view.", instructions: "Add rankStudents(): write Rank | Name | Grade to a Ranking sheet for graded students only, highest grade first.", starter: { dataset: "sample", code: "solution" }, expected: "1 Ada 93.3, 2 Dana 86.1, 3 Ben 76.6, 4 Chen 59.5.", hints: ["gradeStudents(values, GRADE_CONFIG).rows gives the report rows.", "filter(row => row[2] !== \"\") keeps graded students.", "sort((a, b) => b[2] - a[2]) sorts highest first; map((row, i) => [i + 1, …])."], verify: { cases: [{ dataset: "sample", run: "rankStudents", expect: [{ type: "sheetValues", sheet: "Ranking", values: [["Rank", "Name", "Grade"], [1, "Ada Lovelace", 93.3], [2, "Dana Price", 86.1], [3, "Ben Ortiz", 76.6], [4, "Chen Wei", 59.5]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Weighted grade out of 100, rounded to one decimal. */", replace: RANK_FN }] }, explanation: "The pure calculation makes a second report a few lines long, and it always agrees with the first." },
  ],
  investigations: [
    { id: "d1", title: "A strong student flagged as Check scores", scenario: "Dana's report says Check scores, but all four of her scores look normal in the sheet. Nobody changed the code.", start: "sample", ops: [{ op: "setCell", sheet: "Scores", a1: "C5", value: "'88" }], expected: "Dana 86.1 B On track.", actual: "Ran without an error, but Dana shows Check scores and the log says invalid 1.", symptoms: ["Only Dana is affected.", "Scores!C5 looks like 88.", "The cell is left-aligned in a real sheet."], objective: "Find why a valid-looking score is rejected.", hints: ["Which check produces Check scores?", "typeof score !== \"number\"…", "The cell holds the text '88, not the number 88."], cause: { question: "What is the cause?", options: ["88 is out of range", "The score in C5 is stored as text, so typeof score !== \"number\" flags it", "Dana's ID is blank", "The weights changed"], answer: 1 }, verify: { note: "Retype 88 as a number in Scores!C5 (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, run: "calculateGrades", expect: [{ type: "sheetValues", sheet: "Grade Report", range: "C5:E5", values: [[86.1, "B", "On track"]] }] }] }, fix: { ops: [{ op: "setCell", sheet: "Scores", a1: "C5", value: 88 }] }, explanation: "Text that looks like a number is a common import problem. Flagging it is safer than guessing.", prevention: "Add data validation (number between 0 and 100) to the score columns, and check the Check scores count after each import." },
    { id: "d2", title: "The class average is too low", scenario: "The head of department says the class average of 63.1 cannot be right: the four graded students all have grades between 59.5 and 93.3.", start: "sample", patches: [{ file: "Code.gs", find: "grades.reduce((a, b) => a + b, 0) / grades.length", replace: "grades.reduce((a, b) => a + b, 0) / stats.students" }], expected: "Class average 78.9.", actual: "Ran without an error, but Grade Summary shows a class average of 63.1.", symptoms: ["Every student's grade is correct.", "63.1 × 5 = 315.5, the sum of the four grades.", "The average is lower than the lowest-but-one grade."], objective: "Find why the average is wrong.", hints: ["Add the four grades: 315.5.", "315.5 ÷ 4 = 78.9; 315.5 ÷ 5 = 63.1.", "What is the average divided by?"], cause: { question: "What is the cause?", options: ["A grade is wrong", "The average divides by all students, so Eli counts as 0", "Rounding is wrong", "Math.max is used instead of Math.min"], answer: 1 }, verify: { note: "Fix the average line in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "cell", sheet: "Grade Summary", a1: "B4", value: 78.9 }, { type: "log", equals: LOG }] }] }, fix: { solution: true }, explanation: "The incomplete student was excluded from the sum but not from the count. Aggregates must use the same set of rows for both.", prevention: "Keep an expected summary for the sample data, and divide by the length of the array you summed." },
    { id: "d3", title: "Everybody failed", scenario: "After someone tidied up the configuration, every student is shown as F, even Ada with 93.3. The grades themselves are right.", start: "sample", patches: [{ file: "Code.gs", find: "letters: [[90, \"A\"], [80, \"B\"], [70, \"C\"], [60, \"D\"], [0, \"F\"]]", replace: "letters: [[0, \"F\"], [60, \"D\"], [70, \"C\"], [80, \"B\"], [90, \"A\"]]" }], expected: "A, C, F, B and INC.", actual: "Ran without an error, but every graded student has letter F and category At risk.", symptoms: ["Weighted grades are correct.", "All letters are F.", "The letter list in GRADE_CONFIG is now in ascending order."], objective: "Find why the letter lookup always returns F.", hints: ["find() returns the first match.", "Is 93.3 ≥ 0?", "Which band does find() check first now?"], cause: { question: "What is the cause?", options: ["The grades are below 60", "The bands are listed lowest first, and every grade is ≥ 0, so find() always stops at F", "PERFORMANCE is missing A", "letterFor rounds the grade"], answer: 1 }, verify: { note: "Restore the highest-first order in GRADE_CONFIG.letters, then Verify Fix.", cases: [{ dataset: "sample", run: "calculateGrades", expect: [{ type: "sheetValues", sheet: "Grade Report", values: REPORT }] }] }, fix: { patches: [{ file: "Code.gs", find: "letters: [[0, \"F\"], [60, \"D\"], [70, \"C\"], [80, \"B\"], [90, \"A\"]]", replace: "letters: [[90, \"A\"], [80, \"B\"], [70, \"C\"], [60, \"D\"], [0, \"F\"]]" }] }, explanation: "find() depends on order. The comment in the configuration says \"highest first\" for a reason.", prevention: "Sort the bands in code (letters.slice().sort((a, b) => b[0] - a[0])) or test the thresholds, as Tests.gs does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a blank score marked Incomplete instead of counted as 0?", options: ["A blank means not graded yet; 0 would give the student a false failing grade", "Apps Script cannot read blank cells", "Blank cells are text", "It is faster"], answer: 0, explain: "Missing and zero mean different things and lead to different actions.", misconception: "getValues() returns \"\" for blanks, not 0, so the code can tell them apart.", codeRef: "h2", concept: "Missing vs zero" },
    { id: "q2", category: "concept", type: "mc", q: "Why are the weights and letter thresholds kept in GRADE_CONFIG?", options: ["They are policy that changes; keeping them as data makes changes safe and visible", "Apps Script requires it", "Constants run faster", "So they can be hidden"], answer: 0, explain: "A course can change its weighting without anyone editing the calculation.", misconception: "Configuration still needs validation, which is why checkWeights() exists.", codeRef: "h3", concept: "Configuration" },
    { id: "q3", category: "method", type: "mc", q: "What does letters.find(([min]) => grade >= min) return for grade 76.6?", options: ["[70, \"C\"]", "\"C\"", "[60, \"D\"]", "2"], answer: 0, explain: "find() returns the whole matching element, the pair [70, \"C\"]; [1] then takes the letter.", misconception: "find() returns the element, not its index (that is findIndex).", codeRef: "h4", concept: "Array.find" },
    { id: "q4", category: "method", type: "mc", q: "What does header.indexOf(\"Final\") return if the header says \"Final Exam\"?", options: ["−1", "5", "0", "undefined"], answer: 0, explain: "indexOf needs an exact match; −1 means not found, and findColumns throws.", misconception: "indexOf on an array compares whole elements, not substrings.", codeRef: "h1", concept: "Header lookup" },
    { id: "q5", category: "prediction", type: "predict", q: "Scores 80, 80, 80, 80 with weights 30/20/20/30. What is the weighted grade?", answer: "80", accept: ["80", "80.0"], explain: "Equal scores give the same weighted grade, whatever the weights.", misconception: "Weights only matter when scores differ.", codeRef: "h3", concept: "Weighted average" },
    { id: "q6", category: "prediction", type: "predict", q: "How many students are included in the class average for the sample data?", answer: "4", accept: ["4", "four"], explain: "Eli is incomplete and excluded.", misconception: "The average is over graded students, not all students.", codeRef: "h5", concept: "Aggregation" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with \"Weights must add up to 100 (now 110).\" What should you check?", options: ["GRADE_CONFIG.weights: one weight is 10 too high", "The Scores sheet", "The letter thresholds", "The Grade Report sheet"], answer: 0, explain: "checkWeights() sums the configured weights before anything else runs.", misconception: "The scores themselves are not involved in this error.", codeRef: "h3", concept: "Configuration validation" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the summary use the grades array built in the same loop as the report rows?", options: ["One pass means the report and summary can never disagree", "Arrays are faster than sheets", "The summary has no other source", "To save memory"], answer: 0, explain: "Calculating both from the same data keeps one source of truth.", misconception: "Reading Grade Report back to summarize it would work, but adds a dependency on its layout.", codeRef: "h5", concept: "Single source of truth" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the configuration to make Final worth 40% and Assignments 20%: weights: { Assignments: ____, Quizzes: 20, Midterm: 20, Final: 40 }", answer: "20", accept: ["20"], explain: "The total must stay at 100.", misconception: "Changing one weight always means changing another.", codeRef: "h3", concept: "Weights" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could a weighted score with threshold bands be useful?", answer: "Supplier or vendor scoring, job candidate evaluation, project prioritization, risk ratings, customer health scores, grant application reviews.", rubric: ["Names a scoring use outside grades", "Identifies the criteria and their weights", "Identifies the bands or categories"], explain: "Any decision based on several criteria of different importance fits this pattern.", misconception: "The pattern is not specific to education.", codeRef: "h4", concept: "Pattern transfer" },
  ],
  prompts: prompts({
    app: "Grade calculator", focus: "how weights, letter bands and incomplete scores are handled",
    planVars: { COMPONENTS: "Assignments 30%, Quizzes 20%, Midterm 20%, Final 30%" },
    planTask: "I want a Google Apps Script that calculates weighted grades from a Scores sheet with {{COMPONENTS}}, assigns letters and performance categories, flags blank or invalid scores, and writes a report and a class summary.",
    modifyVars: { FEATURES: "Drop each student's lowest quiz; allow EX (excused) to re-weight the remaining components; add a median to the summary" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Fairer grading rules", modifyWhen: "When the course policy is more complex than fixed weights.",
    symptom: "A student with normal-looking scores is flagged Check scores",
    constraints: "Never change the Scores sheet; the sample report and summary must stay identical; no student data leaves the spreadsheet",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected Grade Report", kind: "local", dataset: "sample", run: "calculateGrades", expect: [{ type: "sheetValues", sheet: "Grade Report", values: REPORT }], explain: "Weighted grades, letters and categories." },
    { id: "t2", name: "Grade Summary matches the report", kind: "local", dataset: "sample", run: "calculateGrades", expect: [{ type: "sheetValues", sheet: "Grade Summary", values: SUMMARY }, { type: "log", equals: LOG }], explain: "Counts, average and distribution." },
    { id: "t3", name: "A renamed column stops the run with its name", kind: "local", dataset: "invalid", run: "calculateGrades", expect: [{ type: "throws", message: "Missing column in Scores: Final" }, { type: "sheetExists", sheet: "Grade Report", not: true }], explain: "No grades are written from the wrong columns." },
    { id: "t4", name: "Missing Scores sheet stops with a clear error", kind: "local", dataset: "noScores", run: "calculateGrades", expect: [{ type: "throws", message: "Scores sheet not found." }], explain: "Missing input." },
    { id: "t5", name: "Header only: zero students, blank average", kind: "local", dataset: "empty", run: "calculateGrades", expect: [{ type: "log", equals: '{"students":0,"graded":0,"incomplete":0,"invalid":0,"average":""}' }, { type: "rowCount", sheet: "Grade Report", rows: 1 }], explain: "Boundary condition: no division by zero." },
    { id: "t6", name: "Larger dataset: blank row skipped, invalid scores flagged, inputs unchanged", kind: "local", dataset: "larger", run: "calculateGrades", expect: [{ type: "log", equals: '{"students":10,"graded":6,"incomplete":2,"invalid":2,"average":80.4}' }, { type: "sheetValues", sheet: "Grade Report", range: "A9:E9", values: [["S08", "Hana Ito", "", "", "Check scores"]] }, { type: "unchanged", sheet: "Scores" }], explain: "105 and \"absent\" are flagged; the blank row is ignored." },
    { id: "t7", name: "Running twice gives the same result", kind: "local", dataset: "sample", runs: ["calculateGrades", "calculateGrades"], expect: [{ type: "rowCount", sheet: "Grade Report", rows: 6 }, { type: "rowCount", sheet: "Grade Summary", rows: 14 }], explain: "Repeated execution." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests." },
    { id: "t9", name: "Header rows are bold", kind: "local", dataset: "sample", run: "calculateGrades", expect: [{ type: "format", sheet: "Grade Report", a1: "A1", key: "fontWeight", value: "bold" }, { type: "format", sheet: "Grade Summary", a1: "B1", key: "fontWeight", value: "bold" }], explain: "Presentation." },
    { id: "t10", name: "Setup does not overwrite an existing Scores sheet", kind: "local", dataset: "sample", run: "setupScores", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Scores" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Real Sheets: blank cells and text numbers", kind: "manual", manual: "In a real Google Sheet, run calculateGrades with the sample data and compare with the expected report. Type '88 (with an apostrophe) in a score cell and confirm the student shows Check scores. Delete a score and confirm INC.", explain: "Value parsing is platform behavior." },
  ],
  extension: {
    title: "Drop the lowest quiz and excused work",
    brief: "Store individual quiz scores, drop each student's lowest quiz, and allow EX (excused) for a component so the remaining weights are scaled up.",
    requirements: ["Quiz 1 … Quiz 4 columns replace the single Quizzes column; the Quizzes component is the average of the best three.", "EX in a component removes it and scales the other weights so they still total 100.", "The report shows which quiz was dropped.", "Configuration controls how many quizzes are dropped."],
    acceptance: ["A student with quiz scores 50, 80, 90, 100 gets a Quizzes component of 90.", "A student excused from the Midterm is graded on Assignments, Quizzes and Final scaled to 100%.", "All existing tests still pass or are updated with a reason."],
    hints: ["Collect quiz columns with header.filter(h => /^Quiz \\d+$/.test(h)).", "Sort a copy of the quiz scores and slice off the lowest.", "Scale with weight × 100 ÷ sum of remaining weights."],
  },
  reflection: ["Which grading rule in your course would you move into configuration first?", "How would you explain the difference between INC and F to a student?", "Who should approve a change to the letter thresholds?", "What would you check before sharing a Grade Report with students?", "Where could rounding rules cause a dispute?"],
  reliability: {
    runTwice: "Both output sheets are cleared and rewritten from Scores each run (test t7).",
    missingData: "Missing sheet or column stops the run with its name. Blank scores give INC; text or out-of-range scores give Check scores. No graded students gives a blank average.",
    serviceFails: "Scores is never written. If a run fails after the report and before the summary, run it again.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Grade Report and Grade Summary. Never changes Scores.",
    recovery: "Fix the configuration or the flagged cells and run again.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a Scores sheet and paste the sample CSV into A1, or run setupScores from Setup.gs.",
    run: "calculateGrades",
    verify: "Grade Report shows Ada 93.3 A, Ben 76.6 C, Chen 59.5 F, Dana 86.1 B and Eli INC. Grade Summary shows a class average of 78.9.",
    troubleshoot: [
      { problem: "Exception: Missing column in Scores: …", fix: "The header must match the weight name exactly (Assignments, Quizzes, Midterm, Final), or change GRADE_CONFIG.weights to match your headers." },
      { problem: "Exception: Weights must add up to 100 (now …).", fix: "Adjust GRADE_CONFIG.weights so the numbers total 100." },
      { problem: "A student shows Check scores", fix: "A score is text (typed with an apostrophe or imported) or outside 0–100. Retype it as a number." },
    ],
    reset: "Delete Grade Report and Grade Summary; they are rebuilt on the next run. Scores is never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a grade calculator in Google Apps Script that applies configurable weights, assigns letters and performance categories, flags missing or invalid scores and writes a class summary.",
    objectives: ["Keep grading rules in configuration", "Find columns by header", "Calculate weighted grades and letters", "Summarize only valid grades"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Weighted grades by hand are error-prone.", expected: "The report preview.", action: { tab: "overview" } },
      { title: "Show the scores", show: "Scores sheet.", click: "Data tab → Scores", type: "", highlight: "", explain: "Point out Eli's blank midterm.", expected: "5 students.", action: { tab: "data", sheet: "Scores" } },
      { title: "Configuration", show: "GRADE_CONFIG in the code.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Weights and bands are data.", expected: "Weighted grade highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Header lookup", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Columns by name, not position.", expected: "findColumns highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "Scores.", click: "", type: "", highlight: "", explain: "Ask: what is Ada's grade? (93.3)", expected: "Viewers predict.", action: { tab: "data", sheet: "Scores" } },
      { title: "Missing is not zero", show: "Card 2 and the trace.", click: "Code tab → card 2, Step Through Example", type: "", highlight: "h2", explain: "INC and Check scores.", expected: "The trace shows each calculation.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Letters", show: "Card 4.", click: "Next card", type: "", highlight: "h4", explain: "find() over ordered bands.", expected: "letterFor highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run the calculator", show: "Run tab.", click: "Run Application, Grade Report", type: "", highlight: "", explain: "Report and summary.", expected: "A, C, F, B, INC; average 78.9.", action: { tab: "run", run: "calculateGrades", sheet: "Grade Report" } },
      { title: "Move a boundary", show: "Experiment 3.", click: "Experiments → Move a letter boundary", type: "", highlight: "", explain: "Dana drops to C.", expected: "Dana C.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Fairer grading rules", type: "", highlight: "", explain: "Ask for dropped quizzes and excused work, then verify.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a grade calculator that keeps its rules in configuration, finds columns by header, tells missing scores apart from zeros and writes a report and summary that always agree. Try it with your own course weights.",
    optional: "Reorder the bands lowest first and show everybody getting an F (investigation 3).",
    real: realSteps("Scores", "calculateGrades", "Inspect Grade Report and Grade Summary."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Weighted Grade Calculator with Letter Grades and Class Summary in Google Sheets",
    alt: "Weighted Grades, Letters and Performance Categories with Apps Script",
    thumbnail: "A Grade Report table with weighted grades and letters next to a class summary, text \"Grades you can trust\".",
    chapters: ["Fragile grade formulas", "The Scores sheet", "Configuration", "Find columns by header", "Missing is not zero", "Weighted grade", "Letters with find()", "Class summary", "Debug the average", "Extend with AI"],
  },
  officialReferences: [
    { label: "Range.getValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
    { label: "Range.setFontWeight()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setFontWeight(String)" },
    { label: "Best practices: batch operations", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
  ],
  glossary: [
    ["Weighted grade", "A grade where each component counts according to its weight."],
    ["Weight", "How much a component counts toward the final grade, here in percent."],
    ["Letter band", "A range of grades that maps to one letter, defined by its minimum."],
    ["Performance category", "A plain-language label, such as At risk, derived from the letter."],
    ["Incomplete (INC)", "A student with at least one score not entered yet."],
    ["Header lookup", "Finding a column by its header text instead of its position."],
    ["Configuration object", "A constant that holds rules the code reads, such as weights."],
    ["Class average", "The mean of the graded students' weighted grades."],
  ],
};
