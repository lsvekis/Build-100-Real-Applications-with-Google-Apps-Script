# Project 36 — Email Attachment Processing Workflow

An attachment filing assistant: every attachment in matching emails is listed in a plan with its size, a target Drive folder from simple rules and a dated file name, or the reason it is skipped (wrong type, too large, already saved, a duplicate, no rule). Only rows you approve are saved to Drive, each is logged with its SHA-1 hash, and the same file is never saved twice.

## Architecture

- **List attachments** — Inline images are left out. (input: Search; output: Every attachment, oldest first)
- **Skip with a reason** — The first reason that applies. (input: Type, size, hash; output: Proposed or Skipped: …)
- **Choose a folder** — First matching rule. (input: Extension, name, rules; output: Folder, Save As)
- **Approval** — Nothing is saved without Yes. (input: Approve? = Yes; output: Rows to save)
- **Check again and save** — Message, hash, folder and name are checked again. (input: Approved row; output: A file in Drive and a log row)

## Code walkthrough

### 1. Every attachment, oldest first (Code.gs lines 37–42)

```javascript
  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {
    thread.getMessages().forEach(msg => {
      msg.getAttachments({ includeInlineImages: false }).forEach((att, i) => items.push({ msg, att, part: i + 1 }));
    });
  });
  items.sort((a, b) => a.msg.getDate() - b.msg.getDate() || a.part - b.part);
```

Each matching thread is opened message by message, and every attachment is collected with its message and its position (part 1, 2, …). includeInlineImages: false leaves out pictures that are part of the message body, such as signatures. The list is sorted by date, then by part.

- **Why:** One row per attachment, in the order they arrived, makes the plan easy to read and gives each attachment a stable key: Message ID plus part.
- **Input:** 6 Finance threads
- **Output:** 7 attachments, from receipt-0301.pdf to Annual-report-draft.pdf
- **Watch out:** Reading only the first message misses attachments sent later in the same thread (larger dataset).
- **Modify it:** Also include inline images when they are receipts.

### 2. Skip with a reason (Code.gs lines 50–55)

```javascript
    let status = "Proposed";
    if (settings.allowed.indexOf(ext) < 0) status = "Skipped: ." + (ext || "(none)") + " is not an allowed type";
    else if (it.att.getSize() > settings.maxBytes) status = "Skipped: larger than " + settings.maxMb + " MB";
    else if (saved[hash]) status = "Skipped: already saved on " + saved[hash];
    else if (seen[hash]) status = "Skipped: same file as " + seen[hash] + " above";
    else if (!rule) status = "Skipped: no matching rule";
```

The checks run in order and the first one that applies decides: a type that is not allowed, a file larger than Max Size MB, a hash already in Attachment Log, a hash seen earlier in this plan, or no matching rule. Anything else is Proposed.

- **Why:** A plan that says why something is skipped can be trusted and corrected; a silent filter cannot.
- **Input:** The resent Invoice-INV-3301.pdf
- **Output:** Skipped: same file as Invoice-INV-3301.pdf above
- **Watch out:** Reading the hash from the wrong log column makes old files look new (investigation 2).
- **Modify it:** Skip files whose name contains draft.

### 3. The first matching rule (Code.gs lines 117–119)

```javascript
function matchRule(name, ext, rules) {
  const n = String(name).toLowerCase();
  return rules.find(r => r.extensions.indexOf(ext) >= 0 && (!r.contains || n.indexOf(r.contains) >= 0)) || null;
```

A rule matches when its Types include the extension and, if Name Contains is filled in, the lower-case name contains it. The rules are tried from the top, so specific rules (pdf + invoice) go above general ones (pdf with an empty Name Contains).

- **Why:** Rules in a sheet let anyone add a folder for a new kind of document without touching the code.
- **Input:** Contract-Lakeside-signed.pdf
- **Output:** Contracts (rule 3)
- **Watch out:** A general rule at the top catches everything (experiment 5).
- **Modify it:** Add a rule for csv statements.

### 4. Only approved, only proposed (Code.gs lines 77–78)

```javascript
    if (r[8] !== "Proposed") return [r[8]];
    if (String(r[0]).trim().toLowerCase() !== "yes") { waiting++; return [r[8]]; }
```

Rows that are skipped or already saved are left alone. A Proposed row without Yes is counted as waiting for approval. Only Proposed rows with Yes go on to be saved.

- **Why:** The plan is a proposal; Drive changes only for rows a person approved.
- **Input:** Invoice Yes, receipt blank, contract Yes
- **Output:** 2 to save, 1 waiting
- **Watch out:** Treating blank as approved saves files nobody looked at (investigation 3).
- **Modify it:** Accept Y and ✓ as well as Yes.

### 5. Check again, then save (Code.gs lines 95–105)

```javascript
function saveOne_(r, saved) {
  if (saved[r[11]]) return { status: "Skipped: already saved" };
  let msg = null;
  try { msg = GmailApp.getMessageById(String(r[9])); } catch (e) { msg = null; }
  if (!msg) return { status: "Skipped: message not found" };
  const att = msg.getAttachments({ includeInlineImages: false })[Number(r[10]) - 1];
  if (!att || att.getHash() !== r[11]) return { status: "Skipped: attachment changed, plan again" };
  let folder;
  try { folder = DriveApp.getFolderById(String(r[6])); } catch (e) { return { status: "Skipped: folder not found" }; }
  if (folder.getFilesByName(String(r[7])).hasNext()) return { status: "Skipped: name exists in folder" };
  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));
```

Time passes between plan and save, so every approved row is checked again: the hash must not be in the log yet, the message must still exist, the attachment at that part must have the same hash, the folder must open, and no file with the Save As name may be in it. Only then is a copy saved with the dated name.

- **Why:** Approving a plan should never lead to saving a different file, or a second copy, than the one you looked at.
- **Input:** Approved invoice row
- **Output:** 2026-03-12 Invoice-INV-3301.pdf in Invoices, logged
- **Watch out:** Without the name check, a second run in another spreadsheet could add copies.
- **Modify it:** Label the thread Saved to Drive (exercise 5).

## Guided build

1. **Look at the mail and the folders** — Open the Gmail tab and the Drive tab, then Attachment Rules. Expected: Which attachment was saved before? Checkpoint: Mailbox and folders are loaded
2. **Types, sizes and duplicates** — Write extensionOf(). Click Check Step (it runs planAttachments). Expected: Already saved, same file, too large: the skip reasons that do not need rules. Checkpoint: Skip reasons before rules
3. **Rules and file names** — Write matchRule() and saveAsName(). Click Check Step. Expected: Invoices, Receipts, Contracts; dated names; the logo has no rule. Checkpoint: Folders and names are proposed
4. **Save the approved rows** — Write saveOne_(). Click Check Step (it runs saveApprovedAttachments). Expected: The invoice and the contract are saved; the receipt waits. Checkpoint: Approved attachments are saved
5. **Run it again** — Click Check Step: it saves twice, then plans again. Expected: No second copies; the new plan only proposes the receipt. Checkpoint: Repeated runs save nothing twice

## Reflection

- Which attachments do you file by hand today?
- Which file types should never be saved automatically?
- What size limit makes sense for your folders?
- Who should approve the plan?
- How would you find a file a year from now?

