# Project 30 — Complete Drive Resource Management System

The Drive capstone: one spreadsheet with a Drive Manager menu that inventories a shared folder, sorts every file into a category, searches the inventory, plans moves into a tidy Library with the folders it needs, and applies only the moves people approve, with a dashboard and a full log.

## Architecture

- **Categories** — One set of rules for everything. (input: Categories sheet; output: Rules in order)
- **Inventory** — In place or not. (input: Folder tree, rules; output: Inventory and Dashboard)
- **Search** — No Drive calls. (input: Inventory sheet, settings; output: Search Results)
- **Plan** — Only files out of place. (input: Fresh inventory, approvals; output: Organization Plan)
- **Apply** — Create only what is missing. (input: Approved, unchanged rows; output: Moved files, new folders, Manager Log)

## Code walkthrough

### 1. One set of category rules (Code.gs lines 133–144)

```javascript
function readCategories(values) {
  const cols = findColumns(values[0], MANAGER_CONFIG.categoryHeaders, MANAGER_CONFIG.categoriesSheet);
  const rules = [];
  values.slice(1).forEach((r, i) => {
    const name = String(r[cols.Category]).trim();
    if (!name) return;
    const where = MANAGER_CONFIG.categoriesSheet + " row " + (i + 2) + ": ";
    const type = String(r[cols.Type]).trim();
    if (type && !MANAGER_TYPES[type]) throw new Error(where + "unknown Type \"" + type + "\".");
    const target = String(r[cols["Target Folder"]]).split("/").map(p => p.trim()).filter(Boolean).join(" / ");
    if (!target) throw new Error(where + "Target Folder is empty.");
    rules.push({ name: name, mimeType: type ? MANAGER_TYPES[type] : "", nameContains: String(r[cols["Name Contains"]]).trim().toLowerCase(), target: target });
```

Columns are found by header. Each row with a category name becomes a rule; the Type must be one of MANAGER_TYPES (Image stands for every image type) and the Target Folder is cleaned into the form Library / Finance / Invoices, whatever spacing was typed. Problems name the row.

- **Why:** Inventory, dashboard, plan and moves all use these rules, so they can never disagree.
- **Input:** Invoices · PDF · invoice · Library/Finance/ Invoices
- **Output:** { name: "Invoices", mimeType: "application/pdf", nameContains: "invoice", target: "Library / Finance / Invoices" }
- **Watch out:** An unknown Type would silently match nothing; stopping with the row is clearer (investigation 1).
- **Modify it:** Add a Priority column to sort the rules.

### 2. Inventory with categories (Code.gs lines 46–59)

```javascript
function buildInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const categories = readCategories(readTable_(ss, MANAGER_CONFIG.categoriesSheet));
  const root = DriveApp.getFolderById(requireProperty_(MANAGER_CONFIG.rootProperty));
  const items = listFiles_(root).map(f => {
    const category = categorize(f, categories);
    return Object.assign(f, { category: category ? category.name : "Uncategorized", target: category ? category.target : "" });
  });
  items.sort((a, b) => a.path.toLowerCase() < b.path.toLowerCase() ? -1 : a.path.toLowerCase() > b.path.toLowerCase() ? 1 : (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1));

  const rows = items.map(f => [f.name, typeName(f.mimeType), f.path, f.updated, Math.round(f.size / 1024 * 10) / 10, f.category, f.target, f.target ? (f.relPath === f.target ? "Yes" : "No") : "", f.id]);
  writeTable_(ss, MANAGER_CONFIG.inventorySheet, [MANAGER_CONFIG.inventoryHeaders].concat(rows));
  if (rows.length) ss.getSheetByName(MANAGER_CONFIG.inventorySheet).getRange(2, 4, rows.length, 1).setNumberFormat(MANAGER_CONFIG.dateFormat);
  writeTable_(ss, MANAGER_CONFIG.dashboardSheet, dashboardRows(rows, categories));
```

Every file below the root is listed with its relative path. categorize() gives each its first matching rule, or Uncategorized. Rows are sorted by folder and name; In Place is Yes when the file's relative path is its target. The Dashboard counts files, files in place and files to move per category.

- **Why:** The inventory is the shared picture that search and planning build on.
- **Input:** 9 files in Inbox, Library / Finance and the root
- **Output:** Inventory with 9 rows; Dashboard Total 9, 1 in place, 6 to move
- **Watch out:** Leaving Modified as text would break the unchanged check later; it stays a real Date.
- **Modify it:** Add the owner to each row.

