# Project 21 — Google Drive File Explorer

Explore a Google Drive folder from a spreadsheet: list every file and subfolder level by level with its type, size, last modified time, owner and ID, and summarize the file types, using read-only Drive access.

## Architecture

- **Open the folder** — One folder is the starting point. (input: EXPLORER_FOLDER_ID; output: Folder)
- **Walk the tree** — Files, then subfolders, level by level. (input: Folder, depth; output: Rows in order)
- **Describe each item** — Read once, then work with plain values. (input: File or Folder; output: Plain metadata)
- **Format the row** — Friendly type, KB and local time. (input: Metadata, path; output: Report row)
- **Report and summary** — Two sheets, two writes. (input: Rows; output: Drive Explorer, File Types)

## Code walkthrough

### 1. Open the starting folder (Code.gs lines 32–37)

```javascript
function exploreDrive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const root = DriveApp.getFolderById(requireProperty_(EXPLORER_CONFIG.folderProperty));
  const state = { rows: [], files: 0, folders: 0, unopened: 0, stopped: false };
  listFolder_(root, root.getName(), 0, state, tz);
```

The folder to explore is not written in the code: its ID comes from the Script Property EXPLORER_FOLDER_ID. getFolderById() opens it, and the walk starts at depth 0 with the folder's own name as the path. The state object collects every row and the counters while the recursion runs.

- **Why:** Keeping the ID in a property lets each person point the same script at their own folder.
- **Input:** EXPLORER_FOLDER_ID = "virtual-folder-team"
- **Output:** Folder "Team Drive Practice" and an empty state
- **Watch out:** A pasted URL instead of an ID throws "No item with the given ID could be found" (investigation 1).
- **Modify it:** Read the folder ID from a cell on a Settings sheet instead.

### 2. Walk the folder tree (Code.gs lines 62–77)

```javascript
function listFolder_(folder, path, depth, state, tz) {
  const files = collect_(folder.getFiles()).sort(byName_);
  for (const file of files) {
    if (state.rows.length >= EXPLORER_CONFIG.maxItems) { state.stopped = true; return; }
    state.rows.push(describeFile(fileInfo_(file), path, tz));
    state.files++;
  }
  const folders = collect_(folder.getFolders()).sort(byName_);
  for (const sub of folders) {
    if (state.rows.length >= EXPLORER_CONFIG.maxItems) { state.stopped = true; return; }
    state.rows.push(describeFile(fileInfo_(sub, true), path, tz));
    state.folders++;
    if (depth + 1 < EXPLORER_CONFIG.maxDepth) {
      listFolder_(sub, path + " / " + sub.getName(), depth + 1, state, tz);
    } else if (sub.getFiles().hasNext() || sub.getFolders().hasNext()) {
      state.unopened++;
```

The files of the current folder are collected into an array and sorted by name, and each becomes a row. Then each subfolder, also sorted, gets its own row. If one more level is still within maxDepth, listFolder_() calls itself for that subfolder with a longer path and depth + 1; otherwise the folder is counted as not opened when it has contents. Every loop stops when maxItems rows exist.

- **Why:** A recursive function handles any number of levels with the same few lines.
- **Input:** Team Drive Practice, depth 0, maxDepth 2
- **Output:** Rows for the root files, Projects and its files, Archive 2025 (not opened) and Shared with clients
- **Watch out:** Passing folder instead of sub to the recursive call lists the same files again under a new path (investigation 2).
- **Modify it:** Add a Level column with the depth of each item.

### 3. Read metadata once (Code.gs lines 83–91)

```javascript
function fileInfo_(item, isFolder) {
  const owner = item.getOwner();
  return {
    name: item.getName(),
    mimeType: isFolder ? "application/vnd.google-apps.folder" : item.getMimeType(),
    size: isFolder ? null : item.getSize(),
    updated: item.getLastUpdated(),
    owner: owner ? owner.getEmail() : "",
    id: item.getId()
```

