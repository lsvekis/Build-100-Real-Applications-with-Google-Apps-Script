# Project 87 — Questions and answers

## 1. Why is each ticket keyed by its Gmail thread ID?

_concept · mc_

- A) So importing again never creates the same ticket twice
- B) Gmail requires it
- C) To sort tickets
- D) To find attachments

**Answer:** A) So importing again never creates the same ticket twice

**Explanation:** Idempotent import.

**Common misreading:** Subjects repeat.

**Related concept:** Keys · code section `h1`

## 2. Why does resolveTicket() check the status again on the server?

_concept · mc_

- A) The sidebar can be stale or edited; the server decides
- B) Sidebars cannot read sheets
- C) To save quota
- D) Gmail needs it

**Answer:** A) The sidebar can be stale or edited; the server decides

**Explanation:** Never trust the browser.

**Common misreading:** Two agents can click at once.

**Related concept:** Security · code section `h5`

## 3. Which call prepares a reply on the customer's thread without sending it?

_method · mc_

- A) thread.createDraftReply(body)
- B) thread.reply(body)
- C) GmailApp.sendEmail(…)
- D) thread.forward(body)

**Answer:** A) thread.createDraftReply(body)

**Explanation:** A draft reply.

**Common misreading:** reply() sends at once.

**Related concept:** Gmail · code section `h1`

## 4. How does the sidebar call resolveTicket on the server?

_method · mc_

- A) google.script.run.withSuccessHandler(…).resolveTicket(id, text)
- B) fetch("/resolveTicket")
- C) SpreadsheetApp.run("resolveTicket")
- D) HtmlService.call("resolveTicket")

**Answer:** A) google.script.run.withSuccessHandler(…).resolveTicket(id, text)

**Explanation:** google.script.run.

**Common misreading:** There is no URL to fetch.

**Related concept:** HtmlService · code section `h4`

## 5. importTickets runs on the sample. How many acknowledgement drafts are prepared?

_prediction · predict_

**Answer:** 4

**Explanation:** One per new ticket.

**Common misreading:** Not 5: the auto-reply is ignored.

**Related concept:** Drafts · code section `h1`

## 6. Who gets Ben's urgent Technical ticket, Omar (1 open) or Lena (1 open)?

_prediction · predict_

**Answer:** Omar

**Explanation:** A tie goes to the earlier row.

**Common misreading:** Not random.

**Related concept:** Tie-breaking · code section `h3`

## 7. Every import duplicates old tickets. What is the likely cause?

_debugging · mc_

- A) Known thread IDs are not skipped
- B) The query is wrong
- C) Agents are missing
- D) The SLA is too short

**Answer:** A) Known thread IDs are not skipped

**Explanation:** Check the key.

**Common misreading:** Gmail does not duplicate.

**Related concept:** Debugging · code section `h1`

## 8. Why are categories and agents kept in sheets instead of code?

_architecture · mc_

- A) The support lead can change them without editing the script
- B) Sheets are faster
- C) Gmail reads them
- D) To save quota

**Answer:** A) The support lead can change them without editing the script

**Explanation:** Rules as data.

**Common misreading:** Code is not the only configuration.

**Related concept:** Configuration · code section `h2`

## 9. Complete so Normal tickets are due in 8 hours: slaHours: { High: 4, Normal: __, Low: 72 }

_modification · complete_

**Answer:** 8

**Explanation:** One setting.

**Common misreading:** dueDate_ reads it.

**Related concept:** Configuration · code section `h2`

## 10. Describe another queue in your work that could use rules, least-busy assignment and a due time.

_transfer · short_

**Answer:** For example IT equipment requests: a form or email per request, a category rule, the technician with the fewest open jobs, and a due date by priority.

**Explanation:** The same desk pattern.

**Common misreading:** Queues need owners.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Keyed import
- Rules as data
- Fair assignment
- Due times and checks

