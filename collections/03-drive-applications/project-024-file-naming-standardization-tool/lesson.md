# Project 24 — File Naming Standardization Tool

Give every file in a folder a consistent name, "2026-03-02 Invoice Northwind.pdf": preview the new names with dates found in the old ones, catch names that would collide, then rename only approved files whose name has not changed since the preview, logging every old name.

## Architecture

- **Settings** — The convention is data. (input: Naming Settings; output: { caseStyle, separator, removeWords })
- **Read the old name** — Extension and date first. (input: File name; output: Base, extension, date)
- **Build the new name** — Date, words, extension. (input: Words, date, settings; output: Standard name)
- **Conflicts** — No two files get one name. (input: All proposals; output: Proposed, standard or conflict)
- **Rename and log** — Only if the name is unchanged. (input: Approved rows; output: Renamed files, Rename Log)

## Code walkthrough

### 1. The convention as settings (Code.gs lines 131–140)

```javascript
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = String(r[1]); });
  const caseStyle = (map.Case || "title").trim().toLowerCase();
  if (["title", "lower", "upper"].indexOf(caseStyle) < 0) {
    throw new Error("Naming Settings: Case must be Title, Lower or Upper.");
  }
  const separator = map.Separator === undefined || map.Separator === "" ? " " : map.Separator;
  const removeWords = String(map["Remove Words"] || "").split(";").map(w => w.trim().toLowerCase()).filter(Boolean);
  return { caseStyle, separator, removeWords };
```

Naming Settings has one Setting and Value per row. They are read into a plain object: the case style (checked against the three allowed values), the separator between words (a space if empty) and the words to remove, split on semicolons, trimmed and lower-cased.

- **Why:** Teams disagree about naming; settings let them change the convention without code.
- **Input:** Case Title · Separator " " · Remove Words "copy of; final; draft"
- **Output:** { caseStyle: "title", separator: " ", removeWords: ["copy of", "final", "draft"] }
- **Watch out:** An unknown Case such as Titel would silently fall back to some style; stopping is clearer (investigation 1).
- **Modify it:** Add a Prefix setting placed after the date (exercise 3).

### 2. Dates in old names (Code.gs lines 111–114)

```javascript
function findDate(text) {
  const m = /(\d{4})[-_]?(\d{2})[-_]?(\d{2})/.exec(text);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return { date: "", rest: text };
  return { date: m[1] + "-" + m[2] + "-" + m[3], rest: text.slice(0, m.index) + " " + text.slice(m.index + m[0].length) };
```

The pattern looks for four digits, an optional - or _, two digits, an optional - or _, and two digits. A month outside 1–12 or a day outside 1–31 is not accepted as a date. The date is returned as yyyy-mm-dd and removed from the text, so it does not appear twice.

- **Why:** A date already in the name is usually the document's real date, which is better than the upload date.
- **Input:** "Copy of meeting_notes_20260310"
- **Output:** { date: "2026-03-10", rest: "Copy of meeting_notes_ " }
- **Watch out:** Requiring dashes would leave 20260310 in the words (investigation 3).
- **Modify it:** Also accept names like "March 10 2026".

### 3. Build the standard name (Code.gs lines 93–101)

```javascript
function standardName(name, created, isGoogleFile, settings, tz) {
  const parts = isGoogleFile ? { base: name, ext: "" } : splitExtension(name);
  const found = findDate(parts.base);
  const date = found.date || Utilities.formatDate(created, tz, "yyyy-MM-dd");
  const words = cleanWords(found.rest, settings.removeWords);
  const title = applyCase(words, settings.caseStyle).join(settings.separator);
  let result = date + (title ? " " + title : "");
  if (result.length > NAME_CONFIG.maxLength) result = result.slice(0, NAME_CONFIG.maxLength).trim();
  return result + parts.ext;
```

Google Docs, Sheets and Slides have no extension, so the whole name is the base. Otherwise the extension is split off and lower-cased. The date comes from the name or, if none, from the created date in the spreadsheet's time zone. The remaining words are cleaned (underscores become spaces, copy markers like (1) and configured words are removed), recased and joined. The result is cut to the maximum length and the extension is put back.

