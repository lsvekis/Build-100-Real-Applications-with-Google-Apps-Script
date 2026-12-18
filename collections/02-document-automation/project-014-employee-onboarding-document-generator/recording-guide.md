# Project 14 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build an onboarding pack generator in Google Apps Script that inserts each department's checklist and removes sections that don't apply.

**Learning objectives**

- Join employee and department data
- Insert a numbered list at a placeholder
- Remove an optional section
- Calculate a date before the start date

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 14
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, three onboarding documents are created in Onboarding Packs. Ana (remote) keeps the Remote setup section with a laptop shipping date a week before her start; Ben and Cara (Toronto Office) do not get it. Each pack lists the department checklist as numbered items. Eve's department is unknown, so she is skipped; Dev's pack was created earlier.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copy-paste welcome documents. Expected: The preview paragraph.
2. **Show the data** — Show: Employees and Departments. Click: Data tab → Departments. Explain: Checklists separated by semicolons. Expected: Two departments.
3. **The template** — Show: Drive and Docs tab. Click: Onboarding Template. Explain: {{CHECKLIST}} and the Remote setup heading. Expected: Template preview.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 1. Explain: Ask: who keeps Remote setup? (Ana) Expected: ✓ rows with section notes.
5. **The checklist** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: One placeholder becomes many list items. Expected: insertChecklist_ highlighted.
6. **The optional section** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: Heading to next heading. Expected: removeSection_ highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Open Ana's and Ben's packs. Expected: Three packs in Onboarding Packs.
8. **The status** — Show: Employees. Click: Employees tab. Highlight: card 7. Explain: Created, skipped and links. Expected: Eve skipped.
9. **Change the data** — Show: Experiment 5. Click: Experiments → Add the Finance department. Explain: No code change needed. Expected: Eve's pack appears.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More onboarding rules. Explain: Add sections, verified by tests. Expected: The prompt with your code.

**Closing takeaway.** We've built an onboarding generator that adapts each pack to the person's department and location while keeping one template. Adapt the sections and checklists to your own organization.

**Optional extension.** Show investigation 3: why inserting list items at a fixed index reverses them.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an onboarding pack generator in Google Apps Script that inserts each department's checklist and removes sections that don't apply.
- Problem: HR copies last month's welcome document for every new starter, edits names and dates by hand, pastes the right department checklist and deletes paragraphs that do not apply. Wrong buddies, old dates and remote instructions sent to office staff are common.
- Who uses it: HR teams, people operations, team leads and office managers.

### Architecture — Learn tab, about 2 min

- Click the Employees and departments stage: Department details are typed once.
- Click the Fields and dates stage: Ship By is 7 days before the start.
- Click the Copy and fill stage: The template is never edited.
- Click the Checklist stage: One placeholder becomes many elements.
- Click the Optional section stage: Heading to next heading.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Employees sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupOnboarding() once: it creates the Employees and Departments sheets with sample data, an Onboarding Template document and an Onboarding Packs folder, and saves their IDs in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load employees and departments: Open the Data tab and click Load Sample Data. Look at the Onboarding Template in the Drive and Docs tab. Expected: Employees and Departments sheets.
- Step 2 — Read employees and departments: Read both sheets and build the departments Map. Click Check Step. Expected: 5 employees · departments: Engineering, Sales.
- Step 3 — Copy and fill the template: Build the fields, including Ship By, and copy the template for each employee. Click Check Step. Expected: Three filled packs; {{CHECKLIST}} is still there.
- Step 4 — Insert the checklist and remove the remote section: Write insertChecklist_() and removeSection_() and call them. Click Check Step. Expected: Numbered checklists; no Remote setup for Ben and Cara.
- Step 5 — Record status and links: Write Status and Document URL. Click Check Step (it runs twice). Expected: Created rows have links; the second run creates nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Departments as a lookup (Code.gs lines 69–81): A department's checklist changes in one cell and every new pack picks it up.
- Card 2 Fields and the shipping date (Code.gs lines 49–55): Calendar arithmetic by day number is safe across month ends and daylight-saving changes.
- Card 3 Copy, fill, shape (Code.gs lines 95–105): Filling first and shaping second keeps each step simple and testable.
- Card 4 One placeholder, many list items (Code.gs lines 109–118): replaceText() can only replace text inside a paragraph; a list needs new elements.
- Card 5 Remove an optional section (Code.gs lines 122–134): Templates can contain sections for special cases; code decides who keeps them.
- Card 6 Skip, then create (Code.gs lines 41–46): A pack with "Invalid Date" or a missing buddy is worse than no pack.
- Card 7 Record status and link (Code.gs lines 61–64): HR can open any pack from the sheet and see at a glance who still needs one.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, three onboarding documents are created in Onboarding Packs. Ana (remote) keeps the Remote setup section with a laptop shipping date a week before her start; Ben and Cara (Toronto Office) do not get it. Each pack lists the department checklist as numbered items. Eve's department is unknown, so she is skipped; Dev's pack was created earlier.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Ana's remote pack has the exact expected text — Fields, dates, checklist and remote section.
- Ben's office pack has no Remote setup but keeps Questions — Section removal stops at the next heading.
- Checklist items are numbered and in order — insertListItem at index + n.
- Status and links are recorded — Created, skipped and already created.

### Debugging — Debug tab, about 2 min

- Open Ben's checklist is one long line. Scenario: Sales updated their checklist. Ben's new pack shows a single numbered item containing all three tasks.
- Click Run the Broken Application. Actual: Ran without an error, but Ben's checklist has one item: "Complete CRM training, Shadow two client calls, Review the price list".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add a note on the Checklist header, or a data validation that warns when a checklist has commas but no semicolons.

### Independent extension — Overview tab, about 1 min

- Manager briefing: Create one "Manager briefing - <Manager>" document per manager listing their new starters with start date, role, buddy and location, as a table.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupOnboarding and complete the authorization (Sheets, Docs and Drive).
6. Show the Onboarding Template.
7. Run generateOnboardingDocs.
8. Open Onboarding Packs in Drive.
9. Compare Ana's and Ben's packs.
10. Return to Employees and show the links.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build Onboarding Documents with Checklists and Optional Sections

**Alternative title:** Automated Employee Onboarding Packs from Google Sheets with Apps Script

**Thumbnail concept:** Two onboarding documents side by side, one with a Remote setup section, text "One template, every new hire".

**YouTube description:**

```text
Create a welcome pack for every new employee from one Google Docs template: fill in role, manager and start date, insert the department's first-week checklist as a numbered list, remove the remote-work section for office staff and record each document link in the sheet.

In this lesson you will:
• Join employee and department data
• Insert a numbered list at a placeholder
• Remove an optional section
• Calculate a date before the start date

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/14-employee-onboarding-document-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-014-employee-onboarding-document-generator

Chapters (add timestamps after recording):
00:00 Welcome packs by hand
00:00 Employees and departments
00:00 The template
00:00 Fields and dates
00:00 Inserting a checklist
00:00 Removing a section
00:00 Run and review
00:00 Status and reruns
00:00 Debug a reversed list
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Employee Onboarding Document Generator. HR copies last month's welcome document for every new starter, edits names and dates by hand, pastes the right department checklist and deletes paragraphs that do not apply. In about 8 minutes you will join employee and department data and calculate a date before the start date. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/14-employee-onboarding-document-generator/ #GoogleAppsScript #Automation
```

