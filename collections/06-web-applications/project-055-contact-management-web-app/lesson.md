# Project 55 — Spreadsheet-Powered Contact Management Application

A contact manager web app on top of a Contacts sheet. The page searches as you type, lists the matching contacts and has one form for adding and editing. The server tidies every field, refuses invalid emails and phones, refuses an email that another contact already uses, and writes under a script lock so two people saving at once cannot take the same ID. Private helpers end in an underscore so the browser cannot call them.

## Architecture

- **Serve the page** — The page loads its data afterwards. (input: A visit, maybe ?q=; output: App.html)
- **Search on the server** — Every word must match. (input: The search text; output: Plain items with counts)
- **Validate and tidy** — Lower-case emails, unique tags. (input: The form; output: Errors or clean values)
- **Lock and check duplicates** — One save at a time. (input: Clean values; output: Permission to write)
- **Add or update** — Private helpers. (input: Values and an optional ID; output: A new or changed row)

## Code walkthrough

### 1. A page that loads its own data (AppJs.html lines 13–17)

```javascript
  function load() {
    google.script.run
      .withSuccessHandler(render)
      .withFailureHandler(function (err) { say(err.message, true); })
      .listContacts(q.value);
```

doGet() only sends the empty page. As soon as it opens, this browser-side function asks the server for the contacts with google.script.run, and again whenever the search changes or a save succeeds. The search box starts with ?q= from the address, filled in by the template.

- **Why:** The page opens quickly and updates parts of itself without reloading.
- **Input:** q.value = "client"
- **Output:** render({ items, shown: 2, total: 4 })
- **Watch out:** Without a failure handler a missing sheet would leave Loading… forever.
- **Modify it:** Show a spinner while loading.

### 2. Search every word (Code.gs lines 90–93)

```javascript
function matches(r, query) {
  const words = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = [r[CC.name], r[CC.email], r[CC.company], r[CC.tags]].join(" ").toLowerCase();
  return words.every(w => text.indexOf(w) >= 0);
```

The search is split into words and every word must appear somewhere in the name, email, company or tags, ignoring capitals. "fabrikam vip" finds Keiko even though the two words are in different columns. An empty search matches everyone.

- **Why:** People type a few words they remember, in any order.
- **Input:** "FABRIKAM vip"
- **Output:** true for Keiko Tanaka
- **Watch out:** Searching for the whole text as one string fails for two words (investigation 3).
- **Modify it:** Also search the phone number.

### 3. Validate and normalize (Code.gs lines 63–80)

```javascript
function validateContact(form) {
  const errors = [];
  const name = String(form.name || "").trim().replace(/\s+/g, " ");
  const email = String(form.email || "").trim().toLowerCase();
  const phone = String(form.phone || "").trim();
  if (!name) errors.push("Name is required.");
  else if (name.length > CM.maxName) errors.push("Name must be at most " + CM.maxName + " characters.");
  if (!email) errors.push("Email is required.");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Email must look like name@example.com.");
  if (phone && (!/^[+()\d\s.-]+$/.test(phone) || phone.replace(/\D/g, "").length < 7)) errors.push("Phone must have at least 7 digits and no letters.");
  return { errors: errors, value: {
    id: String(form.id || "").trim(),
    name: name,
    email: email,
    phone: phone,
    company: String(form.company || "").trim(),
    tags: normalizeTags(form.tags),
  } };
```

Names lose extra spaces, emails are lower-cased and checked for a name@domain.tld shape, phones need at least 7 digits and no letters, and tags are tidied by normalizeTags(). The hidden id field is kept as text; it decides between adding and updating.

- **Why:** Normalized data makes duplicates detectable and the sheet consistent.
- **Input:** " LEE@Example.com ", "Client, client"
- **Output:** "lee@example.com", "client"
- **Watch out:** Keeping capitals in emails lets duplicates through (investigation 1).
- **Modify it:** Require a company for contacts tagged client.

### 4. Lock, then check for duplicates (Code.gs lines 49–58)

```javascript
  const lock = LockService.getScriptLock();
  lock.waitLock(CM.lockMs);
  try {
    const sh = sheet_();
    const rows = sh.getDataRange().getValues().slice(1);
    const other = rows.find(r => String(r[CC.email]).trim().toLowerCase() === v.email && String(r[CC.id]) !== v.id);
    if (other) throw new Error(v.email + " is already used by " + other[CC.id] + " " + String(other[CC.name]).trim() + ".");
    return v.id ? updateContact_(sh, rows, v) : addContact_(sh, rows, v);
  } finally {
    lock.releaseLock();
```

waitLock() makes saves from different people run one after another. Inside the lock the sheet is read fresh, an email used by another contact is refused, and the add or update happens. finally releases the lock even when an error is thrown.

- **Why:** Without a lock two people adding at the same second could both get C-5.
- **Input:** Two saves at once
- **Output:** One waits for the other
- **Watch out:** Reading the rows before taking the lock would check stale data.
- **Modify it:** Use tryLock() and tell the person to try again.

### 5. Private helpers write the row (Code.gs lines 124–128)

```javascript
function updateContact_(sh, rows, v) {
  const i = rows.findIndex(r => String(r[CC.id]).trim() === v.id);
  if (i < 0) throw new Error("Contact " + v.id + " was not found. Reload the page.");
  sh.getRange(i + 2, CC.name + 1, 1, 6).setValues([[v.name, v.email, v.phone, v.company, v.tags, new Date()]]);
  return { id: v.id, message: "Updated " + v.id + ": " + v.name };
```

Functions whose names end in _ cannot be called with google.script.run, so the only way to change a contact is through saveContact(), which validates and locks first. updateContact_() checks the ID exists and writes the six cells in one setValues() call, with a new Updated time.

- **Why:** The browser gets two doors (list and save), not five.
- **Input:** { id: "C-2", phone: "416-555-0142" }
- **Output:** Row 3 updated
- **Watch out:** An unknown ID from an old page is refused instead of writing somewhere random.
- **Modify it:** Keep the previous values in a History sheet.

## Guided build

1. **Look at the contacts** — Open the Data tab and the Contacts sheet. Open App.html and AppJs.html in the Code tab. Expected: Which contacts are clients? Checkpoint: The contacts are loaded
2. **Search and list** — Write listContacts(). Click Check Step: it lists everyone, then searches for client. Expected: 4 contacts by name; 2 clients. Checkpoint: The page gets the right contacts
3. **Validate and add** — Write validateContact(). Click Check Step: it adds Lee Chen and tries Ana's email again. Expected: C-5 with a lower-case email; the duplicate is refused. Checkpoint: New contacts are clean and unique
4. **Edit a contact** — Write updateContact_(). Click Check Step, then Run Application and edit Ben Okafor in the simulated web app. Expected: Row 3 gets the new phone; no new row. Checkpoint: Edits change the same row

## Reflection

- Which of your lists has duplicates today, and which field would make them unique?
- Who should be able to see and change the data?
- What happens when two people edit the same record?
- Which server functions should the browser be able to call?
- How will you undo a wrong edit?

