# Project 01 — Questions and answers

## 1. What does SpreadsheetApp.getActiveSpreadsheet() return?

_concept · mc_

- A) The active spreadsheet object for the current execution context
- B) An array of all spreadsheets in Drive
- C) The currently selected cell
- D) The Sales sheet

**Answer:** A) The active spreadsheet object for the current execution context

**Explanation:** It returns a Spreadsheet object giving access to its sheets and operations. A standalone script, a web app or a trigger in another file may have no active spreadsheet and must open one explicitly with SpreadsheetApp.openById().

**Common misreading:** It is not a sheet (tab). You still need getSheetByName() to reach Sales.

**Related concept:** SpreadsheetApp · code section `h1`

## 2. Why does getValues() return a two-dimensional array?

_concept · mc_

- A) Because ranges contain rows and columns
- B) Because Apps Script cannot return flat arrays
- C) To include formatting
- D) Because the first dimension is the sheet

**Answer:** A) Because ranges contain rows and columns

**Explanation:** The outer array represents rows and each inner array holds the values of that row's cells. rows[1][2] is the Laptop amount (row 2, column C).

**Common misreading:** Indexes start at 0 in JavaScript but rows start at 1 in Sheets: rows[1] is spreadsheet row 2.

**Related concept:** Two-dimensional arrays · code section `h2`

## 3. What does getSheetByName("Sales") return when no tab is named Sales?

_method · mc_

- A) null
- B) An empty sheet
- C) It throws "Sales sheet not found."
- D) undefined

**Answer:** A) null

**Explanation:** The method returns null. The error message comes from the script's own if (!salesSheet) guard.

**Common misreading:** The built-in method does not throw; your code must check.

**Related concept:** getSheetByName · code section `h1`

## 4. Which statements about setValues() are true? Select all that apply.

_method · multi_

- A) The array must have the same number of rows as the range
- B) Each row must have the same number of values as the range has columns
- C) It writes all cells in a single service call
- D) It appends rows below existing data automatically

**Answer:** A) The array must have the same number of rows as the range; B) Each row must have the same number of values as the range has columns; C) It writes all cells in a single service call

**Explanation:** setValues() requires an exact rectangular match and writes the whole block at once. It writes to the range you select; it does not append.

**Common misreading:** appendRow() appends; setValues() overwrites the selected range.

**Related concept:** Batch writing · code section `h5`

## 5. With the original sample data, what is the East region total?

_prediction · predict_

**Answer:** 1350

**Explanation:** East has Laptop 1200 and Keyboard 150: 1200 + 150 = 1350.

**Common misreading:** Adding every amount gives 2000, the grand total.

**Related concept:** Grouping · code section `h4`

## 6. Monitor's amount is changed to the text "Unknown". What does the log show for processed?

_prediction · predict_

**Answer:** 3

**Explanation:** The validation skips the Monitor record because typeof "Unknown" is "string", so 3 of 4 records are processed.

**Common misreading:** The script does not stop with an error; it skips the record.

**Related concept:** Data validation · code section `h3`

## 7. The Sales tab is deleted and the script runs. What happens?

_debugging · error_

- A) It throws an error with the message "Sales sheet not found."
- B) It writes an empty Dashboard
- C) It creates a new Sales sheet
- D) It logs processed 0

**Answer:** A) It throws an error with the message "Sales sheet not found."

**Explanation:** getSheetByName returns null and the guard throws Error("Sales sheet not found."), so nothing is written.

**Common misreading:** Without the guard, the next line would fail with a less helpful TypeError.

**Related concept:** Error handling · code section `h1`

## 8. Why must the output array have consistent row lengths?

_architecture · mc_

- A) setValues() requires a rectangular array matching the destination range
- B) Maps require equal-length entries
- C) Sheets cannot store blank cells
- D) console.log cannot print ragged arrays

**Answer:** A) setValues() requires a rectangular array matching the destination range

**Explanation:** The range is output.length rows by 2 columns. Every row must have exactly 2 values or setValues() throws a dimension error.

**Common misreading:** Blank cells are fine; missing values in a row are not. Use "" as a placeholder.

**Related concept:** Output dimensions · code section `h5`

## 9. Complete the line so the application groups by product instead of region: totals.set(____, (totals.get(____) || 0) + amount);

_modification · complete_

**Answer:** product

**Explanation:** Use the product value as the Map key in both places and rename the header to Product.

**Common misreading:** Changing only one of the two places mixes keys and gives wrong totals.

**Related concept:** Map keys · code section `h4`

## 10. Why is one setValues() call generally preferable to calling setValue() for each cell in a loop?

_transfer · short_

**Answer:** It reduces calls to the Spreadsheet service, which are slow compared with JavaScript in memory, so the script runs faster and is less likely to hit execution time limits.

**Explanation:** Each service call has overhead. Preparing the whole array in JavaScript and writing once is the standard Apps Script best practice for performance.

**Common misreading:** The result in the sheet is the same; the difference is speed and reliability.

**Related concept:** Batch operations · code section `h5`

**Self-assessment rubric:**

- Mentions fewer service calls (batching)
- Connects it to speed or quotas/time limits
- Recognizes the data is prepared in memory first