### 3. Search the sheet, not Drive (Code.gs lines 160–165)

```javascript
function searchRows(values, text, category) {
  const cols = findColumns(values[0], MANAGER_CONFIG.inventoryHeaders, MANAGER_CONFIG.inventorySheet);
  const needle = String(text || "").trim().toLowerCase();
  return values.slice(1).filter(r =>
    (!needle || String(r[cols.Name]).toLowerCase().indexOf(needle) >= 0 || String(r[cols.Folder]).toLowerCase().indexOf(needle) >= 0) &&
    (!category || r[cols.Category] === category));
```

searchRows() filters the Inventory sheet's rows: the text must appear in the name or the folder, ignoring capitals, and the category must match if one is given. An empty text matches everything.

- **Why:** Searching a sheet is instant and costs no Drive calls; the inventory is already there.
- **Input:** Search Text northwind, no category
- **Output:** Invoice Northwind 2026-03-02.pdf and Northwind contract.pdf
- **Watch out:** Searching an old inventory misses new files; the log says how many files were searched.
- **Modify it:** Also search the Target Folder column.

### 4. Plan only what is out of place (Code.gs lines 76–82)

```javascript
function planOrganization() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const approvals = previousApprovals_(ss);
  const items = buildInventory();
  const rows = items.filter(f => f.target && f.relPath !== f.target).map(f => {
    const kept = approvals.get(f.id);
    return [f.name, f.relPath || "(top)", f.target, f.category, kept && kept.modified === f.updated.getTime() ? kept.value : "", "Proposed", f.id, f.updated];
```

Earlier approvals are read first, then the inventory is rebuilt so the plan uses today's Drive. Only files with a target that are not already there become rows; an approval is kept only when the file's modified time is the one it was given for.

- **Why:** People should only see decisions that are needed, and only make them for the file as it is.
- **Input:** Budget 2025 already in Library / Finance
- **Output:** Not in the plan
- **Watch out:** Without the in-place check, files already in their folder are proposed again (investigation 2).
- **Modify it:** Add a Reason column naming the rule.

### 5. Create only missing folders (Code.gs lines 209–219)

```javascript
function ensurePath_(root, path, created) {
  let folder = root;
  let sofar = "";
  path.split(" / ").forEach(name => {
    sofar = sofar ? sofar + " / " + name : name;
    const it = folder.getFoldersByName(name);
    if (it.hasNext()) {
      folder = it.next();
    } else {
      folder = folder.createFolder(name);
      created.push(sofar);
```

Each part of the path is looked up with getFoldersByName() inside the folder found so far. If it exists it is used; only if it is missing is it created, and its path is noted so the log can say which folders were created.

- **Why:** Two folders with the same name split files between them and confuse everyone.
- **Input:** Library / Finance / Invoices, where Library and Finance exist
- **Output:** One new folder, Invoices; created = ["Library / Finance / Invoices"]
- **Watch out:** Always creating would make a second Finance folder (investigation 3).
- **Modify it:** Refuse paths with more than four levels.

## Guided build

1. **Look at the workspace** — Open Categories, Manager Settings and the earlier Organization Plan, then the Drive and Docs tab. Expected: Which file is already in its category folder? Checkpoint: Rules, plan and folders are loaded
2. **Build the inventory** — Write readCategories(), categorize(), listFiles_(), buildInventory() and dashboardRows(). Click Check Step. Expected: 9 files, 6 not in their category folder. Checkpoint: Inventory and Dashboard are written
3. **Search the inventory** — Write searchRows() and searchInventory(). Click Check Step. Expected: 2 of 9 files for northwind. Checkpoint: Search works on the sheet
4. **Plan the moves** — Write planOrganization(): rebuild the inventory, plan moves for files out of place and keep valid approvals. Click Check Step. Expected: 6 moves into 5 folders; the contract approval is dropped; Drive unchanged. Checkpoint: The plan is written
5. **Apply and add the menu** — Write ensurePath_(), applyApprovedPlan() and onOpen(). Click Check Step (it also runs twice). Expected: Moved 3, skipped 1, waiting 2; one folder created; the menu has four items. Checkpoint: Approved moves are applied

## Reflection

- Which categories would your shared folder need?
- Who should approve moves for the whole team?
- What would you put in the Library, and what should stay in the Inbox?
- Which safety check from this collection matters most to you?
- How would you hand this system over to a colleague?

