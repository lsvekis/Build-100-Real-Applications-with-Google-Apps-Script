# Project 17 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a template audit in Google Apps Script that finds broken placeholders, missing documents and templates nobody registered.

**Learning objectives**

- Find placeholders with a regular expression
- Check required placeholders
- Handle documents that cannot be opened
- Compare a folder with a register

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 17
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, four active templates are checked. Welcome Letter is OK. Invoice is missing {{Total}}. Proposal - Standard has {Client}} instead of {{Client}}, so Client is missing and the braces are unbalanced. Certificate points to a document that no longer exists. Old Letter 2024 is retired and left alone, and Meeting Notes Template, found in the folder but not in the library, is added for review.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Templates break quietly over time. Expected: The preview paragraph.
2. **Show the library** — Show: Template Library and Categories. Click: Data tab → Template Library. Explain: Register and rules. Expected: Five templates.
3. **The folder** — Show: Drive and Docs tab. Click: Templates folder. Explain: Five Google Docs, one unregistered. Expected: Folder tree.
4. **Scanning** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: A global regular expression. Expected: scanPlaceholders highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: which templates have problems? Expected: One row per template with its rule.
6. **Unregistered** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: Folder versus register. Expected: findUnregistered_ highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Read the Issues column. Expected: OK, missing {{Total}}, …
8. **Fix a template** — Show: Experiment 4. Click: Experiments → Fix the brace. Explain: One brace caused two issues. Expected: Proposal - Standard · OK.
9. **Debug** — Show: Investigation 3. Click: Debugging → A retired template comes back. Highlight: card 6. Explain: Statement order matters. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A deeper template audit. Explain: Headers, footers and URLs. Expected: The prompt with your code.

**Closing takeaway.** We've built a template audit that keeps a library of templates honest without touching them. Run it before your generators do.

**Optional extension.** Show investigation 1: what happens when a URL is pasted instead of an ID.

## Complete project lesson (19 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a template audit in Google Apps Script that finds broken placeholders, missing documents and templates nobody registered.
- Problem: Over time a team collects dozens of templates. Some lose a placeholder after an edit, some have a typo such as {Client}}, some were deleted but are still referenced, and new ones are added to the folder without anyone knowing what they are for. Generators then fail or produce documents with {{gaps}}.
- Who uses it: Operations teams, document owners and anyone who maintains templates for other scripts.

### Architecture — Learn tab, about 2 min

- Click the Library and rules stage: Each category lists what it needs.
- Click the Scan stage: Every {{name}}, once.
- Click the Issues stage: Compare found with required.
- Click the Unregistered stage: Files nobody registered.
- Click the Register stage: Report; never modify templates.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Template Library sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupTemplateLibrary() once: it creates a Templates folder with two sample templates and the Template Library and Categories sheets. The folder ID is saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load the library: Open the Data tab and click Load Sample Data. Look at the Templates folder in the Drive and Docs tab. Expected: Template Library and Categories sheets.
- Step 2 — Read the library and rules: Read Template Library and the required placeholders. Click Check Step. Expected: 5 templates · categories: Letters, Invoices, Proposals, Certificates.
- Step 3 — Scan templates for issues: Write scanPlaceholders() and templateIssues(). Click Check Step. Expected: One line per active template with its placeholders and issues.
- Step 4 — Find unregistered templates: Write findUnregistered_() and count everything. Click Check Step. Expected: Checked 4, with issues 3, retired 1, unregistered 1.
- Step 5 — Record the audit: Write the results and append new rows. Click Check Step (it runs twice). Expected: Results written, one row appended; the second run appends nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Required placeholders per category (Code.gs lines 65–72): Generators depend on these placeholders; listing them once lets the audit check every template the same way.
- Card 2 Find every placeholder (Code.gs lines 79–88): A template's placeholders are its contract with the script that fills it.
- Card 3 Turn a scan into issues (Code.gs lines 92–101): Issues in a fixed order are easy to read and to test.
- Card 4 Read without stopping (Code.gs lines 105–109): An audit must report every problem, not stop at the first.
- Card 5 Find unregistered templates (Code.gs lines 114–123): Templates added straight to the folder are found and described instead of being forgotten.
- Card 6 Duplicates and retired rows (Code.gs lines 38–40): Order matters: the Set must know about every registered ID, active or not.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, four active templates are checked. Welcome Letter is OK. Invoice is missing {{Total}}. Proposal - Standard has {Client}} instead of {{Client}}, so Client is missing and the braces are unbalanced. Certificate points to a document that no longer exists. Old Letter 2024 is retired and left alone, and Meeting Notes Template, found in the folder but not in the library, is added for review.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Template Library after the audit — Placeholders, issues, dates and the appended row.
- Issues are reported in the documented order — Not found alone; missing before unbalanced.
- Retired rows are unchanged and not re-added — Register first, then skip.
- Log counts — Checked, issues, retired, unregistered.

### Debugging — Debug tab, about 2 min

- Open The welcome letter cannot be found. Scenario: A colleague updated the Welcome Letter's Document ID by copying it from the browser. Now the audit says the document is not found, and the Welcome Letter is also added again as unregistered.
- Click Run the Broken Application. Actual: Ran without an error, but F2 says "document not found" and a new Welcome Letter row appears at the end.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Accept URLs too: extract the ID with /\/d\/([\w-]+)/ before opening.

### Independent extension — Overview tab, about 1 min

- Template usage report: Add a Used By column listing which scripts or sheets use each template, and report templates nobody uses.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupTemplateLibrary and complete the authorization (Sheets, Docs and Drive).
6. Open the Invoice template and delete the line with {{Total}}.
7. Run auditTemplates.
8. Show the Issues column.
9. Add a new Google Doc to the Templates folder.
10. Run auditTemplates again and show the appended row.

## Publication resources

**Video title:** Google Apps Script Tutorial — Audit a Library of Google Docs Templates

**Alternative title:** Find Broken Placeholders in Google Docs Templates with Apps Script

**Thumbnail concept:** A template library sheet with red issues next to a document with {Client}}, text "Catch broken templates".

**YouTube description:**

```text
Keep a library of reusable Google Docs templates healthy: list the placeholders in every registered template, check the ones its category requires, catch broken braces and deleted documents, and find templates in the Templates folder that nobody registered, without changing any template.

In this lesson you will:
• Find placeholders with a regular expression
• Check required placeholders
• Handle documents that cannot be opened
• Compare a folder with a register

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/17-document-template-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-017-document-template-management

Chapters (add timestamps after recording):
00:00 Templates break quietly
00:00 The library and rules
00:00 Finding placeholders
00:00 Balanced braces
00:00 Required placeholders
00:00 Missing documents
00:00 Unregistered templates
00:00 Recording the audit
00:00 Debug a returning template
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Document Template Management System. Over time a team collects dozens of templates. In about 8 minutes you will find placeholders with a regular expression and compare a folder with a register. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/17-document-template-management/ #GoogleAppsScript #Automation
```

