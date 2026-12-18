# Project 100 — Questions and answers

## 1. Why does the page send a key with every form?

_concept · mc_

- A) So a retry of the same form returns the same claim instead of adding a row
- B) To encrypt the claim
- C) Google requires it
- D) To sort the claims

**Answer:** A) So a retry of the same form returns the same claim instead of adding a row

**Explanation:** Idempotency.

**Common misreading:** Disabling the button is not enough: networks retry.

**Related concept:** Idempotency · code section `h1`

## 2. Why must an approver never decide their own claim?

_concept · mc_

- A) Separation of duties: the person who benefits never approves
- B) It is slower
- C) Gmail cannot draft to yourself
- D) The lock forbids it

**Answer:** A) Separation of duties: the person who benefits never approves

**Explanation:** A basic financial control.

**Common misreading:** Trusting people is not a control.

**Related concept:** Separation of duties · code section `h3`

## 3. Which call prepares the decision email without sending it?

_method · mc_

- A) GmailApp.createDraft(recipient, subject, body)
- B) GmailApp.sendEmail(recipient, subject, body)
- C) MailApp.sendEmail(message)
- D) GmailApp.getDrafts()

**Answer:** A) GmailApp.createDraft(recipient, subject, body)

**Explanation:** Drafts only.

**Common misreading:** Sending automatically removes the human check.

**Related concept:** Drafts · code section `h3`

## 4. The web app executes as its owner. When does Session.getActiveUser().getEmail() return the visitor's email?

_method · mc_

- A) When the visitor is in the same Google Workspace organization as the owner
- B) Always
- C) Never
- D) Only for Gmail users

**Answer:** A) When the visitor is in the same Google Workspace organization as the owner

**Explanation:** Otherwise it is empty, and me_() refuses.

**Common misreading:** Identity depends on the deployment.

**Related concept:** Identity · code section `h4`

## 5. You submit the same form twice on the sample. How many data rows does Claims have?

_prediction · predict_

**Answer:** 6

**Explanation:** Five plus C-6, once.

**Common misreading:** The second call returns C-6.

**Related concept:** Idempotency · code section `h1`

## 6. A Supplies claim of 60.00 without a receipt. What is the last number in the refusal?

_prediction · predict_

**Answer:** 50.00

**Explanation:** Supplies needs a receipt over 50.00.

**Common misreading:** The receipt rule differs by category.

**Related concept:** Policy · code section `h2`

## 7. Every user sees "Policy row 4 (Supplies) needs numbers in Limit and Receipt over." What do you check first?

_debugging · mc_

- A) Row 4 of the Policy sheet
- B) The Approvers sheet
- C) The web app URL
- D) Gmail drafts

**Answer:** A) Row 4 of the Policy sheet

**Explanation:** The message names the row.

**Common misreading:** Good messages point to the fix.

**Related concept:** Configuration · code section `h5`

## 8. Why does the app execute as its owner instead of as the user accessing it?

_architecture · mc_

- A) So employees never need edit access to the sheet and cannot bypass the rules
- B) It is faster
- C) Users cannot authorize web apps
- D) To hide the page

**Answer:** A) So employees never need edit access to the sheet and cannot bypass the rules

**Explanation:** Rules hold only if the sheet cannot be edited around them.

**Common misreading:** Executing as the user means every user can edit the data.

**Related concept:** Deployment · code section `h4`

## 9. Complete the setting that limits how old a claim may be: CLAIMS._________

_modification · complete_

**Answer:** maxAgeDays

**Explanation:** 60 by default.

**Common misreading:** Rarely changed settings live in one object.

**Related concept:** Configuration · code section `h2`

## 10. Describe your own capstone in the thirteen parts' terms: the problem, two must-have requirements, the sheets, the services and scopes, one test, one security control and how you would deploy it.

_transfer · short_

**Answer:** For example an equipment loan desk: equipment is lost because loans are on paper; must record each loan once and refuse loans of equipment already out; sheets Equipment, Loans, Staff and Audit Log; HtmlService, SpreadsheetApp, LockService and Session with spreadsheets.currentonly and userinfo.email; a test that a second loan of the same item is refused; only staff in the sheet can return items; execute as me, access within the organization, a test deployment first.

**Explanation:** The capstone builder walks through each part.

**Common misreading:** A capstone is more than its code.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Problem
- Requirements
- Data model
- Services and scopes
- Test
- Security control
- Deployment

