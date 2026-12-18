# Project 16 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a proposal builder in Google Apps Script that picks a template, adds a section per service and inserts a pricing table that always adds up.

**Learning objectives**

- Choose a template per row
- Validate before creating files
- Price with a capped discount
- Insert sections and a table at placeholders

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 16
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, two drafts are created in Proposals. Northwind Traders (Standard template) gets two service sections and a table with a 10% discount: $6,050.00 − $605.00 = $5,445.00. Blue Harbor Clinic (Enterprise template, codes typed as "web, seo, ads") gets three services, an extra Service levels section and no discount row. Lakeside Bakery is skipped because SOCIAL is not in Services.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copy-pasted proposals with wrong totals. Expected: The preview paragraph.
2. **Show the catalogues** — Show: Services and Templates. Click: Data tab → Services. Explain: Codes, descriptions and prices. Expected: Three services.
3. **Validation** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: First problem becomes the status. Expected: checkProposal highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: what is Northwind's total? ($5,445.00) Expected: ✓ and ✗ rows with totals.
5. **Service sections** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: Two elements per service. Expected: Insertion code highlighted.
6. **Pricing table** — Show: Card 6. Click: Card 6. Highlight: card 6. Explain: Rows as data, then insertTable(). Expected: pricingRows highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Open both drafts. Expected: Two drafts in Proposals.
8. **The status** — Show: Proposals sheet. Click: Proposals tab. Explain: Draft values and the skipped row. Expected: Draft $5,445.00.
9. **Change the catalogue** — Show: Experiment 2. Click: Experiments → Add a service to the catalogue. Explain: Lakeside is no longer skipped. Expected: Draft $1,950.00.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More pricing options. Explain: Quantities and tax, verified by tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a proposal builder that uses your current catalogue, keeps discounts within limits and produces drafts that add up. Adapt the templates and services to your own offer.

**Optional extension.** Show investigation 3: why the placeholder is removed at index + 1.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a proposal builder in Google Apps Script that picks a template, adds a section per service and inserts a pricing table that always adds up.
- Problem: Sales staff assemble proposals by copying an old one, pasting service descriptions from different files and recalculating prices by hand. Proposals end up with outdated descriptions, wrong totals or a discount that was never approved.
- Who uses it: Agencies, consultants, freelancers and small sales teams.

### Architecture — Learn tab, about 2 min

- Click the Catalogues stage: Codes and template names become keys.
- Click the Validate the row stage: Everything is checked before any file is made.
- Click the Price stage: Round each step to cents.
- Click the Service sections stage: Two elements per service.
- Click the Pricing table stage: Insert, then remove the placeholder.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Proposals sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupProposals() once: it creates the Proposals, Services and Templates sheets with sample data, two proposal templates and a Proposals folder. Template IDs are written to the Templates sheet and the folder ID to Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load proposals and catalogues: Open the Data tab and click Load Sample Data. Look at both templates in the Drive and Docs tab. Expected: Proposals, Services and Templates sheets.
- Step 2 — Read the catalogues: Read Proposals and build the Services and Templates Maps. Click Check Step. Expected: 4 proposals · services: WEB, SEO, ADS · templates: Standard, Enterprise.
- Step 3 — Validate and price: Write checkProposal(), serviceCodes() and priceProposal(). Click Check Step. Expected: P-101 = $5,445.00, P-102 = $6,950.00, P-103 skipped.
- Step 4 — Build the drafts: Write createProposal_() and pricingRows(). Click Check Step. Expected: Two drafts with service sections and a pricing table.
- Step 5 — Record drafts: Write Status and Proposal URL. Click Check Step (it runs twice). Expected: Draft and value recorded; the second run creates nothing.

### Code explanation — Code tab, about 4 min

- Card 1 One lookup helper for every catalogue (Code.gs lines 165–173): Two catalogues, one tested function. Adding a third (for example Terms) is one more call.
- Card 2 Validate before creating anything (Code.gs lines 77–89): A half-built proposal in Drive is worse than a clear Skipped status in the sheet.
- Card 3 Pricing with rounding (Code.gs lines 99–103): Rounding at each step means what is printed is what is added.
- Card 4 Money and percentages for people (Code.gs lines 107–109): Clients read the total first; it must look exactly right.
- Card 5 A section per service (Code.gs lines 129–135): Each service keeps its heading and description together, in the order the row lists them.
- Card 6 The pricing table (Code.gs lines 148–155): Building rows as data first makes the table easy to test without a document.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, two drafts are created in Proposals. Northwind Traders (Standard template) gets two service sections and a table with a 10% discount: $6,050.00 − $605.00 = $5,445.00. Blue Harbor Clinic (Enterprise template, codes typed as "web, seo, ads") gets three services, an extra Service levels section and no discount row. Lakeside Bakery is skipped because SOCIAL is not in Services.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Northwind draft has the exact expected text — Fields, sections, table and dates.
- Blue Harbor uses the Enterprise template and normalized codes — Template choice and no discount row.
- Pricing table rows and no leftover placeholders — Insert and remove at the right positions.
- Status shows the draft value — Created, skipped and already created.

### Debugging — Debug tab, about 2 min

- Open Northwind's discount is refused. Scenario: The sales lead approved 10% off for Northwind and typed it in. The proposal was not created.
- Click Run the Broken Application. Actual: Ran without an error, but Status says "Skipped: discount must be between 0% and 30%".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Format the Discount column as a percentage so 10% is stored as 0.1.

### Independent extension — Overview tab, about 1 min

- Quantities and recurring fees: Let each service be ordered in a quantity (WEB×1, SEO×2) and mark some services as monthly, shown in a separate Monthly fees table.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupProposals and complete the authorization (Sheets, Docs and Drive).
6. Show the two templates and the Templates sheet.
7. Run buildProposals.
8. Open the Proposals folder in Drive.
9. Open Northwind's draft and check the table.
10. Return to the Proposals sheet and show the statuses.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build Client Proposals from a Service Catalogue

**Alternative title:** Automated Business Proposals in Google Docs with Apps Script

**Thumbnail concept:** A proposal with a pricing table next to a services sheet, text "Proposals that add up".

**YouTube description:**

```text
Build draft proposals from a sheet: each row picks a template and a list of service codes, the script looks up descriptions and prices, inserts a section per service and a pricing table with subtotal, discount and total, and records the draft link and value for review.

In this lesson you will:
• Choose a template per row
• Validate before creating files
• Price with a capped discount
• Insert sections and a table at placeholders

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/16-business-proposal-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-016-business-proposal-builder

Chapters (add timestamps after recording):
00:00 Proposals by hand
00:00 Catalogue and templates
00:00 Validating rows
00:00 Pricing and rounding
00:00 Formatting money
00:00 Service sections
00:00 The pricing table
00:00 Drafts and status
00:00 Debug a missing table
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Business Proposal Builder. Sales staff assemble proposals by copying an old one, pasting service descriptions from different files and recalculating prices by hand. In about 9 minutes you will choose a template per row and insert sections and a table at placeholders. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/16-business-proposal-builder/ #GoogleAppsScript #Automation
```

