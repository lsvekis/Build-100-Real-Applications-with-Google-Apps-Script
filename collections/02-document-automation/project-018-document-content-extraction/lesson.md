# Project 18 — Document Content Extraction Application

Read every Google Doc in a folder and turn it into one row of a sheet: document metadata (last updated, title, words, tables) plus the fields you list, found in "Label: value" lines or two-column tables. Unchanged documents are not read again, removed ones are flagged, and documents are never modified.

## Architecture

- **Fields and history** — What to look for and what is already known. (input: Fields, Extracted; output: Field list and previous rows by ID)
- **Read the body** — Paragraphs, list items and tables. (input: Document body; output: Plain records)
- **Extract fields** — Label: value or a table row. (input: Records, fields; output: Values and issues)
- **Convert** — Typed values or a clear issue. (input: "$12,000.00"; output: 12000)
- **Reconcile** — Read only what changed. (input: Folder files, previous rows; output: Extracted, Unchanged, Removed, Skipped)

## Code walkthrough

### 1. Previous rows by document ID (Code.gs lines 167–178)

```javascript
function readPrevious_(ss) {
  const sheet = ss.getSheetByName(EXT_CONFIG.outputSheet);
  const map = new Map();
  if (!sheet || sheet.getLastRow() < 2) return map;
  const values = sheet.getDataRange().getValues();
  const header = values[0].map(h => String(h).trim());
  values.slice(1).forEach(row => {
    const record = {};
    header.forEach((h, i) => { record[h] = row[i]; });
    if (record["Document ID"]) map.set(String(record["Document ID"]), record);
  });
  return map;
```

The Extracted sheet from the last run is read into a Map keyed by Document ID. Each row becomes an object keyed by the header names, so it can be reused even if the field columns have changed since.

- **Why:** The sheet itself is the memory between runs; no extra storage is needed.
- **Input:** 2 earlier rows
- **Output:** Map { "virtual-doc-lakeside" → { Document, …, Status }, "virtual-doc-old" → … }
- **Watch out:** Keying by name instead of ID would treat a renamed document as new.
- **Modify it:** Also remember when each row was last extracted.

### 2. The body as plain records (Code.gs lines 86–107)

```javascript
function readBody_(body) {
  const out = [];
  for (let i = 0; i < body.getNumChildren(); i++) {
    const el = body.getChild(i);
    const type = el.getType();
    if (type === DocumentApp.ElementType.PARAGRAPH) {
      out.push({ type: "PARAGRAPH", heading: String(el.asParagraph().getHeading()), text: el.asParagraph().getText() });
    } else if (type === DocumentApp.ElementType.LIST_ITEM) {
      out.push({ type: "LIST_ITEM", text: el.asListItem().getText() });
    } else if (type === DocumentApp.ElementType.TABLE) {
      const table = el.asTable();
      const rows = [];
      for (let r = 0; r < table.getNumRows(); r++) {
        const row = table.getRow(r);
        const cells = [];
        for (let c = 0; c < row.getNumCells(); c++) cells.push(row.getCell(c).getText());
        rows.push(cells);
      }
      out.push({ type: "TABLE", rows });
    }
  }
  return out;
```

Every child of the body is checked with getType(). Paragraphs and list items keep their text (paragraphs also their heading). Tables become an array of rows of cell text, read with getNumRows(), getRow(), getNumCells() and getCell(). Anything else (page breaks, rules) is ignored.

- **Why:** After this step, extraction is ordinary JavaScript on arrays and objects that unit tests can build by hand.
- **Input:** Northwind's body
- **Output:** [{ PARAGRAPH TITLE "Service Agreement" }, …, { TABLE rows: 3 }, { LIST_ITEM … }]
- **Watch out:** Calling asParagraph() on a table throws; check the type first.
- **Modify it:** Also read the document's header and footer.

### 3. Labels in text and in tables (Code.gs lines 131–150)

```javascript
function extractFields(elements, fields) {
  const pairs = [];
  elements.forEach(e => {
    if (e.type === "TABLE") {
      e.rows.forEach(r => { if (r.length >= 2) pairs.push([r[0], r[1]]); });
    } else {
      const i = e.text.indexOf(":");
      if (i > 0) pairs.push([e.text.slice(0, i), e.text.slice(i + 1)]);
    }
  });
  const values = {};
  const issues = [];
  fields.forEach(f => {
    const pair = pairs.find(p => p[0].trim().toLowerCase() === f.label);
    if (!pair) { values[f.field] = ""; issues.push(f.field + " not found"); return; }
    const converted = convertValue(pair[1].trim(), f.type);
    values[f.field] = converted === null ? "" : converted;
    if (converted === null) issues.push(f.field + " is not a " + (f.type === "date" ? "date (yyyy-mm-dd)" : f.type));
  });
  return { values, issues };
```

