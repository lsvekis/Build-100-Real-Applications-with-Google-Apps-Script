// Project 05 — Duplicate Record Management Application. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-005-duplicate-record-management/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-005-duplicate-record-management/solution/Code.gs", import.meta.url), "utf8");
const cut = (from, to) => { const i = SRC.indexOf(from), j = to ? SRC.indexOf(to, i) : SRC.length; if (i < 0 || j < 0) throw new Error("p005 cut missing: " + from); return SRC.slice(i, j); };
const HEAD = SRC.slice(0, SRC.indexOf("function findDuplicates()"));
const TAIL = cut("function isKeep_(value)");
const FIND = cut("function findDuplicates()", "function applyReview()");
const APPLY = cut("function applyReview()", "/**\n * The matching rule.");
const KEY = cut("/**\n * The matching rule.", "/** Pure: returns groups");
const GROUP = cut("/** Pure: returns groups", "/** Pure: reads the review");
const REMOVE = cut("/** Pure: reads the review", "function isKeep_(value)");
const SIMPLE_REMOVE = `/** Pure: returns the Set of rows marked No. */
function rowsToRemove(review, records, width) {
  const remove = new Set();
  review.forEach(line => {
    if (!isKeep_(line[line.length - 1])) remove.add(line[1]);
  });
  return remove;
}

`;
const STAGE2 = HEAD + `function findDuplicates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers, records } = readContacts_(ss);
  console.log(records.length + " records");
}

` + TAIL;
const STAGE3 = HEAD + `function findDuplicates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers, records } = readContacts_(ss);
  const n = headers.indexOf("Name"), e = headers.indexOf("Email"), c = headers.indexOf("City");
  console.log(JSON.stringify(records.map(r => duplicateKey(r[n], r[e], r[c]))));
}

` + KEY + TAIL;
const STAGE4 = HEAD + FIND + KEY + GROUP + TAIL;
const STAGE5 = HEAD + FIND + APPLY + KEY + GROUP + SIMPLE_REMOVE + TAIL;
void REMOVE;

const CONTACTS = [["Name", "Email", "City"], ["Ada Lovelace", "ada@example.com", "London"], ["Grace Hopper", "grace@example.com", "New York"], ["ada lovelace", " ADA@example.com ", "London"], ["Linus Torvalds", "", "Helsinki"], ["Margaret Hamilton", "margaret@example.com", "Boston"], ["linus  torvalds", "", "helsinki"], ["A. Lovelace", "ada@example.com", "Paris"]];
const REVIEW = [["Group", "Row", "Name", "Email", "City", "Keep"], [1, 2, "Ada Lovelace", "ada@example.com", "London", "Yes"], [1, 4, "ada lovelace", " ADA@example.com ", "London", "No"], [1, 8, "A. Lovelace", "ada@example.com", "Paris", "No"], [2, 5, "Linus Torvalds", "", "Helsinki", "Yes"], [2, 7, "linus  torvalds", "", "helsinki", "No"]];
const DEDUPED = [["Name", "Email", "City"], ["Ada Lovelace", "ada@example.com", "London"], ["Grace Hopper", "grace@example.com", "New York"], ["Linus Torvalds", "", "Helsinki"], ["Margaret Hamilton", "margaret@example.com", "Boston"]];
const FIND_LOG = '{"records":7,"groups":2,"duplicateRows":3}';
const APPLY_LOG = '{"kept":4,"removed":3}';
const LARGER = CONTACTS.concat([["Alan Turing", "alan@example.com", "Manchester"], ["", "", ""], ["Grace Hopper", "GRACE@example.com", "NYC"], ["Alan Turing", "", "Manchester"], ["Katherine Johnson", "katherine@example.com", "Hampton"], ["katherine johnson", "KATHERINE@EXAMPLE.COM", "Hampton"]]);
const EXPORT_FN = `/** Writes the rows that applyReview removes to an audit sheet, with the row each one duplicates. */
function exportRemovedRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers } = readContacts_(ss);
  const reviewSheet = ss.getSheetByName(DEDUPE_CONFIG.reviewSheet);
  if (!reviewSheet) {
    throw new Error("Duplicate Groups sheet not found. Run findDuplicates first.");
  }
  const review = reviewSheet.getDataRange().getValues().slice(1);
  const keptRow = new Map();
  review.forEach(line => {
    if (isKeep_(line[line.length - 1]) && !keptRow.has(line[0])) keptRow.set(line[0], line[1]);
  });
  const out = [["Row"].concat(headers, "Kept Row")];
  review.forEach(line => {
    if (!isKeep_(line[line.length - 1])) out.push([line[1]].concat(line.slice(2, 2 + headers.length), keptRow.get(line[0])));
  });
  writeSheet_(ss, "Removed Duplicates", out);
}

function isKeep_(value) {`;

