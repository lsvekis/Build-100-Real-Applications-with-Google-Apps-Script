# Project 12 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build an invoice generator in Google Apps Script that calculates totals to the cent, builds a line-item table in Google Docs, exports a PDF and logs every export.

**Learning objectives**

- Group line items with a Map
- Calculate money and dates correctly
- Insert a table at a marker paragraph
- Export and log PDFs

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 12
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, three PDFs appear in the Invoices folder (INV-1001 Acme Co $1,559.40, INV-1002 Birch Ltd $644.07, INV-1005 Echo Arts $1,001.75). INV-1003 is skipped because it has no line items, INV-1004 was exported earlier, and the Export Log lists the three new PDFs.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Retyped invoices, wrong cents, duplicates. Expected: The preview paragraph.
2. **Show the data** — Show: Invoices and Line Items. Click: Data tab. Explain: Two sheets joined by Invoice #. Expected: 5 invoices, 7 lines.
3. **Show the template** — Show: Invoice Template. Click: Run tab → Drive and Docs. Explain: {{ITEMS}} marks where the table goes. Expected: The template.
4. **Group the items** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: One Map, one lookup per invoice. Expected: groupItems highlighted.
5. **Calculate** — Show: Card 3 and the trace. Click: Card 3, Step Through Example. Highlight: card 3. Explain: Ask: what is INV-1001's total? (1,559.40) Expected: Calculations per invoice.
6. **Table at the marker** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: findText, insertTable, removeFromParent. Expected: Table code highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Open the PDF preview. Expected: Three PDFs in Invoices.
8. **The record** — Show: Invoices and Export Log. Click: Export Log tab. Highlight: card 6. Explain: Totals, links and a log. Expected: Three log rows.
9. **Change a setting** — Show: Experiment 3. Click: Experiments → Change the currency. Explain: € everywhere, no code change. Expected: Total due: €1,559.40.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More invoice rules. Explain: Ask for per-line tax, verify with the tests. Expected: The prompt with your code.

**Closing takeaway.** We've built an invoice builder that calculates to the cent, builds a table in a Google Doc, exports a PDF and keeps a log. Point it at your own template and settings and it works the same way.

**Optional extension.** Show investigation 2: the zero-based month bug that makes every invoice due a month late.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an invoice generator in Google Apps Script that calculates totals to the cent, builds a line-item table in Google Docs, exports a PDF and logs every export.
- Problem: Small businesses copy last month's invoice, retype the client and items, recalculate tax by hand and save a PDF. Totals drift by a cent, due dates are miscounted, an invoice is sent twice or not at all, and nobody can list what was exported.
- Who uses it: Freelancers, small business owners, office managers and bookkeepers who invoice from a spreadsheet.

### Architecture — Learn tab, about 2 min

