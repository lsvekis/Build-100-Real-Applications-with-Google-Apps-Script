# Project 71 — Guided exercises

## 1. Read the classifier (understand)

**Objective:** Explain one run.

**Instructions:** Run Classify new messages, look at Messages, the Requests tab and Gemini.gs, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the Review rows.
2. Look at the request headers.
3. Which Apps Script service reads GEMINI_API_KEY?

<details><summary>Solution</summary>

1; 1; Script Properties.

**Why:** One batch, one review, no key in code.

</details>

## 2. Smaller batches (modify)

**Objective:** Control cost per request.

**Instructions:** Send at most 3 messages per run.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Classified 3 message(s) …

**Hints:**

1. CLASSIFY.batchSize.
2. The rest wait for the next run.
3. 3.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  batchSize: 20,
```

with:

```javascript
  batchSize: 3,
```

**Why:** Smaller prompts, more runs.

</details>

## 3. A category summary (build)

**Objective:** Count results.

**Instructions:** Add categorySummary(): after the sample run it logs Billing: 2, Technical: 2, Account: 1, Praise: 1, Other: 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Billing: 2, Technical: 2, Account: 1, Praise: 1, Other: 0

**Hints:**

1. readCategories() gives the names in order.
2. Category is column D (index 3).
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: clear rows marked Review
```

with:

```javascript
/** Logs how many messages have each category, in the order of the Categories sheet. */
function categorySummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const names = readCategories(ss.getSheetByName(CLASSIFY.categoriesSheet).getDataRange().getValues()).map(c => c.name);
  const rows = ss.getSheetByName(CLASSIFY.sheet).getDataRange().getValues().slice(1);
  const text = names.map(n => n + ": " + rows.filter(r => r[3] === n).length).join(", ");
  console.log(text);
  return text;
}

/** Menu: clear rows marked Review
```

**Why:** Counting is done by code, not by the AI.

</details>

## 4. Test the review rule (test)

**Objective:** Protect the threshold.

**Instructions:** Add a test: a result with confidence 0.5 gets the status Review. Verify runs your tests on the real code and on a version that never sends anything to review.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. matchResults([{ row: 2, id: "M-1" }], [{ id: "M-1", category: "Billing", confidence: 0.5, reason: "x" }]).
2. Check [0].status.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an unknown category breaks the schema"
```

with:

```javascript
    test_("low confidence goes to review", () => {
      assertEqual_(matchResults([{ row: 2, id: "M-1", text: "x" }], [{ id: "M-1", category: "Billing", confidence: 0.5, reason: "x" }])[0].status, "Review");
    }),
    test_("an unknown category breaks the schema"
```

**Why:** The review rule is the safety net; test it.

</details>

## 5. Say why (extend)

**Objective:** Explain a review.

**Instructions:** Low-confidence rows should say Review: low confidence (0.55) instead of just Review.

**Starting point:** the complete solution with the `sample` data

**Expected result:** G6 is Review: low confidence (0.55).

**Hints:**

1. Change the status line in matchResults().
2. Add the confidence in brackets.
3. Ready rows stay Ready.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    const status = r.confidence < CLASSIFY.reviewBelow ? "Review" : "Ready";
```

with:

```javascript
    const status = r.confidence < CLASSIFY.reviewBelow ? "Review: low confidence (" + r.confidence + ")" : "Ready";
```

**Why:** Reviewers work faster when they know why.

</details>

## Debugging investigations

### Sales is not a category

This morning the classifier stopped with a schema error and wrote nothing.

**Expected:** Classified 6 message(s): 5 ready, 1 to review (809 tokens, Gemini).

**Actual:** Error: The answer for classify 6 message(s) does not follow the schema: answer.results[4].category must be one of Billing, Technical, Account, Praise, Other.

**Symptoms:**

- The Requests tab shows a 200 answer
- Messages is unchanged
- The error names results[4].category

**Hints:**

1. Read the answer in the Requests tab.
2. Which category did the model use for M-105?
3. Is it in Categories?

<details><summary>Cause and fix</summary>

The model used Sales, which is not in Categories; the schema refused it so nothing wrong was written

When the model keeps suggesting a category, decide on purpose: add it to the list, or keep refusing it.

**Prevention:** Review the error log weekly; it shows where your categories no longer fit.

</details>

### Everything needs review

After a tidy-up, almost every message is marked Review, even ones with confidence 0.97.

**Expected:** 5 ready, 1 to review

**Actual:** Classified 6 message(s): 1 ready, 5 to review

**Symptoms:**

- M-104 (0.97) is Review
- M-105 (0.55) is Ready
- The answer itself is fine

**Hints:**

1. Compare the confidences with the statuses.
2. Look at the status line in matchResults().
3. Which way should the comparison go?

<details><summary>Cause and fix</summary>

The comparison is reversed: high confidence goes to review and low confidence is trusted

A reversed check is worse than none: the uncertain answers are trusted.

**Prevention:** Keep a test for the review rule (Exercise 4).

</details>

### The same messages, again and again

Three messages were checked yesterday, but today's run sent all six again and overwrote the checked labels.

**Expected:** Classified 3 message(s)

**Actual:** Classified 6 message(s): 5 ready, 1 to review

**Symptoms:**

- The request body contains M-101
- Token usage doubled
- Checked rows were rewritten

**Hints:**

1. Which rows does pendingMessages() return?
2. Look at the condition that skips rows.
3. What should a filled Category mean?

<details><summary>Cause and fix</summary>

pendingMessages() no longer skips rows that already have a category

Idempotency saves money and protects people's work.

**Prevention:** Keep the run-twice test (Tests tab, t3).

</details>

## Experiments

1. **A stricter reviewer** — Change CLASSIFY.reviewBelow to 0.9. Predict: reviewBelow becomes 0.9. How many messages go to review? Expected: M-105 (0.55) and M-106 (0.88) go to review.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What happens? Expected: No request; AI Exchange has one waiting prompt.
3. **Already classified** — Fill Category for all six messages. Predict: Every message already has a category. How many requests are sent? Expected: Nothing to classify: every message has a category.
4. **The model is busy** — Add a prepared 503 answer for this prompt. Predict: Gemini answers 503 every time. What is in Messages afterwards? Expected: Two requests (one retry), then an error; Messages unchanged.
5. **A new category** — Add Sales to Categories (A7: Sales, B7: Prices, quotes and orders). Predict: You add Sales: Prices, quotes and orders. Where does M-105 go? Expected: M-105 → Sales (0.9), all six Ready.
