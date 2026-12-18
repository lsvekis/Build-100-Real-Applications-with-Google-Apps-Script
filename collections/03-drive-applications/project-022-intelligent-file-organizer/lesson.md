# Project 22 — Intelligent File Organizer

Organize an Inbox folder in two safe steps: rules in a sheet produce a proposed plan without touching Drive, then only the files a person approved are moved, after checking each file is still where the plan found it, with every move logged.

## Architecture

- **Rules** — Sorting rules are data. (input: Organizer Rules; output: Rule objects)
- **Match** — First rule wins. (input: File name and type; output: First matching rule)
- **Plan** — Read-only: Drive is not changed. (input: Inbox files, rules, old approvals; output: Organization Plan)
- **Approve and check** — Approved and still in the Inbox. (input: Plan rows; output: Rows safe to move)
- **Move and log** — Change, then record. (input: Approved rows; output: Moved files, Status, Organizer Log)

## Code walkthrough

### 1. Rules as data (Code.gs lines 110–114)

```javascript
function readRules(values) {
  const cols = findColumns(values[0], ORG_CONFIG.ruleColumns, ORG_CONFIG.rulesSheet);
  return values.slice(1)
    .map(r => ({ keyword: String(r[cols.Keyword]).trim().toLowerCase(), type: String(r[cols.Type]).trim(), target: String(r[cols["Target Folder"]]).trim() }))
    .filter(r => r.target && (r.keyword || r.type));
```

Each Organizer Rules row becomes an object. Keywords are trimmed and lower-cased once, here, so matching never has to. Rows without a target folder, or with neither a keyword nor a type, are ignored, because they could match everything or move files nowhere.

- **Why:** People who know the files can change the rules without editing code.
- **Input:** ["invoice", "PDF", "Invoices"]
- **Output:** { keyword: "invoice", type: "PDF", target: "Invoices" }
- **Watch out:** A rule with only a target would send every file to that folder.
- **Modify it:** Add an Exclude column: names containing it never match the rule.

### 2. First matching rule (Code.gs lines 118–120)

```javascript
function matchRule(file, rules) {
  const name = file.name.toLowerCase();
  return rules.find(r => (!r.keyword || name.includes(r.keyword)) && (!r.type || r.type === file.type)) || null;
```

The file name is lower-cased and compared with every rule in sheet order. A blank keyword or type means "any". find() returns the first rule that passes both tests, or undefined, which becomes null.

- **Why:** Order gives people control: specific rules go above general ones.
- **Input:** { name: "Invoice March - Northwind.pdf", type: "PDF" }
- **Output:** { keyword: "invoice", type: "PDF", target: "Invoices" }
- **Watch out:** Without lowerCase on the name, "Invoice" never matches "invoice" (investigation 3).
- **Modify it:** Match the keyword only at the start of the name.

### 3. Plan without changing Drive (Code.gs lines 42–60)

```javascript
  const files = collect_(inbox.getFiles()).map(f => ({ name: f.getName(), type: typeLabel(f.getMimeType()), id: f.getId() }));
  files.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);
  const counts = { proposed: 0, newFolders: new Set(), unmatched: 0 };
  const rows = files.map(file => {
    const rule = matchRule(file, rules);
    if (!rule) {
      counts.unmatched++;
      return [file.name, file.type, "", "", "", ORG_CONFIG.noMatch, file.id];
    }
    counts.proposed++;
    const isNew = !existing.has(rule.target);
    if (isNew) counts.newFolders.add(rule.target);
    return [file.name, file.type, rule.target, describeRule(rule), approvals.get(file.id) || "", isNew ? "Proposed · new folder" : "Proposed", file.id];
  });

  const sheet = ss.getSheetByName(ORG_CONFIG.planSheet) || ss.insertSheet(ORG_CONFIG.planSheet);
  sheet.clearContents();
  const out = [ORG_CONFIG.planHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, ORG_CONFIG.planHeaders.length).setValues(out);
```