- Click the Settings and items stage: Validate the tax rate and group line items by invoice number.
- Click the Calculate stage: Pure arithmetic, rounded to cents.
- Click the Fill the template stage: Same copy-then-fill pattern as Project 11.
- Click the Table and PDF stage: Replace the marker with a table, save, then export.
- Click the Record and log stage: Every PDF can be traced back to a run.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Invoices sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupInvoiceBuilder() once: it creates the Invoices, Line Items and Invoice Settings sheets with sample data, an Invoice Template document with a {{ITEMS}} line and an Invoices folder, and saves their IDs in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load invoices, items and settings: Open the Data tab and click Load Sample Data. Look at the Invoice Template in the Drive and Docs tab. Expected: Three sheets and the template.
- Step 2 — Read, validate and group: Validate the settings and group the line items. Click Check Step. Expected: 5 invoices · line items for INV-1001, INV-1002, INV-1004, INV-1005 · tax 0.13; Tax Rate 13% is rejected.
- Step 3 — Calculate each invoice: Write calculateInvoice() and skip invalid invoices. Click Check Step. Expected: INV-1001 total 1559.4 due April 1, 2026; INV-1005 total 1001.75; no files yet.
- Step 4 — Fill, add the table and export: Write exportInvoice_(): fill the copy, replace {{ITEMS}} with a table and save a PDF. Click Check Step. Expected: 3 documents and 3 PDFs in Invoices; INV-1001's PDF matches the expected text.
- Step 5 — Record totals and log exports: Write Total, Status and PDF URL and append to the Export Log. Click Check Step (it runs twice). Expected: Statuses and links recorded; the second run exports nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Validate the settings (Code.gs lines 72–75): A wrong tax rate would put wrong totals on every invoice. Checking it once, first, is the cheapest place to catch it.
- Card 2 Group line items by invoice (Code.gs lines 86–94): One pass over Line Items, then one fast lookup per invoice, instead of filtering the whole sheet for every invoice.
- Card 3 Calculate to the cent (Code.gs lines 98–113): Rounding each step the same way a person would gives totals that add up on paper.
- Card 4 Fill the invoice template (Code.gs lines 124–136): The layout, logo and wording stay in the template, where a non-programmer can change them.
- Card 5 Replace {{ITEMS}} with a table, then export (Code.gs lines 138–149): replaceText() can only replace text; a variable number of rows needs a real table built at the right place.
- Card 6 Totals, status and the export log (Code.gs lines 61–66): The sheet answers "was this invoice sent, for how much, and where is the file?" without opening Drive.
- Card 7 Calendar days and rounding (Code.gs lines 159–166): Dates and money are where invoices are most often wrong by "just one".

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, three PDFs appear in the Invoices folder (INV-1001 Acme Co $1,559.40, INV-1002 Birch Ltd $644.07, INV-1005 Echo Arts $1,001.75). INV-1003 is skipped because it has no line items, INV-1004 was exported earlier, and the Export Log lists the three new PDFs.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 12 local tests should pass.
- INV-1001's PDF has the exact expected text — Fields, dates, money formatting and the table.
- Total, Status and PDF URL are recorded — Created, skipped and already exported rows.
- Export Log lists each new PDF — Audit trail.
- The line-item table is built correctly — insertTable() at the marker.

### Debugging — Debug tab, about 2 min

- Open Nothing is exported. Scenario: After the bookkeeper updated the settings, buildInvoices stops immediately with a message about the tax rate.
- Click Run the Broken Application. Actual: Exception: Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Format the Tax Rate cell as a percentage in the real sheet, so 13% is stored as 0.13.

### Independent extension — Overview tab, about 1 min

- Per-line tax and payment tracking: Give each line its own tax rate (with the settings rate as the default) and add a Paid Date column; invoices with a Paid Date are listed separately in Client Totals.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupInvoiceBuilder and complete the authorization (Sheets, Docs and Drive).
6. Open the Invoice Template and point out the {{ITEMS}} line.
7. Run buildInvoices.
8. Open the Invoices folder and open Invoice INV-1001 - Acme Co.pdf.
9. Return to the sheet: show Total, Status, PDF URL and the Export Log.
10. Run buildInvoices again and show that nothing new is exported.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build PDF Invoices from Google Sheets with Line Items and Tax

**Alternative title:** Automated Invoice PDFs with Google Docs Templates and Apps Script

**Thumbnail concept:** A Line Items sheet beside a PDF invoice with a table and total, text "Invoices to the cent".

**YouTube description:**

```text
Build invoices from two sheets: line items become a table in a Google Docs invoice, subtotal, tax and total are calculated to the cent, the invoice is exported as a PDF into an Invoices folder, and totals, status, PDF links and an Export Log are written back to the spreadsheet.

In this lesson you will:
• Group line items with a Map
• Calculate money and dates correctly
• Insert a table at a marker paragraph
• Export and log PDFs

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/12-automated-pdf-invoice-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-012-automated-pdf-invoice-builder

Chapters (add timestamps after recording):
00:00 Invoices by hand
00:00 Invoices, items and settings
00:00 Validate the tax rate
00:00 Group line items
00:00 Calculate to the cent
00:00 Due dates
00:00 Table at a marker
00:00 Export the PDF
00:00 Log and rerun
00:00 Debug the due date

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated PDF Invoice Builder. Small businesses copy last month's invoice, retype the client and items, recalculate tax by hand and save a PDF. In about 9 minutes you will group line items with a Map and export and log PDFs. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/12-automated-pdf-invoice-builder/ #GoogleAppsScript #Automation
```

