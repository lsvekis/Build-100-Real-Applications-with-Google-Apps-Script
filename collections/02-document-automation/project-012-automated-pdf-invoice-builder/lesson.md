# Project 12 — Automated PDF Invoice Builder

Build invoices from two sheets: line items become a table in a Google Docs invoice, subtotal, tax and total are calculated to the cent, the invoice is exported as a PDF into an Invoices folder, and totals, status, PDF links and an Export Log are written back to the spreadsheet.

## Architecture

- **Settings and items** — Validate the tax rate and group line items by invoice number. (input: Invoices, Line Items, Invoice Settings; output: Validated settings, Map of line items)
- **Calculate** — Pure arithmetic, rounded to cents. (input: One invoice row and its items; output: Lines, subtotal, tax, total, due date)
- **Fill the template** — Same copy-then-fill pattern as Project 11. (input: Template, invoice, settings; output: Filled invoice document)
- **Table and PDF** — Replace the marker with a table, save, then export. (input: {{ITEMS}} marker, line items; output: Table in the document, PDF in the folder)
- **Record and log** — Every PDF can be traced back to a run. (input: Totals, statuses, PDF links; output: Updated Invoices columns, Export Log rows)

## Code walkthrough

### 1. Validate the settings (Code.gs lines 72–75)

```javascript
function parseSettings(s) {
  const taxRate = s["Tax Rate"];
  if (typeof taxRate !== "number" || taxRate < 0 || taxRate >= 1) {
    throw new Error("Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).");
```

The tax rate must be a real number between 0 and 1. A value typed as 13% is stored by Sheets as text in this sheet, so typeof is "string" and the run stops before any document is created, with a message that shows the expected format. The other settings have defaults: My Business, Tax, $.

- **Why:** A wrong tax rate would put wrong totals on every invoice. Checking it once, first, is the cheapest place to catch it.
- **Input:** { "Business Name": "Northwind Studio", "Tax Rate": 0.13, "Tax Label": "HST", Currency: "$" }
- **Output:** { business: "Northwind Studio", taxRate: 0.13, taxLabel: "HST", currency: "$" }
- **Watch out:** Accepting 13 instead of 0.13 would charge 1300% tax; the upper limit prevents it.
- **Modify it:** Allow 13% by converting text ending in % to a number.

### 2. Group line items by invoice (Code.gs lines 86–94)

```javascript
function groupItems(items, cols) {
  const map = new Map();
  items.slice(1).forEach(row => {
    const id = String(row[cols["Invoice #"]]).trim().toUpperCase();
    if (!id) return;
    if (!map.has(id)) map.set(id, []);
    map.get(id).push([String(row[cols.Description]).trim(), row[cols.Qty], row[cols["Unit Price"]]]);
  });
  return map;
```

Each line-item row is filed under its invoice number. The number is trimmed and upper-cased, so " inv-1006 " and INV-1006 are the same invoice. Map.get(id) || [] later returns the items for one invoice, or an empty list when there are none.

- **Why:** One pass over Line Items, then one fast lookup per invoice, instead of filtering the whole sheet for every invoice.
- **Input:** ["INV-1001", "Website design", 1, 1200], ["INV-1001", "Hosting (months)", 12, 15], …
- **Output:** Map { "INV-1001" → [["Website design", 1, 1200], ["Hosting (months)", 12, 15]], … }
- **Watch out:** Without normalizing, a lower-case invoice number has "no line items" and is skipped.
- **Modify it:** Count line items per invoice and add an Items column to Invoices.

### 3. Calculate to the cent (Code.gs lines 98–113)

