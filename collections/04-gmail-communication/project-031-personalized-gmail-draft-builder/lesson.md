# Project 31 — Personalized Gmail Draft Builder

A mail merge for Gmail that is safe by design: each row of a Recipients sheet becomes a personalized Gmail draft built from a subject and body template, invalid rows are reported instead of mailed, and the draft ID is written back so a second run never creates duplicates. Nothing is ever sent.

## Architecture

- **Read rows and settings** — Rows become records keyed by header. (input: Recipients, Message Settings; output: Records and settings)
- **Fill the template** — {{Column}} → value. (input: Template, record; output: Subject and body)
- **Validate** — Name, address, duplicates. (input: Record; output: Reason or "")
- **Create draft** — Drafts only, never send. (input: Valid rows without a draft; output: Gmail drafts)
- **Record** — The record that makes reruns safe. (input: Draft IDs; output: Draft Status and Draft ID)

## Code walkthrough

### 1. Placeholders from column names (Code.gs lines 94–100)

```javascript
function fillTemplate(text, rec, tz) {
  return String(text).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (match, key) => {
    if (key === "First Name") return String(rec.Name || "").trim().split(/\s+/)[0];
    if (!(key in rec)) return match;
    const v = rec[key];
    if (v instanceof Date) return Utilities.formatDate(v, tz, DRAFT_CONFIG.dateFormat);
    return String(v);
```

replace() with a global regular expression finds every {{…}}; the function receives the text inside the braces as key. First Name is worked out from Name, a Date is formatted as words, any other column value is turned into text, and an unknown name returns the match unchanged so it can be reported.

- **Why:** Every column becomes usable in the message without changing code; adding a column adds a placeholder.
- **Input:** "Your {{Plan}} plan renews on {{Renewal Date}}" and Ana's row
- **Output:** "Your Pro plan renews on April 1, 2026"
- **Watch out:** Returning an empty string for unknown names would hide a typo in the template (investigation 2).
- **Modify it:** Support a default: {{Plan|your}} when the cell is empty.

### 2. A reason for every skipped row (Code.gs lines 109–114)

```javascript
function validateRecipient(rec, seen) {
  const email = String(rec.Email || "").trim().toLowerCase();
  if (!String(rec.Name || "").trim()) return "Name is empty";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "invalid email address";
  if (seen[email]) return "duplicate of row " + seen[email];
  seen[email] = rec._row;
```

The address is trimmed and lower-cased first. A row needs a name; the address must have text, an @, more text, a dot and more text, with no spaces; and an address already used by an earlier row is a duplicate. The function returns the first reason, or an empty string when the row is fine.

- **Why:** A wrong or repeated address is the most common way a mail merge embarrasses its sender.
- **Input:** chloe.martin@example
- **Output:** "invalid email address"
- **Watch out:** Checking only for @ lets addresses like chloe.martin@example through (investigation 1).
- **Modify it:** Also reject addresses on a do-not-contact list.

### 3. Drafts, never sends (Code.gs lines 70–73)

```javascript
    const options = job.settings.cc ? { cc: job.settings.cc } : {};
    const draft = GmailApp.createDraft(rec.Email, msg.subject, msg.body, options);
    created++;
    return ["Draft created " + Utilities.formatDate(new Date(), job.tz, DRAFT_CONFIG.stampFormat), draft.getId()];
```

GmailApp.createDraft() puts the message in the Drafts folder of the person running the script and returns a GmailDraft. Its ID and a timestamp become the row's new Draft Status and Draft ID. The options object adds a CC only when the setting has one.

- **Why:** A person opens each draft and clicks Send, so a template mistake costs one deleted draft instead of a message to every customer.
- **Input:** Ana's row
- **Output:** Draft to ana.silva@example.com, status Draft created 2026-03-16 09:00, ID r-0101
- **Watch out:** Replacing createDraft with sendEmail would send immediately with no review.
- **Modify it:** Add a Reply-To setting passed as options.replyTo.

### 4. Rows that already have a draft (Code.gs lines 54–56)

```javascript
    if (String(rec["Draft Status"]).indexOf("Draft created") === 0) {
      already++;
      return [rec["Draft Status"], rec["Draft ID"]];
```

Before anything else, a row whose status starts with Draft created keeps its status and ID and is counted as already drafted. Statuses are written back for every row at the end, in two setValues() calls on the two columns the script owns.

- **Why:** Running the script again, or by two people, must not give a customer two identical drafts.
- **Input:** Dev Patel, Draft created 2026-03-10 14:00, r-0099
- **Output:** Unchanged; counted as already drafted
- **Watch out:** Checking only Draft ID would treat a row with a deleted status but a leftover ID differently from what people see.
- **Modify it:** Clear the status of rows whose draft was deleted in Gmail (exercise material).

### 5. Settings with defaults (Code.gs lines 119–127)

```javascript
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (r[0] !== "") map[String(r[0]).trim()] = r[1]; });
  const subject = String(map.Subject || "").trim();
  const body = String(map.Body || "");
  if (!subject) throw new Error(DRAFT_CONFIG.settingsSheet + ": Subject is empty.");
  if (!body.trim()) throw new Error(DRAFT_CONFIG.settingsSheet + ": Body is empty.");
  const max = Number(map["Max Drafts"]);
  return { subject: subject, body: body, cc: String(map.CC || "").trim(), maxDrafts: max > 0 ? Math.floor(max) : DRAFT_CONFIG.defaultMaxDrafts };
```

Message Settings is read as Setting/Value pairs. Subject and Body are required and stop the run with a clear message; Max Drafts falls back to 20 when blank or not a positive number; CC is optional.

- **Why:** Changing the message or the batch size is a sheet edit, not a code edit.
- **Input:** Subject blank
- **Output:** Error: Message Settings: Subject is empty.
- **Watch out:** Without the check, a blank subject would create drafts with no subject for every customer.
- **Modify it:** Add a Signature setting appended to every body.

## Guided build

1. **Look at the data** — Open Recipients and Message Settings in the Data tab, then the Gmail tab on the Run tab. Expected: Which customer already has a draft? Checkpoint: Recipients and settings are loaded
2. **Fill the template** — Write fillTemplate(): replace {{Column}} with the row's value, {{First Name}} with the first word of Name and dates as April 1, 2026. Click Check Step (it runs previewDrafts). Expected: Draft Preview shows Ana's subject and body filled in. Checkpoint: Messages are personalized
3. **Validate recipients** — Write validateRecipient(): a name is required, the address must look like name@domain.tld, and a repeated address is a duplicate. Click Check Step. Expected: Two problems: invalid email address and Name is empty. Checkpoint: Problems are found
4. **Create the drafts** — Write createDrafts(): skip rows with a draft or a problem, create drafts with GmailApp.createDraft() and write Draft Status and Draft ID. Click Check Step. Expected: 3 drafts created, 3 skipped, nothing sent. Checkpoint: Drafts are created and recorded
5. **Run it twice** — Click Check Step: it runs createDrafts twice and also checks the Max Drafts limit. Expected: The second run creates nothing; with Max Drafts 2 only two drafts are made. Checkpoint: Reruns and limits are safe

## Reflection

- Which message do you still copy and edit by hand?
- Who should click Send, and what should they check first?
- Which columns would you need to stop a message from going out?
- How would you explain the Drafts folder to a colleague who expects the script to send?
- What would you change before using this with a real customer list?

