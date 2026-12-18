# Project 72 — Guided exercises

## 1. Read the insights (understand)

**Objective:** Explain one run.

**Instructions:** Run Generate insights, look at Facts, Insights and the request body in the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the rows in Facts.
2. Which insight is not Supported?
3. Search the request body for a single sales row.

<details><summary>Solution</summary>

7; 5; no.

**Why:** Facts only, checked claims.

</details>

## 2. Shorter titles (modify)

**Objective:** Tighten the schema.

**Instructions:** Limit insight titles to 40 characters.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The request schema says maxLength 40 for title.

**Hints:**

1. insightSchema().
2. title: { type: "string", maxLength: … }.
3. 40.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
            title: { type: "string", maxLength: 60 },
```

with:

```javascript
            title: { type: "string", maxLength: 40 },
```

**Why:** The schema travels with the request.

</details>

## 3. An insight summary (build)

**Objective:** Count statuses.

**Instructions:** Add insightSummary(): after the sample run it logs Supported: 4, Check: 1, Rejected: 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Supported: 4, Check: 1, Rejected: 0

**Hints:**

1. Status is column F (index 5).
2. Statuses start with a word.
3. indexOf(word) === 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: forget the last facts
```

with:

```javascript
/** Logs how many insights are Supported, to Check and Rejected. */
function insightSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INSIGHTS.insightsSheet).getDataRange().getValues().slice(1);
  const count = (word) => rows.filter(r => String(r[5]).indexOf(word) === 0).length;
  const text = "Supported: " + count("Supported") + ", Check: " + count("Check") + ", Rejected: " + count("Rejected");
  console.log(text);
  return text;
}

/** Menu: forget the last facts
```

**Why:** A quick health check of the draft.

</details>

## 4. Test thousands separators (test)

**Objective:** Protect numbersIn().

**Instructions:** Add a test: numbersIn("18,450 and 2.5") gives ["18450", "2.5"]. Verify runs your tests on the real code and on a version that keeps the commas.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(numbersIn(…), […]).
2. Strings, not numbers.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an unknown fact is rejected"
```

with:

```javascript
    test_("thousands separators are removed", () => {
      assertEqual_(numbersIn("18,450 and 2.5"), ["18450", "2.5"]);
    }),
    test_("an unknown fact is rejected"
```

**Why:** Generated text often writes 18,450 while the facts say 18450.

</details>

## 5. Accept rounding (extend)

**Objective:** Relax the number check on purpose.

**Instructions:** Accept a whole number in the text when a cited number rounds to it (65 for 65.3), so insight 5 becomes Supported.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 5 supported, 0 to check.

**Hints:**

1. Make a list of the cited numbers rounded with Math.round().
2. A text number is fine if it is in either list.
3. Change only checkInsight().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0);
```

with:

```javascript
  const rounded = source.map(n => String(Math.round(Number(n))));
  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0 && rounded.indexOf(n) < 0);
```

**Why:** Decide deliberately how strict the check should be.

</details>

## Debugging investigations

### TBC

The monthly insights failed this morning; nobody can see what is wrong with the AI.

**Expected:** Wrote 5 insight(s) from 7 facts: 4 supported, 1 to check (561 tokens, Gemini).

**Actual:** Error: Sales row 8: Revenue is not a number. Fix the data before asking for insights.

**Symptoms:**

- No request in the Requests tab
- No Facts sheet
- The message names row 8

**Hints:**

1. Was Gemini even called?
2. Open Sales row 8.
3. What should Revenue contain?

<details><summary>Cause and fix</summary>

Row 8's Revenue is the text TBC, so the script refuses to calculate facts

The AI was never the problem: validation stopped bad data at the door.

**Prevention:** Add data validation (Project 04) to the Revenue column.

</details>

### Everything needs checking

After a refactor, every insight says Check, even 'Revenue rose 14.1% … reaching 14600'.

**Expected:** 4 supported, 1 to check

**Actual:** Wrote 5 insight(s) from 7 facts: 0 supported, 5 to check

**Symptoms:**

- Insight 1 says Check: 14.1, 14600 not found
- The Facts sheet is right
- The answer is the same as before

**Hints:**

1. Which text is searched for numbers?
2. Look at how source is built.
3. Where do the numbers live in a fact?

<details><summary>Cause and fix</summary>

The evidence text is built from the fact labels only, so the values with the numbers are missing

A checker that flags everything is ignored as quickly as one that flags nothing.

**Prevention:** Keep a test with a supported insight (Tests.gs).

</details>

### April is missing

April's sales were added, but the Insights sheet still talks about March.

**Expected:** Wrote 3 insight(s) from 7 facts

**Actual:** Insights are up to date: the facts have not changed since the last run.

**Symptoms:**

- Facts shows 2026-04
- No request was sent
- Insights still mention March as the newest month

**Hints:**

1. Compare Facts with Insights.
2. When does the script skip the request?
3. What should the fingerprint be compared with?

<details><summary>Cause and fix</summary>

factsUnchanged_() only checks that a fingerprint exists, not that it matches the new facts

A cache must be invalidated when its inputs change.

**Prevention:** Keep the larger-data test (Tests tab, t5).

</details>

## Experiments

1. **Fewer insights** — Change INSIGHTS.maxInsights to 3. Predict: maxInsights becomes 3 but the answer has 5. What happens? Expected: Error: … answer.insights has more than 3 items.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What happens? Expected: No request; AI Exchange waits; Facts are written.
3. **A missing number** — Clear Sales!E8. Predict: Sales!E8 is cleared. What happens? Expected: Sales row 8: Revenue is not a number. Fix the data before asking for insights.
4. **Rate limited** — Add a prepared 429 answer. Predict: Gemini answers 429 twice. What is in the spreadsheet afterwards? Expected: Two requests, then an error; Facts exists, Insights does not.
5. **A made-up fact** — Add a prepared answer whose first insight cites F9. Predict: One insight cites F9, which does not exist. Its status? Expected: Row 1: Rejected: cites unknown fact F9.
