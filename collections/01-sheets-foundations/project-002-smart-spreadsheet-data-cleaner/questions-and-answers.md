# Project 02 — Questions and answers

## 1. Why does the cleaner write to Clean Data instead of fixing Raw Data in place?

_concept · mc_

- A) So the original data is preserved and the cleaning can be reviewed and repeated
- B) Because Apps Script cannot write to the sheet it reads from
- C) Because setValues() only works on new sheets
- D) To save quota

**Answer:** A) So the original data is preserved and the cleaning can be reviewed and repeated

**Explanation:** Non-destructive processing means a wrong rule never destroys data: fix the rule and run again.

**Common misreading:** Apps Script can write to any sheet; keeping the source untouched is a design choice.

**Related concept:** Non-destructive processing · code section `h6`

## 2. What is the advantage of CLEAN_CONFIG listing rules by header name?

_concept · mc_

- A) Rules keep working if columns are reordered
- B) It makes the script run faster
- C) Headers become required
- D) It prevents blank rows

**Answer:** A) Rules keep working if columns are reordered

**Explanation:** headers[i] is matched against the rule lists, so the rule follows the column wherever it is.

**Common misreading:** The trade-off: a renamed header silently stops matching (see investigation 1).

**Related concept:** Configuration objects · code section `h1`

## 3. What does "  Grace  Hopper ".trim() return?

_method · mc_

- A) "Grace  Hopper"
- B) "Grace Hopper"
- C) "GraceHopper"
- D) "  Grace  Hopper"

**Answer:** A) "Grace  Hopper"

**Explanation:** trim() removes whitespace at both ends only; the double space in the middle remains until replace(/\s+/g, " ") runs.

**Common misreading:** trim() does not touch internal spaces.

**Related concept:** trim() · code section `h4`

## 4. When does record.every(v => String(v).trim() === "") return true?

_method · mc_

- A) When every cell in the row is empty or only whitespace
- B) When at least one cell is empty
- C) When the first cell is empty
- D) Never for numbers

**Answer:** A) When every cell in the row is empty or only whitespace

**Explanation:** every() is true only if the test passes for all items.

**Common misreading:** some() would be true if any one cell were empty, which would delete partly filled rows.

**Related concept:** Array.every() · code section `h3`

## 5. With the sample data, how many rows does Clean Data have including its header?

_prediction · predict_

**Answer:** 5

**Explanation:** 5 records minus 1 blank row = 4 clean rows, plus the header row.

**Common misreading:** Rows with missing values are flagged, not removed.

**Related concept:** Blank rows · code section `h3`

## 6. What does the cleaner produce for the City value " new york"?

_prediction · predict_

**Answer:** New York

**Explanation:** trim() removes the leading space and toTitleCase capitalizes each word.

**Common misreading:** Lower-casing applies only to Email.

**Related concept:** Normalization · code section `h4`

## 7. A data row gets an extra value but the header row does not. What happens at setValues()?

_debugging · error_

- A) An error that the number of columns does not match the range
- B) The extra value is dropped silently
- C) A new column is added automatically
- D) The header is padded with blanks

**Answer:** A) An error that the number of columns does not match the range

**Explanation:** setValues() requires every row to match the range width, which comes from the header row here.

**Common misreading:** Sheets never pads or trims arrays for you.

**Related concept:** Rectangular arrays · code section `h6`

## 8. Why is cleanRows() kept free of SpreadsheetApp calls?

_architecture · mc_

- A) So it can be unit tested with plain arrays and reused by other functions
- B) Because SpreadsheetApp is slow inside map()
- C) Because pure functions run on the server
- D) It is required by the V8 runtime

**Answer:** A) So it can be unit tested with plain arrays and reused by other functions

**Explanation:** Tests.gs calls cleanRows() directly, and countByCity() in exercise 5 reuses it.

**Common misreading:** It still runs in Apps Script; it just does not depend on a spreadsheet.

**Related concept:** Pure functions · code section `h5`

## 9. Complete the config so Phone is also required: required: ["Name", "Email", ____],

_modification · complete_

**Answer:** "Phone"

**Explanation:** Adding the header to the required list is all it takes; the Missing column picks it up.

**Common misreading:** No change to cleanRows() is needed.

**Related concept:** Configuration · code section `h1`

## 10. Why should a cleaning script report what it changed rather than just produce clean output?

_transfer · short_

**Answer:** A report makes the cleaning auditable: you can see how many rows were removed or flagged, spot a rule that changed far too much, and explain the result to others.

**Explanation:** Counts are a cheap sanity check: if Cells re-cased jumps from 6 to 600, a rule is probably wrong.

**Common misreading:** Clean-looking output is not proof that the cleaning was correct.

**Related concept:** Audit reports · code section `h6`

**Self-assessment rubric:**

- Mentions checking or auditing the changes
- Mentions catching a wrong rule or unexpected volume
- Mentions trust or explaining to others

