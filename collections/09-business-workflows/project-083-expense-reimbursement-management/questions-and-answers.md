# Project 83 — Questions and answers

## 1. Why does a line show every reason instead of the first?

_concept · mc_

- A) So the employee can fix everything at once
- B) It is faster to compute
- C) Sheets requires it
- D) To fill the column

**Answer:** A) So the employee can fix everything at once

**Explanation:** One round trip.

**Common misreading:** First-error-only validation is for programs, not people.

**Related concept:** Validation · code section `h1`

## 2. Why does the script never change Approved or Rejected lines?

_concept · mc_

- A) They are a person's final decision
- B) Sheets locks them
- C) They have no receipt
- D) To save time

**Answer:** A) They are a person's final decision

**Explanation:** Final states.

**Common misreading:** Re-checking would overwrite a decision.

**Related concept:** Final states · code section `h1`

## 3. What happens when DriveApp.getFileById() gets an ID that does not exist?

_method · mc_

- A) It throws an error, which the script turns into receipt not found
- B) It returns null
- C) It creates a file
- D) It returns the Receipts folder

**Answer:** A) It throws an error, which the script turns into receipt not found

**Explanation:** Wrap it in try … catch.

**Common misreading:** Not null.

**Related concept:** Drive lookups · code section `h2`

## 4. How does the script find out which folder a receipt is in?

_method · mc_

- A) file.getParents().next().getId()
- B) file.getFolder()
- C) file.getPath()
- D) DriveApp.getFolderOf(file)

**Answer:** A) file.getParents().next().getId()

**Explanation:** getParents() returns an iterator.

**Common misreading:** There is no getFolder().

**Related concept:** Drive · code section `h2`

## 5. checkExpenses runs twice on the sample. How many lines are OK after the second run?

_prediction · predict_

**Answer:** 3

**Explanation:** The same checks give the same result.

**Common misreading:** Re-checking is harmless here.

**Related concept:** Idempotency · code section `h1`

## 6. prepareReport runs twice on 16 March. How many review documents exist?

_prediction · predict_

**Answer:** 1

**Explanation:** Same-day name check.

**Common misreading:** Not 2.

**Related concept:** Idempotency · code section `h4`

## 7. Two identical lunches are never flagged. What is the likely bug?

_debugging · mc_

- A) Dates are compared with === instead of getTime()
- B) The amounts are strings
- C) The policy is wrong
- D) The receipt is missing

**Answer:** A) Dates are compared with === instead of getTime()

**Explanation:** Object identity.

**Common misreading:** Two cells give two Date objects.

**Related concept:** Dates · code section `h3`

## 8. Why is the Policy sheet validated before any line?

_architecture · mc_

- A) A broken limit would make every check wrong without an error
- B) To save quota
- C) Because Drive is slow
- D) To sort it

**Answer:** A) A broken limit would make every check wrong without an error

**Explanation:** Fail fast on configuration.

**Common misreading:** Bad config is worse than bad data.

**Related concept:** Configuration · code section `h5`

## 9. Complete: if (amount > rule.__) out.push("over the " + …);

_modification · complete_

**Answer:** max

**Explanation:** Max per item.

**Common misreading:** receiptOver is the receipt threshold.

**Related concept:** Policy · code section `h1`

## 10. Describe another submission in your work that could be checked against a policy sheet and a folder of evidence.

_transfer · short_

**Answer:** For example training certificates: each course claim must match a policy of allowed courses and have its certificate PDF in a folder; a person approves.

**Explanation:** The same pattern.

**Common misreading:** Checks support people; they do not replace them.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Policy in a sheet
- Evidence in Drive
- All reasons listed
- Person decides

