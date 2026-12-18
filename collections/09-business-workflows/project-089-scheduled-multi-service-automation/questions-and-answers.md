# Project 89 — Questions and answers

## 1. Why is the Gmail search retried but the digest draft is not?

_concept · mc_

- A) Searching can be repeated safely; a draft may already exist after a timeout
- B) Drafts never fail
- C) Search is slower
- D) Gmail forbids retries

**Answer:** A) Searching can be repeated safely; a draft may already exist after a timeout

**Explanation:** Retry reads, not writes.

**Common misreading:** A timeout does not mean nothing happened.

**Related concept:** Retries · code section `h4`

## 2. Why does each run collect at most 4 emails?

_concept · mc_

- A) So a backlog never makes one run exceed the execution time limit
- B) Gmail returns 4
- C) Sheets limits it
- D) To save drafts

**Answer:** A) So a backlog never makes one run exceed the execution time limit

**Explanation:** Batching.

**Common misreading:** The next run continues.

**Related concept:** Batching · code section `h3`

## 3. What does lock.tryLock(1000) return when another run holds the lock?

_method · mc_

- A) false after about a second
- B) It waits forever
- C) true
- D) It throws at once

**Answer:** A) false after about a second

**Explanation:** tryLock returns a boolean.

**Common misreading:** waitLock throws instead.

**Related concept:** Locks · code section `h1`

## 4. How long does withRetry_ wait before the third attempt?

_method · mc_

- A) 2 seconds
- B) 1 second
- C) 3 seconds
- D) 4 seconds

**Answer:** A) 2 seconds

**Explanation:** 1000 × 2^(2 − 1).

**Common misreading:** Waits double.

**Related concept:** Backoff · code section `h4`

## 5. runJob runs twice on the sample. How many rows does Orders have, header included?

_prediction · predict_

**Answer:** 8

**Explanation:** 2 + 4 + 1 + header.

**Common misreading:** The second run takes the last one.

**Related concept:** Resumable · code section `h3`

## 6. runJob runs twice. How many digest drafts exist?

_prediction · predict_

**Answer:** 1

**Explanation:** The property remembers the day.

**Common misreading:** Not 2.

**Related concept:** At most once · code section `h5`

## 7. Runs shows three rows per step every hour. What is the likely cause?

_debugging · mc_

- A) Three copies of the trigger are installed
- B) The batch is too small
- C) Retries are too many
- D) Paused is No

**Answer:** A) Three copies of the trigger are installed

**Explanation:** Keep exactly one trigger.

**Common misreading:** The lock skips overlaps but each copy still logs.

**Related concept:** Triggers · code section `h2`

## 8. Why does the run stop at the first failed step?

_architecture · mc_

- A) Later steps depend on earlier ones and would work from incomplete data
- B) Apps Script requires it
- C) To save quota
- D) To retry faster

**Answer:** A) Later steps depend on earlier ones and would work from incomplete data

**Explanation:** Orchestration.

**Common misreading:** Continuing hides the failure.

**Related concept:** Design · code section `h2`

## 9. Complete so up to 5 attempts are made: attempts: __,

_modification · complete_

**Answer:** 5

**Explanation:** One setting.

**Common misreading:** More attempts mean longer runs.

**Related concept:** Configuration · code section `h4`

## 10. Describe a scheduled job in your work and which of its steps are safe to retry.

_transfer · short_

**Answer:** For example a nightly report: reading sheets and searching Drive can be retried; creating the report document or a draft must happen once, checked with a property or a log.

**Explanation:** The same scheduling pattern.

**Common misreading:** Not everything should be retried.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Ordered steps
- Safe reads retried
- Creating steps once
- Batch, lock and log

