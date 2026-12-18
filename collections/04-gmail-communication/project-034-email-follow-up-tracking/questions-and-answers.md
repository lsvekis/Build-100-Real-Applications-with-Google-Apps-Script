# Project 34 — Questions and answers

## 1. Why is a Gmail label used to choose which conversations are tracked?

_concept · mc_

- A) Labelling in Gmail is where you decide a reply is needed, and the script finds labelled threads with one search
- B) Labels are faster than sheets
- C) The sheet cannot hold threads
- D) Gmail requires it

**Answer:** A) Labelling in Gmail is where you decide a reply is needed, and the script finds labelled threads with one search

**Explanation:** The label is the to-do list.

**Common misreading:** You can still add rows by hand with a Thread ID.

**Related concept:** Labels as workflow · code section `h1`

## 2. Why is Done never recalculated?

_concept · mc_

- A) It records a person's decision that no data can show
- B) It is faster
- C) Done rows are deleted
- D) Gmail sets it

**Answer:** A) It records a person's decision that no data can show

**Explanation:** Manual overrides are respected.

**Common misreading:** Every other status is derived.

**Related concept:** Manual overrides · code section `h4`

## 3. What does GmailApp.getThreadById() return for an ID that no longer exists?

_method · mc_

- A) null
- B) An empty thread
- C) It throws always
- D) The newest thread

**Answer:** A) null

**Explanation:** The sync writes Thread not found.

**Common misreading:** Check for null before using the thread.

**Related concept:** Missing resources · code section `h2`

## 4. Which call gives the address the script runs as?

_method · mc_

- A) Session.getEffectiveUser().getEmail()
- B) GmailApp.getMe()
- C) DriveApp.getOwner()
- D) Session.getEmail()

**Answer:** A) Session.getEffectiveUser().getEmail()

**Explanation:** Used to tell your messages from the contact's.

**Common misreading:** getActiveUser() can be empty in some contexts.

**Related concept:** Identity · code section `h2`

## 5. The last contact was 27 March 2026 and Follow-Up Days is 5. What is the due date (yyyy-mm-dd)?

_prediction · predict_

**Answer:** 2026-04-01

**Explanation:** The date rolls into April.

**Common misreading:** Calendar days, not weekdays.

**Related concept:** Date arithmetic · code section `h3`

## 6. Today is 2026-03-16 and a row's Due is 2026-03-16 with you writing last. What is its status?

_prediction · predict_

**Answer:** Due today

**Explanation:** Equal strings mean today.

**Common misreading:** Not yet Overdue.

**Related concept:** Status · code section `h4`

## 7. A row shows Overdue right after the contact replied. Which check is the most likely culprit?

_debugging · error_

- A) lastContact() is not reading the newest message, or the sender comparison uses another address
- B) The label
- C) Default Days
- D) The draft

**Answer:** A) lastContact() is not reading the newest message, or the sender comparison uses another address

**Explanation:** Replied depends on the newest sender.

**Common misreading:** Investigation 2.

**Related concept:** Debugging · code section `h2`

## 8. Why are syncing and drafting two separate functions?

_architecture · mc_

- A) Syncing can run any time without creating anything; drafting is a separate, deliberate step
- B) Gmail forbids both in one run
- C) It is faster
- D) Sheets require it

**Answer:** A) Syncing can run any time without creating anything; drafting is a separate, deliberate step

**Explanation:** Read-only and write steps stay apart.

**Common misreading:** Both can still run from one menu.

**Related concept:** Separation · code section `h5`

## 9. Complete the comparison so a row is Overdue when its due day is before today: if (due ____ today) return "Overdue";

_modification · complete_

**Answer:** <

**Explanation:** yyyy-MM-dd strings compare like dates.

**Common misreading:** <= would make today Overdue too.

**Related concept:** Comparisons · code section `h4`

## 10. Where else could "who acted last, plus a number of days" decide a status?

_transfer · short_

**Answer:** Support tickets waiting on the customer, purchase approvals, document reviews, job applications, invoices awaiting payment, loan returns.

**Explanation:** The pattern is general.

**Common misreading:** Follow-up logic is not specific to email.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the process
- Names who acts last
- Names what happens when it is overdue

