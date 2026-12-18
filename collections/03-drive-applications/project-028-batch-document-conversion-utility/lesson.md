# Project 28 — Batch Document Conversion Utility

Convert a folder of uploaded Word, Excel, CSV, text, HTML and Rich Text files into Google Docs and Sheets with the advanced Drive service. A queue sheet shows what each file becomes, people approve, and converted copies go to a Converted folder while every original stays exactly as it was.

## Architecture

- **List uploads** — Only the folder itself. (input: Upload folder; output: Files sorted by name)
- **Plan** — Documented conversions only. (input: Name, MIME type; output: Target format and new name)
- **No duplicates** — Never twice, never one name for two files. (input: Plans, Converted folder; output: Proposed, already converted or conflict)
- **Convert** — Originals untouched. (input: Approved, unchanged rows; output: Google copies in Converted)
- **Status and log** — Every file accounted for. (input: Results; output: Conversion Queue status, Conversion Log)

## Code walkthrough

### 1. Documented conversions only (Code.gs lines 23–29)

```javascript
const CONVERSIONS = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["Word", "application/vnd.google-apps.document", "Google Docs"],
  "application/rtf": ["Rich Text", "application/vnd.google-apps.document", "Google Docs"],
  "text/html": ["HTML", "application/vnd.google-apps.document", "Google Docs"],
  "text/plain": ["Text", "application/vnd.google-apps.document", "Google Docs"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["Excel", "application/vnd.google-apps.spreadsheet", "Google Sheets"],
  "text/csv": ["CSV", "application/vnd.google-apps.spreadsheet", "Google Sheets"]
```

Each uploaded MIME type maps to a label for people, the Google MIME type it can be imported as, and that type's label. Word, Rich Text, HTML and text become Google Docs; Excel and CSV become Google Sheets. Any other type, such as PDF or PNG, is not in the table and is left alone.

- **Why:** Drive can only import some formats; offering only those avoids errors and surprises.
- **Input:** application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- **Output:** ["Excel", "application/vnd.google-apps.spreadsheet", "Google Sheets"]
- **Watch out:** A wrong target type makes Drive refuse the conversion (investigation 2).
- **Modify it:** Add OpenDocument Text (application/vnd.oasis.opendocument.text) to Google Docs.

### 2. The plan for one file (Code.gs lines 135–138)

```javascript
function conversionPlan(name, mimeType) {
  const c = CONVERSIONS[mimeType];
  if (!c) return null;
  return { label: c[0], targetType: c[1], targetLabel: c[2], newName: String(name).replace(/\.[A-Za-z0-9]{2,5}$/, "").trim() };
```

The type is looked up in CONVERSIONS; if it is missing the file is not supported. Otherwise the plan has the labels, the Google type and the new name: the old name without its last extension, so Proposal.docx becomes Proposal.

- **Why:** A pure function decides what happens, so it can be tested with plain strings.
- **Input:** "Report v2.final.docx", Word
- **Output:** { targetLabel: "Google Docs", newName: "Report v2.final" }
- **Watch out:** A pattern that only matches lower-case extensions would leave .DOCX in the new name (exercise 4).
- **Modify it:** Add " (converted)" to new names.

### 3. Never twice, never one name for two files (Code.gs lines 52–61)

```javascript
    if (existing.has(plan.newName.toLowerCase())) {
      counts.done++;
      return [file.getName(), plan.label, plan.targetLabel, plan.newName, "", "Already converted", file.getId(), updated];
    }
    const key = plan.newName.toLowerCase();
    if (claimed.has(key)) {
      counts.conflicts++;
      return [file.getName(), plan.label, plan.targetLabel, plan.newName, "", "Conflict: " + claimed.get(key) + " gets the same name", file.getId(), updated];
    }
    claimed.set(key, file.getName());
```

outputNames_() collects the names already in Converted. A file whose new name is there is Already converted. Within one preview, claimed remembers each new name; a second file that would get the same name, such as Proposal.txt after Proposal.docx, is reported as a conflict instead of proposed.

- **Why:** Running the tool every week must not fill Converted with copies of copies.
- **Input:** Agenda.docx, and Converted already has Agenda
- **Output:** "Already converted"
- **Watch out:** Without the check every run converts Agenda.docx again (investigation 3).
- **Modify it:** Compare the Converted copy's date with the original's and offer a reconversion when the original is newer.

### 4. Convert with the advanced Drive service (Code.gs lines 109–115)

```javascript
    try {
      const copy = Drive.Files.copy({ name: plan.newName, mimeType: plan.targetType, parents: [output.getId()] }, id);
      row[cols.Status] = "Converted " + stamp;
      log.push([stamp, id, file.getName(), copy.id, plan.newName, plan.targetLabel]);
      counts.converted++;
    } catch (e) {
      row[cols.Status] = "Failed: " + e.message;
```

Drive.Files.copy() takes a resource and the original's ID. The resource gives the new name, the Google mimeType (which tells Drive to convert) and parents, the Converted folder. The call returns the new file's resource, whose id goes in the log. If Drive refuses one file, the catch block writes the error to that row and the loop goes on.

- **Why:** A copy keeps the original exactly as it was; the catch keeps one bad file from stopping fifty good ones.
- **Input:** Proposal.docx (Word)
- **Output:** A Google Docs file Proposal in Uploads / Converted; Proposal.docx unchanged
- **Watch out:** Without try…catch the first failure stops the run and later approved files wait for no reason.
- **Modify it:** Set a description on the copy (exercise 3).

### 5. Check, limit, then convert (Code.gs lines 98–107)

```javascript
    if (counts.converted + counts.failed >= CONVERT_CONFIG.maxPerRun) { counts.left++; continue; }
    const id = String(row[cols["File ID"]]);
    const file = DriveApp.getFileById(id);
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the preview";
      counts.skipped++;
      continue;
    }
    const plan = conversionPlan(file.getName(), file.getMimeType());
```

Before converting, the run checks how many it has done; beyond maxPerRun, approved rows stay Proposed for the next run. Then the file is opened with DriveApp and compared with the preview: a trashed file or a different last-updated time means it was replaced after approval, so it is skipped.

- **Why:** Conversions take seconds each; a limit keeps a run inside the six-minute execution limit.
- **Input:** Price list.csv: preview 2026-03-02, Drive 2026-03-13
- **Output:** "Skipped: changed since the preview"
- **Watch out:** Converting a replaced file would publish a version nobody approved.
- **Modify it:** Read maxPerRun from Script Properties.

## Guided build

1. **Look at the uploads** — Open the Drive and Docs tab: Uploads and Converted. Then look at the earlier Conversion Queue. Expected: Which file was already converted? Checkpoint: Folders and queue are loaded
2. **Plan each conversion** — Write conversionPlan() and log what each upload would become. Click Check Step. Expected: Proposal.docx → Google Docs "Proposal"; Brochure.pdf → not supported. Checkpoint: Plans are logged
3. **Write the queue** — Sort the files, mark already converted files and name conflicts, keep valid approvals and write the queue without changing Drive. Click Check Step. Expected: 4 proposed, 1 already converted, 2 not supported; Drive unchanged. Checkpoint: The queue is written
4. **Convert approved files** — Write convertApproved() with Drive.Files.copy(). Click Check Step (it also runs twice). Expected: Converted 2, skipped 1, waiting 1; originals unchanged; the second run converts nothing. Checkpoint: Approved files are converted and originals kept

## Reflection

- Which uploads in your Drive would you convert first?
- Who should check converted documents for formatting changes?
- What should happen to the originals after a month?
- How would you explain the Converted folder to the team?
- Which files should never be converted?

