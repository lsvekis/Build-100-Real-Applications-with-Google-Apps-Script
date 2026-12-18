# Project 74 — AI Email Writing Assistant

An email writing assistant that keeps a person in charge. Short requests in a sheet (who, why, key points, tone) become a subject and body written by Gemini, checked for placeholders, links and addresses the request did not contain. A person reads and edits each email and sets Status to Approved; only then does a second step create one Gmail draft per approved row. Nothing is ever sent, the recipient's address is never sent to the AI service, and a failed draft is never retried automatically.

## Architecture

- **Pick rows that need text** — Reviewed and approved rows are never overwritten. (input: Email Requests; output: New, Rewrite, Waiting or Failed rows)
- **Check the request** — Bad rows fail before any request. (input: To, Purpose; output: Request text without the address)
- **Write the email** — One request per email. (input: Name, purpose, points, tone; output: { subject, body })
- **Check the text** — Placeholders, new links and new addresses. (input: Subject and body; output: Issues)
- **A person approves** — Edit the text, then set Status to Approved. (input: Ready for review rows; output: Approved rows)
- **Create drafts** — Once per row, never sent. (input: Approved rows without a Draft ID; output: Gmail drafts)

## Code walkthrough

### 1. Check the request, send no address (Code.gs lines 55–61)

```javascript
function writeRow_(id, r) {
  const to = String(r[1]).trim(), name = String(r[2]).trim(), purpose = String(r[3]).trim(), points = String(r[4]).trim();
  if (!ADDRESS.test(to)) return { count: "failed", write: ["", "", "Failed: To is not an email address"] };
  if (!purpose) return { count: "failed", write: ["", "", "Failed: Purpose is empty"] };
  const request = "Recipient name: " + name + "\nPurpose: " + purpose + "\nKey points: " + points + "\nTone: " + (String(r[5]).trim() || "Friendly");
  try {
    const answer = askGemini_(buildPrompt_(EMAIL.instructions, request), emailSchema(), id);
```

Before anything is sent, the To column must look like an email address and the Purpose must not be empty. The request text holds the recipient's name, the purpose, the key points and the tone, but not the address: Gemini does not need it to write the email.

- **Why:** Every field you leave out of a prompt is a field that cannot leak. The address is only needed later, by Gmail.
- **Input:** sam at example dot com
- **Output:** Failed: To is not an email address
- **Watch out:** Adding the address to the request text shares personal data for no benefit (Experiment 2 shows what is sent).
- **Modify it:** Refuse rows without a name (Exercise 5).

### 2. Subject and body in one schema (Code.gs lines 74–80)

```javascript
function emailSchema() {
  return {
    type: "object",
    required: ["subject", "body"],
    properties: {
      subject: { type: "string", maxLength: EMAIL.maxSubject },
      body: { type: "string", maxLength: EMAIL.maxBody },
```

The answer must be an object with a subject of at most 78 characters and a body of at most 1200 characters. Anything else is refused by schemaProblems_() in Gemini.gs and the row fails with the reason.

- **Why:** A fixed shape goes straight into two columns, and the limits keep emails short.
- **Input:** A 98-character subject
- **Output:** answer.subject is longer than 78 characters
- **Watch out:** Without limits a model may return a long letter where a note was asked for.
- **Modify it:** A shorter subject limit (Exercise 2).

### 3. Nothing new: placeholders, links and addresses (Code.gs lines 86–94)

```javascript
function checkEmail(data, source) {
  const text = data.subject + "\n" + data.body;
  const issues = [];
  (text.match(/\[[^\]\n]*\]|\x7B\x7B[^\x7D\n]*\x7D\x7D/g) || []).forEach(p => issues.push("placeholder " + p));
  (text.match(/https?:\/\/[^\s)]+/g) || []).map(u => u.replace(/[.,;:]+$/, "")).forEach(u => {
    if (source.indexOf(u) < 0) issues.push("link not in the request: " + u);
  });
  (text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []).forEach(a => {
    if (source.indexOf(a) < 0) issues.push("address not in the request: " + a);
```

