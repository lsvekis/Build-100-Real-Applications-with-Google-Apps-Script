# Project 23 — Automated Project Folder Creator

Create a standard folder structure for every new project listed in a sheet: one project folder with the subfolders its template describes and a README, reusing folders that already exist so running it again never creates duplicates.

## Architecture

- **Projects and templates** — The structure is data. (input: Projects, Folder Templates; output: Rows and a Map of paths)
- **Validate** — Reject before creating. (input: Code, name, template; output: "" or a reason)
- **Plan the tree** — "a/b" also needs "a". (input: Template paths; output: Every folder, parents first)
- **Create or reuse** — Find first, create only if missing. (input: Paths; output: Folders in Drive)
- **Record** — The URL makes reruns safe. (input: Results; output: Status, Folder URL, Created)

## Code walkthrough

### 1. Templates as data (Code.gs lines 63–73)

```javascript
function parseTemplates(values) {
  const cols = findColumns(values[0], FOLDER_CONFIG.templateColumns, FOLDER_CONFIG.templatesSheet);
  const map = new Map();
  values.slice(1).forEach(r => {
    const name = String(r[cols.Template]).trim();
    const path = String(r[cols.Path]).split("/").map(p => p.trim()).filter(Boolean).join("/");
    if (!name || !path) return;
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(path);
  });
  return map;
```

Each Folder Templates row holds one path. Spaces around each level are removed, so " 02 Design / Drafts " becomes "02 Design/Drafts". Paths are collected in a Map by template name. Rows without a name or a path are ignored.

- **Why:** A new template, or a new folder in every project, is one more row in the sheet.
- **Input:** ["Standard", "02 Design/Drafts"]
- **Output:** Map { "Standard" → ["01 Admin", "02 Design/Drafts", "02 Design/Final", "03 Delivery"] }
- **Watch out:** Without trimming each level, "02 Design " and "02 Design" become two different folders (investigation 3).
- **Modify it:** Allow several paths in one cell separated by semicolons.

### 2. Validate before creating (Code.gs lines 87–91)

```javascript
function validateProject(code, name, template, templates) {
  if (!FOLDER_CONFIG.codePattern.test(String(code).trim())) return "code must look like P-123";
  if (!String(name).trim()) return "project name is empty";
  if (!templates.has(String(template).trim())) return "unknown template " + template;
  return "";
```

Three checks, in order: the code must match P- followed by exactly three digits, the name must not be empty, and the template must exist. The first failure is returned as a reason; an empty string means the row is valid.

- **Why:** A folder created from a bad row has to be found and fixed by hand later.
- **Input:** "P-10", "Typo Project", "Standard"
- **Output:** "code must look like P-123"
- **Watch out:** Looking up the template without trim() makes " Standard " fail later with a TypeError instead of a clear reason.
- **Modify it:** Also reject codes that are already used by another row.

### 3. Every folder the paths need (Code.gs lines 77–83)

```javascript
function buildTree(paths) {
  const all = new Set();
  paths.forEach(path => {
    const parts = path.split("/");
    for (let i = 1; i <= parts.length; i++) all.add(parts.slice(0, i).join("/"));
  });
  return Array.from(all).sort();
```

For "02 Design/Drafts" the loop adds "02 Design" and then "02 Design/Drafts". A Set keeps each path once, even when several paths share a parent. Sorting puts every parent before its children, because a parent path is a prefix of its children.

- **Why:** Creating folders in this order means every parent exists before a child is created.
- **Input:** ["01 Admin", "02 Design/Drafts", "02 Design/Final", "03 Delivery"]
- **Output:** ["01 Admin", "02 Design", "02 Design/Drafts", "02 Design/Final", "03 Delivery"]
- **Watch out:** Adding only the first and last level would skip middle folders in deeper paths (exercise 4).
- **Modify it:** Return the depth of each path as well.

### 4. Create or reuse each level (Code.gs lines 103–114)

```javascript
function ensurePath_(parent, path) {
  let folder = parent, created = 0;
  path.split("/").forEach(part => {
    const found = folder.getFoldersByName(part);
    if (found.hasNext()) {
      folder = found.next();
    } else {
      folder = folder.createFolder(part);
      created++;
    }
  });
  return created;
```

The path is walked one level at a time. At each level getFoldersByName() looks for the folder: if it exists, the walk steps into it; if not, it is created and the walk steps into the new folder. The number of folders created is returned.

- **Why:** Reusing existing folders makes the function safe to run again, even after a run that stopped halfway.
- **Input:** P-103 Office Move (has 01 Admin), "02 Design/Drafts"
- **Output:** Creates 02 Design and Drafts inside it; returns 2
- **Watch out:** Forgetting to step into a newly created folder would put the next level beside it; buildTree() hides this by creating parents first, so test ensurePath_() on its own.
- **Modify it:** Return the deepest folder too, so files can be placed in it.

### 5. Create, link and record (Code.gs lines 41–52)

```javascript
    const name = folderName(row[cols["Project Code"]], row[cols["Project Name"]]);
    const existing = root.getFoldersByName(name);
    const isNew = !existing.hasNext();
    const folder = isNew ? root.createFolder(name) : existing.next();
    let added = 0;
    buildTree(templates.get(String(row[cols.Template]).trim())).forEach(path => { added += ensurePath_(folder, path); });
    if (!folder.getFilesByName(FOLDER_CONFIG.readmeName).hasNext()) {
      folder.createFile(FOLDER_CONFIG.readmeName, readmeText(row, cols, stamp), MimeType.PLAIN_TEXT);
    }
    counts.subfolders += added;
    if (isNew) counts.created++; else counts.linked++;
    out[i - 1] = [isNew ? "Created" : "Linked existing folder (" + added + " subfolders added)", folder.getUrl(), stamp];
```

The project folder is looked up by its full name inside the root. If it exists it is reused (Linked); otherwise it is created. Then every template path is ensured, a README is added if missing, and the row's Status, Folder URL and time are prepared. After the loop the three columns are written in one call.

- **Why:** The URL in the sheet is the record that the project is done, and a link people can click.
- **Input:** P-103 Office Move already exists
- **Output:** "Linked existing folder (4 subfolders added)"
- **Watch out:** Creating the project folder without looking it up first makes a second folder with the same name (investigation 2).
- **Modify it:** Set the folder description to the client name.

## Guided build

1. **Look at the projects** — Open the Data tab: Projects and Folder Templates. Then open Projects in the Drive and Docs tab. Expected: Which Ready project already has a folder? Checkpoint: Projects, templates and folders are loaded
2. **Validate the Ready rows** — Read both sheets, skip rows that are not Ready or already done, and mark invalid rows. Click Check Step. Expected: P-10 and P-104 are Invalid; the log lists three folders it would create. Checkpoint: Rows are validated
3. **Create the project folders** — Create or reuse one folder per valid project and write Status, Folder URL and Created. Click Check Step. Expected: Two new folders; P-103 is linked. Checkpoint: Project folders exist
4. **Add the template folders** — Use buildTree() and ensurePath_() for every template path, and add the README. Click Check Step (it also runs twice). Expected: Five subfolders per new project, four added to P-103; the second run creates nothing. Checkpoint: Every project has its structure

## Reflection

- Which folder structure does your team recreate most often?
- Who should be allowed to change the template?
- What should happen to existing projects when the template changes?
- How would you name projects so they sort well in Drive?
- Which rows would you want to validate more strictly?

