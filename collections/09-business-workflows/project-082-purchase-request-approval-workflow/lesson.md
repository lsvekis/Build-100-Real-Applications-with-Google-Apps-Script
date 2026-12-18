# Project 82 — Purchase Request Approval Workflow

A complete purchase approval workflow in Google Sheets. New requests are checked and routed to an approver by amount using a Rules sheet; the approver's decision is the only thing that moves a request forward. Approved requests are checked against the cost center's remaining budget and committed exactly once, under a script lock so two people processing at the same time cannot spend the same money twice. Requesters get draft emails, approvers get one daily reminder draft, and every decision is logged.

## Architecture

- **Check new requests** — Data first. (input: New row; output: Problem or "")
- **Route by amount** — First matching rule. (input: Amount + Rules; output: Approver + request draft)
- **A person decides** — Only the approver. (input: Decision cell; output: Approved or Rejected)
- **Check and commit budget** — Once, under a lock. (input: Decision + Budget; output: Approved, On hold or Rejected)
- **Daily reminders** — Marker per approver. (input: Waiting requests; output: One draft per approver per day)

## Code walkthrough

### 1. Check before routing (Code.gs lines 63–68)

```javascript
function checkRequest_(r, centers) {
  if (!EMAIL.test(String(r[PC.requester]).trim())) return "invalid requester email";
  if (!String(r[PC.item]).trim()) return "missing item";
  if (typeof r[PC.amount] !== "number") return "amount is not a number";
  if (r[PC.amount] <= 0) return "amount must be more than 0";
  if (centers.indexOf(String(r[PC.center]).trim()) < 0) return "unknown cost center " + r[PC.center];
```

A new request must have a valid requester email, an item, an amount that is a real number above zero and a cost center that exists in Budget. The first problem is written as Fix: <problem>.

- **Why:** An approver should only see requests that could actually be bought; a text amount would break every comparison later.
- **Input:** Amount "1,250" (text)
- **Output:** Fix: amount is not a number
- **Watch out:** Number("1,250") is NaN; converting silently would hide the typo.
- **Modify it:** Flag possible duplicates (Exercise 5).

### 2. Rules in a sheet (Code.gs lines 73–75)

```javascript
function approverFor_(rules, amount) {
  const rule = rules.find(x => x.limit === null || amount <= x.limit);
  return rule ? rule.approver : "";
```

Rules are read in sheet order. The first rule whose Up to limit is at least the amount gives the approver; an empty limit matches everything and should be last.

- **Why:** Finance can change limits and approvers without editing code, and the order makes the result predictable.
- **Input:** $2,400.00
- **Output:** finance@example.com (up to $5,000)
- **Watch out:** Without an open-ended last row, large requests have no approver (Investigation 1).
- **Modify it:** Lower the lead's limit (Experiment 3).

### 3. Commit once, under a lock (Code.gs lines 79–104)

```javascript
function processDecisions() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Another person is processing decisions; nothing was changed. Try again in a minute.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const budget = readBudget_(ss);
    const sh = ss.getSheetByName(PURCHASE.requestSheet);
    const rows = sh.getDataRange().getValues();
    const n = { approved: 0, rejected: 0, hold: 0, unclear: 0 };
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r[PC.status] !== "Awaiting approval" && String(r[PC.status]).indexOf("On hold") !== 0) continue;
      const decision = String(r[PC.decision]).trim().toLowerCase();
      if (!decision) continue;
      const outcome = decide_(decision, r, budget);
      if (outcome.status !== "Approved" && outcome.status !== "Rejected") {
        sh.getRange(i + 1, PC.status + 1).setValue(outcome.status);
        if (outcome.status.indexOf("On hold") === 0) n.hold++; else n.unclear++;
        continue;
      }
      if (outcome.status === "Approved") {
        budget.committed[r[PC.center]] += r[PC.amount];
        budget.sheet.getRange(budget.rowOf[r[PC.center]], 3).setValue(budget.committed[r[PC.center]]);
```

The whole run holds the script lock. Only rows still Awaiting approval or On hold are looked at; an Approved decision within the remaining budget adds the amount to Committed at once, in memory and in the sheet.