export default {
  number: 5,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 7,
  completeVideoMinutes: 16,
  description: "Find likely duplicate contacts with a normalized composite key, group them for a person to review in a Keep column, and then build a deduplicated copy from those decisions, refusing to act on a stale or incomplete review.",
  problem: "The same customer appears three times: once typed carefully, once in lower case with stray spaces, once with an abbreviated name. Deleting duplicates by hand risks removing the wrong record, and an automatic delete can merge people who only share a name.",
  audience: "CRM and membership administrators, event organizers, sales operations and anyone merging lists from several sources.",
  value: "Matching is consistent and explainable, a person stays in control of what is removed, and the original list is never touched, so mistakes are cheap to undo.",
  preview: "findDuplicates writes 2 groups to Duplicate Groups: Ada Lovelace's three rows (matched by email) and Linus Torvalds' two rows (matched by name and city), with the first row of each marked Keep = Yes. applyReview then writes Deduplicated with 4 contacts and logs {\"kept\":4,\"removed\":3}.",
  prerequisites: ["Projects 02 and 04 (normalizing text, Maps) are helpful."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Normalize values (trim, collapse spaces, lower-case) before comparing them.",
    "Build a composite key: email when present, otherwise name + city.",
    "Group records by key with a Map of arrays and keep only groups of two or more.",
    "Separate detection from action with a human review step (a Keep column).",
    "Use a Set of row numbers to filter records.",
    "Refuse to act on a review that is out of date or keeps nothing in a group.",
    "Keep the original data and write the result to a new sheet.",
  ],
  concepts: {
    js: [
      { name: "Composite keys", text: "\"name:linus torvalds|helsinki\" combines two normalized fields into one string so records can be compared in a Map." },
      { name: "Map of arrays", text: "byKey.get(key).push(...) collects every record that shares a key." },
      { name: "Set", text: "remove is a Set of row numbers; remove.has(row) is a fast membership test." },
      { name: "Destructuring return values", text: "const { headers, records } = readContacts_(ss) unpacks an object returned by a helper." },
      { name: "Array.reduce()", text: "Adds up group.length − 1 across groups to count rows that would be removed." },
      { name: "JSON.stringify for comparison", text: "Comparing two rows as JSON strings is a simple way to check every value matches." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Contacts, writes and reads Duplicate Groups, writes Deduplicated." }],
    classes: [{ name: "Sheet", text: "Contacts (input, never changed), Duplicate Groups (review, edited by a person), Deduplicated (output)." }],
    methods: [
      { name: "Map.prototype.get / set / values", returns: "value / Map / iterator", params: "key", text: "Group records by key; Array.from(byKey.values()) lists the groups.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" },
      { name: "Set.prototype.add / has", returns: "Set / boolean", params: "value", text: "Track the rows to remove.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set" },
      { name: "Array.prototype.reduce()", returns: "accumulated value", params: "callback, initial value", text: "Totals duplicate rows across groups.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Reads both Contacts and the reviewed Duplicate Groups. Checkboxes come back as true/false.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Writes the review and the deduplicated list.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Comparing raw values: \" ADA@example.com \" and \"ada@example.com\" are different strings until normalized.",
      "Matching on name alone: two different people can share a name.",
      "Deleting duplicates automatically, without a review, and without keeping the original.",
      "Applying an old review after the source was sorted or edited, which removes the wrong rows.",
      "Off-by-one row numbers: array index 0 is spreadsheet row 2 when row 1 is the header.",
    ],
    limitations: [
      "A record with an email and a record without one never match, even if the name and city are the same (Alan Turing in the larger dataset). Fuzzy and cross-key matching are left as an extension.",
      "Matching is exact after normalization: \"A. Lovelace\" only matches Ada because the email is the same.",
      "applyReview does not merge fields (for example taking the email from a removed row); it keeps whole rows.",
    ],
  },
  requirements: [
    "Read Contacts with Name, Email, City headers; stop with a clear message if the sheet or a column is missing.",
    "Match records on normalized email; when email is blank, on normalized name + city.",
    "Write Duplicate Groups: Group, Row, the original values and Keep (Yes for the first row of each group, No for the rest).",
    "applyReview writes Deduplicated with all records except rows marked No, in their original order, skipping blank rows.",
    "applyReview stops if the review sheet is missing, if a group keeps no rows, or if a reviewed row no longer matches Contacts.",
    "Never change Contacts.",
  ],
  entry: "findDuplicates",
  functions: [
    { name: "findDuplicates", label: "Step 1: find and group duplicates", file: "Code.gs" },
    { name: "applyReview", label: "Step 3: apply the reviewed Keep decisions", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupContacts", label: "Create the Contacts sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "findDuplicates(), applyReview(), the matching rule and the pure grouping and review functions" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the key, the grouping and the review rules" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Contacts with sample duplicates" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Contacts",
  outputSheet: "Duplicate Groups",
  datasets: {
    sample: { label: "Sample contacts (7 rows, 2 duplicate groups)", sheets: { Contacts: CONTACTS } },
    reviewed: { label: "Contacts with the review sheet already created", sheets: { Contacts: CONTACTS, "Duplicate Groups": REVIEW } },
    larger: { label: "Larger dataset (13 rows, 4 groups)", sheets: { Contacts: LARGER } },
    noDupes: { label: "No duplicates", sheets: { Contacts: [CONTACTS[0], CONTACTS[1], CONTACTS[2], CONTACTS[5]] } },
    invalid: { label: "Missing City column", hidden: true, sheets: { Contacts: [["Name", "Email"], ["Ada", "ada@example.com"]] } },
    noContacts: { label: "Missing Contacts sheet", hidden: true, sheets: { People: [["Name"], ["Ada"]] } },
  },
  expectedOutputs: [
    { label: "Duplicate Groups review sheet", dataset: "sample", run: "findDuplicates", table: REVIEW, expect: [{ type: "sheetValues", sheet: "Duplicate Groups", values: REVIEW }] },
    { label: "findDuplicates log", dataset: "sample", run: "findDuplicates", text: FIND_LOG, expect: [{ type: "log", equals: FIND_LOG }] },
    { label: "Deduplicated after applyReview (with the default decisions)", dataset: "reviewed", run: "applyReview", table: DEDUPED, expect: [{ type: "sheetValues", sheet: "Deduplicated", values: DEDUPED }] },
  ],
  config: {
    sheets: ["Contacts (input, never changed)", "Duplicate Groups (review: edit the Keep column)", "Deduplicated (output of applyReview)"],
    values: [{ key: "Matching rule", value: "Email, else Name + City", note: "duplicateKey()" }, { key: "Default decision", value: "Keep the first row of each group", note: "findDuplicates()" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read Contacts", kind: "data", highlight: "h1", input: "Contacts sheet", output: "headers + 7 records", methods: ["getSheetByName()", "getValues()"], text: "readContacts_ checks the sheet and the three columns.", errors: "Missing sheet or column → clear Error" },
      { id: "key", label: "Matching key", kind: "process", highlight: "h2", input: "Name, Email, City", output: "email:ada@example.com or name:linus torvalds|helsinki", methods: ["trim()", "toLowerCase()", "replace()"], text: "Normalized email, else a composite of name and city.", errors: "Unnormalized values never match" },
      { id: "group", label: "Group", kind: "process", highlight: "h3", input: "Keys", output: "2 groups: rows 2,4,8 and 5,7", methods: ["Map", "filter()"], text: "Records with the same key are collected; singletons are dropped.", errors: "Blank rows are skipped" },
      { id: "review", label: "Human review", kind: "validate", highlight: "h4", input: "Duplicate Groups with Keep", output: "Decisions per row", methods: ["setValues()"], text: "A person changes Yes/No; nothing is removed yet.", errors: "—" },
      { id: "check", label: "Check the review", kind: "validate", highlight: "h5", input: "Review rows + current Contacts", output: "Set of rows to remove", methods: ["Set", "JSON.stringify()"], text: "Stale rows and groups without a Yes stop the run.", errors: "Review is out of date / Group N has no row marked Keep = Yes" },
      { id: "output", label: "Deduplicated", kind: "output", highlight: "h6", input: "Records minus removed rows", output: "Deduplicated 5×3", methods: ["filter()", "setValues()"], text: "Kept records in their original order.", errors: "Contacts is never changed" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Read and check the source", file: "Code.gs", start: "function readContacts_(ss) {", end: "return { headers, records: rows.slice(1) };",
      explain: "readContacts_ is shared by both steps. It gets Contacts (or throws Contacts sheet not found.), reads all values, trims the headers and checks that Name, Email and City are all present with every(). It returns an object with headers and records, which the callers unpack with const { headers, records } = readContacts_(ss).",
      why: "Both functions need the same checked input; one helper keeps them consistent.",
      input: "Contacts!A1:C8", output: "{ headers: [\"Name\",\"Email\",\"City\"], records: 7 rows }",
      methods: ["Spreadsheet.getSheetByName()", "Range.getValues()", "Array.prototype.every()"], concepts: ["helper functions", "destructuring", "structural checks"],
      risks: "Column order is free, but names must match exactly.",
      modify: "Accept \"E-mail\" as an alias by mapping header names before the check." },
    { id: "h2", title: "The matching rule: a normalized composite key", file: "Code.gs", start: "function duplicateKey(name, email, city) {", end: "return \"name:\" + normalize_(name)",
      explain: "The email is trimmed and lower-cased, so \" ADA@example.com \" becomes ada@example.com. If there is an email, the key is \"email:\" plus that value. If not, the key combines the normalized name and city: \"name:linus torvalds|helsinki\". The prefixes stop an email from ever colliding with a name key, and | separates the two parts.",
      why: "Everything about matching lives in one small function you can read, test and change.",
      input: "(\"linus  torvalds\", \"\", \"helsinki\")", output: "\"name:linus torvalds|helsinki\"",
      methods: ["String.prototype.trim()", "String.prototype.toLowerCase()"], concepts: ["normalization", "composite keys", "string keys"],
      risks: "A rule that is too loose (name only) merges different people; too strict (raw text) misses obvious duplicates.",
      modify: "Match on name only: return \"name:\" + normalize_(name); (see experiment 3 for the effect)." },
    { id: "h3", title: "Group records with a Map of arrays", file: "Code.gs", start: "const byKey = new Map();", end: "return Array.from(byKey.values()).filter(group => group.length > 1);",
      explain: "For each non-blank record, the key is computed and the record (with its sheet row number i + 2 and its key) is pushed onto the array for that key, creating the array the first time. After the loop, Array.from(byKey.values()) gives every group and filter() keeps only those with more than one record: [[rows 2, 4, 8], [rows 5, 7]].",
      why: "A Map groups in one pass, no matter how many records there are.",
      input: "7 records", output: "[[{row:2…},{row:4…},{row:8…}], [{row:5…},{row:7…}]]",
      methods: ["Map.prototype.has()", "Map.prototype.get()", "Map.prototype.set()", "Array.from()", "Array.prototype.filter()"], concepts: ["grouping", "row numbers"],
      risks: "Row numbers are i + 2 because index 0 is sheet row 2. Getting this wrong removes the wrong rows later.",
      modify: "Also return singletons in a separate list to report unique records." },
    { id: "h4", title: "Write the review sheet", file: "Code.gs", start: "const review = [[\"Group\", \"Row\"].concat(headers, \"Keep\")];", end: "writeSheet_(ss, DEDUPE_CONFIG.reviewSheet, review);",
      explain: "Each group gets a number (g + 1). Each match becomes a row: group number, original sheet row, the original values exactly as they are in Contacts, and Keep: Yes for the first match, No for the others. The reviewer can change any Keep value before running applyReview.",
      why: "Detection and deletion are separate. A person sees the evidence and decides; the script only suggests.",
      input: "2 groups", output: "Duplicate Groups A1:F6",
      methods: ["Array.prototype.forEach()", "Array.prototype.concat()", "Range.setValues()"], concepts: ["human in the loop", "audit trail"],
      risks: "Running findDuplicates again overwrites any decisions already typed into the review.",
      modify: "Default to the last row of each group: m === group.length - 1 ? \"Yes\" : \"No\"." },
    { id: "h5", title: "Check the review before acting", file: "Code.gs", start: "review.forEach(line => {", end: "return remove;",
      explain: "For every review line, the row it refers to is looked up in the current Contacts. If that row's values no longer match what was reviewed (because someone sorted, inserted or edited rows), the run stops with Review is out of date. Keep values of Yes (or a ticked checkbox, true) are counted per group; others are added to the remove Set. Finally, any group with zero kept rows stops the run.",
      why: "The most dangerous bug in deduplication is removing the wrong record. Refusing to act on a stale or incomplete review prevents it.",
      input: "5 review lines + 7 records", output: "remove = Set {4, 8, 7}",
      methods: ["JSON.stringify()", "Set.prototype.add()", "Map.prototype.forEach()"], concepts: ["defensive checks", "stale data", "invariants"],
      risks: "Comparing only one field would miss many changes; the whole row is compared.",
      modify: "Allow removing a whole group on purpose by adding a Remove all option to Keep." },
    { id: "h6", title: "Write the deduplicated list", file: "Code.gs", start: "const kept = records.filter((record, i) => !remove.has(i + 2) && !isBlank_(record));", end: "console.log(JSON.stringify({ kept: kept.length, removed: remove.size }));",
      explain: "filter() keeps each record whose sheet row (i + 2) is not in the remove Set and that is not blank, preserving the original order. The header row is put back in front and the result is written to Deduplicated. The log shows {\"kept\":4,\"removed\":3}.",
      why: "The original list stays intact; the deduplicated copy can be compared, checked and thrown away if needed.",
      input: "7 records, remove {4, 8, 7}", output: "Deduplicated A1:C5; log {\"kept\":4,\"removed\":3}",
      methods: ["Array.prototype.filter()", "Set.prototype.has()", "Range.setValues()"], concepts: ["non-destructive output", "index to row mapping"],
      risks: "Using i + 1 instead of i + 2 shifts every decision by one row (investigation 3).",
      modify: "Add a Source Row column so each kept record shows where it came from." },
  ],
  buildSteps: [
    { title: "Load the contacts", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Contacts with 7 rows: Ada three times, Linus twice.", expected: "Contacts shows a header and 7 rows.", explain: "Spot the duplicates by eye first.", checkpoint: { label: "Contacts has 7 records", noCode: true, expect: [{ type: "rowCount", sheet: "Contacts", rows: 8 }] } },
    { title: "Read the contacts", action: "Use readContacts_() in findDuplicates and log the record count. Click Check Step.", control: "Check Step", code: STAGE2, expected: "The log shows 7 records; without Contacts the run stops with a clear message.", explain: "One checked helper feeds both steps.", checkpoint: { label: "Reads 7 records", cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "log", includes: "7 records" }] }, { dataset: "noContacts", run: "findDuplicates", expect: [{ type: "throws", message: "Contacts sheet not found." }] }] } },
    { title: "Write the matching rule", action: "Implement duplicateKey() and log every record's key. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Rows 2, 4 and 8 share email:ada@example.com; rows 5 and 7 share name:linus torvalds|helsinki.", explain: "Normalization makes equal values compare equal.", checkpoint: { label: "Keys are normalized", cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "log", includes: '["email:ada@example.com","email:grace@example.com","email:ada@example.com","name:linus torvalds|helsinki","email:margaret@example.com","name:linus torvalds|helsinki","email:ada@example.com"]' }] }] } },
    { title: "Group and write the review", action: "Implement groupDuplicates() and write Duplicate Groups with a Keep column. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Duplicate Groups shows 2 groups with the first row of each marked Yes.", explain: "Nothing is removed yet.", checkpoint: { label: "Review sheet matches", cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "sheetValues", sheet: "Duplicate Groups", values: REVIEW }, { type: "log", equals: FIND_LOG }] }] } },
    { title: "Apply the review", action: "Write applyReview() and a simple rowsToRemove() that removes rows marked No. Click Check Step (it runs both steps).", control: "Check Step", code: STAGE5, expected: "Deduplicated has 4 contacts.", explain: "The Set of rows drives the filter.", checkpoint: { label: "Deduplicated matches", cases: [{ dataset: "sample", runs: ["findDuplicates", "applyReview"], expect: [{ type: "sheetValues", sheet: "Deduplicated", values: DEDUPED }] }] } },
    { title: "Protect against bad reviews", action: "Make rowsToRemove() reject stale rows and groups with no Yes. Click Check Step.", control: "Check Step", code: "@solution", expected: "A group with every row marked No stops with a clear message; Contacts is unchanged.", explain: "Never act on a review you cannot trust.", checkpoint: { label: "Bad reviews are refused", cases: [{ dataset: "reviewed", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F2", value: "No" }], run: "applyReview", expect: [{ type: "throws", message: "Group 1 has no row marked Keep = Yes." }, { type: "unchanged", sheet: "Contacts" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = sheets.Contacts || [];
  const h = (rows[0] || []).map(x => String(x).trim());
  const n = h.indexOf("Name"), e = h.indexOf("Email"), c = h.indexOf("City");
  const norm = v => String(v).trim().replace(/\\s+/g, " ").toLowerCase();
  const byKey = new Map();
  const steps = [{ label: "Read Contacts", detail: (rows.length - 1) + " records", state: "headers " + JSON.stringify(h) }];
  rows.slice(1).forEach((r, i) => {
    if (r.every(v => String(v).trim() === "")) { steps.push({ label: "Row " + (i + 2), detail: "blank → skipped", state: "" }); return; }
    const em = String(r[e]).trim().toLowerCase();
    const key = em ? "email:" + em : "name:" + norm(r[n]) + "|" + norm(r[c]);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(i + 2);
    steps.push({ label: "Row " + (i + 2) + ": " + r.join(", "), detail: "key " + key, state: Array.from(byKey).map(([k, v]) => k + " → rows " + v.join(",")).join(" · ") });
  });
  const groups = Array.from(byKey.values()).filter(g => g.length > 1);
  steps.push({ label: "Groups of 2+", detail: groups.length + " groups", state: JSON.stringify(groups) });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Add another duplicate", start: "sample", predict: { question: "Append Grace Hopper, GRACE@EXAMPLE.COM, NYC. How many groups are there now?", choices: ["2", "3", "4", "1"], answer: "3" }, change: "Append a new row to Contacts.", ops: [{ op: "appendRow", sheet: "Contacts", row: ["Grace Hopper", "GRACE@EXAMPLE.COM", "NYC"] }], run: "findDuplicates", expected: "3 groups and 4 duplicate rows: Grace matches on email although the city differs.", expect: [{ type: "log", equals: '{"records":8,"groups":3,"duplicateRows":4}' }], explain: "Email is the strongest key, so the different city does not prevent the match." },
    { id: "e2", title: "Change a review decision", start: "reviewed", predict: { question: "In Duplicate Groups, keep A. Lovelace (row 8) instead of Ada Lovelace (row 2). Which name is last in Deduplicated?", choices: ["Ada Lovelace", "A. Lovelace", "Margaret Hamilton", "Grace Hopper"], answer: "A. Lovelace" }, change: "Set F2 (row 2) to No and F4 (row 8) to Yes, then run applyReview.", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F2", value: "No" }, { op: "setCell", sheet: "Duplicate Groups", a1: "F4", value: "Yes" }], run: "applyReview", expected: "Deduplicated: Grace, Linus, Margaret, A. Lovelace (kept rows stay in their original order).", expect: [{ type: "cell", sheet: "Deduplicated", a1: "A5", value: "A. Lovelace" }, { type: "cell", sheet: "Deduplicated", a1: "A2", value: "Grace Hopper" }], explain: "The person decides; the script follows the decisions and keeps the original order." },
    { id: "e3", title: "Match on name only", start: "sample", predict: { question: "Change the rule to match on name only. How many rows would be removed?", choices: ["3", "2", "1", "4"], answer: "2" }, change: "Edit duplicateKey: return \"name:\" + normalize_(name); as the first line.", patches: [{ file: "Code.gs", find: "  const cleanEmail = String(email).trim().toLowerCase();", replace: "  return \"name:\" + normalize_(name);\n  const cleanEmail = String(email).trim().toLowerCase();" }], run: "findDuplicates", expected: "2 groups, 2 duplicate rows: A. Lovelace no longer matches Ada.", expect: [{ type: "log", equals: '{"records":7,"groups":2,"duplicateRows":2}' }], explain: "A looser or stricter rule changes the result. Name-only matching misses A. Lovelace and would merge two different people who share a name." },
    { id: "e4", title: "Give Linus an email", start: "sample", predict: { question: "Add linus@example.com to row 7 only. Are the two Linus rows still a group?", choices: ["Yes", "No"], answer: "No" }, change: "Set Contacts!B7 to linus@example.com.", ops: [{ op: "setCell", sheet: "Contacts", a1: "B7", value: "linus@example.com" }], run: "findDuplicates", expected: "1 group (Ada) and 2 duplicate rows.", expect: [{ type: "log", equals: '{"records":7,"groups":1,"duplicateRows":2}' }], explain: "One row now uses an email key and the other a name key, so they never meet. That is a real limitation of this rule." },
    { id: "e5", title: "Keep both rows in a group", start: "reviewed", predict: { question: "Mark row 4 (ada lovelace) as Keep = Yes too. How many contacts are kept?", choices: ["4", "5", "6", "7"], answer: "5" }, change: "Set Duplicate Groups!F3 to Yes, then run applyReview.", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F3", value: "Yes" }], run: "applyReview", expected: "{\"kept\":5,\"removed\":2}.", expect: [{ type: "log", equals: '{"kept":5,"removed":2}' }], explain: "Keeping more than one row in a group is allowed: the reviewer may know they are different people." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the deduplicator", objective: "Identify how matching and grouping work.", instructions: "Use the Code tab and Step Through Example, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the groups in Duplicate Groups.", "Look at duplicateKey for rows without an email.", "Which variable collects records by key?"], verify: { answers: [{ q: "How many duplicate groups does the sample produce?", accept: ["2", "two"] }, { q: "What prefix starts the key for a row with no email?", accept: ["name:", "name"] }, { q: "Which variable (a Map) collects records by key?", accept: ["byKey"] }] }, solution: { text: "2 groups; name:; byKey." }, explanation: "The key decides what counts as a duplicate; the Map only collects." },
    { id: "x2", kind: "modify", title: "Keep the newest row by default", objective: "Change the default decision.", instructions: "Make findDuplicates mark the LAST row of each group as Yes (the most recent entry) and the others No.", starter: { dataset: "sample", code: "solution" }, expected: "F4 (row 8) and F6 (row 7) are Yes; F2 is No.", hints: ["Find m === 0 in findDuplicates.", "The last index is group.length - 1.", "m === group.length - 1 ? \"Yes\" : \"No\""], verify: { cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "cell", sheet: "Duplicate Groups", a1: "F2", value: "No" }, { type: "cell", sheet: "Duplicate Groups", a1: "F4", value: "Yes" }, { type: "cell", sheet: "Duplicate Groups", a1: "F6", value: "Yes" }] }] }, solution: { patches: [{ file: "Code.gs", find: 'm === 0 ? "Yes" : "No"', replace: 'm === group.length - 1 ? "Yes" : "No"' }] }, explanation: "The default is only a suggestion; choose the one that is right most often for your data." },
    { id: "x3", kind: "build", title: "Show why rows matched", objective: "Add evidence to the review.", instructions: "Add a Match Reason column before Keep: Same email when the key starts with email:, otherwise Same name and city. applyReview must still work.", starter: { dataset: "sample", code: "solution" }, expected: "F1 Match Reason, F2 Same email, F5 Same name and city, G2 Yes; applyReview still gives 4 contacts.", hints: ["Each match has a key property.", "Add \"Match Reason\" to the header before \"Keep\".", "match.key.startsWith(\"email:\") ? \"Same email\" : \"Same name and city\""], verify: { cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "cell", sheet: "Duplicate Groups", a1: "F1", value: "Match Reason" }, { type: "cell", sheet: "Duplicate Groups", a1: "F2", value: "Same email" }, { type: "cell", sheet: "Duplicate Groups", a1: "F5", value: "Same name and city" }, { type: "cell", sheet: "Duplicate Groups", a1: "G2", value: "Yes" }] }, { dataset: "sample", runs: ["findDuplicates", "applyReview"], expect: [{ type: "sheetValues", sheet: "Deduplicated", values: DEDUPED, label: "applyReview still works" }] }] }, solution: { patches: [
      { file: "Code.gs", find: '[["Group", "Row"].concat(headers, "Keep")]', replace: '[["Group", "Row"].concat(headers, "Match Reason", "Keep")]' },
      { file: "Code.gs", find: '.concat(match.record, m === 0 ? "Yes" : "No")', replace: '.concat(match.record, match.key.startsWith("email:") ? "Same email" : "Same name and city", m === 0 ? "Yes" : "No")' },
    ] }, explanation: "applyReview reads Keep from the last column and compares only the original values, so adding a column before Keep is safe." },
    { id: "x4", kind: "test", title: "Test that blank rows never match", objective: "Protect the blank-row check.", instructions: "Add a test: groupDuplicates(H, [[\"\", \"\", \"\"], [\"\", \"\", \"\"]]) returns no groups. Verify runs your tests on the real code and on a version without the blank check.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails.", hints: ["Copy the \"same name in a different city\" test.", "assertEqual_(groupDuplicates(H, [[\"\", \"\", \"\"], [\"\", \"\", \"\"]]).length, 0);", "Without the check, both blanks get the key name:| and form a group."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (isBlank_(record)) return;\n    const key", replace: "    const key" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("groups keep sheet row numbers"', replace: "    test_(\"blank rows are never grouped\", () => {\n      assertEqual_(groupDuplicates(H, [[\"\", \"\", \"\"], [\"\", \"\", \"\"]]).length, 0);\n    }),\n    test_(\"groups keep sheet row numbers\"" }] }, explanation: "Two empty rows are \"equal\" but not duplicates of a person. Edge cases like this are what tests are for." },
    { id: "x5", kind: "extend", title: "Export the removed rows for audit", objective: "Reuse the review to build an audit sheet.", instructions: "Add exportRemovedRows(): from Duplicate Groups, write every row marked No to Removed Duplicates as Row | Name | Email | City | Kept Row, where Kept Row is the first row marked Yes in the same group.", starter: { dataset: "sample", code: "solution" }, expected: "Rows 4 and 8 → kept row 2; row 7 → kept row 5.", hints: ["Use isKeep_() for the Keep column (the last value of each line).", "First pass: a Map from group to its first kept row.", "Second pass: push [row, ...values, keptRow.get(group)] for rows marked No."], verify: { cases: [{ dataset: "sample", runs: ["findDuplicates", "exportRemovedRows"], expect: [{ type: "sheetValues", sheet: "Removed Duplicates", values: [["Row", "Name", "Email", "City", "Kept Row"], [4, "ada lovelace", " ADA@example.com ", "London", 2], [8, "A. Lovelace", "ada@example.com", "Paris", 2], [7, "linus  torvalds", "", "helsinki", 5]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "function isKeep_(value) {", replace: EXPORT_FN }] }, explanation: "An audit sheet answers \"what happened to this contact?\" months later." },
  ],
  investigations: [
    { id: "d1", title: "The review that was rejected", run: "applyReview", scenario: "The reviewer decided to keep A. Lovelace and typed lower-case yes and No by hand. A recent change to isKeep_ made applyReview refuse the review.", start: "reviewed", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F2", value: "No" }, { op: "setCell", sheet: "Duplicate Groups", a1: "F4", value: "yes" }], patches: [{ file: "Code.gs", find: '  return value === true || String(value).trim().toLowerCase() === "yes";', replace: '  return value === "Yes";' }], expected: "Deduplicated keeps A. Lovelace instead of Ada Lovelace.", actual: "applyReview throws Exception: Group 1 has no row marked Keep = Yes.", symptoms: ["The review clearly has yes for row 8.", "Group 2 is fine.", "The error names group 1."], objective: "Find why yes is not recognized.", hints: ["Compare the Keep values with what isKeep_ accepts.", "=== is case-sensitive.", "Normalize the value before comparing (and accept checkboxes)."], cause: { question: "What is the cause?", options: ["Row 8 is not in group 1", "isKeep_ only accepts the exact text Yes, so yes is treated as No", "The review is out of date", "Checkboxes are required"], answer: 1 }, verify: { note: "Fix isKeep_ in Code.gs, then Verify Fix.", cases: [{ useCurrentState: true, run: "applyReview", expect: [{ type: "cell", sheet: "Deduplicated", a1: "A5", value: "A. Lovelace" }] }] }, fix: { solution: true }, explanation: "People type yes, Yes, YES or tick a checkbox. Input from humans must be normalized before comparison.", prevention: "Use a checkbox or a dropdown for Keep, and normalize in code anyway." },
    { id: "d2", title: "The duplicate that slipped through", scenario: "After a refactor of duplicateKey, the lower-case Ada row is no longer grouped with the others.", start: "sample", patches: [{ file: "Code.gs", find: "  const cleanEmail = String(email).trim().toLowerCase();", replace: "  const cleanEmail = String(email).toLowerCase();" }], expected: "Group 1 has rows 2, 4 and 8 (3 duplicate rows in total).", actual: "Ran without an error, but group 1 has only rows 2 and 8 and the log shows duplicateRows 2.", symptoms: ["No error.", "Row 4's email has spaces around it.", "Linus is still grouped."], objective: "Find why row 4 no longer matches.", hints: ["Print the key for row 4.", "What happened to the spaces?", "Normalization must include trim()."], cause: { question: "What is the cause?", options: ["Row 4 is blank", "The email is no longer trimmed, so \" ada@example.com \" differs from \"ada@example.com\"", "Lower-casing changed the domain", "Groups only hold two rows"], answer: 1 }, verify: { note: "Fix duplicateKey in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "findDuplicates", expect: [{ type: "log", equals: FIND_LOG }] }] }, fix: { solution: true }, explanation: "Invisible whitespace makes values look equal and compare different.", prevention: "Keep the unit test with a padded, upper-case email (Tests.gs has one)." },
    { id: "d3", title: "The wrong contacts were removed", run: "applyReview", scenario: "Deduplicated still contains ada lovelace and is missing Linus Torvalds, though the review says the opposite. The log also does not add up.", start: "reviewed", patches: [{ file: "Code.gs", find: "!remove.has(i + 2)", replace: "!remove.has(i + 1)" }], expected: "Ada, Grace, Linus, Margaret; kept 4, removed 3.", actual: "Ran without an error, but Deduplicated has Ada, Grace, ada lovelace, Margaret, linus  torvalds and the log says kept 5, removed 3 (8 of 7 records).", symptoms: ["kept + removed is more than the number of records.", "Each removal is one row too early.", "The review sheet is correct."], objective: "Find the off-by-one error.", hints: ["The review stores sheet row numbers.", "Array index 0 is which sheet row?", "Header row + 1-based rows = index + 2."], cause: { question: "What is the cause?", options: ["The review was out of date", "The filter compares row numbers with index + 1, but sheet rows are index + 2 because of the header", "remove is a Set", "Blank rows were removed"], answer: 1 }, verify: { note: "Fix the filter in applyReview, then Verify Fix.", cases: [{ dataset: "reviewed", run: "applyReview", expect: [{ type: "sheetValues", sheet: "Deduplicated", values: DEDUPED }, { type: "log", equals: APPLY_LOG }] }] }, fix: { patches: [{ file: "Code.gs", find: "!remove.has(i + 1)", replace: "!remove.has(i + 2)" }] }, explanation: "Row numbers and array indexes differ by 2 here: 1 for 1-based rows and 1 for the header.", prevention: "Check that kept + removed equals the number of non-blank records, and test with a known review." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the application write a review sheet instead of deleting duplicates immediately?", options: ["A person can check the evidence and decide, and nothing is lost if the rule is wrong", "Apps Script cannot delete rows", "It is faster", "Reviews are required by Google"], answer: 0, explain: "Detection is automatic; the decision is human. Contacts is never changed.", misconception: "Automation does not mean removing people from decisions that are hard to undo.", codeRef: "h4", concept: "Human in the loop" },
    { id: "q2", category: "concept", type: "mc", q: "What is a composite key?", options: ["A key built from several fields, such as name and city", "A key with numbers and letters", "A key stored in a Map", "The first column of a sheet"], answer: 0, explain: "\"name:linus torvalds|helsinki\" combines two normalized fields.", misconception: "Composite keys are needed when no single field identifies a record.", codeRef: "h2", concept: "Composite keys" },
    { id: "q3", category: "method", type: "mc", q: "What does Array.from(byKey.values()).filter(g => g.length > 1) return?", options: ["Only the groups with two or more records", "Every key", "All records", "The number of groups"], answer: 0, explain: "values() gives each array of records; filter drops singletons.", misconception: "A Map stores every key, including unique records.", codeRef: "h3", concept: "Map values" },
    { id: "q4", category: "method", type: "mc", q: "Why is remove a Set?", options: ["Membership checks (has) are simple and each row is stored once", "Sets keep rows sorted", "Sets can be written to a sheet", "Maps cannot hold numbers"], answer: 0, explain: "remove.has(i + 2) asks one question per record.", misconception: "An array would work but includes() is slower and allows duplicates.", codeRef: "h6", concept: "Set" },
    { id: "q5", category: "prediction", type: "predict", q: "What key does duplicateKey(\"Ada\", \" ADA@Example.com \", \"London\") return?", answer: "email:ada@example.com", accept: ["email:ada@example.com"], explain: "Trim, lower-case, prefix with email:.", misconception: "Name and city are ignored when there is an email.", codeRef: "h2", concept: "Normalization" },
    { id: "q6", category: "prediction", type: "predict", q: "With the default decisions, how many contacts does Deduplicated contain (excluding the header)?", answer: "4", accept: ["4", "four"], explain: "7 records − 3 rows marked No = 4.", misconception: "Grace and Margaret were never duplicates; they stay.", codeRef: "h6", concept: "Result" },
    { id: "q7", category: "debugging", type: "error", q: "applyReview says \"Review is out of date: row 2 has changed.\" What happened?", options: ["Contacts was edited, sorted or had rows inserted after findDuplicates ran", "The Keep column is empty", "The review sheet was deleted", "A group has no Yes"], answer: 0, explain: "The reviewed values no longer match the row, so acting would remove the wrong record. Run findDuplicates again.", misconception: "The check protects you; disabling it is not the fix.", codeRef: "h5", concept: "Stale data" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are findDuplicates and applyReview separate functions?", options: ["Detection and action happen at different times with a human decision in between", "Apps Script limits functions to 50 lines", "They need different permissions", "To use two sheets"], answer: 0, explain: "The workflow has a pause for review; each step is safe to rerun.", misconception: "They share helpers, so the logic is not duplicated.", codeRef: "h5", concept: "Workflow design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the default decision so the LAST row of each group is kept: m === ____ ? \"Yes\" : \"No\"", answer: "group.length - 1", accept: ["group.length - 1", "group.length-1"], explain: "The last index of an array is length − 1.", misconception: "group.length is one past the end.", codeRef: "h4", concept: "Indexes" },
    { id: "q10", category: "transfer", type: "short", q: "How would you choose a matching rule for your own data?", answer: "Start with the most reliable unique field (such as email or an ID), normalize it, add a composite fallback for records without it, test on known duplicates and non-duplicates, and keep a human review for borderline matches.", rubric: ["Mentions a reliable unique field", "Mentions normalization", "Mentions testing or human review for false matches"], explain: "Every rule trades missed duplicates against false matches; measure both on real examples.", misconception: "There is no universally correct rule.", codeRef: "h2", concept: "Matching design" },
  ],
  prompts: prompts({
    app: "Duplicate manager", focus: "the composite key and the review safety checks",
    planVars: { COLUMNS: "Name, Email, City, Phone", RULE: "same email, or same name and city when email is missing" },
    planTask: "I want a Google Apps Script that finds duplicate records in a sheet with the columns {{COLUMNS}} using this rule: {{RULE}}. A person must review matches before anything is removed, and the original sheet must never change.",
    modifyVars: { FEATURES: "Match phone numbers ignoring punctuation; merge blank fields from removed rows into the kept row; show a Match Reason column" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Improve the matching and merging", modifyWhen: "When your duplicates are messier than the sample.",
    symptom: "applyReview removes the wrong rows",
    constraints: "Never change the Contacts sheet; keep the review step and its safety checks",
  }),
  tests: [
    { id: "t1", name: "findDuplicates writes the expected review", kind: "local", dataset: "sample", run: "findDuplicates", expect: [{ type: "sheetValues", sheet: "Duplicate Groups", values: REVIEW }], explain: "Email and composite matches with default decisions." },
    { id: "t2", name: "findDuplicates log", kind: "local", dataset: "sample", run: "findDuplicates", expect: [{ type: "log", equals: FIND_LOG }], explain: "7 records, 2 groups, 3 duplicate rows." },
    { id: "t3", name: "Both steps produce the expected deduplicated list", kind: "local", dataset: "sample", runs: ["findDuplicates", "applyReview"], expect: [{ type: "sheetValues", sheet: "Deduplicated", values: DEDUPED }, { type: "log", equals: APPLY_LOG }], explain: "End-to-end with the default decisions." },
    { id: "t4", name: "No duplicates: empty review, everything kept", kind: "local", dataset: "noDupes", runs: ["findDuplicates", "applyReview"], expect: [{ type: "sheetValues", sheet: "Duplicate Groups", values: [REVIEW[0]] }, { type: "log", equals: '{"kept":3,"removed":0}' }], explain: "No false positives." },
    { id: "t5", name: "applyReview needs the review sheet", kind: "local", dataset: "sample", run: "applyReview", expect: [{ type: "throws", message: "Duplicate Groups sheet not found. Run findDuplicates first." }, { type: "sheetExists", sheet: "Deduplicated", not: true }], explain: "Steps must run in order." },
    { id: "t6", name: "Missing Contacts or columns stop with a clear error", kind: "local", dataset: "invalid", run: "findDuplicates", expect: [{ type: "throws", message: "Contacts needs Name, Email and City columns." }], explain: "Structural check." },
    { id: "t7", name: "A group with no Keep = Yes is refused", kind: "local", dataset: "reviewed", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F2", value: "No" }], run: "applyReview", expect: [{ type: "throws", message: "Group 1 has no row marked Keep = Yes." }], explain: "Never remove every copy of a record." },
    { id: "t8", name: "A stale review is refused", kind: "local", dataset: "reviewed", ops: [{ op: "insertRow", sheet: "Contacts", row: 2, values: ["New Person", "new@example.com", "Rome"] }], run: "applyReview", expect: [{ type: "throws", message: "Review is out of date: row 2 has changed." }], explain: "Inserted rows shift every row number." },
    { id: "t9", name: "Larger dataset and Contacts unchanged", kind: "local", dataset: "larger", runs: ["findDuplicates", "applyReview"], expect: [{ type: "log", equals: '{"kept":7,"removed":5}' }, { type: "unchanged", sheet: "Contacts" }, { type: "rowCount", sheet: "Deduplicated", rows: 8 }], explain: "4 groups, a blank row skipped, the source preserved." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests." },
    { id: "t11", name: "Checkbox values count as Keep", kind: "local", dataset: "reviewed", ops: [{ op: "setCell", sheet: "Duplicate Groups", a1: "F2", value: false }, { op: "setCell", sheet: "Duplicate Groups", a1: "F4", value: true }], run: "applyReview", expect: [{ type: "cell", sheet: "Deduplicated", a1: "A5", value: "A. Lovelace" }], explain: "Ticked checkboxes come back from getValues() as true." },
    { id: "t12", name: "Setup does not overwrite an existing Contacts sheet", kind: "local", dataset: "sample", run: "setupContacts", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Contacts" }], explain: "Setup functions must detect existing resources." },
    { id: "t13", name: "Real Sheets: checkboxes in the Keep column", kind: "manual", manual: "In a real Google Sheet, run findDuplicates, select the Keep column and use Insert → Checkbox (Yes/No text will need to be replaced with ticks), then run applyReview and confirm the ticked rows are kept.", explain: "Checkbox insertion and values are platform behavior." },
  ],
  extension: {
    title: "Merge instead of drop",
    brief: "When removing duplicates, fill blank fields in the kept row from the removed rows so no information is lost.",
    requirements: ["For each group, start from the kept row and copy any non-blank value from removed rows into blank cells.", "Record which fields were merged in a Merge Notes column.", "Write the merged result to Deduplicated; still never change Contacts.", "Keep all existing safety checks."],
    acceptance: ["If Linus's kept row had no email and a removed row had one, the merged row has it.", "Merge Notes lists the merged fields per row.", "All existing tests pass."],
    hints: ["Build a Map from group to its kept row index.", "Loop over the removed rows of each group and over their columns.", "Only fill cells where String(value).trim() === \"\"."],
  },
  reflection: ["Which of your lists has duplicates, and what field would you match on?", "What is the cost of a false match compared with a missed duplicate in your work?", "Why is the stale-review check worth its complexity?", "Who in your organization should make the Keep decisions?", "What would you add to the audit trail?"],
  reliability: {
    runTwice: "findDuplicates rebuilds the review from Contacts (overwriting decisions). applyReview rebuilds Deduplicated from Contacts and the current review, so running it twice gives the same result.",
    missingData: "Missing sheets or columns stop with clear messages. Blank rows are skipped. Blank emails fall back to name + city.",
    serviceFails: "Contacts is never written, so any failure can be rerun. If applyReview fails, Deduplicated may be partially old; rerun it.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Duplicate Groups and Deduplicated. Never changes Contacts.",
    recovery: "Delete Duplicate Groups and Deduplicated and start again from findDuplicates.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a sheet named Contacts and paste the sample CSV into A1, or run setupContacts from Setup.gs.",
    run: "findDuplicates",
    verify: "Duplicate Groups shows 2 groups. Edit Keep if you like, run applyReview, and Deduplicated shows 4 contacts with the log {\"kept\":4,\"removed\":3}.",
    troubleshoot: [
      { problem: "Review is out of date: row N has changed", fix: "Contacts was edited or sorted after findDuplicates. Run findDuplicates again and redo the review." },
      { problem: "Group N has no row marked Keep = Yes", fix: "Mark at least one row Yes (or tick its checkbox) in every group." },
      { problem: "Duplicate Groups sheet not found", fix: "Run findDuplicates first." },
    ],
    reset: "Delete Duplicate Groups and Deduplicated. Contacts is never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a duplicate manager in Google Apps Script that finds likely duplicate contacts, even when they're typed differently, groups them for a person to review, and only then builds a clean list, refusing to act if the review is out of date.",
    objectives: ["Normalize values and build a composite matching key", "Group records with a Map", "Keep a human review step", "Protect against stale or incomplete reviews"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Duplicates typed differently, and the risk of deleting the wrong one.", expected: "The preview of two groups.", action: { tab: "overview" } },
      { title: "Show the contacts", show: "Contacts.", click: "Data tab → Contacts", type: "", highlight: "", explain: "Ask viewers which rows are the same person.", expected: "7 rows.", action: { tab: "data", sheet: "Contacts" } },
      { title: "The matching rule", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Normalized email, else name + city.", expected: "duplicateKey highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Grouping", show: "Card 3 and the trace.", click: "Next card, Step Through Example", type: "", highlight: "h3", explain: "A Map of arrays groups in one pass.", expected: "Keys and groups in the trace.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "The review sheet", show: "Card 4.", click: "Next card", type: "", highlight: "h4", explain: "Nothing is removed yet; the first row is suggested.", expected: "Review code highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run step 1", show: "Run tab.", click: "Run Application, Duplicate Groups", type: "", highlight: "", explain: "Two groups appear.", expected: "Rows 2,4,8 and 5,7.", action: { tab: "run", run: "findDuplicates", sheet: "Duplicate Groups" } },
      { title: "Review safety", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "Stale reviews and groups with no Yes are refused.", expected: "Checks highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Apply the review", show: "Card 6, then Run.", click: "Run Selected Function: applyReview, Deduplicated", type: "", highlight: "h6", explain: "Kept rows in original order; Contacts unchanged.", expected: "4 contacts; kept 4, removed 3.", action: { tab: "run", run: "applyReview", sheet: "Deduplicated" } },
      { title: "Change a decision", show: "Experiment 2.", click: "Experiments → Change a review decision", type: "", highlight: "", explain: "The person decides; the script follows.", expected: "A. Lovelace kept.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Improve the matching and merging", type: "", highlight: "", explain: "Ask for phone matching and merging; verify with tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a duplicate manager that matches consistently, keeps a person in charge of what is removed, refuses to act on an outdated review and never changes the original list. Try your own matching rule on a copy of your data.",
    optional: "Insert a row at the top of Contacts and show applyReview refusing the stale review.",
    real: realSteps("Contacts", "findDuplicates", "Inspect Duplicate Groups, edit Keep, run applyReview and inspect Deduplicated."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Find and Remove Duplicate Records Safely in Google Sheets",
    alt: "Safe Duplicate Removal with Apps Script and a Review Step",
    thumbnail: "Three versions of the same contact grouped with a Keep column, an arrow to a clean list, text \"Dedupe safely\".",
    chapters: ["Duplicates typed differently", "The contacts", "Normalize and build a key", "Group with a Map", "The review sheet", "Run step 1", "Safety checks", "Apply the review", "Change a decision", "Extend with AI"],
  },
  officialReferences: [
    { label: "Spreadsheet service: Range", url: "https://developers.google.com/apps-script/reference/spreadsheet/range" },
    { label: "Checkboxes in Sheets (for the Keep column)", url: "https://support.google.com/docs/answer/7684717" },
    { label: "MDN: Map", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" },
    { label: "MDN: Set", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set" },
  ],
  glossary: [
    ["Deduplication", "Finding and removing repeated records while keeping one copy."],
    ["Composite key", "A key built from several fields, used when no single field identifies a record."],
    ["Matching rule", "The definition of when two records count as the same."],
    ["False match", "Two different records wrongly treated as duplicates."],
    ["Human in the loop", "A workflow where a person reviews automated suggestions before they take effect."],
    ["Stale data", "Information that no longer matches its source because the source changed."],
    ["Off-by-one error", "A bug where a number is one too high or too low, such as confusing an index with a row number."],
    ["Audit trail", "A record of what was changed, when and why."],
  ],
};
