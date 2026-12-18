# Project 20 — Complete Document Production Workflow

Bring the whole collection together: requests in a sheet are validated, drafted from the right template, reviewed by people, versioned when changes are requested and exported to PDF only after a named reviewer approves. Every change of status is recorded in an audit log.

## Architecture

- **Requests and templates** — The sheet holds the workflow. (input: Requests, Templates; output: Rows and a template Map)
- **Validate** — Fixed data is retried. (input: New and Invalid rows; output: "" or a reason)
- **Draft and version** — Never overwrite what a reviewer saw. (input: Valid or Changes requested; output: A new draft version)
- **Export** — Only after a named approval. (input: Approved with reviewer; output: A PDF in Exports)
- **Audit** — Who, what, when. (input: Status changes; output: Rows appended to Audit Log)

## Code walkthrough

### 1. The workflow as statuses (Code.gs lines 42–84)

```javascript
  rows.forEach(row => {
    if (row.every(v => v === "")) return;
    const id = String(row[cols["Request ID"]]).trim();
    const from = String(row[cols.Status]).trim() || "New";
    const log = (action, to, details) => audit.push([Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm"), id, action, from, to, details]);

    if (from === "New" || from === S.invalid) {
      const problem = validateRequest(row, cols, templates, today, tz);
      if (problem) {
        counts.invalid++;
        if (from !== S.invalid || row[cols.Notes] !== problem) log("Validation failed", S.invalid, problem);
        row[cols.Status] = S.invalid;
        row[cols.Notes] = problem;
        return;
      }
      const doc = createDraft_(row, cols, templates, drafts, 1, tz);
      counts.drafted++;
      setDraft_(row, cols, doc, 1, "");
      log("Draft created", S.review, doc.getName());
    } else if (from === S.changes) {
      const version = (Number(row[cols.Version]) || 1) + 1;
      const doc = createDraft_(row, cols, templates, drafts, version, tz);
      counts.drafted++;
      setDraft_(row, cols, doc, version, "Version " + version + " created after changes were requested");
      log("New version", S.review, doc.getName());
    } else if (from === S.approved) {
      const reviewer = String(row[cols.Reviewer]).trim();
      if (!reviewer) {
        counts.returned++;
        row[cols.Status] = S.review;
        row[cols.Notes] = "Approval needs a reviewer name";
        log("Approval returned", S.review, "reviewer name is required");
        return;
      }
      const doc = DocumentApp.openByUrl(String(row[cols["Document URL"]]));
      const pdf = exports.createFile(doc.getAs(MimeType.PDF));
      counts.exported++;
      row[cols.Status] = S.exported;
      row[cols["PDF URL"]] = pdf.getUrl();
      row[cols.Notes] = "Approved by " + reviewer;
      log("Exported", S.exported, pdf.getName() + " (approved by " + reviewer + ")");
    } else {
      counts.unchanged++;
```

Each row's status decides the branch. New (empty) and Invalid rows are validated and drafted; Changes requested gets a new version; Approved is exported if a reviewer is named, otherwise returned; anything else (In review, Exported) is unchanged. The script never sets Approved: only people do.

- **Why:** A clear map of statuses and transitions is what makes a workflow predictable and auditable.
- **Input:** 6 rows in 5 statuses
- **Output:** Drafted 2, invalid 1, exported 1, returned 1, unchanged 1
- **Watch out:** A status typed with different spelling matches no branch and silently stays put (investigation 1).
- **Modify it:** Add a Cancelled status that is never touched.

### 2. Validation with one reason (Code.gs lines 100–111)

```javascript
function validateRequest(row, cols, templates, today, tz) {
  if (!String(row[cols["Request ID"]]).trim()) return "request ID is missing";
  const type = String(row[cols.Type]).trim();
  if (!templates.has(type)) return "unknown document type " + (type || "(empty)");
  if (!String(row[cols.Client]).trim()) return "client is missing";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(row[cols.Email]).trim())) return "email address is not valid";
  const amount = row[cols.Amount];
  if (typeof amount !== "number" || amount <= 0) return "amount must be a number above 0";
  const due = row[cols["Due Date"]];
  if (!(due instanceof Date)) return "due date is not a date";
  if (Utilities.formatDate(due, tz, "yyyy-MM-dd") < today) return "due date is in the past";
  return "";
```

Checks run in order and the first problem is returned: ID, a type that has a template, client, an email of the form name@domain.tld without spaces, an amount above 0 and a due date that is a real date and not before today (compared as yyyy-MM-dd text). Invalid rows are validated again on every run, so fixing the data is enough to move on.

- **Why:** Drafts are only made from data that can produce a correct document.
- **Input:** R-102, email ben.example.com
- **Output:** "email address is not valid"
- **Watch out:** The email pattern is a sanity check, not proof that the address exists.
- **Modify it:** Require a reviewer for amounts above 10,000 before export.

### 3. Drafts are versioned (Code.gs lines 131–144)

