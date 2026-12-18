# Project 31 — Guided exercises

## 1. Read the merge (understand)

**Objective:** Follow the sample data through the code.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview messages and read the Problem column.
2. Which row is left alone?
3. Which GmailApp method makes a draft?

<details><summary>Solution</summary>

3; her address chloe.martin@example has no dot after the @; GmailApp.createDraft().

**Why:** Preview first, then create.

</details>

## 2. A shorter date (modify)

**Objective:** Change how dates appear in messages.

**Instructions:** Write dates as 1 Apr 2026 instead of April 1, 2026.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ana's subject is Your Pro plan renews on 1 Apr 2026.

**Hints:**

1. Look at DRAFT_CONFIG.
2. Day d, month MMM, year yyyy.
3. Only the pattern changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
dateFormat: "MMMM d, yyyy"
```

with:

```javascript
dateFormat: "d MMM yyyy"
```

**Why:** Formatting lives in configuration, so wording changes are one-line edits.

</details>

## 3. Skip opted-out customers (build)

**Objective:** Respect a customer's choice in the data.

**Instructions:** If Recipients has an Opted Out column and it says Yes, skip the row with the reason opted out.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Opted Out = Yes for Ben, Ben gets no draft and the reason opted out.

**Hints:**

1. Records already contain every column.
2. Check it in validateRecipient() after the name check.
3. Compare in lower case.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!String(rec.Name || "").trim()) return "Name is empty";
```

with:

```javascript
  if (!String(rec.Name || "").trim()) return "Name is empty";
  if (String(rec["Opted Out"] || "").trim().toLowerCase() === "yes") return "opted out";
```

**Why:** Consent is data too; the script must read it every time.

</details>

## 4. Test spaces in addresses (test)

**Objective:** Protect validateRecipient() with a test.

**Instructions:** Add a test: ivan petrov@example.com is an invalid email address. Verify runs your tests on the real code and on a version that only checks for @.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the invalid address test.
2. Use { _row: 3, Name: "Ivan", Email: "ivan petrov@example.com" }.
3. Expect "invalid email address".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the second row with the same address is a duplicate"
```

with:

```javascript
    test_("an address with a space is invalid", () => {
      assertEqual_(validateRecipient({ _row: 3, Name: "Ivan", Email: "ivan petrov@example.com" }, {}), "invalid email address");
    }),
    test_("the second row with the same address is a duplicate"
```

**Why:** The larger dataset has exactly this row.

</details>

## 5. Days left in the message (extend)

**Objective:** Add a computed placeholder.

**Instructions:** Support {{Days Left}}: whole days from today to the Renewal Date. Add a daysLeft_(rec) helper and use it in fillTemplate().

**Starting point:** the complete solution with the `sample` data

**Expected result:** With "{{Days Left}} days left" in the Subject, Ana's subject is 16 days left.

**Hints:**

1. Subtracting dates gives milliseconds.
2. 86400000 ms in a day; round up.
3. Handle the key before the column lookup.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (key === "First Name") return String(rec.Name || "").trim().split(/\s+/)[0];
```

with:

```javascript
    if (key === "First Name") return String(rec.Name || "").trim().split(/\s+/)[0];
    if (key === "Days Left") return String(daysLeft_(rec));
```

Add to `Code.gs`:

```javascript
/** Fills {{Days Left}} for templates: whole days from today to the Renewal Date. */
function daysLeft_(rec) {
  const ms = rec["Renewal Date"] - new Date();
  return Math.ceil(ms / 86400000);
}
```

**Why:** Computed placeholders keep the template readable while the code does the arithmetic.

</details>

## Debugging investigations

### A draft to an address that bounces

After a change to validateRecipient(), Chloé got a draft to chloe.martin@example, and Gmail would bounce it when someone clicks Send.

**Expected:** Chloé is skipped with invalid email address.

**Actual:** Ran without an error, but the log says Created 4 drafts and one draft is addressed to chloe.martin@example.

**Symptoms:**

- One more draft than before
- Chloé's status says Draft created
- No error anywhere

**Hints:**

1. Look at Chloé's address carefully.
2. What does the check in validateRecipient() test now?
3. What should an address have after the @?

<details><summary>Cause and fix</summary>

The address check only looks for @, so an address without a domain ending passes

A strict, simple pattern catches most typing mistakes before they reach Gmail.

**Prevention:** Keep an address like name@example in the test data.

</details>

### Customers see empty spaces

After a template edit, drafts say Your  plan renews on April 1, 2026, with a gap where the plan should be.

**Expected:** Rows are skipped with unknown placeholder {{Plan Name}} until the template is fixed.

**Actual:** Ran without an error, but the log says Created 3 drafts and their subjects read Your  plan renews on …

**Symptoms:**

- Double spaces in subjects
- No skipped rows for the template
- The column is called Plan

**Hints:**

1. Compare the placeholder with the column headers.
2. What does fillTemplate() return for a name it does not know?
3. Who reports unknown placeholders?

<details><summary>Cause and fix</summary>

fillTemplate() replaces unknown placeholders with nothing, so unfilledPlaceholders() never sees them

Leaving unknown placeholders visible lets the script catch them; hiding them hides the mistake.

**Prevention:** Keep the test that reports {{Plann}}.

</details>

### Every run makes more drafts

The team runs Create Gmail drafts each morning, and customers now have two, three, four identical drafts waiting.

**Expected:** A second run creates nothing.

**Actual:** Ran without an error, but each run creates 4 drafts, Dev included, and statuses are overwritten.

**Symptoms:**

- Duplicates in Gmail Drafts
- Dev's old draft ID r-0099 is replaced
- The log never says already drafted

**Hints:**

1. Run twice and count drafts.
2. Read the first if in the map of createDrafts().
3. What does indexOf() return for a match at the start?

<details><summary>Cause and fix</summary>

The check compares indexOf() with 1 instead of 0, so no status ever counts as already drafted

The skip rule for finished rows is what makes the script safe to rerun.

**Prevention:** Keep the run-twice checkpoint from the Build tab as a test.

</details>

## Experiments

1. **Fix Chloé's address** — Set Recipients!B4 to chloe.martin@example.com. Predict: Change Chloé's address to chloe.martin@example.com and create drafts. How many drafts are created? Expected: 4 drafts created.
2. **Company in the subject** — Set Message Settings!B2. Predict: Change the Subject to {{Company}}: your plan renews on {{Renewal Date}}. What is Ben's subject? Expected: Every subject starts with the company.
3. **A typo in the template** — Edit Message Settings!B3. Predict: Change {{Plan}} in the Body to {{Plann}}. How many drafts are created? Expected: No drafts; rows say unknown placeholder {{Plann}}.
4. **A copy to the account manager** — Set Message Settings!B5. Predict: Set CC to accounts@example.com. Who is copied on Emma's draft? Expected: Every new draft has the CC.
5. **Clear Dev's status** — Clear Recipients!F5. Predict: Clear Dev's Draft Status and create drafts. What happens? Expected: Dev now has two drafts in Gmail.
