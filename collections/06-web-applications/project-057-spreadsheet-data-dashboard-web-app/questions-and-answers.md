# Project 57 — Questions and answers

## 1. Why are totals calculated on the server instead of in the browser?

_concept · mc_

- A) Only small, ready values travel; the raw sheet never reaches visitors; the rules are in one place
- B) Browsers cannot add numbers
- C) Apps Script requires it
- D) CSS needs it

**Answer:** A) Only small, ready values travel; the raw sheet never reaches visitors; the rules are in one place

**Explanation:** Calculation on the server, drawing in the browser.

**Common misreading:** Sending all rows exposes data.

**Related concept:** Client and server · code section `h5`

## 2. Why are invalid rows counted instead of throwing an error?

_concept · mc_

- A) One bad cell should not hide the whole dashboard, and the count tells someone to fix it
- B) Errors cannot reach the page
- C) To make the numbers bigger
- D) Apps Script ignores errors

**Answer:** A) One bad cell should not hide the whole dashboard, and the count tells someone to fix it

**Explanation:** Graceful degradation.

**Common misreading:** Skipped rows are reported, not hidden.

**Related concept:** Data quality · code section `h1`

## 3. Which expression gives the yyyy-MM key of a sale's date?

_method · mc_

- A) Utilities.formatDate(r.date, tz, "yyyy-MM")
- B) r.date.getMonth()
- C) r.date.toString().slice(0, 7)
- D) String(r.date).substr(4, 7)

**Answer:** A) Utilities.formatDate(r.date, tz, "yyyy-MM")

**Explanation:** formatDate in the script time zone.

**Common misreading:** getMonth() is 0-based and has no year.

**Related concept:** Dates · code section `h2`

## 4. How does the browser draw a bar of 60%?

_method · mc_

- A) Sets the inner span's style.width to "60%"
- B) Calls a chart service
- C) Draws on the server
- D) Uses a Google Sheets chart

**Answer:** A) Sets the inner span's style.width to "60%"

**Explanation:** CSS widths.

**Common misreading:** No library is needed for simple bars.

**Related concept:** Drawing · code section `h5`

## 5. Totals are North 1450 and East 500. What pct does East get?

_prediction · predict_

**Answer:** 34

**Explanation:** 500 / 1450 = 34.5% rounds to 34.

**Common misreading:** Not 25 (share of the sum).

**Related concept:** Scaling · code section `h4`

## 6. A filter matches no rows. What does the Average order tile show?

_prediction · predict_

**Answer:** $0

**Explanation:** The average is only calculated when there are rows.

**Common misreading:** Not NaN.

**Related concept:** Edge cases · code section `h3`

## 7. The page receives null from getDashboardData(). What do you check first?

_debugging · mc_

- A) Whether the returned object contains a Date
- B) The CSS
- C) The sheet's sharing
- D) The deployment version

**Answer:** A) Whether the returned object contains a Date

**Explanation:** Dates cannot be sent.

**Common misreading:** The function did not fail.

**Related concept:** Debugging · code section `h2`

## 8. Why does groupTotals() take keyFn and labelFn instead of a column number?

_architecture · mc_

- A) One function can group by region, by month (a calculated key) or by product
- B) Functions are faster
- C) Columns cannot be read
- D) To avoid loops

**Answer:** A) One function can group by region, by month (a calculated key) or by product

**Explanation:** Reusable grouping.

**Common misreading:** Months are not a column.

**Related concept:** Design · code section `h4`

## 9. Complete the line so the longest bar is 100%: pct: Math.round(totals[k] / ____ * 100)

_modification · complete_

**Answer:** max

**Explanation:** The largest total.

**Common misreading:** Not the sum.

**Related concept:** Scaling · code section `h4`

## 10. Which numbers in your work would make a good dashboard, and which filters would people use?

_transfer · short_

**Answer:** Donations by campaign and month; support tickets by team and status; hours by project.

**Explanation:** Any repeated report.

**Common misreading:** Dashboards are not only for sales.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the KPIs
- Names two groupings
- Names the filters

