# Project 96 — Questions and answers

## 1. Why does the script, not Gemini, calculate the totals?

_concept · mc_

- A) Code is exact and repeatable; a model can be confidently wrong
- B) Gemini cannot read numbers
- C) It is cheaper to send rows
- D) Docs needs code numbers

**Answer:** A) Code is exact and repeatable; a model can be confidently wrong

**Explanation:** AI summarises; code calculates.

**Common misreading:** A fluent answer is not a correct one.

**Related concept:** Division of work · code section `h2`

## 2. Why is a withheld summary better than a summary with a wrong number?

_concept · mc_

- A) Readers get the correct tables and are not misled
- B) It is shorter
- C) It costs nothing
- D) It is faster

**Answer:** A) Readers get the correct tables and are not misled

**Explanation:** Fail safe.

**Common misreading:** Something is not always better than nothing.

**Related concept:** Fail safe · code section `h3`

## 3. Which call writes the metrics table into the Doc?

_method · mc_

- A) Body.appendTable(cells)
- B) Body.appendParagraph(cells)
- C) Doc.insertTable()
- D) Sheet.copyTo(doc)

**Answer:** A) Body.appendTable(cells)

**Explanation:** A 2D array becomes a table.

**Common misreading:** Tables are not paragraphs.

**Related concept:** Docs · code section `h4`

## 4. Which trigger builder call makes the report run on Mondays?

_method · mc_

- A) onWeekDay(ScriptApp.WeekDay.MONDAY)
- B) everyDays(7)
- C) atDate(Monday)
- D) onOpen()

**Answer:** A) onWeekDay(ScriptApp.WeekDay.MONDAY)

**Explanation:** With atHour(7).

**Common misreading:** everyDays(7) drifts with the install day.

**Related concept:** Triggers · code section `h5`

## 5. What is the revenue this week on the sample (as written in the report)?

_prediction · predict_

**Answer:** 56,500

**Explanation:** The two skipped rows are not counted.

**Common misreading:** n/a is not zero.

**Related concept:** Calculation · code section `h2`

## 6. The summary says units fell by 25. What is the AI summary status, in one word?

_prediction · predict_

**Answer:** Withheld

**Explanation:** 25 is not in the tables.

**Common misreading:** A plausible number is still invented.

**Related concept:** Number check · code section `h3`

## 7. A total shows as a string of digits with n/a in it. What do you check first?

_debugging · mc_

- A) Whether rows with text in a number column are skipped
- B) The Gemini model
- C) The folder ID
- D) The trigger

**Answer:** A) Whether rows with text in a number column are skipped

**Explanation:** Adding text to a number joins strings.

**Common misreading:** Sheets cells are not always numbers.

**Related concept:** Data quality · code section `h1`

## 8. Why are metrics rows in a sheet instead of code?

_architecture · mc_

- A) Owners can add or change a metric or target without changing the script
- B) Sheets is faster
- C) Gemini reads them
- D) Triggers need them

**Answer:** A) Owners can add or change a metric or target without changing the script

**Explanation:** Configuration as data.

**Common misreading:** Every change should not need a developer.

**Related concept:** Configuration · code section `h2`

## 9. Complete the aggregate list that would allow the largest value: ["sum", "average", "count", "___"]

_modification · complete_

**Answer:** max

**Explanation:** And handle it in aggregate_.

**Common misreading:** The list and the code must agree.

**Related concept:** Extension · code section `h2`

## 10. Describe a weekly report in your work built this way: the data sheet, three metrics, and one rule that would withhold the AI summary.

_transfer · short_

**Answer:** For example a support report: a Tickets sheet; tickets opened (count), average hours to first reply (average) and tickets closed (count, target 200); withhold the summary if it quotes a number not in the tables or names a customer.

**Explanation:** Data, metrics, checked summary.

**Common misreading:** The pattern fits any recurring report.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Data sheet
- Metrics
- Withhold rule

