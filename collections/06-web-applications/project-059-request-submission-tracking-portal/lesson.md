# Project 59 — Project Request Submission and Tracking Portal

A request portal where people submit requests and follow only their own. The server identifies each visitor with Session.getActiveUser(), stores that email with the request, and returns only public columns of the visitor's own requests: the assignee and internal notes stay in the sheet for the team. Asking for someone else's request answers "not found", a limit stops one person from filling the queue, and High priority needs an explanation.

## Architecture

- **Identify the visitor** — Never from the page. (input: Session.getActiveUser(); output: A lower-case email or a refusal)
- **Only my requests** — Owner match on the server. (input: All rows; output: Rows I submitted)
- **Only public columns** — Assignee and notes stay behind. (input: My rows; output: Public items)
- **Submit with limits** — At most 3 open. (input: The form; output: A New request)
- **Details without leaks** — Other people's requests are not revealed. (input: An ID; output: My request or "not found")

## Code walkthrough

### 1. Identity only from the server (Code.gs lines 137–140)

```javascript
function currentUser_() {
  const email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
  if (!email) throw new Error("Please sign in with your organization account to use this portal.");
  return email;
```

Every server function starts by asking Session.getActiveUser() who is calling. The email is trimmed and lower-cased; without one the portal stops with a clear message instead of guessing. The page never sends an email, so nobody can pretend to be someone else. The function ends in _ so the browser cannot call it.

- **Why:** Ownership is only as reliable as the identity behind it.
- **Input:** Session → learner@example.com
- **Output:** "learner@example.com"
- **Watch out:** Deploying for Anyone makes most emails empty, so the portal refuses them.
- **Modify it:** Show a friendlier page in doGet() when there is no email.

### 2. Only my requests (Code.gs lines 98–100)

```javascript
function isOwner(r, email) {
  const owner = String(r[QC.requester]).trim().toLowerCase();
  return !!owner && owner === String(email || "").trim().toLowerCase();
```

A row belongs to the visitor when its Requester, trimmed and lower-cased, equals their email. A blank Requester belongs to nobody. getMyRequests() keeps only these rows, so other people's requests never leave the server.

- **Why:** The sheet holds everyone's requests; each person must see only theirs.
- **Input:** "LEARNER@example.com "
- **Output:** true for learner@example.com
- **Watch out:** Forgetting to normalize hides Q-4 from its owner (investigation 3).
- **Modify it:** Let a requester also see requests where they are in a CC column.

### 3. Public columns only (Code.gs lines 108–117)

```javascript
function toPublic(r, tz) {
  const date = d => d instanceof Date ? Utilities.formatDate(d, tz, RQ.dateFormat) : "";
  return {
    id: String(r[QC.id]).trim(),
    title: String(r[QC.title]).trim(),
    category: String(r[QC.category]).trim(),
    priority: String(r[QC.priority]).trim(),
    status: String(r[QC.status]).trim() || "New",
    submitted: date(r[QC.submitted]),
    updated: date(r[QC.updated]),
```

toPublic() builds a new object with exactly seven fields. The assignee, the internal notes and even the requester's email are simply never copied, so they cannot appear in the page, in the network response or in the browser console.

- **Why:** Copy what is allowed instead of removing what is not.
- **Input:** An 11-column row
- **Output:** { id, title, category, priority, status, submitted, updated }
- **Watch out:** Adding one field "for convenience" leaks internal notes (investigation 2).
- **Modify it:** Add a public Response column the team fills for requesters.

### 4. Submit with a per-person limit (Code.gs lines 60–75)

```javascript
function submitRequest(form) {
  const email = currentUser_();
  const check = validateRequest(form || {});
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  const lock = LockService.getScriptLock();
  lock.waitLock(RQ.lockMs);
  try {
    const sh = sheet_();
    const rows = sh.getDataRange().getValues().slice(1);
    const open = rows.filter(r => isOwner(r, email) && !isDoneStatus(r[QC.status])).length;
    if (open >= RQ.maxOpen) throw new Error("You already have " + open + " open requests. Please wait until one is done.");
    const id = nextId(rows.map(r => r[QC.id]));
    const now = new Date();
    sh.appendRow([id, now, email, v.title, v.category, v.priority, v.details, "New", "", "", now]);
    return { id: id, message: "Submitted " + id + ": " + v.title };
```

The form is validated first. Then, under the script lock, the visitor's open requests are counted and a new one is refused at the limit. The request is stored with the email from the server, status New and empty internal columns.

- **Why:** The queue stays fair, and the requester is always the real visitor.
- **Input:** A valid form, 2 open
- **Output:** Q-6 appended
- **Watch out:** Counting before the lock lets two quick submissions pass the limit.
- **Modify it:** Allow a higher limit for some people from a settings sheet.

### 5. "Not found" for other people's requests (Code.gs lines 50–56)

```javascript
function getRequest(id) {
  const email = currentUser_();
  const r = rows_().find(row => String(row[QC.id]).trim() === String(id || "").trim() && isOwner(row, email));
  if (!r) throw new Error("Request " + id + " was not found.");
  const item = toPublic(r, Session.getScriptTimeZone());
  item.details = String(r[QC.details]).trim();
  return item;
```

getRequest() looks for a row with that ID and the visitor as owner. If the ID belongs to someone else, the answer is the same as for an ID that does not exist, so nobody can learn which requests exist by trying IDs. The owner gets the public fields plus their own details.

- **Why:** Error messages can leak information too.
- **Input:** "Q-2" (Ben's)
- **Output:** Request Q-2 was not found.
- **Watch out:** "Q-2 belongs to ben@example.com" would reveal a person and a request.
- **Modify it:** Log failed lookups for the team to review.

## Guided build

1. **Look at the requests** — Open the Data tab and the Requests sheet. Notice the internal columns I and J. Expected: Which requests belong to learner@example.com? Checkpoint: The requests are loaded
2. **Only my requests** — Write isOwner(). Click Check Step: it loads the list as learner@example.com. Expected: Q-4, Q-3 and Q-1; never Q-2 or Q-5. Checkpoint: Each person sees only their requests
3. **Only public columns** — Write toPublic(). Click Check Step: it checks the exact values the page receives. Expected: Seven fields per request; no notes. Checkpoint: No internal data reaches the page
4. **Submit requests** — Write submitRequest(). Click Check Step, then Run Application and submit a request in the simulated portal. Expected: Q-6 is stored with the server's email; a High request without details is refused. Checkpoint: Requests are stored safely

## Reflection

- Which requests reach you by email today?
- What should a requester see, and what only the team?
- How will you know who is asking?
- What limits keep the queue fair?
- What should an error message never reveal?

