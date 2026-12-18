# Project 14 — Employee Onboarding Document Generator

Create a welcome pack for every new employee from one Google Docs template: fill in role, manager and start date, insert the department's first-week checklist as a numbered list, remove the remote-work section for office staff and record each document link in the sheet.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/14-employee-onboarding-document-generator/

## Application overview

**Problem.** HR copies last month's welcome document for every new starter, edits names and dates by hand, pastes the right department checklist and deletes paragraphs that do not apply. Wrong buddies, old dates and remote instructions sent to office staff are common.

**Who uses it.** HR teams, people operations, team leads and office managers.

**Value.** Every new employee receives an accurate, department-specific pack on time, and the template stays the single place where wording is changed.

Difficulty: Beginner · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Join employee data with department data through a lookup Map.
- Turn a delimited cell into a list of items and insert them as a numbered list.
- Find a placeholder paragraph and replace it with several elements at the same position.
- Remove an optional document section from its heading to the next heading.
- Calculate a date a number of days before another date in the script's time zone.
- Make a rerun safe with a Status column.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Department lookup, checklist list items, optional section, onboarding packs
- `solution/Tests.gs` — Unit tests for checklists, names, dates and departments
- `setup/Setup.gs` — Optional: creates the Onboarding Template, Onboarding Packs folder, sheets and Script Properties
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupOnboarding() once: it creates the Employees and Departments sheets with sample data, an Onboarding Template document and an Onboarding Packs folder, and saves their IDs in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates the template document and output folder in your Drive and stores their IDs in Script Properties. You can paste your own IDs there instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **generateOnboardingDocs** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Onboarding Packs holds three packs; Ana's has Remote setup, Ben's and Cara's do not; Employees shows Created and links.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Employees**

```csv
Name,Email,Department,Role,Manager,Start Date,Location,Status,Document URL
Ana Silva,ana@example.com,Engineering,Developer,Priya Shah,2026-03-23,Remote,,
Ben Okafor,ben@example.com,Sales,Account Executive,Tom Reyes,2026-03-23,Toronto Office,,
Cara Nguyen,cara@example.com,Engineering,QA Analyst,Priya Shah,2026-03-30,Toronto Office,,
Dev Patel,dev@example.com,Sales,Sales Coordinator,Tom Reyes,2026-03-16,Remote,Created,virtual://docs/earlier-dev-patel
Eve Martin,eve@example.com,Finance,Analyst,Rosa Diaz,2026-04-06,Remote,,
```

**Departments**

```csv
Department,Buddy,Checklist
Engineering,Lena Fischer,Set up your laptop; Request code repository access; Read the engineering handbook; Pair with your buddy on a small fix
Sales,Omar Haddad,Complete CRM training; Shadow two client calls; Review the price list
```

**Onboarding Template** (Google Docs template (simulated), `data/sample-onboarding-template.txt`)

```text
Welcome to the team, {{First Name}}
Your first day
Start date: {{Start Date}}
Role: {{Role}} in {{Department}}
Manager: {{Manager}}
Buddy: {{Buddy}}
Your first-week checklist
{{CHECKLIST}}
Remote setup
Your laptop will be shipped to your home address by {{Ship By}}.
Join the team video call at 9:30 on your first day.
Questions
Contact {{Manager}} or the People team at any time.
```

## Expected output

**Onboarding pack for Ana Silva (remote, simulated Google Doc)** (`generateOnboardingDocs()` on the sample data)

Document **Onboarding - Ana Silva** (Google Docs, in My Drive / Onboarding Packs):

```text
Welcome to the team, Ana
Your first day
Start date: Monday, March 23, 2026
Role: Developer in Engineering
Manager: Priya Shah
Buddy: Lena Fischer
Your first-week checklist
Set up your laptop
Request code repository access
Read the engineering handbook
Pair with your buddy on a small fix
Remote setup
Your laptop will be shipped to your home address by Monday, March 16, 2026.
Join the team video call at 9:30 on your first day.
Questions
Contact Priya Shah or the People team at any time.
```

Execution log:

```
Created 3, skipped 1, already created 1
```

**Onboarding pack for Ben Okafor (office, no remote section)** (`generateOnboardingDocs()` on the sample data)

Document **Onboarding - Ben Okafor** (Google Docs, in My Drive / Onboarding Packs):

