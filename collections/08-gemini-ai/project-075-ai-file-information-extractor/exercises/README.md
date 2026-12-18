# Project 75 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what happened.

**Instructions:** Run Extract new and changed files, read Extracted and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Which vendor is empty?
3. Which file was never read?

<details><summary>Solution</summary>

3; Fabrikam Foods Inc.; Scanned lease.pdf.

**Why:** Checks and skips in action.

</details>

## 2. Names exactly as written (modify)

**Objective:** Edit the prompt.

**Instructions:** Add the sentence Write company names exactly as in the file. to the end of EXTRACT.instructions.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Every request contains the new sentence.

**Hints:**

1. EXTRACT.instructions is one string.
2. Add it before the closing quote.
3. Keep the full stop.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
never guess or calculate a value.",
```

with:

```javascript
never guess or calculate a value. Write company names exactly as in the file.",
```

**Why:** The prepared answers do not change, but with a real model a clearer instruction reduces Check: rows. The check stays either way.

</details>

## 3. Total value (build)

**Objective:** Use the table.

**Instructions:** Add totalValue(): after the sample run it logs Total contract value: 70100.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Total contract value: 70100

**Hints:**

1. Find the column by its header.
2. Only numbers count.
3. reduce().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** True for a yyyy-mm-dd text
```

with:

```javascript
/** Logs the total value of the extracted contracts. */
function totalValue() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EXTRACT.outputSheet).getDataRange().getValues();
  const col = rows[0].indexOf("Contract value");
  const total = rows.slice(1).filter(r => typeof r[col] === "number").reduce((n, r) => n + r[col], 0);
  const text = "Total contract value: " + total;
  console.log(text);
  return total;
}

/** True for a yyyy-mm-dd text
```

**Why:** The extracted table feeds budgets and reports.

</details>

## 4. Test impossible dates (test)

**Objective:** Protect the date check.

**Instructions:** Add a test: 2026-04-31 is not a real date. Verify runs your tests on the real code and on a version that only checks the format.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. realDate_("2026-04-31").
2. April has 30 days.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the schema follows the Fields sheet"
```

with:

```javascript
    test_("30 April is the last day of April", () => {
      assertEqual_(realDate_("2026-04-31"), false);
    }),
    test_("the schema follows the Fields sheet"
```

**Why:** The existing test already uses 2026-02-30; one more month makes the rule clear.

</details>

## 5. End after start (extend)

**Objective:** Check values against each other.

**Instructions:** When both Start date and End date are kept and End date is before Start date, add the issue End date is before Start date.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A contract ending before it starts needs a check.

**Hints:**

1. Check after the map.
2. Find the two fields by name.
3. yyyy-mm-dd texts compare correctly as strings.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { values: values, issues: issues };
}
```

with:

```javascript
  const s = fields.findIndex(f => f.name === "Start date"), e = fields.findIndex(f => f.name === "End date");
  if (s >= 0 && e >= 0 && values[s] && values[e] && values[e] < values[s]) issues.push("End date is before Start date");
  return { values: values, issues: issues };
}
```

**Why:** Cross-field checks catch swapped values.

</details>

## Debugging investigations

### Supplier instead of Vendor

The Northwind contract shows Failed this morning, while the other files were extracted.

**Expected:** Northwind: Extracted

**Actual:** Failed: The answer for Northwind cleaning contract does not follow the schema: answer.Vendor is missing.

**Symptoms:**

- The Requests tab shows a 200 answer
- The answer has a Supplier key
- Only one row failed

**Hints:**

1. Compare the answer's keys with Fields.
2. Which key is required?
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model used Supplier instead of the required Vendor key; the schema refused it

Model answers vary: run again (here the prepared answer now fits). A failed row has no stored time, so it is read again.

**Prevention:** Keep "Use exactly these keys" in the instructions.

</details>

### Strange characters sent

After a change, the Requests tab shows a request full of unreadable characters for the scanned lease.

**Expected:** Skipped: application/pdf is not read (save it as a Google Doc first)

**Actual:** Failed: … (the PDF's bytes were sent as text)

**Symptoms:**

- Four requests instead of three
- The PDF row is not Skipped
- Tokens went up

**Hints:**

1. Which types can be read as text?
2. Look at the first line of extractFile_().
3. What does getDataAsString() do with a PDF?

<details><summary>Cause and fix</summary>

The type check was disabled, so the PDF's binary content was read as text and sent

Decide by type what can be read; list the rest for a person.

**Prevention:** Keep a list of supported types and test a PDF.

</details>

### Everything read again

Every run sends every file again, although nothing in the folder changed.

**Expected:** 4 unchanged

**Actual:** 0 unchanged

**Symptoms:**

- The second run sends 3 requests
- Last updated looks the same
- Tokens double every day

**Hints:**

1. Run twice.
2. Look at sameSecond_().
3. What does + 1 do?

<details><summary>Cause and fix</summary>

The comparison adds a millisecond, so the stored time never equals the file's time

A comparison that is never true turns a cache into a cost. In real Sheets an exact millisecond comparison fails the same way, because Sheets keeps whole seconds.

**Prevention:** Test the second run, not only the first.

</details>

## Experiments

1. **Change a field's type** — Change the Type of Notice period (days) (B6) to date. Predict: Notice period (days) becomes a date field. What happens to Northwind's 60? Expected: The request schema says string; the answers still hold numbers, which fail the schema.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. How many rows does Extracted get besides the header? Expected: Three prompts wait in AI Exchange; only the skipped PDF has a row.
3. **A bad field type** — Change the Type of Contract value (B3) to money. Predict: A field's type is money. What happens? Expected: Fields row 3: type must be text, number or date.
4. **One file fails** — Add a prepared 429 answer for the Contoso file. Predict: Gemini answers 429 for the Contoso file every time. What happens to the others? Expected: Contoso: Failed after one retry; the others as before.
5. **Read a file again** — Clear Northwind's Last updated cell (Extracted C2). Predict: Northwind's stored Last updated is cleared. How many files are sent now? Expected: Northwind is read again with Contoso, Fabrikam and the printer lease; 0 unchanged.
