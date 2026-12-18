/**
 * Project 11 — Personalized Document Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const DOC_CONFIG = {
  sheet: "Recipients",
  required: ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"],
  templateProperty: "TEMPLATE_ID",
  folderProperty: "OUTPUT_FOLDER_ID",
  namePattern: "Welcome Letter - {{Name}}",
  dateFormat: "MMMM d, yyyy",
  doneStatus: "Created"
};

function generateDocuments() {
  // TODO Step 2: read Recipients, find the columns, open the template and the output folder.
  // TODO Step 3: turn each row into fields and skip rows that are invalid or already created.
  // TODO Step 4: copy the template for each valid row and fill in the placeholders.
  // TODO Step 5: write Status and Document URL back to the sheet.
}

function findColumns(headers, names) {
  // TODO Step 2: return { Name: 0, Email: 1, … } or throw "Missing column in Recipients: …".
  return {};
}

function buildFields(headers, row, tz, today) {
  // TODO Step 3: return { Today: today, Name: "…", "Start Date": "March 23, 2026", … }.
  return {};
}

function validateFields(fields) {
  // TODO Step 3: return "missing name", "invalid email" or "".
  return "";
}

function fillText(text, fields) {
  return String(text).replace(/\{\{([^}]+)\}\}/g, (match, key) => (key in fields ? fields[key] : match));
}

function findPlaceholders(text) {
  const found = String(text).match(/\{\{[^}]+\}\}/g) || [];
  return Array.from(new Set(found));
}

function escapeRegex_(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
