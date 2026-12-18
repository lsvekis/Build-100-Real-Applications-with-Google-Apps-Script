# Project 40 — Guided exercises

## 1. Read the workflow (understand)

**Objective:** Follow the sample through approvals and checks.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview campaigns.
2. Look at Priya's row in Contacts.
3. Which sheet has a row for every action?

<details><summary>Solution</summary>

The template uses {{First Name}} and her First Name is empty; T-PARTNER has no approval; Audit Log.

**Why:** Approvals, checks, history.

</details>

## 2. Last name first (modify)

**Objective:** Change how names are shown.

**Instructions:** Show names as Last, First (Silva, Ana) in the preview and the Outbox. A contact with only a last name shows just that name.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Silva, Ana; Nair.

**Hints:**

1. Only fullName() builds names.
2. Keep both parts in variables.
3. Use the comma form only when both exist.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return (String(x["First Name"]).trim() + " " + String(x["Last Name"]).trim()).trim();
```

with:

```javascript
  const first = String(x["First Name"]).trim(), last = String(x["Last Name"]).trim();
  return first && last ? last + ", " + first : (first || last);
```

**Why:** One helper, used everywhere, means one change.

</details>

## 3. Outbox by campaign (build)

**Objective:** Write a report from the Outbox.

**Instructions:** Add campaignReport(). It groups Outbox rows by campaign (alphabetically) and logs the statuses in the order replied, sent, prepared, draft missing: Outbox by campaign: SPRING-26 1 prepared · WINTER-25 1 replied, 1 sent, 1 draft missing.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After tracking: SPRING-26 1 prepared · WINTER-25 1 replied, 1 sent, 1 draft missing

**Hints:**

1. Campaign is column A, Status column F.
2. Count into by[campaign][status].
3. Keep a fixed order list for statuses.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs Outbox statuses per campaign, campaigns in alphabetical order. */
function campaignReport() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.outbox).getDataRange().getValues().slice(1);
  const order = ["Replied", "Sent", "Prepared", "Draft missing"];
  const by = {};
  rows.forEach(r => { const c = by[r[0]] || (by[r[0]] = {}); c[r[5]] = (c[r[5]] || 0) + 1; });
  const parts = Object.keys(by).sort().map(id => id + " " + order.filter(s => by[id][s]).map(s => by[id][s] + " " + s.toLowerCase()).join(", "));
  console.log("Outbox by campaign: " + (parts.join(" · ") || "empty"));
  return by;
}
```

**Why:** The Outbox answers "how did the campaign do?".

</details>

## 4. Test spaces in placeholders (test)

**Objective:** Protect placeholders() with a test.

