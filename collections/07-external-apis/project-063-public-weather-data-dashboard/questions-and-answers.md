# Project 63 — Questions and answers

## 1. Why is the time zone encoded with encodeURIComponent()?

_concept · mc_

- A) America/Toronto contains a slash, which would otherwise be read as part of the path
- B) The API needs it secret
- C) To make it shorter
- D) Sheets requires it

**Answer:** A) America/Toronto contains a slash, which would otherwise be read as part of the path

**Explanation:** %2F is a slash inside a value.

**Common misreading:** Encoding is not encryption.

**Related concept:** Query strings · code section `h2`

## 2. Open-Meteo is free without a key for non-commercial use. What should you do before using it in a business dashboard?

_concept · mc_

- A) Read its terms and pricing; commercial use needs a paid plan
- B) Nothing, free means free
- C) Hide the requests
- D) Use a different time zone

**Answer:** A) Read its terms and pricing; commercial use needs a paid plan

**Explanation:** Terms differ by use.

**Common misreading:** Free for one use is not free for all.

**Related concept:** Terms of use · code section `h5`

## 3. Which call makes column B plain text so dates stay as written?

_method · mc_

- A) range.setNumberFormat("@")
- B) range.setText()
- C) range.setFormat("text")
- D) range.setPlain(true)

**Answer:** A) range.setNumberFormat("@")

**Explanation:** @ is the text format.

**Common misreading:** There is no setText().

**Related concept:** Formats · code section `h3`

## 4. Which HTTPResponse method gives the status code?

_method · mc_

- A) getResponseCode()
- B) getStatus()
- C) status
- D) getCode()

**Answer:** A) getResponseCode()

**Explanation:** getResponseCode().

**Common misreading:** Browser fetch uses status.

**Related concept:** HTTPResponse · code section `h5`

## 5. alertFor(31, 12) returns what?

_prediction · predict_

**Answer:** Heavy rain, Heat

**Explanation:** Both thresholds.

**Common misreading:** Order follows the code.

**Related concept:** Thresholds · code section `h4`

## 6. describeCode(99) returns what?

_prediction · predict_

**Answer:** Code 99

**Explanation:** Not in the table.

**Common misreading:** Unknown codes are shown, not hidden.

**Related concept:** Fallbacks · code section `h4`

## 7. The dashboard shows a sunny desert for Calgary in March. What do you check first?

_debugging · mc_

- A) Whether latitude and longitude are swapped or mistyped
- B) The API key
- C) The menu
- D) The number format

**Answer:** A) Whether latitude and longitude are swapped or mistyped

**Explanation:** Wrong place, valid weather.

**Common misreading:** The API cannot know you meant Calgary.

**Related concept:** Debugging · code section `h1`

## 8. Why fetch every place before writing anything?

_architecture · mc_

- A) So a failure leaves the previous dashboard instead of a mix of old and new
- B) It is faster
- C) UrlFetchApp requires it
- D) To use less memory

**Answer:** A) So a failure leaves the previous dashboard instead of a mix of old and new

**Explanation:** All or nothing.

**Common misreading:** A partial update can mislead.

**Related concept:** Consistency · code section `h5`

## 9. Complete the parameter for a 7-day forecast: forecast_days: ____

_modification · complete_

**Answer:** 7

**Explanation:** Documented range 0–16.

**Common misreading:** days is not a parameter.

**Related concept:** Parameters · code section `h2`

## 10. Which outside data would help your team if it sat next to your own data in a sheet, and what are that source's terms?

_transfer · short_

**Answer:** For example weather for event sites, public holidays, transit alerts; check whether the API needs a key and what it allows.

**Explanation:** Same pattern, other data.

**Common misreading:** Check terms first.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names a documented source
- Mentions terms or keys
- Explains the use

