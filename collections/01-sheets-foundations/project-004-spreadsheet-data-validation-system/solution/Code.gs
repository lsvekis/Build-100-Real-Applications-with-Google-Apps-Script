/**
 * Project 04 — Spreadsheet Data Validation System
 * Checks the Customers sheet for missing required values, invalid emails,
 * bad numbers, inconsistent or unknown categories and duplicate IDs,
 * and writes one row per problem to a Validation Report sheet.
 * The Customers sheet is never changed.
 *
 * @OnlyCurrentDoc
 */
const VALIDATION_RULES = {
  sheet: "Customers",
  reportSheet: "Validation Report",
  required: ["ID", "Name", "Email"],
  emailField: "Email",
  numberFields: { Amount: { min: 0 } },
  categoryField: "Category",
  categories: ["Retail", "Wholesale", "Online"],
  uniqueField: "ID"
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(VALIDATION_RULES.sheet);

  if (!sheet) {
    throw new Error("Customers sheet not found.");
  }

  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const missingColumns = VALIDATION_RULES.required.filter(name => !headers.includes(name));
  if (missingColumns.length) {
    throw new Error("Missing columns: " + missingColumns.join(", "));
  }

  const records = rows.slice(1);
  const issues = findIssues(headers, records, VALIDATION_RULES);

  const report = [["Row", "Field", "Value", "Problem"]].concat(issues.map(i => [i.row, i.field, i.value, i.problem]));
  const output = ss.getSheetByName(VALIDATION_RULES.reportSheet) || ss.insertSheet(VALIDATION_RULES.reportSheet);
  output.clearContents();
  output.getRange(1, 1, report.length, 4).setValues(report);

  const badRows = new Set(issues.map(i => i.row)).size;
  console.log(JSON.stringify({ checked: records.length, validRows: records.length - badRows, issues: issues.length }));
}

/**
 * Pure validation: returns a list of { row, field, value, problem }.
 * row is the spreadsheet row number (the header is row 1).
 */
function findIssues(headers, records, rules) {
  const col = name => headers.indexOf(name);
  const issues = [];
  const seen = new Map();

  records.forEach((record, index) => {
    const row = index + 2;
    const add = (field, problem) => issues.push({ row, field, value: record[col(field)], problem });

    // Required values
    rules.required.forEach(field => {
      if (String(record[col(field)]).trim() === "") add(field, "Required value is missing");
    });

    // Email format
    const email = String(record[col(rules.emailField)]).trim();
    if (email && !EMAIL_PATTERN.test(email)) add(rules.emailField, "Not a valid email address");

    // Numbers
    Object.keys(rules.numberFields).forEach(field => {
      const value = record[col(field)];
      if (value === "") return;
      if (typeof value !== "number") add(field, "Not a number");
      else if (value < rules.numberFields[field].min) add(field, "Below minimum " + rules.numberFields[field].min);
    });

    // Categories
    const category = String(record[col(rules.categoryField)]).trim();
    if (category && !rules.categories.includes(category)) {
      const match = rules.categories.find(c => c.toLowerCase() === category.toLowerCase());
      add(rules.categoryField, match ? "Inconsistent category: use " + match : "Unknown category");
    }

    // Duplicate IDs
    const id = String(record[col(rules.uniqueField)]).trim();
    if (id) {
      if (seen.has(id)) add(rules.uniqueField, "Duplicate of row " + seen.get(id));
      else seen.set(id, row);
    }
  });

  return issues;
}