**Instructions:** Add a test: placeholders("Hi {{ First Name }}") returns ["First Name"]. Verify runs your tests on the real code and on a version that does not trim.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Spaces inside the braces.
3. Expect ["First Name"].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("render fills placeholders from the contact"
```

with:

```javascript
    test_("spaces inside braces are ignored", () => {
      assertEqual_(placeholders("Hi {{ First Name }}"), ["First Name"]);
    }),
    test_("render fills placeholders from the contact"
```

**Why:** People type templates by hand; spaces happen.

</details>

## 5. Reply STOP to opt out (extend)

**Objective:** Turn a reply into a consent change.

**Instructions:** When trackOutbox() finds a reply from the recipient that contains the word STOP, set the contact's Opted Out to Yes (once) and add an Opted out row to the Audit Log.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After Keiko replies STOP, her Opted Out is Yes and the log says so.

**Hints:**

1. Check the reply's getPlainBody() with /\bstop\b/i.
2. Find the contact's row in Contacts by email.
3. Call audit_() with the action Opted out.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    return replied ? "Replied" : "Sent";
```

with:

```javascript
    if (thread.getMessages().some(m => emailOf(m.getFrom()) === email && /\bstop\b/i.test(m.getPlainBody()))) optOut_(email);
    return replied ? "Replied" : "Sent";
```

Add to `Code.gs`:

```javascript
/** Marks a contact as Opted Out and records it in the Audit Log. */
function optOut_(email) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(FLOW.contacts);
  const values = sheet.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[0]).trim().toLowerCase() === email);
  if (i < 1 || String(values[i][5]).trim().toLowerCase() === "yes") return;
  sheet.getRange(i + 1, 6).setValue("Yes");
  audit_(ss, "Opted out", "", email + " replied STOP");
}
```

**Why:** Honouring opt-outs automatically is both polite and, in many places, the law.

</details>

## Debugging investigations

### Nothing works after an import

The contact list was re-imported from another system and now every menu item stops with an error.

**Expected:** SPRING-26: 3 ready, 4 skipped · PARTNER-Q2: template T-PARTNER is not approved. Nothing was created.

**Actual:** Error: Contacts headers must start with: Email, First Name, Last Name, Company, Segment, Opted Out

**Symptoms:**

- Every function stops
- The error lists the expected headers
- The data looks fine

**Hints:**

1. Read the error.
2. Compare Contacts row 1 with the list.
3. Look closely at A1.

<details><summary>Cause and fix</summary>

A1 says E-mail instead of Email, so the columns cannot be trusted

Exact headers protect every placeholder and check that depends on them.

**Prevention:** Protect the header row; import into rows 2 and below only.

</details>

### George got an offer

Someone changed the opt-out check to work with checkboxes. Now George, who opted out, has a spring draft.

**Expected:** 3 drafts; George skipped.

**Actual:** Ran without an error, but the log says Prepared 4 draft(s): SPRING-26 4 and George has a draft.

**Symptoms:**

- Opted-out contacts are Ready
- One draft too many
- Nothing else changed

**Hints:**

1. What is in George's Opted Out cell?
2. What does the check compare it with now?
3. Text "Yes" is not the boolean true.

<details><summary>Cause and fix</summary>

The check now compares with the boolean true, but the sheet holds the text Yes

Consent checks must match how the sheet stores consent.

**Prevention:** Keep an opted-out contact in the test data and a test for it.

</details>

### Everyone replied?

After a change to outboxStatus(), the Outbox says Keiko replied, but her inbox shows no answer.

**Expected:** Tracked 4 message(s): 1 replied, 1 sent, 1 prepared, 1 draft missing. Gmail was not changed.

**Actual:** Ran without an error, but the log says Tracked 4 message(s): 2 replied, 1 prepared, 1 draft missing.

**Symptoms:**

- Every sent message looks answered
- No Sent rows
- Replied count too high

**Hints:**

1. Who wrote the first message in Keiko's thread?
2. What does the comparison test now?
3. Your own message is not a reply.

<details><summary>Cause and fix</summary>

The reply check looks for any message not from the recipient, which includes your own sent message

A reply is a message from the recipient, nothing else.

**Prevention:** Keep a sent thread without a reply in the test data, as Keiko's is.

</details>

## Experiments

1. **George opts back in** — Clear Contacts!F5. Predict: George asks to receive news again and you clear his Opted Out cell. How many recipients are Ready? Expected: SPRING-26: 4 ready, 3 skipped.
2. **Approve the partner template** — Set Templates!D3 to Yes. Predict: The partner template is approved. Who gets a draft for PARTNER-Q2? Expected: Ben, the only contact in Partners.
3. **A typo in a placeholder** — Set Templates!B2. Predict: The spring subject is changed to Spring update for {{Company Name}}. How many new drafts are prepared? Expected: SPRING-26 is blocked; only Maya's old draft exists.
4. **A small batch** — Set Workflow Settings!B2 to 2. Predict: Max Drafts Per Run is 2. What is SPRING-26's Status afterwards? Expected: 2 drafts; the campaign stays Approved so the next run continues.
5. **Keiko answers** — Add Keiko's reply to her thread. Predict: Keiko replies to last winter's email. What does tracking show for her row? Expected: Keiko's row becomes Replied.
