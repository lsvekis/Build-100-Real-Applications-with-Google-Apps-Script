# Project 08 — Questions and answers

## 1. Why does a typed category win over the keyword rules?

_concept · mc_

- A) It lets a person correct the rules for one expense
- B) Typed text is faster to read
- C) Rules cannot see the Category column
- D) It is required by Apps Script

**Answer:** A) It lets a person correct the rules for one expense

**Explanation:** Automatic rules are a default; a person's choice is an override.

**Common misreading:** Rules are not wrong when they are overridden; they handle the common case.

**Related concept:** Overrides · code section `h3`

## 2. Why are uncategorized expenses listed on their own sheet?

_concept · mc_

- A) So they can be reviewed and nothing is hidden from the totals
- B) Because they cannot be summed
- C) To delete them later
- D) Because Apps Script requires it

**Answer:** A) So they can be reviewed and nothing is hidden from the totals

**Explanation:** They still count in the Total; the list tells you which rules or rows to fix.

**Common misreading:** Unmatched data should be surfaced, not dropped.

**Related concept:** Review lists · code section `h5`

## 3. What does Utilities.formatDate(new Date(2026, 2, 16), "America/Toronto", "yyyy-MM") return?

_method · mc_

- A) "2026-03"
- B) "2026-02"
- C) "03-2026"
- D) "2026-3"

**Answer:** A) "2026-03"

**Explanation:** Months in Date() start at 0, so 2 is March; MM pads to two digits.

**Common misreading:** The pattern uses MM for months; mm would be minutes.

**Related concept:** formatDate · code section `h1`

## 4. What does "Supermarket weekly shop".toLowerCase().includes("market") return?

_method · mc_

- A) true
- B) false
- C) 8
- D) "market"

**Answer:** A) true

**Explanation:** includes() returns a boolean; "supermarket" contains "market".

**Common misreading:** includes() matches substrings, not whole words.

**Related concept:** String matching · code section `h3`

## 5. What is the Transport total for the sample data (Uber 38, fuel 55.30, bus 20)?

_prediction · predict_

**Answer:** 113.3

**Explanation:** 38 + 55.3 + 20 = 113.30.

**Common misreading:** "Bus pass top-up" matches the keyword bus.

**Related concept:** Totals · code section `h3`

## 6. How many sample rows are skipped altogether (other months plus invalid)?

_prediction · predict_

**Answer:** 2

**Explanation:** The February grocery run and the n/a amount.

**Common misreading:** The Gifts row is valid; it has no budget, but it is counted.

**Related concept:** Filtering · code section `h2`

## 7. The run stops with "Duplicate category in Budgets: Dining". What should you do?

_debugging · error_

- A) Keep one Dining row in Budgets
- B) Rename an expense
- C) Change CATEGORY_RULES
- D) Delete the Budget Report

**Answer:** A) Keep one Dining row in Budgets

**Explanation:** Two budgets for one category are ambiguous, so the run stops before writing.

**Common misreading:** The error is about Budgets, not about Expenses.

**Related concept:** Master data · code section `h4`

## 8. Why is summarizeSpending() given the month and time zone as parameters instead of calling new Date() itself?

_architecture · mc_

- A) It stays pure and testable: tests can pass any month
- B) new Date() is not allowed there
- C) It is faster
- D) Parameters are required for all functions

**Answer:** A) It stays pure and testable: tests can pass any month

**Explanation:** Tests.gs passes "2026-03" directly; the result never depends on when the test runs.

**Common misreading:** Hidden inputs like the current date make tests flaky.

**Related concept:** Pure functions · code section `h1`

## 9. Complete the rule so "Netflix" and "Spotify" are Subscriptions: Subscriptions: [____, "spotify"]

_modification · complete_

**Answer:** "netflix"

**Explanation:** Keywords are lower case because descriptions are lower-cased before matching.

**Common misreading:** "Netflix" with a capital N would never match.

**Related concept:** Keyword rules · code section `h3`

## 10. Where else could keyword rules plus a review list help you classify records?

_transfer · short_

**Answer:** Support emails by topic, bank transactions for bookkeeping, survey comments by theme, IT tickets by system, documents by type.

**Explanation:** Rules handle the common cases; the review list catches the rest.

**Common misreading:** The pattern is not specific to budgets.

**Related concept:** Pattern transfer · code section `h3`

**Self-assessment rubric:**

- Names a classification use
- Describes the keywords or rules
- Explains what happens to unmatched records

