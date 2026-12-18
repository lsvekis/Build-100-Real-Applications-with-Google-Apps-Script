# Project 11 — Personalized Document Generator

Copy a Google Docs template once per spreadsheet row, replace {{placeholders}} such as {{Name}} and {{Start Date}} with that row's values, save each letter in an output folder and record the status and document link back in the sheet, so a second run never creates duplicates.

## Architecture

- **Read rows and IDs** — Find the columns by name and open the template and folder from their saved IDs. (input: Recipients sheet, Script Properties; output: Column map, template File, output Folder)
- **Row to fields** — Every header becomes a placeholder; dates are formatted for people. (input: Header row + one data row; output: { Name, Email, Start Date, Today, … })
- **Skip or continue** — Blank, finished and invalid rows never produce a document. (input: Fields and Status; output: Ready, skipped or already created)
- **Copy and fill** — Copy first, then fill the copy, never the template. (input: Template, folder, fields; output: A filled document)
- **Record results** — The sheet shows what happened to each row. (input: Status and URL per row; output: Updated Status and Document URL columns)

## Code walkthrough

### 1. Find columns by name (Code.gs lines 65–74)

```javascript
function findColumns(headers, names) {
  const cols = {};
  names.forEach(name => {
    const i = headers.map(h => String(h).trim()).indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + DOC_CONFIG.sheet + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
```

The header row is trimmed and searched for each required name, so the columns can be in any order. The result is a map such as { Name: 0, Email: 1, …, "Document URL": 6 }. If a column is missing, the run stops before any document is created, with a message that names the sheet and the column.

- **Why:** People rearrange and rename columns. Looking them up by name keeps the script working, and stopping early avoids half-finished runs.
- **Input:** ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"]
- **Output:** { Name: 0, Email: 1, Company: 2, Plan: 3, "Start Date": 4, Status: 5, "Document URL": 6 }
- **Watch out:** A header typed as "E-mail" is not found; the message tells the user exactly which name is expected.
- **Modify it:** Accept alternative names by mapping "E-mail" to Email before the lookup.

### 2. One row becomes the fields (Code.gs lines 78–86)

```javascript
function buildFields(headers, row, tz, today) {
  const fields = { Today: today };
  headers.forEach((header, i) => {
    const key = String(header).trim();
    if (!key) return;
    const value = row[i];
    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();
  });
  return fields;
```

fields starts with Today. Then every non-empty header becomes a key, and the row's value becomes text: dates through Utilities.formatDate() in the spreadsheet's time zone ("March 23, 2026"), everything else through String(value).trim(). Because the keys come from the headers, adding a Department column makes {{Department}} work without changing code.

- **Why:** The template and the sheet meet in this object. Keeping it generic means the code does not need to know which letter it is producing.
- **Input:** ["Ana Silva", "ana@example.com", "Silva Design", "Team", 2026-03-23, "", ""]
- **Output:** { Today: "March 16, 2026", Name: "Ana Silva", …, "Start Date": "March 23, 2026" }
- **Watch out:** Writing String(date) gives "Mon Mar 23 2026 00:00:00 GMT-0400" in the letter. Format dates on purpose.
- **Modify it:** Add a computed field such as First Name (exercise 3).

### 3. Skip finished and invalid rows (Code.gs lines 39–48)

```javascript
    if (row[cols.Status] === DOC_CONFIG.doneStatus) {
      counts.done++;
      results.push([row[cols.Status], row[cols["Document URL"]]]);
      continue;
    }
    const fields = buildFields(values[0], row, tz, today);
    const problem = validateFields(fields);
    if (problem) {
      counts.skipped++;
      results.push(["Skipped: " + problem, ""]);
```

A row whose Status is already Created is counted and left alone; its existing Status and URL are kept. Otherwise the row is turned into fields and validateFields() returns a reason ("missing name", "invalid email") or an empty string. A reason means the row is skipped and the reason is written to Status, so the person who owns the sheet can fix it and run again.

- **Why:** This is what makes the generator safe to run again and again: it only ever works on new, valid rows.
- **Input:** Dev Patel row with Status "Created"; Cara Nguyen with email cara@example
- **Output:** Dev: already created · Cara: "Skipped: invalid email"
- **Watch out:** Removing the Status check creates a second letter for everyone on every run.
- **Modify it:** Also skip rows whose Plan is not Starter, Team or Pro.

### 4. Copy the template, then fill the copy (Code.gs lines 97–107)

```javascript
function createDocument_(template, folder, fields) {
  const name = fillText(DOC_CONFIG.namePattern, fields);
  const copy = template.makeCopy(name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => {
    body.replaceText("\\{\\{" + escapeRegex_(key) + "\\}\\}", fields[key]);
  });
  const left = findPlaceholders(body.getText());
  doc.saveAndClose();
  return { url: doc.getUrl(), status: left.length ? "Review: " + left.join(", ") + " not filled" : DOC_CONFIG.doneStatus };
```