- **Why:** One pure function decides every name, so it can be tested with plain strings.
- **Input:** "FINAL invoice northwind 2026-03-02.pdf"
- **Output:** "2026-03-02 Invoice Northwind.pdf"
- **Watch out:** Splitting extensions from Google file names would cut "Q1.Review notes" into "Q1" and ".Review notes".
- **Modify it:** Keep version numbers like v2 at the end of the name.

### 4. Catch conflicts first (Code.gs lines 35–46)

```javascript
  const proposals = files.map(f => standardName(f.name, f.created, f.google, settings, tz));
  const taken = new Map();
  files.forEach((f, i) => { if (proposals[i] === f.name) taken.set(f.name.toLowerCase(), f.name); });
  const counts = { proposed: 0, standard: 0, conflicts: 0 };
  const rows = files.map((f, i) => {
    const proposed = proposals[i];
    if (proposed === f.name) { counts.standard++; return [f.name, proposed, "", "Already standard", f.id]; }
    const key = proposed.toLowerCase();
    if (taken.has(key)) { counts.conflicts++; return [f.name, "", "", "Conflict: same name as " + taken.get(key), f.id]; }
    taken.set(key, f.name);
    counts.proposed++;
    return [f.name, proposed, approvals.get(f.id + "|" + f.name) || "", "Proposed", f.id];
```

All proposals are computed first. Names that are already standard are entered into the taken Map, because those files keep their names. Then each other file's proposal is checked, ignoring capital letters: if it is taken, the row is a conflict naming the file that owns the name; otherwise the name is reserved and proposed. Approvals typed earlier are kept only when the file still has the name it had in that preview.

- **Why:** Two files with the same name are confusing in Drive, and the second rename would hide which is which.
- **Input:** Two invoices that both become "2026-03-02 Invoice Northwind.pdf"
- **Output:** The first is Proposed; the second is "Conflict: same name as FINAL invoice northwind 2026-03-02.pdf"
- **Watch out:** Forgetting to reserve standard names lets a rename copy an existing name (investigation 2).
- **Modify it:** Suggest a numbered alternative such as "(2)" for conflicts.

### 5. Rename only what is unchanged (Code.gs lines 69–77)

```javascript
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    if (file.getName() !== row[cols["Current Name"]]) {
      row[cols.Status] = "Skipped: renamed since preview";
      counts.skipped++;
      continue;
    }
    file.setName(row[cols["Proposed Name"]]);
    row[cols.Status] = "Renamed " + stamp;
    log.push([stamp, row[cols["File ID"]], row[cols["Current Name"]], row[cols["Proposed Name"]]]);
```

For an approved Proposed row the file is opened by ID. If its name is no longer the Current Name in the preview, someone renamed it since, so the row is skipped. Otherwise setName() renames it, Status records the time and the log keeps the old and new names.

- **Why:** An approval applies to the name the person saw, not to whatever the file is called today.
- **Input:** logo row: preview says logo.PNG, Drive says Company logo.png
- **Output:** "Skipped: renamed since preview"
- **Watch out:** Without the check, the rename would overwrite a name someone chose on purpose.
- **Modify it:** Record Session.getActiveUser().getEmail() in the log.

## Guided build

1. **Look at the names** — Open the Data tab: Naming Settings and the earlier Rename Preview. Then look at Client Files in the Drive and Docs tab. Expected: Which file has a different name now than in the preview? Checkpoint: Settings, preview and folder are loaded
2. **Compute standard names** — Write findDate(), cleanWords() and standardName(), and log each proposal. Click Check Step. Expected: Copy of meeting_notes_20260310 → 2026-03-10 Meeting Notes. Checkpoint: Names are standardized
3. **Write the preview** — Sort the files, detect conflicts, keep valid approvals and write the preview without changing Drive. Click Check Step. Expected: 4 proposed, 1 standard, 1 conflict; Drive unchanged. Checkpoint: The preview is written
4. **Apply approved renames** — Write applyApprovedRenames(). Click Check Step (it also runs twice). Expected: Renamed 2, skipped 1, waiting for approval 1; the second run renames nothing. Checkpoint: Approved files are renamed

## Reflection

- What naming convention does your team actually use?
- Who should approve renames in a shared folder?
- Which old names would your rules get wrong?
- When is the created date the wrong date?
- How would you announce a rename to people who use the files?

