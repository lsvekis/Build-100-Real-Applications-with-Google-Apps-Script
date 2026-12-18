# Project 90 — Complete Business Process Automation Platform

The capstone of Collection 9: one Apps Script that runs many request workflows (purchases, leave, travel) entirely from configuration sheets. Rules says how each workflow's requests are validated, Steps lists the approvals in order with conditions such as amount>1000, Roles says who approves, and Templates holds every notification's text. Each run moves every request at most one step: new requests are validated and sent to their first approver, decisions move them on or close them, every notification is a Gmail draft and every change is recorded in History. A daily report counts requests by workflow and status, and a lock and two controlled triggers make it safe to leave running.

## Architecture

- **Read and check configuration** — Fail fast. (input: Rules, Steps, Roles, Templates; output: cfg)
- **Validate new requests** — Every problem listed. (input: Request, rules; output: Problems)
- **Next applicable step** — Conditions skip steps. (input: Steps, amount; output: Approver)
- **Follow decisions** — Decision cleared once used. (input: Decision; output: Next step or final)
- **Drafts and history** — Nothing is sent. (input: Template, request; output: Gmail draft, History row)

## Code walkthrough

### 1. Configuration is checked first (Code.gs lines 207–223)

```javascript
function readConfig_(ss) {
  const rows = name => ss.getSheetByName(name).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const cfg = { rules: {}, steps: {}, roles: {}, templates: {} };
  rows("Rules").forEach(r => {
    const rule = { field: String(r[1]).trim(), rule: String(r[2]).trim() };
    if (!(rule.field in FIELDS)) throw new Error("Rules: unknown field " + rule.field + ". Nothing was changed.");
    if (["required", "number>0", "email"].indexOf(rule.rule) < 0 && !/^max:\d+$/.test(rule.rule)) throw new Error("Rules: unknown rule \"" + rule.rule + "\" for " + r[0] + " " + rule.field + ". Nothing was changed.");
    (cfg.rules[r[0]] = cfg.rules[r[0]] || []).push(rule);
  });
  rows("Steps").forEach(r => {
    const condition = String(r[2]).trim() || "always";
    if (condition !== "always" && !CONDITION.test(condition)) throw new Error("Steps: unknown condition \"" + condition + "\" for " + r[0] + " " + r[1] + ". Nothing was changed.");
    (cfg.steps[r[0]] = cfg.steps[r[0]] || []).push({ step: String(r[1]).trim(), role: String(r[1]).trim(), condition: condition });
  });
  rows("Roles").forEach(r => { cfg.roles[String(r[0]).trim()] = String(r[1]).trim(); });
  rows("Templates").forEach(r => { cfg.templates[String(r[0]).trim()] = { subject: r[1], body: r[2] }; });
  ["approval", "approved", "rejected", "changes"].forEach(k => { if (!cfg.templates[k]) throw new Error("Templates: missing " + k + ". Nothing was changed."); });
```

Every configuration sheet is read into cfg and checked: fields and rules must be known, conditions must parse, the four templates must exist. One bad row stops the run with a message that names it, before any request is touched.

- **Why:** Configuration is code written by non-developers. A typo must stop the platform, not approve the wrong requests.
- **Input:** Travel | Amount | below 5000
- **Output:** Rules: unknown rule "below 5000" … Nothing was changed.
- **Watch out:** Silently ignoring an unknown rule would let every large travel request through.
- **Modify it:** Lower Finance's limit (Experiment 1).

### 2. Reusable validation rules (Code.gs lines 96–104)

```javascript
function validate_(r, rules) {
  const problems = [];
  rules.forEach(rule => {
    const v = r[FIELDS[rule.field]];
    const empty = String(v).trim() === "";
    if (rule.rule === "required" && empty) problems.push(rule.field + " is required");
    else if (rule.rule === "number>0" && !(typeof v === "number" && v > 0)) problems.push(rule.field + " must be a number above 0");
    else if (rule.rule === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim())) problems.push(rule.field + " must be an email address");
    else if (rule.rule.indexOf("max:") === 0 && typeof v === "number" && v > Number(rule.rule.slice(4))) problems.push(rule.field + " must be at most " + rule.rule.slice(4));
```

Each workflow has its own list of rules; each rule checks one field. Every problem is collected, so the requester fixes everything at once.

- **Why:** The same four rule types cover most forms; adding a workflow means adding rows, not code.
- **Input:** R-5 Travel 6200
- **Output:** Amount must be at most 5000
- **Watch out:** Stopping at the first problem makes people resubmit several times.
- **Modify it:** Fix Farah's amount (Experiment 3).

