# Project 27 — Document Archive Management Application

Keep working folders clear by archiving documents nobody has touched for a while. Rules in a sheet say which folder, type, name and age qualify and where each file goes, such as Archive / Contracts / 2023. A preview lists every candidate, starred files are protected, and only approved, unchanged files are moved.

## Architecture

- **Rules** — Each row checked. (input: Archive Rules; output: Rule objects in order)
- **List files** — Archive folder skipped. (input: Root folder; output: Plain file objects)
- **Match** — Folder, type, name, age. (input: File, age, rules; output: First matching rule)
- **Target folder** — Tokens replaced. (input: Rule, file; output: Contracts / 2023)
- **Archive** — Never trashed. (input: Approved, unchanged rows; output: Moved files, Archive Log)

## Code walkthrough

### 1. Rules that explain their own errors (Code.gs lines 110–127)

```javascript
function readRules(values) {
  const cols = findColumns(values[0], ARCHIVE_CONFIG.ruleHeaders, ARCHIVE_CONFIG.rulesSheet);
  const rules = [];
  values.slice(1).forEach((r, i) => {
    const name = String(r[cols.Rule]).trim();
    if (!name) return;
    const where = ARCHIVE_CONFIG.rulesSheet + " row " + (i + 2) + ": ";
    const days = Number(r[cols["Not Modified For (Days)"]]);
    if (r[cols["Not Modified For (Days)"]] === "" || !(days > 0)) {
      throw new Error(where + "Not Modified For (Days) must be a positive number.");
    }
    const type = String(r[cols.Type]).trim();
    if (type && !ARCHIVE_TYPES[type]) {
      throw new Error(where + "unknown Type \"" + type + "\".");
    }
    const target = String(r[cols["Archive To"]]).trim();
    if (!target) {
      throw new Error(where + "Archive To is empty.");
```

Columns are found by header name. Each non-empty row becomes a rule. The number of days must be positive; a word such as half a year stops the run with the row number. The Type must be one of the names in ARCHIVE_TYPES, where Image means any image type. Archive To may not be empty. An empty Folder means every folder.

- **Why:** An invalid rule could archive far too much; it is better to stop and say which row to fix.
- **Input:** Row 3: Not Modified For (Days) = "half a year"
- **Output:** Error: Archive Rules row 3: Not Modified For (Days) must be a positive number.
- **Watch out:** Without the check, Number("half a year") is NaN and the rule silently never matches (investigation 1).
- **Modify it:** Allow 1y or 6m as well as a number of days.

### 2. First matching rule (Code.gs lines 142–147)

```javascript
function matchRule(file, rules) {
  for (const rule of rules) {
    if (rule.folder !== "*" && file.relPath !== rule.folder && file.relPath.indexOf(rule.folder + " / ") !== 0) continue;
    if (rule.mimeType && (rule.mimeType.slice(-1) === "/" ? file.mimeType.indexOf(rule.mimeType) !== 0 : file.mimeType !== rule.mimeType)) continue;
    if (rule.nameContains && file.name.toLowerCase().indexOf(rule.nameContains) < 0) continue;
    if (file.age < rule.days) continue;
```

Rules are checked in order. A rule's folder matches the file's folder or any folder below it, but not a folder that only starts with the same letters. Type Image is stored as image/, and a type that ends with / matches every MIME type that starts with it, so PNG and JPEG both count. The name must contain the rule's text, and the file must be at least as old as the limit. The first rule that passes every check is returned.

- **Why:** Specific rules (contracts) go first and a general rule (anything untouched for two years) last.
- **Input:** Old logo.png in Active, 846 days
- **Output:** Anything untouched for two years
- **Watch out:** Checking only indexOf(rule.folder) would treat Contracts 2023 as Contracts (exercise 4).
- **Modify it:** Add an Exclude Words column.

### 3. Target folders from a pattern (Code.gs lines 154–158)

