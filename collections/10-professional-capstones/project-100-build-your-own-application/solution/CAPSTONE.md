# Reference capstone: Expense claims

Project 100 of the Google Apps Script 100 Applications Project Academy. This document describes the Expense Claims application in this folder (Code.gs, Claims.html, Tests.gs, Setup.gs, appsscript.json) in the thirteen parts of a professional application. The people, email addresses and receipt links are fictional. Use the capstone builder on the academy site to write the same document for your own application.

## 1. Problem definition

**The problem, in two or three sentences**

Employees email receipts and amounts to finance. Claims arrive in different formats, limits are checked by hand, some claims are paid twice, and nobody can see a claim's status without asking.

**Who uses it and how often**

About 40 employees submit a few claims a month; two approvers in finance decide claims every day.

**How you will know it helps**

Every claim is in one sheet with a status; no claim breaks the policy or is decided by its own author; finance stops re-typing claims (about 2 hours a week).

Checklist:

- [x] The problem is described without naming a technology
- [x] The users are named by their roles
- [x] Success can be measured

## 2. Requirements

**Must have (one per line)**

- Employees submit a claim with date, category, amount, description and a receipt link.
- The Policy sheet's limits and receipt amounts are checked on the server.
- A double click or retry never creates a second claim.
- Only approvers decide claims, never their own.
- A rejection needs a note.
- Each decision prepares an email draft to the employee.
- Every submission and decision is in the Audit Log.

**Will not do (one per line)**

- Pay claims or connect to the bank.
- Send email automatically.
- Store receipt images (people link to a file they already keep).
- Let employees edit the sheet directly.

**Acceptance criteria (one per line)**

- Given the sample data, when I submit Meals 18.50 for 2026-03-12, then C-6 is Submitted.
- Given Meals is limited to 60.00, when I submit 75.00, then it is refused with the limit.
- Given C-1 was submitted by Ana, when I approve it, then C-1 is Approved by me and a draft to Ana exists.
- Given C-4 is my own claim, when I approve it, then it is refused.

Checklist:

- [x] Every must-have can be tested
- [x] Out-of-scope items are listed
- [x] Acceptance criteria use sample data

## 3. Architecture

**Parts of the application**

Claims.html (the page, text only) → Code.gs server functions (myView, submitClaim, decide) → four sheets (Claims, Policy, Approvers, Audit Log) → Gmail drafts in the owner's mailbox.

**How data moves (one step per line)**

- The page loads myView(): my claims and, for approvers, the queue.
- submitClaim(form) checks the claim against Policy, then under a lock either returns the claim with the same key or appends a new row.
- decide(id, decision, note) checks the approver and the status under a lock, writes the decision and prepares a draft.
- Every write adds an Audit Log row.

Checklist:

- [x] Every rule has one place where it is enforced
- [x] The flow starts with an input and ends with an output
- [x] Side effects (email, files) are named

## 4. Data model

**Sheets and columns**

- Claims: ID | Submitted | Employee | Spent on | Category | Amount | Description | Receipt | Status | Reviewer | Note | Key
- Policy: Category | Limit | Receipt over
- Approvers: Email | Name
- Audit Log: Time | User | Action | Claim | Result

**IDs, keys and statuses**

IDs are C-1, C-2 … (next after the highest). Key is the form's submission key, used to make submissions idempotent. Status is Submitted, Approved or Rejected.

Checklist:

- [x] Every record has an ID
- [x] Statuses are a fixed list
- [x] Configuration is in its own sheet, not in code

## 5. Service selection

**Services and why each is needed**

- HtmlService: the web page.
- SpreadsheetApp: the four sheets.
- LockService: one submission or decision at a time.
- Session: who is signed in.
- GmailApp.createDraft: decision emails as drafts.

**Services you chose not to use, and why**

- Google Forms: no server-side policy checks before a row is written.
- MailApp: it can only send, and this application never sends.
- Drive uploads: receipts stay where people already keep them.

**Scopes in appsscript.json**

spreadsheets.currentonly (the bound spreadsheet), https://mail.google.com/ (GmailApp needs this one broad scope; the code only creates drafts), userinfo.email (Session.getActiveUser).

Checklist:

- [x] Every service is needed by a requirement
- [x] Every scope is listed with its reason
- [x] Quotas and limits are noted

## 6. Implementation

**Build stages (one per line)**

- 1. Sheets and sample data.
- 2. claimProblems_ with tests.
- 3. submitClaim with the key and the lock.
- 4. myView and the page.
- 5. decide with approver and own-claim checks, drafts and the audit.

**Main functions and what each does**

- doGet(): serves Claims.html.
- myView(): the signed-in person's claims and queue.
- submitClaim(form): checks and records a claim once per key.
- claimProblems_(claim, policy, today): every rule a claim breaks.
- decide(id, decision, note): approves or rejects, prepares a draft.
- nextId_, dayKey_, daysBetween_, readPolicy_, readApprovers_, audit_: helpers.