```javascript
function calculateInvoice(id, row, cols, items, taxRate, tz) {
  const issue = row[cols["Issue Date"]];
  const days = row[cols["Due Days"]];
  if (!(issue instanceof Date)) return { problem: "invalid issue date" };
  if (typeof days !== "number" || days < 0) return { problem: "invalid due days" };
  if (!items.length) return { problem: "no line items" };
  const lines = [];
  for (let n = 0; n < items.length; n++) {
    const [description, qty, price] = items[n];
    if (!description || typeof qty !== "number" || qty <= 0 || typeof price !== "number" || price < 0) {
      return { problem: "line " + (n + 1) + " is invalid" };
    }
    lines.push({ description, qty, price, amount: round2_(qty * price) });
  }
  const subtotal = round2_(lines.reduce((sum, line) => sum + line.amount, 0));
  const tax = round2_(subtotal * taxRate);
```

The issue date must be a Date and Due Days a non-negative number. Every line must have a description, a quantity above zero and a price of zero or more, or the invoice returns { problem } and is skipped. Each line amount is rounded to cents, the subtotal is their sum, and tax is the subtotal times the rate, rounded again. INV-1001: 1 × 1200 + 12 × 15 = 1380; 13% tax = 179.40; total 1559.40.

- **Why:** Rounding each step the same way a person would gives totals that add up on paper.
- **Input:** INV-1001 with 2 lines, tax rate 0.13
- **Output:** { subtotal: 1380, tax: 179.4, total: 1559.4, due: "April 1, 2026" }
- **Watch out:** Rounding only the final total lets line amounts, tax and total disagree on paper by a cent.
- **Modify it:** Add an optional Discount Rate before tax (exercise 3).

### 4. Fill the invoice template (Code.gs lines 124–136)

```javascript
function exportInvoice_(template, folder, invoice, settings) {
  const name = "Invoice " + invoice.id + " - " + invoice.client;
  const copy = template.makeCopy(name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  const money = n => formatMoney(n, settings.currency);
  const fields = {
    Business: settings.business, Invoice: invoice.id, Client: invoice.client,
    "Issue Date": invoice.issue, "Due Date": invoice.due,
    Subtotal: money(invoice.subtotal), "Tax Label": settings.taxLabel,
    "Tax Rate": Math.round(settings.taxRate * 1000) / 10 + "%", Tax: money(invoice.tax), Total: money(invoice.total)
  };
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
```

The template is copied into the Invoices folder with a name such as "Invoice INV-1001 - Acme Co", then the copy is opened and every {{Key}} is replaced. Money values pass through formatMoney() and the rate is shown as 13%. The keys contain only letters and spaces, so they are safe inside the pattern.

- **Why:** The layout, logo and wording stay in the template, where a non-programmer can change them.
- **Input:** invoice INV-1001, settings
- **Output:** Copy with Northwind Studio, INV-1001, Acme Co, March 2, 2026, April 1, 2026, $1,380.00 …
- **Watch out:** Replacing values without formatMoney() prints 1559.4 instead of $1,559.40.
- **Modify it:** Add {{Client Email}} to the template and the fields.

### 5. Replace {{ITEMS}} with a table, then export (Code.gs lines 138–149)

```javascript
  const marker = body.findText("\\{\\{ITEMS\\}\\}");
  if (!marker) {
    throw new Error("Invoice Template: the {{ITEMS}} line is missing.");
  }
  const paragraph = marker.getElement().getParent();
  const rows = [["Description", "Qty", "Unit price", "Amount"]].concat(
    invoice.lines.map(l => [l.description, String(l.qty), money(l.price), money(l.amount)]));
  body.insertTable(body.getChildIndex(paragraph), rows);
  paragraph.removeFromParent();
  doc.saveAndClose();

  return folder.createFile(doc.getAs(MimeType.PDF));
```

findText() finds the {{ITEMS}} text; getElement().getParent() is the paragraph that holds it, and getChildIndex() its position in the body. insertTable() puts a table with a header row and one row per line at that position, and the marker paragraph is removed. saveAndClose() saves the document; getAs(MimeType.PDF) converts it, and createFile() saves the PDF next to it.

- **Why:** replaceText() can only replace text; a variable number of rows needs a real table built at the right place.
- **Input:** Paragraph "{{ITEMS}}" at index 6, 2 lines
- **Output:** Table: Description | Qty | Unit price | Amount, 2 rows · Invoice INV-1001 - Acme Co.pdf
- **Watch out:** Forgetting removeFromParent() leaves {{ITEMS}} in the PDF (investigation 3).
- **Modify it:** Change the table's header labels (exercise 2).