Every Inbox file is described by name, friendly type and ID, sorted by name and matched. Files without a rule get No match. A target folder that does not exist yet is only noted (Proposed · new folder): nothing is created now. Approvals typed earlier are looked up by File ID, so rebuilding the plan never throws away a decision.

- **Why:** A plan people can read, sort and approve before anything happens.
- **Input:** 5 files in Inbox, 5 rules, approvals for 3 IDs
- **Output:** 5 plan rows; Northwind and the photo keep Yes
- **Watch out:** Creating folders here would change Drive before anyone agreed.
- **Modify it:** Add a Size (KB) column so people can spot large files.

### 4. Approved and still in the Inbox (Code.gs lines 83–89)

```javascript
    if (!String(row[cols.Status]).startsWith("Proposed")) continue;
    if (!isApproved(row[cols.Approve])) { counts.waiting++; continue; }
    const file = DriveApp.getFileById(String(row[cols["File ID"]]));
    if (!isInFolder_(file, inboxId)) {
      row[cols.Status] = "Skipped: no longer in Inbox";
      counts.skipped++;
      log.push([stamp, row[cols.File], "", row[cols["Proposed Folder"]], "skipped: no longer in Inbox"]);
```

Only open rows (Status starting with Proposed) are considered. Without an approval the row is counted as waiting. With an approval, the file is opened by its ID and its parents are checked: if it is no longer in the Inbox, someone moved it since the plan was made, so the row is skipped and the reason is logged.

- **Why:** A plan is a snapshot; the world can change between planning and applying.
- **Input:** Lakeside row: Approve Yes, file now in Invoices
- **Output:** Status "Skipped: no longer in Inbox"
- **Watch out:** Checking against the wrong folder ID skips every move (investigation 2).
- **Modify it:** Also skip files modified after the plan was written.

### 5. Move and record (Code.gs lines 92–96)

```javascript
    const target = getOrCreateFolder_(root, String(row[cols["Proposed Folder"]]));
    file.moveTo(target);
    row[cols.Status] = "Moved " + stamp;
    counts.moved++;
    log.push([stamp, row[cols.File], "Inbox", target.getName(), "moved"]);
```

The target folder is found by name inside the Organized folder, or created now, because an approved move needs it. moveTo() moves the file. Status records Moved with the time, and the log gets a row with the time, file, from and to. After the loop the whole Status column is written once and the log rows are appended once.

- **Why:** Every change can be traced and, if needed, undone by hand.
- **Input:** Team photo.jpg → Images
- **Output:** File in Organized / Images; Status "Moved 2026-03-16 09:00"
- **Watch out:** Writing only the log and not the Status would move the same file again on the next run.
- **Modify it:** Add a Moved By column with Session.getActiveUser().getEmail().

## Guided build

1. **Read the plan and the Inbox** — Open the Data tab: Organizer Rules and yesterday's Organization Plan. Then look at the Inbox in the Drive and Docs tab. Expected: Which approved file is no longer in the Inbox? Checkpoint: Plan, rules and Inbox are loaded
2. **Match files to rules** — Read the rules, then log the rule each Inbox file matches. Click Check Step. Expected: Team photo.jpg → Images · random.txt → no match. Checkpoint: Files are matched
3. **Write the plan** — Write the plan rows, keep earlier approvals and change nothing in Drive. Click Check Step. Expected: 5 rows; approvals kept; Drive unchanged. Checkpoint: The plan is written
4. **Apply approved moves** — Write applyApprovedMoves(). Click Check Step (it also runs twice). Expected: Moved 2, skipped 1, waiting for approval 2; a second run moves nothing. Checkpoint: Approved files are moved safely

## Reflection

- Which folder in your Drive would benefit most from rules?
- Who should approve moves in a shared folder?
- What could go wrong if a script moved files without approval?
- How would you explain the log to a colleague?
- Which of your rules should come first, and why?

