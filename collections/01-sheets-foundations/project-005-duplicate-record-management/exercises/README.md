# Project 05 — Guided exercises

## 1. Read the deduplicator (understand)

**Objective:** Identify how matching and grouping work.

**Instructions:** Use the Code tab and Step Through Example, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the groups in Duplicate Groups.
2. Look at duplicateKey for rows without an email.
3. Which variable collects records by key?

<details><summary>Solution</summary>

2 groups; name:; byKey.

**Why:** The key decides what counts as a duplicate; the Map only collects.

</details>

## 2. Keep the newest row by default (modify)

**Objective:** Change the default decision.

**Instructions:** Make findDuplicates mark the LAST row of each group as Yes (the most recent entry) and the others No.

**Starting point:** the complete solution with the `sample` data

**Expected result:** F4 (row 8) and F6 (row 7) are Yes; F2 is No.

**Hints:**

1. Find m === 0 in findDuplicates.
2. The last index is group.length - 1.
3. m === group.length - 1 ? "Yes" : "No"

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
m === 0 ? "Yes" : "No"
```

with:

```javascript
m === group.length - 1 ? "Yes" : "No"
```

**Why:** The default is only a suggestion; choose the one that is right most often for your data.

</details>

## 3. Show why rows matched (build)

**Objective:** Add evidence to the review.

**Instructions:** Add a Match Reason column before Keep: Same email when the key starts with email:, otherwise Same name and city. applyReview must still work.

**Starting point:** the complete solution with the `sample` data

**Expected result:** F1 Match Reason, F2 Same email, F5 Same name and city, G2 Yes; applyReview still gives 4 contacts.

**Hints:**

1. Each match has a key property.
2. Add "Match Reason" to the header before "Keep".
3. match.key.startsWith("email:") ? "Same email" : "Same name and city"

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
[["Group", "Row"].concat(headers, "Keep")]
```

with:

```javascript
[["Group", "Row"].concat(headers, "Match Reason", "Keep")]
```

In `Code.gs` replace:

```javascript
.concat(match.record, m === 0 ? "Yes" : "No")
```

with:

```javascript
.concat(match.record, match.key.startsWith("email:") ? "Same email" : "Same name and city", m === 0 ? "Yes" : "No")
```

**Why:** applyReview reads Keep from the last column and compares only the original values, so adding a column before Keep is safe.

</details>

## 4. Test that blank rows never match (test)

**Objective:** Protect the blank-row check.

