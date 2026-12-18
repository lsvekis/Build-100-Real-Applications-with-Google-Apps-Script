# Project 12 — Guided exercises

## 1. Read the invoice builder (understand)

**Objective:** Follow one invoice through the code.

**Instructions:** Use the trace, the PDF preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the INV-1001 step in the trace.
2. Find INV-1003 in Line Items.
3. Which Document method returns the PDF data?

<details><summary>Solution</summary>

1,559.40; it has no line items; Document.getAs(MimeType.PDF).

**Why:** The trace shows every calculation before any file is created.

</details>

## 2. Rename the table columns (modify)

**Objective:** Change the generated table.

**Instructions:** Use the header row Item | Quantity | Price | Line total in the line-item table.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The first table row reads Item, Quantity, Price, Line total.

**Hints:**

1. The header row is the first array in rows.
2. It is in exportInvoice_().
3. Only the labels change.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const rows = [["Description", "Qty", "Unit price", "Amount"]].concat(
```

with:

```javascript
  const rows = [["Item", "Quantity", "Price", "Line total"]].concat(
```

**Why:** The table is built from arrays, so its labels are ordinary strings.

</details>

## 3. Add an early-payment discount (build)

**Objective:** Add an optional setting that changes the calculation.

**Instructions:** Support an optional Discount Rate setting (blank = 0) applied to the subtotal before tax: total = subtotal − discount + tax on (subtotal − discount). Verify adds Discount Rate 0.05 and checks INV-1001's total.

**Starting point:** the complete solution with the `sample` data

**Expected result:** INV-1001: 1380 − 69 = 1311; tax 170.43; total 1,481.43.

**Hints:**

1. parseSettings() returns discountRate (0 when missing).
2. Pass settings.discountRate to calculateInvoice() as a new last parameter.
3. Calculate discount, then tax on subtotal − discount.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    currency: String(s.Currency || "$").trim()
```

with:

```javascript
    currency: String(s.Currency || "$").trim(),
    discountRate: typeof s["Discount Rate"] === "number" ? s["Discount Rate"] : 0
```

In `Code.gs` replace:

```javascript
itemsById.get(id) || [], settings.taxRate, tz);
```

with:

```javascript
itemsById.get(id) || [], settings.taxRate, tz, settings.discountRate);
```

In `Code.gs` replace:

```javascript
function calculateInvoice(id, row, cols, items, taxRate, tz) {
```

with:

```javascript
function calculateInvoice(id, row, cols, items, taxRate, tz, discountRate) {
```

In `Code.gs` replace:

```javascript
  const tax = round2_(subtotal * taxRate);
```

with:

```javascript
  const discount = round2_(subtotal * (discountRate || 0));
  const tax = round2_((subtotal - discount) * taxRate);
```

In `Code.gs` replace:

```javascript
    total: round2_(subtotal + tax),
```

with:

```javascript
    total: round2_(subtotal - discount + tax),
```

**Why:** A new rule touches settings, the call and the calculation, and nothing else. Defaulting to 0 keeps old spreadsheets working.

</details>

## 4. Test the zero-quantity rule (test)

**Objective:** Protect line validation with a unit test.

**Instructions:** Add a test: a line with quantity 0 makes the invoice invalid ("line 1 is invalid"). Verify runs your tests on the real code and on a version that accepts zero.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the version that accepts 0 fails.

**Hints:**

1. Copy the "a quantity typed as text is rejected" test.
2. Use [["Design", 0, 100]] as the items.
3. Expect .problem to be "line 1 is invalid".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an invoice without line items is rejected"
```

with:

```javascript
    test_("a line with quantity 0 is rejected", () => {
      assertEqual_(calculateInvoice("INV-1", row, INV_COLS, [["Design", 0, 100]], 0.13, tz).problem, "line 1 is invalid");
    }),
    test_("an invoice without line items is rejected"
```

**Why:** No existing test used a zero quantity, so changing <= to < would have gone unnoticed. A test fixes the rule in place.

</details>

## 5. Client totals (extend)

**Objective:** Summarize exported invoices.

**Instructions:** Add writeClientTotals(): for rows with Status "PDF created", write Client | Invoices | Total to a Client Totals sheet, largest total first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After buildInvoices: Acme Co 1559.4, Delta LLC 1412.5, Echo Arts 1001.75, Birch Ltd 644.07.

**Hints:**

1. Read Invoices with readTable_() and findColumns().
2. Use a Map from client to { count, total }.
3. Sort with (a, b) => b[2] - a[2].

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Writes one row per client with the number and total of exported invoices, largest first. */
function writeClientTotals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const invoices = readTable_(ss, INVOICE_CONFIG.invoicesSheet);
  const cols = findColumns(invoices[0], INVOICE_CONFIG.invoiceColumns, INVOICE_CONFIG.invoicesSheet);
  const totals = new Map();
  invoices.slice(1).forEach(row => {
    if (row[cols.Status] !== INVOICE_CONFIG.doneStatus) return;
    const client = String(row[cols.Client]).trim();
    const t = totals.get(client) || { count: 0, total: 0 };
    t.count++;
    t.total = round2_(t.total + row[cols.Total]);
    totals.set(client, t);
  });
  const rows = Array.from(totals, ([client, t]) => [client, t.count, t.total]).sort((a, b) => b[2] - a[2]);
  let sheet = ss.getSheetByName("Client Totals");
  if (!sheet) sheet = ss.insertSheet("Client Totals");
  sheet.clearContents();
  const out = [["Client", "Invoices", "Total"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}
```

**Why:** The Invoices sheet already holds the totals the builder recorded, so a summary needs no Docs or Drive calls.

</details>

## Debugging investigations

### Nothing is exported

After the bookkeeper updated the settings, buildInvoices stops immediately with a message about the tax rate.

**Expected:** Three PDFs, INV-1001 total 1,559.40.

**Actual:** Exception: Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).

**Symptoms:**

- No files are created
- The message names Invoice Settings
- Tax Rate shows 13% (left-aligned text)

**Hints:**

1. Read Invoice Settings!B3.
2. Is 13% a number or text in that cell?
3. The code expects 0.13.

<details><summary>Cause and fix</summary>

Tax Rate was typed as the text 13% instead of the number 0.13

The validation did its job: it stopped before 13 could be used as 1300%. The fix is in the data.

**Prevention:** Format the Tax Rate cell as a percentage in the real sheet, so 13% is stored as 0.13.

</details>

### Every invoice is due a month late

Acme Co asks why their 30-day invoice from March 2 is due on May 1.

**Expected:** Due date: April 1, 2026.

**Actual:** Ran without an error, but every due date is one month too late (INV-1001: May 1, 2026).

**Symptoms:**

- Totals are correct
- Every due date is exactly one month late
- Issue dates are correct

**Hints:**

1. Compare an issue date and its due date.
2. Look at addDays_().
3. In JavaScript, new Date(2026, 3, 1) is April 1: months start at 0.

<details><summary>Cause and fix</summary>

The month from formatDate() (3 for March) is passed to new Date() without subtracting 1

formatDate() gives months as 1–12, but new Date(year, month, day) counts months from 0. Subtract 1 when going from text to a Date.

**Prevention:** Keep the unit test that checks one known due date ("the due date counts calendar days…").

</details>

### {{ITEMS}} printed on the invoice

The PDFs have the table, but a line reading {{ITEMS}} is still under it.

**Expected:** No placeholder text in any PDF.

**Actual:** Ran without an error, but every PDF still contains the line {{ITEMS}} after the table.

**Symptoms:**

- The table is in the right place
- The marker line follows it
- Every invoice has the problem

**Hints:**

1. Open a PDF in the Drive and Docs tab.
2. insertTable() adds a table; does it remove anything?
3. Look for removeFromParent().

<details><summary>Cause and fix</summary>

The marker paragraph is never removed after the table is inserted

insertTable() inserts before the marker; the marker stays until you remove it.

**Prevention:** Test that no exported text contains {{ (test t1 compares the whole PDF text).

</details>

## Experiments

1. **A lower tax rate** — Set Invoice Settings!B3 to 0.05. Predict: Set Tax Rate to 0.05. What is INV-1001's total? Expected: 1380 + 69 = 1,449.00.
2. **Add a line item** — Append INV-1003 | Bookkeeping (hours) | 2 | 60 to Line Items. Predict: Add a line for INV-1003 (2 hours at 60). Is a PDF made for Cedar Inc? Expected: Invoice INV-1003 - Cedar Inc.pdf, total 135.60.
3. **Change the currency** — Set Invoice Settings!B5 to €. Predict: Set Currency to €. How does the total line read? Expected: Every amount starts with €.
4. **Longer payment terms** — Set Invoices!D2 to 45. Predict: Change INV-1001's Due Days to 45. What is the due date? Expected: Due date: April 16, 2026.
5. **Shorter file names** — Change the name line in exportInvoice_(). Predict: Name documents "INV-1001 Acme Co" instead. What is the PDF called? Expected: INV-1001 Acme Co.pdf in Invoices.
