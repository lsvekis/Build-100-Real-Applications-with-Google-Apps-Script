# Project 17 — Document Template Management System

Keep a library of reusable Google Docs templates healthy: list the placeholders in every registered template, check the ones its category requires, catch broken braces and deleted documents, and find templates in the Templates folder that nobody registered, without changing any template.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/17-document-template-management/

## Application overview

**Problem.** Over time a team collects dozens of templates. Some lose a placeholder after an edit, some have a typo such as {Client}}, some were deleted but are still referenced, and new ones are added to the folder without anyone knowing what they are for. Generators then fail or produce documents with {{gaps}}.

**Who uses it.** Operations teams, document owners and anyone who maintains templates for other scripts.

**Value.** One sheet shows every template, what it contains and what is wrong with it, so problems are fixed before a generator uses a broken template.

Difficulty: Intermediate · Learning time: 65 min · Video: 8 min quick / 19 min complete

## Learning objectives

- Extract every {{placeholder}} from a document with a global regular expression.
- Compare the placeholders found with the ones a category requires.
- Detect unbalanced braces and documents that can no longer be opened.
- List the Google Docs in a folder and find the ones missing from a register.
- Use a Set to detect duplicate registrations.
- Audit resources read-only: report problems without changing them.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Placeholder scan, required checks, unregistered templates
- `solution/Tests.gs` — Unit tests for scanning and issues
- `setup/Setup.gs` — Optional: creates the Templates folder, two templates and the sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupTemplateLibrary() once: it creates a Templates folder with two sample templates and the Template Library and Categories sheets. The folder ID is saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: setupTemplateLibrary() creates the Templates folder and saves its ID in Script Properties. Template IDs are typed in the Template Library sheet.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **auditTemplates** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Template Library shows each template's placeholders, Issues (OK for both samples) and today's date.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Template Library**

```csv
Name,Category,Document ID,Status,Placeholders,Issues,Last Checked
Welcome Letter,Letters,virtual-template-welcome,Active,,,
Invoice,Invoices,virtual-template-invoice,Active,,,
Proposal - Standard,Proposals,virtual-template-proposal,Active,,,
Old Letter 2024,Letters,virtual-template-old,Retired,Name,OK,2025-11-03
Certificate,Certificates,virtual-template-deleted,Active,,,
```

**Categories**

```csv
Category,Required
Letters,Name; Date
Invoices,Client; ITEMS; Total
Proposals,Client; SERVICES; PRICING
Certificates,Name; Course
```

**Welcome Letter** (Google Docs template (simulated), `data/sample-welcome-letter.txt`)

```text
Welcome, {{Name}}
Your first day is {{Date}}.
Your manager is {{ Manager }}.
```

**Invoice** (Google Docs template (simulated), `data/sample-invoice.txt`)

```text
Invoice {{Invoice Number}}
Bill to: {{Client}}
{{ITEMS}}
Thank you for your business, {{Client}}.
```

**Proposal - Standard** (Google Docs template (simulated), `data/sample-proposal-standard.txt`)

```text
Proposal for {Client}}
Services
{{SERVICES}}
Investment
{{PRICING}}
```

**Old Letter 2024** (Google Docs template (simulated), `data/sample-old-letter-2024.txt`)

```text
Dear {{Name}}
```

**Meeting Notes Template** (Google Docs template (simulated), `data/sample-meeting-notes-template.txt`)

```text
Notes for {{Meeting}}
Date: {{Date}}
```

## Expected output

**Template Library after the audit** (`auditTemplates()` on the sample data)

```csv
Name,Category,Document ID,Status,Placeholders,Issues,Last Checked
Welcome Letter,Letters,virtual-template-welcome,Active,"Name, Date, Manager",OK,2026-03-16
Invoice,Invoices,virtual-template-invoice,Active,"Invoice Number, Client, ITEMS",missing {{Total}},2026-03-16
Proposal - Standard,Proposals,virtual-template-proposal,Active,"SERVICES, PRICING",missing {{Client}}; unbalanced braces,2026-03-16
Old Letter 2024,Letters,virtual-template-old,Retired,Name,OK,2025-11-03
Certificate,Certificates,virtual-template-deleted,Active,,document not found,2026-03-16
Meeting Notes Template,,virtual-template-notes,Needs review,"Meeting, Date",not registered,2026-03-16
```

Execution log:

```
Checked 4, with issues 3, retired 1, unregistered 1
```

**Execution log** (`auditTemplates()` on the sample data)

Execution log:

```
Checked 4, with issues 3, retired 1, unregistered 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Template Library after the audit — locally verified in the academy simulator
- Issues are reported in the documented order — locally verified in the academy simulator
- Retired rows are unchanged and not re-added — locally verified in the academy simulator
- Log counts — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice appends nothing new — locally verified in the academy simulator
- No template is modified — locally verified in the academy simulator
- Larger data: blank row, duplicate registration and unknown category — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: a document you cannot open — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Unregistered templates are appended once; on later runs they are registered and checked (test t6).
- **data is missing:** Missing sheets, columns or the folder property stop the run. Missing documents, unknown categories and duplicates are reported per row; rows without a Document ID are left alone.
- **a service fails:** A document that cannot be opened is reported as "document not found" and the audit continues.
- **permissions:** Spreadsheets, Google Docs and Google Drive access, used read-only for templates. It never changes, moves, shares or deletes a template.
- **resources created or modified:** Writes Placeholders, Issues and Last Checked and appends rows to Template Library. Creates nothing in Drive.
- **recovery:** Fix the template or the row and run the audit again; results are rewritten every time.

## Exercises

See `exercises/README.md`: Read the audit; A clearer status for new templates; Templates with no placeholders; Test that names are listed once; Category summary.

## AI prompts

See `prompts/README.md`: Plan template audit for your data; Explain the template audit code; A deeper template audit; Debug the template audit; Refactor the template audit for production.

## Troubleshooting

- **Issues says document not found** — Paste the bare ID (between /d/ and /edit), and check the document is shared with you.
- **Every template is missing a placeholder that is there** — Check the spelling and capitals in Categories; names must match exactly.
- **A template keeps being added as Needs review** — Fill in its Category and keep its row; the ID is then registered.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: auditTemplates** — Save the project (Ctrl+S / Cmd+S) and choose auditTemplates in the function menu before clicking Run.

## Reset

Clear Placeholders, Issues and Last Checked and delete appended rows if you want to start over. The audit never changes templates.

## Extension idea

**Template usage report.** Add a Used By column listing which scripts or sheets use each template, and report templates nobody uses.

- Used By is typed by people as a list separated by semicolons.
- Active templates with an empty Used By get the issue "not used".
- A Usage sheet lists each user and the templates they depend on.
- Retired templates that are still used are flagged.

## Official documentation

- [Folder.getFilesByType()](https://developers.google.com/apps-script/reference/drive/folder#getFilesByType(String))
- [DocumentApp.openById()](https://developers.google.com/apps-script/reference/document/document-app#openById(String))
- [Body.getText()](https://developers.google.com/apps-script/reference/document/body#getText())
- [Enum MimeType](https://developers.google.com/apps-script/reference/base/mime-type)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
