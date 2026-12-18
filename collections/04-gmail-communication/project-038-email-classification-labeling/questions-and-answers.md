# Project 38 — Questions and answers

## 1. Why preview labels instead of using Gmail filters directly?

_concept · mc_

- A) You can see exactly which threads would change before anything happens
- B) Filters cannot label
- C) Apps Script is faster
- D) Gmail requires a preview

**Answer:** A) You can see exactly which threads would change before anything happens

**Explanation:** Preview, approve, apply.

**Common misreading:** Filters act silently on every new message.

**Related concept:** Preview then apply · code section `h4`

## 2. Why must all filled-in conditions of a rule match?

_concept · mc_

- A) Combining conditions makes rules precise and avoids catching unrelated email
- B) Gmail requires it
- C) It is faster
- D) Empty conditions count as a match

**Answer:** A) Combining conditions makes rules precise and avoids catching unrelated email

**Explanation:** AND logic.

**Common misreading:** Empty conditions are ignored, not matched.

**Related concept:** AND logic · code section `h2`

## 3. What does GmailApp.getUserLabelByName("Dev/Alerts") return when the label does not exist?

_method · mc_

- A) null
- B) A new label
- C) An error always
- D) The Dev label

**Answer:** A) null

**Explanation:** The script then creates it.

**Common misreading:** createLabel() is a separate, explicit call.

**Related concept:** Labels · code section `h5`

## 4. Where does an archived thread go?

_method · mc_

- A) It leaves the inbox but stays in All Mail and its labels
- B) To the trash
- C) It is deleted
- D) To spam

**Answer:** A) It leaves the inbox but stays in All Mail and its labels

**Explanation:** moveToInbox() brings it back.

**Common misreading:** Archiving is not deleting.

**Related concept:** Archiving · code section `h5`

## 5. A thread from alerts@bank.example with the subject "New device sign-in". Which label is proposed?

_prediction · predict_

**Answer:** Security

**Explanation:** Both conditions match.

**Common misreading:** Finance needs invoice.

**Related concept:** Matching · code section `h2`

## 6. A thread already labelled Newsletters is still in the inbox, and the Newsletters rule archives. What is its status?

_prediction · predict_

**Answer:** Proposed

**Explanation:** The archive part has not happened yet.

**Common misreading:** Having the label is not enough when archiving is set.

**Related concept:** No change · code section `h3`

## 7. Threads whose rule says Archive No are archived. Where do you look?

_debugging · error_

- A) The archive condition in applyApprovedLabels()
- B) matchRule()
- C) The search
- D) threadFields()

**Answer:** A) The archive condition in applyApprovedLabels()

**Explanation:** Investigation 3.

**Common misreading:** The rules sheet is fine.

**Related concept:** Debugging · code section `h5`

## 8. Why are approvals kept by Thread ID when the plan is rewritten?

_architecture · mc_

- A) New threads can change the row order, but your decision belongs to the thread
- B) Row numbers are faster
- C) Gmail requires IDs
- D) To delete old rows

**Answer:** A) New threads can change the row order, but your decision belongs to the thread

**Explanation:** Stable keys.

**Common misreading:** Row 3 today may be a different thread tomorrow.

**Related concept:** Stable keys · code section `h4`

## 9. Complete the line so empty conditions are ignored: .filter(c => ____)

_modification · complete_

**Answer:** c[1]

**Explanation:** An empty string is falsy.

**Common misreading:** An empty condition would always match with indexOf.

**Related concept:** Filtering · code section `h2`

## 10. What else could be sorted with "rules propose, a person approves, the script applies and logs"?

_transfer · short_

**Answer:** Drive files into folders, tasks into lists, calendar events by colour, form responses by team, support tickets by queue.

**Explanation:** The pattern is general.

**Common misreading:** It is not only for email.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the items
- Names the rule conditions
- Names the reversible action

