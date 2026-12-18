# Project 38 — Email Classification and Labeling Assistant

An inbox sorting assistant with a safety step: rules in a sheet (sender, subject and body words) propose a label and whether to archive for each thread. The proposals are written to a plan you can read and approve row by row; only approved rows change Gmail, and every change is logged. Nothing is ever deleted, sent or marked as spam.

## Architecture

- **Read threads** — The first message describes the thread. (input: Search; output: Sender, subject, body)
- **Match a rule** — All filled-in conditions. (input: Fields, rules; output: The first rule whose conditions all match)
- **Already done?** — Only real changes are proposed. (input: Current labels, inbox; output: Proposed / No change / No rule)
- **Approval** — Kept across previews. (input: Apply? = Yes; output: Rows to apply)
- **Label, archive, log** — Reversible changes only. (input: Approved rows; output: Gmail labels and Label Log)

## Code walkthrough

### 1. What a rule can see (Code.gs lines 84–86)

```javascript
function threadFields(thread) {
  const first = thread.getMessages()[0];
  return { from: emailOf(first.getFrom()), subject: thread.getFirstMessageSubject(), body: first.getPlainBody(), date: first.getDate() };
```

The thread is described by its first message: the sender's address (without the display name), the subject and the plain-text body, plus the date used to sort the plan.

- **Why:** The first message says what the conversation is about; replies often only say thanks.
- **Input:** th-build
- **Output:** { from: "noreply@github.example", subject: "[shop-site] Build failed on main", … }
- **Watch out:** Using the display name makes rules depend on how senders write their names.
- **Modify it:** Also read the To address for team aliases.

### 2. All filled-in conditions (Code.gs lines 90–94)

```javascript
function matchRule(fields, rules) {
  const f = { from: String(fields.from).toLowerCase(), subject: String(fields.subject).toLowerCase(), body: String(fields.body).toLowerCase() };
  return rules.find(r => [["from", r.from], ["subject", r.subject], ["body", r.body]]
    .filter(c => c[1])
    .every(c => f[c[0]].indexOf(c[1]) >= 0)) || null;
```

Each rule's three conditions are listed, empty ones are dropped, and the rule matches only when every remaining condition appears in its field. Everything is lower-cased first. The first matching rule in sheet order wins.

- **Why:** Two conditions together (bank.example AND sign-in) are precise; either one alone would label every bank email as Security.
- **Input:** statements@bank.example, "Your March statement"
- **Output:** No rule (from matches, subject does not)
- **Watch out:** some() instead of every() turns AND into OR (investigation 2).
- **Modify it:** Add a Not Contains column.

### 3. Only real changes (Code.gs lines 41–42)

```javascript
      const has = thread.getLabels().some(l => l.getName() === label);
      status = has && (!rule.archive || !thread.isInInbox()) ? "No change" : "Proposed";
```

If the thread already has the label, and either the rule does not archive or the thread is already out of the inbox, there is nothing to do: the status is No change. Otherwise the change is Proposed.

- **Why:** The plan should list decisions, not repeat what is already true.
- **Input:** Lakeside invoice, already labelled Finance
- **Output:** No change
- **Watch out:** Proposing done work trains people to approve without reading.
- **Modify it:** Propose removing a label that no rule gives any more (carefully).

### 4. Approved and proposed only (Code.gs lines 63–66)

```javascript
    if (r[8] !== "Proposed") return [r[8]];
    if (String(r[0]).trim().toLowerCase() !== "yes") { waiting++; return [r[8]]; }
    const thread = GmailApp.getThreadById(String(r[1]));
    if (!thread) return ["Thread not found"];
```

Rows that are not Proposed are left alone, Proposed rows without Yes are counted as waiting, and the thread is looked up again by ID in case it was deleted since the preview.

- **Why:** The plan is a proposal; Gmail changes only for rows a person approved.
- **Input:** 3 rows Yes, 2 Proposed without Yes
- **Output:** 3 to apply, 2 waiting
- **Watch out:** Treating blank as approved would change threads nobody checked.
- **Modify it:** Accept Y as well as Yes.

### 5. Label, archive, log (Code.gs lines 67–75)

```javascript
    let label = GmailApp.getUserLabelByName(String(r[6]));
    if (!label) { label = GmailApp.createLabel(String(r[6])); created++; }
    thread.addLabel(label);
    labelled++;
    if (r[7] === "Yes" && thread.isInInbox()) {
      thread.moveToArchive();
      archived++;
    }
    log.appendRow([new Date(), r[1], r[4], r[6], r[7] === "Yes" ? "Archived" : "Kept in inbox"]);
```

The label is looked up and created only if it does not exist yet (Dev/Alerts becomes a nested label under Dev). It is added to the thread, the thread is archived only when the rule says so and it is still in the inbox, and the change is logged.

- **Why:** Labels and archiving are both reversible, and the log says exactly what to undo.
- **Input:** th-build, Dev/Alerts, archive Yes
- **Output:** Label created and added, thread archived, log row
- **Watch out:** Archiving without checking the rule's choice hides email that should stay visible (investigation 3).
- **Modify it:** Mark archived threads as read (exercise 5).

## Guided build

1. **Look at the inbox and the rules** — Open the Gmail tab and Label Rules. Expected: Which rule needs two conditions? Checkpoint: Inbox and rules are loaded
2. **What a rule can see** — Write threadFields(). Click Check Step (it runs previewLabels). Expected: Every thread with its sender and subject. Checkpoint: Senders and subjects are read
3. **Match the rules** — Write matchRule(). Click Check Step. Expected: 5 proposed, 3 without a rule, 1 already done. Checkpoint: Labels are proposed
4. **Apply the approved rows** — Write applyApprovedLabels(). Click Check Step. Expected: 3 labelled, 2 archived, Dev/Alerts created. Checkpoint: Approved labels are applied
5. **Run it again** — Click Check Step: it applies twice, then previews again. Expected: Nothing changes twice; the new preview proposes only HR and Security. Checkpoint: Repeated runs change nothing twice

## Reflection

- Which emails would you label first?
- Which rules need two conditions in your inbox?
- What should never be archived automatically?
- Who should approve changes in a shared mailbox?
- How often would you run the preview?

