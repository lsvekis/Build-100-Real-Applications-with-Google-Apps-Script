# Project 13 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a certificate generator in Google Apps Script that checks eligibility rules, gives every certificate a verification ID and files the PDFs by course.

**Learning objectives**

- Apply eligibility rules with clear reasons
- Generate repeatable IDs
- Get or create course folders
- Style and export certificates

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 13
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, three PDFs are issued: Ana Silva and Fay Ortiz in a new Apps Script Basics folder, Cara Nguyen in the existing Sheets for Teams folder. Ben Okafor is not eligible (attendance 75% < 80%), Eve Martin's course is unknown and Dev Patel was issued earlier.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Checking scores and typing certificates by hand. Expected: The preview paragraph.
2. **Show the data** — Show: Participants and Courses. Click: Data tab → Participants. Explain: Attendance as 0.95 and as 100. Expected: Six participants.
3. **The rules** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: First failed rule becomes the reason. Expected: eligibility highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: who qualifies? (Ana, Cara, Fay) Expected: ✓ and ✗ rows.
5. **The ID** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Same inputs, same ID. Expected: certificateId highlighted.
6. **Get or create** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: Look for the folder before creating it. Expected: getOrCreateFolder_ highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Open Ana's certificate. Expected: Two course folders with PDFs.
8. **The register** — Show: Participants. Click: Participants tab. Highlight: card 7. Explain: IDs, statuses and links. Expected: Issued, Not eligible, Skipped.
9. **Change a rule** — Show: Experiment 1. Click: Experiments → Relax the attendance rule. Explain: Ben qualifies at 75%. Expected: Ben's certificate appears.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More certificate rules. Explain: Per-course templates, verified by tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a certificate generator that applies rules fairly, issues IDs people can verify and keeps Drive organized by course. Adapt the rules and template to your own programs.

**Optional extension.** Show investigation 3: why an issued ID must never be recalculated.

## Complete project lesson (19 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a certificate generator in Google Apps Script that checks eligibility rules, gives every certificate a verification ID and files the PDFs by course.
- Problem: After every course someone checks attendance and scores by hand, types names into a certificate, saves a PDF and files it. People who did not qualify sometimes get one, names are misspelled, files end up in random folders and there is no ID to verify a certificate later.
- Who uses it: Trainers, teachers, workshop organizers and HR learning teams.

### Architecture — Learn tab, about 2 min

- Click the Participants and courses stage: Courses are looked up by name.
- Click the Eligibility stage: Rules applied identically to everyone.
- Click the Verification ID stage: Same inputs, same ID, every time.
- Click the Course folder stage: Reuse before you create.
- Click the Certificate PDF stage: Fill, style, export.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Participants sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupCertificates() once: it creates the Participants and Courses sheets with sample data, a Certificate Template document and a Certificates folder, and saves their IDs in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load participants and courses: Open the Data tab and click Load Sample Data. Look at the Certificate Template and the existing Sheets for Teams folder in the Drive and Docs tab. Expected: Participants and Courses sheets.
- Step 2 — Read participants and courses: Read both sheets and build the courses Map. Click Check Step. Expected: 6 participants · courses: Apps Script Basics, Sheets for Teams.
- Step 3 — Apply the rules and make IDs: Write eligibility() and certificateId(). Click Check Step. Expected: Ana, Cara and Fay eligible with IDs; Ben not eligible; Eve skipped.
- Step 4 — Create the certificates: Add getOrCreateFolder_() and createCertificate_(). Click Check Step. Expected: Two PDFs in Apps Script Basics, one in the existing Sheets for Teams folder.
- Step 5 — Record the register: Write Certificate ID, Status and PDF URL. Click Check Step (it runs twice). Expected: IDs and statuses recorded; the second run issues nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Courses as a lookup (Code.gs lines 71–78): Hours and instructor are typed once per course instead of on every participant row.
- Card 2 Eligibility rules with a reason (Code.gs lines 82–87): Participants and managers can see exactly why a certificate was not issued.
- Card 3 A repeatable verification ID (Code.gs lines 91–101): Anyone holding a certificate can quote its ID; the sheet confirms it.
- Card 4 Skip, check, then issue (Code.gs lines 39–49): A data problem needs fixing in the sheet; a rule not met does not. Separate statuses send people to the right action.
- Card 5 Reuse the course folder (Code.gs lines 105–107): Drive allows many folders with the same name. Checking first keeps one folder per course.
- Card 6 Fill, style and export (Code.gs lines 111–122): Formatting in code means a template can stay simple and every certificate looks the same.
- Card 7 Record IDs, status and links (Code.gs lines 63–66): The sheet is the register used to verify certificates later.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, three PDFs are issued: Ana Silva and Fay Ortiz in a new Apps Script Basics folder, Cara Nguyen in the existing Sheets for Teams folder. Ben Okafor is not eligible (attendance 75% < 80%), Eve Martin's course is unknown and Dev Patel was issued earlier.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Ana's certificate has the exact expected text — Fields, date and ID.
- Certificate ID, Status and PDF URL are recorded — Issued, not eligible, skipped and already issued.
- One folder per course; existing folders are reused — Get or create.
- Paragraphs are centred and the name is 28 pt bold — setAlignment(), setFontSize(), setBold().

### Debugging — Debug tab, about 2 min

- Open Ana is not eligible. Scenario: Ana attended almost every session, but after a colleague retyped her attendance she is marked not eligible.
- Click Run the Broken Application. Actual: Ran without an error, but Ana's Status says "Not eligible: attendance and score must be numbers".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Format the Attendance column as a percentage so typed values are stored as numbers.

### Independent extension — Overview tab, about 1 min

- Verification page data: Write a public-safe Verification sheet (Certificate ID, Name initials, Course, Completed On) that a web page could check, without emails or scores.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupCertificates and complete the authorization (Sheets, Docs and Drive).
6. Show the Certificate Template.
7. Run issueCertificates.
8. Open Certificates in Drive and show one folder per course.
9. Open Ana Silva's PDF and point out the ID.
10. Return to Participants and show the register.

## Publication resources

**Video title:** Google Apps Script Tutorial — Generate Certificates with Eligibility Rules and Verification IDs

**Alternative title:** Automated Course Certificates from Google Sheets with Apps Script

**Thumbnail concept:** A certificate PDF with a highlighted ID next to a participants sheet, text "Certificates you can verify".

**YouTube description:**

```text
Issue certificates only to participants who meet the attendance and score rules: give each one a repeatable verification ID, fill and style a Google Docs certificate, export it as a PDF into a folder per course (reusing folders that already exist) and record the ID, status and link in the sheet.

In this lesson you will:
• Apply eligibility rules with clear reasons
• Generate repeatable IDs
• Get or create course folders
• Style and export certificates

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/13-certificate-generation-application/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-013-certificate-generation-application

Chapters (add timestamps after recording):
00:00 Certificates by hand
00:00 Participants and courses
00:00 Eligibility rules
00:00 Verification IDs
00:00 Get or create folders
00:00 Fill and style
00:00 Export the PDF
00:00 The register
00:00 Debug changing IDs
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Certificate Generation Application. After every course someone checks attendance and scores by hand, types names into a certificate, saves a PDF and files it. In about 8 minutes you will apply eligibility rules with clear reasons and style and export certificates. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/13-certificate-generation-application/ #GoogleAppsScript #Automation
```

