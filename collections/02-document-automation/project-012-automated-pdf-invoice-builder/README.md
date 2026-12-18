# Project 12 — Automated PDF Invoice Builder

Build invoices from two sheets: line items become a table in a Google Docs invoice, subtotal, tax and total are calculated to the cent, the invoice is exported as a PDF into an Invoices folder, and totals, status, PDF links and an Export Log are written back to the spreadsheet.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/12-automated-pdf-invoice-builder/

## Application overview

**Problem.** Small businesses copy last month's invoice, retype the client and items, recalculate tax by hand and save a PDF. Totals drift by a cent, due dates are miscounted, an invoice is sent twice or not at all, and nobody can list what was exported.

**Who uses it.** Freelancers, small business owners, office managers and bookkeepers who invoice from a spreadsheet.

**Value.** Every invoice is calculated the same way, looks the same, lands in the same folder as a PDF and is logged. Invoices with problems are skipped with a reason, and exported invoices are never exported again.

Difficulty: Beginner · Learning time: 65 min · Video: 9 min quick / 20 min complete

## Learning objectives

- Group line items by invoice number with a Map.
- Calculate line amounts, subtotal, tax and total with correct rounding to cents.
- Count due dates in calendar days in the spreadsheet's time zone.
- Replace a marker paragraph with a table using findText(), insertTable() and removeFromParent().
- Export a document as a PDF with getAs(MimeType.PDF) and save it with Folder.createFile().
- Record totals, status and an export log so every PDF can be traced.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Groups items, calculates, fills the template, exports PDFs, logs
- `solution/Tests.gs` — Unit tests for totals, rounding, dates, settings and grouping
- `setup/Setup.gs` — Optional: creates the Invoice Template, Invoices folder, sheets and Script Properties
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupInvoiceBuilder() once: it creates the Invoices, Line Items and Invoice Settings sheets with sample data, an Invoice Template document with a {{ITEMS}} line and an Invoices folder, and saves their IDs in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates the template document and output folder in your Drive and stores their IDs in Script Properties. You can paste your own IDs there instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **buildInvoices** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Three Google Docs and three PDFs appear in the Invoices folder; Invoices shows totals 1,559.40, 644.07 and 1,001.75 with PDF links; Export Log has three rows.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Invoices**

```csv
Invoice #,Client,Issue Date,Due Days,Total,Status,PDF URL
INV-1001,Acme Co,2026-03-02,30,,,
INV-1002,Birch Ltd,2026-03-09,14,,,
INV-1003,Cedar Inc,2026-03-10,30,,,
INV-1004,Delta LLC,2026-03-12,30,1412.5,PDF created,virtual://drive/earlier-inv-1004
INV-1005,Echo Arts,2026-03-16,7,,,
```

**Line Items**

```csv
Invoice #,Description,Qty,Unit Price
INV-1001,Website design,1,1200
INV-1001,Hosting (months),12,15
INV-1002,Logo refresh,1,450
INV-1002,Business cards (boxes),3,39.99
INV-1004,Consulting (hours),10,125
INV-1005,Workshop,1,800
INV-1005,Travel,1,86.5
```

**Invoice Settings**

```csv
Setting,Value
Business Name,Northwind Studio
Tax Rate,0.13
Tax Label,HST
Currency,$
```

**Invoice Template** (Google Docs template (simulated), `data/sample-invoice-template.txt`)

```text
INVOICE
{{Business}}
Invoice number: {{Invoice}}
Billed to: {{Client}}
Issue date: {{Issue Date}}
Due date: {{Due Date}}
{{ITEMS}}
Subtotal: {{Subtotal}}
{{Tax Label}} ({{Tax Rate}}): {{Tax}}
Total due: {{Total}}
Thank you for your business.
```

## Expected output

**PDF for INV-1001 (simulated export)** (`buildInvoices()` on the sample data)

Document **Invoice INV-1001 - Acme Co.pdf** (simulated PDF export, in My Drive / Invoices):

```text
INVOICE
Northwind Studio
Invoice number: INV-1001
Billed to: Acme Co
Issue date: March 2, 2026
Due date: April 1, 2026
Description	Qty	Unit price	Amount
Website design	1	$1,200.00	$1,200.00
Hosting (months)	12	$15.00	$180.00
Subtotal: $1,380.00
HST (13%): $179.40
Total due: $1,559.40
Thank you for your business.
```

Execution log:

```
PDFs created 3, skipped 1, already done 1
```

**Invoices after the run** (`buildInvoices()` on the sample data)

