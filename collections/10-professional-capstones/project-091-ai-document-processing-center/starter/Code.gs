/**
 * Project 91 — AI-Powered Document Processing Center (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const CENTER = {
  typesSheet: "Types",
  queueSheet: "Queue",
  registerSheet: "Register",
  auditSheet: "Audit Log",
  folderProperty: "INBOX_FOLDER_ID",
  maxChars: 8000,
  kinds: ["text", "number", "date"],
  instructions: [
    "Classify the document below as one of the allowed types and extract the fields of that type.",
    "Use Other when it is none of the types. Write values exactly as the document states them: numbers as digits only, dates as yyyy-mm-dd. Leave out any field the document does not state; never guess or calculate.",
    "confidence: High only when the type is clear and every value is written in the document.",
  ].join("\n"),
};
const SUPPORTED = [MimeType.GOOGLE_DOCS, MimeType.PLAIN_TEXT];
// Queue columns (0-based).
const Q = { id: 0, name: 1, updated: 2, type: 3, data: 4, confidence: 5, status: 6, decision: 7 };

/** Menu: classify and extract every new or changed file in the inbox. Nothing is recorded yet. */
function processInbox() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const types = readTypes_(ss);
  const folderId = PropertiesService.getScriptProperties().getProperty(CENTER.folderProperty);
  if (!folderId) throw new Error("Add " + CENTER.folderProperty + " in Script Properties: the ID of the inbox folder.");
  const queue = ss.getSheetByName(CENTER.queueSheet);
  const values = queue.getDataRange().getValues();
  const known = {};
  values.slice(1).forEach((r, i) => { known[r[Q.id]] = { row: i + 2, updated: r[Q.updated], status: String(r[Q.status]) }; });
  let next = values.length + 1;
  const counts = { ready: 0, review: 0, unsupported: 0, unchanged: 0, failed: 0, waiting: 0, tokens: 0 };
  const files = [];
  const it = DriveApp.getFolderById(folderId).getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort((a, b) => a.getName() < b.getName() ? -1 : 1).forEach(file => {
    const k = known[file.getId()];
    const updated = file.getLastUpdated();
    // A decided row is final, and an unchanged file is not sent again.
    if (k && (/^(Recorded|Rejected)/.test(k.status) || sameSecond_(k.updated, updated))) {
      counts.unchanged++;
      return;
    }
    const res = processFile_(file, types);
    counts[res.count]++;
    counts.tokens += res.tokens || 0;
    if (res.count === "waiting") return;
    const row = [file.getId(), file.getName(), updated, res.type || "", res.data ? JSON.stringify(res.data) : "", res.confidence || "", res.status, ""];
    queue.getRange(k ? k.row : next++, 1, 1, row.length).setValues([row]);
    audit_(ss, file.getId(), "Processed", res.status);
  });
  const message = "Inbox: " + files.length + " file(s): " + counts.ready + " ready for review, " + counts.review + " need review, " + counts.unsupported + " unsupported, " + counts.unchanged + " unchanged, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens). Nothing is recorded until a person approves.";
  console.log(message);
  return counts;
}

/** One file: what to count and the Queue values. Unsupported files are never sent. */
function processFile_(file, types) {
  // Step 2: skip types other than SUPPORTED and empty files (Unsupported: …); read the text; ask Gemini with buildPrompt_(), the allowed types and docSchema(types); then list the problems (Other, fieldProblems_, notInText_, confidence below High) and return { count, tokens, type, data, confidence, status }. Catch errors so one file cannot stop the others.
  return { count: "failed", status: "Failed: not built yet" };
}

/** The JSON shape of an answer: a type from the Types sheet (or Other), the fields and a confidence. */
function docSchema(types) {
  const fields = {};
  Object.keys(types).forEach(t => types[t].forEach(f => { fields[f.name] = { type: f.kind === "number" ? "number" : "string" }; }));
  return {
    type: "object",
    required: ["type", "fields", "confidence"],
    properties: {
      type: { type: "string", enum: Object.keys(types).concat(["Other"]) },
      fields: { type: "object", properties: fields },
      confidence: { type: "string", enum: ["High", "Medium", "Low"] },
    },
  };
}

/** Problems with the fields of one type: missing required fields, unknown fields, impossible dates. */
function fieldProblems_(fields, spec) {
  // Step 3: for each field of the type: a missing required field, a number that is not a number, a date that is not a real date; then any key that is not a field of the type.
  return [];
}

/** Text and number values must be written in the document; a value that is not there is not trusted. */
function notInText_(fields, spec, text) {
  // Step 3: every text and number value must be written in the document (ignore case and thousands separators); return "<Field> <value> is not in the document" for each one that is not.
  return [];
}

/** Menu: a person's decisions. Approved rows are checked again and recorded once; files are never changed. */
function recordDecisions() {
  // Step 4: under a script lock, for each row with a Decision that is not Recorded or Rejected: Reject → Rejected; Approve → check Type and Data again (approvalProblems_), then append to Register once (by File ID) and set Recorded. Write every step to the Audit Log. Never change a file.
  console.log("recordDecisions is not built yet.");
  return null;
}

/** Checks a row again at approval time, using the Type and Data the person may have corrected. */
function approvalProblems_(r, types) {
  const type = String(r[Q.type]).trim();
  if (!types[type]) return ["choose a Type from the Types sheet"];
  let data;
  try {
    data = JSON.parse(String(r[Q.data]) || "{}");
  } catch (e) {
    return ["Data is not valid JSON"];
  }
  return fieldProblems_(data, types[type]);
}

/** The Types sheet as { Type: [{ name, kind, required }] }. */
function readTypes_(ss) {
  return typesFrom_(ss.getSheetByName(CENTER.typesSheet).getDataRange().getValues().slice(1));
}

/** Builds the types from rows; a wrong kind or a field with two kinds stops the run. */
function typesFrom_(rows) {
  const types = {};
  const kindOf = {};
  rows.filter(r => String(r[0]).trim()).forEach(r => {
    const f = { name: String(r[1]).trim(), kind: String(r[2]).trim().toLowerCase(), required: r[3] === true };
    if (CENTER.kinds.indexOf(f.kind) < 0) throw new Error("Types: " + f.name + " has the kind \"" + r[2] + "\". Use text, number or date. Nothing was read.");
    if (kindOf[f.name] && kindOf[f.name] !== f.kind) throw new Error("Types: " + f.name + " is both " + kindOf[f.name] + " and " + f.kind + ". Give one field one kind. Nothing was read.");
    kindOf[f.name] = f.kind;
    (types[String(r[0]).trim()] = types[String(r[0]).trim()] || []).push(f);
  });
  if (!Object.keys(types).length) throw new Error("Types is empty: add at least one document type. Nothing was read.");
  return types;
}

/** "Invoice (Vendor, text; Total, number) | Contract (Party, text)". */
function typeList_(types) {
  return Object.keys(types).map(t => t + " (" + types[t].map(f => f.name + ", " + f.kind).join("; ") + ")").join(" | ");
}

function isDate_(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function sameSecond_(a, b) {
  return a instanceof Date && b instanceof Date && Math.floor(a.getTime() / 1000) === Math.floor(b.getTime() / 1000);
}

/** Appends one line to the Audit Log. */
function audit_(ss, id, event, detail) {
  ss.getSheetByName(CENTER.auditSheet).appendRow([new Date(), id, event, detail]);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Document Center")
    .addItem("Process the inbox", "processInbox")
    .addItem("Record decisions", "recordDecisions")
    .addToUi();
}
