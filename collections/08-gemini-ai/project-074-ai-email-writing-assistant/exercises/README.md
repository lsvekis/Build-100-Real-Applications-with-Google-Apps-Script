# Project 74 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what happened.

**Instructions:** Run Write email text, read Email Requests, the Requests tab and the Gmail tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Which Status starts with Check?
3. Look at the Gmail tab's sent list.

<details><summary>Solution</summary>

3; E-103; 0.

**Why:** Writing text never sends anything.

</details>

## 2. Shorter subjects (modify)

**Objective:** Tighten the schema.

**Instructions:** Allow at most 60 characters in a subject.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The request schema says maxLength 60 for subject.

**Hints:**

1. EMAIL.maxSubject.
2. The schema reads it.
3. 60.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxSubject: 78,
```

with:

```javascript
  maxSubject: 60,
```

**Why:** All three subjects already fit.

</details>

## 3. The review queue (build)

**Objective:** Help the reviewer.

**Instructions:** Add reviewQueue(): after the sample run it logs 3 email(s) to review: E-101, E-102, E-103 (Ready for review or Check: rows).

**Starting point:** the complete solution with the `sample` data

**Expected result:** 3 email(s) to review: E-101, E-102, E-103

**Hints:**

1. Status is column I (index 8).
2. indexOf("Check:") === 0.
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: create one Gmail draft
```

with:

```javascript
/** Logs the IDs of the emails a person still has to read. */
function reviewQueue() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EMAIL.sheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => r[8] === "Ready for review" || String(r[8]).indexOf("Check:") === 0).map(r => r[0]);
  const text = ids.length + " email(s) to review: " + ids.join(", ");
  console.log(text);
  return text;
}

/** Menu: create one Gmail draft
```

**Why:** The sheet is the review list.

</details>

## 4. Test the link check (test)

**Objective:** Protect the most important check.

**Instructions:** Add a test: a link that is not in the request is reported. Verify runs your tests on the real code and on a version that only reports links that do not start with http.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. checkEmail(email("Hello", "See https://other.example.com/x."), source).
2. The trailing full stop is removed.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a new address is not a valid To"
```

with:

```javascript
    test_("a link that is not in the request is reported", () => {
      assertEqual_(checkEmail(email("Hello", "See https://other.example.com/x."), source), ["link not in the request: https://other.example.com/x"]);
    }),
    test_("a new address is not a valid To"
```

**Why:** A wrong payment link is the costliest mistake an email can make.

</details>

## 5. A name is required (extend)

**Objective:** Refuse incomplete requests early.

**Instructions:** Fail rows with an empty Name before any request: Status Failed: Name is empty.

**Starting point:** the complete solution with the `larger` data

**Expected result:** E-110 fails; two requests instead of three.

**Hints:**

1. name is already read in writeRow_().
2. Check it after Purpose.
3. Return count failed with empty Subject and Body.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!purpose) return { count: "failed", write: ["", "", "Failed: Purpose is empty"] };
```

with:

```javascript
  if (!purpose) return { count: "failed", write: ["", "", "Failed: Purpose is empty"] };
  if (!name) return { count: "failed", write: ["", "", "Failed: Name is empty"] };
```

**Why:** A greeting without a name is a sign the request is incomplete.

</details>

## Debugging investigations

### A subject that is too long

E-101 shows Failed this morning, while E-102 and E-103 were written.

**Expected:** E-101: Ready for review

**Actual:** Failed: The answer for E-101 does not follow the schema: answer.subject is longer than 78 characters.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only one row failed
- The message mentions subject

**Hints:**

1. Count the subject's characters.
2. What is maxSubject?
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model wrote a 98-character subject; the schema refused it and nothing was written

Model answers vary: run again (here the prepared answer now fits). Failed rows get new text on the next run.

**Prevention:** Keep limits in the schema and state them in the instructions too.

</details>

### An email was sent

After a change, Create Gmail drafts reports a failure for E-105, but Lee Wong says she already received the email.

**Expected:** Draft created; nothing sent

**Actual:** Draft not created: draft.getId is not a function … (and 1 message sent, simulated)

**Symptoms:**

- The Gmail tab shows a simulated sent message
- No draft exists
- The Status says Draft not created

**Hints:**

1. Which GmailApp method is called?
2. What does it return?
3. What would a retry have done?

<details><summary>Cause and fix</summary>

sendEmail() sends at once and returns no draft, so the error came after the email had already gone

An error after a side effect does not mean nothing happened. That is why the script never retries a draft or a send on its own.

**Prevention:** Only call createDraft(); review sends in Gmail.

</details>

### Two drafts for Lee

Lee Wong's welcome email appears twice in Gmail Drafts after Create Gmail drafts ran again.

**Expected:** Created 1 Gmail draft(s), 1 already created

**Actual:** Created 2 Gmail draft(s), 0 already created

**Symptoms:**

- E-105 already had Draft ID r-0042
- A second draft to lee.wong@example.com exists
- Its Draft ID changed

**Hints:**

1. Which column records a draft?
2. Where is it read?
3. What should happen when it is filled?

<details><summary>Cause and fix</summary>

The Draft ID check was removed, so every Approved row is drafted on every run

A side effect needs a record that it happened, checked before it happens again.

**Prevention:** Write the ID right after the side effect and check it first.

</details>

## Experiments

1. **Approve another email** — Put the E-101 email into Subject and Body and set its Status to Approved. Predict: E-101 is written and approved. How many drafts does Create Gmail drafts make? Expected: Drafts for Maria Lopez and Lee Wong.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What does AI Exchange hold? Expected: Three prompts wait in AI Exchange; none contains an address.
3. **Already drafted** — Type r-0050 in E-105's Draft ID (J6). Predict: E-105 already has a Draft ID. How many drafts are created? Expected: No new draft; 1 already created.
4. **Gemini is overloaded** — Add a prepared 503 answer for E-101. Predict: Gemini answers 503 for E-101 every time. How many requests are made in total? Expected: E-101 is tried twice and fails; the others are written.
5. **Shorter emails** — Change EMAIL.maxBody to 300. Predict: maxBody becomes 300. What happens to E-102's 431-character body? Expected: E-102: Failed: … answer.body is longer than 300 characters.
