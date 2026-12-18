# Project 83 — Expense Reimbursement Management System

An expense reimbursement checker that reviewers can trust. Every submitted line is checked against a Policy sheet (category limits, when a receipt is needed, how old a claim may be), its receipt is confirmed to exist in the Receipts folder in Drive, and possible duplicates are flagged. Each line gets OK or Check: with every reason, so a person can decide quickly. A review report sums each employee's lines in a Review sheet and in one Google Doc per day. The script never approves, pays, moves or deletes anything.

## Architecture

- **Read and validate policy** — Stops if a limit is text. (input: Policy sheet; output: Limits by category)
- **Check the line** — All reasons, not just the first. (input: Expense line; output: Reasons)
- **Find the receipt** — Exists, in the right folder. (input: Receipt ID; output: Reasons)
- **Possible duplicates** — Same employee, date and amount. (input: Earlier lines; output: Reason)
- **Review report** — One document per day. (input: Checked lines; output: Review sheet + daily document)

## Code walkthrough

### 1. Every reason, not just the first (Code.gs lines 54–67)

```javascript
function lineProblems_(r, policy, settings) {
  const out = [];
  const amount = r[XC.amount];
  if (typeof amount !== "number") return ["amount is not a number"];
  if (amount <= 0) out.push("amount must be more than 0");
  const rule = policy[String(r[XC.category]).trim()];
  if (!rule) out.push("unknown category " + r[XC.category]);
  else if (amount > rule.max) out.push("over the " + r[XC.category] + " limit of " + money_(rule.max));
  if (!(r[XC.date] instanceof Date)) {
    out.push("date is not a date");
  } else {
    const age = (new Date().getTime() - r[XC.date].getTime()) / DAY_MS;
    if (age < 0) out.push("date is in the future");
    else if (age > settings.maxAgeDays) out.push("older than " + settings.maxAgeDays + " days");
```

The line is compared with the policy: the amount must be a positive number, the category must exist and the amount must be within its limit; the date must be a real date, not in the future and not older than the maximum age. Every problem found is added to the list.

- **Why:** An employee who sees all the reasons at once fixes the claim in one go.
- **Input:** Team dinner, Meals, $180.00
- **Output:** over the Meals limit of $75.00
- **Watch out:** Returning after the first problem hides the others.
- **Modify it:** Raise the meal limit (Experiment 1).

### 2. Is the receipt really there? (Code.gs lines 73–85)

```javascript
function receiptProblems_(r, policy, settings) {
  const id = String(r[XC.receipt]).trim();
  const rule = policy[String(r[XC.category]).trim()];
  if (!id) return rule && typeof r[XC.amount] === "number" && r[XC.amount] > rule.receiptOver ? ["receipt needed"] : [];
  let file;
  try {
    file = DriveApp.getFileById(id);
  } catch (e) {
    return ["receipt not found"];
  }
  const parents = file.getParents();
  const inFolder = parents.hasNext() && parents.next().getId() === settings.receiptsFolderId;
  return inFolder ? [] : ["receipt is not in the Receipts folder"];
```

Without a Receipt ID a receipt is only needed above the category's threshold. With one, the script opens the file; a failure means it does not exist or is not shared. The file's parent must be the Receipts folder.

- **Why:** A typed ID proves nothing. Checking the file and its folder catches typos and receipts that were never filed.
- **Input:** rcpt-99
- **Output:** receipt not found
- **Watch out:** Accepting any folder lets receipts live in personal Downloads (Investigation 2).
- **Modify it:** Name the threshold (Exercise 2).

### 3. Possible duplicates (Code.gs lines 89–95)

```javascript
function duplicateOf_(rows, i) {
  const r = rows[i];
  if (!(r[XC.date] instanceof Date)) return "";
  for (let j = 1; j < i; j++) {
    const x = rows[j];
    if (x[XC.status] === "Rejected" || !(x[XC.date] instanceof Date)) continue;
    if (x[XC.employee] === r[XC.employee] && x[XC.amount] === r[XC.amount] && x[XC.date].getTime() === r[XC.date].getTime()) return x[XC.id];
```

Only earlier lines are compared, so the first claim stays clean and the later one is flagged. Rejected lines are ignored, and dates are compared with getTime().

- **Why:** The same lunch claimed twice is the most common expense mistake, and usually an honest one.
- **Input:** EXP-10 = EXP-01 (Ana, 10 March, $62.40)
- **Output:** possible duplicate of EXP-01
- **Watch out:** Comparing Date objects with === is always false for two cells (Investigation 3).
- **Modify it:** Flag a reused receipt (Exercise 5).

### 4. One report per day (Code.gs lines 111–124)

```javascript
  const name = "Expense review " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const folder = DriveApp.getFolderById(settings.reportsFolderId);
  if (folder.getFilesByName(name).hasNext()) {
    console.log("Review sheet updated for " + totals.length + " employee(s). " + name + " already exists; no second document was created.");
    return null;
  }
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.appendParagraph(name).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendTable(table);
  body.appendParagraph("Lines to check").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  const toCheck = rows.filter(r => String(r[XC.status]).indexOf("Check:") === 0);
  if (!toCheck.length) body.appendParagraph("None.");
  toCheck.forEach(r => body.appendListItem(r[XC.id] + " " + r[XC.employee] + " (" + money_(r[XC.amount]) + "): " + String(r[XC.status]).slice(7)));
```

The report name contains today's date. If the Reports folder already has it, no second document is created; otherwise the document gets a heading, the totals table and one list item per line to check.

- **Why:** Approvers expect one report per day; running the menu twice should not create clutter.
- **Input:** Second run on 16 March
- **Output:** Review sheet updated for 4 employee(s). Expense review 2026-03-16 already exists; no second document was created.
- **Watch out:** Renaming the report breaks the same-day check.
- **Modify it:** Pre-create today's report (Experiment 5).

### 5. Check the policy itself (Code.gs lines 162–167)

```javascript
function readPolicy_(ss) {
  const out = {};
  ss.getSheetByName(EXPENSE.policySheet).getDataRange().getValues().slice(1).forEach(r => {
    const c = String(r[0]).trim();
    if (!c) return;
    if (typeof r[1] !== "number" || typeof r[2] !== "number") throw new Error("Policy for " + c + ": limits must be numbers. Fix the Policy sheet; nothing was checked.");
```

Before any line is checked, every limit in Policy must be a number. One bad cell stops the run with a message that names the category.

- **Why:** A limit typed as 75 CAD would otherwise make every meal pass or fail silently.
- **Input:** Meals | 75 CAD
- **Output:** Policy for Meals: limits must be numbers. Fix the Policy sheet; nothing was checked.
- **Watch out:** Converting with Number() turns the text into NaN, and every comparison with NaN is false.
- **Modify it:** Add a Hotel category to Policy.

## Guided build

1. **Look at the data** — Open Settings, Policy and Expenses. Expected: What is the Meals limit? Checkpoint: The sheets are loaded
2. **Check each line** — Write lineProblems_(). Click Check Step. Expected: Over the limit and too old are found. Checkpoint: Lines are checked against the policy
3. **Check the receipts** — Write receiptProblems_(). Click Check Step. Expected: Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid. Checkpoint: Receipts are found in Drive
4. **Prepare the report** — Write summarize_(). Click Check Step. Expected: Review sheet updated for 4 employee(s). Created Expense review 2026-03-16 with 4 line(s) to check. Nothing was approved or paid. Checkpoint: The review report is prepared

## Reflection

- Which expense rules in your organization are written down?
- Which ones live only in a reviewer's head?
- Where should receipts be stored?
- Who approves, and who pays?
- What should never be automated here?