First every possible label/value pair is collected: from text, the part before the first colon and the part after it; from tables, the first two cells of each row. Then, for each field, the first pair whose label matches (trimmed, lower case) is used and converted by type. A field with no pair, or a value that cannot be converted, is left empty and described in issues.

- **Why:** People write "Client: …" in a paragraph, a list or a table; all three work the same way.
- **Input:** Northwind records, 4 fields
- **Output:** { Client: "Northwind Traders", Contract Value: 12000, Start Date: Date, Account Owner: "Ana Silva" }
- **Watch out:** Requiring more than two cells (r.length > 2) would ignore every two-column table (investigation 3).
- **Modify it:** Use the last match instead of the first.

### 4. Convert or report (Code.gs lines 154–163)

```javascript
function convertValue(text, type) {
  if (type === "number") {
    const clean = text.replace(/[$€£,\s]/g, "");
    return clean !== "" && !isNaN(Number(clean)) ? Number(clean) : null;
  }
  if (type === "date") {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }
  return text;
```

Numbers: currency signs, spaces and commas are removed, and the rest must be a number; an empty string is not. Dates: only yyyy-mm-dd is accepted and becomes a Date at midnight in the script time zone. null means "could not convert", which the caller turns into an issue.

- **Why:** A typed sheet can be summed and sorted; a clear issue is better than a wrong guess such as reading 04/05 as April or May.
- **Input:** "April 15 2026", "date"
- **Output:** null → "Start Date is not a date (yyyy-mm-dd)"
- **Watch out:** Number("") is 0, so without the empty check a blank value would become 0.
- **Modify it:** Accept "April 15, 2026" with a month-name pattern.

### 5. Skip what has not changed (Code.gs lines 39–42)

```javascript
    const before = previous.get(id);
    if (before && before["Last Updated"] instanceof Date && before["Last Updated"].getTime() === file.getLastUpdated().getTime()) {
      counts.unchanged++;
      rows.push(rowFor_(header, Object.assign({}, before, { Status: EXT_CONFIG.unchanged })));
```

If the document had a row last time and its stored Last Updated is the same moment as getLastUpdated() now (compared with getTime()), the old row is reused with Status Unchanged and the document is not opened.

- **Why:** Opening documents is the slow part; most documents in a folder do not change between runs.
- **Input:** Lakeside, stored 2026-03-02, file 2026-03-02
- **Output:** Previous row, Status Unchanged
- **Watch out:** a === b on two Date objects is false even when they hold the same time (investigation 2).
- **Modify it:** Re-read every document once a week regardless.

### 6. Reconcile and rewrite (Code.gs lines 55–60)

```javascript
  previous.forEach((record, id) => {
    if (seen.has(id)) return;
    counts.removed++;
    rows.push(rowFor_(header, Object.assign({}, record, { Status: EXT_CONFIG.removed })));
  });
  rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
```

IDs seen in the folder were added to a Set. Any previous row whose ID was not seen belongs to a document that was moved or deleted; it is kept with Status "Removed from folder" so the history is not lost. All rows are then sorted by Document and the sheet is cleared and rewritten in one call.

- **Why:** The sheet always matches the folder, and nothing disappears without a trace.
- **Input:** Previous: Lakeside, Old Client; seen: Northwind, Blue Harbor, Lakeside, scan
- **Output:** Old Client · Removed from folder
- **Watch out:** Dropping unseen rows would lose the record of contracts that were moved by mistake.
- **Modify it:** Remove rows that have been Removed for more than 90 days.

## Guided build

1. **Load the fields and folder** — Open the Data tab and click Load Sample Data. Look at the Signed Contracts folder in the Drive and Docs tab. Expected: Fields and Extracted sheets. Checkpoint: Fields and folder are loaded
2. **Read the fields and history** — Read the Fields sheet and the previous Extracted rows. Click Check Step. Expected: 4 fields … · 2 earlier rows. Checkpoint: Fields and history are read
3. **Read each document's body** — Write readBody_() and list what each document contains. Click Check Step. Expected: Northwind: 5 paragraphs, 1 list item, 1 table; the PDF is not a Google Doc. Checkpoint: Bodies are read
4. **Extract, convert and reconcile** — Write summarize(), extractFields() and convertValue(), and handle unchanged and removed documents. Click Check Step. Expected: Extracted 2, unchanged 1, removed 1, skipped 1. Checkpoint: Documents are reconciled
5. **Write the Extracted sheet** — Rewrite the sheet with the header and sorted rows. Click Check Step (it runs twice). Expected: Five rows; on the second run every Google Doc is Unchanged. Checkpoint: Sheet written and reruns are cheap

## Reflection

- Which information in your documents is copied into sheets by hand today?
- What labels would make your documents easier to extract?
- How should unreadable values be handled in your process?
- Who should be told when a document disappears from the folder?
- What should never be extracted into a shared sheet?

