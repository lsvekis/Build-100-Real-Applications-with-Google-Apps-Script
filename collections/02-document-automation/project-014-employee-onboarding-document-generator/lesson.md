# Project 14 — Employee Onboarding Document Generator

Create a welcome pack for every new employee from one Google Docs template: fill in role, manager and start date, insert the department's first-week checklist as a numbered list, remove the remote-work section for office staff and record each document link in the sheet.

## Architecture

- **Employees and departments** — Department details are typed once. (input: Employees, Departments; output: Rows and a Map of departments)
- **Fields and dates** — Ship By is 7 days before the start. (input: One employee row; output: Fields with Start Date and Ship By)
- **Copy and fill** — The template is never edited. (input: Template, fields; output: A filled copy in Onboarding Packs)
- **Checklist** — One placeholder becomes many elements. (input: Checklist items; output: Numbered list items)
- **Optional section** — Heading to next heading. (input: Location; output: Remote setup kept or removed)

## Code walkthrough

### 1. Departments as a lookup (Code.gs lines 69–81)

```javascript
function readDepartments(values) {
  const cols = findColumns(values[0], ONB_CONFIG.departmentColumns, ONB_CONFIG.departmentsSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Department]).trim();
    if (name) map.set(name, { name, buddy: String(row[cols.Buddy]).trim(), checklist: checklistItems(row[cols.Checklist]) });
  });
  return map;
}

/** "A; B\nC" → ["A", "B", "C"]. Items can be separated by semicolons or line breaks. */
function checklistItems(text) {
  return String(text).split(/[;\n]/).map(s => s.trim()).filter(Boolean);
```

Each Departments row becomes a Map entry: the buddy and the checklist. checklistItems() splits the Checklist cell on semicolons or line breaks, trims each part and drops empty ones, so "A; B;" gives two items. The employee loop then looks the department up by name.

- **Why:** A department's checklist changes in one cell and every new pack picks it up.
- **Input:** ["Sales", "Omar Haddad", "Complete CRM training; Shadow two client calls; Review the price list"]
- **Output:** Map { "Sales" → { buddy: "Omar Haddad", checklist: [3 items] } }
- **Watch out:** Commas inside one item are allowed; a checklist written with commas instead of semicolons becomes a single item (investigation 1).
- **Modify it:** Add a Documents column with links new starters must read.

### 2. Fields and the shipping date (Code.gs lines 49–55)

```javascript
    const fields = {
      "First Name": firstName(name), Name: name, Role: String(row[cols.Role]).trim(), Department: dept.name,
      Manager: String(row[cols.Manager]).trim(), Buddy: dept.buddy,
      "Start Date": Utilities.formatDate(start, tz, ONB_CONFIG.dateFormat),
      "Ship By": Utilities.formatDate(addDays_(start, -ONB_CONFIG.shipDaysBefore, tz), tz, ONB_CONFIG.dateFormat)
    };
    const remote = String(row[cols.Location]).trim().toLowerCase() === "remote";
```

fields maps each placeholder name to its text. First Name is the first word of Name. Start Date is formatted with the weekday (EEEE). Ship By is calculated by addDays_(), which reads the year, month and day in the spreadsheet's time zone and builds a new date with day − 7; JavaScript rolls March 16 − 7 into the previous month correctly. remote is true only when Location, trimmed and lower-cased, is "remote".

- **Why:** Calendar arithmetic by day number is safe across month ends and daylight-saving changes.
- **Input:** Start Date Monday, March 23, 2026
- **Output:** Ship By Monday, March 16, 2026
- **Watch out:** start − 7 × 86400000 ms is one hour off when the clocks change, which can move the date.
- **Modify it:** Ship 10 business days before the start (skip weekends).

### 3. Copy, fill, shape (Code.gs lines 95–105)

```javascript
function createOnboardingDoc_(template, folder, fields, checklist, remote) {
  const copy = template.makeCopy("Onboarding - " + fields.Name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  insertChecklist_(body, checklist.length ? checklist : [ONB_CONFIG.defaultChecklist]);
  if (!remote) {
    removeSection_(body, ONB_CONFIG.remoteSection);
  }
  doc.saveAndClose();
  return doc;
```

The template is copied into Onboarding Packs as "Onboarding - <Name>" and opened. Every key of fields replaces its {{placeholder}}. Then the checklist is inserted (or a default item if the department has none) and, for office staff, the Remote setup section is removed. saveAndClose() writes the changes.

- **Why:** Filling first and shaping second keeps each step simple and testable.
- **Input:** Template, fields for Ben, checklist of 3, remote false
- **Output:** Onboarding - Ben Okafor without Remote setup
- **Watch out:** Editing the template instead of the copy would break every later pack.
- **Modify it:** Add the employee's email to the document name.

### 4. One placeholder, many list items (Code.gs lines 109–118)

