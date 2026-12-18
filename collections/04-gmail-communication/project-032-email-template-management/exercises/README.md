# Project 32 — Guided exercises

## 1. Read the audit (understand)

**Objective:** Follow the audit with the sample data.

**Instructions:** Use the trace, the audit sheet and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Audit templates.
2. Read Spring promo's subject carefully.
3. Which column says how a value is formatted?

<details><summary>Solution</summary>

2; unbalanced braces ({{first_name} has one closing brace); Format.

**Why:** The audit shows every issue at once.

</details>

## 2. Day before month (modify)

**Objective:** Change the date format for every date variable.

**Instructions:** Write dates as 15 April 2026.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ben's subject: Your Basic plan renews on 15 April 2026.

**Hints:**

1. Look at TEMPLATE_CONFIG.
2. d MMMM yyyy.
3. Run the preview.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
dateFormat: "MMMM d, yyyy"
```

with:

```javascript
dateFormat: "d MMMM yyyy"
```

**Why:** One format for every date variable.

</details>

## 3. Flag long subjects (build)

**Objective:** Add an audit rule.

**Instructions:** Add the issue subject longer than 60 characters when a template's Subject is longer than 60 characters.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A 70-character subject is flagged; the sample audit is unchanged.

**Hints:**

1. Add a check after the empty subject check.
2. t.subject.length.
3. Push the exact sentence.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (!t.subject) issues.push("Subject is empty");
```

with:

```javascript
  if (!t.subject) issues.push("Subject is empty");
  if (t.subject.length > 60) issues.push("subject longer than 60 characters");
```

**Why:** Long subjects are cut off on phones; the audit is the place for style rules too.

</details>

## 4. Test spaces inside braces (test)

**Objective:** Protect findVariables() with a test.

**Instructions:** Add a test: findVariables("Hi {{ first_name }}") returns ["first_name"]. Verify runs your tests on the real code and on a version whose pattern does not allow spaces.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Note the spaces inside the braces.
3. Expect a one-item array.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a variable missing from the Variables sheet is an issue"
```

with:

```javascript
    test_("spaces inside braces are allowed", () => {
      assertEqual_(findVariables("Hi {{ first_name }}"), ["first_name"]);
    }),
    test_("a variable missing from the Variables sheet is an issue"
```

**Why:** The larger dataset's Password reset help template has exactly this.

</details>

## 5. Template usage (extend)

**Objective:** Report how often each template is used.

**Instructions:** Add templateUsage(): count Template Log rows per template into a Template Usage sheet (Template, Drafts), with 0 for unused templates.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After one draft, Renewal reminder has 1 and the others 0.

**Hints:**

1. Read Template Log if it exists.
2. Count with an object.
3. List every template from readTemplates().

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Counts drafts per template from Template Log into a Template Usage sheet. */
function templateUsage() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const log = ss.getSheetByName(TEMPLATE_CONFIG.logSheet);
  const counts = {};
  if (log) log.getDataRange().getValues().slice(1).forEach(r => { counts[r[1]] = (counts[r[1]] || 0) + 1; });
  const rows = [["Template", "Drafts"]].concat(readTemplates(table_(ss, TEMPLATE_CONFIG.templatesSheet)).map(t => [t.name, counts[t.name] || 0]));
  write_(ss, "Template Usage", rows);
  return rows.length - 1;
}
```

**Why:** Unused templates are candidates for retirement.

</details>

## Debugging investigations

### The audit will not run

Someone typed Date (long) as the Format of renewal_date, and now every feature stops.

**Expected:** The audit of 6 templates.

**Actual:** Error: Variables row 5: unknown Format "Date (long)".

**Symptoms:**

- Nothing is written
- The error names a row
- Templates look fine

**Hints:**

1. Read the error.
2. Look at Variables!D5.
3. Formats are listed in TEMPLATE_CONFIG.

<details><summary>Cause and fix</summary>

Date (long) is not one of the four formats; date is

Failing fast with the row turns a mystery into a one-cell fix.

**Prevention:** Put a dropdown with the four formats on the Format column.

</details>

### Braces reach a customer

After a change to the variable pattern, the Password reset help template in the larger data passes the audit, but drafts say Hi {{ first_name }}.

**Expected:** The preview body starts with Hi Ana,

**Actual:** Ran without an error, but the preview body starts with Hi {{ first_name }}, and the Issues row is empty.

**Symptoms:**

- Only templates with spaces in braces
- The audit says ready
- Other variables fill

**Hints:**

1. Compare the template text with Welcome's.
2. Compare the pattern in findVariables() with the one in renderTemplate().
3. Should the two patterns differ?

<details><summary>Cause and fix</summary>

renderTemplate() uses a pattern without \s*, so it no longer matches {{ first_name }} although the audit does

Two functions that must agree should share one pattern.

**Prevention:** Keep the spaces-inside-braces test from exercise 4.

</details>

### Two identical drafts

Omar ran Create draft twice for the same customer and now there are two identical drafts.

**Expected:** The second run reports the existing draft.

**Actual:** Ran without an error, but each run creates a new draft and adds a log row, because the contact's address is BEN@lakeside.example.

**Symptoms:**

- Contacts has the address with capitals
- Two log rows for the same person
- Only when the address has capitals

**Hints:**

1. Run twice and read Template Log.
2. What exactly is compared in the find()?
3. Which side is lower-cased?

<details><summary>Cause and fix</summary>

The log address is compared without lower-casing it, so BEN@ and ben@ look different

Email addresses are not case-sensitive in practice; compare them in one case.

**Prevention:** Store addresses in lower case in the log too.

</details>

## Experiments

1. **Define amount_due** — Add a row to Variables. Predict: Add a variable amount_due (column Amount Due, default the balance) and audit. How many templates are ready? Expected: Late payment becomes ready.
2. **Preview for Ana** — Set Template Settings!B3. Predict: Set Contact Email to ana.silva@example.com and preview. Which defaults are used? Expected: Every variable comes from Ana's row.
3. **A date default** — Set Contact Email to emma.wong@example.com. Predict: Preview Renewal reminder for Emma, whose Renewal Date is empty. What does the subject say? Expected: The default reads badly in the subject; the preview shows it before a customer does.
4. **Retire a template** — Set Templates!E2 to Retired. Predict: Set Welcome's Status to Retired and audit. How many are ready? Expected: Only Renewal reminder is ready.
5. **Rename the duplicate** — Set Templates!A7. Predict: Rename the second welcome to Welcome (short) and audit. What is its Issues cell? Expected: 3 ready.
