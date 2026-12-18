# Project 100 — Build Your Own Professional Apps Script Application

The final project has two parts. First, a fully implemented reference capstone: Expense Claims, a web app over a Google Sheet where employees submit claims, the Policy sheet's limits and receipt rules are checked on the server, each submission is recorded once by its key, approvers decide claims but never their own, each decision prepares a Gmail draft, and every action is audited. CAPSTONE.md documents it in thirteen parts. Second, the capstone builder: a page where you plan, document and export your own application in the same thirteen parts, saved in your browser.

## Architecture

- **Web page** — Text only; a key per form. (input: doGet, myView; output: Form, my claims, queue)
- **Who is signed in** — Empty means refused. (input: Session; output: An email in the organization)
- **Policy rules** — Limits, receipts, dates. (input: Claim and Policy sheet; output: A list of problems)
- **Record once** — A known key returns its claim. (input: Claim with a key; output: Submitted row, audit)
- **Decide** — Approvers only, never their own. (input: Claim, decision, note; output: Decision, draft, audit)

## Code walkthrough

### 1. Each submission is recorded once (Code.gs lines 54–72)

```javascript
function submitClaim(form) {
  me_();
  const key = String(form && form.key || "").trim();
  if (key.length < 8 || key.length > 64) throw new Error("This form has no submission key. Reload the page and try again.");
  const claim = {
    spentOn: String(form.spentOn || "").trim(),
    category: String(form.category || "").trim(),
    amount: Number(form.amount),
    description: String(form.description || "").trim(),
    receipt: String(form.receipt || "").trim(),
  };
  const problems = claimProblems_(claim, readPolicy_(), dayKey_(new Date()));
  if (problems.length) throw new Error("Not submitted: " + problems.join("; ") + ".");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("Claims are busy. Try again in a moment.");
  try {
    const rows = claimRows_();
    const same = rows.find(r => String(r[CL.key]) === key);
    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };
```

The form's key is checked, then the claim is checked against the policy. Under the lock, a key that is already in the Claims sheet returns that claim instead of adding a row.

- **Why:** A double click, a slow network or a retry sends the same form again; the person must still get one claim.
- **Input:** The same form twice (key k-lesson-0001)
- **Output:** C-6 once; the second call returns C-6 with repeated: true
- **Watch out:** Without the key check every retry adds a claim, and finance pays twice (Investigation 3).
- **Modify it:** Refuse an exact copy of an earlier claim (Exercise 5).

### 2. The rules live in the Policy sheet (Code.gs lines 84–94)

```javascript
function claimProblems_(c, policy, today) {
  const out = [];
  const rule = policy[c.category];
  if (!rule) out.push("the category must be one of " + Object.keys(policy).join(", "));
  if (!(isFinite(c.amount) && c.amount > 0)) out.push("the amount must be more than 0");
  else if (rule && c.amount > rule.limit) out.push(c.category + " claims are limited to " + rule.limit.toFixed(2));
  if (rule && c.amount > rule.receiptOver && !/^https:\/\/\S+$/.test(c.receipt)) out.push("a receipt link (https://…) is needed over " + rule.receiptOver.toFixed(2));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.spentOn)) out.push("the date must look like 2026-03-12");
  else if (c.spentOn > today) out.push("the date is in the future");
  else if (daysBetween_(c.spentOn, today) > CLAIMS.maxAgeDays) out.push("claims must be made within " + CLAIMS.maxAgeDays + " days");
  if (c.description.length < CLAIMS.minDescription || c.description.length > CLAIMS.maxDescription) out.push("the description must be " + CLAIMS.minDescription + " to " + CLAIMS.maxDescription + " characters");
```

Every rule a claim breaks is collected: category, amount, the category's limit, a receipt over the receipt amount, the date format, future dates, age and description length. Dates are compared as yyyy-MM-dd keys.