The subject and body are searched for template leftovers such as [Your name] or {{name}}, for links and for email addresses. A link or address that does not appear in the purpose or key points is reported, because the request never asked for it.

- **Why:** A wrong payment link or an extra address in an email is a real risk. Comparing with the request is simple and catches the most harmful additions.
- **Input:** [Your name] and a calendar link
- **Output:** Check: placeholder [Your name]; link not in the request: https://calendar.example.com/review-25-march
- **Watch out:** Removing the link check lets an invented link reach a draft (Exercise 4).
- **Modify it:** Also flag prices that are not in the request.

### 4. Approved rows become drafts, once (Code.gs lines 100–116)

```javascript
function createApprovedDrafts() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EMAIL.sheet);
  const values = sh.getDataRange().getValues();
  const counts = { created: 0, already: 0, failed: 0 };
  values.slice(1).forEach((r, i) => {
    if (String(r[8]).trim() !== "Approved") return;
    if (String(r[9]).trim()) {
      counts.already++;
      return;
    }
    try {
      const draft = GmailApp.createDraft(String(r[1]).trim(), r[6], r[7]);
      sh.getRange(i + 2, 9, 1, 2).setValues([["Draft created", draft.getId()]]);
      counts.created++;
    } catch (e) {
      // Not retried: a draft may exist even when an error came back. Check Gmail Drafts first.
      sh.getRange(i + 2, 9).setValue("Draft not created: " + e.message + ". Check Gmail Drafts, then set Approved again.");
```

Only rows a person set to Approved are used, and only when the Draft ID column is empty. The draft's ID is written straight away. If createDraft() fails, the row says so and is not tried again on its own: the person checks Gmail Drafts first and approves again.

- **Why:** Creating a draft or sending an email is a side effect. Running twice must not make two, and an error does not prove that nothing happened.
- **Input:** One Approved row
- **Output:** Created 1 Gmail draft(s), 0 already created. Nothing was sent: review and send them from Gmail Drafts.
- **Watch out:** Dropping the Draft ID check creates a second draft on every run (Investigation 3).
- **Modify it:** Write the approver's email address into a new column.

### 5. Leave reviewed rows alone (Code.gs lines 50–51)

```javascript
function needsText_(status) {
  return status === "" || status === "Rewrite" || status.indexOf("Waiting") === 0 || status.indexOf("Failed:") === 0;
```

Only rows with an empty Status, Rewrite, a waiting pasted answer or a failure get new text. Rows that are ready, being checked, approved or drafted are skipped, so a second run never replaces text a person has read or edited.

- **Why:** People edit the Body before they approve it. Overwriting their work would waste it, and could change an approved email.
- **Input:** Statuses after the sample run
- **Output:** Wrote 0 email(s): 0 ready for review, 0 to check, 1 failed, 4 skipped (0 tokens). Nothing was sent.
- **Watch out:** Treating Check: rows as new would replace them silently on every run.
- **Modify it:** Add a Rejected status that is skipped forever.

## Guided build

1. **Look at the requests** — Open Email Requests. Expected: Which row is already approved? Checkpoint: The requests are loaded
2. **Write one email** — Write writeRow_(). Click Check Step. Expected: Three emails written; E-104 fails without a request. Checkpoint: Emails are written for valid rows
3. **Check the text** — Write checkEmail(). Click Check Step. Expected: E-103 needs a check. Checkpoint: Placeholders and new links are reported
4. **Create approved drafts** — Write createApprovedDrafts(). Click Check Step. Expected: One draft for E-105; nothing sent. Checkpoint: One draft per approved row

## Reflection

- Which emails do you write again and again?
- Which details must never be invented in them?
- Who should approve them?
- What would you tell recipients about AI help, if anything?
- What happens in your team when an email goes out twice?

