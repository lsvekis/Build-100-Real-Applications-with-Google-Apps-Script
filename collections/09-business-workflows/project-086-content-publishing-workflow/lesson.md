# Project 86 — Content Publishing Workflow

An editorial workflow in Google Sheets. Each content item moves through Idea, Accepted, Drafting, In review, Approved and Published. People make every decision: an editor accepts an idea, the author marks a draft ready, a reviewer approves or asks for changes, and someone publishes and pastes the URL. The script does the work that follows each decision exactly once: it copies a template into a draft document, checks a draft before review, prepares review, change and announcement emails as Gmail drafts, and records every move in a History sheet. Nothing is sent and nothing is published by the script.

## Architecture

- **One run at a time** — Two editors cannot advance at once. (input: Menu click; output: Lock held)
- **One step per stage** — A handler per stage. (input: Content row; output: Step or wait)
- **Draft from template** — Reuses a copy left behind. (input: Accepted item; output: Document in Drafts)
- **Quality gate** — Words and TODO notes. (input: Draft text; output: Ready or a reason)
- **Decisions and messages** — People send. (input: Decision or URL; output: Gmail drafts, History)

## Code walkthrough

### 1. Every item, one step, under a lock (Code.gs lines 30–58)

```javascript
function advanceAll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Someone else is advancing items; try again in a minute.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const ctx = { settings: readSettings_(ss), n: { docs: 0, review: 0, back: 0, approved: 0, published: 0, check: 0, errors: 0, drafts: 0 } };
    const sh = ss.getSheetByName(FLOW.contentSheet);
    const history = ss.getSheetByName(FLOW.historySheet);
    const rows = sh.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!String(r[KC.id]).trim()) continue;
      let out;
      try {
        out = advance_(r, ctx);
      } catch (e) {
        out = { note: "Error: " + e.message };
        ctx.n.errors++;
      }
      if (!out) continue;
      if (out.to) {
        history.appendRow([new Date(), r[KC.id], out.from, out.to, out.detail || ""]);
        r[KC.stage] = out.to;
      }
      r[KC.note] = out.note || "";
      sh.getRange(i + 1, 1, 1, r.length).setValues([r]);
```

The script lock stops two people advancing items at the same time. Each row gets one call to advance_(); a step is recorded in History before the row is written back in one setValues. Errors are written to that row's Note and the others continue.

- **Why:** Editors click menus at the same time on deadline day. One run at a time, one step per item, means no double documents and no skipped stages.
- **Input:** 8 items
- **Output:** Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.
- **Watch out:** Without the lock two runs could both copy the template for the same item.
- **Modify it:** Log the last moves (Exercise 3).

### 2. A small state machine (Code.gs lines 70–79)

```javascript
function advance_(r, ctx) {
  const stage = String(r[KC.stage]).trim();
  if (stage === "Idea" || stage === "Published") return null;
  if (!String(r[KC.title]).trim()) { ctx.n.check++; return { note: "Check: title missing" }; }
  if (stage === "Accepted") return fromAccepted_(r, ctx);
  if (stage === "Drafting") return fromDrafting_(r, ctx);
  if (stage === "In review") return fromReview_(r, ctx);
  if (stage === "Approved") return fromApproved_(r, ctx);
  ctx.n.check++;
  return { note: "Check: unknown stage " + stage };
```

Idea and Published wait. Each other stage has one handler that knows the only next step. An unknown stage is reported instead of guessed.

- **Why:** When every stage has one handler, the workflow is readable and cannot skip a step.
- **Input:** Stage Reviewed
- **Output:** Check: unknown stage Reviewed
- **Watch out:** Letting one run move an item from Drafting to Published would skip the reviewer.
- **Modify it:** Change who gets the review (Exercise 2).

### 3. A draft from the template, once (Code.gs lines 83–95)

