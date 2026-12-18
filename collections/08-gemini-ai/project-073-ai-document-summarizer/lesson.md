# Project 73 — AI Document Summarizer

A summarizer for the Google Docs listed in a sheet: a short summary, key points and action items with owners and due dates. A document is only read and sent when its Share with AI box is ticked. Each document is its own request, so one failure never stops the others; a fingerprint of the text means unchanged documents are never summarized twice; and owners or dates the model wrote that do not appear in the document are removed and reported. The documents themselves are never changed.

## Architecture

- **Check consent** — Unticked rows are never opened. (input: Documents row; output: Shared or not)
- **Read and fingerprint** — Unchanged documents are skipped. (input: Document ID; output: Text, fingerprint)
- **Summarize** — One request per document. (input: Text (≤ 6000 characters); output: Summary JSON)
- **Check against the text** — Owners and dates must appear in the document. (input: Action items; output: Checked actions, notes)
- **Write the row** — Status explains everything. (input: Row result; output: Columns B–H)

## Code walkthrough

### 1. Consent first, then read (Code.gs lines 44–57)

```javascript
function summarizeRow_(id, r) {
  const title = String(r[1]);
  if (r[2] !== true) return { count: "notShared", write: [title, r[2], r[3], r[4], r[5], r[6], "Not shared: tick Share with AI to summarize"] };
  let doc;
  try {
    doc = DocumentApp.openById(id);
  } catch (e) {
    return { count: "failed", write: [title, true, r[3], r[4], r[5], r[6], "Failed: cannot open this document"] };
  }
  const text = doc.getBody().getText().trim();
  const name = doc.getName();
  if (!text) return { count: "failed", write: [name, true, "", "", "", "", "Failed: the document is empty"] };
  const fingerprint = promptId_(text);
  if (fingerprint === r[6] && String(r[3]).trim()) return { count: "unchanged" };
```

A row whose Share with AI box is not ticked is never opened. Otherwise the document is opened by ID (a wrong ID becomes a Failed status), its text is read, and its fingerprint is compared with the one stored after the last summary: the same text means nothing to do.

- **Why:** Documents often hold confidential details. A per-document opt-in keeps people in control of what is sent, and the fingerprint keeps costs at zero for documents nobody changed.
- **Input:** Supplier contract, unticked
- **Output:** Not shared: tick Share with AI to summarize
- **Watch out:** Treating anything other than a ticked box as consent would send confidential documents (Investigation 2).
- **Modify it:** Skip documents with fewer than 40 words (Exercise 5).

### 2. Summary, points and actions in one schema (Code.gs lines 74–87)

```javascript
function summarySchema() {
  return {
    type: "object",
    required: ["summary", "keyPoints", "actionItems"],
    properties: {
      summary: { type: "string", maxLength: 600 },
      keyPoints: { type: "array", maxItems: SUMMARY.maxPoints, items: { type: "string", maxLength: 160 } },
      actionItems: {
        type: "array",
        maxItems: SUMMARY.maxActions,
        items: {
          type: "object",
          required: ["task", "owner", "due"],
          properties: { task: { type: "string", maxLength: 160 }, owner: { type: "string" }, due: { type: "string" } },
```

The answer must have a summary of at most 600 characters, at most five key points and at most eight action items, each with a task, an owner and a due date (empty strings allowed).

- **Why:** Fixed fields make the output easy to place in columns and easy to check.
- **Input:** Meeting notes
- **Output:** summary, 3 key points, 3 actions
- **Watch out:** Too-loose limits produce summaries longer than the document.
- **Modify it:** Fewer key points (Exercise 2).

### 3. Owners and dates must come from the text (Code.gs lines 95–106)

```javascript
function checkSummary(data, text) {
  const notes = [];
  const lower = text.toLowerCase();
  const actions = data.actionItems.map(a => {
    const out = { task: a.task, owner: a.owner.trim(), due: a.due.trim() };
    if (out.owner && lower.indexOf(out.owner.toLowerCase()) < 0) {
      notes.push("owner " + out.owner + " is not in the document");
      out.owner = "";
    }
    if (out.due && (!/^\d{4}-\d{2}-\d{2}$/.test(out.due) || text.indexOf(out.due) < 0)) {
      notes.push("due date " + out.due + " is not in the document");
      out.due = "";
```