fileInfo_() asks Drive for each value the report needs and returns a plain object. Folders get the folder MIME type and no size. getOwner() returns null for items in a shared drive, so the email is read only when there is an owner.

- **Why:** Plain objects can be tested and formatted without Drive, and each Drive call is made once.
- **Input:** File "Launch Plan.pdf"
- **Output:** { name: "Launch Plan.pdf", mimeType: "application/pdf", size: 153600, updated: Date, owner: "learner@example.com", id: … }
- **Watch out:** owner.getEmail() on null throws TypeError for shared drive items (larger dataset).
- **Modify it:** Also read getDescription() for a Description column.

### 4. Format one row (Code.gs lines 96–103)

```javascript
function describeFile(info, path, tz) {
  return [
    path,
    info.name,
    typeLabel(info.mimeType),
    info.size === null ? "" : sizeKb(info.size),
    Utilities.formatDate(info.updated, tz, EXPLORER_CONFIG.dateFormat),
    info.owner || "(shared drive)",
```

describeFile() turns plain metadata into the seven report columns. typeLabel() looks the MIME type up in TYPE_NAMES and falls back to the raw type, sizeKb() converts bytes to kilobytes with one decimal, and formatDate() writes the modified time in the spreadsheet's time zone. A missing owner is shown as (shared drive).

- **Why:** People read "PDF" and "150", not application/pdf and 153600.
- **Input:** { name: "Price List.csv", mimeType: "text/csv", size: 2048, … }, "Team Drive Practice / Shared with clients"
- **Output:** ["Team Drive Practice / Shared with clients", "Price List.csv", "CSV", 2, "2026-03-12 14:00", "ana@example.com", "virtual-file-prices"]
- **Watch out:** Formatting the date with a fixed time zone instead of the spreadsheet's shifts every time by hours.
- **Modify it:** Show sizes in MB for files over 1024 KB.

### 5. Summarize the types (Code.gs lines 118–129)

```javascript
function summarizeTypes(rows) {
  const byType = new Map();
  rows.forEach(row => {
    const type = row[2];
    if (type === "Folder") return;
    const t = byType.get(type) || [0, 0];
    t[0]++;
    t[1] = Math.round((t[1] + Number(row[3] || 0)) * 10) / 10;
    byType.set(type, t);
  });
  return Array.from(byType, ([type, t]) => [type, t[0], t[1]])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
```

The summary reuses the report rows: for every row that is not a folder, the Map entry for its type counts one more file and adds its kilobytes, rounded to one decimal. The result is sorted by number of files, then by name.

- **Why:** A summary answers "what kinds of files do we keep?" at a glance.
- **Input:** 9 report rows
- **Output:** [["Google Docs", 2, 0], ["CSV", 1, 2], ["Excel", 1, 48], ["PDF", 1, 150], ["PNG image", 1, 20]]
- **Watch out:** Without the folder check, folders appear as their own type (investigation 3).
- **Modify it:** Add an Oldest modified column per type.

## Guided build

1. **Look at the folder** — Open the Run tab, choose the Drive and Docs view and open Team Drive Practice. Expected: The folder tree. Checkpoint: The practice folder is loaded
2. **List one folder** — Open the folder from the Script Property and write a row for each of its files. Click Check Step. Expected: Three rows: Budget 2026.xlsx, logo.png and Team Handbook. Checkpoint: Files of the starting folder are listed
3. **Walk the subfolders** — Add subfolders and call listFolder_() for each one within the depth limit. Click Check Step. Expected: Nine rows; Archive 2025 is listed but not opened. Checkpoint: The tree is walked
4. **Summarize the types** — Write summarizeTypes(). Click Check Step. Expected: File Types: Google Docs 2, then CSV, Excel, PDF and PNG image. Checkpoint: Types are summarized

## Reflection

- Which shared folder would you explore first, and why?
- What would you look for in the report?
- Who should be able to see a report of a shared folder?
- How deep does your Drive really go?
- Why is read-only access the right default for a report?

