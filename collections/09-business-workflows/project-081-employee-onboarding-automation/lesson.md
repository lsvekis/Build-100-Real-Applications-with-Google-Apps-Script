# Project 81 — Employee Onboarding Automation System

The first professional workflow: approved rows in an Employees sheet become a personal Drive folder, a welcome pack copied from a template, onboarding tasks in Google Tasks with due dates counted from the start date, and a welcome email draft. Each step writes its result to its own column before the next one starts, so a run that stops halfway resumes where it stopped and never creates anything twice. Rows that are not approved or have bad data are marked, not touched, and every step is recorded in an Audit Log.

## Architecture

- **Check the row** — Approval and data first. (input: Employees row; output: Problem or "")
- **Folder and document** — Each result is written at once. (input: Approved, valid row; output: Folder ID, Doc ID)
- **Fill the welcome pack** — {{placeholders}} from the row. (input: Copied document; output: Personal welcome pack)
- **Add missing tasks** — A key per task prevents duplicates. (input: Checklist + existing tasks; output: New tasks)
- **Welcome draft and status** — Never sent. (input: Finished steps; output: Draft ID, Complete)

## Code walkthrough

### 1. Check before creating anything (Code.gs lines 78–82)

```javascript
function checkEmployee_(r) {
  if (!String(r[EC.name]).trim()) return "missing name";
  if (!EMAIL.test(String(r[EC.email]).trim())) return "invalid email";
  if (!String(r[EC.role]).trim()) return "missing role";
  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return "start date is not a date";
```

The first problem found is returned as a short phrase: a missing name, an email that does not look like one, a missing role or a start date that is not a real date. An empty string means the row is ready.

- **Why:** Every resource created for a bad row has to be found and cleaned up later. Checking first is cheaper than undoing.
- **Input:** keiko.sato(at)example.com
- **Output:** "invalid email" → Status Fix: invalid email
- **Watch out:** A check that only looks for @ would accept addresses with spaces.
- **Modify it:** Require a manager (Exercise 2).

### 2. Steps that remember what they did (Code.gs lines 87–105)

```javascript
function onboardOne_(ss, sh, row, r, settings, checklist) {
  const id = String(r[EC.id]).trim();
  let step = "folder";
  try {
    let folderId = String(r[EC.folderId]).trim();
    if (!folderId) {
      const folder = DriveApp.getFolderById(settings["Parent Folder ID"]).createFolder(id + " " + r[EC.name]);
      folderId = folder.getId();
      sh.getRange(row, EC.folderId + 1).setValue(folderId);
      audit_(ss, id, "Folder created", folder.getName());
    }
    step = "welcome document";
    let docId = String(r[EC.docId]).trim();
    if (!docId) {
      const copy = DriveApp.getFileById(settings["Welcome Template ID"]).makeCopy("Welcome pack - " + r[EC.name], DriveApp.getFolderById(folderId));
      fillWelcome_(DocumentApp.openById(copy.getId()), r, settings);
      docId = copy.getId();
      sh.getRange(row, EC.docId + 1).setValue(docId);
      audit_(ss, id, "Document created", copy.getName());
```

Each step first looks at its own column. Only an empty column means the step still has to run; its result (a folder ID, a document ID) is written to the sheet immediately, before the next step starts.

- **Why:** When a later step fails, the sheet already says which steps are finished, so the next run continues from there instead of creating a second folder.
- **Input:** E-105: Folder ID and Doc ID filled
- **Output:** Folder and document reused; the run continues at tasks
- **Watch out:** Writing all IDs at the end loses them when a later step fails.
- **Modify it:** Name folders by start date first (for sorting).

### 3. A key in every task (Code.gs lines 131–137)

```javascript
function addTasks_(listId, id, r, checklist) {
  const existing = (Tasks.Tasks.list(listId, { showCompleted: true, showHidden: true, maxResults: 100 }).items || []).map(t => t.notes || "");
  let added = 0;
  checklist.forEach(c => {
    const key = "Onboarding " + id + ": " + c.task;
    if (existing.indexOf(key) >= 0) return;
    Tasks.Tasks.insert({ title: c.task + " (" + r[EC.name] + ")", notes: key, due: dueDate_(r[EC.start], c.days) }, listId);
```

