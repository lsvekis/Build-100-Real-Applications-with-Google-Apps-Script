# Project 88 — Questions and answers

## 1. Why is a workflow whose last run was six days ago marked Stale even if it had no failures?

_concept · mc_

- A) A workflow that stopped running writes no failures, so silence must be detected
- B) Old rows are invalid
- C) To save space
- D) Sheets requires it

**Answer:** A) A workflow that stopped running writes no failures, so silence must be detected

**Explanation:** Staleness.

**Common misreading:** No failures is not the same as healthy.

**Related concept:** Monitoring · code section `h3`

## 2. Why do workflows share one Audit Log with the same columns?

_concept · mc_

- A) So one dashboard can read all of them
- B) appendRow needs it
- C) To hide errors
- D) To save quota

**Answer:** A) So one dashboard can read all of them

**Explanation:** Structured logging.

**Common misreading:** Execution logs are per run and hard to search.

**Related concept:** Logging · code section `h1`

## 3. Which expression counts distinct run IDs?

_method · mc_

- A) new Set(list.map(r => r[LC.run])).size
- B) list.length
- C) list.map(r => r[LC.run]).length
- D) Object.keys(list).length

**Answer:** A) new Set(list.map(r => r[LC.run])).size

**Explanation:** A Set keeps one of each.

**Common misreading:** map keeps duplicates.

**Related concept:** Set · code section `h3`

## 4. Why is appendRow() a good choice for logAction_()?

_method · mc_

- A) It adds one row at the end in a single step, even when several runs log
- B) It sorts the log
- C) It sends an alert
- D) It clears old rows

**Answer:** A) It adds one row at the end in a single step, even when several runs log

**Explanation:** Append-only.

**Common misreading:** Writing to a computed row number can collide.

**Related concept:** Sheets · code section `h1`

## 5. How many actions does the sample dashboard count in total?

_prediction · predict_

**Answer:** 17

**Explanation:** 5 + 3 + 4 + 3 + 2.

**Common misreading:** Runs are not actions.

**Related concept:** Counting · code section `h3`

## 6. What is Expenses' failure %?

_prediction · predict_

**Answer:** 67

**Explanation:** 2 of 3, rounded.

**Common misreading:** Not 66.

**Related concept:** Percent · code section `h3`

## 7. Records fixed by a later run still appear as unresolved. What is the likely cause?

_debugging · mc_

- A) Rows are processed in sheet order instead of time order
- B) The cause is wrong
- C) Stale hours is too short
- D) The run IDs repeat

**Answer:** A) Rows are processed in sheet order instead of time order

**Explanation:** Sort by time.

**Common misreading:** Logs are not always in order.

**Related concept:** Debugging · code section `h4`

## 8. Why are Dashboard and Unresolved rewritten each time instead of appended?

_architecture · mc_

- A) They are views of the log; the log is the source of truth
- B) Sheets cannot append
- C) To delete history
- D) To save quota

**Answer:** A) They are views of the log; the log is the source of truth

**Explanation:** Derived data is recomputed.

**Common misreading:** Never edit the log to fix the view.

**Related concept:** Design · code section `h2`

## 9. Complete so causes are cut at the first colon: String(message).split(__)[0].trim()

_modification · complete_

**Answer:** ":"

**Explanation:** The cause comes before the details.

**Common misreading:** Write messages as Cause: detail.

**Related concept:** Grouping · code section `h5`

## 10. Describe how you would add one of your own workflows to this dashboard.

_transfer · short_

**Answer:** Give each run an ID (for example the date and time), call logAction_ for every record with Success or Failed and a message like Cause: detail, then rebuild the dashboard.

**Explanation:** The same audit pattern.

**Common misreading:** Monitoring starts with logging.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Run ID
- One row per action
- Success or Failed
- Cause: detail messages

