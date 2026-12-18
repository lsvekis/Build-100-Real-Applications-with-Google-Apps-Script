# Project 11 — Guided exercises

## 1. Read the generator (understand)

**Objective:** Follow one run with the sample data.

**Instructions:** Use the trace, the Drive and Docs tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the ✓ rows in the trace.
2. Look at Dev Patel's Status before the run.
3. Which File method creates the new document?

<details><summary>Solution</summary>

3; his Status is already Created; File.makeCopy().

**Why:** The trace shows the decision for each row before any document exists.

</details>

## 2. Name documents by company (modify)

**Objective:** Change how new documents are named.

**Instructions:** Name each document "Welcome - {{Company}} - {{Name}}", for example Welcome - Silva Design - Ana Silva.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Welcome - Silva Design - Ana Silva in Generated Letters.

**Hints:**

1. The name comes from DOC_CONFIG.namePattern.
2. fillText() fills placeholders in the pattern too.
3. Only the configuration line changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  namePattern: "Welcome Letter - {{Name}}",
```

with:

```javascript
  namePattern: "Welcome - {{Company}} - {{Name}}",
```

**Why:** Names that sort by company make the folder easier to browse. Configuration changed; logic did not.

</details>

## 3. Add a {{First Name}} field (build)

**Objective:** Create a computed placeholder.

**Instructions:** Make {{First Name}} available: the first word of Name. Verify changes the template's greeting to "Hi {{First Name}}," and checks Ana's letter and status.

**Starting point:** the complete solution with the `sample` data

**Expected result:** "Hi Ana," and Status Created.

**Hints:**

1. Fields are built in buildFields().
2. Add the new key just before return fields;
3. String(fields.Name).split(" ")[0] is the first word.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();
  });
  return fields;
```

with:

```javascript
    fields[key] = value instanceof Date ? Utilities.formatDate(value, tz, DOC_CONFIG.dateFormat) : String(value).trim();
  });
  fields["First Name"] = String(fields.Name || "").split(" ")[0];
  return fields;
```

**Why:** Computed fields let templates say exactly what people expect without extra columns.

</details>

## 4. Test the email rule (test)

**Objective:** Protect validation with a unit test.

**Instructions:** Add a test: an email with no dot after the @ (cara@example) is reported as "invalid email". Verify runs your tests on the real code and on a version that only checks for an @.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the weak version fails.

**Hints:**

