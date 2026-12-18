# Project 98 — Guided exercises

## 1. Read the run (understand)

**Objective:** Explain each status.

**Instructions:** Run validateWorkflows and runWorkflows, read Items, Validation and Orders, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the Status column.
2. Read the Actions sheet.
3. Count the Orders rows below the header.

<details><summary>Solution</summary>

I-2; stamp; 2 (I-6 was already there, I-1 is new).

**Why:** Every status names its reason.

</details>

## 2. Clearer limit messages (modify)

**Objective:** Change a reason.

**Instructions:** Make the max rule say: Amount 1800 is over the limit of 1000

**Starting point:** the complete solution with the `sample` data

**Expected result:** I-2: Stopped: step 4: Amount 1800 is over the limit of 1000

**Hints:**

1. Find is above.
2. It is in ruleProblem_.
3. Keep field and value.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
field + " " + value + " is above " + p.n;
```

with:

```javascript
field + " " + value + " is over the limit of " + p.n;
```

In `Tests.gs` replace:

```javascript
"Amount 1800 is above 1000"
```

with:

```javascript
"Amount 1800 is over the limit of 1000"
```

**Why:** Update the test with the message.

</details>

## 3. An upper action (build)

**Objective:** Add a reviewed action.

**Instructions:** Add upper to ACTIONS: it upper-cases a field. Verify approves it, adds purchase step 7 (upper Name), validates and runs.

**Starting point:** the complete solution with the `sample` data

**Expected result:** I-1's Name becomes DESK LAMP.

**Hints:**

1. needs: ["field"].
2. item.set(field, …toUpperCase()).
3. Return "".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  stamp: {
```

with:

```javascript
  upper: { needs: ["field"], run: (item, s) => { item.set(s.field, String(item.get(s.field)).toUpperCase()); return ""; } },
  stamp: {
```

**Why:** Code adds the ability; the sheet approves and uses it.

</details>

## 4. Test oneOf with spaces (test)

**Objective:** Protect rule parsing.

**Instructions:** Add a test: ruleProblem_("B", "oneOf:A | B", "Size") is "". Verify runs your tests on the real code and on a version that does not trim options.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 11 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy a ruleProblem_ test.
2. Spaces around |.
3. Expect "".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("placeholders are filled"
```

with:

```javascript
    test_("oneOf options are trimmed", () => {
      assertEqual_(ruleProblem_("B", "oneOf:A | B", "Size"), "");
    }),
    test_("placeholders are filled"
```

**Why:** People type spaces; rules should forgive them.

</details>

## 5. A min rule (extend)

**Objective:** Add a rule.

**Instructions:** Support min:N (a number not below N). Verify changes purchase step 3 to min:50, validates and runs.

**Starting point:** the complete solution with the `sample` data

**Expected result:** I-1: Stopped: step 3: Amount 45 is below 50

**Hints:**

1. Parse /^min:(\d+(?:\.\d+)?)$/.
2. Return { kind: "min", n }.
3. Check value >= n.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  m = /^oneOf:(.+)$/.exec(r);
```

with:

```javascript
  m = /^min:(\d+(?:\.\d+)?)$/.exec(r);
  if (m) return { kind: "min", n: Number(m[1]) };
  m = /^oneOf:(.+)$/.exec(r);
```

In `Code.gs` replace:

```javascript
  if (p.kind === "max")
```

with:

```javascript
  if (p.kind === "min") return typeof value === "number" && value >= p.n ? "" : field + " " + value + " is below " + p.n;
  if (p.kind === "max")
```

**Why:** A new rule is a parser branch and a check, with a test.

</details>

## Debugging investigations

### Purchases are waiting

After someone edited the purchase workflow and validated it, every purchase item says Waiting: validate the workflow purchase.

**Expected:** purchase valid

**Actual:** there is no column Amout in Items

**Symptoms:**

- Validation lists purchase step 4
- The workflow looks right at a glance
- Running again changes nothing

**Hints:**

1. Read the Validation sheet.
2. Compare step 4's Field with the Items header.
3. Validate again after fixing it.

<details><summary>Cause and fix</summary>

Step 4 checks a column called Amout, which does not exist, so the workflow is not valid and has no fingerprint

Fix the definition and validate again. Waiting items run at the next run.

**Prevention:** Read the Validation sheet after every edit to Workflows.

</details>

### An unapproved action ran

Maya's onboarding item got a time in Route, but stamp has never been approved.

**Expected:** I-3: Waiting: validate the workflow onboarding

**Actual:** I-3: Done, with a time in Route

**Symptoms:**

- Validation says stamp is not approved
- Script Properties has no WF_onboarding
- I-3's Route has a date

**Hints:**

1. What decides whether an item may run?
2. Which property should match?
3. Was it compared?

<details><summary>Cause and fix</summary>

The runner no longer compares the stored fingerprint, so unvalidated workflows run

Validation only protects you if the runner enforces it. Clear the wrong Route value by hand.

**Prevention:** Test that an unvalidated workflow waits.

</details>

### The chair was ordered twice

Yesterday's run stopped after copying I-6 to Orders but before recording step 6. After today's run, Orders has the office chair twice.

**Expected:** One I-6 row in Orders

**Actual:** Two I-6 rows in Orders

**Symptoms:**

- I-6 had Done steps 5
- I-6 was already in Orders
- I-1 was copied once

**Hints:**

1. Which step was not recorded?
2. What does copyTo check before appending?
3. Is the check still there?

<details><summary>Cause and fix</summary>

copyTo no longer checks whether the ID is already in the target sheet

Recording steps makes resuming possible; making each step safe to repeat makes it correct. Delete the extra row by hand.

**Prevention:** Give every action with a side effect a check for its earlier result.

</details>

## Experiments

1. **Change a limit after validation** — Set Workflows E5 to max:2000. Predict: Someone changes max:1000 to max:2000 but does not validate. What happens to I-2? Expected: Every purchase item waits until the workflow is validated again.
2. **Unapprove copyTo** — Set Actions B5 to No. Predict: An owner sets copyTo to No. What happens to I-1? Expected: The purchase workflow's fingerprint includes the approval, so it waits.
3. **A cheaper laptop** — Set Items E3 to 900. Predict: I-2's amount becomes 900. What is its status? Expected: I-2 passes every check and is copied to Orders.
4. **Fix the email** — Set Items D5 to dev.patel@riverside.example. Predict: I-4's email becomes dev.patel@riverside.example. What is its status? Expected: All six steps pass.
5. **I-3 as a purchase** — Set Items B4 to purchase. Predict: I-3's workflow becomes purchase. It has no amount. Where does it stop? Expected: Steps 1 and 2 pass; step 3 stops it.
