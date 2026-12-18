# Project 64 — Questions and answers

## 1. On Monday at 09:00 in Toronto, why does /latest return Friday's date?

_concept · mc_

- A) Reference rates are published once per working day, and Monday's are not out yet
- B) The API is broken
- C) The time zone is wrong
- D) The cache is old

**Answer:** A) Reference rates are published once per working day, and Monday's are not out yet

**Explanation:** Publication schedules.

**Common misreading:** Latest is not today.

**Related concept:** Publication · code section `h2`

## 2. Why are rates keyed by date, base and currency?

_concept · mc_

- A) So the same rate is never recorded twice, however often the code runs
- B) To sort them
- C) The API needs it
- D) To save space

**Answer:** A) So the same rate is never recorded twice, however often the code runs

**Explanation:** Idempotency.

**Common misreading:** Not just the date.

**Related concept:** Deduplication · code section `h3`

## 3. Which call lists the script's existing triggers?

_method · mc_

- A) ScriptApp.getProjectTriggers()
- B) ScriptApp.getTriggers()
- C) TriggerApp.list()
- D) ScriptApp.triggers

**Answer:** A) ScriptApp.getProjectTriggers()

**Explanation:** Then check getHandlerFunction().

**Common misreading:** There is no TriggerApp.

**Related concept:** Triggers · code section `h4`

## 4. Which builder runs a function every day at about noon?

_method · mc_

- A) timeBased().everyDays(1).atHour(12)
- B) timeBased().daily(12)
- C) everyHours(24).at(12)
- D) timeBased().noon()

**Answer:** A) timeBased().everyDays(1).atHour(12)

**Explanation:** everyDays + atHour.

**Common misreading:** There is no daily().

**Related concept:** Triggers · code section `h4`

## 5. changePercent(0.9, 1) returns what?

_prediction · predict_

**Answer:** -10

**Explanation:** (0.9 - 1) / 1 × 100.

**Common misreading:** Not 0.9.

**Related concept:** Percentages · code section `h5`

## 6. recordRates runs three times on a Saturday. How many new rows does the third run add?

_prediction · predict_

**Answer:** 0

**Explanation:** Same date, same keys.

**Common misreading:** Triggers do not change the data.

**Related concept:** Idempotency · code section `h3`

## 7. Rate History has the same date three times for each currency. What do you check first?

_debugging · mc_

- A) The duplicate check in appendNew_() and how keys are built
- B) The API key
- C) The summary
- D) The menu

**Answer:** A) The duplicate check in appendNew_() and how keys are built

**Explanation:** Keys.

**Common misreading:** The API is not adding rows.

**Related concept:** Debugging · code section `h3`

## 8. Why is the trigger installed from a menu item instead of on every open?

_architecture · mc_

- A) So it is a deliberate choice and never duplicated
- B) onOpen cannot create triggers
- C) It is faster
- D) Triggers need a menu

**Answer:** A) So it is a deliberate choice and never duplicated

**Explanation:** Simple onOpen triggers cannot do actions that need authorization anyway.

**Common misreading:** Automatic is not always better.

**Related concept:** Triggers · code section `h4`

## 9. Complete the range address: FX.api + "/" + start + "____" + end

_modification · complete_

**Answer:** ..

**Explanation:** Frankfurter's documented range form.

**Common misreading:** Not a dash.

**Related concept:** Endpoints · code section `h2`

## 10. Name another value you could record daily without duplicates, and what its key would be.

_transfer · short_

**Answer:** For example a product price (date|product), a stock level (date|warehouse|item), a public statistic (date|region).

**Explanation:** Same pattern.

**Common misreading:** The key decides what counts as the same.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a value
- Gives a key
- Explains why it prevents duplicates

