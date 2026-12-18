# Project 26 — Duplicate File Candidate Detector

Find files that are probably copies of each other, such as Budget 2026.xlsx, Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx, by comparing cleaned names, types and sizes. A person decides; approved copies move to a Duplicates Review folder, never to the trash.

## Architecture

- **List files** — The review folder is skipped. (input: Folder tree; output: Plain file objects)
- **Clean names** — Copy of, (1), extensions. (input: File names; output: budget 2026)
- **Group and rate** — Oldest first. (input: Cleaned names, types, sizes; output: Groups with a match strength)
- **Safety checks** — Unchanged, one copy stays. (input: Decisions; output: Rows that may move)
- **Move and log** — Never trashed. (input: Approved rows; output: Files in Duplicates Review, Duplicate Log)

## Code walkthrough

### 1. Clean names so copies compare equal (Code.gs lines 97–103)

```javascript
function normalizeName(name, isGoogleFile) {
  let base = String(name);
  if (!isGoogleFile) base = base.replace(/\.[A-Za-z0-9]{2,4}$/, "");
  return base.toLowerCase()
    .replace(/^(copy of\s+)+/, "")
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/\s+/g, " ")
```

Uploaded files lose their extension (Google files have none, so they keep any dots). The rest is lower-cased; one or more leading Copy of and a trailing (1), (2)… are removed, and runs of spaces become one.

- **Why:** Drive adds Copy of, sync tools and browsers add (1), and people change capitals; none of that changes what the file is.
- **Input:** "Copy of Budget 2026 (1).XLSX"
- **Output:** "budget 2026"
- **Watch out:** Forgetting toLowerCase() splits Logo.png and logo.PNG into separate groups (investigation 3).
- **Modify it:** Also remove " - Copy", which Windows adds (exercise 3).

### 2. Group and rate honestly (Code.gs lines 122–125)

```javascript
function matchType(group) {
  if (group[0].mimeType.indexOf("application/vnd.google-apps.") === 0) return "Same name and type (Google file: compare the content)";
  const sizes = new Set(group.map(f => f.size));
  return sizes.size === 1 && group[0].size > 0 ? "Same name, type and size" : "Same name and type, different size";
```

groupCandidates() keys a Map by type and cleaned name, keeps groups of two or more and sorts each oldest first. matchType() then says how strong the evidence is: if the files are Google Docs, Sheets or Slides, Drive reports size 0, so only a person can compare them. Otherwise one size in the Set means the same size; more than one means they differ.

- **Why:** A clear strength tells the reviewer which groups need a closer look.
- **Input:** Proposal.docx 45,210 bytes and Proposal (1).docx 46,002 bytes
- **Output:** "Same name and type, different size"
- **Watch out:** Calling Google files a size match because 0 equals 0 would suggest moving documents with different content.
- **Modify it:** Compare created dates too and mention copies made the same minute.

### 3. Never move every copy (Code.gs lines 129–136)

```javascript
function groupsMovingEveryCopy(rows, cols) {
  const total = new Map(), marked = new Map();
  rows.forEach(r => {
    const g = r[cols.Group];
    total.set(g, (total.get(g) || 0) + 1);
    if (isApproved(r[cols["Move to Review"]])) marked.set(g, (marked.get(g) || 0) + 1);
  });
  return new Set(Array.from(marked.keys()).filter(g => marked.get(g) === total.get(g)));
```

Before anything moves, the rows are counted per group: all rows and marked rows. A group where every row is marked would leave no copy in place, so its rows are skipped with Skipped: would move every copy.

- **Why:** A reviewer marking too much should not make a file disappear from where people look for it.
- **Input:** Group 1 with all three budget files marked
- **Output:** Set {1}: all three skipped
- **Watch out:** Without the guard every copy is moved and Reports has no budget (investigation 2).
- **Modify it:** Also refuse to move the row suggested as Keep (oldest).

### 4. Move only what is unchanged (Code.gs lines 70–78)

```javascript
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    const listed = row[cols.Modified] instanceof Date ? row[cols.Modified].getTime() : NaN;
    if (file.isTrashed() || file.getLastUpdated().getTime() !== listed) {
      row[cols.Status] = "Skipped: changed since the list was made";
      counts.skipped++;
      return;
    }
    review = review || reviewFolder_(root);
    file.moveTo(review);
```

The file is opened by ID. If it is in the trash, or its last-updated time differs from the Modified time in the list, someone worked on it after the review, so the row is skipped. Otherwise the review folder is found or created once, and moveTo() moves the file there.

- **Why:** A decision was made about the file as it was; a changed file needs a new look.
- **Input:** logo.PNG: list says 2025-09-12, Drive says 2026-03-14
- **Output:** "Skipped: changed since the list was made"
- **Watch out:** Trashing instead of moving would make the clean-up hard to undo and could lose work.
- **Modify it:** Record Session.getActiveUser().getEmail() in the log.

### 5. Walk the tree, skip the review folder (Code.gs lines 140–154)

```javascript
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, path: root.getName() }];
  while (queue.length && files.length < DUP_CONFIG.maxFiles) {
    const next = queue.shift();
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < DUP_CONFIG.maxFiles) {
      const f = it.next();
      files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), size: f.getSize(), created: f.getDateCreated(), updated: f.getLastUpdated(), path: next.path });
    }
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      if (sub.getName() === DUP_CONFIG.reviewFolderName) continue;
      queue.push({ folder: sub, path: next.path + " / " + sub.getName() });
```

A queue holds folders still to read, each with its path. Files become plain objects with ID, name, type, size and dates. Subfolders are added to the queue, except the Duplicates Review folder, so files already moved there are not found again.

- **Why:** Plain objects make grouping testable; skipping the review folder keeps runs repeatable.
- **Input:** Team Share with Reports and Old
- **Output:** 11 plain file objects with paths
- **Watch out:** Searching the review folder would list moved files as new candidates every run.
- **Modify it:** Read a list of folder names to skip from a sheet.

## Guided build

1. **Look at the folder** — Open the Drive and Docs tab and the earlier Duplicate Candidates list. Expected: Which approved file has changed since the list? Checkpoint: Folder and list are loaded
2. **Group by cleaned names** — Write normalizeName() and groupCandidates(), then log each group. Click Check Step. Expected: 4 groups; Proposal.pdf is not grouped. Checkpoint: Copies are grouped
3. **Write the candidate list** — Rate each group with matchType(), suggest the oldest to keep, keep valid decisions and write the list without changing Drive. Click Check Step. Expected: 9 rows; the logo decision is dropped because the file changed. Checkpoint: The list is written
4. **Move approved files** — Write groupsMovingEveryCopy() and moveApprovedToReview(). Click Check Step (it also runs twice). Expected: Moved 2, skipped 1, waiting 2; the second run moves nothing. Checkpoint: Approved files are moved, never trashed

## Reflection

- Which copies in your Drive would these rules miss?
- Who should review duplicate candidates in a shared folder?
- When are two files with the same name not duplicates?
- How long should files stay in Duplicates Review?
- What would you tell people before a clean-up?

