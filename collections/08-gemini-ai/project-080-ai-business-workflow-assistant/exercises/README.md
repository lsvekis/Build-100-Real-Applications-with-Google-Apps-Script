# Project 80 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain the workflow.

**Instructions:** Run Triage new requests, read Requests, Review and Audit Log, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Needs human = true.
2. Read the Notes column.
3. Look at the Gmail tab.

<details><summary>Solution</summary>

2; REQ-4; 0.

**Why:** Triage queues; people decide.

</details>

## 2. An Account category (modify)

**Objective:** Change the allowed values.

**Instructions:** Add Account to FLOW.categories, before Other.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The schema's category enum includes Account.

**Hints:**

1. FLOW.categories.
2. Keep Other last.
3. The schema reads the list.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Feedback", "Other"],
```

with:

```javascript
"Feedback", "Account", "Other"],
```

**Why:** Configuration flows into the schema.

</details>

## 3. The review queue (build)

**Objective:** Help the reviewer.

**Instructions:** Add queueSummary(): after the sample triage it logs 4 pending: A-REQ-1, A-REQ-2, A-REQ-3, A-REQ-4.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 4 pending: A-REQ-1, A-REQ-2, A-REQ-3, A-REQ-4

**Hints:**

1. Decision is column F (index 5).
2. Only Pending.
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Appends one line to the Audit Log. */
```

with:

```javascript
/** Logs the actions that are waiting for a decision. */
function queueSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.reviewSheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => r[5] === "Pending").map(r => r[0]);
  const text = ids.length + " pending: " + ids.join(", ");
  console.log(text);
  return text;
}

/** Appends one line to the Audit Log. */
```

**Why:** The reviewer's to-do list.

</details>

## 4. Test the legal rule (test)

**Objective:** Protect a business rule.

**Instructions:** Add a test: My lawyer will call needs a person. Verify runs your tests on the real code and on a version without legal and lawyer.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. applyRules_(d("Normal", false), "My lawyer will call").
2. Check .needsHuman.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the model's reason is kept next to the rule"
```

with:

```javascript
    test_("a lawyer mention needs a person", () => {
      assertEqual_(applyRules_(d("Normal", false), "My lawyer will call").needsHuman, true);
    }),
    test_("the model's reason is kept next to the rule"
```

**Why:** Every rule deserves its own test.

</details>

## 5. No placeholders in drafts (extend)

**Objective:** Add a last safety check.

**Instructions:** In processDecisions(), refuse to draft an Approved reply whose body still contains [ ... ]: set Decision to Fix the placeholder, then set Approved again, and create no draft.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A reply with [Your name] is not drafted.

**Hints:**

1. Test r[4] with /\[[^\]\n]*\]/.
2. Check before createDraft().
3. Log it in the Audit Log too.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (decision !== "Approved" || String(r[6]).trim()) return;
```

with:

```javascript
    if (decision !== "Approved" || String(r[6]).trim()) return;
    if (/\[[^\]\n]*\]/.test(String(r[4]))) {
      review.getRange(i + 2, 6).setValue("Fix the placeholder, then set Approved again");
      audit_(ss, r[0], "Not drafted", "placeholder in the reply");
      return;
    }
```

**Why:** A second check at the last step catches what a busy reviewer missed.

</details>

## Debugging investigations

### Shipping is not a category

REQ-1 shows Failed this morning and has no review row; the others are queued.

**Expected:** REQ-1: Triaged

**Actual:** Failed: The answer for REQ-1 does not follow the schema: answer.category must be one of Order, Billing, Technical, Feedback, Other.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only REQ-1 failed
- The message lists the categories

**Hints:**

1. Read the answer's category.
2. Compare with FLOW.categories.
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model answered Shipping, which is not an allowed category; the schema refused it

Run again (here the prepared answer now fits). Failed requests are retried; their review row is created once.

**Prevention:** If a value keeps coming back, consider adding it to the list.

</details>

### A refund without a person

A refund request was answered with a friendly reply and nobody was asked to decide.

**Expected:** Needs a person: rule: mentions refund

**Actual:** Needs human: false; no note

**Symptoms:**

- REQ-3 mentions refund
- The model said no person was needed
- The rule did not fire

**Hints:**

1. Read NEEDS_PERSON slowly.
2. Does refunds match refund with \b?
3. Run the rule tests.

<details><summary>Cause and fix</summary>

The rule says refunds, and with word boundaries that does not match refund

A one-letter typo turned off a business rule; a test per rule catches it.

**Prevention:** Keep one test for every rule word.

</details>

### Two drafts for Nora

Nora's password reply appears twice in Gmail Drafts after decisions were processed.

**Expected:** Decisions: 1 draft(s) created, 1 rejected

**Actual:** Decisions: 2 draft(s) created, 1 rejected

**Symptoms:**

- A-REQ-9 already had Draft ID r-0042
- Its Decision was set to Approved again after an edit
- A second draft to nora.diaz@example.com exists

**Hints:**

1. Which column records a draft?
2. What does the first if check?
3. What should a row with a Draft ID do?

<details><summary>Cause and fix</summary>

The Draft ID check was removed, so a re-approved row is drafted again

Side effects need a record, checked first, even when people change their minds.

**Prevention:** Test a re-approved row that already has a draft.

</details>

## Experiments

1. **Reject instead** — Set A-REQ-0's Decision (Review F2) to Rejected. Predict: A-REQ-0 is set to Rejected. How many drafts are created? Expected: No draft; the row and the request are closed.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. How many Review rows are added? Expected: Four prompts wait in AI Exchange; nothing is queued yet.
3. **Missing deliveries are urgent** — Add not arrived to URGENT. Predict: "not arrived" is added to the URGENT words. What is REQ-1's priority? Expected: REQ-1 becomes High.
4. **One request fails** — Add a prepared 500 answer for REQ-2. Predict: Gemini answers 500 for REQ-2 every time. Is it queued for review? Expected: REQ-2 Failed; three review rows.
5. **Edit before approving** — Change A-REQ-0's Reply body (Review E2) to include 10:00 to 16:00. Predict: The reviewer adds opening times to the A-REQ-0 reply. What does the draft contain? Expected: The draft has the reviewer's text.