```javascript
function createDraft_(row, cols, templates, folder, version, tz) {
  const type = String(row[cols.Type]).trim();
  const id = String(row[cols["Request ID"]]).trim();
  const client = String(row[cols.Client]).trim();
  const copy = DriveApp.getFileById(templates.get(type)).makeCopy(type + " " + id + " - " + client + " v" + version, folder);
  const doc = DocumentApp.openById(copy.getId());
  const fields = {
    "Request ID": id, Type: type, Client: client, Version: String(version),
    Amount: formatMoney(row[cols.Amount]),
    "Due Date": Utilities.formatDate(row[cols["Due Date"]], tz, FLOW_CONFIG.dateFormat)
  };
  Object.keys(fields).forEach(key => doc.getBody().replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  doc.saveAndClose();
  return doc;
```

The template for the request's type is copied into Drafts with the version in its name ("Letter R-105 - Granite Gym v2") and filled. When changes are requested, the version is increased and a new copy is made; the previous draft stays as it was.

- **Why:** The reviewer's comments refer to a specific version; overwriting it would lose that history.
- **Input:** R-105, version 2
- **Output:** Letter R-105 - Granite Gym v2
- **Watch out:** Forgetting to increase the version creates a second "v1" (investigation 2).
- **Modify it:** Add the reviewer's Notes to the top of the new version.

### 4. Export only after approval (Code.gs lines 67–82)

```javascript
    } else if (from === S.approved) {
      const reviewer = String(row[cols.Reviewer]).trim();
      if (!reviewer) {
        counts.returned++;
        row[cols.Status] = S.review;
        row[cols.Notes] = "Approval needs a reviewer name";
        log("Approval returned", S.review, "reviewer name is required");
        return;
      }
      const doc = DocumentApp.openByUrl(String(row[cols["Document URL"]]));
      const pdf = exports.createFile(doc.getAs(MimeType.PDF));
      counts.exported++;
      row[cols.Status] = S.exported;
      row[cols["PDF URL"]] = pdf.getUrl();
      row[cols.Notes] = "Approved by " + reviewer;
      log("Exported", S.exported, pdf.getName() + " (approved by " + reviewer + ")");
```

Approved alone is not enough: the Reviewer cell must name a person. Without one, the request goes back to In review with a note. With one, the draft is opened from its link, converted with getAs(MimeType.PDF) and saved in Exports; the PDF link and "Approved by …" are recorded.

- **Why:** An approval without a name cannot be traced; the audit log needs a person.
- **Input:** R-103, Approved, Maya Chen
- **Output:** Quote R-103 - Lakeside Bakery v1.pdf in Exports
- **Watch out:** Exporting from the template instead of the draft would produce an empty document.
- **Modify it:** Record the approval date in a new column.

### 5. An append-only audit log (Code.gs lines 91–93)

```javascript
  if (audit.length) {
    const log = getOrCreateSheet_(ss, FLOW_CONFIG.auditSheet, FLOW_CONFIG.auditHeaders);
    log.getRange(log.getLastRow() + 1, 1, audit.length, FLOW_CONFIG.auditHeaders.length).setValues(audit);
```

Every transition called log() with an action, the new status and details; log() added the timestamp, Request ID and the starting status. All new entries are written below the existing ones in one call. Earlier entries are never changed.

- **Why:** When someone asks who approved a quote and when, the answer is one filter away.
- **Input:** 5 transitions
- **Output:** Audit Log rows 3–7
- **Watch out:** Logging an Invalid row on every run would flood the log; it is logged only when the reason changes.
- **Modify it:** Log the user who ran the workflow with Session.getActiveUser() (real Apps Script).

### 6. Write everything once (Code.gs lines 88–89)

```javascript
  if (rows.length) {
    sheet.getRange(2, 1, rows.length, values[0].length).setValues(rows);
```

Rows were copied with slice() and changed in memory. After the loop, one setValues() writes every column of every request back. Columns the script does not change keep their values because the whole row was copied.

- **Why:** One write is fast and leaves the sheet in a consistent state.
- **Input:** 6 changed rows
- **Output:** Requests A2:L7 updated
- **Watch out:** If someone edits the sheet while the script runs, their edit can be overwritten; run it when nobody is editing, or on a trigger at night.
- **Modify it:** Only write rows that changed.

## Guided build

1. **Load the requests** — Open the Data tab and click Load Sample Data. Look at the Drafts and Exports folders in the Drive and Docs tab. Expected: Requests, Templates and Audit Log sheets. Checkpoint: Requests and drafts are loaded
2. **Read the workflow** — Read Requests and Templates and count the statuses. Click Check Step. Expected: 6 requests · templates: Quote, Letter · New 2, Approved 2, Changes requested 1, Exported 1. Checkpoint: Requests are read
3. **Validate requests** — Write validateRequest(). Click Check Step. Expected: R-101: valid; R-102: email address is not valid. Checkpoint: Requests are validated
4. **Draft, version and export** — Write createDraft_() and the branches for each status. Click Check Step. Expected: Two drafts (one is v2) and one PDF. Checkpoint: Documents are produced
5. **Record and audit** — Write the requests back and append the audit rows. Click Check Step (it runs twice). Expected: Requests updated, five audit rows; the second run changes nothing. Checkpoint: Requests and audit are written

## Reflection

- Who should be allowed to approve documents in your organization?
- Which checks must happen before a draft is even created?
- How long should old draft versions be kept?
- What questions should your audit log be able to answer?
- What should never be automated in this workflow?