- **Why:** Without the lock two people could each see $1,800 left and approve $1,500 twice. Without the status check a second run would commit the same money again (Investigation 2).
- **Input:** PR-1005 Approved, $1,800 left in MKT
- **Output:** Approved; MKT committed 9,700
- **Watch out:** Forgetting releaseLock() in a finally block keeps others waiting until the script ends.
- **Modify it:** Raise IT's budget (Experiment 2).

### 4. What a decision means (Code.gs lines 126–132)

```javascript
function decide_(decision, r, budget) {
  if (decision === "rejected") {
    return { status: "Rejected", message: "Hi,\n\nYour purchase request " + r[PC.id] + " (" + r[PC.item] + ", " + money_(r[PC.amount]) + ") was not approved. Please contact " + r[PC.approver] + " if you have questions.\n\nPurchasing" };
  }
  if (decision !== "approved") return { status: "Check decision: write Approved or Rejected" };
  const left = budget.total[r[PC.center]] - budget.committed[r[PC.center]];
  if (r[PC.amount] > left) return { status: "On hold: over budget (" + money_(left) + " left in " + r[PC.center] + ")" };
```

Rejected gets a polite message; anything that is not Approved or Rejected asks the approver to correct the cell; an approval larger than what is left goes On hold with the remaining amount.

- **Why:** A decision is checked against the budget at the moment it is processed, when the numbers are current.
- **Input:** approved, $6,000 vs $1,000 left
- **Output:** On hold: over budget ($1,000.00 left in IT)
- **Watch out:** Treating any non-empty decision as approval would approve Maybe.
- **Modify it:** Reject the on-hold request (Experiment 5).

### 5. One reminder per approver per day (Code.gs lines 137–152)

```javascript
function remindApprovers() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const limit = new Date().getTime() - PURCHASE.reminderDays * 24 * 60 * 60 * 1000;
  const waiting = {};
  ss.getSheetByName(PURCHASE.requestSheet).getDataRange().getValues().slice(1).forEach(r => {
    if (r[PC.status] !== "Awaiting approval" || String(r[PC.decision]).trim()) return;
    if (!(r[PC.submitted] instanceof Date) || r[PC.submitted].getTime() > limit) return;
    (waiting[r[PC.approver]] = waiting[r[PC.approver]] || []).push(r[PC.id] + " " + r[PC.item] + " (" + money_(r[PC.amount]) + ")");
  });
  let drafts = 0;
  Object.keys(waiting).forEach(approver => {
    if (props.getProperty("reminded:" + approver) === today) return;
    GmailApp.createDraft(approver, "Reminder: " + waiting[approver].length + " purchase request(s) waiting", "Hi,\n\nThese purchase requests are waiting for your decision:\n- " + waiting[approver].join("\n- ") + "\n\nPlease write Approved or Rejected in the Decision column.\n\nPurchasing");
    props.setProperty("reminded:" + approver, today);
```

Requests without a decision that are older than reminderDays are grouped by approver. Each approver gets one draft listing them, and a Script Property records the day, so a second run that day prepares nothing.

- **Why:** A trigger can run more than once, and people ignore repeated reminders. The marker keeps it to one a day.
- **Input:** PR-1007 waiting 7 days
- **Output:** Reminders: 1 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent.
- **Watch out:** A Submitted date typed as text is skipped (Investigation 3).
- **Modify it:** Remind after one day (Experiment 4).

## Guided build

1. **Look at the workflow** — Open Requests, Rules and Budget. Expected: Who approves $2,400? Checkpoint: The sheets are loaded
2. **Check and route** — Write checkRequest_(). Click Check Step. Expected: Reviewed 3 new request(s): 2 awaiting approval, 1 to fix. Approval requests are drafts; nothing was sent. Checkpoint: New requests are checked and routed
3. **Decide and commit** — Write decide_(). Click Check Step. Expected: Decisions: 1 approved, 1 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent. Checkpoint: Decisions commit the budget once
4. **Remind once a day** — Write remindApprovers(). Click Check Step. Expected: Reminders: 1 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent. Checkpoint: Reminders are prepared once a day

## Reflection

- Which approvals in your work are still done by email?
- Who should be allowed to edit the Decision column?
- When should a budget be checked?
- What happens when two people approve at once?
- Which messages must a person always send?

