# Project 40 — Complete Communication Workflow System

The Collection 4 capstone: a complete, safe communication workflow in one spreadsheet. Templates and campaigns need an approval before anything happens, contacts can opt out, messages are prepared as Gmail drafts with a per-run limit, the Outbox follows each draft until it is sent or answered, and every action, including blocked campaigns, is written to an Audit Log.

## Architecture

- **Approvals** — Two approvals and known placeholders. (input: Campaign, template; output: Blocked: reason, or OK)
- **Recipient checks** — Consent, address, duplicates, history, data. (input: Contacts in the segment; output: Ready or Skipped: reason)
- **Drafts with a limit** — Max Drafts Per Run. (input: Ready recipients; output: Drafts and Outbox rows)
- **Tracking** — Read-only. (input: Outbox rows; output: Replied / Sent / Prepared / Draft missing)
- **Audit Log** — History that answers who did what. (input: Every action; output: Time, user, action, campaign, details)

## Code walkthrough

### 1. Two approvals and known placeholders (Code.gs lines 129–135)

```javascript
function campaignProblem(c, templates, fields) {
  const t = templates[c.template];
  if (!t) return "template " + c.template + " does not exist";
  if (!t.approved) return "template " + c.template + " is not approved";
  if (!c.approvedBy) return "Approved By is empty";
  const unknown = placeholders(t.subject + t.body).filter(p => fields.indexOf(p) < 0);
  if (unknown.length) return "template " + c.template + " uses unknown {{" + unknown.join("}}, {{") + "}}";
```

A campaign can run only when its template exists and is approved, the campaign has an approver, and every placeholder in the template is a Contacts column. The first problem found is returned as a sentence; an empty string means the campaign may run.

- **Why:** Two people agreeing (template and campaign) is the simplest guard against the wrong message going to the wrong list.
- **Input:** PARTNER-Q2 with T-PARTNER (Approved empty)
- **Output:** "template T-PARTNER is not approved"
- **Watch out:** Checking only the campaign status lets an unreviewed template through.
- **Modify it:** Expire approvals after 30 days.

### 2. Every contact gets a reason (Code.gs lines 140–152)

```javascript
function recipientsFor(c, t, contacts, outboxKeys) {
  const used = placeholders(t.subject + t.body);
  const seen = {};
  return contacts.filter(x => x.Segment === c.segment).map(x => {
    let check = "Ready";
    const missing = used.filter(p => String(x[p] === undefined ? "" : x[p]).trim() === "");
    if (String(x["Opted Out"]).trim().toLowerCase() === "yes") check = "Skipped: opted out";
    else if (!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(x.Email)) check = "Skipped: invalid email";
    else if (outboxKeys[c.id + "|" + x.Email]) check = "Skipped: already prepared";
    else if (seen[x.Email]) check = "Skipped: duplicate contact";
    else if (missing.length) check = "Skipped: missing " + missing.join(", ");
    seen[x.Email] = true;
    return { contact: x, subject: check === "Ready" ? render(t.subject, x) : "", check };
```

Contacts in the campaign's segment are checked in order: opted out, invalid address, already prepared for this campaign, a duplicate earlier in the list, and a missing value for a placeholder the template uses. Anything else is Ready, with its subject rendered.

- **Why:** Consent and correctness come before convenience; each skip is visible in the preview.
- **Input:** Priya (no first name), template uses {{First Name}}
- **Output:** Skipped: missing First Name
- **Watch out:** Comparing Opted Out with the wrong value emails people who said no (investigation 2).
- **Modify it:** Skip contacts emailed in the last 7 days.

### 3. Drafts, a limit and the Outbox (Code.gs lines 74–82)

```javascript
    ready.forEach(x => {
      if (made >= w.maxDrafts) { stopped = true; return; }
      const draft = GmailApp.createDraft(x.contact.Email, x.subject, render(t.body, x.contact));
      outbox.appendRow([c.id, x.contact.Email, fullName(x.contact), x.subject, draft.getId(), "Prepared", new Date(), ""]);
      w.outboxKeys[c.id + "|" + x.contact.Email] = true;
      made++;
      count++;
    });
    if (count === ready.length) campaignSheet.getRange(c.row, 4).setValue("Prepared");
```