```javascript
function archivePath(rule, file, tz) {
  const year = Utilities.formatDate(file.updated, tz, "yyyy");
  const folderName = file.relPath ? file.relPath.split(" / ").pop() : "Top";
  return rule.target.split("/").map(p => p.trim()).filter(Boolean)
    .map(p => p.replace("{year}", year).replace("{folder}", folderName))
```

The year is the year the file was last modified, in the spreadsheet's time zone. The pattern is split on /, each part trimmed, and {year} and {folder} replaced, so Contracts / {year} becomes Contracts / 2023 and Untouched / {year} becomes Untouched / 2023.

- **Why:** Year folders keep the archive browsable without anyone filing by hand.
- **Input:** Contracts / {year}, modified 2023-05-10
- **Output:** "Contracts / 2023"
- **Watch out:** Using the current year would put every file in 2026.
- **Modify it:** Add a {month} token.

### 4. Archive only what is unchanged (Code.gs lines 83–91)

```javascript
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.isStarred() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the preview";
      counts.skipped++;
      continue;
    }
    const target = ensurePath_(archive, String(row[cols["Archive To"]]));
    file.moveTo(target);
```

For an approved Proposed row the file is opened by ID. If it is trashed, starred, or its last-updated time differs from the Modified time in the preview, the row is skipped. Otherwise ensurePath_() opens or creates each folder of the target inside Archive, and moveTo() moves the file there.

- **Why:** Someone editing a report is the clearest sign it is not ready for the archive.
- **Input:** Q3 report 2025: preview says 2025-08-01, Drive says 2026-03-12
- **Output:** "Skipped: changed since the preview"
- **Watch out:** Without the check, a file edited after approval would disappear from its working folder.
- **Modify it:** Add a description to each archived file (exercise 5).

### 5. Never search the archive (Code.gs lines 163–177)

```javascript
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, relPath: "" }];
  while (queue.length && files.length < ARCHIVE_CONFIG.maxFiles) {
    const next = queue.shift();
    const path = root.getName() + (next.relPath ? " / " + next.relPath : "");
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < ARCHIVE_CONFIG.maxFiles) {
      const f = it.next();
      files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), updated: f.getLastUpdated(), starred: f.isStarred(), path: path, relPath: next.relPath });
    }
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      if (!next.relPath && sub.getName() === ARCHIVE_CONFIG.archiveFolderName) continue;
```

A queue walks the folders below the root. Each file becomes a plain object with its display path (Projects / Contracts) and its path relative to the root (Contracts), which the rules use. At the top level, the folder called Archive is not added to the queue.

- **Why:** Archived files must not be proposed again, or moved between year folders.
- **Input:** Projects with Active, Contracts, Reports and Archive
- **Output:** 8 files; Budget 2024.xlsx in Archive is not listed
- **Watch out:** Without the skip, files in Archive match the general rule and are proposed again (investigation 2).
- **Modify it:** Skip any folder whose name starts with an underscore.

## Guided build

1. **Look at the rules** — Open the Data tab: Archive Rules and the earlier Archive Preview. Then look at Projects in the Drive and Docs tab. Expected: Which file is protected, and why? Checkpoint: Rules, preview and folders are loaded
2. **Match files to rules** — Write readRules(), listFiles_() and matchRule(), and log the rule for each file. Click Check Step. Expected: Northwind contract 2023.pdf (1040 days) → Old contracts. Checkpoint: Files are matched
3. **Write the preview** — Build target paths, protect starred files, keep valid approvals and write the preview without changing Drive. Click Check Step. Expected: 3 proposed, 1 protected; Drive unchanged. Checkpoint: The preview is written
4. **Archive approved files** — Write applyApprovedArchive(). Click Check Step (it also runs twice). Expected: Archived 2, skipped 1, waiting 1; the second run archives nothing. Checkpoint: Approved files are archived

## Reflection

- Which of your folders would benefit most from an archive rule?
- How old is old for your contracts and reports?
- Who should approve archiving in a shared folder?
- Would people use stars or a #keep tag to protect files?
- How would you tell the team where archived files are?

