# Project 73 — Guided exercises

## 1. Read the summaries (understand)

**Objective:** Explain one run.

**Instructions:** Run Summarize shared documents, read Documents and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Read the Status of row 2.
3. Which row is not shared?

<details><summary>Solution</summary>

2; Dana Roy; Supplier contract draft.

**Why:** Consent and checks in action.

</details>

## 2. Three key points (modify)

**Objective:** Tighten the schema.

**Instructions:** Allow at most 3 key points.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The request schema says maxItems 3 for keyPoints.

**Hints:**

1. SUMMARY.maxPoints.
2. The schema reads it.
3. 3.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxPoints: 5,
```

with:

```javascript
  maxPoints: 3,
```

**Why:** Both answers already fit.

</details>

## 3. Count the actions (build)

**Objective:** Read the results.

**Instructions:** Add actionItemCount(): after the sample run it logs 5 action item(s) in 2 document(s).

**Starting point:** the complete solution with the `sample` data

**Expected result:** 5 action item(s) in 2 document(s)

**Hints:**

1. Action items are column F (index 5).
2. One item per line.
3. split("\n").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: forget every fingerprint
```

with:

```javascript
/** Logs how many action items the summaries contain. */
function actionItemCount() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SUMMARY.sheet).getDataRange().getValues().slice(1);
  const withActions = rows.filter(r => String(r[5]).trim());
  const items = withActions.reduce((n, r) => n + String(r[5]).split("\n").length, 0);
  const text = items + " action item(s) in " + withActions.length + " document(s)";
  console.log(text);
  return text;
}

/** Menu: forget every fingerprint
```

**Why:** The sheet is the dashboard.

</details>

## 4. Test invented dates (test)

**Objective:** Protect the date check.

**Instructions:** Add a test: a due date of 2026-04-15 that is not in the text is removed. Verify runs your tests on the real code and on a version that only checks the date format.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. checkSummary(data([{ task: "x", owner: "", due: "2026-04-15" }]), text).
2. Check .actions[0].due.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("owner names match without letter case"
```

with:

```javascript
    test_("a date that is not in the text is removed", () => {
      assertEqual_(checkSummary(data([{ task: "x", owner: "", due: "2026-04-15" }]), text).actions[0].due, "");
    }),
    test_("owner names match without letter case"
```

**Why:** A well-formed date can still be invented.

</details>

## 5. Too short to summarize (extend)

**Objective:** Save requests.

**Instructions:** Skip documents with fewer than 40 words: Status Skipped: too short to summarize, no request. Add minWords: 40 to SUMMARY.

**Starting point:** the complete solution with the `larger` data

**Expected result:** Renewal notes are skipped.

**Hints:**

1. Count words with text.split(/\s+/).
2. Check before the fingerprint.
3. Count it like a not-shared row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const fingerprint = promptId_(text);
```

with:

```javascript
  if (text.split(/\s+/).length < SUMMARY.minWords) return { count: "notShared", write: [name, true, "", "", "", "", "Skipped: too short to summarize"] };
  const fingerprint = promptId_(text);
```

In `Code.gs` replace:

```javascript
  maxChars: 6000,
```

with:

```javascript
  maxChars: 6000,
  minWords: 40,
```

**Why:** A two-line note does not need a summary.

</details>

## Debugging investigations

### Seven key points

The meeting notes show Failed this morning, while the brief was summarized.

**Expected:** Meeting notes: Summarized

**Actual:** Failed: The answer for Team meeting notes — 12 March does not follow the schema: answer.keyPoints has more than 5 items.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only one row failed
- The message mentions keyPoints

**Hints:**

1. Count the key points in the answer.
2. What is maxPoints?
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model returned seven key points; the schema refused them, and that row kept its old values

Model answers vary: run again (here the prepared answer now fits). The schema made sure nothing oversized was written.

**Prevention:** Keep the schema strict and the limits in the prompt the same as in the schema.

</details>

### The contract was sent

After a change, the Requests tab shows a request for the supplier contract, although its box is not ticked.

**Expected:** Not shared: tick Share with AI to summarize

**Actual:** Failed: Address unavailable … (a request for the contract was made)

**Symptoms:**

- Three requests instead of two
- The contract row is not Not shared
- Confidential text is in a request body

**Hints:**

1. What value does an unticked checkbox have?
2. Look at the first line of summarizeRow_().
3. Only true should mean yes.

<details><summary>Cause and fix</summary>

The consent check only refuses the text No, so an unticked box (false) counts as consent

Consent must be an explicit yes; anything else is no.

**Prevention:** Keep the request-count test (Tests tab, t1).

</details>

### Summaries every day

Token use is high: every run summarizes every shared document again, even ones nobody touched.

**Expected:** 1 unchanged

**Actual:** Summarized 4 document(s), 0 unchanged

**Symptoms:**

- The meeting notes are sent again
- Fingerprints are stored correctly
- Nothing in the documents changed

**Hints:**

1. Where is the fingerprint written?
2. Where is it read?
3. Count the columns from 0.

<details><summary>Cause and fix</summary>

The comparison reads column H (Status) instead of column G (Fingerprint)

An off-by-one column turns a cache into a cost.

**Prevention:** Keep the run-twice test (Tests tab, t2).

</details>

## Experiments

1. **Take back consent** — Untick Share with AI for the meeting notes (C2). Predict: The meeting notes are unticked. How many requests are sent? Expected: Only the brief is sent.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What does AI Exchange hold? Expected: Two rows wait in AI Exchange; no request.
3. **Send less** — Change SUMMARY.maxChars to 200. Predict: maxChars becomes 200. What does the meeting row's Status add? Expected: Status mentions the first 200 characters.
4. **One document fails** — Add a prepared 503 answer for the meeting notes. Predict: Gemini answers 503 for the meeting notes only. What happens to the brief? Expected: Meeting: Failed; brief: Summarized; 1 failed.
5. **A changed document** — Clear the meeting notes' Fingerprint (G2). Predict: The meeting notes' fingerprint is cleared. How many documents are summarized now? Expected: Meeting, brief, handbook and renewal notes are summarized.
