/**
 * Project 91 — AI-Powered Document Processing Center.
 *
 * Documents arrive in one Drive folder (the inbox). processInbox() reads each
 * new or changed Google Doc or text file, asks Gemini for its type (from the
 * Types sheet) and its fields, and checks every answer in code: required
 * fields, real dates, and text and numbers that must appear in the document.
 * Each file gets one Queue row: Ready for review or Needs review with the
 * reasons. A person checks the row, corrects Type or Data when needed and
 * sets Decision to Approve or Reject. recordDecisions() checks approved rows
 * again and records each one in the Register exactly once. Files are only
 * read: nothing is moved, renamed, shared or deleted. Gemini.gs is the client.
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
  const mime = file.getMimeType();
  if (SUPPORTED.indexOf(mime) < 0) return { count: "unsupported", status: "Unsupported: " + mime + " is not read (save it as a Google Doc first)" };
  const text = (mime === MimeType.GOOGLE_DOCS ? DocumentApp.openById(file.getId()).getBody().getText() : file.getBlob().getDataAsString()).trim();
  if (!text) return { count: "unsupported", status: "Unsupported: the file is empty" };
  try {
    const answer = askGemini_(buildPrompt_(CENTER.instructions + "\nAllowed types: " + typeList_(types), text.slice(0, CENTER.maxChars)), docSchema(types), file.getName());
    if (!answer) return { count: "waiting" };
    const d = answer.data;
    const problems = d.type === "Other" ? ["not one of the document types"] : fieldProblems_(d.fields, types[d.type]).concat(notInText_(d.fields, types[d.type], text));
    if (d.confidence !== "High") problems.push("confidence " + d.confidence);
    return {
      count: problems.length ? "review" : "ready", tokens: answer.tokens, type: d.type, data: d.fields, confidence: d.confidence,
      status: problems.length ? "Needs review: " + problems.join("; ") : "Ready for review",
    };
  } catch (e) {
    return { count: "failed", status: "Failed: " + e.message };
  }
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
  const out = [];
  const names = spec.map(f => f.name);
  spec.forEach(f => {
    const v = fields[f.name];
    if (v === undefined || v === "") {
      if (f.required) out.push(f.name + " is missing");
      return;
    }
    if (f.kind === "number" && (typeof v !== "number" || !isFinite(v) || v < 0)) out.push(f.name + " is not a number");
    if (f.kind === "date" && !isDate_(v)) out.push(f.name + " is not a real date");
  });
  Object.keys(fields).forEach(k => { if (names.indexOf(k) < 0) out.push(k + " is not a field of this type"); });
  return out;
}

/** Text and number values must be written in the document; a value that is not there is not trusted. */
function notInText_(fields, spec, text) {
  const plain = text.toLowerCase().replace(/(\d),(?=\d{3})/g, "$1");
  return spec.filter(f => f.kind !== "date" && fields[f.name] !== undefined && fields[f.name] !== "").filter(f => {
    const v = String(fields[f.name]).toLowerCase();
    if (f.kind !== "number") return plain.indexOf(v) < 0;
    // 1240.5 matches 1240.50, and 960 matches 960.00, but 240.5 does not match 1240.50.
    const tail = v.indexOf(".") >= 0 ? "0*" : "(\\.0+)?";
    return !new RegExp("(^|[^\\d.])" + v.replace(".", "\\.") + tail + "(?![\\d])").test(plain);
  }).map(f => f.name + " " + fields[f.name] + " is not in the document");
}

/** Menu: a person's decisions. Approved rows are checked again and recorded once; files are never changed. */
function recordDecisions() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Someone else is recording decisions. Nothing was changed; try again in a minute.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const types = readTypes_(ss);
    const queue = ss.getSheetByName(CENTER.queueSheet);
    const register = ss.getSheetByName(CENTER.registerSheet);
    const recorded = register.getDataRange().getValues().slice(1).map(r => r[1]);
    const counts = { recorded: 0, rejected: 0, check: 0 };
    queue.getDataRange().getValues().slice(1).forEach((r, i) => {
      const decision = String(r[Q.decision]).trim().toLowerCase();
      const status = String(r[Q.status]);
      if (!decision || /^(Recorded|Rejected)/.test(status)) return;
      const cell = queue.getRange(i + 2, Q.status + 1);
      if (decision === "reject") {
        cell.setValue("Rejected");
        audit_(ss, r[Q.id], "Rejected", r[Q.name]);
        counts.rejected++;
        return;
      }
      const problems = decision !== "approve" ? ["write Approve or Reject in Decision"] : approvalProblems_(r, types);
      if (problems.length) {
        cell.setValue("Check: " + problems.join("; ") + ". Fix it, then approve again.");
        counts.check++;
        return;
      }
      if (recorded.indexOf(r[Q.id]) < 0) {
        register.appendRow([new Date(), r[Q.id], r[Q.name], r[Q.type], r[Q.data], Session.getActiveUser().getEmail()]);
        recorded.push(r[Q.id]);
      }
      cell.setValue("Recorded");
      audit_(ss, r[Q.id], "Recorded", r[Q.type] + " " + r[Q.name]);
      counts.recorded++;
    });
    console.log("Decisions: " + counts.recorded + " recorded, " + counts.rejected + " rejected, " + counts.check + " to check. No file was changed.");
    return counts;
  } finally {
    lock.releaseLock();
  }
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