1. Copy the "a missing name is reported" test.
2. Call validateFields({ Name: "Cara", Email: "cara@example" }).
3. Expect "invalid email".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the document name is filled from the fields"
```

with:

```javascript
    test_("an email without a dot in the domain is invalid", () => {
      assertEqual_(validateFields({ Name: "Cara", Email: "cara@example" }), "invalid email");
    }),
    test_("the document name is filled from the fields"
```

**Why:** A test pins down the rule, so a later "simplification" cannot quietly let bad addresses through.

</details>

## 5. Check the template's fields (extend)

**Objective:** Catch template problems before generating.

**Instructions:** Add listTemplateFields(): write every placeholder found in the template to a Template Fields sheet with Status built-in (Today), column (a Recipients header exists) or missing.

**Starting point:** the complete solution with the `sample` data

**Expected result:** {{Today}} built-in; the five others column; an unknown {{Sender}} is missing.

**Hints:**

1. Open the template with DocumentApp.openById(getTemplate_().getId()).
2. findPlaceholders(body.getText()) lists them.
3. p.slice(2, -2) removes the braces.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Lists the template's placeholders and whether Recipients has a matching column. */
function listTemplateFields() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const headers = ss.getSheetByName(DOC_CONFIG.sheet).getDataRange().getValues()[0].map(h => String(h).trim());
  const text = DocumentApp.openById(getTemplate_().getId()).getBody().getText();
  const rows = findPlaceholders(text).map(p => {
    const key = p.slice(2, -2);
    return [p, key === "Today" ? "built-in" : headers.includes(key) ? "column" : "missing"];
  });
  let sheet = ss.getSheetByName("Template Fields");
  if (!sheet) sheet = ss.insertSheet("Template Fields");
  sheet.clearContents();
  const out = [["Placeholder", "Status"]].concat(rows);
  sheet.getRange(1, 1, out.length, 2).setValues(out);
}
```

**Why:** Checking the template against the sheet finds typos before anyone receives a letter with {{Sender}} in it.

</details>

## Debugging investigations

### Letters still show {{Start date}}

A colleague tidied the template. Now new letters say "Your access starts on {{Start date}}." and Status says Review.

**Expected:** "Your access starts on March 23, 2026." and Status Created.

**Actual:** Ran without an error, but Status says "Review: {{Start date}} not filled" and the letters show {{Start date}}.

**Symptoms:**

- Only the start date is not filled
- The Start Date column has values
- Status starts with Review

**Hints:**

1. Compare the placeholder with the column header letter by letter.
2. Placeholders are matched exactly, including capital letters.
3. Fix the template, not the code.

<details><summary>Cause and fix</summary>

The template's placeholder is spelled {{Start date}}, but the column is Start Date

Placeholders and headers must match exactly. The Review status exists for exactly this kind of mistake.

**Prevention:** Run the template check from exercise 5 after editing a template.

</details>

### The folder stays empty

Status says Created for three rows, but the Generated Letters folder is empty.

**Expected:** Three letters inside Generated Letters.

**Actual:** Ran without an error, but the letters are in the root of My Drive, not in Generated Letters.

**Symptoms:**

- Status and links look correct
- The links open the right letters
- Drive shows the letters next to the template

**Hints:**

1. Look at the Drive tree: where are the new files?
2. Read the makeCopy() call.
3. makeCopy(name) copies into the same folder as the original.

<details><summary>Cause and fix</summary>

makeCopy() is called without the destination folder

makeCopy(name) keeps the copy next to the original. makeCopy(name, folder) puts it where you want it.

**Prevention:** Add a test that counts the files in the output folder after a run (test t3).

</details>

### Everyone is called Ana

Ben's and Eve's letters both start "Dear Ana Silva,", and the template now shows Ana's details.

**Expected:** Each letter names its own recipient; the template still has {{placeholders}}.

**Actual:** Ran without an error, but the template was filled with Ana's data and every later letter is a copy of Ana's letter.

**Symptoms:**

- The first letter still has {{Name}}
- Later letters all show Ana
- The template has no placeholders left

**Hints:**

1. Open the template in the Drive and Docs tab.
2. Which document does openById() open?
3. The copy's ID and the template's ID are different.

<details><summary>Cause and fix</summary>

The code opens and fills the template instead of the copy

Copy first, then open the copy. Filling the template destroys it for every later row.

**Prevention:** Keep a test that checks the template is unchanged after a run (test t7).

</details>

## Experiments

1. **Change a plan in the sheet** — Set Recipients!D3 to Pro. Predict: Change Ben Okafor's Plan to Pro. What does his letter say? Expected: Ben's letter: "the Pro plan for Okafor Logistics".
2. **Create a letter again** — Clear Recipients!F5. Predict: Clear Dev Patel's Status. How many letters are in the folder after the run? Expected: 4 letters; Dev's row gets a new link.
3. **Edit the template** — Edit Welcome Letter Template: Kind regards, → Best wishes, Predict: Change "Kind regards," to "Best wishes," in the template. Do you need to change the code? Expected: Every new letter ends with Best wishes,
4. **Fix an invalid email** — Set Recipients!B4 to cara@example.com. Predict: Correct Cara's email to cara@example.com. Is a letter created for her? Expected: Welcome Letter - Cara Nguyen appears; her Status becomes Created.
5. **A different date format** — Set DOC_CONFIG.dateFormat to "yyyy-MM-dd". Predict: Change dateFormat to "yyyy-MM-dd". What does Ana's letter say? Expected: "Your access starts on 2026-03-23."
