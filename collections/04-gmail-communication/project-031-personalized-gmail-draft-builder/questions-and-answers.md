# Project 31 — Questions and answers

## 1. Why does this project create drafts instead of sending email?

_concept · mc_

- A) A person reviews each message before it leaves, so a template mistake does not reach every customer
- B) Drafts are faster
- C) Apps Script cannot send email
- D) Drafts need fewer permissions

**Answer:** A) A person reviews each message before it leaves, so a template mistake does not reach every customer

**Explanation:** Draft-first keeps a human in the loop.

**Common misreading:** The script could send; it deliberately does not.

**Related concept:** Draft-first · code section `h3`

## 2. What makes a second run of createDrafts() safe?

_concept · mc_

- A) Rows whose Draft Status starts with Draft created are left alone
- B) Gmail refuses duplicates
- C) The sheet is cleared
- D) Drafts expire

**Answer:** A) Rows whose Draft Status starts with Draft created are left alone

**Explanation:** The status column is the record.

**Common misreading:** Gmail happily stores identical drafts.

**Related concept:** Idempotency · code section `h4`

## 3. Which call adds a CC to a draft?

_method · mc_

- A) GmailApp.createDraft(to, subject, body, { cc: address })
- B) draft.addCc(address)
- C) GmailApp.setCc(address)
- D) createDraft(to, cc, subject, body)

**Answer:** A) GmailApp.createDraft(to, subject, body, { cc: address })

**Explanation:** Options are the fourth argument.

**Common misreading:** There is no separate CC method on GmailApp.

**Related concept:** Options objects · code section `h3`

## 4. What does Utilities.formatDate(date, tz, "MMMM d, yyyy") return for 1 April 2026?

_method · mc_

- A) April 1, 2026
- B) 04/01/2026
- C) 2026-04-01
- D) Apr 1

**Answer:** A) April 1, 2026

**Explanation:** MMMM is the full month name.

**Common misreading:** The time zone matters for dates near midnight.

**Related concept:** Date formatting · code section `h1`

## 5. What is Ben Okafor's subject with the sample template?

_prediction · predict_

**Answer:** Your Basic plan renews on April 15, 2026

**Explanation:** Plan and Renewal Date are filled.

**Common misreading:** The subject is a template too.

**Related concept:** Templates · code section `h1`

## 6. With the sample data and Max Drafts set to 1, how many new drafts does one run create?

_prediction · predict_

**Answer:** 1

**Explanation:** The rest say Waiting.

**Common misreading:** Waiting rows get drafts on the next run.

**Related concept:** Batch limits · code section `h5`

## 7. Drafts show {{Plann}} to customers in a version of the script without unfilledPlaceholders(). What is the safest fix?

_debugging · error_

- A) Report unknown placeholders and create no draft for that row until the template is fixed
- B) Delete the braces in code
- C) Send anyway
- D) Rename the column to Plann

**Answer:** A) Report unknown placeholders and create no draft for that row until the template is fixed

**Explanation:** Stop and report.

**Common misreading:** Silently guessing hides template mistakes.

**Related concept:** Validation · code section `h1`

## 8. Why is previewDrafts() a separate function from createDrafts()?

_architecture · mc_

- A) People can check every message in a sheet before anything is created in Gmail
- B) Gmail requires it
- C) It is faster
- D) To send email

**Answer:** A) People can check every message in a sheet before anything is created in Gmail

**Explanation:** Preview, then act.

**Common misreading:** Both use the same buildMessage(), so the preview matches the drafts.

**Related concept:** Preview · code section `h3`

## 9. Complete the line so a reply goes to support: GmailApp.createDraft(to, subject, body, { ____: "support@example.com" })

_modification · complete_

**Answer:** replyTo

**Explanation:** replyTo sets the Reply-To address.

**Common misreading:** from requires a verified alias.

**Related concept:** Options · code section `h3`

## 10. Which other message would you generate as drafts from a sheet, and which column would stop a row?

_transfer · short_

**Answer:** Interview invitations (missing interview date), invoices due (amount 0), volunteer shifts (no shift time), parent updates (no consent).

**Explanation:** Draft-first mail merge fits many tasks.

**Common misreading:** Every row needs a reason to skip, not only a reason to send.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names a message type
- Names a validation that skips a row
- Keeps a person reviewing before sending