```javascript
function fromAccepted_(r, ctx) {
  const name = r[KC.id] + " " + r[KC.title];
  const folder = DriveApp.getFolderById(ctx.settings.draftsFolderId);
  const existing = folder.getFilesByName(name);
  let id, detail;
  if (existing.hasNext()) {
    id = existing.next().getId();
    detail = "reused " + name;
  } else {
    id = DriveApp.getFileById(ctx.settings.templateId).makeCopy(name, folder).getId();
    const body = DocumentApp.openById(id).getBody();
    body.replaceText("\\{\\{TITLE\\}\\}", r[KC.title]);
    body.replaceText("\\{\\{AUTHOR\\}\\}", r[KC.author]);
```

The draft is named "<ID> <Title>". If the Drafts folder already has a file with that name, a previous run copied it and stopped before writing the Doc ID, so it is reused. Otherwise the template is copied into the folder and the placeholders are filled; replaceText takes a regular expression, so the braces are escaped.

- **Why:** Retries must not create a second document that authors then edit by mistake.
- **Input:** C-202 Accepted
- **Output:** C-202 Five ways to cut shipping costs in Content drafts
- **Watch out:** Without the name check a retried run makes duplicates (Investigation 2).
- **Modify it:** Reuse a copy left behind (Experiment 3).

### 4. A quality gate before review (Code.gs lines 117–120)

```javascript
function draftProblem_(text, minWords) {
  const words = String(text).split(/\s+/).filter(Boolean).length;
  if (words < minWords) return words + " words; at least " + minWords + " needed";
  if (/\bTODO\b/.test(text)) return "remove TODO notes";
```

A draft needs at least Minimum words and no TODO notes. The reason is written to the Note so the author knows what to fix.

- **Why:** Reviewers' time is the scarce resource; half-written drafts should not reach them.
- **Input:** 24 words
- **Output:** Check: 24 words; at least 50 needed
- **Watch out:** A gate that is too strict blocks good work; keep the rule in Settings.
- **Modify it:** Lower Minimum words (Experiment 2).

### 5. Decisions become drafts, never sends (Code.gs lines 125–139)

```javascript
function fromReview_(r, ctx) {
  const decision = String(r[KC.decision]).trim();
  if (!decision) return null;
  if (decision === "Approved") {
    ctx.n.approved++;
    return { from: "In review", to: "Approved", detail: "approved", note: "Publish it, then paste the Published URL" };
  }
  if (decision !== "Changes requested") { ctx.n.check++; return { note: "Check decision: write Approved or Changes requested" }; }
  GmailApp.createDraft(r[KC.email], "Changes requested: " + r[KC.title],
    "Hi " + r[KC.author] + ",\n\nThe reviewer asked for changes to " + r[KC.title] + ":\n\n" + (String(r[KC.comments]).trim() || "(no comments)") + "\n\nWhen you are done, set Ready to Yes again.\n\nPublishing");
  r[KC.ready] = "";
  r[KC.decision] = "";
  ctx.n.back++;
  ctx.n.drafts++;
  return { from: "In review", to: "Drafting", detail: "changes requested", note: "Changes requested" };
```

Approved moves on. Changes requested prepares a draft to the author with the comments, clears Ready and Decision so the item waits for the author again, and goes back to Drafting. Anything else is reported.

- **Why:** The reviewer's words reach the author, and the workflow cannot loop on its own.
- **Input:** C-205 Changes requested
- **Output:** Draft to farah@northwind.example; back to Drafting
- **Watch out:** Not clearing Ready sends the same draft straight back to review (Investigation 3).
- **Modify it:** Thank the author on approval (Exercise 5).

## Guided build

1. **Look at the workflow** — Open Content, History and the Drive tab. Expected: Which item is Accepted? Checkpoint: The sheets are loaded
2. **Drafts from the template** — Write fromAccepted_(). Click Check Step. Expected: C-202 Drafting with a new document. Checkpoint: The draft document is created once
3. **Send for review** — Write fromDrafting_(). Click Check Step. Expected: C-203 In review; C-204 too short. Checkpoint: Only ready drafts reach the reviewer
4. **Decisions and announcements** — Write fromReview_() and fromApproved_(). Click Check Step. Expected: Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published. Checkpoint: Decisions are followed

## Reflection

- Which decisions in your content process are made by people today?
- Where do drafts get stuck?
- What would your quality gate check?
- Who should see the History sheet?
- What must never be announced automatically?

