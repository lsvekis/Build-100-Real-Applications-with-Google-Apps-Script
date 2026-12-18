# Project 32 — Email Template Management Application

A shared library of email templates kept in a spreadsheet: variables such as {{first_name}} are defined once with a source column, a default and a format, an audit finds templates that would produce broken messages, a preview fills any template for any contact, and a draft is created only from a template that passes the audit, with every draft logged.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/32-email-template-management/

## Application overview

**Problem.** A support team has thirty versions of the same five emails in people's own drafts and notes. Some use {{name}}, some {{first_name}}, one still says {{amount_due}} although nobody fills it, and nobody knows which version is current. Customers notice.

**Who uses it.** Team leads and anyone who looks after standard messages that several people send.

**Value.** One place for every template, one definition of each variable, and a check that stops a broken template before it reaches a customer.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Keep templates and their variables as data in sheets.
- Find every {{variable}} in a text with a regular expression.
- Audit templates for unknown variables, broken braces, empty fields and duplicate names.
- Fill variables with formats and defaults, and report which defaults were used.
- Create a draft only from a ready template and log every draft.
- Prevent the same template being drafted twice for the same person.

## Required services

- GmailApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Audit, variables, preview, draft and log
- `solution/Tests.gs` — Unit tests for variables, audit and rendering
- `setup/Setup.gs` — Optional: creates the four sheets with practice content
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupTemplates() once: it creates Templates (Welcome and a Payment reminder that is deliberately not ready), Variables, Contacts with your own address, and Template Settings.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **auditTemplates, previewTemplate, then createTemplateDraft (or use the Templates menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Template Audit says Welcome is ready and Payment reminder uses an unknown variable; a draft Welcome, Practice appears in Gmail Drafts; Template Log has one row.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Templates**

```csv
Template,Category,Subject,Body,Status,Owner
Welcome,Onboarding,"Welcome to Northwind Support, {{first_name}}","Hi {{first_name}},

Thanks for choosing the {{plan}} plan for {{company}}. Reply to this message any time you need help.

{{agent}}, Customer Success",Active,Maya
Renewal reminder,Billing,Your {{plan}} plan renews on {{renewal_date}},"Hi {{first_name}},

Your {{plan}} plan for {{company}} renews on {{renewal_date}}. Reply if you would like to change plans first.

{{agent}}, Customer Success",Active,Maya
Late payment,Billing,Payment reminder for {{company}},"Hi {{first_name}},

We have not received {{amount_due}} for your {{plan}} plan yet.

{{agent}}",Active,Omar
Spring promo,Marketing,Spring offer for {{first_name},"Hi {{first_name}}, our spring offer ends Friday.",Retired,Lena
Feedback request,Support,,"Hi {{first_name}},

How did we do? Reply with a number from 1 to 5.

{{agent}}",Active,Omar
welcome,Onboarding,Welcome aboard,"Hi {{first_name}}, welcome!",Active,Lena
```

**Variables**

```csv
Variable,Source Column,Default,Format
first_name,Name,there,first word
company,Company,your team,text
plan,Plan,,text
renewal_date,Renewal Date,soon,date
agent,,Maya,text
```

**Contacts**

```csv
Name,Email,Company,Plan,Renewal Date
Ana Silva,ana.silva@example.com,Northwind Traders,Pro,2026-04-01
Ben Okafor,ben@lakeside.example,,Basic,2026-04-15
Emma Wong,emma.wong@example.com,Harbor Foods,Basic,
```

**Template Settings**

```csv
Setting,Value
Template,Renewal reminder
Contact Email,ben@lakeside.example
```

## Expected output

**Template Audit** (`auditTemplates()` on the sample data)

```csv
Template,Category,Status,Variables,Issues,Ready
Welcome,Onboarding,Active,"first_name, plan, company, agent",,Yes
Renewal reminder,Billing,Active,"plan, renewal_date, first_name, company, agent",,Yes
Late payment,Billing,Active,"company, first_name, amount_due, plan, agent",unknown variable {{amount_due}},No
Spring promo,Marketing,Retired,first_name,unbalanced braces,No
Feedback request,Support,Active,"first_name, agent",Subject is empty,No
welcome,Onboarding,Active,first_name,duplicate name of row 2,No
```

Execution log:

```
Audited 6 templates: 2 ready, 4 not ready.
```

**Template Preview** (`previewTemplate()` on the sample data)

```csv
Field,Value
Template,Renewal reminder
To,ben@lakeside.example
Subject,"Your Basic plan renews on April 15, 2026"
Body,"Hi Ben,

Your Basic plan for your team renews on April 15, 2026. Reply if you would like to change plans first.

Maya, Customer Success"
Defaults used,company
Issues,
```

Execution log:

```
Preview of Renewal reminder for ben@lakeside.example · ready. No draft was created.
```

**Template Log after createTemplateDraft** (`createTemplateDraft()` on the sample data)

```csv
Time,Template,To,Subject,Draft ID
2026-03-16 09:00,Renewal reminder,ben@lakeside.example,"Your Basic plan renews on April 15, 2026",r-0101
```

Execution log:

```
Draft r-0101 created from Renewal reminder for ben@lakeside.example. Nothing was sent.
```

**Execution log of auditTemplates** (`auditTemplates()` on the sample data)

Execution log:

```
Audited 6 templates: 2 ready, 4 not ready.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The audit finds every kind of issue — locally verified in the academy simulator
- Preview fills variables and reports defaults — locally verified in the academy simulator
- A ready template becomes one logged draft — locally verified in the academy simulator
- Templates that are not ready are refused — locally verified in the academy simulator
- The same draft is never made twice — locally verified in the academy simulator
- An unknown format stops the run — locally verified in the academy simulator
- Larger data: spaces in braces, Draft status, repeated variables — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: one draft per template and person — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The audit and preview rewrite their sheets; creating a draft again for the same template and address reports the existing draft and creates nothing.
- **data is missing:** Missing sheets, columns, template, contact or an unknown format stop the run with a message that names them; missing contact values use the variable's default.
- **a service fails:** If Gmail refuses the draft, nothing is logged, so running again is safe.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/). The script only creates drafts.
- **resources created or modified:** Creates one Gmail draft per run and writes Template Audit, Template Preview and Template Log.
- **recovery:** Delete a wrong draft in Gmail and its Template Log row; fix the template and create it again.

## Exercises

See `exercises/README.md`: Read the audit; Day before month; Flag long subjects; Test spaces inside braces; Template usage.

## AI prompts

See `prompts/README.md`: Plan email template manager for your data; Explain the email template manager code; Grow the template library; Debug the email template manager; Refactor the email template manager for production.

## Troubleshooting

- **Error: Template … is not ready** — Run Audit templates and fix the Issues listed for that template, or choose another template in Template Settings.
- **Error: Contact not found** — Contact Email in Template Settings must match an Email in Contacts exactly, apart from capitals.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: auditTemplates, previewTemplate, then createTemplateDraft (or use the Templates menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose auditTemplates, previewTemplate, then createTemplateDraft (or use the Templates menu after reloading) in the function menu before clicking Run.

## Reset

Delete the practice draft in Gmail and the Template Log, Template Audit and Template Preview sheets.

## Extension idea

**Template versions.** Keep a Version column and a Template History sheet: when a template's subject or body changes, the audit records the old text with its version number before the new version is used.

- A hash or copy of the last audited text per template.
- A new History row only when the text changed.
- Template Log records the version used.
- Retired templates keep their history.

## Official documentation

- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [Sheet.appendRow()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object))
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
