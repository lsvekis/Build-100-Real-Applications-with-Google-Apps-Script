# Project 13 — Certificate Generation Application

Issue certificates only to participants who meet the attendance and score rules: give each one a repeatable verification ID, fill and style a Google Docs certificate, export it as a PDF into a folder per course (reusing folders that already exist) and record the ID, status and link in the sheet.

## Architecture

- **Participants and courses** — Courses are looked up by name. (input: Participants, Courses; output: Rows and a Map of courses)
- **Eligibility** — Rules applied identically to everyone. (input: Attendance, Score; output: "" or a reason)
- **Verification ID** — Same inputs, same ID, every time. (input: Course, date, email; output: ASB-20260313-X2RYY)
- **Course folder** — Reuse before you create. (input: Certificates folder, course name; output: Existing or new course folder)
- **Certificate PDF** — Fill, style, export. (input: Template, fields; output: Styled certificate PDF)

## Code walkthrough

### 1. Courses as a lookup (Code.gs lines 71–78)

```javascript
function readCourses(values) {
  const cols = findColumns(values[0], CERT_CONFIG.courseColumns, CERT_CONFIG.coursesSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Course]).trim();
    if (name) map.set(name, { name, hours: row[cols.Hours], instructor: String(row[cols.Instructor]).trim() });
  });
  return map;
```

The Courses sheet becomes a Map from course name to { name, hours, instructor }. Names are trimmed, and empty rows are ignored. The participant loop then asks courses.get(name); undefined means the course is unknown.

- **Why:** Hours and instructor are typed once per course instead of on every participant row.
- **Input:** [["Course", "Hours", "Instructor"], ["Apps Script Basics", 6, "Maya Chen"], …]
- **Output:** Map { "Apps Script Basics" → { name, hours: 6, instructor: "Maya Chen" }, … }
- **Watch out:** A course typed with a trailing space would be unknown without trim().
- **Modify it:** Add a Template column so each course can use its own certificate design.

### 2. Eligibility rules with a reason (Code.gs lines 82–87)

```javascript
function eligibility(attendance, score) {
  if (typeof attendance !== "number" || typeof score !== "number") return "attendance and score must be numbers";
  const percent = attendance <= 1 ? Math.round(attendance * 100) : attendance;
  if (percent < CERT_CONFIG.minAttendance) return "attendance " + percent + "% < " + CERT_CONFIG.minAttendance + "%";
  if (score < CERT_CONFIG.minScore) return "score " + score + " < " + CERT_CONFIG.minScore;
  return "";
```

Both values must be numbers: "90%" typed as text is not. Attendance of 1 or less is treated as a fraction (0.95 → 95). The rules are checked in order and the first one that fails is returned as readable text, such as "attendance 75% < 80%". An empty string means eligible. Both limits are inclusive: 80% and 70 qualify.

- **Why:** Participants and managers can see exactly why a certificate was not issued.
- **Input:** attendance 0.75, score 91
- **Output:** "attendance 75% < 80%"
- **Watch out:** Without the fraction check, 0.95 is compared with 80 and nobody qualifies.
- **Modify it:** Add a rule: the course must be completed within the last 90 days.

### 3. A repeatable verification ID (Code.gs lines 91–101)

```javascript
function certificateId(course, date, email, tz) {
  const initials = String(course).split(/\s+/).map(w => w.charAt(0).toUpperCase()).join("");
  return initials + "-" + Utilities.formatDate(date, tz, "yyyyMMdd") + "-" + shortHash_(String(email).trim().toLowerCase());
}

function shortHash_(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (h * 33 + text.charCodeAt(i)) % 2147483647;
  }
  return h.toString(36).toUpperCase().padStart(5, "0").slice(-5);
```

The ID has three parts: the course initials (Apps Script Basics → ASB), the completion date as yyyyMMdd and a short code calculated from the lower-case email. shortHash_() multiplies and adds character codes (the djb2 method), keeps the result within a fixed range and writes it in base 36. The same inputs always give the same ID, so reissuing a certificate gives the same number.

- **Why:** Anyone holding a certificate can quote its ID; the sheet confirms it.
- **Input:** "Apps Script Basics", March 13, 2026, ana@example.com
- **Output:** ASB-20260313-X2RYY
- **Watch out:** Utilities.getUuid() would also be unique, but a different value on every run.
- **Modify it:** Add the instructor's initials to the ID.

### 4. Skip, check, then issue (Code.gs lines 39–49)

```javascript
    const course = courses.get(String(row[cols.Course]).trim());
    const name = String(row[cols.Name]).trim();
    if (!name || !course || !(row[cols["Completed On"]] instanceof Date)) {
      counts.skipped++;
      out.push(["", "Skipped: " + (!name ? "missing name" : !course ? "unknown course" : "invalid completion date"), ""]);
      continue;
    }
    const reason = eligibility(row[cols.Attendance], row[cols.Score]);
    if (reason) {
      counts.notEligible++;
      out.push(["", "Not eligible: " + reason, ""]);
```

