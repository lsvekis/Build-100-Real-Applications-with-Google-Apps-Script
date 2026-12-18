# Project 70 — Questions and answers

## 1. Why is each integration a row of Sources instead of its own script?

_concept · mc_

- A) One tested engine handles every source; adding a source is configuration, not new code
- B) Sheets run faster than scripts
- C) Apps Script allows only one script
- D) Rows are encrypted

**Answer:** A) One tested engine handles every source; adding a source is configuration, not new code

**Explanation:** Configuration as data.

**Common misreading:** Copying fetch code per API multiplies bugs.

**Related concept:** Configuration · code section `h1`

## 2. Why is the API key sent as a header from Script Properties?

_concept · mc_

- A) It stays out of the code, the sheet and the URL that logs record
- B) Headers are faster
- C) Script Properties are public
- D) Keys only work in headers

**Answer:** A) It stays out of the code, the sheet and the URL that logs record

**Explanation:** Secrets management.

**Common misreading:** A key in a sheet is visible to every editor.

**Related concept:** Secrets · code section `h3`

## 3. What is the longest time Cache.put() can keep a value?

_method · mc_

- A) 21600 seconds (6 hours)
- B) 1 day
- C) 1 hour
- D) Forever

**Answer:** A) 21600 seconds (6 hours)

**Explanation:** Documented limit.

**Common misreading:** CacheService is not storage.

**Related concept:** Caching · code section `h3`

## 4. Which builder creates a trigger that runs once a day at about 6:00?

_method · mc_

- A) timeBased().everyDays(1).atHour(6)
- B) timeBased().daily(6)
- C) timeBased().everyHours(24).at(6)
- D) onOpen().atHour(6)

**Answer:** A) timeBased().everyDays(1).atHour(6)

**Explanation:** ClockTriggerBuilder.

**Common misreading:** There is no daily() method.

**Related concept:** Triggers · code section `h5`

## 5. The sample platform runs twice in a row. How many requests does the second run send?

_prediction · predict_

**Answer:** 1

**Explanation:** Users and Todos are cached; Orders has Cache Minutes 0.

**Common misreading:** Not 0: Orders is never cached.

**Related concept:** Caching · code section `h3`

## 6. cacheSeconds(1000) returns what?

_prediction · predict_

**Answer:** 21600

**Explanation:** Capped at six hours.

**Common misreading:** Not 60000.

**Related concept:** Limits · code section `h3`

## 7. One source shows another source's data. What do you check first?

_debugging · mc_

- A) The cache key: each source needs its own
- B) The trigger time
- C) The lock
- D) The report columns

**Answer:** A) The cache key: each source needs its own

**Explanation:** Shared keys mix data.

**Common misreading:** The API is rarely the cause.

**Related concept:** Debugging · code section `h3`

## 8. Why does runSource_() catch errors instead of letting them stop runPlatform()?

_architecture · mc_

- A) So one failing API does not stop the others, and the report shows which one failed
- B) Errors are slow
- C) Apps Script cannot throw
- D) The lock requires it

**Answer:** A) So one failing API does not stop the others, and the report shows which one failed

**Explanation:** Failure isolation.

**Common misreading:** Catching does not hide the error: it is reported.

**Related concept:** Isolation · code section `h2`

## 9. Complete the line that reads the key: PropertiesService.getScriptProperties().________(keyProperty(src.name))

_modification · complete_

**Answer:** getProperty

**Explanation:** Properties.getProperty().

**Common misreading:** Not getValue.

**Related concept:** Secrets · code section `h2`

## 10. Which three APIs would you put in Sources for your team, what is each one's key field, and how long would you cache each?

_transfer · short_

**Answer:** For example a ticket system (ticket id, 15 minutes), a product catalogue (SKU, 6 hours), public holidays (date, 6 hours).

**Explanation:** Same platform.

**Common misreading:** Cache time depends on the data, not on the API.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names three sources
- Names a key field for each
- Chooses cache times that match how often the data changes