Each Ready recipient gets a draft until Max Drafts Per Run is reached. The Outbox gets a row with the draft ID and the composite key is remembered. The campaign becomes Prepared only when every Ready recipient has a draft; otherwise the next run continues.

- **Why:** A limit keeps runs short and quota-friendly; the Outbox is the memory that prevents duplicates.
- **Input:** 3 Ready, limit 20
- **Output:** 3 drafts, 3 Outbox rows, SPRING-26 Prepared
- **Watch out:** Marking the campaign Prepared before all drafts exist would strand the rest.
- **Modify it:** Add a Scheduled For date to campaigns.

### 4. What happened to each draft (Code.gs lines 117–125)

```javascript
function outboxStatus(r, drafts, me) {
  const email = String(r[1]).toLowerCase();
  const threads = GmailApp.search("in:sent to:" + email + " subject:\"" + String(r[3]).replace(/"/g, "") + "\"", 0, 20);
  const thread = threads.find(t => t.getFirstMessageSubject() === r[3]);
  if (thread) {
    const replied = thread.getMessages().some(m => emailOf(m.getFrom()) === email);
    return replied ? "Replied" : "Sent";
  }
  return drafts[String(r[4])] ? "Prepared" : "Draft missing";
```

Sent threads to the recipient with the exact subject are searched. If one exists, the row is Replied when the recipient wrote in it, otherwise Sent. Without a sent thread the draft ID decides: still a draft is Prepared, gone is Draft missing.

- **Why:** The Outbox tells the team what still needs attention without anyone opening Gmail.
- **Input:** Keiko's winter email (sent, no answer)
- **Output:** Sent
- **Watch out:** Checking for any message not from the recipient counts your own message as a reply (investigation 3).
- **Modify it:** Opt contacts out when they reply STOP (exercise 5).

### 5. The Audit Log (Code.gs lines 178–179)

```javascript
function audit_(ss, action, campaign, details) {
  ss.getSheetByName(FLOW.audit).appendRow([new Date(), Session.getEffectiveUser().getEmail(), action, campaign, details]);
```

Every function writes one or more rows: when, who (the account running the script), what (Preview, Prepared drafts, Blocked, Tracked), which campaign and details. Rows are only ever appended.

- **Why:** When a customer asks why they got an email, the log answers it.
- **Input:** prepareCampaignDrafts on the sample
- **Output:** Prepared drafts · SPRING-26 · 3 draft(s) for Customers; Blocked · PARTNER-Q2
- **Watch out:** Logging only successes hides blocked or failed runs.
- **Modify it:** Protect the Audit Log sheet so only the script's owner can edit it.

## Guided build

1. **Look at the workflow** — Open Contacts, Templates, Campaigns and Outbox. Expected: Which campaign will be blocked, and why? Checkpoint: The workflow sheets are loaded
2. **Approvals and recipient checks** — Write campaignProblem() and recipientsFor(). Click Check Step (it runs previewCampaigns). Expected: 3 Ready, 4 skipped with reasons, PARTNER-Q2 blocked. Checkpoint: Checks are right
3. **Render the messages** — Write render(). Click Check Step. Expected: Subjects with each company. Checkpoint: Subjects are rendered
4. **Prepare drafts** — Write prepareCampaignDrafts(). Click Check Step. Expected: 3 drafts, 3 Outbox rows, SPRING-26 Prepared, 2 audit rows. Checkpoint: Drafts are prepared and recorded
5. **Track the Outbox** — Write outboxStatus(). Click Check Step (it runs trackOutbox). Expected: Replied, Sent, Draft missing, Prepared. Checkpoint: Outbox statuses are tracked

## Reflection

- Who should approve templates and campaigns in your team?
- How do people opt out of your emails today?
- What would you want to know when a customer complains about an email?
- Which limit per run fits your Gmail account?
- Which earlier project in this collection would you add to this workflow next?

