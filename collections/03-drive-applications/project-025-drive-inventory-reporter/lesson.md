# Project 25 — Google Drive Inventory Reporter

Turn Google Drive into a searchable spreadsheet: type filters into a sheet, let the script build one Drive search query, and get every matching file with its folder path, owner, age, size and link, plus a per-folder summary that flags stale files. Read-only.

## Architecture

- **Filters** — Checked before Drive is touched. (input: Inventory Search; output: Search object)
- **Query** — One query string. (input: Search object; output: trashed = false and …)
- **Search** — Whole Drive or one tree. (input: Query, optional folder; output: Files and folders)
- **Rows** — Stale or Active. (input: File metadata; output: Inventory rows with age and status)
- **Write and summarize** — Snapshot, newest first. (input: Rows, folders; output: Drive Inventory, Inventory Summary)

## Code walkthrough

### 1. Filters from a sheet (Code.gs lines 79–99)

```javascript
function readSearch(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const type = String(map.Type || "").trim();
  if (type && !INVENTORY_TYPES[type]) {
    throw new Error("Inventory Search: unknown Type \"" + type + "\". Use one of: " + Object.keys(INVENTORY_TYPES).join(", ") + ".");
  }
  const after = map["Modified After"];
  if (after !== "" && after !== undefined && !(after instanceof Date)) {
    throw new Error("Inventory Search: Modified After must be a date.");
  }
  const days = map["Stale After Days"] === "" || map["Stale After Days"] === undefined ? INVENTORY_CONFIG.defaultStaleDays : Number(map["Stale After Days"]);
  if (!(days > 0)) {
    throw new Error("Inventory Search: Stale After Days must be a positive number.");
  }
  return {
    nameContains: String(map["Name Contains"] || "").trim(),
    mimeType: type ? INVENTORY_TYPES[type] : "",
    modifiedAfter: after instanceof Date ? after : null,
    folderId: String(map["Folder ID"] || "").trim(),
    staleDays: days
```

Each row of Inventory Search is a Setting and a Value. A Type must be one of the names in INVENTORY_TYPES, which also gives its MIME type. Modified After must be a real date (Sheets gives a Date object for a date cell). Stale After Days defaults to 180 and must be positive. Anything wrong stops the run with a message that names the setting.

- **Why:** Filters are data, so anyone can change the inventory without opening the code.
- **Input:** Name Contains "invoice" · Type "PDF" · Stale After Days 180
- **Output:** { nameContains: "invoice", mimeType: "application/pdf", modifiedAfter: null, folderId: "", staleDays: 180 }
- **Watch out:** An unknown Type would otherwise search for nothing and look like an empty Drive (investigation 1).
- **Modify it:** Add an Owner setting (exercise 3).

### 2. One query string (Code.gs lines 104–109)

```javascript
function buildQuery(search) {
  const parts = ["trashed = false"];
  if (search.nameContains) parts.push("title contains '" + quote_(search.nameContains) + "'");
  if (search.mimeType) parts.push("mimeType = '" + search.mimeType + "'");
  if (search.modifiedAfter) parts.push("modifiedDate > '" + Utilities.formatDate(search.modifiedAfter, "UTC", "yyyy-MM-dd'T'HH:mm:ss") + "'");
  return parts.join(" and ");
```

The query always starts with trashed = false. Each filter that is set adds one term: title contains for the name, mimeType = for the type and modifiedDate > for the date, formatted in UTC as the Drive query language expects. The terms are joined with and.

- **Why:** DriveApp does the filtering on Google's side, so only matching files come back.
- **Input:** Type PDF, Modified After 2026-01-01
- **Output:** trashed = false and mimeType = 'application/pdf' and modifiedDate > '2026-01-01T05:00:00'
- **Watch out:** Without trashed = false, files in the trash are listed as if they were still in use (investigation 3).
- **Modify it:** Add starred = true when a Starred Only setting is Yes.

### 3. Escaping values (Code.gs lines 113–114)

```javascript
function quote_(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
```

Values sit between single quotes in the query. A quote inside the value would end it early, so each ' becomes \' and each backslash becomes two backslashes, the escapes the Drive query language uses.

- **Why:** File and client names often contain apostrophes.
- **Input:** Lakeside's
- **Output:** Lakeside\'s
- **Watch out:** Without escaping, Lakeside's makes the query invalid and the run stops (investigation 2).
- **Modify it:** Escape the Folder ID too, as collectItems_() does not need it in a query.

### 4. Search the whole Drive or one tree (Code.gs lines 161–178)