### 6. Totals, status and the export log (Code.gs lines 61–66)

```javascript
  if (out.length) {
    const sheet = ss.getSheetByName(INVOICE_CONFIG.invoicesSheet);
    sheet.getRange(2, cols.Total + 1, out.length, 1).setValues(out.map(r => [r[0]]));
    sheet.getRange(2, cols.Status + 1, out.length, 2).setValues(out.map(r => [r[1], r[2]]));
  }
  appendLog_(ss, log);
```

out has one [Total, Status, PDF URL] entry per row, including rows that were kept as they were. Total is written in one call, Status and PDF URL in another (they are next to each other). appendLog_() adds one Export Log row per new PDF with the time, number, client, total and file name, creating the sheet with headers the first time.

- **Why:** The sheet answers "was this invoice sent, for how much, and where is the file?" without opening Drive.
- **Input:** out (5 rows), log (3 rows)
- **Output:** Invoices E2:G6 updated; Export Log + 3 rows
- **Watch out:** Clearing the log each run would lose the history of earlier exports.
- **Modify it:** Add a Due Date column to the Export Log.

### 7. Calendar days and rounding (Code.gs lines 159–166)

```javascript
function addDays_(date, days, tz) {
  const [y, m, d] = Utilities.formatDate(date, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

/** Rounds to cents. Shifting with "e2" avoids errors such as Math.round(1.005 * 100) / 100 === 1. */
function round2_(n) {
  return Number(Math.round(n + "e2") + "e-2");
```

addDays_() reads the year, month and day in the spreadsheet's time zone and builds a new date with day + days; JavaScript rolls the month over (March 32 is April 1). This avoids adding 30 × 24 hours, which crosses the March daylight-saving change. round2_() rounds to cents by shifting the decimal point in text ("115.245e2" is exactly 11524.5), which avoids binary floating-point surprises such as 1.005 × 100 = 100.49999….

- **Why:** Dates and money are where invoices are most often wrong by "just one".
- **Input:** March 2, 2026 + 30 days · 1.005
- **Output:** April 1, 2026 · 1.01
- **Watch out:** JavaScript months start at 0: new Date(y, m, d) with the month from the text (3 for March) gives April (investigation 2).
- **Modify it:** Skip weekends: move a due date that falls on Saturday or Sunday to Monday.

## Guided build

1. **Load invoices, items and settings** — Open the Data tab and click Load Sample Data. Look at the Invoice Template in the Drive and Docs tab. Expected: Three sheets and the template. Checkpoint: Sheets and template are loaded
2. **Read, validate and group** — Validate the settings and group the line items. Click Check Step. Expected: 5 invoices · line items for INV-1001, INV-1002, INV-1004, INV-1005 · tax 0.13; Tax Rate 13% is rejected. Checkpoint: Settings validated and items grouped
3. **Calculate each invoice** — Write calculateInvoice() and skip invalid invoices. Click Check Step. Expected: INV-1001 total 1559.4 due April 1, 2026; INV-1005 total 1001.75; no files yet. Checkpoint: Totals and due dates are correct
4. **Fill, add the table and export** — Write exportInvoice_(): fill the copy, replace {{ITEMS}} with a table and save a PDF. Click Check Step. Expected: 3 documents and 3 PDFs in Invoices; INV-1001's PDF matches the expected text. Checkpoint: PDFs are exported
5. **Record totals and log exports** — Write Total, Status and PDF URL and append to the Export Log. Click Check Step (it runs twice). Expected: Statuses and links recorded; the second run exports nothing. Checkpoint: Recorded and safe to rerun

## Reflection

- Which invoice detail do you most often get wrong by hand?
- Where should the master copy of an invoice live: the PDF, the Doc or the sheet?
- Who should be able to change the tax rate?
- What would you do if a client disputes a total?
- How long must you keep exported invoices?

