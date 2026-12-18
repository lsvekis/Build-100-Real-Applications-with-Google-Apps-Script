# Project 16 — Automated Business Proposal Builder

Build draft proposals from a sheet: each row picks a template and a list of service codes, the script looks up descriptions and prices, inserts a section per service and a pricing table with subtotal, discount and total, and records the draft link and value for review.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/16-business-proposal-builder/

## Application overview

**Problem.** Sales staff assemble proposals by copying an old one, pasting service descriptions from different files and recalculating prices by hand. Proposals end up with outdated descriptions, wrong totals or a discount that was never approved.

**Who uses it.** Agencies, consultants, freelancers and small sales teams.

**Value.** Every proposal uses the current service catalogue and price list, totals are always right, discounts stay within an approved limit and nothing is sent until someone has reviewed the draft.

Difficulty: Intermediate · Learning time: 70 min · Video: 9 min quick / 20 min complete

## Learning objectives

- Choose a template per row by looking up its document ID in a sheet.
- Turn a list of codes into catalogue entries, normalizing case, separators and duplicates.
- Validate a row fully before creating any file, with one clear reason.
- Price a proposal with a capped discount and consistent rounding.
- Insert headed sections and a table where placeholder paragraphs are, then remove the placeholders.
- Format money with a currency sign, thousands separators and cents.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Lookups, validation, pricing, service sections and pricing table
- `solution/Tests.gs` — Unit tests for codes, pricing and money formatting
- `setup/Setup.gs` — Optional: creates two templates, the Proposals folder and the sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupProposals() once: it creates the Proposals, Services and Templates sheets with sample data, two proposal templates and a Proposals folder. Template IDs are written to the Templates sheet and the folder ID to Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: setupProposals() creates the templates and folder. Template IDs live in the Templates sheet; the folder ID is in Script Properties. You can paste your own IDs instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **buildProposals** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Proposals (the folder) holds two drafts; the Proposals sheet shows Draft $5,445.00 and Draft $6,950.00 with links.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Proposals**

```csv
Proposal ID,Client,Contact,Template,Services,Discount,Status,Proposal URL
P-101,Northwind Traders,Ana Silva,Standard,WEB; SEO,0.1,,
P-102,Blue Harbor Clinic,Ben Okafor,Enterprise,"web, seo, ads",,,
P-103,Lakeside Bakery,Cara Nguyen,Standard,SEO; SOCIAL,0,,
P-100,Summit Legal,Dev Patel,Standard,SEO,0,"Draft $1,250.00",virtual://docs/earlier-summit
```

**Services**

```csv
Code,Service,Description,Price
WEB,Website redesign,"A responsive five-page website with your branding, contact form and analytics.",4800
SEO,Search optimization,Keyword research and on-page improvements for up to 20 pages.,1250
ADS,Ad campaign setup,"One search campaign with three ad groups, conversion tracking and a launch report.",900
```

**Templates**

```csv
Template,Document ID
Standard,virtual-template-standard
Enterprise,virtual-template-enterprise
```

**Proposal Template - Standard** (Google Docs template (simulated), `data/sample-proposal-template-standard.txt`)

```text
Proposal for {{Client}}
Prepared for {{Contact}} · Proposal {{Proposal ID}} · {{Date}}
Our understanding
{{Client}} wants to reach more customers online and measure the results.
Services
{{SERVICES}}
Investment
{{PRICING}}
Total investment: {{Total}}. This proposal is valid until {{Valid Until}}.
```

**Proposal Template - Enterprise** (Google Docs template (simulated), `data/sample-proposal-template-enterprise.txt`)

```text
Proposal for {{Client}}
Prepared for {{Contact}} · Proposal {{Proposal ID}} · {{Date}}
Our understanding
{{Client}} wants to reach more customers online and measure the results.
Services
{{SERVICES}}
Service levels
A dedicated account manager and a 4-hour response time on business days.
Investment
{{PRICING}}
Total investment: {{Total}}. This proposal is valid until {{Valid Until}}.
```

## Expected output

**Northwind Traders proposal (Standard, 10% discount, simulated Google Doc)** (`buildProposals()` on the sample data)

Document **Proposal P-101 - Northwind Traders** (Google Docs, in My Drive / Proposals):

```text
Proposal for Northwind Traders
Prepared for Ana Silva · Proposal P-101 · March 16, 2026
Our understanding
Northwind Traders wants to reach more customers online and measure the results.
Services
Website redesign
A responsive five-page website with your branding, contact form and analytics.
Search optimization
Keyword research and on-page improvements for up to 20 pages.
Investment
Service	Price
Website redesign	$4,800.00
Search optimization	$1,250.00
Subtotal	$6,050.00
Discount (10%)	-$605.00
Total	$5,445.00
Total investment: $5,445.00. This proposal is valid until April 15, 2026.
```

Execution log:

```
Created 2, skipped 1, already created 1
```

**Blue Harbor Clinic proposal (Enterprise, no discount)** (`buildProposals()` on the sample data)

Document **Proposal P-102 - Blue Harbor Clinic** (Google Docs, in My Drive / Proposals):

```text
Proposal for Blue Harbor Clinic
Prepared for Ben Okafor · Proposal P-102 · March 16, 2026
Our understanding
Blue Harbor Clinic wants to reach more customers online and measure the results.
Services
Website redesign
A responsive five-page website with your branding, contact form and analytics.
Search optimization
Keyword research and on-page improvements for up to 20 pages.
Ad campaign setup
One search campaign with three ad groups, conversion tracking and a launch report.
Service levels
A dedicated account manager and a 4-hour response time on business days.
Investment
Service	Price
Website redesign	$4,800.00
Search optimization	$1,250.00
Ad campaign setup	$900.00
Subtotal	$6,950.00
Total	$6,950.00
Total investment: $6,950.00. This proposal is valid until April 15, 2026.
```

Execution log:

```
Created 2, skipped 1, already created 1
```

**Proposals after the run** (`buildProposals()` on the sample data)

```csv
Proposal ID,Client,Contact,Template,Services,Discount,Status,Proposal URL
P-101,Northwind Traders,Ana Silva,Standard,WEB; SEO,0.1,"Draft $5,445.00",virtual://docs/virtual-doc-0001
P-102,Blue Harbor Clinic,Ben Okafor,Enterprise,"web, seo, ads",,"Draft $6,950.00",virtual://docs/virtual-doc-0002
P-103,Lakeside Bakery,Cara Nguyen,Standard,SEO; SOCIAL,0,Skipped: unknown service SOCIAL,
P-100,Summit Legal,Dev Patel,Standard,SEO,0,"Draft $1,250.00",virtual://docs/earlier-summit
```

Execution log:

```
Created 2, skipped 1, already created 1
```

**Execution log** (`buildProposals()` on the sample data)

Execution log:

```
Created 2, skipped 1, already created 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Northwind draft has the exact expected text — locally verified in the academy simulator
- Blue Harbor uses the Enterprise template and normalized codes — locally verified in the academy simulator
- Pricing table rows and no leftover placeholders — locally verified in the academy simulator
- Status shows the draft value — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice creates nothing new — locally verified in the academy simulator
- Templates are never modified — locally verified in the academy simulator
- Larger data: every validation rule and duplicates — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Docs: headings and table — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rows whose Status starts with Draft are skipped (test t6).
- **data is missing:** Missing sheets, columns or the folder property stop the run. Rows with a missing ID or client, an unknown template or service, no services or a discount outside 0–30% are skipped with the reason in Status.
- **a service fails:** If a template ID in Templates is wrong, the run stops at that row with "No item with the given ID could be found"; earlier drafts exist but their Status is not written yet. Fix the ID and check Proposals before rerunning.
- **permissions:** Spreadsheets, Google Docs and Google Drive access. It never deletes, shares, exports or emails files.
- **resources created or modified:** Creates one Google Doc per new proposal in Proposals and writes Status and Proposal URL.
- **recovery:** Fix the data named in Status and run again. To rebuild a draft, clear its Status; the old draft stays in Drive.

## Exercises

See `exercises/README.md`: Read the proposal builder; Client first in the file name; A scope line; Test the discount label; Pipeline by template.

## AI prompts

See `prompts/README.md`: Plan proposal builder for your data; Explain the proposal builder code; More pricing options; Debug the proposal builder; Refactor the proposal builder for production.

## Troubleshooting

- **Status says Skipped: discount must be between 0% and 30%** — Type discounts as fractions (0.1) or format the column as a percentage.
- **Status says Skipped: unknown template** — The Template must match a name in the Templates sheet exactly.
- **A draft still shows {{SERVICES}} or {{PRICING}}** — Each placeholder must be alone in its own paragraph in the template.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: buildProposals** — Save the project (Ctrl+S / Cmd+S) and choose buildProposals in the function menu before clicking Run.

## Reset

Clear Status and Proposal URL to rebuild drafts. The script never deletes drafts.

## Extension idea

**Quantities and recurring fees.** Let each service be ordered in a quantity (WEB×1, SEO×2) and mark some services as monthly, shown in a separate Monthly fees table.

- Codes may carry a quantity: "SEO×2" or "SEO*2".
- Line amounts are price × quantity.
- Services with Unit = month go into a second table and are not part of the one-time total.
- All existing tests still pass.

## Official documentation

- [Body.insertParagraph()](https://developers.google.com/apps-script/reference/document/body#insertParagraph(Integer,String))
- [Body.insertTable()](https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][]))
- [Paragraph.setHeading()](https://developers.google.com/apps-script/reference/document/paragraph#setHeading(ParagraphHeading))
- [File.makeCopy()](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
