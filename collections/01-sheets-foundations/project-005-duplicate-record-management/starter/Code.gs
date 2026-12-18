/**
 * Project 05 — Duplicate Record Management Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 *
 * @OnlyCurrentDoc
 */
const DEDUPE_CONFIG = {
  sourceSheet: "Contacts",
  reviewSheet: "Duplicate Groups",
  outputSheet: "Deduplicated"
};

function findDuplicates() {
  // TODO Step 2: read Contacts with readContacts_().
  // TODO Step 4: group duplicates and write the Duplicate Groups review sheet with a Keep column.
}

function applyReview() {
  // TODO Step 6: read the review decisions and write the Deduplicated sheet.
}

function duplicateKey(name, email, city) {
  // TODO Step 3: return "email:" + the cleaned email, or "name:" + name + "|" + city when there is no email.
}

function groupDuplicates(headers, records) {
  // TODO Step 4: collect records with the same key in a Map and return groups of 2 or more.
  return [];
}

function rowsToRemove(review, records, width) {
  // TODO Step 6: return a Set of rows marked No; reject groups with no Yes.
  return new Set();
}

function isKeep_(value) {
  return value === true || String(value).trim().toLowerCase() === "yes";
}

function normalize_(value) {
  return String(value).trim().replace(/\s+/g, " ").toLowerCase();
}

function isBlank_(record) {
  return record.every(value => String(value).trim() === "");
}

function readContacts_(ss) {
  const sheet = ss.getSheetByName(DEDUPE_CONFIG.sourceSheet);
  if (!sheet) {
    throw new Error("Contacts sheet not found.");
  }
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  if (!["Name", "Email", "City"].every(h => headers.includes(h))) {
    throw new Error("Contacts needs Name, Email and City columns.");
  }
  return { headers, records: rows.slice(1) };
}

function writeSheet_(ss, name, values) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  return sheet;
}
