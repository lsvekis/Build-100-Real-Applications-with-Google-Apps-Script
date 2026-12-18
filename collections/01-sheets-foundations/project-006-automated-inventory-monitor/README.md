# Project 06 — Automated Inventory Monitor

Calculate current stock from opening stock plus IN and OUT movements, work out days of cover, flag products to reorder or that are out of stock, and write a color-coded Stock Status sheet with suggested reorder quantities.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/06-automated-inventory-monitor/

## Application overview

**Problem.** Stock levels kept by hand drift from reality: someone forgets to subtract a delivery note, a product runs out before anyone notices, and the reorder list is rebuilt from memory every Friday.

**Who uses it.** Small business owners, office managers, warehouse and retail staff, school and lab coordinators.

**Value.** Stock is always calculated from the movement log, so it can be checked and corrected; low-stock products are flagged in color with a reorder quantity, and bad movement rows are counted instead of silently changing the numbers.

Difficulty: Beginner · Learning time: 55 min · Video: 7 min quick / 16 min complete

## Learning objectives

- Read two related tables and join them by a key (SKU) with a Map.
- Apply a movement log (IN adds, OUT subtracts) to opening balances.
- Skip and count invalid movements: unknown SKUs, unknown types, non-positive or text quantities.
- Derive status, days of cover and reorder quantity from business rules.
- Color cells by status with one setBackgrounds() call.
- Clear values and formats before rewriting an output sheet so old colors never linger.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — Configuration, colors, updateStockStatus() and the pure calculateStock()
- `solution/Tests.gs` — Unit tests for the stock calculation and thresholds
- `setup/Setup.gs` — Optional: creates the two input sheets with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create Products and Movements sheets and paste the sample CSVs into A1, or run setupInventory from Setup.gs.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **updateStockStatus** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Stock Status shows 35 OK (green), 3 Reorder 9 and 40 Reorder 160 (yellow), 0 Out of stock 30 (red). The log shows skippedMovements 2.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid`, `noMoves` (one CSV per sheet, plus JSON).

**Products**

```csv
SKU,Product,Opening Stock,Reorder Point,Target Stock,Avg Daily Usage
P-100,Printer Paper,40,20,100,5
P-200,Toner,6,4,12,0.5
P-300,Pens,120,50,200,10
P-400,Staples,10,5,30,1
```

**Movements**

```csv
Date,SKU,Type,Qty
2026-03-09,P-100,OUT,15
2026-03-10,P-300,OUT,80
2026-03-11,P-200,OUT,3
2026-03-12,P-100,IN,10
2026-03-13,P-400,OUT,10
2026-03-13,P-999,OUT,2
2026-03-14,P-300,RETURN,5
```

## Expected output

**Stock Status sheet** (`updateStockStatus()` on the sample data)

```csv
SKU,Product,Current Stock,Days of Cover,Status,Reorder Qty
P-100,Printer Paper,35,7,OK,0
P-200,Toner,3,6,Reorder,9
P-300,Pens,40,4,Reorder,160
P-400,Staples,0,0,Out of stock,30
```

Execution log:

```
{"products":4,"reorder":2,"outOfStock":1,"skippedMovements":2}
```

**Execution log** (`updateStockStatus()` on the sample data)

Execution log:

```
{"products":4,"reorder":2,"outOfStock":1,"skippedMovements":2}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected Stock Status — locally verified in the academy simulator
- Execution log counts statuses and skipped movements — locally verified in the academy simulator
- Status cells are colored — locally verified in the academy simulator
- A duplicate SKU stops the run — locally verified in the academy simulator
- Missing Products sheet stops with a clear error — locally verified in the academy simulator
- No movements: stock equals opening stock — locally verified in the academy simulator
- Running twice gives the same result and colors — locally verified in the academy simulator
- Larger dataset: lower-case types, zero usage, inputs unchanged — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Old colors are removed when a status changes — locally verified in the academy simulator
- Setup does not overwrite existing sheets — locally verified in the academy simulator
- Real Sheets: colors and number formats — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Stock Status is cleared (values and colors) and rebuilt from the inputs each run (tests t7 and t10).
- **data is missing:** Missing sheets stop the run. No movements: stock = opening stock. Invalid movements are skipped and counted. Zero usage gives a blank days of cover.
- **a service fails:** Inputs are never written. If the run fails between the value write and the color write, rerun it.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Stock Status (values and formats). Never changes Products or Movements.
- **recovery:** Fix the data (the skipped count tells you how many rows) and run again.

## Exercises

See `exercises/README.md`: Read the monitor; Order in packs of 10; Count movements per product; Test negative stock; Build a reorder list.

## AI prompts

See `prompts/README.md`: Plan inventory monitor for your data; Explain the inventory monitor code; Smarter reorder rules; Debug the inventory monitor; Refactor the inventory monitor for production.

## Troubleshooting

- **Exception: Products sheet not found. (or Movements)** — Name the tabs exactly Products and Movements.
- **Exception: Duplicate SKU in Products: …** — Each SKU must appear once in Products. Remove or rename the extra row.
- **A stock level is too high** — Look at skippedMovements: a Qty typed as text, an unknown SKU or a misspelled type is skipped.
- **Script function not found: updateStockStatus** — Save the project (Ctrl+S / Cmd+S) and choose updateStockStatus in the function menu before clicking Run.

## Reset

Delete the Stock Status tab; it is rebuilt on the next run. Products and Movements are never changed.

## Extension idea

**Usage-based reordering.** Calculate average daily usage from the last 14 days of OUT movements and add supplier lead time, so the reorder decision adapts to demand.

- Average daily usage = OUT quantity in the 14 days before the simulated today ÷ 14.
- Add a Lead Time (days) column to Products.
- Status Reorder when days of cover is below lead time + 3 safety days.
- Keep the typed Avg Daily Usage as a fallback when there is no recent history.

## Official documentation

- [Range.setBackgrounds()](https://developers.google.com/apps-script/reference/spreadsheet/range#setBackgrounds(Object))
- [Sheet.clear() and clearContents()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#clear())
- [Best practices: batch operations](https://developers.google.com/apps-script/guides/support/best-practices)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