```javascript
function insertChecklist_(body, items) {
  const hit = body.findText(ONB_CONFIG.checklistMarker.replace(/[{}]/g, "\\$&"));
  if (!hit) return 0;
  const para = hit.getElement().getParent();
  const index = body.getChildIndex(para);
  items.forEach((item, n) => {
    body.insertListItem(index + n, item).setGlyphType(DocumentApp.GlyphType.NUMBER);
  });
  para.removeFromParent();
  return items.length;
```

findText() locates {{CHECKLIST}} (the braces are escaped for the regular expression). getElement().getParent() is the paragraph holding it, and getChildIndex() is its position. Each item is inserted at index + n, so the first item takes the placeholder's place and the rest follow in order, and setGlyphType(NUMBER) numbers them. Finally the placeholder paragraph, now after the list, is removed.

- **Why:** replaceText() can only replace text inside a paragraph; a list needs new elements.
- **Input:** ["Complete CRM training", "Shadow two client calls", "Review the price list"]
- **Output:** Three numbered list items where {{CHECKLIST}} was
- **Watch out:** Inserting every item at index (not index + n) reverses the list (investigation 3).
- **Modify it:** Use bullets instead of numbers for the Sales department.

### 5. Remove an optional section (Code.gs lines 122–134)

```javascript
function removeSection_(body, title) {
  const children = [];
  for (let i = 0; i < body.getNumChildren(); i++) {
    children.push(body.getChild(i));
  }
  const start = children.findIndex(el => isHeading_(el) && el.asParagraph().getText().trim() === title);
  if (start < 0) return 0;
  let end = start + 1;
  while (end < children.length && !isHeading_(children[end])) {
    end++;
  }
  children.slice(start, end).forEach(el => el.removeFromParent());
  return end - start;
```

The body's children are copied into an array first, so removing elements does not shift the positions being read. findIndex() finds the heading whose text is the section title. end moves forward until the next heading (any paragraph whose heading is not NORMAL). Every element from the heading up to, but not including, the next heading is removed.

- **Why:** Templates can contain sections for special cases; code decides who keeps them.
- **Input:** Ben's document, "Remote setup"
- **Output:** 3 elements removed; Questions kept
- **Watch out:** Forgetting the heading test in the while loop removes everything to the end of the document (investigation 2).
- **Modify it:** Add a "Parking" section kept only for Toronto Office.

### 6. Skip, then create (Code.gs lines 41–46)

```javascript
    const name = String(row[cols.Name]).trim();
    const dept = departments.get(String(row[cols.Department]).trim());
    const start = row[cols["Start Date"]];
    if (!name || !dept || !(start instanceof Date)) {
      counts.skipped++;
      out.push(["Skipped: " + (!name ? "missing name" : !dept ? "unknown department" : "invalid start date"), ""]);
```

Before any file is made, the row needs a name, a known department and a real start date. The first problem found becomes the Status, such as "Skipped: unknown department". Rows already Created were handled just before, so reruns never duplicate packs.

- **Why:** A pack with "Invalid Date" or a missing buddy is worse than no pack.
- **Input:** Eve Martin, Finance
- **Output:** Skipped: unknown department
- **Watch out:** Checking the date after creating the copy would leave half-filled documents in Drive.
- **Modify it:** Skip rows whose start date is in the past.

### 7. Record status and link (Code.gs lines 61–64)

```javascript
  if (out.length) {
    ss.getSheetByName(ONB_CONFIG.employeesSheet).getRange(2, cols.Status + 1, out.length, 2).setValues(out);
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done);
```

Status and Document URL sit side by side, so one setValues() writes both for every row. Earlier packs keep their links; skipped rows get the reason and no link.

- **Why:** HR can open any pack from the sheet and see at a glance who still needs one.
- **Input:** out: 5 rows × 2 values
- **Output:** Employees H2:I6 updated
- **Watch out:** Writing one cell per row inside the loop is slow with many employees.
- **Modify it:** Add a Created On column.

## Guided build

1. **Load employees and departments** — Open the Data tab and click Load Sample Data. Look at the Onboarding Template in the Drive and Docs tab. Expected: Employees and Departments sheets. Checkpoint: Data and template are loaded
2. **Read employees and departments** — Read both sheets and build the departments Map. Click Check Step. Expected: 5 employees · departments: Engineering, Sales. Checkpoint: Sheets are read
3. **Copy and fill the template** — Build the fields, including Ship By, and copy the template for each employee. Click Check Step. Expected: Three filled packs; {{CHECKLIST}} is still there. Checkpoint: Packs are filled
4. **Insert the checklist and remove the remote section** — Write insertChecklist_() and removeSection_() and call them. Click Check Step. Expected: Numbered checklists; no Remote setup for Ben and Cara. Checkpoint: Packs are shaped
5. **Record status and links** — Write Status and Document URL. Click Check Step (it runs twice). Expected: Created rows have links; the second run creates nothing. Checkpoint: Status written and reruns are safe

## Reflection

- Which parts of your own onboarding differ by department or location?
- Who should own the checklist text?
- What information should a new starter receive before day one?
- What personal data should not appear in a welcome pack?
- How would you handle a start date that changes after the pack was created?

