# Project 23 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a project folder creator in Google Apps Script that gives every new project the same folders, and never creates the same folder twice.

**Learning objectives**

- Describe folders as data
- Validate before creating
- Create nested folders
- Reuse what exists

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 23
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data three projects are Ready. P-101 and P-102 get new folders with five subfolders each and a README. P-103 already has a folder with 01 Admin, so it is reused and only the four missing subfolders are added. P-10 is rejected because its code does not look like P-123, and P-104 because its template does not exist. P-099 is already done and P-105 is still a draft, so neither is touched.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Every project, a different structure. Expected: The preview paragraph.
2. **Projects and templates** — Show: Projects sheet. Click: Data tab → Projects. Explain: Seven rows, three Ready. Expected: The Projects sheet.
3. **Templates as paths** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: One path per row. Expected: parseTemplates highlighted.
4. **Validation** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Reject before creating. Expected: validateProject highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: which rows will get folders? Expected: One step per project.
6. **Nested folders** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Find or create, then step in. Expected: ensurePath_ highlighted.
7. **Run it** — Show: Drive and Docs tab. Click: Run Application. Explain: Two created, one linked. Expected: New folders in the tree.
8. **Change the template** — Show: Experiment 3. Click: Experiments → Add a folder to the template. Explain: One row changes every new project. Expected: 04 Invoices appears.
9. **Debug** — Show: Investigation 3. Click: Debugging → Two Design folders. Highlight: card 1. Explain: A trailing space makes a new name. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A richer folder creator. Explain: Descriptions and unique codes. Expected: The prompt with your code.

**Closing takeaway.** We've built a folder creator that makes every project look the same and is safe to run any time. Next, we'll make file names consistent too.

**Optional extension.** Show the larger dataset: a slash in a project name.

## Complete project lesson (17 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a project folder creator in Google Apps Script that gives every new project the same folders, and never creates the same folder twice.
- Problem: Every new project needs the same folders, but people create them by hand with slightly different names, forget Final or Delivery, or create a second folder for a project that already has one. Files then end up in different places for every project.
- Who uses it: Project coordinators, agencies, teachers setting up classes and anyone who starts similar projects often.

### Architecture — Learn tab, about 2 min

- Click the Projects and templates stage: The structure is data.
- Click the Validate stage: Reject before creating.
- Click the Plan the tree stage: "a/b" also needs "a".
- Click the Create or reuse stage: Find first, create only if missing.
- Click the Record stage: The URL makes reruns safe.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Projects sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupProjectFolders() once: it creates a Projects folder in My Drive and the Projects and Folder Templates sheets with two example projects. The folder ID is saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the projects: Open the Data tab: Projects and Folder Templates. Then open Projects in the Drive and Docs tab. Expected: Which Ready project already has a folder?
- Step 2 — Validate the Ready rows: Read both sheets, skip rows that are not Ready or already done, and mark invalid rows. Click Check Step. Expected: P-10 and P-104 are Invalid; the log lists three folders it would create.
- Step 3 — Create the project folders: Create or reuse one folder per valid project and write Status, Folder URL and Created. Click Check Step. Expected: Two new folders; P-103 is linked.
- Step 4 — Add the template folders: Use buildTree() and ensurePath_() for every template path, and add the README. Click Check Step (it also runs twice). Expected: Five subfolders per new project, four added to P-103; the second run creates nothing.

### Code explanation — Code tab, about 3 min

- Card 1 Templates as data (Code.gs lines 63–73): A new template, or a new folder in every project, is one more row in the sheet.
- Card 2 Validate before creating (Code.gs lines 87–91): A folder created from a bad row has to be found and fixed by hand later.
- Card 3 Every folder the paths need (Code.gs lines 77–83): Creating folders in this order means every parent exists before a child is created.
- Card 4 Create or reuse each level (Code.gs lines 103–114): Reusing existing folders makes the function safe to run again, even after a run that stopped halfway.
- Card 5 Create, link and record (Code.gs lines 41–52): The URL in the sheet is the record that the project is done, and a link people can click.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: With the sample data three projects are Ready. P-101 and P-102 get new folders with five subfolders each and a README. P-103 already has a folder with 01 Admin, so it is reused and only the four missing subfolders are added. P-10 is rejected because its code does not look like P-123, and P-104 because its template does not exist. P-099 is already done and P-105 is still a draft, so neither is touched.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 9 local tests should pass.
- Projects after a run — Created, linked, invalid and untouched rows.
- New projects get the full structure — Template paths and a README.
- An existing project folder is reused — No duplicates; only missing subfolders are added.
- Log counts — Created, linked, invalid, other and subfolders.

### Debugging — Debug tab, about 2 min

- Open Standard is unknown. Scenario: A new project was typed with the template written in lower case. The row now says the template is unknown, although Standard is clearly in Folder Templates.
- Click Run the Broken Application. Actual: Ran without an error, but P-101's Status is "Invalid: unknown template standard".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown (data validation) with the template names in the Template column.

### Independent extension — Overview tab, about 1 min

- Starter documents per folder: Let the template also list documents to copy into specific subfolders, such as a Brief template into 01 Admin.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupProjectFolders and complete the authorization.
5. Show the Projects and Folder Templates sheets.
6. Run createProjectFolders.
7. Click P-101's Folder URL and show the structure in Drive.
8. Set P-102 to Ready and run again.
9. Show that P-101 was not created twice.
10. Open README.txt.

## Publication resources

**Video title:** Google Apps Script Tutorial — Create Standard Project Folders in Google Drive from a Sheet

**Alternative title:** Automate Google Drive Folder Structures with Apps Script

**Thumbnail concept:** A sheet of projects next to identical folder trees, text "Same folders, every project".

**YouTube description:**

```text
Create a standard folder structure for every new project listed in a sheet: one project folder with the subfolders its template describes and a README, reusing folders that already exist so running it again never creates duplicates.

In this lesson you will:
• Describe folders as data
• Validate before creating
• Create nested folders
• Reuse what exists

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/23-automated-project-folder-creator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-023-automated-project-folder-creator

Chapters (add timestamps after recording):
00:00 Folders by hand
00:00 Templates as paths
00:00 Validation
00:00 Parents before children
00:00 Find or create
00:00 Reusing a folder
00:00 The README
00:00 Writing the URL back
00:00 Debug a trailing space
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Project Folder Creator. Every new project needs the same folders, but people create them by hand with slightly different names, forget Final or Delivery, or create a second folder for a project that already has one. In about 7 minutes you will describe folders as data and reuse what exists. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/23-automated-project-folder-creator/ #GoogleAppsScript #Automation
```