makeCopy(name, folder) creates a new Google Doc in the output folder and returns it as a File. DocumentApp.openById(copy.getId()) opens that copy, never the template. For every field, replaceText() replaces {{Key}}; the key is escaped because replaceText() takes a regular expression and { } have special meaning. Afterwards findPlaceholders() looks for anything still in braces, and saveAndClose() saves the document.

- **Why:** The copy-then-fill pattern keeps the template reusable, and the leftover check catches typos in the template before the letter is sent.
- **Input:** Template "Welcome Letter Template", fields for Ana Silva
- **Output:** Document "Welcome Letter - Ana Silva" in Generated Letters, status Created
- **Watch out:** Opening template.getId() instead of copy.getId() fills the template itself (investigation 3).
- **Modify it:** Change the document name pattern (exercise 2).

### 5. Write status and links back (Code.gs lines 56–60)

```javascript
  if (results.length) {
    sheet.getRange(2, cols.Status + 1, results.length, 1).setValues(results.map(r => [r[0]]));
    sheet.getRange(2, cols["Document URL"] + 1, results.length, 1).setValues(results.map(r => [r[1]]));
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done);
```

results holds one [Status, URL] pair per data row, in row order, including rows that were skipped or already done. Two setValues() calls write the Status and Document URL columns in one go each, using the column positions found earlier. The log line summarizes the run.

- **Why:** The sheet becomes the record of what was produced. Writing whole columns at once is much faster than one cell at a time.
- **Input:** [["Created", "virtual://docs/…0001"], …, ["Skipped: invalid email", ""], …]
- **Output:** Status and Document URL filled for rows 2–6; log "Created 3, skipped 1, already created 1"
- **Watch out:** Writing results without the rows that were skipped would shift every status up one row.
- **Modify it:** Add a Created On column with the date each document was made.

### 6. IDs from Script Properties (Code.gs lines 125–133)

```javascript
function getTemplate_() {
  const id = PropertiesService.getScriptProperties().getProperty(DOC_CONFIG.templateProperty);
  if (!id) {
    throw new Error("Script Property " + DOC_CONFIG.templateProperty + " is missing. Run setupDocumentGenerator() first.");
  }
  try {
    return DriveApp.getFileById(id);
  } catch (e) {
    throw new Error("Template not found. Check Script Property " + DOC_CONFIG.templateProperty + " (" + id + ").");
```

The template ID is read from Script Properties. A missing property stops the run and says which setup function to run. If the ID exists but Drive cannot find the file, the try…catch replaces Drive's generic error with a message naming the property and the ID, which is what the user needs to fix it.

- **Why:** IDs differ in every account. Keeping them out of the code means the same code works for every user, and good errors make setup problems quick to solve.
- **Input:** TEMPLATE_ID = virtual-template-deleted
- **Output:** Exception: Template not found. Check Script Property TEMPLATE_ID (virtual-template-deleted).
- **Watch out:** Hard-coding the ID works on your account only, and silently breaks for anyone else who installs the script.
- **Modify it:** Check that the template is a Google Doc with getMimeType() before using it.

## Guided build

1. **Load the recipients and template** — Open the Data tab and click Load Sample Data. Then open the Run tab and look at the Drive and Docs tab of the virtual workspace. Expected: Recipients sheet with 5 rows; Welcome Letter Template in the virtual Drive. Checkpoint: Recipients and template are loaded
2. **Read the sheet and open the files** — Find the columns with findColumns() and open the template and folder from Script Properties. Click Check Step. Expected: 5 rows · template Welcome Letter Template · folder Generated Letters. Checkpoint: Columns, template and folder are found
3. **Decide which rows are ready** — Write buildFields() and validateFields(), and skip finished and invalid rows. Click Check Step. Expected: Ready 3, skipped 1, already created 1; no documents yet. Checkpoint: Rows are classified
4. **Copy and fill the template** — Add createDocument_(): makeCopy() into the folder, openById() the copy, replaceText() every field. Click Check Step. Expected: Three letters in Generated Letters; Ana's letter is fully filled; the template is unchanged. Checkpoint: Letters are created and filled
5. **Record the results** — Write Status and Document URL back to the sheet. Click Check Step (it runs twice). Expected: Status and links filled; the second run creates nothing new. Checkpoint: Status recorded and reruns are safe

## Reflection

- Which document do you write repeatedly with small changes?
- Which columns would your template need?
- Who should be allowed to edit the template?
- What should happen when a person's details change after their letter was created?
- How would you prove which letters were produced last month?

