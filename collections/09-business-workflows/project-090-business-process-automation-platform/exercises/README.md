# Project 90 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain the routing.

**Instructions:** Run Process requests, read Requests, History and the Gmail tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the drafts.
2. Who approves R-2 now?
3. Why did R-3 finish?

<details><summary>Solution</summary>

6; Finance; its amount (900) is not over 1000, so the Finance step does not apply.

**Why:** Configuration explains every route.

</details>

## 2. Report at six (modify)

**Objective:** Change a schedule.

**Instructions:** Make the daily report trigger run at about 6:00, then install the triggers.

**Starting point:** the complete solution with the `sample` data

**Expected result:** dailyReport every 1 day at about 06:00.

**Hints:**

1. PLATFORM.reportHour.
2. atHour reads it.
3. Two triggers in total.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  reportHour: 7,
```

with:

```javascript
  reportHour: 6,
```

**Why:** Schedules live in one object.

</details>

## 3. Who is holding things up? (build)

**Objective:** Find the bottleneck.

**Instructions:** Add pendingByApprover(): it logs how many Pending requests wait for each approver, in first-seen order. After processing it logs: Pending by approver: maya@northwind.example 2, finance@northwind.example 1

**Starting point:** the complete solution with the `sample` data

**Expected result:** Pending by approver: maya@northwind.example 2, finance@northwind.example 1

**Hints:**

1. Filter Status Pending.
2. Count by r[RC.approver].
3. Keep an order array.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu and daily trigger: requests per workflow and status in the Report sheet. */
```

with:

```javascript
/** Logs how many Pending requests wait for each approver, in first-seen order. */
function pendingByApprover() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLATFORM.requestSheet).getDataRange().getValues().slice(1).filter(r => r[RC.status] === "Pending");
  const counts = {}, order = [];
  rows.forEach(r => { const a = r[RC.approver]; if (!(a in counts)) { counts[a] = 0; order.push(a); } counts[a]++; });
  const text = "Pending by approver: " + (order.length ? order.map(a => a + " " + counts[a]).join(", ") : "none");
  console.log(text);
  return text;
}

/** Menu and daily trigger: requests per workflow and status in the Report sheet. */
```

**Why:** Operational questions come from the same data.

</details>

## 4. Test the boundary (test)

**Objective:** Protect amount<=N.

**Instructions:** Add a test: applies_("amount<=100", …) is true for exactly 100. Verify runs your tests on the real code and on a version where <= behaves like <.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. applies_("amount<=100", req(100)).
2. Expect true.
3. Boundaries hide bugs.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("small requests skip finance"
```

with:

```javascript
    test_("at most includes the limit", () => {
      assertEqual_(applies_("amount<=100", req(100)), true);
    }),
    test_("small requests skip finance"
```

**Why:** Approval limits are exactly where mistakes cost money.

</details>

## 5. Name the approver in History (extend)

**Objective:** A more useful audit trail.

**Instructions:** When a request starts waiting for a role, make the History detail name the approver's address too: waiting for Finance (finance@northwind.example).

**Starting point:** the complete solution with the `sample` data

**Expected result:** History row for R-2 ends with waiting for Finance (finance@northwind.example).

**Hints:**

1. moveTo_().
2. cfg.roles[role].
3. Only the detail changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { event: event, detail: "waiting for " + role, note: "Waiting for " + role };
```

with:

```javascript
  return { event: event, detail: "waiting for " + role + " (" + cfg.roles[role] + ")", note: "Waiting for " + role };
```

**Why:** Auditors ask who, not only which role.

</details>

## Debugging investigations

### Nothing is processed

After someone edited Rules, Process requests stops at once and no request moves.

**Expected:** Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.

**Actual:** Rules: unknown rule "below 5000" for Travel Amount. Nothing was changed.

**Symptoms:**

- No draft, no History row
- Rules has "below 5000"
- Requests are untouched

**Hints:**

1. Read the error.
2. Which rule types exist?
3. Was anything changed?

<details><summary>Cause and fix</summary>

A rule is written in words the platform does not know, so configuration checking stops the run

Failing fast on configuration protects every request.

**Prevention:** Use data validation lists on Rules and Steps.

</details>

### Finance never saw it

Ben's 1500 licence is Approved, but Finance never decided: two hourly runs went by.

**Expected:** R-2 Pending at Finance after two runs

**Actual:** R-2 Approved after the second run

**Symptoms:**

- History shows approved by Manager, then approved by Finance
- Decision still says Approved
- Finance has an unanswered draft

**Hints:**

1. Run Process requests twice.
2. Look at Decision after the first run.
3. Read review_().

<details><summary>Cause and fix</summary>

The decision is no longer cleared after use, so the manager's Approved also counts for Finance

Each approver's decision is used once, then cleared.

**Prevention:** Test two runs after every decision.

</details>

### Finance gets small purchases

Finance complains that 900 chairs and 80 laptop stands now wait for them.

**Expected:** R-3 Approved

**Actual:** R-3 Pending at Finance

**Symptoms:**

- Every Purchase goes to Finance
- Steps still says amount>1000
- Travel goes to the Director for any amount

**Hints:**

1. Read Steps.
2. Read nextStep_().
3. Where is applies_ called?

<details><summary>Cause and fix</summary>

nextStep_ no longer checks the step's condition

Configuration only works if the code reads all of it.

**Prevention:** Keep a small and a large request in tests.

</details>

## Experiments

1. **A lower Finance limit** — Set Steps C3 to amount>500. Predict: Finance's condition becomes amount>500. Where does Keiko's 900 chairs request go? Expected: R-3 Pending at Finance.
2. **A new Finance address** — Set Roles B3 to finance.team@northwind.example. Predict: Finance's email becomes finance.team@northwind.example. Who gets R-2's approval draft? Expected: The draft goes to the new address.
3. **Farah fixes her amount** — Set Requests E6 to 4800. Predict: R-5's amount becomes 4800. What happens? Expected: R-5 Pending, Manager.
4. **A friendlier subject** — Set Templates B2. Predict: The approval subject becomes "Please approve {{ID}}: {{Title}}". What is Ana's manager's subject? Expected: Please approve R-1: Laptop stand.
5. **Luis resubmits** — Set Requests F5 to 6–10 April. Predict: R-4 gets Details 6–10 April (Status still empty). What happens? Expected: R-4 Pending at Manager.
