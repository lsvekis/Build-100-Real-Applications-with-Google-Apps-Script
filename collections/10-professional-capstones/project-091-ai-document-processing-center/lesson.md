# Project 91 — AI-Powered Document Processing Center

The first capstone of Collection 10: a document processing center in Google Sheets. Documents land in a Drive inbox folder. Gemini decides which type each one is (from a Types sheet you control) and extracts that type's fields as JSON. Code checks every answer: required fields, real dates, and text and numbers that must be written in the document. Each file gets one Queue row, Ready for review or Needs review with the reasons. A person corrects and approves; only then is the record added to the Register, once, after a second check. Files are only read.

## Architecture

- **Read the inbox** — Unchanged and decided files are skipped. (input: Drive folder; output: New or changed files)
- **Classify and extract** — One schema from the Types sheet. (input: Document text; output: Type, fields, confidence)
- **Check against the document** — Values must be written in the document. (input: Answer + text; output: Problems)
- **Review queue** — Ready for review or Needs review. (input: Status and reasons; output: Queue row)
- **A person decides** — Correct Type or Data first. (input: Queue row; output: Approve or Reject)
- **Record once** — Checked again, recorded once. (input: Approved rows; output: Register and Audit Log)

## Code walkthrough

### 1. One Queue row per file (Code.gs lines 33–61)

```javascript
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
```

The inbox is read in name order. A file whose Last updated matches its Queue row, or whose row is already Recorded or Rejected, is skipped. Every other file is processed and written to its own row, new or existing, and the step is logged.

- **Why:** Running the center again costs nothing and changes nothing for files that are done, and a corrected file replaces its old row instead of adding a second one.
- **Input:** 5 files, 1 unchanged
- **Output:** Inbox: 5 file(s): 2 ready for review, 1 need review, 1 unsupported, 1 unchanged, 0 failed (1187 tokens). Nothing is recorded until a person approves.
- **Watch out:** Comparing dates with === compares objects, so every file would look changed.
- **Modify it:** Count the queue with queueSummary() (Exercise 3).

### 2. Read, ask and judge one file (Code.gs lines 69–82)

```javascript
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
```

Unsupported types and empty files are reported without a request. The text is fenced off as data with the allowed types in the instructions. The answer's problems are collected: Other, field problems, values not in the text and any confidence below High. No problems means Ready for review.

- **Why:** The model proposes; code decides how much to trust it. A person still approves even a Ready row.
- **Input:** Fabrikam invoice.txt
- **Output:** Needs review: Due date is missing; confidence Medium
- **Watch out:** Sending a photo as text sends nothing useful and wastes a request.
- **Modify it:** Accept Medium confidence (Experiment 3).

### 3. A schema built from the Types sheet (Code.gs lines 90–99)

```javascript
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
```

The type must be one of the Types sheet's types or Other. Every field of every type is allowed, with number or string as its JSON type, and confidence comes from a fixed list.

- **Why:** Adding a type or field is a sheet edit, not a code change, and the answer is still checked by code.
- **Input:** Types: Invoice, Contract
- **Output:** enum: Invoice, Contract, Other
- **Watch out:** A field listed twice with two kinds would make the schema contradict itself; typesFrom_() refuses it.
- **Modify it:** Add a Receipt type in the Types sheet.

### 4. Values must be in the document (Code.gs lines 122–130)

```javascript
function notInText_(fields, spec, text) {
  const plain = text.toLowerCase().replace(/(\d),(?=\d{3})/g, "$1");
  return spec.filter(f => f.kind !== "date" && fields[f.name] !== undefined && fields[f.name] !== "").filter(f => {
    const v = String(fields[f.name]).toLowerCase();
    if (f.kind !== "number") return plain.indexOf(v) < 0;
    // 1240.5 matches 1240.50, and 960 matches 960.00, but 240.5 does not match 1240.50.
    const tail = v.indexOf(".") >= 0 ? "0*" : "(\\.0+)?";
    return !new RegExp("(^|[^\\d.])" + v.replace(".", "\\.") + tail + "(?![\\d])").test(plain);
  }).map(f => f.name + " " + fields[f.name] + " is not in the document");
```

Text values must appear in the document, ignoring case. Numbers must appear as a whole number after thousands separators are removed: 1240.5 matches 1,240.50, but 240.5 does not match inside it and 980 does not match 98.

- **Why:** A model can produce a perfectly formatted total that the document never states. Looking for it in the source catches that.
- **Input:** Total 980; document says 98 dollars
- **Output:** Total 980 is not in the document
- **Watch out:** Without removing the separators, every total over 999 would need review (Investigation 2).
- **Modify it:** Also refuse due dates in the past (Exercise 5).

### 5. Approve, check again, record once (Code.gs lines 134–168)

```javascript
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
```

Under a script lock, each row with a decision is handled once. Reject closes it. Approve checks the row's Type and Data again, because the person may have changed them, then appends one Register row unless the File ID is already there, and marks the row Recorded.

- **Why:** The person's decision is the only path into the Register, the data that enters it is checked at that moment, and a second approval never records a file twice.
- **Input:** INV-2026-027 Adatum: Approve
- **Output:** Decisions: 1 recorded, 0 rejected, 0 to check. No file was changed.
- **Watch out:** Skipping the second check lets a person approve a row that still misses a required field (Investigation 3).
- **Modify it:** Accept Approved and Rejected too (Exercise 2).

## Guided build

1. **Look at the center** — Open Types, Queue and the Drive tab. Expected: Which types can a document have? Checkpoint: The sheets are loaded
2. **Read and ask** — Write processFile_(). Click Check Step. Expected: Three files sent, the photo reported. Checkpoint: Files are read and classified
3. **Check the answer** — Write fieldProblems_() and notInText_(). Click Check Step. Expected: Fabrikam needs review: no due date. Checkpoint: Answers are checked against the type and the document
4. **Record decisions** — Write recordDecisions(). Click Check Step. Expected: The approved Adatum invoice is recorded once. Checkpoint: Approved rows are recorded once

## Reflection

- Which documents in your work could be processed this way?
- Which fields must always be checked by a person?
- What would you do with scans and photos?
- Who should be allowed to approve?
- How long should the Register and Audit Log be kept?

