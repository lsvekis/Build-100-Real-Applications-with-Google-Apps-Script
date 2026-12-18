# Project 100 — Guided exercises

## 1. Read the capstone (understand)

**Objective:** Explain its main decisions.

**Instructions:** Run the application, read CAPSTONE.md and the highlights, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at Claims to decide.
2. Read the Security review in CAPSTONE.md.
3. Read submitClaim().

<details><summary>Solution</summary>

2 (C-1 and C-2); Policy; a key.

**Why:** Configuration, idempotency and separation of duties.

</details>

## 2. A kinder rejection message (modify)

**Objective:** Change a server message.

**Instructions:** Make the message for a rejection without a note say: Add a note so the employee knows why (at least 5 characters).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Rejecting without a note shows the new message.

**Hints:**

1. Find Explain a rejection.
2. It is in decide().
3. Keep CLAIMS.minNote in the message.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Explain a rejection in the note (at least "
```

with:

```javascript
"Add a note so the employee knows why (at least "
```

**Why:** Server messages are shown in the page as they are.

</details>

## 3. Totals by status (build)

**Objective:** Report from the data.

**Instructions:** Add claimTotals(): on the sample it logs Submitted 3 (582.00), Approved 1 (85.00), Rejected 1 (22.00)

**Starting point:** the complete solution with the `sample` data

**Expected result:** Submitted 3 (582.00), Approved 1 (85.00), Rejected 1 (22.00)

**Hints:**

1. Use claimRows_().
2. Count and add Amount by Status.
3. toFixed(2) for money.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function isApprover_(email, approvers) {
```

with:

```javascript
/** Logs how many claims, and how much money, each status holds. */
function claimTotals() {
  const by = {};
  claimRows_().forEach(r => {
    const s = String(r[CL.status]);
    by[s] = by[s] || { n: 0, sum: 0 };
    by[s].n++;
    by[s].sum += Number(r[CL.amount]);
  });
  const text = ["Submitted", "Approved", "Rejected"].map(s => s + " " + (by[s] ? by[s].n : 0) + " (" + (by[s] ? by[s].sum : 0).toFixed(2) + ")").join(", ");
  console.log(text);
  return text;
}

function isApprover_(email, approvers) {
```

**Why:** A small report tells finance what is waiting.

</details>

## 4. Test the receipt link (test)

**Objective:** Protect a security rule.

**Instructions:** Add a test: a Meals claim of 30 with the receipt http://example.com/r.pdf is refused. Verify runs your tests on the real code and on a version that accepts http:// links.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 11 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the receipt test.
2. Use an http:// link.
3. Expect the same problem.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a zero amount is refused"
```

with:

```javascript
    test_("an http receipt link is refused", () => {
      assertEqual_(claimProblems_(claim({ amount: 30, receipt: "http://example.com/r.pdf" }), policy, today), ["a receipt link (https://…) is needed over 25.00"]);
    }),
    test_("a zero amount is refused"
```

**Why:** Each security rule needs a test that fails when the rule is weakened.

</details>

## 5. Refuse copies (extend)

**Objective:** Add a server-side rule.

**Instructions:** In submitClaim, after the key check, refuse a claim with the same employee, date, category and amount as one that is not Rejected: This looks like a copy of C-4. Change the claim or contact finance.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Your Training 300.00 on 2026-03-09 is refused as a copy of C-4; 250.00 is submitted.

**Hints:**

1. Use rows inside the lock.
2. Compare dayKey_(r[CL.spentOn]) with claim.spentOn.
3. Skip Rejected claims.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };
```

with:

```javascript
    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };
    const copy = rows.find(r => String(r[CL.employee]).toLowerCase() === me_() && dayKey_(r[CL.spentOn]) === claim.spentOn && r[CL.category] === claim.category && Number(r[CL.amount]) === claim.amount && r[CL.status] !== "Rejected");
    if (copy) throw new Error("This looks like a copy of " + copy[CL.id] + ". Change the claim or contact finance.");
```

**Why:** The key stops retries of one form; this rule stops the same expense being entered twice in two forms.

</details>

## Debugging investigations

### The claims page will not open

After finance edited the Policy sheet, the page shows an error instead of the claims.

**Expected:** My claims and the queue

**Actual:** Policy row 3 (Meals) needs numbers in Limit and Receipt over.

**Symptoms:**

- Every user sees the same message
- The message names row 3
- Nothing was written

**Hints:**

1. Open the Policy sheet.
2. Read row 3.
3. What does Number("sixty") give?

<details><summary>Cause and fix</summary>

The Meals limit is the word sixty, not a number, so readPolicy_ stops

Type 60 in Policy B3. Stopping with the row named is better than silently allowing any Meals amount.

**Prevention:** Use data validation (number greater than 0) on the Limit column.

</details>

### An approver approved their own claim

The audit shows C-4 approved by learner@example.com, who also submitted it.

**Expected:** Deciding your own claim is refused

**Actual:** C-4 is Approved by its own author

**Symptoms:**

- Employee and Reviewer are the same email
- The Audit Log has Submit and Decide by the same person
- No error was shown

**Hints:**

1. Approve C-4.
2. Which checks does decide() run?
3. Which one is missing?

<details><summary>Cause and fix</summary>

decide() no longer compares the claim's employee with the approver

Restore the check, set C-4 back to Submitted and ask another approver to review it.

**Prevention:** Keep a test that approving your own claim is refused.

</details>

### One claim, two rows

Ana's train ticket appears twice after her connection dropped and she clicked Submit again.

**Expected:** The same form gives one claim

**Actual:** Two claims with the same Key

**Symptoms:**

- Both rows have the same Key
- Two Submit rows in the Audit Log
- Finance nearly paid twice

**Hints:**

1. Submit the same form twice.
2. What should happen to a known key?
3. Is that line still there?

<details><summary>Cause and fix</summary>

submitClaim no longer returns the existing claim for a known key

The key is the record that this form was already received. Restore the check and reject the duplicate row.

**Prevention:** Keep a test that submits the same form twice.

</details>

## Experiments

1. **Raise the Meals limit** — Set Policy B3 to 100. Predict: Finance raises the Meals limit to 100. What happens to a Meals claim of 75.00 with a receipt? Expected: The same claim is now within the rules.
2. **Not an approver** — Clear Approvers A2. Predict: You are removed from Approvers. What happens when you approve C-1? Expected: The server refuses; nothing is written.
3. **A receipt for every Travel claim** — Set Policy C2 to 0. Predict: Travel's Receipt over becomes 0. Can you claim a 40.00 taxi without a receipt? Expected: Refused until a receipt link is added.
4. **Claims within a week** — Set CLAIMS.maxAgeDays to 7. Predict: maxAgeDays becomes 7. Can you claim something from 2 March (14 days ago)? Expected: Refused with the new limit in the message.
5. **Someone else's claim** — Set Claims C5 to sam@riverside.example. Predict: C-4's Employee is changed to sam@riverside.example. Can you approve C-4 now? Expected: Approved; the draft goes to Sam.