```text
Welcome to the team, Ben
Your first day
Start date: Monday, March 23, 2026
Role: Account Executive in Sales
Manager: Tom Reyes
Buddy: Omar Haddad
Your first-week checklist
Complete CRM training
Shadow two client calls
Review the price list
Questions
Contact Tom Reyes or the People team at any time.
```

Execution log:

```
Created 3, skipped 1, already created 1
```

**Employees after the run** (`generateOnboardingDocs()` on the sample data)

```csv
Name,Email,Department,Role,Manager,Start Date,Location,Status,Document URL
Ana Silva,ana@example.com,Engineering,Developer,Priya Shah,2026-03-23,Remote,Created,virtual://docs/virtual-doc-0001
Ben Okafor,ben@example.com,Sales,Account Executive,Tom Reyes,2026-03-23,Toronto Office,Created,virtual://docs/virtual-doc-0002
Cara Nguyen,cara@example.com,Engineering,QA Analyst,Priya Shah,2026-03-30,Toronto Office,Created,virtual://docs/virtual-doc-0003
Dev Patel,dev@example.com,Sales,Sales Coordinator,Tom Reyes,2026-03-16,Remote,Created,virtual://docs/earlier-dev-patel
Eve Martin,eve@example.com,Finance,Analyst,Rosa Diaz,2026-04-06,Remote,Skipped: unknown department,
```

Execution log:

```
Created 3, skipped 1, already created 1
```

**Execution log** (`generateOnboardingDocs()` on the sample data)

Execution log:

```
Created 3, skipped 1, already created 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Ana's remote pack has the exact expected text — locally verified in the academy simulator
- Ben's office pack has no Remote setup but keeps Questions — locally verified in the academy simulator
- Checklist items are numbered and in order — locally verified in the academy simulator
- Status and links are recorded — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice creates nothing new — locally verified in the academy simulator
- The template is never modified — locally verified in the academy simulator
- Larger data: " remote ", missing name, TBD date and empty checklist — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Docs: numbered list and headings — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Created rows are skipped (test t6).
- **data is missing:** Missing sheets, columns or Script Properties stop the run. Rows with no name, an unknown department or an invalid start date are skipped with the reason in Status. An empty checklist uses a default item.
- **a service fails:** If a run stops part-way, packs already created exist in Drive but Status is not written yet; the next run would create them again. Check Onboarding Packs before rerunning.
- **permissions:** Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.
- **resources created or modified:** Creates one Google Doc per new employee in Onboarding Packs and writes Status and Document URL.
- **recovery:** Fix the data named in Status and run again. To recreate a pack, clear its Status; the old document stays in Drive until you remove it yourself.

## Exercises

See `exercises/README.md`: Read the onboarding generator; Name packs with the department; Add the work location; Test checklists on separate lines; Start schedule.

## AI prompts

See `prompts/README.md`: Plan onboarding pack generator for your data; Explain the onboarding pack generator code; More onboarding rules; Debug the onboarding pack generator; Refactor the onboarding pack generator for production.

## Troubleshooting

- **The checklist is a single item** — Separate checklist items with semicolons or line breaks, not commas.
- **Office packs still contain Remote setup** — The heading text in the template must match ONB_CONFIG.remoteSection exactly.
- **Status says Skipped: unknown department** — The Department must match a row in Departments (spaces at the ends are ignored).
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: generateOnboardingDocs** — Save the project (Ctrl+S / Cmd+S) and choose generateOnboardingDocs in the function menu before clicking Run.

## Reset

Clear Status and Document URL to recreate packs. The script never deletes documents; remove old ones in Drive yourself if needed.

## Extension idea

**Manager briefing.** Create one "Manager briefing - <Manager>" document per manager listing their new starters with start date, role, buddy and location, as a table.

- One document per manager with at least one Created employee.
- A table with Name, Role, Start Date, Buddy and Location.
- Rows sorted by start date.
- Running twice does not create duplicate briefings.

## Official documentation

- [Body.insertListItem()](https://developers.google.com/apps-script/reference/document/body#insertListItem(Integer,String))
- [ListItem class](https://developers.google.com/apps-script/reference/document/list-item)
- [Body.getChild()](https://developers.google.com/apps-script/reference/document/body#getChild(Integer))
- [Paragraph.getHeading()](https://developers.google.com/apps-script/reference/document/paragraph#getHeading())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
