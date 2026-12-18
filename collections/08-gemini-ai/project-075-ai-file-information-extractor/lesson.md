# Project 75 — AI File Information Extractor

An extractor that reads the Google Docs and text files in one Drive folder and pulls the fields listed in a Fields sheet (vendor, value, dates, notice period, or anything you add) into a table, one row per file. The JSON schema and the prompt are built from the Fields sheet, so new fields need no code. Every value is checked: dates must be real dates, and text and numbers must appear in the file. Unchanged files are skipped, unsupported types are listed but never sent, and the files are only read.

## Architecture

- **Read Fields** — A wrong type stops the run with the row number. (input: Fields sheet; output: Field list)
- **List the folder** — Unchanged files are skipped. (input: EXTRACT_FOLDER_ID; output: New or changed files)
- **Read the text** — Only Docs and text files. (input: A file; output: Text or Skipped)
- **Extract** — Schema from Fields. (input: Text and field list; output: Values by field)
- **Check values** — Type and presence in the file. (input: Values; output: Cells and issues)
- **Write the row** — Same row for the same file. (input: Row; output: Extracted)

## Code walkthrough

### 1. The schema comes from a sheet (Code.gs lines 92–97)

```javascript
function fieldSchema(fields) {
  const properties = {};
  fields.forEach(f => {
    properties[f.name] = { type: f.type === "number" ? "number" : "string", description: f.description };
  });
  return { type: "object", required: fields.filter(f => f.required).map(f => f.name), properties: properties };
```

Each row of Fields becomes one property: numbers stay numbers, text and dates are strings, and the description goes along. Required fields are listed in required. describe_() turns the same rows into prompt lines, so the prompt and the schema always agree.

- **Why:** The people who know which details matter can change them in a sheet. No code change, no developer.
- **Input:** 5 Fields rows
- **Output:** { type: object, required: [Vendor, Contract value, Start date], properties: … }
- **Watch out:** A field added to the schema but not to the prompt (or the reverse) confuses the model; building both from one list prevents it.
- **Modify it:** Add a Payment terms text field in the sheet (Experiment 1).

### 2. Read only what can be read (Code.gs lines 70–75)

```javascript
function extractFile_(file, fields) {
  const blank = fields.map(() => "");
  if (SUPPORTED.indexOf(file.getMimeType()) < 0) return { count: "unsupported", values: blank, status: "Skipped: " + file.getMimeType() + " is not read (save it as a Google Doc first)" };
  try {
    const text = file.getMimeType() === MimeType.GOOGLE_DOCS ? DocumentApp.openById(file.getId()).getBody().getText() : file.getBlob().getDataAsString();
    if (!text.trim()) return { count: "failed", values: blank, status: "Failed: the file is empty" };
```

Google Docs are read with DocumentApp and plain text files with getBlob().getDataAsString(). Every other type is listed with Skipped: and its type, and is never read or sent.

- **Why:** getDataAsString() on a PDF or Word file returns unreadable characters. Sending them would cost tokens and invite invented answers.
- **Input:** Scanned lease.pdf
- **Output:** Skipped: application/pdf is not read (save it as a Google Doc first)
- **Watch out:** Accepting every type sends garbage to the model (Investigation 2).
- **Modify it:** Also read CSV files as text.

### 3. Every value must be in the file (Code.gs lines 101–115)

```javascript
function checkValues(fields, data, text) {
  const issues = [];
  const plain = text.toLowerCase().replace(/,/g, "");
  const values = fields.map(f => {
    const v = data[f.name];
    if (v === undefined || v === "") {
      if (f.required) issues.push(f.name + " is missing");
      return "";
    }
    if (f.type === "date" && !realDate_(v)) {
      issues.push(f.name + " is not a real yyyy-mm-dd date");
      return "";
    }
    if (plain.indexOf(String(v).toLowerCase().replace(/,/g, "")) < 0) {
      issues.push(f.name + " is not in the file");
```

A missing value is fine for an optional field and an issue for a required one. A date must be a real yyyy-mm-dd date. Any other value must appear in the file, ignoring letter case and thousands separators. A value that fails is left empty and the reason goes into Status.

- **Why:** An empty cell with a reason is safe; a confident wrong vendor in a finance table is not.
- **Input:** Vendor: Fabrikam Foods Inc.
- **Output:** Check: Vendor is not in the file
- **Watch out:** Skipping the presence check lets invented values into the table.
- **Modify it:** Also check that End date is after Start date.

### 4. Impossible dates are refused (Code.gs lines 124–127)

```javascript
function realDate_(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === v;
```

The text must look like yyyy-mm-dd, and turning it into a date and back must give the same text. 2026-02-30 becomes 2026-03-02, so it is refused.

- **Why:** A model asked for a date may produce one that has the right shape but does not exist.
- **Input:** 2026-02-30
- **Output:** false
- **Watch out:** A format-only check lets impossible dates through.
- **Modify it:** Refuse dates before 2000.

### 5. Unchanged files cost nothing (Code.gs lines 41–52)

```javascript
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
```

Each file's row is found by its ID. When the stored Last updated matches the file's time (to the second), the file is skipped. A changed file is read again and its row is updated in place; a new file gets the next empty row.

- **Why:** Contract folders change slowly. Reading only new and changed files keeps cost and data sharing to a minimum.
- **Input:** Northwind unchanged, Contoso updated
- **Output:** 1 unchanged, Contoso row 3 updated
- **Watch out:** Comparing milliseconds would never match after Sheets rounds to the second (Investigation 3).
- **Modify it:** Add a menu item that clears column C to extract everything again.

## Guided build

1. **Look at the fields** — Open Fields, then the Drive tab. Expected: Which file can the script not read? Checkpoint: Fields are loaded
2. **Extract one file** — Write extractFile_(). Click Check Step. Expected: Three files sent, the PDF skipped. Checkpoint: Supported files are extracted
3. **Check the values** — Write checkValues(). Click Check Step. Expected: Fabrikam needs a check. Checkpoint: Values are checked against the file
4. **Describe the answer** — Write fieldSchema(). Click Check Step: one answer uses Supplier instead of Vendor. Expected: The Northwind row fails; the others are extracted. Checkpoint: Answers must use the field names

## Reflection

- Which documents do you copy details out of by hand?
- Which fields are safe to extract automatically?
- Which must a person confirm?
- Which files may not be sent to an AI service?
- How would you handle scanned PDFs?

