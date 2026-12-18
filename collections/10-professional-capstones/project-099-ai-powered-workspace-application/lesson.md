# Project 99 — Complete AI-Powered Google Workspace Application

A complete AI-powered Workspace application: a Feedback Desk web app over a Google Sheet. For each customer message Gemini suggests a category, sentiment, urgency, a one-line summary and a draft reply in a JSON schema. Code checks the draft against a Policy sheet of banned promises and for contact details, and marks problems for checking. Reviewers listed in a sheet edit and approve replies, with the same checks repeated on the server. Every analysis and approval goes to an Audit Log. Tests cover the rules, and nothing is ever sent.

## Architecture

- **Web page** — Text only; nothing is sent. (input: doGet; output: Items to work on)
- **Analyze once** — Stored results are reused. (input: Feedback item; output: Suggestion and draft)
- **Structured answer** — Fixed lists. (input: Feedback fenced as data; output: category, sentiment, urgency, summary, reply)
- **Policy checks** — Banned promises and contact details. (input: Draft reply; output: Needs review or Check)
- **Reviewer approval** — Reviewers only; checks again. (input: Edited reply; output: Approved, Audit Log)

## Code walkthrough

### 1. Analyze each item once (Code.gs lines 42–49)

```javascript
function analyze(id) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("The desk is busy. Try again in a moment.");
  try {
    const found = findItem_(id);
    const r = found.row;
    const status = String(r[FB.status]);
    if (status === "Needs review" || status === "Approved" || status.indexOf("Check") === 0) return resultOf_(r);
```

Under the lock, the item is found. If it already has a result, that result is returned and nothing is sent. Otherwise the feedback is analyzed.

- **Why:** Opening an item twice must not cost twice or overwrite a reviewer's work.
- **Input:** F-4 (analyzed yesterday)
- **Output:** The stored result, 0 requests
- **Watch out:** Without the check, a reviewed item is sent again and its status overwritten (Investigation 3).
- **Modify it:** No key (Experiment 3).

### 2. Answers from fixed lists (Code.gs lines 74–82)

```javascript
function triageSchema() {
  return {
    type: "object", required: ["category", "sentiment", "urgency", "summary", "reply"],
    properties: {
      category: { type: "string", enum: DESK.categories },
      sentiment: { type: "string", enum: ["Positive", "Neutral", "Negative"] },
      urgency: { type: "string", enum: ["Low", "Normal", "High"] },
      summary: { type: "string", maxLength: 200 },
      reply: { type: "string", maxLength: DESK.maxReply },
```

Category, sentiment and urgency are enums; summary and reply have maximum lengths. Gemini.gs checks the answer against this schema before the code uses it.

- **Why:** The sheet only ever holds values the team agreed on, so filters and reports work.
- **Input:** Feedback F-1
- **Output:** Delivery, Negative, High
- **Watch out:** A free-text category would fill the sheet with near-duplicates such as Shipping and Delivery (Investigation 1).
- **Modify it:** Allow approval only with the customer's name (Exercise 5).

### 3. Policy and privacy checks (Code.gs lines 88–95)

```javascript
function replyProblems_(reply, policy) {
  const out = [];
  const text = String(reply);
  policy.forEach(p => {
    if (new RegExp("\\b" + p.phrase.replace(/[.*+?^$()|[\]\\]/g, "\\$&"), "i").test(text)) out.push("the reply mentions " + p.phrase + " (" + p.reason + ")");
  });
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text) || /\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/.test(text)) out.push("the reply contains an email address or phone number");
  return out;
```

Each banned phrase from the Policy sheet becomes a case-insensitive pattern that matches at the start of a word, so refund also catches refunded. Email addresses and phone numbers are refused too.

- **Why:** The team owns the policy as rows; code applies it the same way every time.
- **Input:** We will refund the duplicate payment today.
- **Output:** Check: the reply mentions refund (Refunds are decided by Billing)
- **Watch out:** A pattern that misses dots in phone numbers lets 416.555.0199 through (Exercise 4).
- **Modify it:** Allow refunds in the policy (Experiment 1).

### 4. Reviewers approve, checks repeat (Code.gs lines 99–113)

```javascript
function approve(id, reply) {
  const me = Session.getActiveUser().getEmail();
  if (!isReviewer_(me, readReviewers_())) throw new Error("Only reviewers can approve replies. Ask an owner to add you to the Reviewers sheet.");
  const text = String(reply || "").trim();
  if (text.length < DESK.minReply || text.length > DESK.maxReply) throw new Error("The reply must be " + DESK.minReply + " to " + DESK.maxReply + " characters.");
  const problems = replyProblems_(text, readPolicy_());
  if (problems.length) throw new Error("Not approved: " + problems.join("; ") + ".");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("The desk is busy. Try again in a moment.");
  try {
    const found = findItem_(id);
    const status = String(found.row[FB.status]);
    if (status === "Approved") return resultOf_(found.row);
    if (status !== "Needs review" && status.indexOf("Check") !== 0) throw new Error(id + " has no draft to approve yet. Analyze it first.");
    writeRow_(found.index, { status: "Approved", reply: text, approvedBy: me });
```

The user must be in Reviewers. The edited reply must be 20 to 800 characters and pass the same policy checks. Only items with a draft can be approved; the approver is recorded.

- **Why:** The page can be changed by anyone; the server is where rules hold.
- **Input:** Approve F-1 with an edited reply
- **Output:** Approved by learner@example.com
- **Watch out:** Skipping the server-side policy check lets a reviewer approve a refund promise (Investigation 2).
- **Modify it:** Remove yourself from Reviewers (Experiment 2).

### 5. The page shows text, not HTML (Desk.html lines 59–64)

```javascript
      function show(r) {
        statusEl.className = r.status.indexOf("Check") === 0 || r.status.indexOf("Failed") === 0 ? "check" : "meta";
        statusEl.textContent = r.id + ": " + r.status + (r.approvedBy ? " by " + r.approvedBy : "");
        ["category", "sentiment", "urgency", "summary"].forEach(function (k) { document.getElementById(k).textContent = r[k]; });
        document.getElementById("result").hidden = !r.category;
        document.getElementById("reply").value = r.reply;
```

The status, suggestions and reply are written with textContent and value. A Check or Failed status is shown in a warning colour.

- **Why:** AI output and customer text are data; showing them as text means no message can inject HTML or scripts into the page.
- **Input:** The F-2 result
- **Output:** F-2: Check: the reply mentions refund …
- **Watch out:** innerHTML with model output can run injected markup.
- **Modify it:** Change the reviewer message (Exercise 2).

## Guided build

1. **Look at the data** — Open Feedback, Policy, Reviewers and Audit Log. Expected: Which item was analyzed yesterday? Checkpoint: The sheets are loaded
2. **Analyze an item** — Write analyze(). Click Check Step. Expected: F-1 is analyzed once; F-4 is not sent again. Checkpoint: Items are analyzed once
3. **Check the policy** — Write replyProblems_(). Click Check Step. Expected: F-2's refund promise is marked Check. Checkpoint: Policy problems are found
4. **Approve** — Write approve(). Click Check Step, then Run Application and approve F-1. Expected: F-1 approved by you; a refund reply refused. Checkpoint: Approval is checked

## Reflection

- Which messages in your work could be triaged this way?
- Which promises should your policy ban?
- Who should be a reviewer?
- What would you look for in the Audit Log each week?
- What should never be automated here?

