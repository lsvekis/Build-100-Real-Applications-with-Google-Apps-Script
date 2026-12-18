# Project 06 — Automated Inventory Monitor

Calculate current stock from opening stock plus IN and OUT movements, work out days of cover, flag products to reorder or that are out of stock, and write a color-coded Stock Status sheet with suggested reorder quantities.

## Architecture

- **Read two tables** — readTable_ stops with a clear message if either sheet is missing. (input: Products, Movements; output: Two 2D arrays)
- **Opening balances** — Each SKU gets its opening stock; duplicates stop the run. (input: Products rows; output: Map SKU → opening stock)
- **Apply movements** — IN adds, OUT subtracts; invalid rows are counted and skipped. (input: Movements rows; output: Map SKU → current stock; skipped 2)
- **Business rules** — Thresholds decide the status and the reorder quantity. (input: Current stock + product settings; output: Status, cover, reorder qty)
- **Colored Stock Status** — One write for values, one for colors. (input: Rows; output: Stock Status A1:F5 with colored Status)

## Code walkthrough

### 1. Read the two tables (Code.gs lines 88–93)

```javascript
function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
```

readTable_ is called twice, once for Products and once for Movements. It finds the sheet by name, throws "Products sheet not found." (or Movements) if it is missing, and returns all values, header row included. calculateStock() receives both arrays and does not touch the spreadsheet at all.

- **Why:** Reading in one place, with one error message pattern, keeps the main function short and the calculation testable.
- **Input:** Sheet names from INVENTORY_CONFIG
- **Output:** products (5 rows) and movements (8 rows)
- **Watch out:** The header row is included; calculateStock must skip it with slice(1).
- **Modify it:** Read a third table (Suppliers) the same way for the extension.

### 2. Opening balances in a Map (Code.gs lines 49–55)

```javascript
  for (const [sku, name, opening, reorderPoint, target, dailyUsage] of products.slice(1)) {
    if (!sku) continue;
    if (stock.has(sku)) {
      throw new Error("Duplicate SKU in Products: " + sku);
    }
    stock.set(sku, Number(opening) || 0);
    info.push({ sku, name, reorderPoint, target, dailyUsage });
```

Each product row is destructured into named values. Rows without a SKU are skipped. If the SKU is already in the Map, the run stops: two rows for P-200 would make every number for P-200 ambiguous. Otherwise stock.set(sku, opening) records the opening balance and info keeps the settings needed later.

- **Why:** The Map is the join between the two tables: movements will look products up by SKU.
- **Input:** ["P-100", "Printer Paper", 40, 20, 100, 5]
- **Output:** stock: P-100 → 40, P-200 → 6, P-300 → 120, P-400 → 10
- **Watch out:** Number(opening) || 0 turns a blank opening stock into 0, which may hide a missing value.
- **Modify it:** Report products with a blank opening stock instead of treating them as 0.

### 3. Apply the movement log (Code.gs lines 59–65)

```javascript
  for (const [date, sku, type, qty] of movements.slice(1)) {
    const kind = String(type).trim().toUpperCase();
    if (!stock.has(sku) || (kind !== "IN" && kind !== "OUT") || typeof qty !== "number" || qty <= 0) {
      skippedMovements++;
      continue;
    }
    stock.set(sku, stock.get(sku) + (kind === "IN" ? qty : -qty));
```

The type is trimmed and upper-cased so in, IN and "IN " are treated the same. A movement is skipped (and counted) if its SKU is not a known product, its type is neither IN nor OUT, or its quantity is not a positive number. Otherwise the ternary chooses +qty or −qty and the Map is updated. P-100: 40 − 15 + 10 = 35.

