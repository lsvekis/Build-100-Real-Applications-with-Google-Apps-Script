/**
 * Project 75 — AI File Information Extractor (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const EXTRACT = {
  fieldsSheet: "Fields",
  outputSheet: "Extracted",
  folderProperty: "EXTRACT_FOLDER_ID",
  maxChars: 8000,
  types: ["text", "number", "date"],
  instructions: "Extract the fields below from the file. Use exactly these keys. Leave out any field the file does not state; never guess or calculate a value.",
};
const SUPPORTED = [MimeType.GOOGLE_DOCS, MimeType.PLAIN_TEXT];

/** Menu: extract the fields from every new or changed file in the folder. */
function extractFiles() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const fields = readFields_(ss.getSheetByName(EXTRACT.fieldsSheet));
  const folderId = PropertiesService.getScriptProperties().getProperty(EXTRACT.folderProperty);
  if (!folderId) throw new Error("Add " + EXTRACT.folderProperty + " in Script Properties: the ID of the folder to read.");
  const header = ["File ID", "File name", "Last updated"].concat(fields.map(f => f.name), ["Status"]);
  const out = ss.getSheetByName(EXTRACT.outputSheet) || ss.insertSheet(EXTRACT.outputSheet);
  if (out.getLastRow() === 0) out.getRange(1, 1, 1, header.length).setValues([header]);
  const values = out.getDataRange().getValues();
  if (values[0].join("|") !== header.join("|")) throw new Error("The Extracted columns do not match Fields. Rename the Extracted sheet so a new one is made, then run again.");
  const rowOf = {};
  values.slice(1).forEach((r, i) => { rowOf[r[0]] = { row: i + 2, updated: r[2] }; });
  let next = values.length + 1;
  const counts = { extracted: 0, check: 0, unsupported: 0, unchanged: 0, waiting: 0, failed: 0, tokens: 0 };
  const files = [];
  const it = DriveApp.getFolderById(folderId).getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort((a, b) => a.getName() < b.getName() ? -1 : 1).forEach(file => {
    const known = rowOf[file.getId()];
    const updated = file.getLastUpdated();
    if (known && sameSecond_(known.updated, updated)) {
      counts.unchanged++;
      return;
    }
    const res = extractFile_(file, fields);
    counts[res.count]++;
    counts.tokens += res.tokens || 0;
    if (res.count === "waiting") return;
    const row = [file.getId(), file.getName(), updated].concat(res.values, [res.status]);
    out.getRange(known ? known.row : next++, 1, 1, header.length).setValues([row]);
  });
  const message = "Read " + files.length + " file(s): " + counts.extracted + " extracted, " + counts.check + " to check, " + counts.unsupported + " unsupported, " + counts.unchanged + " unchanged, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens).";
  console.log(message);
  return counts;
}

/** The Fields sheet as [{ name, type, required, description }]; a wrong type stops the run. */
function readFields_(sh) {
  if (!sh) throw new Error("Add a Fields sheet: Field | Type | Required | Description.");
  return sh.getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).map((r, i) => {
    const type = String(r[1]).trim().toLowerCase();
    if (EXTRACT.types.indexOf(type) < 0) throw new Error("Fields row " + (i + 2) + ": type must be text, number or date, not \"" + r[1] + "\".");
    return { name: String(r[0]).trim(), type: type, required: r[2] === true, description: String(r[3]).trim() };
  });
}

/** One file: what to count, the field values and the Status. */
function extractFile_(file, fields) {
  // Step 2: skip types other than Google Docs and plain text (no request); read the text; fail empty files; ask Gemini with the fields described by describe_() and fieldSchema(fields); return the checked values and Status. Catch errors so one file cannot stop the others.
  return { count: "failed", values: fields.map(() => ""), status: "Failed: not built yet" };
}

/** "- Vendor (text, required): Company providing the service". */
function describe_(f) {
  return "- " + f.name + " (" + f.type + (f.required ? ", required" : "") + "): " + f.description;
}

/** The JSON schema, built from the Fields sheet. */
function fieldSchema(fields) {
  // Step 4: one property per field (number → number, text and date → string, with the description); required fields in required.
  return { type: "object" };
}

/** Checks every value against its type and the file text; returns the cells to write and the issues. */
function checkValues(fields, data, text) {
  // Step 3: for each field: missing (report only when required), a date that is not a real yyyy-mm-dd date, or a value that is not in the file (ignoring case and commas) gives an empty cell and an issue.
  return { values: fields.map(f => data[f.name] === undefined ? "" : data[f.name]), issues: [] };
}

/** True for a yyyy-mm-dd text that is a real calendar date. */
function realDate_(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === v;
}

/** Sheets keeps whole seconds, so dates are compared to the second. */
function sameSecond_(a, b) {
  return a instanceof Date && Math.floor(a.getTime() / 1000) === Math.floor(b.getTime() / 1000);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Extractor")
    .addItem("Extract new and changed files", "extractFiles")
    .addToUi();
}