Checklist:

- [x] Each stage can be run and checked
- [x] Configuration lives in one object or sheet
- [x] Functions the page must not call end with _

## 7. Testing

**Unit tests (one per line)**

- A claim within the rules has no problems.
- Unknown category, over the limit, missing receipt, zero amount, future date and older than 60 days are refused.
- The next ID follows the highest number.
- Approvers are matched without case.
- Days are counted between date keys.

**Scenario tests (one per line)**

- Submitting the same key twice gives one row.
- Approving C-1 writes Approved, the reviewer, a draft and an audit row.
- Approving your own claim is refused.
- Rejecting without a note is refused.
- Rejecting C-3, which is already Approved, is refused and names who approved it.

**Manual checks in a real test copy**

Deploy a test copy, submit a claim as yourself, ask a colleague to approve it, read the draft, check the Audit Log.

Checklist:

- [x] Every rule has a test that fails when the rule is removed
- [x] Running twice is tested
- [x] A test copy with fictional data is used, never real data

## 8. Security review

**What could go wrong (one per line)**

- Someone edits the page to skip the limits.
- An employee approves their own claim.
- A double click creates two claims.
- Someone outside the organization opens the app.
- A description contains HTML.
- Employees edit the sheet directly.

**How the code prevents each one**

- claimProblems_ runs on the server for every submission.
- decide() refuses claims whose Employee is the approver.
- The submission key returns the existing claim.
- Access is Anyone within your organization, and an empty email is refused.
- The page writes text with textContent only.
- The app executes as its owner, so employees need no access to the spreadsheet.

Checklist:

- [x] Every server function checks its inputs and the user's permission
- [x] No secrets in code or HTML
- [x] Personal data is kept to what is needed
- [x] The deployment's access is the smallest group that needs it

## 9. Documentation

**What the README covers**

Setup (setupClaims, deploy), the Policy and Approvers sheets, how to run the tests, how to change a limit, who to contact.

**Known limitations (one per line)**

- Receipts are links; the application does not read them.
- Drafts are created in the owner's mailbox; finance sends them.
- Session.getActiveUser() only returns emails within the same Google Workspace organization.
- There is no payment step.

Checklist:

- [x] Setup steps work in a new spreadsheet
- [x] Every configuration value is explained
- [x] Limitations are written down

## 10. Deployment plan

**Deployment steps (one per line)**

- Copy the spreadsheet with fictional data.
- Deploy → Test deployments, try every acceptance criterion.
- Deploy → New deployment (Web app), share the /exec URL with one team first.
- After a week, share with everyone.

**Execute as and who has access**

Execute as: Me (the finance account), so employees never need the spreadsheet. Who has access: Anyone within your organization.

**Updates, rollback and retirement**

Manage deployments → edit → New version for each release; select the previous version to roll back. To retire: archive the deployment and keep the sheet as the record.

Checklist:

- [x] A test deployment is used before sharing
- [x] Access is the smallest group that needs it
- [x] There is a way back to the previous version

## 11. AI-assisted development

**Where you used an AI assistant**

The AI Studio prompt for a first plan; asking for edge cases for claimProblems_; a first draft of the README.

**How you checked what it produced**

Every method looked up in the Apps Script reference; each rule given a failing test first; the page reviewed for innerHTML.

**What you never gave it**

API keys, real employee names or amounts, real receipt links.

Checklist:

- [x] Every Apps Script method was checked in the official reference
- [x] AI-written code has tests
- [x] No keys or personal data went into a prompt

## 12. Demonstration

**Demonstration script (one step per line)**

- Show the problem: claims in emails.
- Submit a meal claim: C-6 Submitted.
- Click Submit again: already received, no second row.
- Submit 75.00 for Meals: refused with the limit.
- As an approver, approve C-1: a draft to Ana appears.
- Try to approve your own claim: refused.
- Open the Audit Log.

**Demonstration data**

The sample Claims, Policy and Approvers sheets with fictional people at riverside.example.

Checklist:

- [x] The demonstration uses fictional data
- [x] It shows at least one refusal
- [x] It ends with the audit or the result

## 13. Portfolio export

**Portfolio summary (3–5 sentences)**

Expense Claims replaces emailed claims with a web app on Google Sheets. Policy limits are checked on the server, each submission is recorded once, approvers can never decide their own claims, and every action is audited. Decisions prepare email drafts instead of sending.

**Evidence (one per line)**

- Tests.gs: 10 passed in the lesson's simulator.
- Screenshot of the page with fictional data.
- CAPSTONE.md (this document).

Checklist:

- [x] The summary names the problem and the result
- [x] Evidence uses fictional data only
- [x] No claim is made that has not been verified
