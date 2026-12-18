# Project 99 — Guided exercises

## 1. Read the desk (understand)

**Objective:** Explain each part.

**Instructions:** Run the application, analyze F-1, F-2 and F-4, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the status line.
2. Watch the Requests tab for F-4.
3. Read the Reviewers sheet.

<details><summary>Solution</summary>

Check; 0; Reviewers.

**Why:** Schema, policy, reviewers and the audit.

</details>

## 2. A clearer refusal (modify)

**Objective:** Change a message.

**Instructions:** Make the non-reviewer message say: Only reviewers can approve replies. Ask the support lead to add you.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Non-reviewers see the new message.

**Hints:**

1. Find Only reviewers.
2. It is in approve().
3. One string.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
Only reviewers can approve replies. Ask an owner to add you to the Reviewers sheet.
```

with:

```javascript
Only reviewers can approve replies. Ask the support lead to add you.
```

**Why:** Errors from the server are shown in the page as they are.

</details>

## 3. Summarise the audit (build)

**Objective:** Use the Audit Log.

**Instructions:** Add auditSummary(): on the sample it logs Audit: 1 analyze, 1 approve

**Starting point:** the complete solution with the `sample` data

**Expected result:** Audit: 1 analyze, 1 approve

**Hints:**

1. Read Audit Log.
2. Action is column C (index 2).
3. Count Analyze and Approve.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function isReviewer_(email, reviewers) {
```

with:

```javascript
/** Logs how many analyses and approvals the Audit Log holds. */
function auditSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DESK.auditSheet).getDataRange().getValues().slice(1);
  const n = (a) => rows.filter(r => r[2] === a).length;
  const text = "Audit: " + n("Analyze") + " analyze, " + n("Approve") + " approve";
  console.log(text);
  return text;
}

function isReviewer_(email, reviewers) {
```

**Why:** The audit answers who did what, and how often.

</details>

## 4. Test dotted phone numbers (test)

**Objective:** Protect the privacy rule.

**Instructions:** Add a test: a reply with 416.555.0199 is refused. Verify runs your tests on the real code and on a version whose pattern only allows spaces and hyphens.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 10 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the phone test.
2. Use dots.
3. Expect the same problem.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("reviewers are matched without case"
```

with:

```javascript
    test_("a dotted phone number is refused", () => {
      assertEqual_(replyProblems_("Call 416.555.0199.", []), ["the reply contains an email address or phone number"]);
    }),
    test_("reviewers are matched without case"
```

**Why:** Privacy rules need tests for each way people write numbers.

</details>

## 5. Greet the customer (extend)

**Objective:** Add a server-side rule.

**Instructions:** Before approving, require the reply to contain the customer's first name (skip Unknown customers).

**Starting point:** the complete solution with the `sample` data

**Expected result:** A reply to Ben without Ben is refused; R4 is approved.

**Hints:**

1. Read the item with findItem_(id).
2. First name: split(" ")[0].
3. Throw The reply should greet Ben.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (problems.length) throw new Error("Not approved: " + problems.join("; ") + ".");
```

with:

```javascript
  if (problems.length) throw new Error("Not approved: " + problems.join("; ") + ".");
  const first = String(findItem_(id).row[FB.customer]).split(" ")[0];
  if (first && first !== "Unknown" && text.indexOf(first) < 0) throw new Error("The reply should greet " + first + ".");
```

**Why:** House style can be a rule too, checked where it cannot be skipped.

</details>

## Debugging investigations

### F-1 failed

Analyzing F-1 shows Failed with a message about the schema.

**Expected:** F-1: Needs review

**Actual:** Failed: The answer for feedback F-1 does not follow the schema: answer.category must be one of Billing, Delivery, Product, Account, Other.

**Symptoms:**

- The Requests tab shows a 200 answer
- The message names Shipping
- Nothing but the status was written

**Hints:**

1. Analyze F-1 and read the status.
2. Read triageSchema().
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model answered with Shipping, which is not one of the categories, so the schema refused it

Analyze again (here the prepared answer now fits). Failed items are retried; values outside the lists never reach the sheet.

**Prevention:** Keep lists in the schema and show the reason when an answer breaks it.

</details>

### A refund was approved

A reply promising a refund was approved yesterday, although refund is banned in the Policy sheet.

**Expected:** Approving a refund reply is refused

**Actual:** F-2 is Approved with a refund promise

**Symptoms:**

- The draft was marked Check
- The reviewer kept the refund sentence
- Approved by shows the reviewer

**Hints:**

1. Try approving F-2 with the draft.
2. Which checks does approve() run?
3. Which one is missing?

<details><summary>Cause and fix</summary>

approve() no longer runs the policy check on the edited reply

Every rule that matters runs on the server at the moment of the decision, not only on the AI draft. Contact the customer about the wrong promise.

**Prevention:** Test approval with a reply that breaks the policy.

</details>

### A reviewed item failed

Ben's F-4 was ready for review, but after someone opened it again it shows Failed and a new request appears.

**Expected:** F-4: Needs review, no request

**Actual:** F-4: Failed, one request

**Symptoms:**

- F-4 had a stored result
- The Requests tab shows a request for F-4
- The Audit Log has a new Analyze row

**Hints:**

1. Analyze F-4 and watch the Requests tab.
2. What should analyze() do with a Needs review item?
3. Is that check still there?

<details><summary>Cause and fix</summary>

analyze() no longer returns stored results, so every click sends a request and overwrites the status

The status is the record of what is done. Read it before doing work again. Restore F-4's status from the Audit Log.

**Prevention:** Test that a second analysis sends nothing.

</details>

## Experiments

1. **Allow refunds** — Set Policy A2 to Allowed. Predict: The refund row in Policy is changed from Banned to Allowed. What is F-2's status after analysis? Expected: The same draft passes the policy.
2. **Not a reviewer** — Clear Reviewers A2. Predict: You are removed from Reviewers. What happens when you approve F-4? Expected: The server refuses; nothing is written.
3. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What does analyzing F-1 show? Expected: The prompt waits in AI Exchange; analyze again after pasting.
4. **Gemini is busy** — Add a prepared 503 answer for F-1. Predict: Gemini answers 503 twice for F-1. What is its status? Expected: One retry, then Failed; the audit records it.
5. **Longer replies only** — Set DESK.minReply to 200. Predict: minReply becomes 200. Can F-4's 150-character reply be approved? Expected: Refused before anything is written.
