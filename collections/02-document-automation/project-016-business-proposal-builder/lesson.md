# Project 16 — Automated Business Proposal Builder

Build draft proposals from a sheet: each row picks a template and a list of service codes, the script looks up descriptions and prices, inserts a section per service and a pricing table with subtotal, discount and total, and records the draft link and value for review.

## Architecture

- **Catalogues** — Codes and template names become keys. (input: Services, Templates; output: Two Maps)
- **Validate the row** — Everything is checked before any file is made. (input: One proposal row; output: "" or a reason)
- **Price** — Round each step to cents. (input: Services, discount; output: Lines, subtotal, discount, total)
- **Service sections** — Two elements per service. (input: Chosen services; output: Heading + description each)
- **Pricing table** — Insert, then remove the placeholder. (input: Pricing; output: A table at {{PRICING}})

## Code walkthrough

### 1. One lookup helper for every catalogue (Code.gs lines 165–173)

```javascript
function readLookup_(ss, name, columns, toEntry) {
  const values = readTable_(ss, name);
  const cols = findColumns(values[0], columns, name);
  const map = new Map();
  values.slice(1).forEach(row => {
    const entry = toEntry(columns.map(c => row[cols[c]]));
    if (entry.code) map.set(entry.code, entry);
  });
  return map;
```

readLookup_() reads a sheet, checks the named columns exist and calls toEntry() with the row's values in the order of those columns. toEntry() returns an object with a code; the Map is keyed by that code. Services use the upper-cased Code; Templates use the template name.

- **Why:** Two catalogues, one tested function. Adding a third (for example Terms) is one more call.
- **Input:** Services rows
- **Output:** Map { "WEB" → { name, description, price: 4800 }, … }
- **Watch out:** Codes typed in lower case in the catalogue would not match without toUpperCase().
- **Modify it:** Skip catalogue rows whose Price is not a number.

### 2. Validate before creating anything (Code.gs lines 77–89)

```javascript
function checkProposal(row, cols, services, templates) {
  if (!String(row[cols["Proposal ID"]]).trim() || !String(row[cols.Client]).trim()) return "missing proposal ID or client";
  const template = String(row[cols.Template]).trim();
  if (!templates.has(template)) return "unknown template " + (template || "(empty)");
  const codes = serviceCodes(row[cols.Services]);
  if (!codes.length) return "no services";
  const unknown = codes.filter(code => !services.has(code));
  if (unknown.length) return "unknown service " + unknown.join(", ");
  const discount = row[cols.Discount] === "" ? 0 : row[cols.Discount];
  if (typeof discount !== "number" || discount < 0 || discount > PROP_CONFIG.maxDiscount) {
    return "discount must be between 0% and " + Math.round(PROP_CONFIG.maxDiscount * 100) + "%";
  }
  return "";
```

The checks run in order: ID and client, template, at least one service, every service known, discount a number between 0 and the maximum (an empty cell means no discount). The first problem is returned as text and becomes the Status; "" means the row can be built.

- **Why:** A half-built proposal in Drive is worse than a clear Skipped status in the sheet.
- **Input:** P-103 with services SEO; SOCIAL
- **Output:** "unknown service SOCIAL"
- **Watch out:** A discount typed as 10 (meaning 10%) is rejected on purpose, not silently treated as 1000%.
- **Modify it:** Require a Contact as well.

### 3. Pricing with rounding (Code.gs lines 99–103)

```javascript
function priceProposal(services, discountRate) {
  const lines = services.map(s => ({ name: s.name, amount: round2_(s.price) }));
  const subtotal = round2_(lines.reduce((sum, l) => sum + l.amount, 0));
  const discount = round2_(subtotal * discountRate);
  return { lines, subtotal, rate: discountRate, discount, total: round2_(subtotal - discount) };
```

Each service becomes a line rounded to cents. reduce() adds them into the subtotal. The discount is the subtotal times the rate, rounded, and the total is the subtotal minus the rounded discount, so the numbers in the table always add up exactly.

- **Why:** Rounding at each step means what is printed is what is added.
- **Input:** WEB 4800, SEO 1250, rate 0.1
- **Output:** subtotal 6050, discount 605, total 5445
- **Watch out:** Rounding only the total can make printed lines disagree with it by a cent.
- **Modify it:** Add a tax line after the discount.

