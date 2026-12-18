# Project 05 — Questions and answers

## 1. Why does the application write a review sheet instead of deleting duplicates immediately?

_concept · mc_

- A) A person can check the evidence and decide, and nothing is lost if the rule is wrong
- B) Apps Script cannot delete rows
- C) It is faster
- D) Reviews are required by Google

**Answer:** A) A person can check the evidence and decide, and nothing is lost if the rule is wrong

**Explanation:** Detection is automatic; the decision is human. Contacts is never changed.

**Common misreading:** Automation does not mean removing people from decisions that are hard to undo.

**Related concept:** Human in the loop · code section `h4`

## 2. What is a composite key?

_concept · mc_

- A) A key built from several fields, such as name and city
- B) A key with numbers and letters
- C) A key stored in a Map
- D) The first column of a sheet

**Answer:** A) A key built from several fields, such as name and city

**Explanation:** "name:linus torvalds|helsinki" combines two normalized fields.

**Common misreading:** Composite keys are needed when no single field identifies a record.

**Related concept:** Composite keys · code section `h2`

## 3. What does Array.from(byKey.values()).filter(g => g.length > 1) return?

_method · mc_

- A) Only the groups with two or more records
- B) Every key
- C) All records
- D) The number of groups

**Answer:** A) Only the groups with two or more records

**Explanation:** values() gives each array of records; filter drops singletons.

**Common misreading:** A Map stores every key, including unique records.

**Related concept:** Map values · code section `h3`

## 4. Why is remove a Set?

_method · mc_

- A) Membership checks (has) are simple and each row is stored once
- B) Sets keep rows sorted
- C) Sets can be written to a sheet
- D) Maps cannot hold numbers

**Answer:** A) Membership checks (has) are simple and each row is stored once

**Explanation:** remove.has(i + 2) asks one question per record.

**Common misreading:** An array would work but includes() is slower and allows duplicates.

**Related concept:** Set · code section `h6`

## 5. What key does duplicateKey("Ada", " ADA@Example.com ", "London") return?

_prediction · predict_

**Answer:** email:ada@example.com

**Explanation:** Trim, lower-case, prefix with email:.

**Common misreading:** Name and city are ignored when there is an email.

**Related concept:** Normalization · code section `h2`

## 6. With the default decisions, how many contacts does Deduplicated contain (excluding the header)?

_prediction · predict_

**Answer:** 4

**Explanation:** 7 records − 3 rows marked No = 4.

**Common misreading:** Grace and Margaret were never duplicates; they stay.

**Related concept:** Result · code section `h6`

## 7. applyReview says "Review is out of date: row 2 has changed." What happened?

_debugging · error_

- A) Contacts was edited, sorted or had rows inserted after findDuplicates ran
- B) The Keep column is empty
- C) The review sheet was deleted
- D) A group has no Yes

**Answer:** A) Contacts was edited, sorted or had rows inserted after findDuplicates ran

**Explanation:** The reviewed values no longer match the row, so acting would remove the wrong record. Run findDuplicates again.

**Common misreading:** The check protects you; disabling it is not the fix.

**Related concept:** Stale data · code section `h5`

## 8. Why are findDuplicates and applyReview separate functions?

_architecture · mc_

- A) Detection and action happen at different times with a human decision in between
- B) Apps Script limits functions to 50 lines
- C) They need different permissions
- D) To use two sheets

**Answer:** A) Detection and action happen at different times with a human decision in between

**Explanation:** The workflow has a pause for review; each step is safe to rerun.

**Common misreading:** They share helpers, so the logic is not duplicated.

**Related concept:** Workflow design · code section `h5`

## 9. Complete the default decision so the LAST row of each group is kept: m === ____ ? "Yes" : "No"

_modification · complete_

**Answer:** group.length - 1

**Explanation:** The last index of an array is length − 1.

**Common misreading:** group.length is one past the end.

**Related concept:** Indexes · code section `h4`

## 10. How would you choose a matching rule for your own data?

_transfer · short_

**Answer:** Start with the most reliable unique field (such as email or an ID), normalize it, add a composite fallback for records without it, test on known duplicates and non-duplicates, and keep a human review for borderline matches.

**Explanation:** Every rule trades missed duplicates against false matches; measure both on real examples.

**Common misreading:** There is no universally correct rule.

**Related concept:** Matching design · code section `h2`

**Self-assessment rubric:**

- Mentions a reliable unique field
- Mentions normalization
- Mentions testing or human review for false matches

