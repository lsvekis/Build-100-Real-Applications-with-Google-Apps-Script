# Project 09 — Questions and answers

## 1. Why are the report criteria stored in a sheet instead of in the code?

_concept · mc_

- A) Users can change the report without editing code, and see what it is based on
- B) Sheets are faster than code
- C) Apps Script cannot store dates in code
- D) To hide the criteria

**Answer:** A) Users can change the report without editing code, and see what it is based on

**Explanation:** The settings sheet is a small user interface for the report.

**Common misreading:** Settings from users still need validation, which is why parseCriteria exists.

**Related concept:** User-defined criteria · code section `h1`

## 2. What does a blank Region setting mean?

_concept · mc_

- A) Include every region
- B) Include no regions
- C) Stop with an error
- D) Include only blank regions

**Answer:** A) Include every region

**Explanation:** list_("") returns [], and an empty list skips the Region check.

**Common misreading:** Blank means "no filter", not "filter for blank".

**Related concept:** Optional criteria · code section `h3`

## 3. What does data.slice(1).filter(row => matches(row, cols, criteria)) return?

_method · mc_

- A) A new array of the rows that match
- B) The number of matching rows
- C) true or false
- D) The original array, changed

**Answer:** A) A new array of the rows that match

**Explanation:** filter() builds a new array; the data itself is unchanged.

**Common misreading:** filter() does not modify the array it is called on.

**Related concept:** Array.filter · code section `h3`

## 4. In row[cols[criteria.groupBy]], what is cols[criteria.groupBy] when Group By is Rep?

_method · mc_

- A) 3, the index of the Rep column
- B) "Rep"
- C) The rep's name
- D) undefined

**Answer:** A) 3, the index of the Rep column

**Explanation:** cols maps column names to indexes; the row value at that index is the group key.

**Common misreading:** Two lookups happen: name → index, then index → value.

**Related concept:** Dynamic keys · code section `h4`

## 5. With the sample settings, what is Ben's total?

_prediction · predict_

**Answer:** 1350

**Explanation:** 300 + 640 + 410.

**Common misreading:** The 410 sale is on the End Date and typed "west", but it is included.

**Related concept:** Grouping · code section `h4`

## 6. How many rows does the report have if Category is set to Training?

_prediction · predict_

**Answer:** 0

**Explanation:** No sales are in Training, so only the header and a Total row of 0 are written.

**Common misreading:** An empty result is not an error; the summary still shows Total 0.

**Related concept:** Empty results · code section `h3`

## 7. The run stops with "Report Settings: Start Date is after End Date." What do you change?

_debugging · error_

- A) Swap or correct the two dates in Report Settings
- B) The code
- C) The Sales sheet
- D) Group By

**Answer:** A) Swap or correct the two dates in Report Settings

**Explanation:** The message names the sheet and the problem.

**Common misreading:** User-facing validation errors are fixed in the data, not in the code.

**Related concept:** User-facing errors · code section `h2`

## 8. Why is matches() a separate function instead of conditions written inside filter()?

_architecture · mc_

- A) It can be tested on its own and extended one line at a time
- B) filter() cannot call functions
- C) It runs faster
- D) Apps Script requires named functions

**Answer:** A) It can be tested on its own and extended one line at a time

**Explanation:** Tests.gs calls matches() directly with hand-made rows.

**Common misreading:** A separate function is not slower in any meaningful way.

**Related concept:** Testable predicates · code section `h3`

## 9. Complete the check for a Max Amount setting in matches(): if (c.maxAmount !== null && !(row[cols.Amount] ____ c.maxAmount)) return false;

_modification · complete_

**Answer:** <=

**Explanation:** Inclusive, like Min Amount.

**Common misreading:** Using < would exclude a sale of exactly the maximum.

**Related concept:** Inclusive bounds · code section `h3`

## 10. What other request in your work could be answered by a settings sheet plus a filter?

_transfer · short_

**Answer:** Tickets by status and priority for a date range, attendance by class and week, orders by customer and product, inventory movements by location, timesheets by project and person.

**Explanation:** Any recurring "pull me the data for…" request fits this pattern.

**Common misreading:** The pattern is not specific to sales.

**Related concept:** Pattern transfer · code section `h1`

**Self-assessment rubric:**

- Names a recurring data request
- Lists the criteria a user would set
- Says how the result would be grouped

