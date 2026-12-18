# Project 38 — Guided exercises

## 1. Read the plan (understand)

**Objective:** Follow the sample threads through the rules.

**Instructions:** Use the trace, the plan and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview labels.
2. Look at the Security rule.
3. Which method archives?

<details><summary>Solution</summary>

The Security rule needs bank.example AND sign-in in the subject, and the subject has no sign-in; No change; moveToArchive().

**Why:** All conditions, then only real changes.

</details>

## 2. A label prefix (modify)

**Objective:** Change a setting in the configuration.

**Instructions:** Put every script label under Auto/ (Auto/Finance, Auto/HR, …) by changing LABEL_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The invoice gets Auto/Finance; the Lakeside invoice is Proposed again.

**Hints:**

1. Look at the top of Code.gs.
2. prefix is added in previewLabels().
3. Include the slash.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  prefix: ""
```

with:

```javascript
  prefix: "Auto/"
```

**Why:** A prefix keeps everything the script did in one place in Gmail's label list.

</details>

## 3. Labels applied (build)

**Objective:** Write a report from the log.

**Instructions:** Add labelCounts(). It reads Label Log and logs each label with its count, alphabetically: Labels applied: Dev/Alerts 1, Finance 1, Newsletters 1. With an empty log it logs Labels applied: none.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Labels applied: Dev/Alerts 1, Finance 1, Newsletters 1

**Hints:**

1. Label is column D, index 3.
2. Count with an object.
3. Object.keys(counts).sort().

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs how many threads each label was applied to, from Label Log. */
function labelCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LABEL_CONFIG.logSheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.forEach(r => { counts[r[3]] = (counts[r[3]] || 0) + 1; });
  const parts = Object.keys(counts).sort().map(k => k + " " + counts[k]);
  console.log("Labels applied: " + (parts.join(", ") || "none"));
  return counts;
}
```

**Why:** The log answers "what did the script do?" without searching Gmail.

</details>

## 4. Test capital letters (test)

**Objective:** Protect matchRule() with a test.

**Instructions:** Add a test: a subject in capitals (INVOICE 7) matches the invoice rule. Verify runs your tests on the real code and on a version that does not lower-case the subject.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Use mail("a@x.example", "INVOICE 7", "").
3. Expect Finance.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a rule with two conditions needs both"
```

with:

```javascript
    test_("capital letters in the subject still match", () => {
      assertEqual_(matchRule(mail("a@x.example", "INVOICE 7", ""), rules).label, "Finance");
    }),
    test_("a rule with two conditions needs both"
```

**Why:** Automated senders love capital letters.

</details>

## 5. Archived means read (extend)

**Objective:** Add a second approved change.

**Instructions:** When an approved thread is archived, also mark it as read. Threads that stay in the inbox keep their read state.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The build alert and the deals are read; the sign-in alert is still unread.

**Hints:**

1. thread.markRead().
2. Put it next to moveToArchive().
3. Only inside the archive branch.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      thread.moveToArchive();
```

with:

```javascript
      thread.moveToArchive();
      thread.markRead();
```

**Why:** Archived mail that stays unread clutters the unread count.

</details>

## Debugging investigations

### The preview will not start

Someone added a catch-all rule and now Preview labels stops with an error.

**Expected:** Proposed 5 label change(s) for 9 threads (3 without a rule, 1 already done). Nothing was changed in Gmail.

**Actual:** Error: Label Rules row 7: give at least one of From Contains, Subject Contains or Body Contains.

**Symptoms:**

- No plan
- The error names row 7
- Gmail is fine

**Hints:**

1. Read the error.
2. Look at Label Rules row 7.
3. What would a rule with no condition match?

<details><summary>Cause and fix</summary>

Row 7 has a label but no condition, so it would match every thread

A rule that matches everything could archive the whole inbox; the script refuses it.

**Prevention:** Keep the rules sheet protected and review new rules in the preview.

</details>

### Every bank email is Security

After a change to matchRule(), the monthly bank statement is proposed as Security.

**Expected:** The statement has no rule.

**Actual:** Ran without an error, but the log says Proposed 6 label change(s) for 9 threads (2 without a rule, 1 already done) and the statement is labelled Security.

**Symptoms:**

- Two-condition rules catch too much
- More proposals than expected
- Single-condition rules look fine

**Hints:**

1. Which rule has two conditions?
2. Does the statement's subject contain sign-in?
3. Compare every() and some().

<details><summary>Cause and fix</summary>

matchRule() uses some(), so a rule matches when any one condition matches

AND and OR are one word apart in code and very far apart in results.

**Prevention:** Keep a test with a near miss, like the statement in Tests.gs.

</details>

### The invoice disappeared

After a refactor, the Northwind invoice was labelled Finance and also vanished from the inbox.

**Expected:** Applied 3 change(s): 3 labelled, 2 archived, 1 new label(s); 2 waiting for approval. Nothing was deleted or sent.

**Actual:** Ran without an error, but the log says 3 archived and the invoice is no longer in the inbox.

**Symptoms:**

- Threads with Archive No are archived
- Archived count too high
- Labels are right

**Hints:**

1. Which column holds Archive?
2. What does the condition test now?
3. Compare with the rule.

<details><summary>Cause and fix</summary>

The archive condition no longer checks the Archive column, so every approved thread is archived

Archiving is reversible, but email you never see is still a missed email.

**Prevention:** Test a rule with Archive No, as the Finance rule does.

</details>

## Experiments

1. **A rule for a person** — Append Personal, ana.silva@, -, -, No to Label Rules. Predict: Add the rule Personal for From Contains ana.silva@. What does the plan propose for Lunch Thursday? Expected: Lunch Thursday? → Personal, kept in inbox.
2. **Keep newsletters visible** — Set Label Rules!E4 to No. Predict: Set Archive? to No for Newsletters. What does the plan show for Weekly deals? Expected: Weekly deals is labelled but stays in the inbox.
3. **Approve HR** — Set Label Plan!A6 to Yes. Predict: Type Yes for the benefits email and apply. How many threads are labelled? Expected: 4 labelled; HR stays in the inbox.
4. **Rule order** — Swap rows 3 and 4 of Label Rules. Predict: Move the Newsletters rule above Finance. The Northwind invoice mentions unsubscribe. Which label is proposed? Expected: The invoice would be labelled Newsletters and archived.
5. **Only unread** — Set Label Settings!B2. Predict: Change Search to in:inbox is:unread. How many threads are in the plan? Expected: The build alert, the deals and the sign-in alert.
