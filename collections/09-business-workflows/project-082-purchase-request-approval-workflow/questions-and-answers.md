# Project 82 — Questions and answers

## 1. Why is the budget checked when the decision is processed, not when the request arrives?

_concept · mc_

- A) Other approvals may have used the money in between
- B) It is faster
- C) Sheets requires it
- D) Approvers cannot read the budget

**Answer:** A) Other approvals may have used the money in between

**Explanation:** The numbers must be current.

**Common misreading:** A check at submission goes stale.

**Related concept:** Timing of checks · code section `h4`

## 2. Why does processDecisions() hold a script lock?

_concept · mc_

- A) So two runs cannot both read the same remaining budget and overspend it
- B) To make it faster
- C) To hide the sheet
- D) Because Gmail needs it

**Answer:** A) So two runs cannot both read the same remaining budget and overspend it

**Explanation:** Concurrency.

**Common misreading:** Two people at once is normal.

**Related concept:** Locks · code section `h3`

## 3. Which rule gives the approver for $500 with limits 500, 5000 and empty?

_method · mc_

- A) The first (up to 500)
- B) The second
- C) The empty one
- D) None

**Answer:** A) The first (up to 500)

**Explanation:** amount <= limit; the first match wins.

**Common misreading:** Up to includes the limit.

**Related concept:** Rules · code section `h2`

## 4. Which call installs the daily reminder?

_method · mc_

- A) ScriptApp.newTrigger("remindApprovers").timeBased().everyDays(1).atHour(8).create()
- B) ScriptApp.daily("remindApprovers")
- C) Utilities.sleep(86400000)
- D) LockService.schedule()

**Answer:** A) ScriptApp.newTrigger("remindApprovers").timeBased().everyDays(1).atHour(8).create()

**Explanation:** A time-driven trigger.

**Common misreading:** Scripts do not keep running.

**Related concept:** Triggers · code section `h5`

## 5. processDecisions runs twice on the sample. What is committed to MKT?

_prediction · predict_

**Answer:** 9700

**Explanation:** Approved is final; it is skipped the second time.

**Common misreading:** Not 11,200.

**Related concept:** Idempotency · code section `h3`

## 6. remindApprovers runs twice on the same day. How many reminder drafts exist?

_prediction · predict_

**Answer:** 1

**Explanation:** The reminded:<approver> marker.

**Common misreading:** Not 2.

**Related concept:** Rate limiting · code section `h5`

## 7. A request shows Check decision: write Approved or Rejected. What was in the Decision cell?

_debugging · mc_

- A) Something else, such as Maybe or OK
- B) Approved
- C) Nothing
- D)  approved 

**Answer:** A) Something else, such as Maybe or OK

**Explanation:** Spaces and case are ignored; other words are not guessed.

**Common misreading:** The script does not interpret OK.

**Related concept:** Input normalization · code section `h4`

## 8. Why are approval requests and outcomes drafts?

_architecture · mc_

- A) A person checks and sends every message; the script never sends
- B) Drafts are free
- C) GmailApp cannot send
- D) To avoid the lock

**Answer:** A) A person checks and sends every message; the script never sends

**Explanation:** Human control of outgoing messages.

**Common misreading:** Prepare, don't send.

**Related concept:** Human in the loop · code section `h2`

## 9. Complete: const rule = rules.find(x => x.limit === null || amount __ x.limit);

_modification · complete_

**Answer:** <=

**Explanation:** Up to includes the limit.

**Common misreading:** < would send $500 to finance.

**Related concept:** Comparisons · code section `h2`

## 10. Describe another approval in your work that needs routing rules, a budget or quota check and a lock.

_transfer · short_

**Answer:** For example time-off requests: route by team, check remaining days at approval time under a lock, draft the reply and log it.

**Explanation:** The same states and checks apply.

**Common misreading:** Approval is more than a yes.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Routing rules
- Check at decision time
- Lock
- Draft and log