```csv
Invoice #,Client,Issue Date,Due Days,Total,Status,PDF URL
INV-1001,Acme Co,2026-03-02,30,1559.4,PDF created,virtual://drive/virtual-pdf-0002
INV-1002,Birch Ltd,2026-03-09,14,644.07,PDF created,virtual://drive/virtual-pdf-0004
INV-1003,Cedar Inc,2026-03-10,30,,Skipped: no line items,
INV-1004,Delta LLC,2026-03-12,30,1412.5,PDF created,virtual://drive/earlier-inv-1004
INV-1005,Echo Arts,2026-03-16,7,1001.75,PDF created,virtual://drive/virtual-pdf-0006
```

Execution log:

```
PDFs created 3, skipped 1, already done 1
```

**Export Log** (`buildInvoices()` on the sample data)

```csv
Exported,Invoice #,Client,Total,PDF
2026-03-16 09:00,INV-1001,Acme Co,1559.4,Invoice INV-1001 - Acme Co.pdf
2026-03-16 09:00,INV-1002,Birch Ltd,644.07,Invoice INV-1002 - Birch Ltd.pdf
2026-03-16 09:00,INV-1005,Echo Arts,1001.75,Invoice INV-1005 - Echo Arts.pdf
```

Execution log:

```
PDFs created 3, skipped 1, already done 1
```

**Execution log** (`buildInvoices()` on the sample data)

Execution log:

```
PDFs created 3, skipped 1, already done 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- INV-1001's PDF has the exact expected text — locally verified in the academy simulator
- Total, Status and PDF URL are recorded — locally verified in the academy simulator
- Export Log lists each new PDF — locally verified in the academy simulator
- The line-item table is built correctly — locally verified in the academy simulator
- An invalid tax rate stops the run before any file is made — locally verified in the academy simulator
- A template without {{ITEMS}} gives a clear message — locally verified in the academy simulator
- Running twice exports nothing new — locally verified in the academy simulator
- The template is never modified — locally verified in the academy simulator
- Larger data: blank row, lower-case number, bad quantity, missing due days — locally verified in the academy simulator
- A missing Line Items sheet stops the run — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything in a new spreadsheet and skips when it exists — locally verified in the academy simulator
- Real Docs: PDF layout — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Invoices with Status "PDF created" are skipped and the Export Log only grows by new PDFs (test t7).
- **data is missing:** Missing sheets, columns or Script Properties, an invalid tax rate or a template without {{ITEMS}} stop the run before anything is created. Invoices with no or invalid line items, a bad issue date or due days are skipped with a reason.
- **a service fails:** If a run fails after some PDFs were created, their rows are not marked yet and would be exported again. Check the Invoices folder before rerunning, or write each status immediately (Project 20 shows how).
- **permissions:** Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.
- **resources created or modified:** Creates one Google Doc and one PDF per new invoice in the Invoices folder, writes Total, Status and PDF URL, and appends to Export Log. Never modifies the template, Line Items or Invoice Settings.
- **recovery:** Fix the data named in Status and run again. To re-export an invoice, clear its Status (the old PDF stays in Drive; remove it yourself if needed).

## Exercises

See `exercises/README.md`: Read the invoice builder; Rename the table columns; Add an early-payment discount; Test the zero-quantity rule; Client totals.

## AI prompts

See `prompts/README.md`: Plan invoice builder for your data; Explain the invoice builder code; More invoice rules; Debug the invoice builder; Refactor the invoice builder for production.

## Troubleshooting

- **Exception: Invoice Settings: Tax Rate must be a number…** — Type 0.13 (or format the cell as a percentage and type 13%).
- **Exception: Invoice Template: the {{ITEMS}} line is missing.** — Add a paragraph containing only {{ITEMS}} where the table should go.
- **A total is one cent different from your calculator** — Check whether your calculator rounded each line; the builder rounds each line, the subtotal and the tax.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: buildInvoices** — Save the project (Ctrl+S / Cmd+S) and choose buildInvoices in the function menu before clicking Run.

## Reset

Clear Total, Status and PDF URL to export again. Delete the Export Log sheet to start a new log. The script never deletes documents or PDFs.

## Extension idea

**Per-line tax and payment tracking.** Give each line its own tax rate (with the settings rate as the default) and add a Paid Date column; invoices with a Paid Date are listed separately in Client Totals.

- Line Items gets an optional Tax Rate column; blank uses the settings rate.
- The table shows tax per line and the totals add up to the cent.
- A Paid Date column on Invoices is never overwritten by the builder.
- Client Totals shows Paid and Unpaid totals per client.

## Official documentation

- [Body.insertTable()](https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][]))
- [Body.findText()](https://developers.google.com/apps-script/reference/document/body#findText(String))
- [Document.getAs()](https://developers.google.com/apps-script/reference/document/document#getAs(String))
- [Folder.createFile(blob)](https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