Missing data comes first: no name, an unknown course or a completion date that is not a real date skip the row with a reason. Then eligibility() decides. Only rows that pass both reach the ID and the certificate. The counts distinguish skipped (data problem) from not eligible (rule not met).

- **Why:** A data problem needs fixing in the sheet; a rule not met does not. Separate statuses send people to the right action.
- **Input:** Eve Martin, course "Docs Automation"
- **Output:** Skipped: unknown course
- **Watch out:** Issuing before checking the date would print "Invalid Date" on a certificate.
- **Modify it:** Skip participants whose Email is blank.

### 5. Reuse the course folder (Code.gs lines 105–107)

```javascript
function getOrCreateFolder_(parent, name) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
```

getFoldersByName() returns an iterator over the child folders with that name. If there is one, next() returns it; otherwise createFolder() makes it. With the sample data, Sheets for Teams already exists and is reused; Apps Script Basics is created on the first run and reused by every later certificate.

- **Why:** Drive allows many folders with the same name. Checking first keeps one folder per course.
- **Input:** Certificates, "Sheets for Teams"
- **Output:** The existing Sheets for Teams folder
- **Watch out:** Calling createFolder() every time creates a new folder per certificate (investigation 2).
- **Modify it:** Create a subfolder per completion month inside each course folder.

### 6. Fill, style and export (Code.gs lines 111–122)

```javascript
function createCertificate_(template, folder, fields) {
  const copy = template.makeCopy("Certificate - " + fields.Name + " - " + fields.Course, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  body.getParagraphs().forEach(p => p.setAlignment(DocumentApp.HorizontalAlignment.CENTER));
  const hit = body.findText(escapeRegex_(fields.Name));
  if (hit) {
    hit.getElement().setFontSize(28).setBold(true);
  }
  doc.saveAndClose();
  return folder.createFile(doc.getAs(MimeType.PDF));
```

The template is copied into the course folder and filled. Every paragraph is centred. findText() locates the participant's name (escaped, because names can contain dots) and the Text element is set to 28 pt bold. After saveAndClose() the document is exported as a PDF into the same folder.

- **Why:** Formatting in code means a template can stay simple and every certificate looks the same.
- **Input:** fields for Ana Silva
- **Output:** Certificate - Ana Silva - Apps Script Basics.pdf
- **Watch out:** findText("Ana M. Silva") without escaping treats the dot as "any character".
- **Modify it:** Colour the course name with setForegroundColor().

### 7. Record IDs, status and links (Code.gs lines 63–66)

```javascript
  if (out.length) {
    ss.getSheetByName(CERT_CONFIG.participantsSheet).getRange(2, cols["Certificate ID"] + 1, out.length, 3).setValues(out);
  }
  console.log("Issued " + counts.issued + ", not eligible " + counts.notEligible + ", skipped " + counts.skipped + ", already issued " + counts.done);
```

The three output columns sit next to each other, so one setValues() writes Certificate ID, Status and PDF URL for every row. Rows that were skipped keep an empty ID; rows issued earlier keep everything they had.

- **Why:** The sheet is the register used to verify certificates later.
- **Input:** out: 6 rows × 3 values
- **Output:** Participants G2:I7 updated
- **Watch out:** Writing the ID only after the PDF fails would lose track of what was issued; here both are written together at the end.
- **Modify it:** Add an Issued On column.

## Guided build

1. **Load participants and courses** — Open the Data tab and click Load Sample Data. Look at the Certificate Template and the existing Sheets for Teams folder in the Drive and Docs tab. Expected: Participants and Courses sheets. Checkpoint: Data and template are loaded
2. **Read participants and courses** — Read both sheets and build the courses Map. Click Check Step. Expected: 6 participants · courses: Apps Script Basics, Sheets for Teams. Checkpoint: Sheets are read
3. **Apply the rules and make IDs** — Write eligibility() and certificateId(). Click Check Step. Expected: Ana, Cara and Fay eligible with IDs; Ben not eligible; Eve skipped. Checkpoint: Eligibility and IDs are correct
4. **Create the certificates** — Add getOrCreateFolder_() and createCertificate_(). Click Check Step. Expected: Two PDFs in Apps Script Basics, one in the existing Sheets for Teams folder. Checkpoint: PDFs are in the right folders
5. **Record the register** — Write Certificate ID, Status and PDF URL. Click Check Step (it runs twice). Expected: IDs and statuses recorded; the second run issues nothing. Checkpoint: Register written and reruns are safe

## Reflection

- Which rules decide who receives a certificate in your context?
- Who should be able to change those rules?
- How would someone verify a certificate you issued last year?
- What personal data should never appear on a certificate?
- What should happen if a participant's name was misspelled?

