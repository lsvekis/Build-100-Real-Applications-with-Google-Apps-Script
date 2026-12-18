# Project 82 — Guided exercises

## 1. Read the decisions (understand)

**Objective:** Explain one run.

**Instructions:** Run Process decisions, read Requests, Budget and the Audit Log, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count Approved in Status.
2. Look for On hold.
3. Read Budget C2.

<details><summary>Solution</summary>

1; PR-1004; 9,700.

**Why:** Status, budget and log agree.

</details>

## 2. Remind at 7:00 (modify)

**Objective:** Change a setting.

**Instructions:** Change reminderHour so the daily trigger runs at about 7:00, then run Install daily reminders.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A trigger every 1 day at about 07:00.

**Hints:**

1. PURCHASE.reminderHour.
2. atHour() reads it.
3. Only one trigger is installed.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  reminderHour: 8,
```

with:

```javascript
  reminderHour: 7,
```

**Why:** Settings in one object are easy to find.

</details>

## 3. A budget report (build)

**Objective:** Show what is left.

**Instructions:** Add budgetReport(): it logs MKT $1,800.00 left · OPS $15,500.00 left · IT $1,000.00 left

**Starting point:** the complete solution with the `sample` data

**Expected result:** MKT $1,800.00 left · OPS $15,500.00 left · IT $1,000.00 left

**Hints:**

1. readBudget_() has centers, total and committed.
2. money_() formats.
3. join(" · ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Appends one line to the Audit Log. */
```

with:

```javascript
/** Logs what each cost center has left. */
function budgetReport() {
  const b = readBudget_(SpreadsheetApp.getActiveSpreadsheet());
  const text = b.centers.map(c => c + " " + money_(b.total[c] - b.committed[c]) + " left").join(" · ");
  console.log(text);
  return text;
}

/** Appends one line to the Audit Log. */
```

**Why:** Reuse the same reader the workflow uses.

</details>

## 4. Test a rejection (test)

**Objective:** Protect the rejected path.

**Instructions:** Add a test: decide_("rejected", …) gives the status Rejected. Verify runs your tests on the real code and on a version that only recognizes reject.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. decide_("rejected", req(100), budget()).status.
2. Compare with "Rejected".
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an unclear decision asks for Approved or Rejected"
```

with:

```javascript
    test_("a rejection is rejected", () => {
      assertEqual_(decide_("rejected", req(100), budget()).status, "Rejected");
    }),
    test_("an unclear decision asks for Approved or Rejected"
```

**Why:** Every state gets a test.

</details>

## 5. Possible duplicates (extend)

**Objective:** Stop accidental double requests.

**Instructions:** In reviewNew(), before checking a new request, mark it Fix: possible duplicate of <ID> when another row (not Rejected) has the same requester, item and amount.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A second Trade show travel request from Maya is marked as a duplicate of PR-1005.

**Hints:**

1. rows.find((x, j) => j > 0 && j !== i && …).
2. Compare requester, item and amount.
3. Skip Rejected rows.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    const problem = checkRequest_(r, centers)
```

with:

```javascript
    const dup = rows.find((x, j) => j > 0 && j !== i && x[PC.requester] === r[PC.requester] && x[PC.item] === r[PC.item] && x[PC.amount] === r[PC.amount] && x[PC.status] !== "Rejected");
    if (dup) {
      sh.getRange(i + 1, PC.status + 1).setValue("Fix: possible duplicate of " + dup[PC.id]);
      n.fix++;
      continue;
    }
    const problem = checkRequest_(r, centers)
```

**Why:** A cheap check that saves an awkward refund.

</details>

## Debugging investigations

### Nobody can approve the booth

The $7,200 conference booth was marked Fix instead of going to someone for approval.

**Expected:** Awaiting approval (director@example.com)

**Actual:** Fix: no approver rule covers $7,200.00

**Symptoms:**

- Smaller requests are routed
- The amount is a real number
- Rules has two rows

**Hints:**

1. Read the Rules sheet.
2. Which rule covers $7,200?
3. What does an empty Up to mean?

<details><summary>Cause and fix</summary>

Rules has no open-ended last row, so amounts above $5,000 have no approver

Run again after adding the row: the request is routed.

**Prevention:** Keep an open-ended row last and test the largest amounts.

</details>

### Approved, then on hold

Maya's approved travel request switched to On hold after decisions were processed a second time, and Marketing shows more committed than approved.

**Expected:** PR-1005 Approved; MKT committed 9,700 after any number of runs

**Actual:** PR-1005 On hold after the second run

**Symptoms:**

- The first run looked right
- The second run changed an approved row
- No new decisions were made

**Hints:**

1. Run processDecisions twice.
2. Which rows does the loop skip?
3. Is Approved a final state?

<details><summary>Cause and fix</summary>

The status check now lets Approved rows through, so they are processed again against a smaller budget

Final states must be skipped; only open states are processed.

**Prevention:** Test every action twice in a row.

</details>

### No reminder for Lena

Lena's offsite request has waited a week, but finance got no reminder this morning.

**Expected:** Reminders: 1 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent.

**Actual:** Reminders: 0 draft(s) for 0 approver(s) with requests older than 3 days. Nothing was sent.

**Symptoms:**

- B8 looks like a date
- Other dates align to the right, B8 to the left
- No error

**Hints:**

1. Is B8 a Date or text?
2. What does remindApprovers do with a non-date?
3. How did the value get typed?

<details><summary>Cause and fix</summary>

Submitted holds text, not a date, so the age check skips the request

Dates typed with an apostrophe, or pasted as text, are not dates.

**Prevention:** Use data validation (date) on the Submitted column, or a form.

</details>

## Experiments

1. **Approve the offsite** — Set Requests J8 to Approved. Predict: PR-1007 ($3,200, OPS) is approved. How much is committed to OPS afterwards? Expected: PR-1007 Approved; OPS committed 7,700.
2. **A bigger IT budget** — Set Budget B4 to 25000. Predict: IT's budget is raised to 25,000. What happens to PR-1004? Expected: PR-1004 Approved; IT committed 20,000.
3. **A lower lead limit** — Set Rules A2 to 100. Predict: The lead's limit drops to $100. Who approves the $420 desk? Expected: PR-1001 goes to finance.
4. **Remind after one day** — Set reminderDays to 1 in PURCHASE. Predict: reminderDays becomes 1. Which request joins PR-1007 in finance's reminder? Expected: One draft listing PR-1007 and PR-1008.
5. **Reject instead of waiting** — Set Requests J5 to Rejected. Predict: The director rejects PR-1004. What is its status? Expected: Rejected, with a draft to Luis.
