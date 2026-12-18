# Project 66 — Questions and answers

## 1. Why are forecasts requested only after geocoding?

_concept · mc_

- A) The forecast needs the coordinates that geocoding returns
- B) The forecast API is slower
- C) fetchAll() requires it
- D) To save memory

**Answer:** A) The forecast needs the coordinates that geocoding returns

**Explanation:** Chaining.

**Common misreading:** Some steps cannot run in parallel.

**Related concept:** Chaining · code section `h5`

## 2. Why does each row have a Status instead of the run throwing?

_concept · mc_

- A) So one failing city or service does not hide the rest
- B) Statuses are faster
- C) Sheets cannot show errors
- D) fetchAll() cannot throw

**Answer:** A) So one failing city or service does not hide the rest

**Explanation:** Partial failure.

**Common misreading:** All-or-nothing is not always right.

**Related concept:** Partial failure · code section `h4`

## 3. In which order does UrlFetchApp.fetchAll() return the responses?

_method · mc_

- A) The same order as the requests
- B) The order they finish
- C) Alphabetical by address
- D) Random

**Answer:** A) The same order as the requests

**Explanation:** Index alignment.

**Common misreading:** Do not sort the responses.

**Related concept:** fetchAll · code section `h2`

## 4. Where does muteHttpExceptions go when you use fetchAll()?

_method · mc_

- A) In each request object
- B) In a second argument
- C) In the manifest
- D) It cannot be used

**Answer:** A) In each request object

**Explanation:** { url, muteHttpExceptions: true }.

**Common misreading:** fetchAll() has no shared options argument.

**Related concept:** fetchAll · code section `h2`

## 5. Four cities, one not found, two currencies other than the base. How many requests?

_prediction · predict_

**Answer:** 8

**Explanation:** 4 + 3 + 1.

**Common misreading:** Rates are one request for all currencies.

**Related concept:** Request count · code section `h5`

## 6. pickPlace({ name: "X", currency: "EUR" }, { data: {} }).status is what?

_prediction · predict_

**Answer:** Place not found

**Explanation:** No results key.

**Common misreading:** Not an exception.

**Related concept:** Empty results · code section `h3`

## 7. A city shows a plausible but wrong country and time zone. What do you check first?

_debugging · mc_

- A) Whether a country code was given for that city
- B) The rates API
- C) The forecast days
- D) The menu

**Answer:** A) Whether a country code was given for that city

**Explanation:** Ambiguous names.

**Common misreading:** Status OK does not mean correct.

**Related concept:** Debugging · code section `h1`

## 8. Why is there one rates request instead of one per city?

_architecture · mc_

- A) Frankfurter accepts several symbols at once, so one request serves every city
- B) Rates change slowly
- C) fetchAll() limits it
- D) Cities share currencies

**Answer:** A) Frankfurter accepts several symbols at once, so one request serves every city

**Explanation:** Fewer requests, same data.

**Common misreading:** Read the API docs for batch options.

**Related concept:** Efficiency · code section `h5`

## 9. Complete the geocoding parameter that limits results to one country: ____=PT

_modification · complete_

**Answer:** countryCode

**Explanation:** Documented by Open-Meteo.

**Common misreading:** Not country=.

**Related concept:** Parameters · code section `h1`

## 10. Which two or three sources would you join for your own work, and what key connects them?

_transfer · short_

**Answer:** For example orders (customer id) + a CRM (customer id) + shipping (tracking number); or addresses + geocoding + weather.

**Explanation:** Same pattern.

**Common misreading:** The key decides correctness.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names sources
- Names the joining key
- Mentions partial failure

