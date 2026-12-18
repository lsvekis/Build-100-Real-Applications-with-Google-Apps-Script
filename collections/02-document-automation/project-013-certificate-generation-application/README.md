# Project 13 — Certificate Generation Application

Issue certificates only to participants who meet the attendance and score rules: give each one a repeatable verification ID, fill and style a Google Docs certificate, export it as a PDF into a folder per course (reusing folders that already exist) and record the ID, status and link in the sheet.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/13-certificate-generation-application/

## Application overview

**Problem.** After every course someone checks attendance and scores by hand, types names into a certificate, saves a PDF and files it. People who did not qualify sometimes get one, names are misspelled, files end up in random folders and there is no ID to verify a certificate later.

**Who uses it.** Trainers, teachers, workshop organizers and HR learning teams.

**Value.** Eligibility rules are applied the same way for everyone, every certificate carries an ID that can be checked against the sheet, and files are organized by course automatically.

Difficulty: Beginner · Learning time: 60 min · Video: 8 min quick / 19 min complete

## Learning objectives

- Apply eligibility rules and report the first rule that is not met.
- Accept the same value in two forms (0.95 and 95) and normalize it.
- Generate a repeatable verification ID from the course, date and email.
- Find a child folder with getFoldersByName() and create it only when it is missing.
- Style document text with setAlignment(), setFontSize() and setBold().
- Keep an existing ID when a certificate is issued again.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Eligibility, IDs, folders per course, certificate PDFs
- `solution/Tests.gs` — Unit tests for eligibility, IDs and courses
- `setup/Setup.gs` — Optional: creates the Certificate Template, Certificates folder, sheets and Script Properties
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupCertificates() once: it creates the Participants and Courses sheets with sample data, a Certificate Template document and a Certificates folder, and saves their IDs in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates the template document and output folder in your Drive and stores their IDs in Script Properties. You can paste your own IDs there instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **issueCertificates** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Certificates/Apps Script Basics holds Ana's and Fay's certificates and Certificates/Sheets for Teams holds Cara's; Participants shows IDs, statuses and links.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Participants**

```csv
Name,Email,Course,Completed On,Attendance,Score,Certificate ID,Status,PDF URL
Ana Silva,ana@example.com,Apps Script Basics,2026-03-13,0.95,88,,,
Ben Okafor,ben@example.com,Apps Script Basics,2026-03-13,0.75,91,,,
Cara Nguyen,cara@example.com,Sheets for Teams,2026-03-12,100,72,,,
Dev Patel,dev@example.com,Sheets for Teams,2026-03-12,0.9,84,SFT-20260312-EARLY,Issued,virtual://drive/earlier-dev-patel
Eve Martin,eve@example.com,Docs Automation,2026-03-14,0.9,80,,,
Fay Ortiz,fay@example.com,Apps Script Basics,2026-03-13,0.85,70,,,
```

**Courses**

```csv
Course,Hours,Instructor
Apps Script Basics,6,Maya Chen
Sheets for Teams,4,Omar Haddad
```

**Certificate Template** (Google Docs template (simulated), `data/sample-certificate-template.txt`)

```text
Certificate of Completion
This certifies that
{{Name}}
has successfully completed
{{Course}}
({{Hours}} hours) on {{Completed On}}
Instructor: {{Instructor}}
Certificate ID: {{Certificate ID}}
```

## Expected output

**Certificate for Ana Silva (simulated PDF)** (`issueCertificates()` on the sample data)

Document **Certificate - Ana Silva - Apps Script Basics.pdf** (simulated PDF export, in My Drive / Certificates / Apps Script Basics):

```text
Certificate of Completion
This certifies that
Ana Silva
has successfully completed
Apps Script Basics
(6 hours) on March 13, 2026
Instructor: Maya Chen
Certificate ID: ASB-20260313-X2RYY
```

Execution log:

```
Issued 3, not eligible 1, skipped 1, already issued 1
```

**Participants after the run** (`issueCertificates()` on the sample data)

