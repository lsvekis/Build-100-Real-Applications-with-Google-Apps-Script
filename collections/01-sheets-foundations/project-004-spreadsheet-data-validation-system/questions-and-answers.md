# Project 04 — Questions and answers

## 1. Why does the validator write a report instead of fixing values automatically?

_concept · mc_

- A) The people who own the data must decide the correct value; automatic fixes hide problems
- B) Apps Script cannot change values
- C) Reports are faster than setValues
- D) Fixes require authorization

**Answer:** A) The people who own the data must decide the correct value; automatic fixes hide problems

**Explanation:** A missing name or a duplicate ID needs a human decision; the report says exactly where.

**Common misreading:** Cleaning (Project 02) and validating are different jobs.

**Related concept:** Reporting vs fixing · code section `h6`

## 2. What is the difference between an inconsistent and an unknown category here?

_concept · mc_

- A) Inconsistent differs only in case from an allowed value; unknown matches none
- B) Inconsistent is blank; unknown is text
- C) They are the same
- D) Unknown categories are allowed

**Answer:** A) Inconsistent differs only in case from an allowed value; unknown matches none

**Explanation:** "wholesale" vs Wholesale is a spelling fix; "Partner" needs a decision.

**Common misreading:** Both are reported; only the message differs.

**Related concept:** Categories · code section `h4`

## 3. What does EMAIL_PATTERN.test("grace@example") return?

_method · mc_

- A) false
- B) true
- C) "grace"
- D) It throws

**Answer:** A) false

**Explanation:** The pattern requires a dot and more characters after the @.

**Common misreading:** test() returns a boolean, never the match.

**Related concept:** RegExp.test · code section `h1`

## 4. How does seen help find duplicates?

_method · mc_

- A) It maps each ID to the row where it first appeared
- B) It stores every issue
- C) It counts rows
- D) It sorts IDs

**Answer:** A) It maps each ID to the row where it first appeared

**Explanation:** has() detects a repeat; get() gives the first row for the message.

**Common misreading:** A Set could detect repeats but could not say which row came first.

**Related concept:** Map · code section `h5`

## 5. How many rows in the sample are completely valid?

_prediction · predict_

**Answer:** 1

**Explanation:** Only row 2 (Ada Lovelace) has no problems; rows 3–6 each have at least one.

**Common misreading:** Row 2's ID is fine; the duplicate is reported on row 5.

**Related concept:** Valid rows · code section `h6`

## 6. An Amount cell contains 0. Is that reported?

_prediction · predict_

**Answer:** No

**Explanation:** 0 is a number and not below the minimum of 0.

**Common misreading:** if (!value) would wrongly flag it.

**Related concept:** Zero values · code section `h3`

## 7. validateData stops with "Missing columns: Email" although column C holds emails. Why?

_debugging · error_

- A) The header in row 1 is not exactly Email
- B) An email is invalid
- C) Column C is hidden
- D) The report sheet is missing

**Answer:** A) The header in row 1 is not exactly Email

**Explanation:** Columns are found by header text; a renamed header is a missing column.

**Common misreading:** Values are not checked until the structure is valid.

**Related concept:** Structural checks · code section `h2`

## 8. Why is findIssues() separate from validateData()?

_architecture · mc_

- A) It is pure (arrays in, issues out), so it can be tested and reused, for example by highlightIssues()
- B) Apps Script needs two functions
- C) To use less memory
- D) Because Maps cannot be used in validateData

**Answer:** A) It is pure (arrays in, issues out), so it can be tested and reused, for example by highlightIssues()

**Explanation:** Tests.gs calls it directly and exercise 5 reuses it for colors.

**Common misreading:** Separation does not change the result, only how easy it is to test.

**Related concept:** Pure functions · code section `h6`

## 9. Complete the rule so amounts must be at least 100: numberFields: { Amount: { min: ____ } }

_modification · complete_

**Answer:** 100

**Explanation:** The message Below minimum 100 is built from the rule.

**Common misreading:** No other code changes are needed.

**Related concept:** Rule configuration · code section `h3`

## 10. Your team imports this list into another system every week. How would you use the validator in that process?

_transfer · short_

**Answer:** Run it before every import, fix every reported issue at the source, and only import when the report is empty; add rules whenever the target system rejects something new.

**Explanation:** Validation is most valuable as a gate in a repeatable process.

**Common misreading:** One clean run does not mean future data will be clean.

**Related concept:** Process · code section `h1`

**Self-assessment rubric:**

- Runs validation before the import
- Fixes issues at the source rather than in the export
- Adds rules from real rejections or keeps rules in sync with the target

