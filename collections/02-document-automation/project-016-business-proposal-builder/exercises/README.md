# Project 16 — Guided exercises

## 1. Read the proposal builder (understand)

**Objective:** Follow validation and pricing for the sample data.

**Instructions:** Use the trace, the drafts and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the ✓ rows in the trace.
2. Read P-103's Services.
3. Which Body method places the pricing table?

<details><summary>Solution</summary>

2; SOCIAL; Body.insertTable().

**Why:** The trace uses the same rules as checkProposal().

</details>

## 2. Client first in the file name (modify)

**Objective:** Change the draft name.

**Instructions:** Name drafts "<Client> - Proposal <ID>".

**Starting point:** the complete solution with the `sample` data

**Expected result:** Northwind Traders - Proposal P-101.

**Hints:**

1. The name is set in createProposal_().
2. fields.Client and fields["Proposal ID"].
3. Swap the order.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
template.makeCopy("Proposal " + fields["Proposal ID"] + " - " + fields.Client, folder)
```

with:

```javascript
template.makeCopy(fields.Client + " - Proposal " + fields["Proposal ID"], folder)
```

**Why:** Client-first names group a client's proposals together in Drive.

</details>

## 3. A scope line (build)

**Objective:** Add a computed field.

**Instructions:** Provide {{Scope}}: the chosen service names joined with ", ". Verify adds "Scope: {{Scope}}" under the details line.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Scope: Website redesign, Search optimization.

**Hints:**

1. fields is built in buildProposals().
2. chosen holds the service objects.
3. chosen.map(s => s.name).join(", ")

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      Total: formatMoney(pricing.total)
```

with:

```javascript
      Total: formatMoney(pricing.total),
      Scope: chosen.map(s => s.name).join(", ")
```

**Why:** Computed fields are built from the same data as the sections.

</details>

## 4. Test the discount label (test)

**Objective:** Protect the percentage label with a unit test.

**Instructions:** Add a test: the discount row label for a 7% discount is "Discount (7%)". Verify runs your tests on the real code and on a version without Math.round().

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without rounding fails.

**Hints:**