Each owner must appear in the document (ignoring letter case) and each due date must be in yyyy-mm-dd form and appear in the document. Anything else is removed and a note explains what was removed.

- **Why:** A summary that assigns a task to the wrong person, or invents a deadline, is worse than no summary.
- **Input:** owner Dana Roy
- **Output:** owner removed; note: owner Dana Roy is not in the document
- **Watch out:** Dropping the presence check lets a correctly formatted but invented date through.
- **Modify it:** Also check that owners are in a People sheet.

### 4. Errors stay in their row (Code.gs lines 60–69)

```javascript
    const answer = askGemini_(buildPrompt_(SUMMARY.instructions, text.slice(0, SUMMARY.maxChars)), summarySchema(), name);
    if (!answer) return { count: "waiting", write: [name, true, r[3], r[4], r[5], r[6], "Waiting for a pasted answer in AI Exchange"] };
    const checked = checkSummary(answer.data, text);
    const notes = checked.notes.concat(shortened ? ["first " + SUMMARY.maxChars + " characters only"] : []);
    return {
      count: "summarized", tokens: answer.tokens,
      write: [name, true, checked.summary, checked.keyPoints.map(p => "• " + p).join("\n"), checked.actions.map(formatAction).join("\n"), fingerprint, "Summarized" + (notes.length ? ": " + notes.join("; ") : "")],
    };
  } catch (e) {
    return { count: "failed", write: [name, true, r[3], r[4], r[5], r[6], "Failed: " + e.message] };
```

The request, the schema check and the content check run inside try. Any error becomes Failed: and the message for that document, keeping its previous summary and fingerprint, while the loop carries on with the next document.

- **Why:** A summary run over twenty documents should not stop because one answer broke the schema.
- **Input:** Seven key points for the meeting notes
- **Output:** Meeting: Failed …; brief: Summarized
- **Watch out:** Clearing the old summary on failure would lose good data.
- **Modify it:** Count failures per document and stop retrying after three.

### 5. One line that says what happened (Code.gs lines 26–39)

```javascript
function summarizeDocuments() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SUMMARY.sheet);
  const values = sh.getDataRange().getValues();
  const counts = { summarized: 0, unchanged: 0, notShared: 0, waiting: 0, failed: 0, tokens: 0 };
  values.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim();
    if (!id) return;
    const out = summarizeRow_(id, r);
    counts[out.count]++;
    counts.tokens += out.tokens || 0;
    if (out.write) sh.getRange(i + 2, 2, 1, 7).setValues([out.write]);
  });
  const message = "Summarized " + counts.summarized + " document(s), " + counts.unchanged + " unchanged, " + counts.notShared + " not shared, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens).";
  console.log(message);
```

The loop counts every outcome (summarized, unchanged, not shared, waiting, failed) and the tokens used, writes only the rows that changed, and ends with one log line.

- **Why:** When a job runs over many documents, one clear summary line tells you at a glance whether to look closer.
- **Input:** 3 rows
- **Output:** Summarized 2 document(s), 0 unchanged, 1 not shared, 0 failed (859 tokens).
- **Watch out:** Writing unchanged rows would hide when a summary was really made.
- **Modify it:** Append each run's counts to a Usage sheet.

## Guided build

1. **Look at the documents** — Open Documents, then the Drive tab. Expected: Which document must never be sent? Checkpoint: The list is loaded
2. **Summarize one row** — Write summarizeRow_(). Click Check Step. Expected: Two documents summarized, one not shared. Checkpoint: Shared documents are summarized
3. **Check owners and dates** — Write checkSummary(). Click Check Step. Expected: Dana Roy and 2026-04-15 are removed. Checkpoint: Invented owners and dates are removed
4. **Describe the answer** — Write summarySchema(). Click Check Step: one answer has seven key points. Expected: The meeting row fails; the brief is still summarized. Checkpoint: Oversized answers are refused

## Reflection

- Which documents do people skim and forget?
- Which of them must never leave your organization?
- Which fields would you trust without checking?
- How would you tell people a summary is AI-generated?
- Who owns an action item the summary got wrong?

