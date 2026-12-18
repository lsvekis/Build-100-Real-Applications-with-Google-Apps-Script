# Project 93 — Guided exercises

## 1. Read the index (understand)

**Objective:** Explain what the assistant can use.

**Instructions:** Open Index and ask two questions in the simulated sidebar, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the sources under the answer.
2. Watch the Requests tab.
3. Read the Flag column.

<details><summary>Solution</summary>

HR-1; 0; IT-3.

**Why:** Approved, unflagged passages only.

</details>

## 2. A friendlier not-found answer (modify)

**Objective:** Change the honest answer.

**Instructions:** Change ASSIST.notFound to: That is not in the approved documents yet. Please ask the HR or IT desk.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The football question gets the new text.

**Hints:**

1. ASSIST.notFound.
2. One string.
3. reviewAnswer_ uses it too.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  notFound: "I could not find this in the approved documents.",
```

with:

```javascript
  notFound: "That is not in the approved documents yet. Please ask the HR or IT desk.",
```

**Why:** Tell people where to go next.

</details>

## 3. What do people ask? (build)

**Objective:** Use the log.

**Instructions:** Add questionStats(): with the sample log it logs 4 question(s): 2 answered, 1 to check, 1 not found

**Starting point:** the complete solution with the `sample` data

**Expected result:** 4 question(s): 2 answered, 1 to check, 1 not found

**Hints:**

1. Read Questions Log.
2. Status is column D (index 3).
3. Count each status.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs how the questions in the log were answered. */
function questionStats() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ASSIST.logSheet).getDataRange().getValues().slice(1);
  const n = s => rows.filter(r => r[3] === s).length;
  const text = rows.length + " question(s): " + n("Answered") + " answered, " + n("Check") + " to check, " + n("Not found") + " not found";
  console.log(text);
  return text;
}

function onOpen() {
```

**Why:** Not found questions show which documents to write next.

</details>

## 4. Test the flag filter (test)

**Objective:** Protect against injected passages.

**Instructions:** Add a test: a flagged passage that matches the question is not returned by topPassages_(). Verify runs your tests on the real code and on a version without the flag filter.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. Use P("IT-3", "Notes", "password", "Left out").
2. topPassages_("password", [that passage]).
3. Expect [].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a question with no matching word finds nothing"
```

with:

```javascript
    test_("a flagged passage is never returned", () => {
      assertEqual_(topPassages_("password", [P("IT-3", "Notes", "password", "Left out")]), []);
    }),
    test_("a question with no matching word finds nothing"
```

**Why:** Safety rules need tests most.

</details>

## 5. Ask one collection (extend)

**Objective:** Narrow the search.

**Instructions:** Give ask() a second parameter, code (for example IT), and use only passages whose ID starts with that code and a hyphen. Without a code, use all passages.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The vacation question asked in IT is Not found, with no request.

**Hints:**

1. Filter passages before answer_().
2. String(p.id).indexOf(code + "-") === 0.
3. Keep the default.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function ask(question) {
```

with:

```javascript
function ask(question, code) {
```

In `Code.gs` replace:

```javascript
    result = answer_(q, passages);
```

with:

```javascript
    result = answer_(q, passages.filter(p => !code || String(p.id).indexOf(code + "-") === 0));
```

**Why:** A narrower question is a cheaper, clearer question.

</details>

## Debugging investigations

### HR-9 does not exist

The vacation question shows The assistant could not answer this morning.

**Expected:** Answered, citing HR-1

**Actual:** The assistant could not answer: The answer for the question does not follow the schema: answer.citations[0] must be one of HR-1, HR-2.

**Symptoms:**

- The Requests tab shows a 200 answer
- The answer text looks right
- The message names HR-9

**Hints:**

1. Which IDs were sent?
2. Read answerSchema().
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model cited HR-9, which was not among the passages sent, so the schema refused the answer

Ask again (here the prepared answer now fits). A citation outside the passages sent is never shown.

**Prevention:** Keep citations in an enum of the IDs you sent.

</details>

### The bonus policy is still answered

Drafts was unapproved last week and the index rebuilt, but the Index still holds the draft bonus passage.

**Expected:** Index without DR-1 (6 rows)

**Actual:** DR-1 is still in row 7

**Symptoms:**

- Drafts says No
- The log says 5 passages
- Row 7 is DR-1

**Hints:**

1. How many rows does the rebuild write?
2. What happens to rows below them?
3. What should happen before writing?

<details><summary>Cause and fix</summary>

The index is no longer cleared, so rows below the new passages stay

A rebuild must remove what it did not write.

**Prevention:** Test a rebuild after a collection is unapproved.

</details>

### 14 days of carry-over

The assistant said staff can carry over 14 days, citing the Leave passage, and marked it Answered.

**Expected:** Check: 14 is not in the cited passages

**Actual:** Answered

**Symptoms:**

- The Leave passage says up to 5 days
- 14 days appears in the Travel passage
- Only HR-1 is cited

**Hints:**

1. Which text is the number checked against?
2. Which passages were sent?
3. Which one is cited?

<details><summary>Cause and fix</summary>

Numbers are checked against every passage sent, not only the cited ones, so 14 from Travel passes

Check an answer against the sources it claims, not against everything you sent.

**Prevention:** Test an answer whose number is in another passage.

</details>

## Experiments

1. **Approve Drafts** — Set Collections D4 (Drafts) to Yes. Predict: Drafts is approved and the index rebuilt. How many passages does the Index hold? Expected: The bonus passage DR-1 is indexed.
2. **Longer questions only** — Set ASSIST.minChars to 30. Predict: minChars is 30. What happens to "How long must a password be?" (28 characters)? Expected: The question is refused before anything is searched.
3. **No citation** — Add a prepared answer with no citations. Predict: The answer to the vacation question cites nothing. What is the status? Expected: The answer is shown with a note to check it.
4. **Gemini is busy** — Add a prepared 503 answer for the vacation question. Predict: Gemini answers 503 twice. What does the sidebar show? Expected: Failed after one retry; the question is logged as Failed.
5. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What status does the vacation question get? Expected: The prompt waits in AI Exchange.