- **Why:** Finance changes limits as rows; the code applies them the same way for everyone, and tells people every problem at once.
- **Input:** Meals 75.00 with an http:// receipt
- **Output:** Meals claims are limited to 60.00; a receipt link (https://…) is needed over 25.00
- **Watch out:** A receipt pattern that accepts http:// lets unencrypted links through (Exercise 4).
- **Modify it:** Raise the Meals limit (Experiment 1).

### 3. Approvers decide, never their own (Code.gs lines 99–113)

```javascript
function decide(id, decision, note) {
  const me = me_();
  if (!isApprover_(me, readApprovers_())) throw new Error("Only approvers can decide claims. Ask an owner to add you to the Approvers sheet.");
  if (decision !== "Approved" && decision !== "Rejected") throw new Error("The decision must be Approved or Rejected.");
  const text = String(note || "").trim();
  if (decision === "Rejected" && text.length < CLAIMS.minNote) throw new Error("Explain a rejection in the note (at least " + CLAIMS.minNote + " characters).");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("Claims are busy. Try again in a moment.");
  try {
    const found = findClaim_(id);
    const r = found.row;
    const status = String(r[CL.status]);
    if (status === decision) return { id: String(id), status: status, repeated: true };
    if (status !== "Submitted") throw new Error(id + " was already " + status + " by " + r[CL.reviewer] + ".");
    if (String(r[CL.employee]).toLowerCase() === me) throw new Error("You cannot decide your own claim. Another approver must review it.");
```

Only emails in Approvers may decide. A rejection needs a note. Under the lock, the same decision again changes nothing, a claim decided differently is refused with who decided it, and the employee can never be the approver.

- **Why:** Separation of duties is a basic financial control: the person who benefits never approves.
- **Input:** Approve C-4 (your own claim)
- **Output:** You cannot decide your own claim. Another approver must review it.
- **Watch out:** Without the own-claim check an approver can approve their own expenses (Investigation 2).
- **Modify it:** Change the rejection message (Exercise 2).

### 4. Who is signed in (Code.gs lines 126–128)

```javascript
function me_() {
  const email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
  if (!email) throw new Error("Sign in with your organization account to use Expense claims.");
```

The web app executes as its owner, so Session.getActiveUser() returns the visitor's email only when they are in the same Google Workspace organization. An empty email is refused.

- **Why:** Executing as the owner means employees never need edit access to the sheet, so nobody can bypass the rules by editing cells.
- **Input:** learner@example.com
- **Output:** learner@example.com
- **Watch out:** Treating an empty email as a valid user would let unknown visitors submit and decide.
- **Modify it:** Remove yourself from Approvers (Experiment 2).

### 5. A broken policy row stops everything (Code.gs lines 160–166)

```javascript
function readPolicy_() {
  const out = {};
  sheet_(CLAIMS.policySheet).getDataRange().getValues().slice(1).forEach((r, i) => {
    const name = String(r[0]).trim();
    if (!name) return;
    const limit = Number(r[1]), receiptOver = Number(r[2]);
    if (!(isFinite(limit) && limit > 0 && isFinite(receiptOver) && receiptOver >= 0)) throw new Error("Policy row " + (i + 2) + " (" + name + ") needs numbers in Limit and Receipt over.");
```

Each Policy row becomes { limit, receiptOver }. A limit that is not a positive number, or a receipt amount that is not a number, stops with the row and category named.

- **Why:** A limit typed as text would silently allow any amount; failing loudly is safer than guessing.
- **Input:** Meals limit typed as sixty
- **Output:** Policy row 3 (Meals) needs numbers in Limit and Receipt over.
- **Watch out:** Number("sixty") is NaN, and every comparison with NaN is false, so no limit would apply (Investigation 1).
- **Modify it:** Require a receipt for every Travel claim (Experiment 3).

### 6. The page keeps its key until a claim is recorded (Claims.html lines 80–85)

```javascript
      el("submit").onclick = function () {
        busy(true);
        statusEl.className = "meta"; statusEl.textContent = "Checking the claim…";
        var form = { key: key, spentOn: el("spentOn").value, category: el("category").value, amount: el("amount").value, description: el("description").value, receipt: el("receipt").value };
        google.script.run.withSuccessHandler(function (r) {
          key = newKey();
```

The buttons are disabled while a request runs. The form is sent with the current key; only after the server confirms a claim does the page make a new key. A failure keeps the key, so trying again is safe.

- **Why:** The key ties every retry of one form to one claim.
- **Input:** Submit, then the server confirms C-6
- **Output:** C-6 Submitted; a new key for the next claim
- **Watch out:** Making a new key on every click would turn each retry into a new claim.
- **Modify it:** Show the claim's amount in the status line.

## Guided build

1. **Read the capstone and the data** — Open Claims, Policy, Approvers and Audit Log, then read CAPSTONE.md on the Code tab. Expected: Which of the waiting claims is your own? Checkpoint: The sheets are loaded
2. **Check the rules** — Write claimProblems_(). Click Check Step. Expected: Tests.gs passes: 10 passed, 0 failed. Checkpoint: The rules are checked
3. **Record each claim once** — Write submitClaim(). Click Check Step. Expected: The same form twice gives one row, C-6. Checkpoint: Claims are recorded once
4. **Decide claims** — Write decide(). Click Check Step, then Run Application and approve C-1. Expected: C-1 approved by you with a draft to Ana; your own C-4 refused. Checkpoint: Decisions are controlled

## Reflection

- Which problem will your own capstone solve, and for whom?
- Which rules belong in a configuration sheet rather than in code?
- What could go wrong if your application ran twice?
- Who should never be able to approve what?
- What will you show in a five-minute demonstration?