```javascript
function collectItems_(search, query) {
  const found = { files: [], folders: [], stopped: false };
  const full = () => found.files.length + found.folders.length >= INVENTORY_CONFIG.maxItems;
  if (!search.folderId) {
    const files = DriveApp.searchFiles(query);
    while (files.hasNext() && !(found.stopped = full())) found.files.push(files.next());
    const folders = DriveApp.searchFolders("trashed = false");
    while (folders.hasNext() && !(found.stopped = full())) found.folders.push(folders.next());
    return found;
  }
  const queue = [DriveApp.getFolderById(search.folderId)];
  while (queue.length && !(found.stopped = full())) {
    const folder = queue.shift();
    found.folders.push(folder);
    const files = folder.searchFiles(query);
    while (files.hasNext() && !(found.stopped = full())) found.files.push(files.next());
    const subs = folder.getFolders();
    while (subs.hasNext()) queue.push(subs.next());
```

Without a Folder ID, DriveApp.searchFiles() searches all of Drive and searchFolders() lists every folder. With a Folder ID, Folder.searchFiles() only looks at one folder's direct contents, so a queue holds the folders still to search: take one, search it, add its subfolders. Both stop at maxItems.

- **Why:** A team usually wants one shared folder, not everything the account can see.
- **Input:** Folder ID virtual-folder-clients
- **Output:** 5 files from Clients, Northwind and Lakeside
- **Watch out:** Using only Folder.searchFiles() on the top folder would find nothing in subfolders.
- **Modify it:** Skip folders whose name starts with an underscore.

### 5. Age and status (Code.gs lines 118–128)

```javascript
function inventoryRow(info, now, staleDays) {
  const age = Math.floor((now.getTime() - info.updated.getTime()) / 86400000);
  return [
    info.name,
    typeName(info.mimeType),
    info.folder,
    info.owner || "(shared drive)",
    info.updated,
    Math.round(info.size / 1024 * 10) / 10,
    age,
    age >= staleDays ? "Stale" : "Active",
```

The row is built from plain metadata, so it can be tested without Drive. Age is the number of whole days since the last update. If the age reaches Stale After Days the status is Stale. Modified stays a real Date, so the column sorts and filters as dates; runInventory() gives it the yyyy-mm-dd number format. Sizes are shown in KB with one decimal; Google Docs and Sheets report 0.

- **Why:** Stale files are the first candidates for review or archiving (Project 27).
- **Input:** Expenses 2025.xlsx, last updated 2025-08-30, limit 180
- **Output:** Age 197, Stale
- **Watch out:** Using the created date instead would mark files people still edit as stale.
- **Modify it:** Add a Review status for files between 90 and 180 days.

### 6. Folder paths with a cache (Code.gs lines 184–194)

```javascript
function pathOf_(folder, cache) {
  const id = folder.getId();
  if (!cache.has(id)) {
    const names = [];
    let current = folder;
    while (current) {
      names.unshift(current.getName());
      const up = current.getParents();
      current = up.hasNext() ? up.next() : null;
    }
    cache.set(id, names.join(" / "));
```

To get My Drive / Clients / Northwind, the function walks up from the folder through getParents() until there is no parent, putting each name at the front. The result is kept in a Map by folder ID, so three files in Northwind cost one walk, not three.

- **Why:** Paths make a flat inventory readable and sortable.
- **Input:** Northwind folder
- **Output:** "My Drive / Clients / Northwind"
- **Watch out:** Without the cache a large Drive makes thousands of extra Drive calls.
- **Modify it:** Show only the last two levels of long paths.

## Guided build

1. **Look at the Drive** — Open the Drive and Docs tab and the empty filters in Inventory Search. Expected: Which file should not appear in an inventory? Checkpoint: Filters and Drive are loaded
2. **Build and run the query** — Write readSearch() and buildQuery(), then search Drive and log each name. Click Check Step. Expected: Query: trashed = false and 8 files match. Checkpoint: The query finds the files
3. **Write the inventory** — Write collectItems_(), pathOf_() and inventoryRow(), sort newest first and write Drive Inventory. Click Check Step. Expected: 8 rows with paths, ages and status. Checkpoint: The inventory is written
4. **Summarize folders** — Write summarizeFolders() and the summary sheet. Click Check Step. Expected: 5 folders, 4 stale files. Checkpoint: The summary is written

## Reflection

- Which folder in your Drive would surprise you in an inventory?
- What does stale mean for your team: 90 days, a year?
- Who should see an inventory that lists file names and owners?
- What would you do with the stale list?
- Which filter would you use most?

