# Project 06 — Questions and answers

## 1. Why is stock calculated from a movement log instead of typed in directly?

_concept · mc_

- A) The log keeps history, so every number can be explained and mistakes found
- B) Apps Script cannot read stock numbers
- C) It uses fewer cells
- D) Typed numbers cannot be colored

**Answer:** A) The log keeps history, so every number can be explained and mistakes found

**Explanation:** A log of IN and OUT is auditable; a single typed number is not.

**Common misreading:** The opening stock is still typed once, as a starting point.

**Related concept:** Event logs · code section `h3`

## 2. What does the stock Map join?

_concept · mc_

- A) Movements to products, by SKU
- B) Products to colors
- C) Dates to quantities
- D) Sheets to ranges

**Answer:** A) Movements to products, by SKU

**Explanation:** Each movement finds its product's running total by SKU in one lookup.

**Common misreading:** A Map is not stored in the sheet; it exists only during the run.

**Related concept:** Joins · code section `h2`

## 3. What shape must the colors array have for getRange(2, 5, 4, 1).setBackgrounds(colors)?

_method · mc_

- A) 4 rows of 1 color each: [[c],[c],[c],[c]]
- B) A flat list of 4 colors
- C) 1 row of 4 colors
- D) Any shape

**Answer:** A) 4 rows of 1 color each: [[c],[c],[c],[c]]

**Explanation:** Batch format methods use the same rows × columns shape as the range.

**Common misreading:** A single column still needs one array per row.

**Related concept:** setBackgrounds · code section `h5`

## 4. Why does the code call clear() instead of clearContents() before writing?

_method · mc_

- A) clear() also removes old background colors
- B) clear() is faster
- C) clearContents() deletes the sheet
- D) They are identical

**Answer:** A) clear() also removes old background colors

**Explanation:** Without it, a product that went from Reorder to OK could keep its yellow cell.

**Common misreading:** clearContents() keeps formatting on purpose.

**Related concept:** Clearing formats · code section `h5`

## 5. Staples (P-400) starts at 10 and has one OUT of 10. What reorder quantity is suggested if the target is 30?

_prediction · predict_

**Answer:** 30

**Explanation:** Current 0 → Out of stock → 30 − 0 = 30.

**Common misreading:** Out of stock still gets a reorder quantity.

**Related concept:** Reorder rule · code section `h4`

## 6. How many movements are skipped in the sample data?

_prediction · predict_

**Answer:** 2

**Explanation:** P-999 is unknown and RETURN is not IN or OUT.

**Common misreading:** A lower-case "in" would not be skipped because the type is upper-cased first.

**Related concept:** Validation · code section `h3`

## 7. The run fails with "The parameters (String[]) don't match the method signature for SpreadsheetApp.Range.setBackgrounds." What is wrong?

_debugging · error_

- A) A flat array was passed instead of a 2D array
- B) A color is misspelled
- C) The sheet is protected
- D) The range is too large

**Answer:** A) A flat array was passed instead of a 2D array

**Explanation:** String[] means a one-dimensional array; the method needs String[][].

**Common misreading:** Invalid color names do not cause this signature error.

**Related concept:** Method signatures · code section `h5`

## 8. Why does a duplicate SKU in Products stop the run, while a bad movement is only skipped?

_architecture · mc_

- A) A duplicate product makes every number for that SKU ambiguous; a bad movement affects only itself and is counted
- B) Duplicates are rarer
- C) Movements cannot throw
- D) Products is larger

**Answer:** A) A duplicate product makes every number for that SKU ambiguous; a bad movement affects only itself and is counted

**Explanation:** Master-data errors invalidate the calculation; transaction errors can be isolated.

**Common misreading:** Not every problem deserves the same response.

**Related concept:** Error severity · code section `h2`

## 9. Complete the line so Reorder cells are orange: STATUS_COLORS = { …, "Reorder": ____, … }

_modification · complete_

**Answer:** "#fce5cd"

**Explanation:** Any CSS hex color works.

**Common misreading:** No other code changes are needed.

**Related concept:** Lookup objects · code section `h5`

## 10. What other process in your work could be modeled as opening balance + movements?

_transfer · short_

**Answer:** Anything with a running balance: a budget (allocation + spending), leave days (allowance − days taken), equipment loans (available − out + returned), event seats (capacity − bookings + cancellations).

**Explanation:** The same Map + log pattern applies to any balance that changes through recorded events.

**Common misreading:** The pattern is not specific to inventory.

**Related concept:** Pattern transfer · code section `h3`

**Self-assessment rubric:**

- Names a running-balance process
- Identifies the opening value
- Identifies what increases and decreases it