- **Why:** Bad movement rows are common. Counting them tells you to look, without letting them corrupt the stock.
- **Input:** ["2026-03-13", "P-999", "OUT", 2]
- **Output:** Skipped (unknown SKU); skippedMovements 1
- **Watch out:** A quantity typed as text ('15) is skipped, so the stock looks too high (investigation 1).
- **Modify it:** Treat RETURN as IN: (kind === "IN" || kind === "RETURN") ? qty : -qty, and allow RETURN in the check.

### 4. Status, days of cover and reorder quantity (Code.gs lines 69–76)

```javascript
  const rows = info.map(p => {
    const current = stock.get(p.sku);
    const status = statusFor(current, p.reorderPoint);
    if (status === "Reorder") stats.reorder++;
    if (status === "Out of stock") stats.outOfStock++;
    const cover = p.dailyUsage > 0 ? Math.round(current / p.dailyUsage * 10) / 10 : "";
    const reorderQty = status === "OK" ? 0 : Math.max(p.target - current, 0);
    return [p.sku, p.name, current, cover, status, reorderQty];
```

For each product, statusFor() applies the thresholds: 0 or below is Out of stock, at or below the reorder point is Reorder, otherwise OK. Days of cover divides the current stock by the daily usage and rounds to one decimal (blank when usage is 0, to avoid Infinity). The reorder quantity tops the stock back up to the target, but only when the status is not OK, and never below 0. Toner: 3 left, reorder point 4 → Reorder, 3 ÷ 0.5 = 6 days, 12 − 3 = 9 to order.

- **Why:** Turning numbers into decisions (what to order, how urgent) is what makes the sheet useful.
- **Input:** P-200: current 3, reorder point 4, target 12, usage 0.5
- **Output:** ["P-200", "Toner", 3, 6, "Reorder", 9]
- **Watch out:** Target minus reorder point (instead of minus current) gives a plausible but wrong quantity (investigation 2).
- **Modify it:** Round reorder quantities up to a pack size of 10: Math.ceil(qty / 10) * 10.

### 5. Write and color the Stock Status sheet (Code.gs lines 30–35)

```javascript
  const sheet = ss.getSheetByName(INVENTORY_CONFIG.outputSheet) || ss.insertSheet(INVENTORY_CONFIG.outputSheet);
  sheet.clear();
  sheet.getRange(1, 1, output.length, output[0].length).setValues(output);
  if (result.rows.length) {
    const colors = result.rows.map(row => [STATUS_COLORS[row[4]]]);
    sheet.getRange(2, 5, colors.length, 1).setBackgrounds(colors);
```

The output sheet is cleared with clear(), which removes values and colors, then the table is written in one setValues() call. For the colors, each row's status is looked up in STATUS_COLORS and wrapped in its own array ([color]) because setBackgrounds() needs a 2D array the same shape as the range: here 4 rows × 1 column starting at E2.

- **Why:** Color makes the urgent rows visible at a glance; batching keeps it fast.
- **Input:** 4 rows with statuses OK, Reorder, Reorder, Out of stock
- **Output:** E2 green, E3:E4 yellow, E5 red
- **Watch out:** A flat array ["#d9ead3", …] does not match the method signature and the run fails (investigation 3).
- **Modify it:** Color the whole row instead: getRange(2, 1, colors.length, 6) with [color, color, color, color, color, color] per row.

## Guided build

1. **Load the inventory** — Open the Data tab and click Load Sample Data. Expected: Two sheets: Products and Movements. Checkpoint: Both sheets are loaded
2. **Read both tables** — Read Products and Movements with readTable_() and log their sizes. Click Check Step. Expected: The log shows 4 products, 7 movements; without Products the run stops. Checkpoint: Reads both tables
3. **Calculate current stock** — Put opening stock in a Map, apply IN/OUT movements and count skipped rows. Click Check Step. Expected: [["P-100",35],["P-200",3],["P-300",40],["P-400",0]] skipped 2. Checkpoint: Stock levels are correct
4. **Apply the business rules** — Add statusFor(), days of cover and the reorder quantity. Click Check Step. Expected: Toner is Reorder 9, Pens Reorder 160, Staples Out of stock 30. Checkpoint: Statuses and quantities are correct
5. **Write and color the sheet** — Write Stock Status and color the Status column with setBackgrounds(). Click Check Step (it runs twice). Expected: The colored table, identical after a second run; inputs unchanged. Checkpoint: Stock Status matches

## Reflection

- Which balance in your work is kept as a typed number but should be a log?
- What would you do with the skipped movements count each week?
- Which threshold (reorder point, target) would you review first, and with whom?
- Why might someone prefer colors on the whole row?
- What could go wrong if two people record the same delivery?

