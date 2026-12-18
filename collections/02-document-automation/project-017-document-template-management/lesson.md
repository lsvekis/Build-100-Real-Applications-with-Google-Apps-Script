# Project 17 — Document Template Management System

Keep a library of reusable Google Docs templates healthy: list the placeholders in every registered template, check the ones its category requires, catch broken braces and deleted documents, and find templates in the Templates folder that nobody registered, without changing any template.

## Architecture

- **Library and rules** — Each category lists what it needs. (input: Template Library, Categories; output: Rows and required lists)
- **Scan** — Every {{name}}, once. (input: Document text; output: { names, balanced })
- **Issues** — Compare found with required. (input: Scan, required list; output: List of issues)
- **Unregistered** — Files nobody registered. (input: Templates folder, registered IDs; output: New rows)
- **Register** — Report; never modify templates. (input: Results; output: Updated and appended rows)

## Code walkthrough

### 1. Required placeholders per category (Code.gs lines 65–72)

```javascript
function readRequired(values) {
  const cols = findColumns(values[0], TPL_CONFIG.categoryColumns, TPL_CONFIG.categoriesSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Category]).trim();
    if (name) map.set(name, String(row[cols.Required]).split(/[;,]/).map(s => s.trim()).filter(Boolean));
  });
  return map;
```

Each Categories row lists the placeholders every template in that category must contain, separated by semicolons or commas. They are split, trimmed and stored in a Map by category name.

- **Why:** Generators depend on these placeholders; listing them once lets the audit check every template the same way.
- **Input:** ["Invoices", "Client; ITEMS; Total"]
- **Output:** Map { "Invoices" → ["Client", "ITEMS", "Total"] }
- **Watch out:** Without trim(), " ITEMS" never matches ITEMS (investigation 2).
- **Modify it:** Add an Optional column for placeholders that are allowed but not required.

### 2. Find every placeholder (Code.gs lines 79–88)

```javascript
function scanPlaceholders(text) {
  const names = [];
  const re = /\{\{\s*([^{}]+?)\s*\}\}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (names.indexOf(m[1]) < 0) names.push(m[1]);
  }
  const opens = (text.match(/\{\{/g) || []).length;
  const closes = (text.match(/\}\}/g) || []).length;
  return { names, balanced: opens === closes };
```

The regular expression matches {{, optional spaces, a name without braces (captured), optional spaces and }}. With the g flag, each exec() call continues after the previous match and returns null at the end. Names are added once, in order of first appearance. Separately, every {{ and every }} is counted; a different number means a brace is missing somewhere.

- **Why:** A template's placeholders are its contract with the script that fills it.
- **Input:** "! Proposal for {Client}}\n{{SERVICES}}\n{{PRICING}}"
- **Output:** { names: ["SERVICES", "PRICING"], balanced: false }
- **Watch out:** Without the g flag, exec() returns the first match every time and the loop never ends.
- **Modify it:** Also list placeholders that use single braces, such as {Name}.

### 3. Turn a scan into issues (Code.gs lines 92–101)

```javascript
function templateIssues(scan, required) {
  if (!scan) return ["document not found"];
  const issues = [];
  if (!required) {
    issues.push("unknown category");
  } else {
    required.filter(name => scan.names.indexOf(name) < 0).forEach(name => issues.push("missing {{" + name + "}}"));
  }
  if (!scan.balanced) issues.push("unbalanced braces");
  return issues;
```

A null scan means the document could not be opened: that is the only issue reported. An unknown category is reported instead of missing placeholders, because nothing is known about what it requires. Otherwise every required name not in scan.names becomes "missing {{name}}". Unbalanced braces come last.

- **Why:** Issues in a fixed order are easy to read and to test.
- **Input:** names [Invoice Number, Client, ITEMS], required [Client, ITEMS, Total]
- **Output:** ["missing {{Total}}"]
- **Watch out:** Checking required placeholders when the document is missing would list every one as missing and hide the real problem.
- **Modify it:** Report placeholders that are not required by the category as "extra".