The script reads the list's tasks once, then builds a key such as Onboarding E-105: Prepare laptop and accounts for each checklist item. Items whose key is already in a task's notes are skipped; the rest are inserted with that key and a due date.

- **Why:** A task created just before a failure would otherwise be created again on the next run. The key makes the step safe to repeat.
- **Input:** E-105 already has Prepare laptop and accounts
- **Output:** 3 new of 4
- **Watch out:** Using the title as the key breaks when someone renames a task (Investigation 2 removes the check).
- **Modify it:** Add a checklist row (Experiment 3).

### 4. A draft, then Complete — or a clear stop (Code.gs lines 113–124)

```javascript
    step = "welcome email draft";
    if (!String(r[EC.draftId]).trim()) {
      const url = DriveApp.getFileById(docId).getUrl();
      const draft = GmailApp.createDraft(String(r[EC.email]).trim(), "Welcome to " + settings.Company + ", " + firstName_(r[EC.name]) + "!", welcomeBody_(r, settings, url));
      sh.getRange(row, EC.draftId + 1).setValue(draft.getId());
      audit_(ss, id, "Draft created", "to " + String(r[EC.email]).trim() + " (not sent)");
    }
    sh.getRange(row, EC.status + 1).setValue("Complete");
    audit_(ss, id, "Complete", "");
    return true;
  } catch (e) {
    sh.getRange(row, EC.status + 1).setValue("Stopped at " + step + ": " + e.message + ". Fix it and run again; finished steps are kept.");
```

The last step creates the welcome email as a draft and stores its ID. Only then is the row marked Complete. Any error writes Stopped at <step> with the message and keeps everything finished so far.

- **Why:** The status tells a person exactly what happened and what to do: fix the cause and run again.
- **Input:** Task list not found
- **Output:** Stopped at tasks: … Fix it and run again; finished steps are kept.
- **Watch out:** Marking Complete before the draft is created would hide a failed draft.
- **Modify it:** List the open items (Exercise 3).

### 5. Fill the welcome pack (Code.gs lines 151–157)

```javascript
function fillWelcome_(doc, r, settings) {
  const fields = {
    "Name": r[EC.name], "Role": r[EC.role], "Manager": r[EC.manager] || "your manager",
    "Start Date": longDate_(r[EC.start]), "Company": settings.Company, "HR Contact": settings["HR Contact"],
  };
  const body = doc.getBody();
  Object.keys(fields).forEach(k => body.replaceText("\\{\\{" + k + "\\}\\}", String(fields[k])));
```

Each {{placeholder}} in the copied document is replaced with the employee's value. A missing manager becomes "your manager" so the pack never shows an empty line.

- **Why:** The template stays editable by HR without touching code.
- **Input:** {{Name}}, {{Start Date}}
- **Output:** Ana Silva, Monday 23 March 2026
- **Watch out:** replaceText() takes a regular expression, so the braces must be escaped.
- **Modify it:** Remove the manager (Experiment 5).

## Guided build

1. **Look at the data** — Open Settings, Employees and Checklist. Expected: Who is approved? Checkpoint: The sheets are loaded
2. **Check the rows** — Write checkEmployee_(). Click Check Step. Expected: Checked: 2 ready, 1 waiting for approval, 1 to fix. Nothing was created. Checkpoint: Rows are checked without creating anything
3. **Run the steps** — Write onboardOne_(). Click Check Step. Expected: Ana has a folder, a welcome pack and a draft. Checkpoint: Folder, document and draft are created once
4. **Add tasks once** — Write addTasks_(). Click Check Step. Expected: Four tasks for Ana, three more for Maya. Checkpoint: Tasks are added without duplicates

## Reflection

- Which steps in your onboarding are still manual?
- Who should approve a new hire in your organization?
- What would you check before creating anything?
- Who reads the Audit Log?
- Which steps must never be automated?

