# Project 29 — Shared File and Permission Audit Reporter

Find out who can open the files in a folder: link sharing, editors, viewers and people outside your company domain, with a risk level and plain reasons for each file and a list of every outside person. Read-only, and honest about what Drive does not show you.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/29-shared-file-permission-audit/

## Application overview

**Problem.** Files get shared with a link "just for a minute", a freelancer keeps edit access after the project, a contract is visible to a customer's whole team. Nobody can see all of this in Drive at once, so risky sharing stays in place for months.

**Who uses it.** Team leads, office managers and anyone responsible for client or finance folders who needs to review sharing regularly.

**Value.** A sortable sharing report with reasons people can act on, produced with read-only access, changing nothing.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Read link sharing with getSharingAccess() and getSharingPermission().
- List editors and viewers and find people outside the company domain.
- Respect the executing user's permissions and report what Drive does not reveal.
- Rate risk from rules kept in one pure function with plain reasons.
- Group findings by person to see who outside the company can open what.
- Ask only for read-only scopes in the manifest.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Session

## Files

- `solution/Code.gs` — Sharing information, risk rules, outside people and reports
- `solution/Tests.gs` — Unit tests for settings, risk rules and outside people
- `setup/Setup.gs` — Optional: creates Audit Settings with your domain
- `solution/appsscript.json` — Manifest: read-only Drive, current spreadsheet and email scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
2. Prepare the data: Run setupAudit() once: it creates Audit Settings with your email domain and points AUDIT_FOLDER_ID at My Drive. Change the property to a smaller folder (the ID after /folders/ in its URL) to audit just that folder.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (replace the editor's copy so read-only scopes are used). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: AUDIT_FOLDER_ID is set by setupAudit() to My Drive; use a small test folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **auditSharing** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because appsscript.json lists the scopes, Google asks only for read-only Drive access.
9. Verify: Sharing Audit lists your files with link sharing, editors and viewers; files someone else owns and you can only view show (not visible).

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Audit Settings**

```csv
Setting,Value
Company Domain,example.com
Max Editors,5
```

**Website copy** (Google Docs template (simulated), `data/sample-website-copy.txt`)

```text
Website
```

**Team notes** (Google Docs template (simulated), `data/sample-team-notes.txt`)

```text
Notes
```

**Lakeside brief** (Google Docs template (simulated), `data/sample-lakeside-brief.txt`)

```text
Brief
```

**Shared drive handbook** (Google Docs template (simulated), `data/sample-shared-drive-handbook.txt`)

```text
Handbook
```

## Expected output

**Sharing Audit** (`auditSharing()` on the sample data)

```csv
File,Folder,Owner,Link Sharing,Link Permission,Editors,Viewers,Outside People,Risk,Findings,Link,ID
Price list.xlsx,Client Work,learner@example.com,ANYONE_WITH_LINK,EDIT,,,,High,Anyone with the link can edit,virtual://drive/virtual-file-prices,virtual-file-prices
Website copy,Client Work,learner@example.com,ANYONE,VIEW,,,,High,Public on the web,virtual://docs/virtual-file-web,virtual-file-web
Design mockups,Client Work / Partners,learner@example.com,PRIVATE,,studio@freelance.dev,buyer@northwind.com,"studio@freelance.dev, buyer@northwind.com",Medium,1 editor(s) outside example.com · 1 viewer(s) outside example.com,virtual://drive/virtual-file-mock,virtual-file-mock
Northwind contract.pdf,Client Work / Finance,learner@example.com,PRIVATE,,anna@example.com,buyer@northwind.com,buyer@northwind.com,Medium,1 viewer(s) outside example.com,virtual://drive/virtual-file-contract,virtual-file-contract
Budget 2026,Client Work / Finance,learner@example.com,PRIVATE,,"anna@example.com, ben@example.com, chris@example.com, dana@example.com, eli@example.com, fay@example.com",,,Low,6 editors (more than 5),virtual://drive/virtual-file-budget,virtual-file-budget
Lakeside brief,Client Work / Partners,partner@lakeside.com,PRIVATE,,(not visible),(not visible),,Low,Owned outside example.com · Editors and viewers not visible: you can only view this file,virtual://docs/virtual-file-brief,virtual-file-brief
Logo.png,Client Work,learner@example.com,PRIVATE,,,,,OK,,virtual://drive/virtual-file-logo,virtual-file-logo
Shared drive handbook,Client Work / Partners,(shared drive),PRIVATE,,anna@example.com,,,OK,,virtual://docs/virtual-file-shared,virtual-file-shared
Team notes,Client Work,learner@example.com,DOMAIN_WITH_LINK,VIEW,anna@example.com,,,OK,,virtual://docs/virtual-file-team,virtual-file-team
```

Execution log:

```
Audited 9 files: 2 high, 2 medium, 2 low, 3 OK · 2 people outside example.com. Nothing was changed.
```

**People Outside** (`auditSharing()` on the sample data)

```csv
Email,Access,Files,File Names
buyer@northwind.com,View,2,"Northwind contract.pdf, Design mockups"
studio@freelance.dev,Edit,1,Design mockups
```

Execution log:

```
Audited 9 files: 2 high, 2 medium, 2 low, 3 OK · 2 people outside example.com. Nothing was changed.
```

**Execution log** (`auditSharing()` on the sample data)

Execution log:

```
Audited 9 files: 2 high, 2 medium, 2 low, 3 OK · 2 people outside example.com. Nothing was changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sharing audit is written — locally verified in the academy simulator
- Outside people are listed once each — locally verified in the academy simulator
- The audit never changes Drive — locally verified in the academy simulator
- Hidden sharing details are reported, not guessed — locally verified in the academy simulator
- An invalid domain stops the audit — locally verified in the academy simulator
- Link editing and public files are High — locally verified in the academy simulator
- Larger data: link comments, capitals, domain sharing — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup fills in the domain once — locally verified in the academy simulator
- Real Drive: read-only and accurate — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run clears and rewrites the two report sheets, so the result is the same until sharing changes.
- **data is missing:** A missing settings sheet, folder property, invalid domain or Max Editors stops the run with a message.
- **a service fails:** An unknown folder ID stops the run with No item with the given ID; a very large folder stops at maxFiles.
- **permissions:** Read-only Drive, current spreadsheet and your email address (to know which files you may fully see), declared in appsscript.json.
- **resources created or modified:** Reads Drive. Writes Sharing Audit and People Outside in this spreadsheet only.
- **recovery:** Nothing in Drive changes; delete the two report sheets to start over.

## Exercises

See `exercises/README.md`: Read the audit; Rename the report; Personal accounts; Test capital letters; Audit history.

## AI prompts

See `prompts/README.md`: Plan sharing audit for your data; Explain the sharing audit code; More audit rules; Debug the sharing audit; Refactor the sharing audit for production.

## Troubleshooting

- **Every editor is listed under Outside People** — Company Domain in Audit Settings does not match your email domain.
- **Exceeded maximum execution time** — The folder is large; point AUDIT_FOLDER_ID at a subfolder or lower AUDIT_CONFIG.maxFiles.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: auditSharing** — Save the project (Ctrl+S / Cmd+S) and choose auditSharing in the function menu before clicking Run.
- **The script asks for more access than read-only Drive** — Check that appsscript.json in the editor (Project Settings → Show "appsscript.json" manifest file) contains the oauthScopes list from the lesson.

## Reset

Delete the Sharing Audit and People Outside sheets. Nothing in Drive was changed.

## Extension idea

**A monthly sharing review email draft.** Create a Gmail draft (not a sent email) for the folder owner listing High and Medium files once a month.

- A time-driven trigger created once by a setup function.
- GmailApp.createDraft() with the findings; never send.
- Only High and Medium rows.
- The audit itself stays read-only for Drive.

## Official documentation

- [File.getSharingAccess()](https://developers.google.com/apps-script/reference/drive/file#getSharingAccess())
- [File.getEditors()](https://developers.google.com/apps-script/reference/drive/file#getEditors())
- [DriveApp.Access](https://developers.google.com/apps-script/reference/drive/access)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
