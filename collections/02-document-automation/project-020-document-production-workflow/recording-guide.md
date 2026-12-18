# Project 20 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this final lesson of Collection 2 we'll combine everything into a document workflow in Google Apps Script: validation, drafts, review, versions, PDF export and an audit log.

**Learning objectives**

- Model a workflow with statuses
- Keep people in charge of approval
- Version drafts
- Audit every change

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 20
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data one run moves five requests: R-101 is valid and gets a draft (In review); R-102's email is invalid; R-103 was approved by Maya Chen and is exported to PDF; R-104 was marked Approved without a reviewer and goes back to review; R-105 had changes requested, so version 2 of its draft is created. Five rows are added to the Audit Log. R-100 was exported earlier and is left alone.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Unchecked documents and unknown approvals. Expected: The preview paragraph.
2. **Show the requests** — Show: Requests sheet. Click: Data tab → Requests. Explain: Every status in one sheet. Expected: Six requests.
3. **The workflow** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: One branch per status. Expected: The loop highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 1. Explain: Ask: which request gets a PDF? Expected: Each request and its next step.
5. **The approval gate** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Approved plus a reviewer name. Expected: The export branch highlighted.
6. **Run it** — Show: Run tab. Click: Run Application. Explain: Read Status and Notes. Expected: In review, Invalid, Exported.
7. **The files** — Show: Drive and Docs tab. Click: Drafts and Exports. Highlight: card 3. Explain: v2 next to v1; one PDF. Expected: Folder tree.
8. **The audit log** — Show: Audit Log. Click: Audit Log tab. Highlight: card 5. Explain: Who, what, when. Expected: Five new rows.
9. **Approve with a name** — Show: Experiment 1. Click: Experiments → Name a reviewer. Explain: The gate opens. Expected: R-104 exported.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More workflow rules. Explain: Add rules, keep people in charge. Expected: The prompt with your code.

**Closing takeaway.** We've built a complete document workflow where the script does the repetitive work and people make the decisions, with every step on record. That completes Collection 2.

**Optional extension.** Show investigation 3: why Invalid requests must be validated again.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this final lesson of Collection 2 we'll combine everything into a document workflow in Google Apps Script: validation, drafts, review, versions, PDF export and an audit log.
- Problem: Documents go out without anyone checking them, nobody knows which version was approved, PDFs are exported from drafts that still had mistakes and, when a client asks who approved a quote, nobody can say.
- Who uses it: Teams that produce quotes, letters, contracts or reports that must be reviewed before they leave the organization.

### Architecture — Learn tab, about 2 min

- Click the Requests and templates stage: The sheet holds the workflow.
- Click the Validate stage: Fixed data is retried.
- Click the Draft and version stage: Never overwrite what a reviewer saw.
- Click the Export stage: Only after a named approval.
- Click the Audit stage: Who, what, when.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupWorkflow() once: it creates Drafts and Exports folders, a Quote and a Letter template, and the Requests, Templates and Audit Log sheets with two sample requests.

### Build it step by step — Build tab, about 5 min

- Step 1 — Load the requests: Open the Data tab and click Load Sample Data. Look at the Drafts and Exports folders in the Drive and Docs tab. Expected: Requests, Templates and Audit Log sheets.
- Step 2 — Read the workflow: Read Requests and Templates and count the statuses. Click Check Step. Expected: 6 requests · templates: Quote, Letter · New 2, Approved 2, Changes requested 1, Exported 1.
- Step 3 — Validate requests: Write validateRequest(). Click Check Step. Expected: R-101: valid; R-102: email address is not valid.
- Step 4 — Draft, version and export: Write createDraft_() and the branches for each status. Click Check Step. Expected: Two drafts (one is v2) and one PDF.
- Step 5 — Record and audit: Write the requests back and append the audit rows. Click Check Step (it runs twice). Expected: Requests updated, five audit rows; the second run changes nothing.

### Code explanation — Code tab, about 5 min

- Card 1 The workflow as statuses (Code.gs lines 42–84): A clear map of statuses and transitions is what makes a workflow predictable and auditable.
- Card 2 Validation with one reason (Code.gs lines 100–111): Drafts are only made from data that can produce a correct document.
- Card 3 Drafts are versioned (Code.gs lines 131–144): The reviewer's comments refer to a specific version; overwriting it would lose that history.
- Card 4 Export only after approval (Code.gs lines 67–82): An approval without a name cannot be traced; the audit log needs a person.
- Card 5 An append-only audit log (Code.gs lines 91–93): When someone asks who approved a quote and when, the answer is one filter away.
- Card 6 Write everything once (Code.gs lines 88–89): One write is fast and leaves the sheet in a consistent state.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data one run moves five requests: R-101 is valid and gets a draft (In review); R-102's email is invalid; R-103 was approved by Maya Chen and is exported to PDF; R-104 was marked Approved without a reviewer and goes back to review; R-105 had changes requested, so version 2 of its draft is created. Five rows are added to the Audit Log. R-100 was exported earlier and is left alone.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Requests after one run — Every transition.
- Audit Log rows — Who, what, when.
- Draft text for R-101 — Fields and versions.
- Only the approved, reviewed request is exported — Approval gate.

### Debugging — Debug tab, about 3 min

- Open An approval is ignored. Scenario: Maya approved R-103 this morning, but after the run it is still not exported and nothing appears in the Audit Log for it.
- Click Run the Broken Application. Actual: Ran without an error, but R-103's Status is still "approved" and no PDF was created.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown (data validation) on the Status column with the five allowed values.

### Independent extension — Overview tab, about 1 min

- Review reminders: Add a Review Since column and list, in a Waiting sheet, every request that has been In review for more than 2 days, oldest first.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupWorkflow and complete the authorization (Sheets, Docs and Drive).
6. Run runWorkflow and open a draft from Document URL.
7. Set Status to Changes requested and run again; show v2.
8. Set Status to Approved and type your name in Reviewer.
9. Run again and open the PDF in Exports.
10. Show the Audit Log.

## Publication resources

**Video title:** Google Apps Script Tutorial — A Complete Document Approval Workflow with PDF Export and Audit Log

**Alternative title:** Build a Review and Approval Workflow for Google Docs with Apps Script

**Thumbnail concept:** A status flow New → In review → Approved → Exported with a PDF and an audit log, text "People approve. Scripts do the rest."

**YouTube description:**

```text
Bring the whole collection together: requests in a sheet are validated, drafted from the right template, reviewed by people, versioned when changes are requested and exported to PDF only after a named reviewer approves. Every change of status is recorded in an audit log.

In this lesson you will:
• Model a workflow with statuses
• Keep people in charge of approval
• Version drafts
• Audit every change

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/20-document-production-workflow/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-020-document-production-workflow

Chapters (add timestamps after recording):
00:00 Documents without checks
00:00 Requests and statuses
00:00 Validation and retries
00:00 Drafts from templates
00:00 Versions
00:00 The approval gate
00:00 PDF export
00:00 The audit log
00:00 Debug an ignored approval
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Document Production Workflow. Documents go out without anyone checking them, nobody knows which version was approved, PDFs are exported from drafts that still had mistakes and, when a client asks who approved a quote, nobody can say.. In about 10 minutes you will model a workflow with statuses and audit every change. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/20-document-production-workflow/ #GoogleAppsScript #Automation
```

