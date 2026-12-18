# Project 32 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a template library for Gmail in Google Apps Script: variables defined once, an audit that catches broken templates, previews for any contact, and drafts only from templates that pass.

**Learning objectives**

- Keep templates and variables as data
- Audit templates with regular expressions
- Fill variables with formats and defaults
- Create and log one draft safely

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 32
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the audit finds 6 templates: Welcome and Renewal reminder are ready; Late payment uses {{amount_due}}, which is not defined; Spring promo is retired and has a missing brace; Feedback request has no subject; and a second template called welcome duplicates the first. Previewing Renewal reminder for Ben fills his name, plan and date and uses the default your team because his Company cell is empty. Creating the draft logs it, and a second attempt says it already exists.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Thirty versions of five emails. Expected: The preview paragraph.
2. **The library** — Show: Data tab. Click: Data tab. Explain: Templates, variables, contacts. Expected: Four sheets.
3. **Variables** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: Source column, default, format. Expected: readVariables highlighted.
4. **Find variables** — Show: Card 1. Click: Card 1. Highlight: card 1. Explain: One pattern. Expected: findVariables highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which templates are ready? Expected: One step per template.
6. **Audit** — Show: Run tab. Click: Function menu → Audit templates → Run. Highlight: card 2. Explain: Two ready, four issues. Expected: Template Audit.
7. **Preview** — Show: Run tab. Click: Function menu → Preview → Run. Highlight: card 3. Explain: Ben's company default. Expected: Template Preview.
8. **Draft** — Show: Run tab. Click: Function menu → Create draft → Run. Highlight: card 4. Explain: One draft, one log row. Expected: The Gmail tab.
9. **Fix a template** — Show: Experiment 1. Click: Experiments → Define amount_due. Highlight: card 5. Explain: Define the variable once. Expected: 3 ready.
10. **Debug** — Show: Investigation 2. Click: Debugging → Braces reach a customer. Highlight: card 1. Explain: Two patterns must agree. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the template library. Explain: Style rules and usage. Expected: The prompt with your code.

**Closing takeaway.** We've built a template library with an audit. Next, we'll read Gmail itself and build an analytics dashboard.

**Optional extension.** Show the larger dataset: a Draft template and spaces inside braces.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a template library for Gmail in Google Apps Script: variables defined once, an audit that catches broken templates, previews for any contact, and drafts only from templates that pass.
- Problem: A support team has thirty versions of the same five emails in people's own drafts and notes. Some use {{name}}, some {{first_name}}, one still says {{amount_due}} although nobody fills it, and nobody knows which version is current. Customers notice.
- Who uses it: Team leads and anyone who looks after standard messages that several people send.

### Architecture — Learn tab, about 2 min

- Click the Templates and variables stage: Defined once.
- Click the Find variables stage: One pattern for every template.
- Click the Audit stage: Broken templates never reach customers.
- Click the Render stage: Formats and defaults.
- Click the Draft and log stage: Logged, never twice.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Templates sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupTemplates() once: it creates Templates (Welcome and a Payment reminder that is deliberately not ready), Variables, Contacts with your own address, and Template Settings.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the library: Open Templates, Variables, Contacts and Template Settings in the Data tab. Expected: Which template uses a variable that is not in Variables?
- Step 2 — Find variables and audit: Write findVariables() and auditTemplate(). Click Check Step (it runs auditTemplates). Expected: 2 ready, 4 not ready, with one issue each.
- Step 3 — Render for a contact: Write renderTemplate() with formats and defaults. Click Check Step (it runs previewTemplate). Expected: Ben's preview uses the default your team.
- Step 4 — Create and log one draft: Write createTemplateDraft(): refuse templates that are not ready, check the log, create the draft and log it. Click Check Step. Expected: One draft r-0101 and one log row.
- Step 5 — Guard the library: Click Check Step: it drafts twice and tries a template that is not ready. Expected: The second run reports the existing draft; Late payment is refused.

### Code explanation — Code tab, about 4 min

- Card 1 One pattern finds every variable (Code.gs lines 83–86): The audit and the preview must agree on what counts as a variable; one function gives them the same answer.
- Card 2 Issues, not exceptions (Code.gs lines 93–102): A list shows every problem at once, so the owner fixes a template in one pass.
- Card 3 Formats and defaults (Code.gs lines 111–127): Defaults make messages read well when data is missing, and reporting them shows where the data could be better.
- Card 4 Ready templates only, once per person (Code.gs lines 64–77): The log is the team's record of what was prepared for whom, and the guard against doubles.
- Card 5 Variables as data (Code.gs lines 131–139): Adding or renaming a variable is a sheet edit; every template and the audit see it immediately.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the audit finds 6 templates: Welcome and Renewal reminder are ready; Late payment uses {{amount_due}}, which is not defined; Spring promo is retired and has a missing brace; Feedback request has no subject; and a second template called welcome duplicates the first. Previewing Renewal reminder for Ben fills his name, plan and date and uses the default your team because his Company cell is empty. Creating the draft logs it, and a second attempt says it already exists.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The audit finds every kind of issue — Unknown variable, braces, empty subject, duplicate.
- Preview fills variables and reports defaults — No Gmail changes.
- A ready template becomes one logged draft — Draft and log.
- Templates that are not ready are refused — Status and structure.

### Debugging — Debug tab, about 3 min

- Open The audit will not run. Scenario: Someone typed Date (long) as the Format of renewal_date, and now every feature stops.
- Click Run the Broken Application. Actual: Error: Variables row 5: unknown Format "Date (long)".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Put a dropdown with the four formats on the Format column.

### Independent extension — Overview tab, about 1 min

- Template versions: Keep a Version column and a Template History sheet: when a template's subject or body changes, the audit records the old text with its version number before the new version is used.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupTemplates and complete the authorization.
5. Run auditTemplates and show the issue for Payment reminder.
6. Run previewTemplate.
7. Run createTemplateDraft and open Gmail Drafts.
8. Run it again and show the log message.
9. Delete the practice draft.

## Publication resources

**Video title:** Google Apps Script Tutorial — Manage Gmail Templates and Variables in Google Sheets

**Alternative title:** Build a Gmail Template Library with an Audit in Apps Script

**Thumbnail concept:** A template with {{first_name}} highlighted green and {{amount_due}} red, text "Templates that never break".

**YouTube description:**

```text
A shared library of email templates kept in a spreadsheet: variables such as {{first_name}} are defined once with a source column, a default and a format, an audit finds templates that would produce broken messages, a preview fills any template for any contact, and a draft is created only from a template that passes the audit, with every draft logged.

In this lesson you will:
• Keep templates and variables as data
• Audit templates with regular expressions
• Fill variables with formats and defaults
• Create and log one draft safely

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/32-email-template-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-032-email-template-management

Chapters (add timestamps after recording):
00:00 One library for every template
00:00 Variables as data
00:00 Finding variables
00:00 The audit
00:00 Formats and defaults
00:00 Previewing for a contact
00:00 Creating and logging a draft
00:00 Never twice
00:00 Debug unfilled braces
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Email Template Management Application. A support team has thirty versions of the same five emails in people's own drafts and notes. In about 9 minutes you will keep templates and variables as data and create and log one draft safely. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/32-email-template-management/ #GoogleAppsScript #Automation
```

