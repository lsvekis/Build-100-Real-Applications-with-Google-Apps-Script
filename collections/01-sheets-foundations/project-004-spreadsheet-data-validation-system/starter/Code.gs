/**
 * Project 04 — Spreadsheet Data Validation System (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: get the Customers sheet, read the headers and stop if a required column is missing.
  // TODO Step 3: call findIssues(), write the Validation Report and log { checked, validRows, issues }.
}

function findIssues(headers, records, rules) {
  const issues = [];
  // TODO Step 3: report missing required values.
  // TODO Step 4: check email format and numbers.
  // TODO Step 5: check categories against the allowed list.
  // TODO Step 6: report duplicate IDs with a Map of IDs already seen.
  return issues;
}