**Instructions:** Add a test: groupDuplicates(H, [["", "", ""], ["", "", ""]]) returns no groups. Verify runs your tests on the real code and on a version without the blank check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the "same name in a different city" test.
2. assertEqual_(groupDuplicates(H, [["", "", ""], ["", "", ""]]).length, 0);
3. Without the check, both blanks get the key name:| and form a group.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("groups keep sheet row numbers"
```

with:

```javascript
    test_("blank rows are never grouped", () => {
      assertEqual_(groupDuplicates(H, [["", "", ""], ["", "", ""]]).length, 0);
    }),
    test_("groups keep sheet row numbers"
```

**Why:** Two empty rows are "equal" but not duplicates of a person. Edge cases like this are what tests are for.

</details>

## 5. Export the removed rows for audit (extend)

**Objective:** Reuse the review to build an audit sheet.

**Instructions:** Add exportRemovedRows(): from Duplicate Groups, write every row marked No to Removed Duplicates as Row | Name | Email | City | Kept Row, where Kept Row is the first row marked Yes in the same group.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Rows 4 and 8 → kept row 2; row 7 → kept row 5.

**Hints:**

1. Use isKeep_() for the Keep column (the last value of each line).
2. First pass: a Map from group to its first kept row.
3. Second pass: push [row, ...values, keptRow.get(group)] for rows marked No.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function isKeep_(value) {
```

with:

```javascript
/** Writes the rows that applyReview removes to an audit sheet, with the row each one duplicates. */
function exportRemovedRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { headers } = readContacts_(ss);
  const reviewSheet = ss.getSheetByName(DEDUPE_CONFIG.reviewSheet);
  if (!reviewSheet) {
    throw new Error("Duplicate Groups sheet not found. Run findDuplicates first.");
  }
  const review = reviewSheet.getDataRange().getValues().slice(1);
  const keptRow = new Map();
  review.forEach(line => {
    if (isKeep_(line[line.length - 1]) && !keptRow.has(line[0])) keptRow.set(line[0], line[1]);
  });
  const out = [["Row"].concat(headers, "Kept Row")];
  review.forEach(line => {
    if (!isKeep_(line[line.length - 1])) out.push([line[1]].concat(line.slice(2, 2 + headers.length), keptRow.get(line[0])));
  });
  writeSheet_(ss, "Removed Duplicates", out);
}

function isKeep_(value) {
```

**Why:** An audit sheet answers "what happened to this contact?" months later.

</details>

## Debugging investigations

### The review that was rejected

The reviewer decided to keep A. Lovelace and typed lower-case yes and No by hand. A recent change to isKeep_ made applyReview refuse the review.

**Expected:** Deduplicated keeps A. Lovelace instead of Ada Lovelace.

**Actual:** applyReview throws Exception: Group 1 has no row marked Keep = Yes.

**Symptoms:**

- The review clearly has yes for row 8.
- Group 2 is fine.
- The error names group 1.

**Hints:**

1. Compare the Keep values with what isKeep_ accepts.
2. === is case-sensitive.
3. Normalize the value before comparing (and accept checkboxes).

<details><summary>Cause and fix</summary>

isKeep_ only accepts the exact text Yes, so yes is treated as No

People type yes, Yes, YES or tick a checkbox. Input from humans must be normalized before comparison.

**Prevention:** Use a checkbox or a dropdown for Keep, and normalize in code anyway.

</details>

### The duplicate that slipped through

After a refactor of duplicateKey, the lower-case Ada row is no longer grouped with the others.

**Expected:** Group 1 has rows 2, 4 and 8 (3 duplicate rows in total).

**Actual:** Ran without an error, but group 1 has only rows 2 and 8 and the log shows duplicateRows 2.

**Symptoms:**

- No error.
- Row 4's email has spaces around it.
- Linus is still grouped.

**Hints:**

1. Print the key for row 4.
2. What happened to the spaces?
3. Normalization must include trim().

<details><summary>Cause and fix</summary>

The email is no longer trimmed, so " ada@example.com " differs from "ada@example.com"

Invisible whitespace makes values look equal and compare different.

**Prevention:** Keep the unit test with a padded, upper-case email (Tests.gs has one).

</details>

### The wrong contacts were removed

Deduplicated still contains ada lovelace and is missing Linus Torvalds, though the review says the opposite. The log also does not add up.

**Expected:** Ada, Grace, Linus, Margaret; kept 4, removed 3.

**Actual:** Ran without an error, but Deduplicated has Ada, Grace, ada lovelace, Margaret, linus  torvalds and the log says kept 5, removed 3 (8 of 7 records).

**Symptoms:**

- kept + removed is more than the number of records.
- Each removal is one row too early.
- The review sheet is correct.

**Hints:**

1. The review stores sheet row numbers.
2. Array index 0 is which sheet row?
3. Header row + 1-based rows = index + 2.

<details><summary>Cause and fix</summary>

The filter compares row numbers with index + 1, but sheet rows are index + 2 because of the header

Row numbers and array indexes differ by 2 here: 1 for 1-based rows and 1 for the header.

**Prevention:** Check that kept + removed equals the number of non-blank records, and test with a known review.

</details>

## Experiments

1. **Add another duplicate** — Append a new row to Contacts. Predict: Append Grace Hopper, GRACE@EXAMPLE.COM, NYC. How many groups are there now? Expected: 3 groups and 4 duplicate rows: Grace matches on email although the city differs.
2. **Change a review decision** — Set F2 (row 2) to No and F4 (row 8) to Yes, then run applyReview. Predict: In Duplicate Groups, keep A. Lovelace (row 8) instead of Ada Lovelace (row 2). Which name is last in Deduplicated? Expected: Deduplicated: Grace, Linus, Margaret, A. Lovelace (kept rows stay in their original order).
3. **Match on name only** — Edit duplicateKey: return "name:" + normalize_(name); as the first line. Predict: Change the rule to match on name only. How many rows would be removed? Expected: 2 groups, 2 duplicate rows: A. Lovelace no longer matches Ada.
4. **Give Linus an email** — Set Contacts!B7 to linus@example.com. Predict: Add linus@example.com to row 7 only. Are the two Linus rows still a group? Expected: 1 group (Ada) and 2 duplicate rows.
5. **Keep both rows in a group** — Set Duplicate Groups!F3 to Yes, then run applyReview. Predict: Mark row 4 (ada lovelace) as Keep = Yes too. How many contacts are kept? Expected: {"kept":5,"removed":2}.
