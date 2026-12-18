# Project 69 — Questions and answers

## 1. Why are disappeared records marked Removed instead of deleted?

_concept · mc_

- A) History is kept and a mistaken removal at the source can be undone
- B) Deleting is slower
- C) Sheets cannot delete rows
- D) Triggers cannot delete

**Answer:** A) History is kept and a mistaken removal at the source can be undone

**Explanation:** Soft delete.

**Common misreading:** Deleting loses information you may need.

**Related concept:** Soft delete · code section `h2`

## 2. Why does the sync retry 503 but not 404?

_concept · mc_

- A) 503 is usually temporary; 404 means the request itself is wrong
- B) 404 is faster
- C) 503 is rarer
- D) UrlFetchApp requires it

**Answer:** A) 503 is usually temporary; 404 means the request itself is wrong

**Explanation:** Retry what can succeed.

**Common misreading:** More retries are not always better.

**Related concept:** Retry · code section `h3`

## 3. Which call stops two runs of the script from syncing at the same time?

_method · mc_

- A) LockService.getScriptLock().tryLock(5000)
- B) ScriptApp.lock()
- C) CacheService.lock()
- D) PropertiesService.lock()

**Answer:** A) LockService.getScriptLock().tryLock(5000)

**Explanation:** A script lock.

**Common misreading:** Caches and properties do not lock.

**Related concept:** Concurrency · code section `h4`

## 4. Which values does everyHours() accept?

_method · mc_

- A) 1, 2, 4, 6, 8 or 12
- B) Any number
- C) 1 to 24
- D) Only 1

**Answer:** A) 1, 2, 4, 6, 8 or 12

**Explanation:** Documented values.

**Common misreading:** everyHours(3) is invalid.

**Related concept:** Triggers · code section `h5`

## 5. retryDelay(3, 0) returns what?

_prediction · predict_

**Answer:** 4000

**Explanation:** 1000 × 2².

**Common misreading:** Not 3000.

**Related concept:** Backoff · code section `h3`

## 6. The sample sync runs twice. How many rows does the second run update?

_prediction · predict_

**Answer:** 0

**Explanation:** Idempotent.

**Common misreading:** A trigger does not change data by itself.

**Related concept:** Idempotency · code section `h2`

## 7. Duplicate rows appear after a sync. What do you check first?

_debugging · mc_

- A) How rows are matched (the id and how it is compared)
- B) The trigger time
- C) The Sync Log
- D) Retry-After

**Answer:** A) How rows are matched (the id and how it is compared)

**Explanation:** Matching is the heart of a sync.

**Common misreading:** Duplicates come from matching, not from the API alone.

**Related concept:** Debugging · code section `h2`

## 8. Why plan the whole table in memory before writing?

_architecture · mc_

- A) One write is fast and a failure leaves the sheet untouched
- B) Memory is cheaper
- C) Sheets requires it
- D) Locks need it

**Answer:** A) One write is fast and a failure leaves the sheet untouched

**Explanation:** Plan, then apply.

**Common misreading:** Row-by-row writes leave partial results.

**Related concept:** Atomic-ish writes · code section `h2`

## 9. Complete the retry check: return code === ____ || code >= 500;

_modification · complete_

**Answer:** 429

**Explanation:** Too Many Requests.

**Common misreading:** Not 404.

**Related concept:** Retry · code section `h3`

## 10. Which list would you keep in step with a sheet, what is its id, and how often should it run?

_transfer · short_

**Answer:** For example tickets (ticket id, hourly), products (SKU, daily), course enrolments (student id, every 6 hours).

**Explanation:** Same pattern.

**Common misreading:** Names are not stable ids.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names a source
- Names a stable id
- Chooses and justifies a schedule