### 4. Money and percentages for people (Code.gs lines 107–109)

```javascript
function formatMoney(n) {
  const fixed = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (n < 0 ? "-" : "") + PROP_CONFIG.currency + fixed;
```

toFixed(2) always shows cents. The regular expression inserts a comma at every position that is followed by groups of exactly three digits up to the decimal point. The sign is handled separately so −605 becomes -$605.00, not $-605.00.

- **Why:** Clients read the total first; it must look exactly right.
- **Input:** -605
- **Output:** "-$605.00"
- **Watch out:** Without Math.abs() the minus sign ends up after the currency sign.
- **Modify it:** Support a currency that goes after the amount, such as 5 445,00 €.

### 5. A section per service (Code.gs lines 129–135)

```javascript
  const servicesAt = markerIndex_(body, "{{SERVICES}}");
  if (servicesAt >= 0) {
    services.forEach((s, n) => {
      body.insertParagraph(servicesAt + 2 * n, s.name).setHeading(DocumentApp.ParagraphHeading.HEADING2);
      body.insertParagraph(servicesAt + 2 * n + 1, s.description);
    });
    body.getChild(servicesAt + 2 * services.length).removeFromParent();
```

markerIndex_() finds the paragraph that holds {{SERVICES}}. Each service adds two paragraphs, so service n goes to servicesAt + 2n (its HEADING2 name) and servicesAt + 2n + 1 (its description). After all insertions the placeholder has moved down by 2 × the number of services, which is where it is removed.

- **Why:** Each service keeps its heading and description together, in the order the row lists them.
- **Input:** WEB, SEO at index 5
- **Output:** Elements 5–8: Website redesign, description, Search optimization, description
- **Watch out:** Using index + n for both elements interleaves headings and descriptions (investigation 2).
- **Modify it:** Add the price under each description.

### 6. The pricing table (Code.gs lines 148–155)

```javascript
function pricingRows(pricing) {
  const rows = [["Service", "Price"]].concat(pricing.lines.map(l => [l.name, formatMoney(l.amount)]));
  rows.push(["Subtotal", formatMoney(pricing.subtotal)]);
  if (pricing.discount > 0) {
    rows.push(["Discount (" + Math.round(pricing.rate * 100) + "%)", formatMoney(-pricing.discount)]);
  }
  rows.push(["Total", formatMoney(pricing.total)]);
  return rows;
```

The table is plain text in a 2D array: a header, one row per service, Subtotal, a Discount row only when there is a discount (its label shows the rounded percentage) and Total. In createProposal_() the table is inserted at the {{PRICING}} paragraph's index, which pushes that paragraph to index + 1, where it is removed.

- **Why:** Building rows as data first makes the table easy to test without a document.
- **Input:** pricing for Northwind
- **Output:** 6 rows from Service/Price to Total/$5,445.00
- **Watch out:** Removing the child at the old index deletes the new table and leaves {{PRICING}} (investigation 3).
- **Modify it:** Add a Payment terms row.

## Guided build

1. **Load proposals and catalogues** — Open the Data tab and click Load Sample Data. Look at both templates in the Drive and Docs tab. Expected: Proposals, Services and Templates sheets. Checkpoint: Data and templates are loaded
2. **Read the catalogues** — Read Proposals and build the Services and Templates Maps. Click Check Step. Expected: 4 proposals · services: WEB, SEO, ADS · templates: Standard, Enterprise. Checkpoint: Catalogues are read
3. **Validate and price** — Write checkProposal(), serviceCodes() and priceProposal(). Click Check Step. Expected: P-101 = $5,445.00, P-102 = $6,950.00, P-103 skipped. Checkpoint: Rows are validated and priced
4. **Build the drafts** — Write createProposal_() and pricingRows(). Click Check Step. Expected: Two drafts with service sections and a pricing table. Checkpoint: Drafts are complete
5. **Record drafts** — Write Status and Proposal URL. Click Check Step (it runs twice). Expected: Draft and value recorded; the second run creates nothing. Checkpoint: Status written and reruns are safe

## Reflection

- What should a person check before a proposal is sent?
- Who should be allowed to change prices in the catalogue?
- Which discounts need approval in your organization?
- How would you keep old proposals consistent when prices change?
- Which parts of a proposal should never be generated automatically?