1. pricingRows(priceProposal([seo], 0.07)) gives the rows.
2. The discount row is index 3.
3. Compare rows[3][0].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("discounts are rounded to cents"
```

with:

```javascript
    test_("the discount label shows a whole percentage", () => {
      assertEqual_(pricingRows(priceProposal([seo], 0.07))[3][0], "Discount (7%)");
    }),
    test_("discounts are rounded to cents"
```

**Why:** 0.07 × 100 is 7.000000000000001 in floating point; the existing test uses 0.1, which happens to give exactly 10.

</details>

## 5. Pipeline by template (extend)

**Objective:** Summarize drafts.

**Instructions:** Add writePipeline(): a Pipeline sheet with Template, Drafts and Total value for every row whose Status starts with Draft, sorted by template.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After buildProposals: Enterprise 1 6950; Standard 2 6695 (P-101 and the earlier P-100).

**Hints:**

1. Filter rows whose Status starts with Draft.
2. Reprice each with serviceCodes() and priceProposal().
3. Group in a Map by template.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Number of drafts and their total value per template, in a Pipeline sheet. */
function writePipeline() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = readTable_(ss, PROP_CONFIG.proposalsSheet);
  const cols = findColumns(rows[0], PROP_CONFIG.proposalColumns, PROP_CONFIG.proposalsSheet);
  const services = readLookup_(ss, PROP_CONFIG.servicesSheet, PROP_CONFIG.serviceColumns, r => ({
    code: String(r[0]).trim().toUpperCase(), name: String(r[1]).trim(), description: String(r[2]).trim(), price: r[3]
  }));
  const byTemplate = new Map();
  rows.slice(1).filter(r => String(r[cols.Status]).indexOf(PROP_CONFIG.doneStatus) === 0).forEach(r => {
    const chosen = serviceCodes(r[cols.Services]).map(code => services.get(code)).filter(Boolean);
    const total = priceProposal(chosen, Number(r[cols.Discount]) || 0).total;
    const t = String(r[cols.Template]).trim();
    const entry = byTemplate.get(t) || [0, 0];
    byTemplate.set(t, [entry[0] + 1, round2_(entry[1] + total)]);
  });
  const out = [["Template", "Drafts", "Total value"]].concat(Array.from(byTemplate, ([t, e]) => [t].concat(e)).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Pipeline");
  if (!sheet) sheet = ss.insertSheet("Pipeline");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** Repricing from the catalogue keeps the summary consistent with the drafts.

</details>

## Debugging investigations

### Northwind's discount is refused

The sales lead approved 10% off for Northwind and typed it in. The proposal was not created.

**Expected:** A draft for $5,445.00.

**Actual:** Ran without an error, but Status says "Skipped: discount must be between 0% and 30%".

**Symptoms:**

- Only Northwind is affected
- The discount looks like 10
- Other proposals are created

**Hints:**

1. Look at Proposals!F2.
2. Is 10 a rate or a percentage?
3. Rates are fractions: 10% is 0.1.

<details><summary>Cause and fix</summary>

The discount was typed as 10 instead of 0.1, so it reads as 1000%

The validation protected the client from a 1000% discount; the data needed fixing, not the code.

**Prevention:** Format the Discount column as a percentage so 10% is stored as 0.1.

</details>

### Service descriptions are mixed up

In Blue Harbor's draft, headings and descriptions are out of order and a description sits under the wrong service.

**Expected:** Each heading followed by its own description.

**Actual:** Ran without an error, but the Services section interleaves headings and descriptions incorrectly.

**Symptoms:**

- Proposals with one service look fine
- With two or more services the order breaks
- The pricing table is correct

**Hints:**

1. Compare Northwind (2 services) and a one-service proposal.
2. How many elements does each service add?
3. Where should service n start?

<details><summary>Cause and fix</summary>

Each service adds two paragraphs, but the code moves forward by one position per service

Positions must advance by the number of elements inserted per item: 2n and 2n + 1.

**Prevention:** Test with at least two services and compare the whole text (test t1).

</details>

### The pricing table is missing

Drafts show the text {{PRICING}} under Investment and no table.

**Expected:** A pricing table under Investment.

**Actual:** Ran without an error, but every draft shows {{PRICING}} and no table.

**Symptoms:**

- Totals in the text are right
- Services are right
- Only the table is gone

**Hints:**

1. Open a draft's Investment section.
2. Where is the placeholder after insertTable()?
3. insertTable() pushes the placeholder down by one.

<details><summary>Cause and fix</summary>

The code removes the element at the old index, which is now the new table, instead of the placeholder at index + 1

Inserting before an element shifts it down; remove it at its new position.

**Prevention:** Check drafts for leftover {{ in a test (t3).

</details>

## Experiments

1. **Offer Blue Harbor a discount** — Set Proposals!F3 to 0.15. Predict: Set P-102's discount to 0.15. What does its Status show? Expected: $6,950.00 − $1,042.50 = $5,907.50, with a Discount (15%) row.
2. **Add a service to the catalogue** — Append SOCIAL | Social media plan | A three-month content calendar for two networks. | 700. Predict: Add SOCIAL to Services at $700. What happens to Lakeside Bakery? Expected: P-103 · Draft $1,950.00.
3. **Switch template** — Set Proposals!D2 to Enterprise. Predict: Change P-101's template to Enterprise. What appears in its draft? Expected: Northwind's draft includes Service levels.
4. **Shorter validity** — Set PROP_CONFIG.validDays to 14. Predict: Set validDays to 14. Until when is the proposal valid? Expected: valid until March 30, 2026.
5. **Another currency** — Set PROP_CONFIG.currency to CA$. Predict: Set currency to "CA$". How is the Northwind total written? Expected: Total investment: CA$5,445.00.