```csv
Name,Email,Course,Completed On,Attendance,Score,Certificate ID,Status,PDF URL
Ana Silva,ana@example.com,Apps Script Basics,2026-03-13,0.95,88,ASB-20260313-X2RYY,Issued,virtual://drive/virtual-pdf-0003
Ben Okafor,ben@example.com,Apps Script Basics,2026-03-13,0.75,91,,Not eligible: attendance 75% < 80%,
Cara Nguyen,cara@example.com,Sheets for Teams,2026-03-12,100,72,SFT-20260312-ICLPW,Issued,virtual://drive/virtual-pdf-0005
Dev Patel,dev@example.com,Sheets for Teams,2026-03-12,0.9,84,SFT-20260312-EARLY,Issued,virtual://drive/earlier-dev-patel
Eve Martin,eve@example.com,Docs Automation,2026-03-14,0.9,80,,Skipped: unknown course,
Fay Ortiz,fay@example.com,Apps Script Basics,2026-03-13,0.85,70,ASB-20260313-AFDVI,Issued,virtual://drive/virtual-pdf-0007
```

Execution log:

```
Issued 3, not eligible 1, skipped 1, already issued 1
```

**Execution log** (`issueCertificates()` on the sample data)

Execution log:

```
Issued 3, not eligible 1, skipped 1, already issued 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Ana's certificate has the exact expected text — locally verified in the academy simulator
- Certificate ID, Status and PDF URL are recorded — locally verified in the academy simulator
- One folder per course; existing folders are reused — locally verified in the academy simulator
- Paragraphs are centred and the name is 28 pt bold — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice issues nothing new — locally verified in the academy simulator
- The template is never modified — locally verified in the academy simulator
- Larger data: kept ID, missing name, text date and 90% as text — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Docs: certificate layout — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Issued rows are skipped and course folders are reused (tests t3 and t6).
- **data is missing:** Missing sheets, columns or Script Properties stop the run. Rows with no name, an unknown course or an invalid date are skipped; text instead of numbers makes a row not eligible, with the reason in Status.
- **a service fails:** If a run stops part-way, certificates already created exist in Drive but the register is not written yet; the next run would create them again. Check the course folders before rerunning.
- **permissions:** Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.
- **resources created or modified:** Creates course folders (only if missing), one Google Doc and one PDF per issued certificate, and writes Certificate ID, Status and PDF URL.
- **recovery:** Fix the data named in Status and run again. To reissue, clear Status but keep the Certificate ID.

## Exercises

See `exercises/README.md`: Read the certificate generator; Day-first dates; Add a distinction line; Test a score typed as text; Course summary.

## AI prompts

See `prompts/README.md`: Plan certificate generator for your data; Explain the certificate generator code; More certificate rules; Debug the certificate generator; Refactor the certificate generator for production.

## Troubleshooting

- **Everyone is "Not eligible: attendance …"** — Check the Attendance values are numbers: 0.95, 95 or 95% formatted as a percentage.
- **Status says Skipped: unknown course** — The Course must match a row in Courses exactly (spaces at the ends are ignored).
- **Duplicate course folders** — Rename or merge them in Drive; the script reuses the first folder it finds.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: issueCertificates** — Save the project (Ctrl+S / Cmd+S) and choose issueCertificates in the function menu before clicking Run.

## Reset

Clear Status and PDF URL to reissue (keep Certificate ID so it stays the same). The script never deletes certificates.

## Extension idea

**Verification page data.** Write a public-safe Verification sheet (Certificate ID, Name initials, Course, Completed On) that a web page could check, without emails or scores.

- Only Issued rows are listed.
- Names are shortened to first name and last initial.
- No email, attendance or score columns.
- The sheet is rebuilt on every run.

## Official documentation

- [Folder.getFoldersByName()](https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String))
- [Paragraph.setAlignment()](https://developers.google.com/apps-script/reference/document/paragraph#setAlignment(HorizontalAlignment))
- [Text class](https://developers.google.com/apps-script/reference/document/text)
- [Document.getAs()](https://developers.google.com/apps-script/reference/document/document#getAs(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