### 3. The next step that applies (Code.gs lines 110–121)

```javascript
function nextStep_(steps, from, r) {
  for (let i = from + 1; i < steps.length; i++) {
    if (applies_(steps[i].condition, r)) return i;
  }
  return -1;
}

function applies_(condition, r) {
  if (condition === "always") return true;
  const m = CONDITION.exec(condition);
  const a = Number(r[RC.amount]) || 0, x = Number(m[2]);
  return m[1] === ">" ? a > x : m[1] === ">=" ? a >= x : m[1] === "<" ? a < x : a <= x;
```

Steps are tried in order after the current one; the first whose condition applies is next. always always applies; amount conditions compare the request's amount. No step left means the request is approved.

- **Why:** Small purchases need one approval, large ones two or three: the Steps sheet says so.
- **Input:** R-3 900 after Manager
- **Output:** -1 (no Finance step under 1000) → Approved
- **Watch out:** Ignoring conditions sends every request through every step (Investigation 3).
- **Modify it:** Test the boundary (Exercise 4).

### 4. Decisions are used once (Code.gs lines 125–142)

```javascript
function review_(r, cfg, n) {
  const decision = String(r[RC.decision]).trim();
  if (!decision) return null;
  const steps = cfg.steps[r[RC.workflow]];
  const index = steps.findIndex(s => s.step === r[RC.step]);
  r[RC.decision] = "";
  if (decision === "Rejected") {
    r[RC.status] = "Rejected";
    notify_(cfg, "rejected", r[RC.requester], r, "", n);
    n.rejected++;
    return { event: "rejected", detail: "by " + r[RC.step], note: "Rejected at " + r[RC.step] };
  }
  if (decision !== "Approved") {
    r[RC.decision] = decision;
    n.check++;
    return { note: "Check decision: write Approved or Rejected" };
  }
  return moveTo_(r, cfg, nextStep_(steps, index, r), n, "approved by " + r[RC.step]);
```

A Pending request waits until its approver writes a decision. The decision is cleared as soon as it is read, then Rejected closes the request and Approved moves it to the next applicable step. Anything else is put back and reported.

- **Why:** The next approver must make their own decision; an old "Approved" must never carry over.
- **Input:** R-2 Approved by Manager
- **Output:** Pending Finance, Decision empty
- **Watch out:** Not clearing the decision lets the manager's approval also count for Finance (Investigation 2).
- **Modify it:** Count pending per approver (Exercise 3).

### 5. Templates, drafts and history (Code.gs lines 167–176)

```javascript
function notify_(cfg, key, to, r, note, n) {
  const t = cfg.templates[key];
  GmailApp.createDraft(to, render_(t.subject, r, note), render_(t.body, r, note));
  n.drafts++;
}

/** Fills {{ID}}, {{Workflow}}, {{Requester}}, {{Title}}, {{Amount}}, {{Step}} and {{Note}}. */
function render_(text, r, note) {
  const values = { ID: r[RC.id], Workflow: r[RC.workflow], Requester: r[RC.requester], Title: r[RC.title], Amount: r[RC.amount] === "" ? "no amount" : r[RC.amount], Step: r[RC.step], Note: note };
  return String(text).replace(/\{\{(\w+)\}\}/g, (m, k) => (k in values ? String(values[k]) : m));
```

Every notification comes from the Templates sheet. render_() fills {{ID}}, {{Title}}, {{Amount}} and the rest; unknown placeholders stay visible so mistakes are noticed. The result is a draft; processAll() writes one History row per change.

- **Why:** Operations can change every message without a developer, and every message is checked by a person before it goes out.
- **Input:** approval template, R-2
- **Output:** Approval needed: R-2 Design software licence
- **Watch out:** Sending automatically from templates would spread a typo to everyone.
- **Modify it:** Change a subject (Experiment 4).

## Guided build

1. **Look at the configuration** — Open Rules, Steps, Roles, Templates and Requests. Expected: Which step needs amount>1000? Checkpoint: The configuration is loaded
2. **Validate requests** — Write validate_(). Click Check Step. Expected: R-4 and R-5 need changes. Checkpoint: Invalid requests are returned
3. **Route through steps** — Write nextStep_(). Click Check Step. Expected: R-1 to the manager; conditions skip Finance for small amounts. Checkpoint: New requests reach the right approver
4. **Follow decisions** — Write review_(). Click Check Step. Expected: Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent. Checkpoint: Decisions move requests

## Reflection

- Which approval processes in your organization could share one platform?
- Who should be allowed to edit Steps and Rules?
- Which conditions besides amount would you need?
- What must History record for an audit?
- How would you roll out a configuration change safely?