### 4. Read without stopping (Code.gs lines 105–109)

```javascript
function scanDocument_(id) {
  try {
    return scanPlaceholders(DocumentApp.openById(id).getBody().getText());
  } catch (e) {
    return null;
```

DocumentApp.openById() throws when the ID is wrong, the document was deleted or it is not shared with you. The catch turns that into null, so the audit records "document not found" for that row and continues with the next one.

- **Why:** An audit must report every problem, not stop at the first.
- **Input:** "virtual-template-deleted"
- **Output:** null, so the row is reported as document not found
- **Watch out:** Catching every error hides other causes too; the Issues text says "not found" because that is by far the most common one.
- **Modify it:** Record the error message in a Notes column.

### 5. Find unregistered templates (Code.gs lines 114–123)

```javascript
function findUnregistered_(folder, registered, today) {
  const rows = [];
  const files = folder.getFilesByType(MimeType.GOOGLE_DOCS);
  while (files.hasNext()) {
    const file = files.next();
    if (registered.has(file.getId())) continue;
    const scan = scanDocument_(file.getId());
    rows.push([file.getName(), "", file.getId(), TPL_CONFIG.newStatus, scan ? scan.names.join(", ") : "", "not registered", today]);
  }
  return rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
```

getFilesByType(MimeType.GOOGLE_DOCS) lists only Google Docs in the Templates folder. Any whose ID is not in the registered Set becomes a new row with Status Needs review, its placeholders and Issues "not registered". Rows are sorted by name so the result does not depend on Drive's order.

- **Why:** Templates added straight to the folder are found and described instead of being forgotten.
- **Input:** 5 Google Docs, 4 registered IDs (one retired)
- **Output:** [["Meeting Notes Template", "", …, "Needs review", "Meeting, Date", "not registered", today]]
- **Watch out:** If retired IDs were not added to the Set, retired templates would reappear as unregistered (investigation 3).
- **Modify it:** Also look one level down, in subfolders of Templates.

### 6. Duplicates and retired rows (Code.gs lines 38–40)

```javascript
    const duplicate = registered.has(id);
    registered.add(id);
    if (row[cols.Status] === TPL_CONFIG.retiredStatus) { counts.retired++; out.push(keep); continue; }
```

Before anything else, the row's ID is checked against the Set (a second registration is a duplicate) and added to it. Only then are retired rows skipped, so retired IDs still count as registered. Retired rows keep their earlier Placeholders, Issues and Last Checked.

- **Why:** Order matters: the Set must know about every registered ID, active or not.
- **Input:** Old Letter 2024, Retired
- **Output:** Unchanged row; its ID is registered
- **Watch out:** Moving registered.add() below the retired check makes retired templates look unregistered.
- **Modify it:** Report Retired rows whose document no longer exists.

## Guided build

1. **Load the library** — Open the Data tab and click Load Sample Data. Look at the Templates folder in the Drive and Docs tab. Expected: Template Library and Categories sheets. Checkpoint: Library and folder are loaded
2. **Read the library and rules** — Read Template Library and the required placeholders. Click Check Step. Expected: 5 templates · categories: Letters, Invoices, Proposals, Certificates. Checkpoint: Library and rules are read
3. **Scan templates for issues** — Write scanPlaceholders() and templateIssues(). Click Check Step. Expected: One line per active template with its placeholders and issues. Checkpoint: Templates are scanned
4. **Find unregistered templates** — Write findUnregistered_() and count everything. Click Check Step. Expected: Checked 4, with issues 3, retired 1, unregistered 1. Checkpoint: Folder is compared
5. **Record the audit** — Write the results and append new rows. Click Check Step (it runs twice). Expected: Results written, one row appended; the second run appends nothing. Checkpoint: Audit recorded and reruns are safe

## Reflection

- How many templates does your team really have, and where are they?
- Who should be allowed to retire a template?
- Which placeholders do your generators depend on?
- How often should an audit like this run?
- What should happen when a template's owner leaves?

