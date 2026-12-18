/**
 * Project 05 — Duplicate Record Management Application
 * Step 1: findDuplicates() groups likely duplicates in Contacts and writes a
 *         Duplicate Groups review sheet with a Keep column (first row = Yes).
 * Step 2: a person reviews the Keep column.
 * Step 3: applyReview() writes a Deduplicated sheet using those decisions.
 * The Contacts sheet is never changed.
 *
 * @OnlyCurrentDoc
 */
const DEDUPE_CONFIG = {
  sourceSheet: "Contacts",
  reviewSheet: "Duplicate Groups",
  outputSheet: "Deduplicated"
};

function findDuplicates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers, records } = readContacts_(ss);
  const groups = groupDuplicates(headers, records);

  const review = [["Group", "Row"].concat(headers, "Keep")];
  groups.forEach((group, g) => {
    group.forEach((match, m) => {
      review.push([g + 1, match.row].concat(match.record, m === 0 ? "Yes" : "No"));
    });
  });
  writeSheet_(ss, DEDUPE_CONFIG.reviewSheet, review);

  const duplicateRows = groups.reduce((sum, group) => sum + group.length - 1, 0);
  console.log(JSON.stringify({ records: records.length, groups: groups.length, duplicateRows }));
}

function applyReview() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers, records } = readContacts_(ss);
  const reviewSheet = ss.getSheetByName(DEDUPE_CONFIG.reviewSheet);
  if (!reviewSheet) {
    throw new Error("Duplicate Groups sheet not found. Run findDuplicates first.");
  }

  const review = reviewSheet.getDataRange().getValues().slice(1);
  const remove = rowsToRemove(review, records, headers.length);
  const kept = records.filter((record, i) => !remove.has(i + 2) && !isBlank_(record));

  writeSheet_(ss, DEDUPE_CONFIG.outputSheet, [headers].concat(kept));
  console.log(JSON.stringify({ kept: kept.length, removed: remove.size }));
}

/**
 * The matching rule. Same email (ignoring case and spaces) is a duplicate;
 * rows without an email match on name + city instead (a composite key).
 */
function duplicateKey(name, email, city) {
  const cleanEmail = String(email).trim().toLowerCase();
  if (cleanEmail) {
    return "email:" + cleanEmail;
  }
  return "name:" + normalize_(name) + "|" + normalize_(city);
}

/** Pure: returns groups of 2+ matching records as [{ row, record, key }, ...]. */
function groupDuplicates(headers, records) {
  const n = headers.indexOf("Name");
  const e = headers.indexOf("Email");
  const c = headers.indexOf("City");
  const byKey = new Map();

  records.forEach((record, i) => {
    if (isBlank_(record)) return;
    const key = duplicateKey(record[n], record[e], record[c]);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({ row: i + 2, record, key });
  });

  return Array.from(byKey.values()).filter(group => group.length > 1);
}

/** Pure: reads the review decisions and returns the Set of rows to remove. */
function rowsToRemove(review, records, width) {
  const keptPerGroup = new Map();
  const remove = new Set();

  review.forEach(line => {
    const group = line[0];
    const row = line[1];
    const current = records[row - 2];
    if (!current || JSON.stringify(current.slice(0, width)) !== JSON.stringify(line.slice(2, 2 + width))) {
      throw new Error("Review is out of date: row " + row + " has changed. Run findDuplicates again.");
    }
    if (!keptPerGroup.has(group)) keptPerGroup.set(group, 0);
    if (isKeep_(line[line.length - 1])) keptPerGroup.set(group, keptPerGroup.get(group) + 1);
    else remove.add(row);
  });

  keptPerGroup.forEach((count, group) => {
    if (count === 0) throw new Error("Group " + group + " has no row marked Keep = Yes.");
  });
  return remove;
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
